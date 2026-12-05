/// <reference types="@cloudflare/workers-types" />
// GET /api/sync/:code — 저장된 데이터를 읽는다.
// PUT /api/sync/:code — 저장된 데이터와 합쳐 저장하고 결과를 돌려준다.
import {
  mergeSyncData,
  normalizeCode,
  sanitizeSyncData,
  stableStringify,
  type SyncData,
} from '../../../src/lib/sync-shared';
import { TTL_SECONDS, dataKey, fail, json, readBody, readDailyCount, type SyncEnv } from './_shared';

// 코드를 추측하는 시도를 막기 위한 IP당 하루 조회 실패 한도
const DAILY_MISS_LIMIT = 30;

async function lookup(
  kv: KVNamespace,
  request: Request,
  param: unknown,
): Promise<{ code: string; data: SyncData } | Response> {
  const code = typeof param === 'string' ? normalizeCode(param) : null;
  if (!code) return fail('코드 형식이 올바르지 않다.', 400);

  const misses = await readDailyCount(kv, request, 'miss');
  if (misses.used >= DAILY_MISS_LIMIT) {
    return fail('잘못된 코드 입력이 많아 오늘은 조회할 수 없다.', 429);
  }
  const raw = await kv.get(dataKey(code));
  const data = raw ? sanitizeSyncData(JSON.parse(raw)) : null;
  if (!data) {
    await misses.bump();
    return fail('해당 코드의 데이터가 없다.', 404);
  }
  return { code, data };
}

export const onRequestGet: PagesFunction<SyncEnv> = async ({ request, env, params }) => {
  if (!env.PROGRESS_KV) return fail('동기화 기능이 설정되지 않았다.', 503);
  try {
    const found = await lookup(env.PROGRESS_KV, request, params.code);
    return found instanceof Response ? found : json({ data: found.data });
  } catch {
    return fail('데이터를 읽지 못했다. 잠시 후 다시 시도한다.', 503);
  }
};

export const onRequestPut: PagesFunction<SyncEnv> = async ({ request, env, params }) => {
  const kv = env.PROGRESS_KV;
  if (!kv) return fail('동기화 기능이 설정되지 않았다.', 503);

  const incoming = await readBody(request);
  if (incoming instanceof Response) return incoming;

  try {
    const found = await lookup(kv, request, params.code);
    if (found instanceof Response) return found;
    const merged = mergeSyncData(found.data, incoming);
    // 바뀐 내용이 없으면 쓰지 않는다(KV 무료 쓰기 한도).
    if (stableStringify(merged) !== stableStringify(found.data)) {
      await kv.put(dataKey(found.code), JSON.stringify(merged), { expirationTtl: TTL_SECONDS });
    }
    return json({ data: merged });
  } catch {
    return fail('데이터를 저장하지 못했다. 잠시 후 다시 시도한다.', 503);
  }
};
