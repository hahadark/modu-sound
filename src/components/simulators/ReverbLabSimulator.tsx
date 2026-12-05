import { useCallback, useEffect, useRef, useState } from 'react';
import { Play, RotateCcw, Sparkles, Volume2, VolumeX, Waves } from 'lucide-react';

const MAX_SAFE_MASTER = 0.2; // 청력 보호 안전 상한 (0.25 이하 엄수)
const MIN_LPF = 2000;
const MAX_LPF = 16000;

export type ReverbSpaceType = 'Room' | 'Hall' | 'Plate';
export type ReverbTriggerSound = 'vocal' | 'clap';

interface ReverbPreset {
  id: string;
  name: string;
  spaceType: ReverbSpaceType;
  preDelayMs: number;
  decaySec: number;
  wetPct: number;
  hpfHz: number;
  lpfHz: number;
  note: string;
}

const PRESETS: ReverbPreset[] = [
  {
    id: 'vocal-plate',
    name: '찬양 보컬 Plate (추천)',
    spaceType: 'Plate',
    preDelayMs: 32,
    decaySec: 2.0,
    wetPct: 26,
    hpfHz: 280,
    lpfHz: 7200,
    note: 'Pre-Delay를 32ms 두어 직접음의 자음이 잔향과 겹치지 않고 먼저 들리게 하고, 잔향에 HPF 280Hz와 LPF 7.2kHz를 걸어 저역의 먹먹함과 치찰음의 번짐을 줄인 보컬용 설정이다.',
  },
  {
    id: 'wet-sanctuary',
    name: '잔향 긴 예배당',
    spaceType: 'Room',
    preDelayMs: 42,
    decaySec: 1.1,
    wetPct: 14,
    hpfHz: 360,
    lpfHz: 6000,
    note: '예배당 자체의 잔향이 이미 긴 경우를 위한 설정이다. Room 알고리즘의 Decay를 1.1초로 짧게, HPF를 360Hz로 높게, Wet을 14%로 낮게 두어 공간의 잔향과 겹치지 않을 만큼만 소리를 조금 감싼다.',
  },
  {
    id: 'dry-chapel',
    name: '건조한 소예배실',
    spaceType: 'Hall',
    preDelayMs: 28,
    decaySec: 2.5,
    wetPct: 34,
    hpfHz: 220,
    lpfHz: 8500,
    note: '흡음재가 많아 잔향이 짧은 교육관이나 소예배실을 위한 설정이다. Decay 2.5초의 Hall 리버브를 Wet 34%로 섞어 공간에 모자란 울림을 보탠다.',
  },
  {
    id: 'bad-cave',
    name: '비교: 동굴 현상 (나쁜 예)',
    spaceType: 'Hall',
    preDelayMs: 0,
    decaySec: 3.9,
    wetPct: 58,
    hpfHz: 80,
    lpfHz: 15500,
    note: 'Pre-Delay 0ms, 가장 낮은 HPF(80Hz), Decay 3.9초, Wet 58%로 잡은 나쁜 예다. 잔향이 직접음과 곧바로 겹쳐 자음을 가리고 저역의 잔향이 쌓여 가사가 뭉개진다.',
  },
];

function lpfToSlider(hz: number): number {
  const clamped = Math.max(MIN_LPF, Math.min(MAX_LPF, hz));
  return (Math.log(clamped / MIN_LPF) / Math.log(MAX_LPF / MIN_LPF)) * 1000;
}

function sliderToLpf(val: number): number {
  const raw = MIN_LPF * Math.pow(MAX_LPF / MIN_LPF, val / 1000);
  return Math.round(raw / 100) * 100;
}

