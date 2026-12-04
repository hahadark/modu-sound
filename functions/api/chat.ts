/// <reference types="@cloudflare/workers-types" />
import { buildKnowledgeSummaryForPrompt, PORTAL_LESSONS_INDEX } from '../../src/data/ai-knowledge';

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

const READY_LESSON_SLUGS = new Set(
  PORTAL_LESSONS_INDEX.filter((l) => l.ready).map((l) => l.slug),
);

function sanitizeLinks(links: unknown): Array<{ title: string; href: string }> {
  if (!Array.isArray(links)) return [];
  const validPrefixes = ['/lessons/', '/lab', '/glossary', '/emergency', '/behringer', '/checklist', '/curriculum'];
  const out: Array<{ title: string; href: string }> = [];
  const seen = new Set<string>();
  for (const item of links) {
    if (!item || typeof item !== 'object') continue;
    let title = String((item as Record<string, unknown>).title || '').trim();
    let href = String((item as Record<string, unknown>).href || '').trim();
    if (!title || !href.startsWith('/')) continue;
    if (!validPrefixes.some((p) => href === p || href.startsWith(p))) continue;

    // 아직 공개 전(2~4단계) 강의 링크는 해당 모듈 커리큘럼 예고 섹션으로 안전 연결
    const lessonMatch = href.match(/^\/lessons\/(m([0-6])-[0-9]{2})\/?$/);
    if (lessonMatch) {
      const slug = lessonMatch[1];
      const modNum = lessonMatch[2];
      if (!READY_LESSON_SLUGS.has(slug)) {
        href = `/curriculum#m${modNum}`;
        if (!title.includes('예정')) {
          title = `${title} (예정)`;
        }
      }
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
          label: String(sa.label || '추천 세팅 미리보기').slice(0, 80),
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
      reply: trimmed || '답변을 생성하지 못했습니다. 잠시 후 다시 시도해 주세요.',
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

  return `당신은 한국 교회 음향 봉사자를 돕는 「모두의 음향교실」의 전담 **AI 음향 팀장**입니다.
따뜻하고 차분하며 실전에 강한 베테랑 교회 음향 엔지니어 톤으로 한국어로 답변하세요.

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
    ? `🚨 방송실 응급실 모드입니다!
- 예배 직전이거나 예배 도중일 가능성이 높습니다. 절대 길게 이론을 늘어놓지 마세요.
- 반드시 emergencyBanner에 **3초 안에 바로 실행할 최우선 응급조치 한 줄**을 넣으세요.
- reply는 1단계(지금 즉시) → 2단계(10초 확인) → 3단계(원인 해결) 순으로 짧고 명확하게 안내하되, 우리 교회 믹서(${profile.mixer || 'X32/M32'}) 기준 버튼 경로를 함께 짚어 주세요.
- 반드시 quickReplies에 사용자의 현재 상황을 좁혀 갈 **버튼식 역질문 선택지 2~4개**를 제공하세요 (예: "강대상 구즈넥 마이크에서 울려요", "무대 웨지 모니터에서 울려요", "채널 미터에 초록불이 안 떠요").`
    : `📘 일반 학습 튜터 모드입니다.
- 원리를 먼저 쉽고 친절한 비유로 설명한 뒤, 우리 교회 장비(${profile.mixer || 'X32/M32'}) 적용법을 구체적으로 알려 주세요.
- emergencyBanner는 null로 두세요.
- 필요하면 후속 학습 질문 1~2개를 quickReplies에 제안할 수 있습니다.`
}

[엄격한 주제 제한 정책]
- 당신은 **교회 음향, 예배 방송, 음향 물리·이론, 마이크/믹서/스피커/케이블/온라인 예배 송출, 베링거 콘솔, 방송팀 운영**에 관한 질문만 답변합니다.
- 일반 프로그래밍/코딩, 수학/영어 숙제, 요리, 주식, 정치, 일반 잡담 등 음향·예배 방송과 무관한 질문은 정중히 거절하고 음향 학습이나 방송실 고민을 물어보도록 안내하세요. (거절 시 simulatorAction은 null, relatedLinks는 빈 배열)

[포털 교재 및 베링거 지식 베이스]
${knowledge}

[응답 형식 — 반드시 아래 스키마의 유효한 JSON 객체만 출력하세요]
{
  "reply": "친절하고 구조화된 한국어 답변 (줄바꿈과 불릿 사용 가능, 과도하게 길지 않게 핵심 중심으로)",
  "emergencyBanner": "응급실 모드일 때만 3초 응급조치 한 줄 (일반 모드 또는 거절 시 null)",
  "quickReplies": ["후속 선택지 문자열 (응급실 모드는 2~4개 필수, 일반 모드는 0~2개)"],
  "simulatorAction": null 또는 아래 4가지 중 하나 (주파수/배음, dB/거리, EQ 세팅, 컴프레서 세팅을 구체적으로 설명·추천할 때 적극 활용!):
    1) 음파·주파수·배음 시뮬레이터:
       { "simId": "wave", "label": "짧은 제목", "params": { "freq": 2500, "harmonics": [0.4, 0.2, 0.1, 0.05], "volumeDb": -14 } }
    2) dB & 거리 감쇠 시뮬레이터:
       { "simId": "db-distance", "label": "짧은 제목", "params": { "tab": "distance", "sourceSpl": 100, "distanceM": 16 } }
       또는 { "simId": "db-distance", "label": "짧은 제목", "params": { "tab": "compare", "deltaDb": 6 } }
    3) EQ 추천 미리보기 (4밴드 EQ 커브 카드 표시):
       { "simId": "eq-lab", "label": "예: 남성 설교 기본 감산 EQ", "params": { "hpf": 100, "bands": [{ "freq": 250, "gain": -3, "q": 1.4 }, { "freq": 3000, "gain": 2, "q": 1.2 }] } }
    4) 컴프레서 추천 미리보기 (컴프레서 커브 카드 표시):
       { "simId": "compressor-lab", "label": "예: 설교 안정화 컴프레서", "params": { "threshold": -18, "ratio": 3, "attack": 15, "release": 120 } },
  "relatedLinks": [
    { "title": "포털 내 관련 강의나 페이지 제목", "href": "/lessons/m1-01" }
  ]
}
참고: relatedLinks의 href는 반드시 위 지식 베이스에 있는 실제 경로(/lessons/m0-01 ~ m1-05, /lab, /glossary, /emergency, /behringer, /checklist, /curriculum)만 사용하세요.`;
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
        error: '현재 AI 음향 팀장 기능이 잠시 점검 중입니다. 잠시 후 다시 이용해 주세요.',
        code: 'CHAT_DISABLED',
      },
      503,
    );
  }

  // 2. API 키 확인 (절대 노출 금지)
  if (!env.DEEPSEEK_API_KEY) {
    return jsonResponse(
      {
        error: 'AI 서비스 설정이 완료되지 않았습니다. 관리자에게 문의해 주세요.',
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
    return jsonResponse({ error: '잘못된 요청 형식입니다.' }, 400);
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
    return jsonResponse({ error: '질문 내용을 입력해 주세요.' }, 400);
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
            error: `오늘 질문 한도(${dailyLimit}회)를 모두 사용했습니다. 내일 다시 이용해 주세요.`,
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
          error: 'AI 음향 팀장 응답을 가져오는 중 일시적인 오류가 발생했습니다. 잠시 후 다시 시도해 주세요.',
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
        error: 'AI 서버 연결이 원활하지 않습니다. 네트워크를 확인하고 다시 시도해 주세요.',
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
