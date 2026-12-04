import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  AlertTriangle,
  ArrowUpRight,
  BookOpen,
  Bot,
  Loader2,
  Send,
  Settings2,
  Sliders,
  Sparkles,
  Trash2,
  X,
} from 'lucide-react';
import {
  DEFAULT_CHURCH_PROFILE,
  getChurchProfile,
  type ChurchProfile,
} from '../../lib/storage';
import {
  dispatchSimulatorAction,
  type CompSimPayload,
  type DbDistanceSimPayload,
  type EqSimPayload,
  type SimulatorActionEventDetail,
  type WaveSimPayload,
} from '../simulators/SimulatorBridge';

interface PageContext {
  title: string;
  slug: string;
  moduleTitle?: string;
}

interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  emergencyBanner?: string | null;
  quickReplies?: string[];
  simulatorAction?: SimulatorActionEventDetail | null;
  relatedLinks?: Array<{ title: string; href: string }>;
  isError?: boolean;
}

interface ChatApiResponse {
  reply?: string;
  error?: string;
  emergencyBanner?: string | null;
  quickReplies?: string[];
  simulatorAction?: SimulatorActionEventDetail | null;
  relatedLinks?: Array<{ title: string; href: string }>;
  quota?: { used: number; limit: number; remaining: number };
}

interface AiSoundTutorProps {
  pageContext: PageContext;
}

const EMERGENCY_QUICK_SYMPTOMS = [
  { label: '하울링이 나요', prompt: '예배 중 갑자기 하울링(삐— 또는 웅—)이 나고 있어요! 지금 3초 안에 무엇부터 해야 하나요?' },
  { label: '소리가 안 나와요', prompt: '갑자기 마이크 소리가 본당 스피커에서 전혀 안 나와요! 어디부터 확인해야 하나요?' },
  { label: '웅~ 잡음이 나요', prompt: '스피커에서 웅~ 하는 60Hz 잡음이나 지지직 노이즈가 계속 나요. 빨리 원인 찾는 법 알려주세요!' },
  { label: '유튜브 방송 소리가 이상해요', prompt: '본당은 괜찮은데 유튜브 온라인 방송 소리가 너무 작거나 밸런스가 이상해요. 지금 바로 점검할 부분을 알려주세요!' },
];

const TUTOR_STARTERS = [
  '설교 목소리가 웅웅거리고 먹먹해요. EQ 출발점 알려주세요',
  '남성 설교 130Hz 배음과 명료도 대역(2.5kHz)을 시뮬레이터로 보고 싶어요',
  'X32에서 모니터 볼륨을 Sends on Fader로 조절하는 순서가 헷갈려요',
];

