import { useCallback, useEffect, useRef, useState } from 'react';
import { Play, RotateCcw, Square, VolumeX } from 'lucide-react';

/* 청력 보호: 마스터 게인 절대 상한 */
const MAX_SAFE_GAIN = 0.15;
const AUTO_STOP_MS = 8000;

const GEQ_BANDS = [
  20, 25, 31.5, 40, 50, 63, 80, 100, 125, 160, 200, 250, 315, 400, 500, 630, 800, 1000, 1250, 1600, 2000, 2500, 3150,
  4000, 5000, 6300, 8000, 10000, 12500, 16000, 20000,
];

const TARGETS: Record<number, { name: string; character: string; cause: string }> = {
  125: { name: '125Hz · 붕~', character: '바닥이 울리는 낮고 둔한 “붕—”. 귀보다 몸으로 먼저 느껴집니다.', cause: '방 공명, 구즈넥 근접 효과, 벽·모서리 옆 모니터. HPF를 먼저 확인하세요.' },
  250: { name: '250Hz · 웅~', character: '통 속에서 울리는 듯한 “웅—”. 말소리가 먹먹해지는 대역입니다.', cause: '핀 마이크의 가슴 울림, 강대상 상판 반사에서 흔합니다.' },
  400: { name: '400Hz · 워~', character: '상자 안에서 “워—” 하는 답답한 소리.', cause: '작은 예배당의 공명, 마이크를 감싸 쥐는 습관.' },
  500: { name: '500Hz · 오~', character: '둥근 “오—” 모음 같은 소리.', cause: '웨지 모니터와 보컬 마이크 조합에서 자주 생깁니다.' },
  800: { name: '800Hz · 아~', character: '코맹맹이·확성기 느낌의 “아—”.', cause: '딱딱한 뒷벽 반사, 메인 스피커 앞 마이크.' },
  1000: { name: '1kHz · 삐(낮은)', character: '시보 알림음과 비슷한 또렷한 “뚜—”. 기준 음으로 외워 두세요.', cause: '모니터·메인 레벨 과다 시 가장 알아차리기 쉬운 피드백.' },
  1600: { name: '1.6kHz · 이~', character: '“에/이” 사이의 날 선 소리. 전화기 느낌입니다.', cause: '핸드 마이크를 내려 웨지를 향하게 할 때.' },
  2000: { name: '2kHz · 히~', character: '찌르는 느낌이 시작되는 “히—”.', cause: '보컬 마이크 존재감 피크 + 웨지 고음.' },
  2500: { name: '2.5kHz · 삐~', character: '귀가 아주 민감한 날카로운 “삐—”.', cause: '구즈넥·보컬 마이크에서 가장 흔한 대역 중 하나입니다.' },
  3150: { name: '3.15kHz · 삐이~', character: '휘파람보다 날카로운 “삐이—”.', cause: '콘덴서 마이크 감도 피크, 높은 게인.' },
  4000: { name: '4kHz · 찌~', character: '금속성의 가늘고 센 “찌—”.', cause: '모니터 혼 정면에 마이크가 놓였을 때.' },
  6300: { name: '6.3kHz · 씨~', character: '“ㅅ” 발음처럼 아주 가늘게 “씨—”.', cause: '핀·이어셋 콘덴서, 과한 고음 부스트.' },
};

const TARGET_FREQS = Object.keys(TARGETS).map(Number).sort((a, b) => a - b);

function label(f: number): string {
  return f >= 1000 ? `${f / 1000}k` : `${f}`;
}

type Status = 'idle' | 'ringing' | 'paused' | 'solved';

