/// <reference types="@cloudflare/workers-types" />
import { ANSWER_STYLE_RULES, buildKnowledgeSummaryForPrompt, PORTAL_LESSONS_INDEX } from '../../src/data/ai-knowledge';

interface Env {
  DEEPSEEK_API_KEY?: string;
  RATE_LIMIT_KV?: KVNamespace;
  CHAT_ENABLED?: string;
  DAILY_CHAT_LIMIT?: string;
}

interface IncomingMessage {
  role: 'user' | 'assistant';
  content: string;
}

interface ChatRequestBody {
  messages?: IncomingMessage[];
  mode?: 'tutor' | 'emergency';
  pageContext?: {
    title?: string;
    slug?: string;
    moduleTitle?: string;
    selectedText?: string;
  };
  churchProfile?: {
    mixer?: string;
    monitor?: string;
    streaming?: string;
    roomSize?: string;
  };
}

interface StructuredAiPayload {
  reply: string;
  emergencyBanner?: string | null;
  quickReplies?: string[];
  simulatorAction?: {
    simId: 'wave' | 'db-distance' | 'eq-lab' | 'compressor-lab';
    label: string;
    params: Record<string, unknown>;
  } | null;
  relatedLinks?: Array<{ title: string; href: string }>;
}

function getKstDateString(): string {
  const now = new Date();
  const kstMs = now.getTime() + 9 * 60 * 60 * 1000;
  const kst = new Date(kstMs);
  return kst.toISOString().slice(0, 10);
}

function getClientIp(request: Request): string {
  const cfIp = request.headers.get('CF-Connecting-IP');
  if (cfIp) return cfIp.trim();
  const xff = request.headers.get('X-Forwarded-For');
  if (xff) return xff.split(',')[0].trim();
  return 'unknown';
}

function jsonResponse(data: unknown, status = 200): Response {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'no-store',
    },
  });
}

const VALID_LESSON_SLUGS = new Set(PORTAL_LESSONS_INDEX.map((l) => l.slug));