// 공간 타입(Room / Hall / Plate) 및 Decay Time에 따른 스테레오 합성 임펄스 응답 생성
function createImpulseResponseBuffer(
  ctx: AudioContext,
  spaceType: ReverbSpaceType,
  decaySec: number,
): AudioBuffer {
  const sr = ctx.sampleRate;
  const duration = Math.max(0.35, Math.min(4.8, decaySec));
  const length = Math.floor(sr * duration);
  const buffer = ctx.createBuffer(2, length, sr);

  const left = buffer.getChannelData(0);
  const right = buffer.getChannelData(1);

  // 초기반사음 탭 구성 (Room은 촘촘하고 짧음, Hall은 넓고 입체적, Plate는 즉각적 고밀도 확산)
  const earlyTaps =
    spaceType === 'Room'
      ? [
          { ms: 7, gL: 0.55, gR: 0.35 },
          { ms: 13, gL: 0.32, gR: 0.52 },
          { ms: 19, gL: 0.38, gR: 0.28 },
          { ms: 26, gL: 0.22, gR: 0.34 },
        ]
      : spaceType === 'Hall'
        ? [
            { ms: 14, gL: 0.48, gR: 0.28 },
            { ms: 24, gL: 0.25, gR: 0.46 },
            { ms: 37, gL: 0.36, gR: 0.32 },
            { ms: 52, gL: 0.26, gR: 0.38 },
            { ms: 68, gL: 0.22, gR: 0.19 },
          ]
        : [
            { ms: 4, gL: 0.52, gR: 0.48 },
            { ms: 9, gL: 0.44, gR: 0.46 },
            { ms: 15, gL: 0.36, gR: 0.38 },
          ];

  earlyTaps.forEach((tap) => {
    const idx = Math.floor((tap.ms / 1000) * sr);
    if (idx < length) {
      left[idx] += tap.gL;
      right[idx] += tap.gR;
    }
  });

  // 후기 확산 잔향 꼬리 (RT60 지수 감쇠 + 공간 특성별 고주파 감쇠)
  const dampFactor = spaceType === 'Plate' ? 0.18 : spaceType === 'Room' ? 0.42 : 0.34;
  let lpL = 0;
  let lpR = 0;
  const tailStartSec = spaceType === 'Plate' ? 0.005 : spaceType === 'Room' ? 0.015 : 0.025;

  for (let i = 0; i < length; i++) {
    const t = i / sr;
    const buildUp = t < tailStartSec ? t / tailStartSec : 1;
    // -60dB 감쇠 곡선: 10^(-3 * t / decaySec)
    const env = buildUp * Math.pow(10, (-3 * t) / duration);
    const nL = Math.random() * 2 - 1;
    const nR = Math.random() * 2 - 1;

    // 시간이 갈수록 고역이 자연스럽게 먼저 흡수되는 댐핑 시뮬레이션
    const progDamp = Math.min(0.85, dampFactor + (t / duration) * 0.4);
    lpL = lpL * progDamp + nL * (1 - progDamp);
    lpR = lpR * progDamp + nR * (1 - progDamp);

    left[i] += lpL * env * 0.36;
    right[i] += lpR * env * 0.36;
  }

  return buffer;
}