function MiniEqCurveSvg({ params }: { params: EqSimPayload }) {
  const hpf = typeof params.hpf === 'number' ? params.hpf : 0;
  const bands = Array.isArray(params.bands) ? params.bands : [];

  const logX = (hz: number) => {
    const clamped = Math.max(20, Math.min(20000, hz));
    return 14 + ((Math.log10(clamped) - Math.log10(20)) / (Math.log10(20000) - Math.log10(20))) * 232;
  };

  // 간이 EQ 응답 곡선 계산 (시각 미리보기용)
  const pts: string[] = [];
  for (let i = 0; i <= 64; i++) {
    const t = i / 64;
    const hz = 20 * Math.pow(1000, t);
    let db = 0;

    if (hpf > 20 && hz < hpf * 1.4) {
      const ratio = hpf / hz;
      db -= Math.min(18, Math.max(0, Math.log2(ratio) * 12));
    }

    for (const b of bands) {
      const freq = Number(b.freq) || 1000;
      const gain = Number(b.gain) || 0;
      const q = Math.max(0.4, Number(b.q) || 1.4);
      const octDist = Math.log2(hz / freq);
      const sigma = 0.65 / q;
      db += gain * Math.exp(-(octDist * octDist) / (2 * sigma * sigma));
    }

    const clampedDb = Math.max(-12, Math.min(12, db));
    const x = 14 + t * 232;
    const y = 46 - (clampedDb / 12) * 32;
    pts.push(`${i === 0 ? 'M' : 'L'} ${x.toFixed(1)} ${y.toFixed(1)}`);
  }

  return (
    <div className="rounded-lg border border-[var(--border)] bg-[var(--bg)] p-2">
      <svg viewBox="0 0 260 88" className="w-full h-auto" role="img" aria-label="추천 EQ 커브 미리보기">
        <line x1="14" y1="46" x2="246" y2="46" stroke="var(--border)" strokeDasharray="3 3" />
        {[100, 500, 2000, 8000].map((hz) => (
          <g key={hz}>
            <line x1={logX(hz)} y1="10" x2={logX(hz)} y2="74" stroke="var(--border)" strokeOpacity="0.6" />
            <text x={logX(hz)} y="84" textAnchor="middle" fontSize="8" fill="var(--ink-muted)">
              {hz >= 1000 ? `${hz / 1000}k` : hz}
            </text>
          </g>
        ))}
        <path d={pts.join(' ')} fill="none" stroke="var(--accent)" strokeWidth="2.2" />
        {bands.map((b, i) => {
          const x = logX(Number(b.freq) || 1000);
          const y = 46 - (Math.max(-12, Math.min(12, Number(b.gain) || 0)) / 12) * 32;
          return <circle key={i} cx={x} cy={y} r="3.2" fill="var(--amber)" />;
        })}
      </svg>
      <div className="font-mono-num mt-1 flex flex-wrap gap-1.5 text-[10px] text-[var(--ink-muted)]">
        {hpf > 20 && <span className="rounded bg-[var(--surface-subtle)] px-1.5 py-0.5 text-[var(--ink)]">HPF {hpf}Hz</span>}
        {bands.map((b, i) => (
          <span key={i} className="rounded bg-[var(--surface-subtle)] px-1.5 py-0.5 text-[var(--ink)]">
            {Number(b.freq) >= 1000 ? `${(Number(b.freq) / 1000).toFixed(1)}k` : `${b.freq}Hz`}{' '}
            {Number(b.gain) > 0 ? `+${b.gain}` : b.gain}dB
          </span>
        ))}
      </div>
    </div>
  );
}

function MiniCompCurveSvg({ params }: { params: CompSimPayload }) {
  const threshold = typeof params.threshold === 'number' ? params.threshold : -18;
  const ratio = Math.max(1, typeof params.ratio === 'number' ? params.ratio : 3);
  const attack = typeof params.attack === 'number' ? params.attack : 15;
  const release = typeof params.release === 'number' ? params.release : 120;

  // -48dB ~ 0dB 매핑
  const toX = (db: number) => 24 + ((db + 48) / 48) * 212;
  const toY = (db: number) => 76 - ((db + 48) / 48) * 64;

  const outAtZero = threshold + (0 - threshold) / ratio;
  const thX = toX(threshold);
  const thY = toY(threshold);
  const endX = toX(0);
  const endY = toY(outAtZero);

  return (
    <div className="rounded-lg border border-[var(--border)] bg-[var(--bg)] p-2">
      <svg viewBox="0 0 260 88" className="w-full h-auto" role="img" aria-label="추천 컴프레서 커브 미리보기">
        <line x1="24" y1="76" x2="236" y2="12" stroke="var(--border)" strokeDasharray="3 3" />
        <line x1={thX} y1="12" x2={thX} y2="76" stroke="var(--amber)" strokeDasharray="2 2" strokeOpacity="0.7" />
        <polyline
          points={`24,76 ${thX.toFixed(1)},${thY.toFixed(1)} ${endX.toFixed(1)},${endY.toFixed(1)}`}
          fill="none"
          stroke="var(--accent)"
          strokeWidth="2.4"
        />
        <circle cx={thX} cy={thY} r="3.5" fill="var(--amber)" />
        <text x={thX + 4} y="20" fontSize="8" fill="var(--amber)">Th {threshold}dB</text>
      </svg>
      <div className="font-mono-num mt-1 flex flex-wrap gap-1.5 text-[10px] text-[var(--ink-muted)]">
        <span className="rounded bg-[var(--surface-subtle)] px-1.5 py-0.5 text-[var(--ink)]">Th {threshold}dB</span>
        <span className="rounded bg-[var(--surface-subtle)] px-1.5 py-0.5 text-[var(--ink)]">Ratio {ratio}:1</span>
        <span className="rounded bg-[var(--surface-subtle)] px-1.5 py-0.5 text-[var(--ink)]">Atk {attack}ms</span>
        <span className="rounded bg-[var(--surface-subtle)] px-1.5 py-0.5 text-[var(--ink)]">Rel {release}ms</span>
      </div>
    </div>
  );
}