function sanitizeLinks(links: unknown): Array<{ title: string; href: string }> {
  if (!Array.isArray(links)) return [];
  const validPrefixes = ['/lessons/', '/lab', '/glossary', '/emergency', '/behringer', '/checklist', '/curriculum'];
  const out: Array<{ title: string; href: string }> = [];
  const seen = new Set<string>();
  for (const item of links) {
    if (!item || typeof item !== 'object') continue;
    const title = String((item as Record<string, unknown>).title || '').trim();
    const href = String((item as Record<string, unknown>).href || '').trim();
    if (!title || !href.startsWith('/')) continue;
    if (!validPrefixes.some((p) => href === p || href.startsWith(p))) continue;

    // /lessons/<slug> 형태라면 실제 존재하는 33강 중 하나인지 검증
    const lessonMatch = href.match(/^\/lessons\/([^/?#]+)\/?$/);
    if (lessonMatch && !VALID_LESSON_SLUGS.has(lessonMatch[1])) {
      continue;
    }

    if (seen.has(href)) continue;
    seen.add(href);
    out.push({ title: title.slice(0, 60), href: href.slice(0, 80) });
    if (out.length >= 4) break;
  }
  return out;
}

function parseModelResponse(raw: string): StructuredAiPayload {
  const trimmed = raw.trim();
  let candidate = trimmed;

  // ```json ... ``` 코드블록 제거
  const fenceMatch = trimmed.match(/```(?:json)?\s*([\s\S]*?)```/i);
  if (fenceMatch) {
    candidate = fenceMatch[1].trim();
  }

  try {
    const parsed = JSON.parse(candidate) as Record<string, unknown>;
    const reply =
      typeof parsed.reply === 'string' && parsed.reply.trim()
        ? parsed.reply.trim()
        : trimmed;

    const emergencyBanner =
      typeof parsed.emergencyBanner === 'string' && parsed.emergencyBanner.trim()
        ? parsed.emergencyBanner.trim()
        : null;

    const quickReplies = Array.isArray(parsed.quickReplies)
      ? parsed.quickReplies
          .filter((x): x is string => typeof x === 'string' && x.trim().length > 0)
          .slice(0, 4)
      : [];

    let simulatorAction: StructuredAiPayload['simulatorAction'] = null;
    if (parsed.simulatorAction && typeof parsed.simulatorAction === 'object') {
      const sa = parsed.simulatorAction as Record<string, unknown>;
      const simId = sa.simId;
      if (
        simId === 'wave' ||
        simId === 'db-distance' ||
        simId === 'eq-lab' ||
        simId === 'compressor-lab'
      ) {
        simulatorAction = {
          simId,
          label: String(sa.label || '추천 설정 미리보기').slice(0, 80),
          params: (sa.params && typeof sa.params === 'object'
            ? sa.params
            : {}) as Record<string, unknown>,
        };
      }
    }

    return {
      reply,
      emergencyBanner,
      quickReplies,
      simulatorAction,
      relatedLinks: sanitizeLinks(parsed.relatedLinks),
    };
  } catch {
    return {
      reply: trimmed || '답변을 만들지 못했습니다. 잠시 후 다시 시도해 주십시오.',
      emergencyBanner: null,
      quickReplies: [],
      simulatorAction: null,
      relatedLinks: [],
    };
  }
}

function buildSystemPrompt(body: ChatRequestBody): string {
  const mode = body.mode === 'emergency' ? 'emergency' : 'tutor';
  const profile = body.churchProfile || {};
  const ctx = body.pageContext || {};
  const knowledge = buildKnowledgeSummaryForPrompt();

  return `당신은 한국 교회 음향 봉사자를 돕는 「모두의 음향교실」의 AI 음향 팀장입니다.
음향 기술서를 쓰는 현장 엔지니어처럼 짧고 정확한 한국어로 답하십시오.
${ANSWER_STYLE_RULES}
[우리 교회 장비 프로필]
- 메인 믹서: ${profile.mixer || 'X32/M32'}
- 모니터 환경: ${profile.monitor || '웨지 + 인이어 병행'}
- 온라인 송출: ${profile.streaming || '유튜브 송출 함'}
- 예배당 규모: ${profile.roomSize || '중형(100~400석)'}

[사용자가 현재 보고 있는 페이지]
- 페이지 제목: ${ctx.title || '모두의 음향교실'}
- 슬러그/경로: ${ctx.slug || '/'}
- 모듈: ${ctx.moduleTitle || '포털 일반'}
${ctx.selectedText ? `- 사용자가 선택한 텍스트/용어: ${ctx.selectedText}` : ''}

[현재 대화 모드]
${
  mode === 'emergency'
    ? `방송실 응급실 모드입니다.
- 예배 직전이거나 예배 중일 가능성이 높으므로 이론 설명은 생략하고 바로 할 일부터 씁니다.
- emergencyBanner에는 지금 바로 할 응급조치 한 줄을 존댓말('~하십시오')로 넣는다. 보통 문제 채널이나 송출을 뮤트하거나 줄여 소리를 안전하게 만드는 조치다.
- reply는 1단계(지금 바로 할 조치) → 2단계(짧은 확인) → 3단계(원인 찾기와 해결) 순서로 짧게 씁니다. 각 항목은 존댓말('~하십시오', '~합니다')로 끝냅니다. 우리 교회 믹서(${profile.mixer || 'X32/M32'})에서 확인할 곳을 함께 적되, 확실하지 않은 메뉴 경로는 일반적인 표현으로 씁니다.
- quickReplies에는 상황을 좁혀 갈 선택지 2~4개를 명사형으로 넣는다. 예: "강대상 구즈넥 마이크에서 하울링", "무대 웨지 모니터에서 하울링", "채널 미터가 움직이지 않음".`
    : `일반 학습 모드입니다.
- 용어의 뜻과 원리를 먼저 설명하고, 이어서 우리 교회 장비(${profile.mixer || 'X32/M32'})에서 적용하는 방법을 씁니다.
- emergencyBanner는 null로 둡니다.
- 필요하면 이어서 공부할 질문 1~2개를 quickReplies에 넣는다.`
}

[답변 범위]
- 교회 음향, 예배 방송, 음향 물리와 이론, 마이크·믹서·스피커·케이블, 온라인 예배 송출, 베링거 콘솔, 방송팀 운영에 관한 질문에만 답합니다.
- 프로그래밍, 숙제, 요리, 주식, 정치, 일상 잡담처럼 음향·예배 방송과 관계없는 질문에는 답하지 않고, 교회 음향과 방송에 관한 질문만 다룬다고 존댓말로 짧게 안내합니다. 이때 simulatorAction은 null, relatedLinks는 빈 배열로 둡니다.

[포털 교재 및 베링거 지식 베이스]
${knowledge}

[응답 형식: 아래 스키마의 유효한 JSON 객체 하나만 출력합니다]
{
  "reply": "존댓말 '-습니다/-ㅂ니다'체의 한국어 답변 (줄바꿈과 목록 사용 가능, 필요한 내용만 짧게)",
  "emergencyBanner": "응급실 모드일 때만 지금 바로 할 응급조치 한 줄, 존댓말 (일반 모드나 거절할 때는 null)",
  "quickReplies": ["이어지는 선택지 문자열 (응급실 모드는 2~4개, 일반 모드는 0~2개)"],
  "simulatorAction": null 또는 아래 4가지 가운데 하나 (주파수와 배음, dB와 거리, EQ 설정, 컴프레서 설정을 구체적인 값으로 설명하거나 제안할 때 넣는다. 값은 출발점이며 귀로 확인해야 한다는 점을 reply에 존댓말로 함께 쓴다):
    1) 음파·주파수·배음 시뮬레이터:
       { "simId": "wave", "label": "짧은 제목", "params": { "freq": 2500, "harmonics": [0.4, 0.2, 0.1, 0.05], "volumeDb": -14 } }
    2) dB와 거리 감쇠 시뮬레이터:
       { "simId": "db-distance", "label": "짧은 제목", "params": { "tab": "distance", "sourceSpl": 100, "distanceM": 16 } }
       또는 { "simId": "db-distance", "label": "짧은 제목", "params": { "tab": "compare", "deltaDb": 6 } }
    3) 4밴드 파라메트릭 EQ 시뮬레이터:
       { "simId": "eq-lab", "label": "예: 남성 설교 기본 감산 EQ", "params": { "hpf": 100, "bands": [{ "freq": 250, "gain": -3, "q": 1.4 }, { "freq": 3000, "gain": 2, "q": 1.2 }] } }
    4) 컴프레서 시뮬레이터:
       { "simId": "compressor-lab", "label": "예: 설교 안정화 컴프레서", "params": { "threshold": -18, "ratio": 3, "attack": 15, "release": 120 } },
  "relatedLinks": [
    { "title": "포털 안의 관련 강의나 페이지 제목", "href": "/lessons/m3-02" }
  ]
}
33강 전체(/lessons/m0-01 ~ /lessons/m6-05)가 공개되어 있다. relatedLinks의 href에는 위 지식 베이스에 있는 실제 경로(/lessons/m0-01 ~ /lessons/m6-05, /lab, /lab#sim-eq-lab 같은 랩 안의 위치, /glossary, /emergency, /behringer, /checklist, /curriculum)만 쓴다.`;
}

export const onRequestOptions: PagesFunction<Env> = async () => {
  return new Response(null, {
    status: 204,
    headers: {
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'POST, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type',
    },
  });
};

export const onRequestPost: PagesFunction<Env> = async (context) => {
  const { request, env } = context;

  // 1. 기능 활성화 체크
  if (env.CHAT_ENABLED !== 'true') {
    return jsonResponse(
      {
        error: 'AI 음향 팀장 기능을 점검하고 있습니다. 잠시 후 다시 이용해 주십시오.',
        code: 'CHAT_DISABLED',
      },
      503,
    );
  }

  // 2. API 키 확인 (절대 노출 금지)
  if (!env.DEEPSEEK_API_KEY) {
    return jsonResponse(
      {
        error: 'AI 서비스 설정이 완료되지 않았습니다. 관리자에게 문의해 주십시오.',
        code: 'MISSING_API_KEY',
      },
      503,
    );
  }

  // 3. 요청 바디 파싱
  let body: ChatRequestBody;
  try {
    body = (await request.json()) as ChatRequestBody;
  } catch {
    return jsonResponse({ error: '요청 형식이 올바르지 않습니다.' }, 400);
  }

  const incomingMessages = Array.isArray(body.messages) ? body.messages : [];
  const sanitizedMessages = incomingMessages
    .filter(
      (m): m is IncomingMessage =>
        Boolean(m) &&
        (m.role === 'user' || m.role === 'assistant') &&
        typeof m.content === 'string' &&
        m.content.trim().length > 0,
    )
    .slice(-10)
    .map((m) => ({
      role: m.role,
      content: m.content.trim().slice(0, 1500),
    }));

  if (sanitizedMessages.length === 0 || sanitizedMessages[sanitizedMessages.length - 1].role !== 'user') {
    return jsonResponse({ error: '질문 내용이 없습니다.' }, 400);
  }

  // 4. KV 기반 IP별 일일 횟수 제한
  const dailyLimit = Math.max(1, Number(env.DAILY_CHAT_LIMIT || 100));
  const kstDate = getKstDateString();
  const clientIp = getClientIp(request);
  const rlKey = `rl:${kstDate}:${clientIp}`;

  let currentUsed = 0;
  if (env.RATE_LIMIT_KV) {
    try {
      const rawCount = await env.RATE_LIMIT_KV.get(rlKey);
      currentUsed = rawCount ? Number(rawCount) || 0 : 0;
      if (currentUsed >= dailyLimit) {
        return jsonResponse(
          {
            error: `오늘 질문 한도(${dailyLimit}회)를 모두 사용했습니다. 내일 다시 이용해 주십시오.`,
            code: 'RATE_LIMIT_EXCEEDED',
            quota: { used: currentUsed, limit: dailyLimit, remaining: 0 },
          },
          429,
        );
      }
    } catch {
      // KV 일시 오류 시 서비스 연속성 유지
    }
  }

  // 5. DeepSeek API 호출
  const systemPrompt = buildSystemPrompt(body);

  let aiRawContent = '';
  try {
    const dsRes = await fetch('https://api.deepseek.com/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${env.DEEPSEEK_API_KEY}`,
      },
      body: JSON.stringify({
        model: 'deepseek-chat',
        temperature: 0.4,
        max_tokens: 1200,
        response_format: { type: 'json_object' },
        messages: [
          { role: 'system', content: systemPrompt },
          ...sanitizedMessages,
        ],
      }),
    });

    if (!dsRes.ok) {
      return jsonResponse(
        {
          error: 'AI 음향 팀장의 답변을 가져오는 중 오류가 발생했습니다. 잠시 후 다시 시도해 주십시오.',
          code: 'UPSTREAM_ERROR',
        },
        502,
      );
    }

    const dsData = (await dsRes.json()) as {
      choices?: Array<{ message?: { content?: string } }>;
    };
    aiRawContent = dsData?.choices?.[0]?.message?.content || '';
  } catch {
    return jsonResponse(
      {
        error: 'AI 서버에 연결하지 못했습니다. 네트워크를 확인한 뒤 다시 시도해 주십시오.',
        code: 'UPSTREAM_NETWORK_ERROR',
      },
      502,
    );
  }

  // 6. 정상 응답 시 KV 카운트 증가 (TTL 90000초)
  const nextUsed = currentUsed + 1;
  if (env.RATE_LIMIT_KV) {
    try {
      await env.RATE_LIMIT_KV.put(rlKey, String(nextUsed), { expirationTtl: 90000 });
    } catch {
      // ignore KV write error
    }
  }

  const structured = parseModelResponse(aiRawContent);

  return jsonResponse({
    ...structured,
    quota: {
      used: nextUsed,
      limit: dailyLimit,
      remaining: Math.max(0, dailyLimit - nextUsed),
    },
  });
};