export default function ReverbLabSimulator() {
  const [spaceType, setSpaceType] = useState<ReverbSpaceType>('Plate');
  const [preDelayMs, setPreDelayMs] = useState<number>(32);
  const [decaySec, setDecaySec] = useState<number>(2.0);
  const [wetPct, setWetPct] = useState<number>(26);
  const [hpfHz, setHpfHz] = useState<number>(280);
  const [lpfHz, setLpfHz] = useState<number>(7200);
  const [soundType, setSoundType] = useState<ReverbTriggerSound>('vocal');
  const [isLooping, setIsLooping] = useState<boolean>(false);
  const [activePreset, setActivePreset] = useState<string>('vocal-plate');
  const [pulseAnim, setPulseAnim] = useState<number>(0);

  const audioCtxRef = useRef<AudioContext | null>(null);
  const masterGainRef = useRef<GainNode | null>(null);
  const inputBusRef = useRef<GainNode | null>(null);
  const dryGainRef = useRef<GainNode | null>(null);
  const wetGainRef = useRef<GainNode | null>(null);
  const preDelayNodeRef = useRef<DelayNode | null>(null);
  const hpfNodeRef = useRef<BiquadFilterNode | null>(null);
  const lpfNodeRef = useRef<BiquadFilterNode | null>(null);
  const convolverRef = useRef<ConvolverNode | null>(null);
  const loopTimerRef = useRef<number | null>(null);
  const soundTypeRef = useRef<ReverbTriggerSound>(soundType);
  soundTypeRef.current = soundType;

  const ensureAudioGraph = useCallback(async () => {
    const AudioCtx =
      window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return null;

    if (!audioCtxRef.current) {
      audioCtxRef.current = new AudioCtx();
    }
    const ctx = audioCtxRef.current;
    if (ctx.state === 'suspended') {
      await ctx.resume();
    }

    if (!masterGainRef.current || !convolverRef.current || !inputBusRef.current) {
      const inputBus = ctx.createGain();
      const dryGain = ctx.createGain();
      const wetGain = ctx.createGain();

      const preDelayNode = ctx.createDelay(0.25);
      preDelayNode.delayTime.value = preDelayMs / 1000;

      const hpfNode = ctx.createBiquadFilter();
      hpfNode.type = 'highpass';
      hpfNode.frequency.value = hpfHz;
      hpfNode.Q.value = Math.SQRT1_2;

      const lpfNode = ctx.createBiquadFilter();
      lpfNode.type = 'lowpass';
      lpfNode.frequency.value = lpfHz;
      lpfNode.Q.value = Math.SQRT1_2;

      const convolver = ctx.createConvolver();
      convolver.buffer = createImpulseResponseBuffer(ctx, spaceType, decaySec);

      const limiter = ctx.createDynamicsCompressor();
      limiter.threshold.value = -10;
      limiter.ratio.value = 14;
      limiter.attack.value = 0.002;
      limiter.release.value = 0.08;

      const master = ctx.createGain();
      master.gain.value = MAX_SAFE_MASTER;

      const wetRatio = wetPct / 100;
      dryGain.gain.value = 1 - wetRatio * 0.45;
      wetGain.gain.value = wetRatio * 1.35;

      // Dry 경로
      inputBus.connect(dryGain);
      dryGain.connect(master);

      // Wet 리버브 버스 경로: inputBus -> preDelay -> HPF -> LPF -> Convolver -> wetGain -> master
      inputBus.connect(preDelayNode);
      preDelayNode.connect(hpfNode);
      hpfNode.connect(lpfNode);
      lpfNode.connect(convolver);
      convolver.connect(wetGain);
      wetGain.connect(master);

      master.connect(limiter);
      limiter.connect(ctx.destination);

      inputBusRef.current = inputBus;
      dryGainRef.current = dryGain;
      wetGainRef.current = wetGain;
      preDelayNodeRef.current = preDelayNode;
      hpfNodeRef.current = hpfNode;
      lpfNodeRef.current = lpfNode;
      convolverRef.current = convolver;
      masterGainRef.current = master;
    } else {
      const now = ctx.currentTime;
      masterGainRef.current.gain.cancelScheduledValues(now);
      masterGainRef.current.gain.setTargetAtTime(MAX_SAFE_MASTER, now, 0.02);
    }

    return ctx;
  }, [decaySec, hpfHz, lpfHz, preDelayMs, spaceType, wetPct]);

  // 짧은 테스트 소스 발음 (보컬 어절 또는 어쿠스틱 박수/림샷)
  const triggerOneShot = useCallback(
    async (kindOverride?: ReverbTriggerSound) => {
      const ctx = await ensureAudioGraph();
      if (!ctx || !inputBusRef.current) return;
      const now = ctx.currentTime;
      const kind = kindOverride ?? soundTypeRef.current;
      setPulseAnim((n) => n + 1);

      if (kind === 'clap') {
        // 짧은 박수/스네어 림샷 (잔향 꼬리와 Pre-Delay 분리가 가장 극명하게 들림!)
        const len = Math.floor(ctx.sampleRate * 0.09);
        const buf = ctx.createBuffer(1, len, ctx.sampleRate);
        const data = buf.getChannelData(0);
        for (let i = 0; i < len; i++) {
          const t = i / ctx.sampleRate;
          // 박수 특유의 미세 다중 타격 엔벨로프
          const burst =
            t < 0.008
              ? 1
              : t < 0.016
                ? 0.75
                : t < 0.025
                  ? 0.9
                  : Math.exp(-(t - 0.025) * 85);
          data[i] = (Math.random() * 2 - 1) * burst * 0.85;
        }
        const src = ctx.createBufferSource();
        src.buffer = buf;

        const bp = ctx.createBiquadFilter();
        bp.type = 'bandpass';
        bp.frequency.setValueAtTime(1350, now);
        bp.Q.setValueAtTime(0.95, now);

        const bodyOsc = ctx.createOscillator();
        const bodyGain = ctx.createGain();
        bodyOsc.type = 'triangle';
        bodyOsc.frequency.setValueAtTime(220, now);
        bodyOsc.frequency.exponentialRampToValueAtTime(95, now + 0.055);
        bodyGain.gain.setValueAtTime(0.45, now);
        bodyGain.gain.exponentialRampToValueAtTime(0.001, now + 0.06);

        src.connect(bp);
        bp.connect(inputBusRef.current);
        bodyOsc.connect(bodyGain);
        bodyGain.connect(inputBusRef.current);

        src.start(now);
        bodyOsc.start(now);
        bodyOsc.stop(now + 0.07);
      } else {
        // 짧은 보컬 어절 ('찬—양' 두 음절 포먼트 + 자음 치찰 어택)
        const syllables = [
          { start: 0, dur: 0.24, freq: 261.63 }, // C4
          { start: 0.3, dur: 0.38, freq: 329.63 }, // E4
        ];

        syllables.forEach((syl) => {
          const t0 = now + syl.start;
          const tEnd = t0 + syl.dur;

          // 성대 배음
          const osc1 = ctx.createOscillator();
          const osc2 = ctx.createOscillator();
          osc1.type = 'sawtooth';
          osc2.type = 'triangle';
          osc1.frequency.setValueAtTime(syl.freq, t0);
          osc2.frequency.setValueAtTime(syl.freq * 2, t0);

          const env = ctx.createGain();
          env.gain.setValueAtTime(0.0001, t0);
          env.gain.linearRampToValueAtTime(0.55, t0 + 0.025);
          env.gain.exponentialRampToValueAtTime(0.001, tEnd);

          // 보컬 모음 포먼트 필터
          const f1 = ctx.createBiquadFilter();
          f1.type = 'bandpass';
          f1.frequency.setValueAtTime(780, t0);
          f1.Q.setValueAtTime(2.6, t0);

          const f2 = ctx.createBiquadFilter();
          f2.type = 'bandpass';
          f2.frequency.setValueAtTime(2750, t0);
          f2.Q.setValueAtTime(3.2, t0);

          osc1.connect(f1);
          osc1.connect(f2);
          osc2.connect(f1);
          f1.connect(env);
          f2.connect(env);
          env.connect(inputBusRef.current!);

          // 첫 자음('ㅊ/ㅅ') 25ms 어택 노이즈 — Pre-Delay 및 LPF 치찰음 번짐 확인용!
          const cLen = Math.floor(ctx.sampleRate * 0.03);
          const cBuf = ctx.createBuffer(1, cLen, ctx.sampleRate);
          const cData = cBuf.getChannelData(0);
          for (let i = 0; i < cLen; i++) {
            cData[i] = (Math.random() * 2 - 1) * (1 - i / cLen) * 0.35;
          }
          const cSrc = ctx.createBufferSource();
          cSrc.buffer = cBuf;
          const hp = ctx.createBiquadFilter();
          hp.type = 'highpass';
          hp.frequency.setValueAtTime(4800, t0);
          cSrc.connect(hp);
          hp.connect(inputBusRef.current!);

          cSrc.start(t0);
          osc1.start(t0);
          osc2.start(t0);
          osc1.stop(tEnd + 0.02);
          osc2.stop(tEnd + 0.02);
        });
      }
    },
    [ensureAudioGraph],
  );

  const stopAllAudio = useCallback(() => {
    if (loopTimerRef.current !== null) {
      window.clearInterval(loopTimerRef.current);
      loopTimerRef.current = null;
    }
    const ctx = audioCtxRef.current;
    const master = masterGainRef.current;
    if (ctx && master) {
      const now = ctx.currentTime;
      master.gain.cancelScheduledValues(now);
      master.gain.setValueAtTime(master.gain.value, now);
      master.gain.linearRampToValueAtTime(0.0001, now + 0.04);
    }
    setIsLooping(false);
  }, []);

  const startLoop = useCallback(async () => {
    await triggerOneShot();
    if (loopTimerRef.current !== null) {
      window.clearInterval(loopTimerRef.current);
    }
    loopTimerRef.current = window.setInterval(() => {
      triggerOneShot();
    }, 2700);
    setIsLooping(true);
  }, [triggerOneShot]);

  // Pre-Delay, HPF, LPF, Wet/Dry 실시간 부드러운 반영
  useEffect(() => {
    const ctx = audioCtxRef.current;
    if (!ctx) return;
    const now = ctx.currentTime;
    if (preDelayNodeRef.current) {
      preDelayNodeRef.current.delayTime.setTargetAtTime(preDelayMs / 1000, now, 0.02);
    }
    if (hpfNodeRef.current) {
      hpfNodeRef.current.frequency.setTargetAtTime(hpfHz, now, 0.02);
    }
    if (lpfNodeRef.current) {
      lpfNodeRef.current.frequency.setTargetAtTime(lpfHz, now, 0.02);
    }
    if (dryGainRef.current && wetGainRef.current) {
      const wetRatio = wetPct / 100;
      dryGainRef.current.gain.setTargetAtTime(1 - wetRatio * 0.45, now, 0.025);
      wetGainRef.current.gain.setTargetAtTime(wetRatio * 1.35, now, 0.025);
    }
  }, [hpfHz, lpfHz, preDelayMs, wetPct]);

  // 공간 타입 또는 Decay 변경 시 임펄스 응답 버퍼 디바운스 갱신
  useEffect(() => {
    const ctx = audioCtxRef.current;
    if (!ctx || !convolverRef.current) return;
    const timer = window.setTimeout(() => {
      if (audioCtxRef.current && convolverRef.current) {
        convolverRef.current.buffer = createImpulseResponseBuffer(audioCtxRef.current, spaceType, decaySec);
      }
    }, 90);
    return () => window.clearTimeout(timer);
  }, [decaySec, spaceType]);

  useEffect(() => {
    return () => {
      stopAllAudio();
      if (audioCtxRef.current) {
        audioCtxRef.current.close().catch(() => {});
      }
    };
  }, [stopAllAudio]);

  const applyPreset = (p: ReverbPreset) => {
    setSpaceType(p.spaceType);
    setPreDelayMs(p.preDelayMs);
    setDecaySec(p.decaySec);
    setWetPct(p.wetPct);
    setHpfHz(p.hpfHz);
    setLpfHz(p.lpfHz);
    setActivePreset(p.id);
  };

  // 타임라인 SVG 좌표 계산 (가로축: Direct 0ms -> Pre-Delay -> Early Reflections -> Decay Tail)
  const directX = 56;
  const preDelayWidth = (preDelayMs / 120) * 105; // 0 ~ 105px
  const erStartX = directX + Math.max(10, preDelayWidth);
  const erSpan = spaceType === 'Plate' ? 38 : spaceType === 'Room' ? 54 : 76;
  const tailStartX = erStartX + erSpan;
  const tailWidth = 65 + ((decaySec - 0.4) / 4.1) * 320; // Decay 길이에 비례
  const tailEndX = Math.min(625, tailStartX + tailWidth);
  const wetHeightScale = 0.25 + (wetPct / 70) * 0.75;
  const baseY = 166;

  // Decay 지수 곡선 SVG Path
  const tailTopPts: string[] = [`M ${tailStartX.toFixed(1)} ${(baseY - 102 * wetHeightScale).toFixed(1)}`];
  for (let i = 1; i <= 24; i++) {
    const t = i / 24;
    const x = tailStartX + (tailEndX - tailStartX) * t;
    const y = baseY - 102 * wetHeightScale * Math.pow(1 - t, 2.15);
    tailTopPts.push(`L ${x.toFixed(1)} ${y.toFixed(1)}`);
  }
  const tailFillPath = `${tailTopPts.join(' ')} L ${tailEndX.toFixed(1)} ${baseY} L ${tailStartX.toFixed(1)} ${baseY} Z`;

  // 초기 반사음 스파이크 목록
  const erBars =
    spaceType === 'Plate'
      ? [0.12, 0.34, 0.56, 0.78, 0.94]
      : spaceType === 'Room'
        ? [0.18, 0.44, 0.68, 0.92]
        : [0.22, 0.5, 0.76, 0.96];

  // Abbey Road EQ 통과 대역 X 매핑 (20Hz ~ 20kHz)
  const eqLogX = (hz: number) => 42 + (Math.log10(hz / 20) / 3) * 556;
  const hpfX = eqLogX(hpfHz);
  const lpfX = eqLogX(lpfHz);

  const currentPresetNote = PRESETS.find((p) => p.id === activePreset)?.note;

  return (
    <div
      id="sim-reverb-lab"
      data-simulator-id="reverb-lab"
      className="my-8 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5 sm:p-6 shadow-xs"
    >
      {/* 헤더 */}
      <div className="mb-4 flex flex-wrap items-start justify-between gap-3 border-b border-[var(--border)] pb-4">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-mono-num rounded-md bg-[var(--accent-soft)] px-2 py-0.5 text-[11px] font-bold text-[var(--accent)]">
              REVERB LAB · SPACE
            </span>
            <h3 className="m-0 text-lg font-bold text-[var(--ink)]">예배당 리버브 &amp; Pre-Delay 체험기</h3>
          </div>
          <p className="m-0 mt-1 text-xs text-[var(--ink-muted)]">
            직접음과 잔향 사이의 간격(Pre-Delay), 잔향의 길이와 양, 잔향에 거는 HPF·LPF에 따라 가사가 얼마나 또렷하게 들리는지 소리로 확인한다. 잔향은 합성한 임펄스 응답으로 만든다.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => triggerOneShot()}
            className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--accent)]/50 bg-[var(--accent-soft)] px-3 py-2 text-xs font-bold text-[var(--accent)] transition hover:bg-[var(--accent)] hover:text-white"
          >
            <Volume2 className="h-3.5 w-3.5" />
            1회 울려보기
          </button>

          <button
            type="button"
            onClick={() => (isLooping ? stopAllAudio() : startLoop())}
            className={`inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-sm font-semibold transition ${
              isLooping
                ? 'bg-[var(--danger)] text-white hover:opacity-90'
                : 'bg-[var(--accent)] text-white hover:bg-[var(--accent-hover)]'
            }`}
          >
            {isLooping ? (
              <>
                <VolumeX className="h-4 w-4" />
                소리 끄기
              </>
            ) : (
              <>
                <Play className="h-4 w-4" />
                반복 청음 재생
              </>
            )}
          </button>

          <button
            type="button"
            onClick={() => {
              stopAllAudio();
              applyPreset(PRESETS[0]);
            }}
            className="rounded-xl border border-[var(--border)] p-2 text-[var(--ink-muted)] hover:bg-[var(--surface-subtle)] hover:text-[var(--ink)]"
            title="초기화"
            aria-label="초기화"
          >
            <RotateCcw className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* 공간 타입, 청음 샘플 & 프리셋 */}
      <div className="mb-4 space-y-2.5">
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[var(--border)] bg-[var(--bg)]/70 px-3.5 py-2">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="mr-1 text-xs font-semibold text-[var(--ink-muted)]">공간 알고리즘:</span>
            {(
              [
                { id: 'Plate', desc: 'Plate (보컬 밀착 윤기)' },
                { id: 'Hall', desc: 'Hall (넓은 홀)' },
                { id: 'Room', desc: 'Room (자연스러운 방)' },
              ] as const
            ).map((sp) => (
              <button
                key={sp.id}
                type="button"
                onClick={() => {
                  setSpaceType(sp.id);
                  setActivePreset('custom');
                }}
                className={`rounded-lg px-2.5 py-1 text-xs font-semibold transition ${
                  spaceType === sp.id
                    ? 'bg-[var(--accent)] text-white'
                    : 'text-[var(--ink-muted)] hover:bg-[var(--surface-subtle)] hover:text-[var(--ink)]'
                }`}
              >
                {sp.desc}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-1.5">
            <span className="text-xs font-semibold text-[var(--ink-muted)]">샘플:</span>
            <button
              type="button"
              onClick={() => setSoundType('vocal')}
              className={`rounded-lg px-2.5 py-1 text-xs font-medium ${
                soundType === 'vocal'
                  ? 'bg-[var(--amber-soft)] text-[var(--amber)] font-bold'
                  : 'text-[var(--ink-muted)] hover:text-[var(--ink)]'
              }`}
            >
              찬양 보컬 톤
            </button>
            <button
              type="button"
              onClick={() => setSoundType('clap')}
              className={`rounded-lg px-2.5 py-1 text-xs font-medium ${
                soundType === 'clap'
                  ? 'bg-[var(--amber-soft)] text-[var(--amber)] font-bold'
                  : 'text-[var(--ink-muted)] hover:text-[var(--ink)]'
              }`}
            >
              박수·림샷 (꼬리 확인용)
            </button>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          <span className="mr-1 text-xs font-semibold text-[var(--ink-muted)]">예배당 프리셋:</span>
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
      </div>

      {/* 실시간 리버브 구조 타임라인 SVG + Abbey Road EQ 바 */}
      <div className="mb-5 overflow-hidden rounded-xl border border-slate-700/80 bg-[#0f141c] p-3.5 text-slate-200">
        <div className="mb-2 flex flex-wrap items-center justify-between gap-2 text-[11px]">
          <span className="font-mono-num flex items-center gap-1.5 font-semibold text-slate-300">
            <Waves className="h-3.5 w-3.5 text-teal-400" />
            REVERB TIME RESPONSE (직접음 → Pre-Delay → 초기반사음 → Decay 꼬리)
          </span>
          <span className="font-mono-num text-[10px] text-amber-300">
            {preDelayMs >= 20
              ? `✓ 가사 자음 보호 공간 ${preDelayMs}ms 확보됨`
              : 'Pre-Delay 부족: 직접음과 잔향이 겹쳐 발음이 흐려질 수 있음'}
          </span>
        </div>

        <svg viewBox="0 0 650 205" className="w-full h-auto" role="img" aria-label="리버브 시간 응답 다이어그램">
          <defs>
            <linearGradient id="reverbTailGrad" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#2dd4bf" stopOpacity="0.6" />
              <stop offset="55%" stopColor="#38bdf8" stopOpacity="0.3" />
              <stop offset="100%" stopColor="#38bdf8" stopOpacity="0.02" />
            </linearGradient>
          </defs>

          {/* 바닥 축 */}
          <line x1="32" y1={baseY} x2="632" y2={baseY} stroke="rgba(148,163,184,0.35)" strokeWidth="1.5" />

          {/* Pre-Delay 명료도 확보 브래킷 영역 */}
          {preDelayMs > 2 && (
            <g>
              <rect
                x={directX + 4}
                y="34"
                width={Math.max(4, erStartX - directX - 6)}
                height={baseY - 34}
                fill="rgba(251, 191, 36, 0.1)"
                stroke="rgba(251, 191, 36, 0.35)"
                strokeDasharray="3 3"
              />
              {preDelayMs >= 18 && (
                <text
                  x={(directX + erStartX) / 2}
                  y="52"
                  textAnchor="middle"
                  fontSize="9.5"
                  fontWeight="700"
                  fill="#fbbf24"
                >
                  Pre-Delay ({preDelayMs}ms)
                </text>
              )}
              {preDelayMs >= 28 && (
                <text
                  x={(directX + erStartX) / 2}
                  y="65"
                  textAnchor="middle"
                  fontSize="8.5"
                  fill="#fde68a"
                >
                  가사 명료도 공간
                </text>
              )}
            </g>
          )}

          {/* 1. 직접음 (Direct Sound) 스파이크 */}
          <line x1={directX} y1={baseY} x2={directX} y2="28" stroke="#f8fafc" strokeWidth="4" strokeLinecap="round" />
          <circle
            key={pulseAnim}
            cx={directX}
            cy="28"
            r="5.5"
            fill="#fbbf24"
          />
          <text x={directX} y="18" textAnchor="middle" fontSize="10" fontWeight="700" fill="#f8fafc">
            직접음 (Dry)
          </text>
          <text x={directX} y={baseY + 16} textAnchor="middle" fontSize="9.5" fill="#cbd5e1">
            0 ms
          </text>

          {/* 2. 초기 반사음 (Early Reflections) */}
          {wetPct > 0 &&
            erBars.map((ratioPos, idx) => {
              const x = erStartX + ratioPos * (erSpan - 6);
              const h = (92 - idx * 10) * wetHeightScale;
              return (
                <g key={idx}>
                  <line
                    x1={x}
                    y1={baseY}
                    x2={x}
                    y2={baseY - h}
                    stroke="#38bdf8"
                    strokeWidth="2.6"
                    strokeLinecap="round"
                  />
                  <circle cx={x} cy={baseY - h} r="2.6" fill="#7dd3fc" />
                </g>
              );
            })}
          {wetPct > 0 && (
            <text
              x={erStartX + erSpan / 2}
              y={baseY + 16}
              textAnchor="middle"
              fontSize="9.5"
              fill="#7dd3fc"
            >
              초기반사음 ({spaceType})
            </text>
          )}

          {/* 3. 후기 잔향 꼬리 (Decay Tail) */}
          {wetPct > 0 && (
            <g>
              <path d={tailFillPath} fill="url(#reverbTailGrad)" />
              <path d={tailTopPts.join(' ')} fill="none" stroke="#2dd4bf" strokeWidth="2.2" />
              <text
                x={(tailStartX + tailEndX) / 2}
                y={Math.min(baseY - 14, baseY - 48 * wetHeightScale)}
                textAnchor="middle"
                fontSize="10.5"
                fontWeight="700"
                fill="#5eead4"
              >
                Decay 잔향 꼬리 ({decaySec.toFixed(1)}s · Mix {wetPct}%)
              </text>
              <text x={tailEndX} y={baseY + 16} textAnchor="middle" fontSize="9.5" fill="#5eead4">
                -60dB 소멸 ({decaySec.toFixed(1)}초)
              </text>
            </g>
          )}

          <text x="615" y={baseY + 30} textAnchor="end" fontSize="9" fill="#64748b">
            시간 (Time) →
          </text>
        </svg>

        {/* Abbey Road 리버브 EQ 통과 창 미니 바 */}
        <div className="mt-2 rounded-lg border border-slate-800 bg-slate-950/90 px-3 py-2">
          <div className="mb-1 flex flex-wrap items-center justify-between text-[10px]">
            <span className="font-mono-num flex items-center gap-1 font-semibold text-teal-300">
              <Sparkles className="h-3 w-3" />
              ABBEY ROAD REVERB EQ WINDOW (잔향 전용 필터)
            </span>
            <span className="font-mono-num text-slate-400">
              저역 {hpfHz}Hz 이하 컷 · 고역 {(lpfHz / 1000).toFixed(1)}kHz 이상 컷
            </span>
          </div>
          <svg viewBox="0 0 640 34" className="w-full h-auto" role="img" aria-label="리버브 주파수 통과 대역">
            <rect x="42" y="6" width="556" height="14" rx="4" fill="#1e293b" />
            {/* 잘려 나가는 저역 웅웅거림 구간 */}
            <rect x="42" y="6" width={Math.max(0, hpfX - 42)} height="14" rx="3" fill="rgba(244,63,94,0.28)" />
            {/* 따뜻한 잔향 통과 구간 */}
            <rect
              x={hpfX}
              y="6"
              width={Math.max(8, lpfX - hpfX)}
              height="14"
              fill="rgba(45,212,191,0.55)"
              stroke="#2dd4bf"
              strokeWidth="1"
            />
            {/* 잘려 나가는 고역 치찰음 구간 */}
            <rect x={lpfX} y="6" width={Math.max(0, 598 - lpfX)} height="14" rx="3" fill="rgba(244,63,94,0.28)" />

            {[
              { hz: 50, lbl: '50Hz (웅웅거림 컷)' },
              { hz: 300, lbl: '300Hz' },
              { hz: 1500, lbl: '1.5kHz (중역 잔향)' },
              { hz: 8000, lbl: '8kHz (치찰음 컷)' },
            ].map((t) => (
              <text key={t.hz} x={eqLogX(t.hz)} y="31" textAnchor="middle" fontSize="8.5" fill="#94a3b8">
                {t.lbl}
              </text>
            ))}
          </svg>
        </div>
      </div>

      {/* 5개 컨트롤 슬라이더 */}
      <div className="mb-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
        {/* Pre-Delay */}
        <div className="rounded-xl border border-[var(--border)] bg-[var(--bg)]/60 p-3">
          <div className="mb-1 flex items-center justify-between text-xs">
            <span className="font-semibold text-[var(--ink)]">Pre-Delay</span>
            <span className="font-mono-num font-bold text-[var(--amber)]">{preDelayMs} ms</span>
          </div>
          <input
            type="range"
            min={0}
            max={120}
            step={2}
            value={preDelayMs}
            onChange={(e) => {
              setPreDelayMs(Number(e.target.value));
              setActivePreset('custom');
            }}
            className="studio-slider w-full"
            aria-label="Pre-Delay"
          />
          <span className="mt-1 block text-[10px] text-[var(--ink-muted)]">보컬 권장: 20 ~ 45 ms</span>
        </div>

        {/* Decay Time */}
        <div className="rounded-xl border border-[var(--border)] bg-[var(--bg)]/60 p-3">
          <div className="mb-1 flex items-center justify-between text-xs">
            <span className="font-semibold text-[var(--ink)]">Decay Time</span>
            <span className="font-mono-num font-bold text-[var(--accent)]">{decaySec.toFixed(1)} s</span>
          </div>
          <input
            type="range"
            min={0.4}
            max={4.5}
            step={0.1}
            value={decaySec}
            onChange={(e) => {
              setDecaySec(Number(e.target.value));
              setActivePreset('custom');
            }}
            className="studio-slider w-full"
            aria-label="Decay Time"
          />
          <span className="mt-1 block text-[10px] text-[var(--ink-muted)]">빠른곡 1.2s · 발라드 2.2s</span>
        </div>

        {/* Wet/Dry Mix */}
        <div className="rounded-xl border border-[var(--border)] bg-[var(--bg)]/60 p-3">
          <div className="mb-1 flex items-center justify-between text-xs">
            <span className="font-semibold text-[var(--ink)]">Wet/Dry Mix</span>
            <span className="font-mono-num font-bold text-[var(--ink)]">{wetPct} %</span>
          </div>
          <input
            type="range"
            min={0}
            max={70}
            step={1}
            value={wetPct}
            onChange={(e) => {
              setWetPct(Number(e.target.value));
              setActivePreset('custom');
            }}
            className="studio-slider w-full"
            aria-label="Wet/Dry Mix"
          />
          <span className="mt-1 block text-[10px] text-[var(--ink-muted)]">  권장: 15~30% (뺐을 때 차이가 들리는 정도)</span>
        </div>

        {/* 리버브 HPF */}
        <div className="rounded-xl border border-[var(--border)] bg-[var(--bg)]/60 p-3">
          <div className="mb-1 flex items-center justify-between text-xs">
            <span className="font-semibold text-[var(--ink)]">리버브 HPF</span>
            <span className="font-mono-num font-bold text-rose-600 dark:text-rose-400">{hpfHz} Hz</span>
          </div>
          <input
            type="range"
            min={80}
            max={500}
            step={10}
            value={hpfHz}
            onChange={(e) => {
              setHpfHz(Number(e.target.value));
              setActivePreset('custom');
            }}
            className="studio-slider w-full"
            aria-label="리버브 HPF"
          />
          <span className="mt-1 block text-[10px] text-[var(--ink-muted)]">저음 웅웅거림 차단 (250Hz+)</span>
        </div>

        {/* 리버브 LPF */}
        <div className="rounded-xl border border-[var(--border)] bg-[var(--bg)]/60 p-3">
          <div className="mb-1 flex items-center justify-between text-xs">
            <span className="font-semibold text-[var(--ink)]">리버브 LPF</span>
            <span className="font-mono-num font-bold text-rose-600 dark:text-rose-400">
              {(lpfHz / 1000).toFixed(1)} kHz
            </span>
          </div>
          <input
            type="range"
            min={0}
            max={1000}
            value={Math.round(lpfToSlider(lpfHz))}
            onChange={(e) => {
              setLpfHz(sliderToLpf(Number(e.target.value)));
              setActivePreset('custom');
            }}
            className="studio-slider w-full"
            aria-label="리버브 LPF"
          />
          <span className="mt-1 block text-[10px] text-[var(--ink-muted)]">‘스, 츠’ 치찰음 번짐 억제 (6~8k)</span>
        </div>
      </div>

      {/* 하단 해설 */}
      <div className="rounded-xl bg-[var(--surface-subtle)] px-4 py-3 text-xs leading-relaxed text-[var(--ink)]">
        <strong className="text-[var(--accent)]">세팅 해설:</strong>{' '}
        {currentPresetNote ??
          '직접 조정한 설정이다. 샘플을 박수·림샷으로 바꾸고 Pre-Delay를 0ms와 90ms로 번갈아 맞추면, 첫 타격과 잔향이 떨어져 들리는 정도를 귀로 비교할 수 있다.'}
      </div>
    </div>
  );
}
