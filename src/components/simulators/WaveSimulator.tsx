import { useCallback, useEffect, useRef, useState } from 'react';
import { Play, RotateCcw, Sparkles, Volume2, VolumeX } from 'lucide-react';
import {
  consumePendingSimulatorAction,
  SIM_EVENT_NAME,
  type SimulatorActionEventDetail,
  type WaveSimPayload,
} from './SimulatorBridge';

const MIN_FREQ = 60;
const MAX_FREQ = 8000;
const MAX_SAFE_MASTER_GAIN = 0.2; // 청력 보호 안전 상한 (0.25 이하 엄수)

interface WavePreset {
  id: string;
  name: string;
  freq: number;
  harmonics: [number, number, number, number];
  note: string;
}

const PRESETS: WavePreset[] = [
  {
    id: 'sine',
    name: '순음 (Sine 440Hz)',
    freq: 440,
    harmonics: [0, 0, 0, 0],
    note: '배음이 없는 440Hz 사인파로, 음높이는 라(A4)다. 배음을 더하기 전의 기준 소리로 쓴다.',
  },
  {
    id: 'flute',
    name: '플루트 (부드러운 배음)',
    freq: 523,
    harmonics: [0.32, 0.12, 0.04, 0.02],
    note: '기본음이 강하고 2·3차 배음이 조금 섞인 합성음이다. 높은 차수의 배음이 약해 사인파에 가까운 맑은 음색이 난다.',
  },
  {
    id: 'male-sermon',
    name: '남성 설교 (130Hz)',
    freq: 130,
    harmonics: [0.65, 0.45, 0.28, 0.18],
    note: '130Hz는 성인 남성 말소리의 기본 주파수(대략 85~180Hz) 안에 든다. 이 합성음의 배음은 650Hz까지만 있으므로, 실제 목소리의 명료도를 좌우하는 2~4kHz 대역의 자음 성분은 들어 있지 않다.',
  },
  {
    id: 'female-vocal',
    name: '여성 보컬 (260Hz)',
    freq: 260,
    harmonics: [0.55, 0.35, 0.24, 0.15],
    note: '260Hz는 가온 도(C4) 부근으로, 여성이 노래할 때 흔히 쓰는 음역이다. 여성이 말할 때의 기본 주파수(대략 165~255Hz)보다는 조금 높다.',
  },
  {
    id: 'clarity',
    name: '명료도 대역 (2.5kHz)',
    freq: 2500,
    harmonics: [0.15, 0.05, 0, 0],
    note: '말의 내용을 알아듣는 데 중요한 대략 2~4kHz 대역에 속한다. 귀의 감도가 높은 대역이므로 작은 음량으로 짧게 듣는다.',
  },
  {
    id: 'sibilance',
    name: '치찰음 (6kHz)',
    freq: 6000,
    harmonics: [0, 0, 0, 0],
    note: '‘스’, ‘쓰’, ‘치’ 같은 치찰음이 나타나는 대략 5~8kHz 대역에 속한다. 치찰음이 지나칠 때에는 디에서(De-Esser)나 EQ로 이 대역을 줄인다.',
  },
  {
    id: 'feedback',
    name: '하울링 주의 (2.8kHz)',
    freq: 2800,
    harmonics: [0.05, 0, 0, 0],
    note: '하울링이 났을 때 들리는 높은 지속음의 한 예다. 실제 하울링 주파수는 마이크와 스피커, 공간에 따라 달라진다.',
  },
];

function freqToSlider(freq: number): number {
  const clamped = Math.max(MIN_FREQ, Math.min(MAX_FREQ, freq));
  return (Math.log(clamped / MIN_FREQ) / Math.log(MAX_FREQ / MIN_FREQ)) * 1000;
}

function sliderToFreq(val: number): number {
  const raw = MIN_FREQ * Math.pow(MAX_FREQ / MIN_FREQ, val / 1000);
  return raw >= 1000 ? Math.round(raw / 10) * 10 : Math.round(raw);
}