function SimulatorPreviewCard({ action }: { action: SimulatorActionEventDetail }) {
  const [applied, setApplied] = useState(false);
  const isLiveSim = action.simId === 'wave' || action.simId === 'db-distance';

  const handleApply = () => {
    if (isLiveSim) {
      dispatchSimulatorAction(action);
      setApplied(true);
      window.setTimeout(() => setApplied(false), 2200);
    } else {
      window.location.href = '/lab';
    }
  };

  return (
    <div className="mt-2.5 rounded-xl border border-[var(--accent)]/35 bg-[var(--surface)] p-3">
      <div className="mb-2 flex items-center justify-between gap-2">
        <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[var(--accent)]">
          <Sliders className="h-3.5 w-3.5" />
          {action.label}
        </span>
        <span className="font-mono-num rounded bg-[var(--accent-soft)] px-1.5 py-0.5 text-[10px] font-semibold text-[var(--accent)]">
          {action.simId === 'wave'
            ? '음파 랩'
            : action.simId === 'db-distance'
              ? 'dB·거리 랩'
              : action.simId === 'eq-lab'
                ? 'EQ 미리보기'
                : '컴프 미리보기'}
        </span>
      </div>

      {action.simId === 'eq-lab' && <MiniEqCurveSvg params={action.params as EqSimPayload} />}
      {action.simId === 'compressor-lab' && <MiniCompCurveSvg params={action.params as CompSimPayload} />}

      {action.simId === 'wave' && (
        <div className="font-mono-num flex flex-wrap gap-1.5 rounded-lg bg-[var(--bg)] p-2 text-[11px] text-[var(--ink)]">
          <span>
            주파수: <strong>{(action.params as WaveSimPayload).freq ?? 440} Hz</strong>
          </span>
          {Array.isArray((action.params as WaveSimPayload).harmonics) && (
            <span className="text-[var(--ink-muted)]">
              · 배음 [{((action.params as WaveSimPayload).harmonics || []).map((v) => `${Math.round(v * 100)}%`).join(', ')}]
            </span>
          )}
        </div>
      )}

      {action.simId === 'db-distance' && (
        <div className="font-mono-num flex flex-wrap gap-2 rounded-lg bg-[var(--bg)] p-2 text-[11px] text-[var(--ink)]">
          {(action.params as DbDistanceSimPayload).tab === 'distance' ? (
            <>
              <span>1m 기준: <strong>{(action.params as DbDistanceSimPayload).sourceSpl ?? 100} dBSPL</strong></span>
              <span>· 거리: <strong>{(action.params as DbDistanceSimPayload).distanceM ?? 12} m</strong></span>
            </>
          ) : (
            <span>비교 변화량: <strong>{(action.params as DbDistanceSimPayload).deltaDb ?? 6} dB</strong></span>
          )}
        </div>
      )}

      <button
        type="button"
        onClick={handleApply}
        className="mt-2.5 flex w-full items-center justify-center gap-1.5 rounded-lg bg-[var(--accent)] px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-[var(--accent-hover)]"
      >
        {isLiveSim ? (applied ? '시뮬레이터에 적용되었습니다!' : '시뮬레이터에 적용하기') : '인터랙티브 랩에서 로드맵 보기'}
        <ArrowUpRight className="h-3.5 w-3.5" />
      </button>
    </div>
  );
}

function renderFormattedText(text: string) {
  return text.split('\n').map((line, i) => {
    const parts = line.split(/(\*\*[^*]+\*\*)/g);
    return (
      <p key={i} className={line.trim() === '' ? 'h-2 m-0' : 'mb-1.5 last:mb-0 leading-relaxed'}>
        {parts.map((part, j) =>
          part.startsWith('**') && part.endsWith('**') ? (
            <strong key={j} className="font-bold">
              {part.slice(2, -2)}
            </strong>
          ) : (
            <React.Fragment key={j}>{part}</React.Fragment>
          ),
        )}
      </p>
    );
  });
}

