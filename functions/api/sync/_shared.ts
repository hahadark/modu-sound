/// <reference types="@cloudflare/workers-types" />
import { SYNC_BODY_MAX, sanitizeSyncData, type SyncData } from '../../../src/lib/sync-shared';

export interface SyncEnv {
  PROGRESS_KV?: KVNamespace;
}

export const TTL_SECONDS = 365 * 24 * 60 * 60;
export const dataKey = (code: string) => `code:${code}`;

export function json(data: unknown, status = 200): Response {
  return new Response(JSON.stringify(data), {
    status,
    headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' },
  });
}

export const fail = (error: string, status: number) => json({ error }, status);

/** IP당 하루(KST) 횟수 제한용 키와 현재 사용량 */
export async function readDailyCount(kv: KVNamespace, request: Request, kind: string) {
  const day = new Date(Date.now() + 9 * 60 * 60 * 1000).toISOString().slice(0, 10);
  const ip = request.headers.get('CF-Connecting-IP')?.trim() || 'unknown';
  const key = `rl:${kind}:${day}:${ip}`;
  const used = Number(await kv.get(key)) || 0;
  return { used, bump: () => kv.put(key, String(used + 1), { expirationTtl: 90000 }) };
}

/** 크기와 형식을 확인한 요청 본문. 문제가 있으면 오류 응답을 돌려준다. */
export async function readBody(request: Request): Promise<SyncData | Response> {
  // 다른 출처의 단순 요청을 막기 위해 JSON 형식만 받는다.
  if (!request.headers.get('Content-Type')?.startsWith('application/json')) {
    return fail('잘못된 요청 형식이다.', 415);
  }
  if (Number(request.headers.get('Content-Length') || 0) > SYNC_BODY_MAX) {
    return fail('저장할 데이터가 너무 크다.', 413);
  }
  const buffer = await request.arrayBuffer();
  if (buffer.byteLength > SYNC_BODY_MAX) return fail('저장할 데이터가 너무 크다.', 413);
  try {
    const body = JSON.parse(new TextDecoder().decode(buffer)) as { data?: unknown };
    return sanitizeSyncData(body?.data) ?? fail('잘못된 요청 형식이다.', 400);
  } catch {
    return fail('잘못된 요청 형식이다.', 400);
  }
}