function dbToLinear(db: number): number {
  return Math.pow(10, db / 20);
}

function formatFreq(hz: number): string {
  return hz >= 1000 ? `${(hz / 1000).toFixed(2).replace(/\.00$/, '')} kHz` : `${Math.round(hz)} Hz`;
}

function getBandGuide(hz: number): { label: string; desc: string } {
  if (hz < 80) return { label: '초저역 (Sub)', desc: '냉난방기 소음과 바닥 진동이 섞여 드는 대역이다. 설교와 보컬 채널에서는 HPF로 줄인다.' };
  if (hz < 250) return { label: '저역 (Warmth)', desc: '말소리의 기본음이 놓이는 대역으로 목소리의 두께와 관련되며, 지나치면 소리가 웅웅거린다.' };
  if (hz < 500) return { label: '중저역 (Body/Mud)', desc: '보컬의 낮은 배음과 피아노·기타의 몸통이 겹치는 대역이어서 여러 채널이 합쳐지면 먹먹해지기 쉽다.' };
  if (hz < 1500) return { label: '중역 (Mid)', desc: '목소리의 배음이 많이 모여 있는 대역이다. 지나치면 콧소리나 확성기를 거친 듯한 소리가 된다.' };
  if (hz < 4500) return { label: '중고역 (Presence)', desc: '말의 내용을 알아듣는 데 중요한 자음 성분이 놓이는 대역이다. 귀의 감도가 높아 조금만 지나쳐도 날카롭게 들린다.' };
  return { label: '고역 (Sibilance / Air)', desc: '치찰음(대략 5~8kHz)과 그 위의 고역이 놓이는 대역이다. 지나치면 귀가 쉽게 피로해진다.' };
}

