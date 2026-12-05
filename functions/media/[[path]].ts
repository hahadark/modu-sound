/// <reference types="@cloudflare/workers-types" />
// R2(modu-sound-media)의 실습 음원을 같은 출처에서 내보낸다. 경로에 판본이 들어 있어 내용은 바뀌지 않는다.

interface Env {
  MEDIA: R2Bucket;
}

const CORS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, HEAD, OPTIONS',
  'Access-Control-Allow-Headers': 'Range',
  'Access-Control-Expose-Headers': 'Content-Length, Content-Range, Accept-Ranges, ETag',
};

/** 단일 구간 Range만 처리한다. 해석할 수 없으면 null(전체 응답), 범위를 벗어나면 'invalid'. */
function parseRange(header: string | null, size: number): { offset: number; length: number } | 'invalid' | null {
  const m = header?.match(/^bytes=(\d*)-(\d*)$/);
  if (!m || (!m[1] && !m[2])) return null;
  const start = m[1] ? Number(m[1]) : Math.max(0, size - Number(m[2]));
  const end = m[1] && m[2] ? Math.min(Number(m[2]), size - 1) : size - 1;
  if (start >= size || end < start) return 'invalid';
  return { offset: start, length: end - start + 1 };
}

export const onRequest: PagesFunction<Env> = async ({ request, env, params }) => {
  if (request.method === 'OPTIONS') return new Response(null, { status: 204, headers: CORS });
  if (request.method !== 'GET' && request.method !== 'HEAD') {
    return new Response('Method Not Allowed', { status: 405, headers: { ...CORS, Allow: 'GET, HEAD, OPTIONS' } });
  }

  const key = (Array.isArray(params.path) ? params.path : [params.path]).join('/');
  const notFound = () => new Response('Not Found', { status: 404, headers: { ...CORS, 'Cache-Control': 'no-store' } });
  if (!key.startsWith('stems/')) return notFound();

  const head = await env.MEDIA.head(key);
  if (!head) return notFound();

  const headers = new Headers(CORS);
  head.writeHttpMetadata(headers);
  headers.set('Cache-Control', 'public, max-age=31536000, immutable');
  headers.set('Accept-Ranges', 'bytes');
  headers.set('ETag', head.httpEtag);

  if (request.headers.get('If-None-Match') === head.httpEtag) return new Response(null, { status: 304, headers });

  const range = parseRange(request.headers.get('Range'), head.size);
  if (range === 'invalid') {
    headers.set('Content-Range', `bytes */${head.size}`);
    return new Response(null, { status: 416, headers });
  }
  headers.set('Content-Length', String(range ? range.length : head.size));
  if (range) headers.set('Content-Range', `bytes ${range.offset}-${range.offset + range.length - 1}/${head.size}`);
  const status = range ? 206 : 200;
  if (request.method === 'HEAD') return new Response(null, { status, headers });

  const object = await env.MEDIA.get(key, range ? { range } : undefined);
  if (!object) return notFound();
  return new Response(object.body, { status, headers });
};