export default function AiSoundTutor({ pageContext }: AiSoundTutorProps) {
  const [open, setOpen] = useState(false);
  const [mode, setMode] = useState<'tutor' | 'emergency'>('tutor');
  const [input, setInput] = useState('');
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [loading, setLoading] = useState(false);
  const [quota, setQuota] = useState<{ remaining: number; limit: number } | null>(null);
  const [profile, setProfile] = useState<ChurchProfile>(DEFAULT_CHURCH_PROFILE);

  const scrollRef = useRef<HTMLDivElement>(null);
  const messagesRef = useRef<ChatMessage[]>([]);
  messagesRef.current = messages;

  useEffect(() => {
    setProfile(getChurchProfile());
    const onProfile = () => setProfile(getChurchProfile());
    window.addEventListener('modu-sound:profile-changed', onProfile);
    return () => window.removeEventListener('modu-sound:profile-changed', onProfile);
  }, []);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, loading, open]);

  const sendMessage = useCallback(
    async (text: string, modeOverride?: 'tutor' | 'emergency', selectedText?: string) => {
      const trimmed = text.trim();
      if (!trimmed || loading) return;

      const activeMode = modeOverride ?? mode;
      if (modeOverride) setMode(modeOverride);

      const userMsg: ChatMessage = {
        id: `u-${Date.now()}`,
        role: 'user',
        content: trimmed,
      };

      const nextHistory = [...messagesRef.current, userMsg];
      setMessages(nextHistory);
      setInput('');
      setLoading(true);

      try {
        const currentProfile = getChurchProfile();
        const res = await fetch('/api/chat', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            mode: activeMode,
            messages: nextHistory
              .filter((m) => !m.isError)
              .slice(-8)
              .map((m) => ({ role: m.role, content: m.content })),
            pageContext: {
              ...pageContext,
              selectedText,
            },
            churchProfile: currentProfile,
          }),
        });

        const data = (await res.json()) as ChatApiResponse;

        if (data?.quota && typeof data.quota.remaining === 'number') {
          setQuota({ remaining: data.quota.remaining, limit: data.quota.limit || 100 });
        }

        if (!res.ok) {
          setMessages((prev) => [
            ...prev,
            {
              id: `e-${Date.now()}`,
              role: 'assistant',
              content: data?.error || '일시적인 오류가 발생했습니다. 잠시 후 다시 시도해 주세요.',
              isError: true,
            },
          ]);
          return;
        }

        setMessages((prev) => [
          ...prev,
          {
            id: `a-${Date.now()}`,
            role: 'assistant',
            content: data.reply || '답변을 불러오지 못했습니다.',
            emergencyBanner: data.emergencyBanner || null,
            quickReplies: Array.isArray(data.quickReplies) ? data.quickReplies : [],
            simulatorAction: data.simulatorAction || null,
            relatedLinks: Array.isArray(data.relatedLinks) ? data.relatedLinks : [],
          },
        ]);
      } catch {
        setMessages((prev) => [
          ...prev,
          {
            id: `e-${Date.now()}`,
            role: 'assistant',
            content: '네트워크 연결을 확인해 주세요. 로컬 개발 환경이라면 `npm run cf:dev`로 Pages Functions를 실행해야 합니다.',
            isError: true,
          },
        ]);
      } finally {
        setLoading(false);
      }
    },
    [loading, mode, pageContext],
  );

  // 전역 이벤트 리스너 (헤더 버튼, 용어 팝업, 텍스트 선택, 응급실 카드)
  useEffect(() => {
    const onToggle = (e: Event) => {
      const ce = e as CustomEvent<{ open?: boolean; mode?: 'tutor' | 'emergency' }>;
      if (ce.detail?.mode) setMode(ce.detail.mode);
      setOpen((prev) => (typeof ce.detail?.open === 'boolean' ? ce.detail.open : !prev));
    };

    const onAsk = (e: Event) => {
      const ce = e as CustomEvent<{
        prompt?: string;
        mode?: 'tutor' | 'emergency';
        selectedText?: string;
      }>;
      const nextMode = ce.detail?.mode || 'tutor';
      setMode(nextMode);
      setOpen(true);
      if (ce.detail?.prompt) {
        sendMessage(ce.detail.prompt, nextMode, ce.detail.selectedText);
      }
    };

    window.addEventListener('modu-sound:toggle-ai', onToggle);
    window.addEventListener('modu-sound:ask-ai', onAsk);
    return () => {
      window.removeEventListener('modu-sound:toggle-ai', onToggle);
      window.removeEventListener('modu-sound:ask-ai', onAsk);
    };
  }, [sendMessage]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [open]);

  return (
    <>
      {/* 모바일·데스크톱 하단 플로팅 런처 (닫혀 있을 때만) */}
      {!open && (
        <button
          type="button"
          onClick={() => setOpen(true)}
          className="no-print fixed right-4 bottom-5 z-40 inline-flex items-center gap-2 rounded-full bg-[var(--accent)] px-4 py-3 text-sm font-semibold text-white shadow-lg transition hover:bg-[var(--accent-hover)] sm:right-6 sm:bottom-6"
          aria-label="AI 음향 팀장 열기"
        >
          <Sparkles className="h-4 w-4" />
          <span>AI 음향 팀장</span>
        </button>
      )}

      {/* 배경 오버레이 (모바일 중심) */}
      {open && (
        <div
          className="no-print fixed inset-0 z-50 bg-black/35 backdrop-blur-[1px] lg:bg-black/15"
          onClick={() => setOpen(false)}
          aria-hidden="true"
        />
      )}

      {/* 우측 슬라이드 패널 / 모바일 풀시트 */}
      <aside
        role="dialog"
        aria-label="AI 음향 팀장"
        className={`no-print fixed inset-y-0 right-0 z-[60] flex w-full max-w-[440px] flex-col border-l border-[var(--border)] bg-[var(--surface)] shadow-2xl transition-transform duration-200 ${
          open ? 'translate-x-0' : 'translate-x-full pointer-events-none'
        }`}
      >
        {/* 상단 헤더 */}
        <div
          className={`flex items-center justify-between gap-2 border-b px-4 py-3 ${
            mode === 'emergency'
              ? 'border-[var(--danger)]/35 bg-[var(--danger-soft)]'
              : 'border-[var(--border)] bg-[var(--surface)]'
          }`}
        >
          <div className="flex items-center gap-2.5">
            <span
              className={`inline-flex h-8 w-8 items-center justify-center rounded-xl text-white ${
                mode === 'emergency' ? 'bg-[var(--danger)]' : 'bg-[var(--accent)]'
              }`}
            >
              {mode === 'emergency' ? <AlertTriangle className="h-4.5 w-4.5" /> : <Bot className="h-4.5 w-4.5" />}
            </span>
            <div>
              <h2 className="m-0 text-sm font-bold text-[var(--ink)]">
                {mode === 'emergency' ? '🚨 방송실 응급실 AI' : 'AI 음향 팀장'}
              </h2>
              <p className="m-0 text-[11px] text-[var(--ink-muted)]">
                {quota ? `오늘 남은 질문 ${quota.remaining} / ${quota.limit}회` : '우리 교회 장비 맞춤 · 하루 100회 질문 가능'}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1">
            {messages.length > 0 && (
              <button
                type="button"
                onClick={() => setMessages([])}
                className="rounded-lg p-1.5 text-[var(--ink-muted)] hover:bg-[var(--surface-subtle)] hover:text-[var(--ink)]"
                title="대화 비우기"
                aria-label="대화 비우기"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            )}
            <button
              type="button"
              onClick={() => setOpen(false)}
              className="rounded-lg p-1.5 text-[var(--ink-muted)] hover:bg-[var(--surface-subtle)] hover:text-[var(--ink)]"
              aria-label="닫기"
            >
              <X className="h-4.5 w-4.5" />
            </button>
          </div>
        </div>

        {/* 모드 스위치 + 현재 컨텍스트 & 장비 프로필 바 */}
        <div className="border-b border-[var(--border)] bg-[var(--bg)]/80 px-4 py-2.5 space-y-2">
          <div className="grid grid-cols-2 gap-1.5 rounded-xl border border-[var(--border)] bg-[var(--surface)] p-1">
            <button
              type="button"
              onClick={() => setMode('tutor')}
              className={`rounded-lg py-1.5 text-xs font-semibold transition ${
                mode === 'tutor'
                  ? 'bg-[var(--accent)] text-white'
                  : 'text-[var(--ink-muted)] hover:text-[var(--ink)]'
              }`}
            >
              📘 일반 학습 튜터
            </button>
            <button
              type="button"
              onClick={() => setMode('emergency')}
              className={`rounded-lg py-1.5 text-xs font-semibold transition ${
                mode === 'emergency'
                  ? 'bg-[var(--danger)] text-white'
                  : 'text-[var(--ink-muted)] hover:text-[var(--danger)]'
              }`}
            >
              🚨 방송실 응급실
            </button>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-1.5 text-[11px]">
            <span className="inline-flex max-w-[235px] items-center gap-1 truncate rounded-md bg-[var(--surface)] border border-[var(--border)] px-2 py-0.5 text-[var(--ink-muted)]">
              <BookOpen className="h-3 w-3 shrink-0 text-[var(--accent)]" />
              <span className="truncate">{pageContext.title}</span>
            </span>

            <button
              type="button"
              onClick={() => window.dispatchEvent(new CustomEvent('modu-sound:open-profile'))}
              className="inline-flex items-center gap-1 rounded-md border border-[var(--amber)]/35 bg-[var(--amber-soft)] px-2 py-0.5 font-semibold text-[var(--amber)] hover:opacity-90"
            >
              <Settings2 className="h-3 w-3" />
              {profile.mixer}
            </button>
          </div>
        </div>

        {/* 대화 본문 */}
        <div ref={scrollRef} className="flex-1 overflow-y-auto px-4 py-4 space-y-4">
          {messages.length === 0 ? (
            <div className="space-y-4">
              {mode === 'emergency' ? (
                <div className="rounded-xl border border-[var(--danger)]/35 bg-[var(--danger-soft)] p-4">
                  <p className="m-0 text-xs font-bold text-[var(--danger)]">
                    예배 중 돌발 상황이신가요? 지금 증상을 바로 누르세요!
                  </p>
                  <p className="m-0 mt-1 text-xs leading-relaxed text-[var(--ink)]">
                    <strong>3초 응급조치 한 줄</strong>과 우리 교회 장비({profile.mixer}) 기준 단계별 점검을 즉시 알려 드립니다.
                  </p>
                  <div className="mt-3 grid grid-cols-2 gap-2">
                    {EMERGENCY_QUICK_SYMPTOMS.map((item) => (
                      <button
                        key={item.label}
                        type="button"
                        onClick={() => sendMessage(item.prompt, 'emergency')}
                        className="rounded-xl border border-[var(--danger)]/35 bg-[var(--surface)] px-3 py-2.5 text-left text-xs font-bold text-[var(--ink)] transition hover:border-[var(--danger)] hover:bg-[var(--danger)] hover:text-white"
                      >
                        🚨 {item.label}
                      </button>
                    ))}
                  </div>
                </div>
              ) : (
                <div className="rounded-xl border border-[var(--border)] bg-[var(--bg)] p-4">
                  <p className="m-0 text-sm font-bold text-[var(--ink)]">
                    안녕하세요, AI 음향 팀장입니다.
                  </p>
                  <p className="m-0 mt-1 text-xs leading-relaxed text-[var(--ink-muted)]">
                    지금 읽고 있는 <strong>{pageContext.title}</strong> 내용부터 우리 교회({profile.mixer},{' '}
                    {profile.roomSize}) 실전 세팅까지 무엇이든 편하게 물어보세요.
                  </p>
                  <div className="mt-3 space-y-1.5">
                    {TUTOR_STARTERS.map((q) => (
                      <button
                        key={q}
                        type="button"
                        onClick={() => sendMessage(q, 'tutor')}
                        className="block w-full rounded-lg border border-[var(--border)] bg-[var(--surface)] px-3 py-2 text-left text-xs text-[var(--ink)] transition hover:border-[var(--accent)] hover:bg-[var(--accent-soft)]/50"
                      >
                        “{q}”
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
          ) : (
            messages.map((msg) => (
              <div
                key={msg.id}
                className={`flex flex-col ${msg.role === 'user' ? 'items-end' : 'items-start'}`}
              >
                <div
                  className={`max-w-[92%] rounded-2xl px-3.5 py-2.5 text-[13px] ${
                    msg.role === 'user'
                      ? 'bg-[var(--accent)] text-white rounded-br-sm'
                      : msg.isError
                        ? 'border border-[var(--danger)]/40 bg-[var(--danger-soft)] text-[var(--ink)] rounded-bl-sm'
                        : 'border border-[var(--border)] bg-[var(--bg)] text-[var(--ink)] rounded-bl-sm'
                  }`}
                >
                  {/* 응급실 3초 배너 */}
                  {msg.emergencyBanner && (
                    <div className="mb-2.5 rounded-xl bg-[var(--danger)] px-3 py-2 text-xs font-bold text-white shadow-xs">
                      <span className="block text-[10px] uppercase tracking-wider opacity-85">
                        ⚡ 3초 최우선 응급조치
                      </span>
                      {msg.emergencyBanner}
                    </div>
                  )}

                  <div>{renderFormattedText(msg.content)}</div>

                  {/* 시뮬레이터 연동 카드 */}
                  {msg.simulatorAction && <SimulatorPreviewCard action={msg.simulatorAction} />}

                  {/* 관련 포털 링크 칩 */}
                  {msg.relatedLinks && msg.relatedLinks.length > 0 && (
                    <div className="mt-2.5 flex flex-wrap gap-1.5 border-t border-[var(--border)] pt-2">
                      {msg.relatedLinks.map((lnk) => (
                        <a
                          key={lnk.href + lnk.title}
                          href={lnk.href}
                          className="inline-flex items-center gap-1 rounded-full border border-[var(--border)] bg-[var(--surface)] px-2.5 py-0.5 text-[11px] font-medium text-[var(--accent)] hover:bg-[var(--accent-soft)]"
                        >
                          {lnk.title}
                          <ArrowUpRight className="h-3 w-3" />
                        </a>
                      ))}
                    </div>
                  )}

                  {/* 버튼식 역질문 선택지 */}
                  {msg.quickReplies && msg.quickReplies.length > 0 && (
                    <div className="mt-2.5 flex flex-wrap gap-1.5">
                      {msg.quickReplies.map((qr) => (
                        <button
                          key={qr}
                          type="button"
                          disabled={loading}
                          onClick={() => sendMessage(qr)}
                          className="rounded-lg border border-[var(--accent)]/40 bg-[var(--surface)] px-2.5 py-1.5 text-left text-[11.5px] font-semibold text-[var(--accent)] transition hover:bg-[var(--accent)] hover:text-white disabled:opacity-50"
                        >
                          {qr}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            ))
          )}

          {loading && (
            <div className="flex items-center gap-2 text-xs text-[var(--ink-muted)]">
              <Loader2 className="h-4 w-4 animate-spin text-[var(--accent)]" />
              <span>AI 음향 팀장이 답변을 정리하고 있습니다…</span>
            </div>
          )}
        </div>

        {/* 입력 영역 */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            sendMessage(input);
          }}
          className="border-t border-[var(--border)] bg-[var(--surface)] p-3"
        >
          <div className="flex items-end gap-2">
            <textarea
              rows={2}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && !e.shiftKey) {
                  e.preventDefault();
                  sendMessage(input);
                }
              }}
              placeholder={
                mode === 'emergency'
                  ? '지금 방송실 상황을 짧게 입력하세요… (Enter 전송)'
                  : '음향 원리나 베링거 X32 조작법을 물어보세요…'
              }
              className="flex-1 resize-none rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3 py-2 text-xs leading-relaxed text-[var(--ink)] placeholder:text-[var(--ink-muted)] focus:border-[var(--accent)] focus:outline-none"
            />
            <button
              type="submit"
              disabled={loading || !input.trim()}
              className={`inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-white transition disabled:opacity-40 ${
                mode === 'emergency'
                  ? 'bg-[var(--danger)] hover:opacity-90'
                  : 'bg-[var(--accent)] hover:bg-[var(--accent-hover)]'
              }`}
              aria-label="전송"
            >
              <Send className="h-4 w-4" />
            </button>
          </div>
          <p className="m-0 mt-1.5 text-[10px] text-[var(--ink-muted)]">
            음향·예배 방송 외 주제는 답변하지 않습니다 · Shift+Enter 줄바꿈
          </p>
        </form>
      </aside>
    </>
  );
}