export default function WaveSimulator() {
  const [freq, setFreq] = useState(260);
  const [volumeDb, setVolumeDb] = useState(-14);
  const [harmonics, setHarmonics] = useState<[number, number, number, number]>([0.45, 0.25, 0.14, 0.08]);
  const [isPlaying, setIsPlaying] = useState(false);
  const [activePreset, setActivePreset] = useState<string>('female-vocal');
  const [aiBanner, setAiBanner] = useState<string | null>(null);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const masterGainRef = useRef<GainNode | null>(null);
  const oscNodesRef = useRef<OscillatorNode[]>([]);
  const harmonicGainsRef = useRef<GainNode[]>([]);
  const rafRef = useRef<number>(0);

  const stopAudio = useCallback(() => {
    const ctx = audioCtxRef.current;
    const master = masterGainRef.current;
    if (ctx && master) {
      const now = ctx.currentTime;
      master.gain.cancelScheduledValues(now);
      master.gain.setValueAtTime(master.gain.value, now);
      master.gain.linearRampToValueAtTime(0.0001, now + 0.045);

      const oscs = oscNodesRef.current;
      oscNodesRef.current = [];
      harmonicGainsRef.current = [];
      window.setTimeout(() => {
        oscs.forEach((o) => {
          try {
            o.stop();
            o.disconnect();
          } catch {
            // already stopped
          }
        });
      }, 65);
    }
    setIsPlaying(false);
  }, []);

  const computeNormalizedGain = useCallback(
    (volDb: number, h: [number, number, number, number], f: number) => {
      const sumWeights = 1 + h[0] + h[1] + h[2] + h[3];
      // 고주파(2kHz~6kHz)는 등청감 곡선상 귀가 훨씬 민감하므로 추가 보호 감쇠 적용
      const earProtect = f > 1800 ? 0.52 : f > 900 ? 0.72 : 1;
      const linear = dbToLinear(volDb) * MAX_SAFE_MASTER_GAIN * earProtect;
      return Math.min(MAX_SAFE_MASTER_GAIN, linear / Math.max(1, sumWeights * 0.72));
    },
    [],
  );

  const startAudio = useCallback(async () => {
    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;

    if (!audioCtxRef.current) {
      audioCtxRef.current = new AudioCtx();
    }
    const ctx = audioCtxRef.current;
    if (ctx.state === 'suspended') {
      await ctx.resume();
    }

    // 기존 오실레이터 정리
    oscNodesRef.current.forEach((o) => {
      try {
        o.stop();
        o.disconnect();
      } catch {
        // ignore
      }
    });

    // 안전 리미터 + 마스터 게인 체인
    const limiter = ctx.createDynamicsCompressor();
    limiter.threshold.value = -12;
    limiter.knee.value = 6;
    limiter.ratio.value = 12;
    limiter.attack.value = 0.003;
    limiter.release.value = 0.08;

    const master = ctx.createGain();
    const now = ctx.currentTime;
    const targetGain = computeNormalizedGain(volumeDb, harmonics, freq);
    master.gain.setValueAtTime(0.0001, now);
    master.gain.linearRampToValueAtTime(targetGain, now + 0.05);

    master.connect(limiter);
    limiter.connect(ctx.destination);
    masterGainRef.current = master;

    const weights = [1, harmonics[0], harmonics[1], harmonics[2], harmonics[3]];
    const oscs: OscillatorNode[] = [];
    const gains: GainNode[] = [];

    weights.forEach((w, idx) => {
      const multiple = idx + 1;
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'sine';
      const targetFreq = freq * multiple;
      osc.frequency.setValueAtTime(Math.min(targetFreq, 18500), now);
      // 나이퀴스트 안전: 18.5kHz 초과 배음은 음소거
      g.gain.setValueAtTime(targetFreq <= 18500 ? w : 0, now);
      osc.connect(g);
      g.connect(master);
      osc.start(now);
      oscs.push(osc);
      gains.push(g);
    });

    oscNodesRef.current = oscs;
    harmonicGainsRef.current = gains;
    setIsPlaying(true);
  }, [computeNormalizedGain, freq, harmonics, volumeDb]);

  // 실시간 파라미터 반영 (클릭 노이즈 없이 부드럽게)
  useEffect(() => {
    if (!isPlaying || !audioCtxRef.current || !masterGainRef.current) return;
    const ctx = audioCtxRef.current;
    const now = ctx.currentTime;
    const targetGain = computeNormalizedGain(volumeDb, harmonics, freq);
    masterGainRef.current.gain.setTargetAtTime(targetGain, now, 0.025);

    const weights = [1, harmonics[0], harmonics[1], harmonics[2], harmonics[3]];
    oscNodesRef.current.forEach((osc, idx) => {
      const f = freq * (idx + 1);
      osc.frequency.setTargetAtTime(Math.min(f, 18500), now, 0.02);
      const g = harmonicGainsRef.current[idx];
      if (g) {
        g.gain.setTargetAtTime(f <= 18500 ? weights[idx] : 0, now, 0.025);
      }
    });
  }, [computeNormalizedGain, freq, harmonics, isPlaying, volumeDb]);

  // 언마운트 시 오디오 완전 종료
  useEffect(() => {
    return () => {
      stopAudio();
      if (audioCtxRef.current) {
        audioCtxRef.current.close().catch(() => {});
      }
    };
  }, [stopAudio]);

  // AI 챗봇 SimulatorBridge 수신
  useEffect(() => {
    const applyPayload = (detail: SimulatorActionEventDetail) => {
      if (detail.simId !== 'wave') return;
      const p = detail.params as WaveSimPayload;
      if (typeof p.freq === 'number' && Number.isFinite(p.freq)) {
        setFreq(Math.max(MIN_FREQ, Math.min(MAX_FREQ, Math.round(p.freq))));
      }
      if (typeof p.volumeDb === 'number' && Number.isFinite(p.volumeDb)) {
        setVolumeDb(Math.max(-36, Math.min(0, Math.round(p.volumeDb))));
      }
      if (Array.isArray(p.harmonics) && p.harmonics.length === 4) {
        setHarmonics([
          Math.max(0, Math.min(1, Number(p.harmonics[0]) || 0)),
          Math.max(0, Math.min(1, Number(p.harmonics[1]) || 0)),
          Math.max(0, Math.min(1, Number(p.harmonics[2]) || 0)),
          Math.max(0, Math.min(1, Number(p.harmonics[3]) || 0)),
        ]);
      }
      setActivePreset('ai');
      setAiBanner(detail.label || p.label || 'AI 팀장이 추천한 설정을 적용했다.');
    };

    const pending = consumePendingSimulatorAction('wave');
    if (pending) applyPayload(pending);

    const onEvent = (e: Event) => {
      const ce = e as CustomEvent<SimulatorActionEventDetail>;
      if (ce.detail) applyPayload(ce.detail);
    };
    window.addEventListener(SIM_EVENT_NAME, onEvent);
    return () => window.removeEventListener(SIM_EVENT_NAME, onEvent);
  }, []);

  // 실시간 오실로스코프 Canvas 렌더링
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx2d = canvas.getContext('2d');
    if (!ctx2d) return;

    let phase = 0;

    const draw = () => {
      const dpr = window.devicePixelRatio || 1;
      const rect = canvas.getBoundingClientRect();
      const width = Math.max(280, Math.floor(rect.width));
      const height = 180;
      if (canvas.width !== width * dpr || canvas.height !== height * dpr) {
        canvas.width = width * dpr;
        canvas.height = height * dpr;
      }
      ctx2d.setTransform(dpr, 0, 0, dpr, 0, 0);

      const isDark = document.documentElement.classList.contains('dark');
      ctx2d.fillStyle = isDark ? '#12151a' : '#f6f4ef';
      ctx2d.fillRect(0, 0, width, height);

      // 격자선
      ctx2d.strokeStyle = isDark ? 'rgba(148,163,184,0.14)' : 'rgba(28,32,38,0.09)';
      ctx2d.lineWidth = 1;
      for (let i = 1; i < 4; i++) {
        const y = (height / 4) * i;
        ctx2d.beginPath();
        ctx2d.moveTo(0, y);
        ctx2d.lineTo(width, y);
        ctx2d.stroke();
      }
      for (let i = 1; i < 8; i++) {
        const x = (width / 8) * i;
        ctx2d.beginPath();
        ctx2d.moveTo(x, 0);
        ctx2d.lineTo(x, height);
        ctx2d.stroke();
      }

      // 중심 0선
      ctx2d.strokeStyle = isDark ? 'rgba(148,163,184,0.3)' : 'rgba(28,32,38,0.22)';
      ctx2d.beginPath();
      ctx2d.moveTo(0, height / 2);
      ctx2d.lineTo(width, height / 2);
      ctx2d.stroke();

      // 표시 주기 수 (주파수에 따라 시각적 밀도 변화)
      const cycles = 1.5 + (freqToSlider(freq) / 1000) * 6.5;
      const ampScale = dbToLinear(volumeDb);
      const weights = [1, harmonics[0], harmonics[1], harmonics[2], harmonics[3]];
      const weightSum = weights.reduce((a, b) => a + b, 0);

      // 기본음 점선 가이드
      ctx2d.strokeStyle = isDark ? 'rgba(232,156,69,0.32)' : 'rgba(184,100,25,0.28)';
      ctx2d.lineWidth = 1.25;
      ctx2d.setLineDash([4, 4]);
      ctx2d.beginPath();
      for (let x = 0; x <= width; x++) {
        const t = (x / width) * cycles * Math.PI * 2 + phase;
        const yVal = Math.sin(t) * (1 / Math.max(1, weightSum * 0.72)) * ampScale;
        const y = height / 2 - yVal * (height * 0.36);
        if (x === 0) ctx2d.moveTo(x, y);
        else ctx2d.lineTo(x, y);
      }
      ctx2d.stroke();
      ctx2d.setLineDash([]);

      // 합성 파형 (기본음 + 2~5차 배음)
      ctx2d.strokeStyle = isDark ? '#4cb3c9' : '#1b5e72';
      ctx2d.lineWidth = 2.5;
      ctx2d.beginPath();
      for (let x = 0; x <= width; x++) {
        const t = (x / width) * cycles * Math.PI * 2 + phase;
        let sum = 0;
        for (let k = 0; k < weights.length; k++) {
          sum += Math.sin(t * (k + 1)) * weights[k];
        }
        const normalized = (sum / Math.max(1, weightSum * 0.72)) * ampScale;
        const y = height / 2 - Math.max(-1.05, Math.min(1.05, normalized)) * (height * 0.36);
        if (x === 0) ctx2d.moveTo(x, y);
        else ctx2d.lineTo(x, y);
      }
      ctx2d.stroke();

      if (isPlaying) {
        phase += 0.055;
        rafRef.current = requestAnimationFrame(draw);
      }
    };

    draw();
    return () => cancelAnimationFrame(rafRef.current);
  }, [freq, harmonics, isPlaying, volumeDb]);

  const applyPreset = (preset: WavePreset) => {
    setFreq(preset.freq);
    setHarmonics([...preset.harmonics]);
    setActivePreset(preset.id);
    setAiBanner(null);
  };

  const updateHarmonic = (idx: number, val: number) => {
    setHarmonics((prev) => {
      const next = [...prev] as [number, number, number, number];
      next[idx] = val;
      return next;
    });
    setActivePreset('custom');
  };

  const band = getBandGuide(freq);
  const currentPresetNote = PRESETS.find((p) => p.id === activePreset)?.note;

  return (
    <div
      id="sim-wave"
      data-simulator-id="wave"
      className="my-8 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5 sm:p-6 shadow-xs"
    >
      {/* 헤더 */}
      <div className="mb-4 flex flex-wrap items-start justify-between gap-3 border-b border-[var(--border)] pb-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="font-mono-num rounded-md bg-[var(--accent-soft)] px-2 py-0.5 text-[11px] font-bold text-[var(--accent)]">
              SIM 01
            </span>
            <h3 className="m-0 text-lg font-bold text-[var(--ink)]">음파·주파수·배음 시뮬레이터</h3>
          </div>
          <p className="m-0 mt-1 text-xs text-[var(--ink-muted)]">
            기본 주파수의 사인파에 2~5차 배음을 더해 파형과 음색이 어떻게 달라지는지 화면과 소리로 확인한다. 소리는 합성음이며 출력에는 청력 보호용 리미터가 걸려 있다.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => (isPlaying ? stopAudio() : startAudio())}
            className={`inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-sm font-semibold transition ${
              isPlaying
                ? 'bg-[var(--danger)] text-white hover:opacity-90'
                : 'bg-[var(--accent)] text-white hover:bg-[var(--accent-hover)]'
            }`}
          >
            {isPlaying ? (
              <>
                <VolumeX className="h-4 w-4" />
                소리 끄기
              </>
            ) : (
              <>
                <Play className="h-4 w-4" />
                소리 들어보기
              </>
            )}
          </button>
          <button
            type="button"
            onClick={() => {
              stopAudio();
              applyPreset(PRESETS[3]);
              setVolumeDb(-14);
            }}
            className="rounded-xl border border-[var(--border)] p-2 text-[var(--ink-muted)] hover:bg-[var(--surface-subtle)] hover:text-[var(--ink)]"
            title="초기화"
            aria-label="초기화"
          >
            <RotateCcw className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* AI 연동 배너 */}
      {aiBanner && (
        <div className="mb-4 flex items-center justify-between gap-2 rounded-xl border border-[var(--accent)]/40 bg-[var(--accent-soft)] px-3.5 py-2.5 text-xs text-[var(--ink)]">
          <span className="flex items-center gap-2 font-medium">
            <Sparkles className="h-4 w-4 shrink-0 text-[var(--accent)]" />
            {aiBanner}
          </span>
          <button
            type="button"
            onClick={() => setAiBanner(null)}
            className="text-[var(--ink-muted)] hover:text-[var(--ink)]"
          >
            닫기
          </button>
        </div>
      )}

      {/* 프리셋 버튼 */}
      <div className="mb-4 flex flex-wrap gap-1.5">
        {PRESETS.map((p) => (
          <button
            key={p.id}
            type="button"
            onClick={() => applyPreset(p)}
            className={`rounded-lg border px-2.5 py-1.5 text-xs font-medium transition ${
              activePreset === p.id
                ? 'border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent)] font-semibold'
                : 'border-[var(--border)] bg-[var(--bg)] text-[var(--ink-muted)] hover:border-[var(--accent)]/50 hover:text-[var(--ink)]'
            }`}
          >
            {p.name}
          </button>
        ))}
      </div>

      {/* 오실로스코프 + 배음 스펙트럼 */}
      <div className="grid gap-4 lg:grid-cols-3 mb-5">
        <div className="lg:col-span-2 rounded-xl border border-[var(--border)] overflow-hidden bg-[var(--bg)]">
          <div className="flex items-center justify-between border-b border-[var(--border)] px-3 py-1.5 text-[11px] text-[var(--ink-muted)]">
            <span className="font-mono-num font-semibold">OSCILLOSCOPE (실시간 합성 파형)</span>
            <span className="flex items-center gap-3">
              <span className="inline-flex items-center gap-1">
                <span className="h-2 w-2 rounded-full bg-[var(--accent)]" /> 합성파
              </span>
              <span className="inline-flex items-center gap-1">
                <span className="h-0.5 w-3 border-t border-dashed border-[var(--amber)]" /> 기본음
              </span>
            </span>
          </div>
          <canvas ref={canvasRef} className="block h-[180px] w-full" />
        </div>

        {/* 배음 스펙트럼 바 */}
        <div className="flex flex-col justify-between rounded-xl border border-[var(--border)] bg-[var(--bg)] p-3.5">
          <div className="flex items-center justify-between text-[11px] text-[var(--ink-muted)] mb-2">
            <span className="font-mono-num font-semibold">HARMONICS SPECTRUM</span>
            <span className="font-mono-num text-[var(--accent)]">{formatFreq(freq)}</span>
          </div>
          <div className="flex h-32 items-end justify-around gap-2 pt-3">
            {[1, ...harmonics].map((val, idx) => {
              const hFreq = freq * (idx + 1);
              const pct = Math.round(val * 100);
              return (
                <div key={idx} className="flex h-full flex-1 flex-col items-center justify-end gap-1">
                  <span className="font-mono-num text-[10px] text-[var(--ink-muted)]">{pct}%</span>
                  <div className="flex h-24 w-full items-end rounded-t-md bg-[var(--surface-subtle)] p-0.5">
                    <div
                      className={`w-full rounded-t-sm transition-all duration-150 ${
                        idx === 0 ? 'bg-[var(--accent)]' : 'bg-[var(--amber)]'
                      }`}
                      style={{ height: `${Math.max(4, pct)}%` }}
                    />
                  </div>
                  <span className="font-mono-num text-[10px] font-semibold text-[var(--ink)]">
                    {idx === 0 ? 'f1' : `f${idx + 1}`}
                  </span>
                  <span className="font-mono-num text-[9px] text-[var(--ink-muted)]">
                    {hFreq >= 1000 ? `${(hFreq / 1000).toFixed(1)}k` : Math.round(hFreq)}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* 주파수 & 음량 슬라이더 */}
      <div className="grid gap-4 md:grid-cols-2 mb-5">
        <div className="rounded-xl border border-[var(--border)] bg-[var(--bg)]/60 p-3.5">
          <div className="mb-1.5 flex items-center justify-between">
            <label htmlFor="wave-freq-slider" className="text-xs font-semibold text-[var(--ink)]">
              기본 주파수 (로그 스케일)
            </label>
            <span className="font-mono-num text-sm font-bold text-[var(--accent)]">{formatFreq(freq)}</span>
          </div>
          <input
            id="wave-freq-slider"
            type="range"
            min={0}
            max={1000}
            value={Math.round(freqToSlider(freq))}
            onChange={(e) => {
              setFreq(sliderToFreq(Number(e.target.value)));
              setActivePreset('custom');
            }}
            className="studio-slider w-full"
          />
          <div className="font-mono-num mt-1 flex justify-between text-[10px] text-[var(--ink-muted)]">
            <span>60Hz</span>
            <span>250Hz</span>
            <span>1kHz</span>
            <span>4kHz</span>
            <span>8kHz</span>
          </div>
        </div>

        <div className="rounded-xl border border-[var(--border)] bg-[var(--bg)]/60 p-3.5">
          <div className="mb-1.5 flex items-center justify-between">
            <label htmlFor="wave-vol-slider" className="flex items-center gap-1.5 text-xs font-semibold text-[var(--ink)]">
              <Volume2 className="h-3.5 w-3.5 text-[var(--ink-muted)]" />
              음량 (진폭)
            </label>
            <span className="font-mono-num text-sm font-bold text-[var(--ink)]">{volumeDb} dB</span>
          </div>
          <input
            id="wave-vol-slider"
            type="range"
            min={-36}
            max={0}
            step={1}
            value={volumeDb}
            onChange={(e) => setVolumeDb(Number(e.target.value))}
            className="studio-slider w-full"
          />
          <div className="font-mono-num mt-1 flex justify-between text-[10px] text-[var(--ink-muted)]">
            <span>-36 dB (작게)</span>
            <span>-18 dB (권장)</span>
            <span>0 dB (안전 제한)</span>
          </div>
        </div>
      </div>

      {/* 2~5차 배음 슬라이더 */}
      <div className="mb-4 rounded-xl border border-[var(--border)] bg-[var(--bg)]/60 p-3.5">
        <div className="mb-2.5 flex items-center justify-between">
          <span className="text-xs font-semibold text-[var(--ink)]">배음(Harmonics) 믹스 조절</span>
          <span className="text-[11px] text-[var(--ink-muted)]">모두 0%로 내리면 순수 사인파가 된다</span>
        </div>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          {harmonics.map((val, idx) => (
            <div key={idx}>
              <div className="mb-1 flex items-center justify-between text-[11px]">
                <span className="font-semibold text-[var(--ink)]">{idx + 2}차 배음</span>
                <span className="font-mono-num text-[var(--amber)]">{Math.round(val * 100)}%</span>
              </div>
              <input
                type="range"
                min={0}
                max={100}
                value={Math.round(val * 100)}
                onChange={(e) => updateHarmonic(idx, Number(e.target.value) / 100)}
                className="studio-slider w-full"
              />
              <div className="font-mono-num mt-0.5 text-[10px] text-[var(--ink-muted)]">
                {formatFreq(freq * (idx + 2))}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* 현재 대역 해석 가이드 */}
      <div className="rounded-xl bg-[var(--surface-subtle)] px-4 py-3 text-xs leading-relaxed text-[var(--ink)]">
        <span className="font-bold text-[var(--accent)]">[{band.label}]</span> {band.desc}
        {currentPresetNote && <span className="block mt-1 text-[var(--ink-muted)]">• {currentPresetNote}</span>}
      </div>
    </div>
  );
}