export default function FeedbackTrainerSimulator() {
  const [target, setTarget] = useState<number | null>(null);
  const [status, setStatus] = useState<Status>('idle');
  const [cuts, setCuts] = useState<number[]>(() => GEQ_BANDS.map(() => 0));
  const [wrong, setWrong] = useState<number[]>([]);
  const [level, setLevel] = useState<'beginner' | 'intermediate'>('beginner');
  const [volume, setVolume] = useState(50);
  const [score, setScore] = useState(0);
  const [streak, setStreak] = useState(0);
  const [rounds, setRounds] = useState(0);
  const [message, setMessage] = useState('스피커 볼륨을 먼저 작게 줄인 뒤 “문제 시작”을 누르세요.');
  const [tick, setTick] = useState(0);
  // 라운드 중에 RTA를 한 번이라도 보았으면 초급 점수 적용
  const peeked = useRef(false);

  const ctxRef = useRef<AudioContext | null>(null);
  const voiceRef = useRef<{ osc: OscillatorNode; gain: GainNode } | null>(null);
  const timerRef = useRef<number>(0);
  const playIdRef = useRef(0);

  const gainFor = useCallback((freq: number, vol: number) => {
    // 귀가 민감한 2~6kHz는 추가 감쇠, 저역은 상한 이내에서 유지
    const protect = freq >= 1600 ? 0.4 : freq >= 800 ? 0.6 : 1;
    return Math.min(MAX_SAFE_GAIN, MAX_SAFE_GAIN * (vol / 100) * protect);
  }, []);

  const stopTone = useCallback(() => {
    playIdRef.current += 1;
    window.clearTimeout(timerRef.current);
    const voice = voiceRef.current;
    const ctx = ctxRef.current;
    voiceRef.current = null;
    if (!voice || !ctx) return;
    const now = ctx.currentTime;
    voice.gain.gain.cancelScheduledValues(now);
    voice.gain.gain.setValueAtTime(voice.gain.gain.value, now);
    voice.gain.gain.linearRampToValueAtTime(0, now + 0.04);
    try {
      voice.osc.stop(now + 0.05);
    } catch {
      // 이미 정지됨
    }
    voice.osc.onended = () => {
      voice.osc.disconnect();
      voice.gain.disconnect();
    };
  }, []);

  const pause = useCallback(() => {
    stopTone();
    setStatus((s) => (s === 'ringing' ? 'paused' : s));
  }, [stopTone]);

  const playTone = useCallback(
    async (freq: number) => {
      stopTone();
      const playId = playIdRef.current;
      const AudioCtx =
        window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return;
      if (!ctxRef.current) ctxRef.current = new AudioCtx();
      const ctx = ctxRef.current;
      if (ctx.state === 'suspended') await ctx.resume();
      // resume 대기 중에 정지를 눌렀으면 재생하지 않음
      if (playId !== playIdRef.current) return;

      const limiter = ctx.createDynamicsCompressor();
      limiter.threshold.value = -18;
      limiter.knee.value = 6;
      limiter.ratio.value = 20;
      limiter.attack.value = 0.003;
      limiter.release.value = 0.1;

      const gain = ctx.createGain();
      const osc = ctx.createOscillator();
      osc.type = 'sine';
      osc.frequency.value = freq;

      // 실제 하울링처럼 천천히 커지는 부드러운 램프 (클릭음 없음)
      const now = ctx.currentTime;
      gain.gain.setValueAtTime(0, now);
      gain.gain.linearRampToValueAtTime(gainFor(freq, volume), now + 1.8);

      // 리미터(자동 메이크업 게인 포함)를 먼저 거친 뒤 게인을 걸어 최종 출력이 상한을 넘지 않게 함
      osc.connect(limiter);
      limiter.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      voiceRef.current = { osc, gain };
      timerRef.current = window.setTimeout(() => {
        pause();
        setMessage('청력 보호를 위해 자동으로 멈췄습니다. “다시 듣기”를 눌러 이어가세요.');
      }, AUTO_STOP_MS);
    },
    [gainFor, pause, stopTone, volume],
  );

  // 볼륨 슬라이더 실시간 반영
  useEffect(() => {
    const voice = voiceRef.current;
    const ctx = ctxRef.current;
    if (!voice || !ctx || target === null) return;
    voice.gain.gain.cancelScheduledValues(ctx.currentTime);
    voice.gain.gain.setTargetAtTime(gainFor(target, volume), ctx.currentTime, 0.05);
  }, [volume, target, gainFor]);

  // 언마운트·탭 전환·ESC 시 즉시 정지
  useEffect(() => {
    const onHide = () => {
      if (document.hidden) pause();
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') pause();
    };
    document.addEventListener('visibilitychange', onHide);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('visibilitychange', onHide);
      document.removeEventListener('keydown', onKey);
      stopTone();
      ctxRef.current?.close().catch(() => {});
      ctxRef.current = null;
    };
  }, [pause, stopTone]);

  // RTA 흔들림
  useEffect(() => {
    if (level !== 'beginner') return;
    const id = window.setInterval(() => setTick((t) => t + 1), 160);
    return () => window.clearInterval(id);
  }, [level]);

  const newRound = () => {
    const pool = TARGET_FREQS.filter((f) => f !== target);
    const next = pool[Math.floor(Math.random() * pool.length)];
    setTarget(next);
    setCuts(GEQ_BANDS.map(() => 0));
    setWrong([]);
    setStatus('ringing');
    setRounds((r) => r + 1);
    peeked.current = level === 'beginner';
    setMessage('하울링 발생! 어느 대역일까요? GEQ에서 해당 밴드를 -6dB 깎으세요.');
    void playTone(next);
  };

  const replay = () => {
    if (target === null) return;
    setStatus('ringing');
    setMessage('다시 재생 중입니다. 해당 밴드를 -6dB 깎으세요.');
    void playTone(target);
  };

  const applyCut = (idx: number, value: number) => {
    setCuts((prev) => prev.map((v, i) => (i === idx ? value : v)));
    if (value > -6 || target === null || status === 'solved' || status === 'idle') return;
    const freq = GEQ_BANDS[idx];
    if (freq === target) {
      stopTone();
      const base = wrong.length === 0 ? 100 : wrong.length === 1 ? 60 : 30;
      const points = Math.round(base * (peeked.current ? 1 : 1.5));
      setScore((s) => s + points);
      setStreak((s) => (wrong.length === 0 ? s + 1 : 0));
      setStatus('solved');
      setMessage(`정답! 하울링이 멈췄습니다. +${points}점`);
    } else if (!wrong.includes(freq)) {
      setWrong((w) => [...w, freq]);
      setStreak(0);
      const octaves = Math.log2(target / freq);
      const direction = octaves > 0 ? '더 높은' : '더 낮은';
      setMessage(
        Math.abs(octaves) <= 0.4
          ? `아깝습니다! ${label(freq)}Hz 바로 근처예요. ${direction} 쪽을 보세요.`
          : `${label(freq)}Hz는 아닙니다. 아직 울립니다 — ${direction} 대역입니다.`,
      );
    }
  };

  const resetAll = () => {
    stopTone();
    setTarget(null);
    setStatus('idle');
    setCuts(GEQ_BANDS.map(() => 0));
    setWrong([]);
    setScore(0);
    setStreak(0);
    setRounds(0);
    setMessage('초기화했습니다. “문제 시작”을 누르세요.');
  };

  const rtaHeight = (freq: number, idx: number) => {
    const noise = 14 + Math.sin(tick * 0.8 + idx * 1.9) * 6 + Math.sin(tick * 1.7 + idx * 0.7) * 4;
    if (status !== 'ringing' || target === null) return noise;
    const dist = Math.abs(Math.log2(freq / target));
    if (dist < 0.1) return 94 + Math.sin(tick * 2) * 3;
    if (dist < 0.4) return 38 + noise * 0.4;
    return noise;
  };

  const info = target !== null ? TARGETS[target] : null;

  return (
    <div
      id="sim-feedback-trainer"
      data-simulator-id="feedback-trainer"
      className="my-8 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4 sm:p-6 shadow-xs text-[var(--ink)] leading-normal"
    >
      <div className="mb-3 flex flex-wrap items-start justify-between gap-3 border-b border-[var(--border)] pb-3">
        <div>
          <div className="flex items-center gap-2">
            <span className="font-mono-num rounded-md bg-[var(--accent-soft)] px-2 py-0.5 text-[11px] font-bold text-[var(--accent)]">
              EAR TRAINING
            </span>
            <h3 style={{ margin: 0 }} className="m-0 text-lg font-bold">하울링 청음 & 링잉아웃 트레이너</h3>
          </div>
          <div className="m-0 mt-1 text-xs text-[var(--ink-muted)]">
            12개 교회 피드백 대역 중 하나가 출제됩니다. 부드러운 사인파 · 낮은 볼륨 상한 · 8초 자동 정지.
          </div>
        </div>
        <button
          type="button"
          onClick={resetAll}
          className="rounded-lg border border-[var(--border)] p-2 text-[var(--ink-muted)] hover:text-[var(--ink)]"
          aria-label="점수와 문제 초기화"
          title="초기화"
        >
          <RotateCcw className="h-4 w-4" />
        </button>
      </div>

      <div className="mb-3 rounded-lg border border-[var(--danger)]/40 bg-[var(--danger-soft)] px-3 py-2 text-xs">
        <strong>귀 보호:</strong> 기기 볼륨을 작게 시작하세요. 이어폰은 특히 주의하고, 불편하면 즉시 <strong>정지</strong>(또는 ESC) 하세요. 예배당 메인 스피커에 연결한 채 사용하지 마세요.
      </div>

      <div className="mb-3 flex flex-wrap items-center gap-2">
        <button type="button" onClick={newRound} className="inline-flex items-center gap-1.5 rounded-xl bg-[var(--accent)] px-4 py-2 text-sm font-semibold text-white hover:bg-[var(--accent-hover)]">
          <Play className="h-4 w-4" /> {rounds === 0 ? '문제 시작' : '다음 문제'}
        </button>
        <button type="button" onClick={replay} disabled={target === null || status === 'solved' || status === 'ringing'} className="rounded-xl border border-[var(--border)] px-3 py-2 text-sm font-semibold disabled:opacity-40">
          다시 듣기
        </button>
        <button
          type="button"
          onClick={() => {
            pause();
            setMessage('소리를 정지했습니다.');
          }}
          className="inline-flex items-center gap-1.5 rounded-xl bg-[var(--danger)] px-5 py-2 text-sm font-bold text-white hover:opacity-90"
        >
          <Square className="h-4 w-4" /> 즉시 정지
        </button>
        <label className="ml-auto flex items-center gap-2 text-xs text-[var(--ink-muted)]">
          <VolumeX className="h-3.5 w-3.5" /> 톤 볼륨
          <input type="range" min={10} max={100} step={5} value={volume} onChange={(e) => setVolume(Number(e.target.value))} className="studio-slider w-24" />
          <span className="font-mono-num w-9">{volume}%</span>
        </label>
      </div>

      <div className="mb-3 flex flex-wrap items-center gap-2 text-xs">
        {(['beginner', 'intermediate'] as const).map((l) => (
          <button
            key={l}
            type="button"
            aria-pressed={level === l}
            onClick={() => {
              setLevel(l);
              if (l === 'beginner' && status !== 'solved') peeked.current = true;
            }}
            className={`rounded-lg border px-3 py-1.5 font-semibold ${
              level === l ? 'border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent)]' : 'border-[var(--border)] text-[var(--ink-muted)]'
            }`}
          >
            {l === 'beginner' ? '초급: RTA 켜고 찾기' : '중급: 귀로만 (1.5배 점수)'}
          </button>
        ))}
        <span className="font-mono-num ml-auto font-bold">
          점수 {score} · 연속 {streak} · {rounds}문제
        </span>
      </div>

      {/* RTA */}
      <div className="mb-3 rounded-xl bg-black p-2">
        <div className="font-mono-num mb-1 text-[10px] text-emerald-400">RTA {level === 'beginner' ? 'ON' : 'OFF — 귀로 찾으세요'}</div>
        <div className="flex h-20 items-end gap-px" role="img" aria-label={level === 'beginner' && status === 'ringing' && target ? `RTA: ${label(target)}Hz 부근이 높게 솟아 있음` : 'RTA 화면'}>
          {GEQ_BANDS.map((f, i) => (
            <div
              key={f}
              className="flex-1 rounded-t-sm bg-emerald-500"
              style={{ height: level === 'beginner' ? `${Math.max(3, rtaHeight(f, i))}%` : '2%' }}
            />
          ))}
        </div>
      </div>

      {/* 31밴드 GEQ */}
      <div className="overflow-x-auto rounded-xl border border-[var(--border)] bg-[var(--bg)] p-2">
        <div className="flex min-w-[620px] gap-px">
          {GEQ_BANDS.map((f, i) => {
            const isAnswer = status === 'solved' && f === target;
            const isWrong = wrong.includes(f);
            return (
              <div key={f} className="flex flex-1 flex-col items-center gap-1">
                <span className="font-mono-num text-[9px] text-[var(--ink-muted)]">{cuts[i]}</span>
                <input
                  type="range"
                  min={-12}
                  max={0}
                  step={3}
                  value={cuts[i]}
                  onChange={(e) => applyCut(i, Number(e.target.value))}
                  aria-label={`${label(f)}Hz 컷`}
                  className="h-28 w-4 cursor-pointer"
                  style={{ writingMode: 'vertical-lr', direction: 'rtl', accentColor: isAnswer ? '#059669' : 'var(--accent)' }}
                />
                <button
                  type="button"
                  onClick={() => applyCut(i, cuts[i] <= -6 ? 0 : -6)}
                  aria-label={`${label(f)}Hz ${cuts[i] <= -6 ? '컷 해제' : '-6dB 컷'}`}
                  className={`font-mono-num flex h-10 w-full items-center justify-center rounded text-[9px] font-bold ${
                    isAnswer
                      ? 'bg-emerald-600 text-white'
                      : isWrong
                        ? 'bg-[var(--danger-soft)] text-[var(--danger)]'
                        : 'bg-[var(--surface-subtle)] text-[var(--ink)] hover:bg-[var(--accent-soft)]'
                  }`}
                  style={{ writingMode: 'vertical-rl' }}
                >
                  {label(f)}
                </button>
              </div>
            );
          })}
        </div>
      </div>
      <div className="m-0 mt-1 text-[11px] text-[var(--ink-muted)]">밴드 이름을 누르면 바로 -6dB, 페이더를 끌어내려도 됩니다. 좁은 화면에서는 좌우로 밀어 보세요.</div>

      <div className="mt-3 rounded-xl bg-[var(--surface-subtle)] px-4 py-3 text-xs leading-relaxed" role="status">
        <strong className={status === 'solved' ? 'text-emerald-700 dark:text-emerald-400' : 'text-[var(--accent)]'}>{message}</strong>
        {status === 'solved' && info && (
          <div className="mt-2 space-y-1">
            <div className="font-bold">{info.name}</div>
            <div>음색 특징: {info.character}</div>
            <div className="text-[var(--ink-muted)]">현장 원인: {info.cause}</div>
          </div>
        )}
      </div>
    </div>
  );
}
