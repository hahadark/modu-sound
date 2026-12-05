/// <reference types="@cloudflare/workers-types" />
// POST /api/sync — 동기화 코드를 만들고 학습자 데이터를 저장한다.
import { CODE_ALPHABET } from '../../../src/lib/sync-shared';
import { TTL_SECONDS, dataKey, fail, json, readBody, readDailyCount, type SyncEnv } from './_shared';

const DAILY_CREATE_LIMIT = 20;

function randomCode(): string {
  // 편향이 없도록 알파벳 길이의 배수 밖 값은 버린다.
  const limit = 256 - (256 % CODE_ALPHABET.length);
  let code = '';
  while (code.length < 6) {
    for (const byte of crypto.getRandomValues(new Uint8Array(8))) {
      if (byte < limit && code.length < 6) code += CODE_ALPHABET[byte % CODE_ALPHABET.length];
    }
  }
  return code;
}

export const onRequestPost: PagesFunction<SyncEnv> = async ({ request, env }) => {
  const kv = env.PROGRESS_KV;
  if (!kv) return fail('동기화 기능이 설정되지 않았다.', 503);

  const data = await readBody(request);
  if (data instanceof Response) return data;

  try {
    const limit = await readDailyCount(kv, request, 'create');
    if (limit.used >= DAILY_CREATE_LIMIT) {
      return fail(`코드는 하루 ${DAILY_CREATE_LIMIT}개까지 만들 수 있다.`, 429);
    }
    for (let attempt = 0; attempt < 5; attempt++) {
      const code = randomCode();
      if (await kv.get(dataKey(code))) continue;
      await limit.bump();
      await kv.put(dataKey(code), JSON.stringify(data), { expirationTtl: TTL_SECONDS });
      return json({ code, data }, 201);
    }
  } catch {
    // 아래의 공통 오류 응답
  }
  return fail('코드를 만들지 못했다. 잠시 후 다시 시도한다.', 503);
};
