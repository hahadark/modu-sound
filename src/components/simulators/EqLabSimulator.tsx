import { useCallback, useEffect, useRef, useState } from 'react';
import { Filter, Play, Power, RotateCcw, Sparkles, VolumeX } from 'lucide-react';
import {
  consumePendingSimulatorAction,
  SIM_EVENT_NAME,
  type EqSimPayload,
  type SimulatorActionEventDetail,
} from './SimulatorBridge';

const MIN_FREQ = 20;
const MAX_FREQ = 20000;
const MIN_HPF = 20;
const MAX_HPF = 400;
const MAX_SAFE_MASTER = 0.18; // 청력 보호 안전 리미터 상한 (0.25 이하 엄수)

export type EqFilterType = 'PEQ' | 'LShv' | 'HShv';
export type AudioSourceKind = 'voice' | 'chord' | 'pink';

export interface EqBandState {
  id: string;
  name: string;
  shortLabel: string;
  color: string;
  freq: number;
  gain: number;
  q: number;
  type: EqFilterType;
}

interface EqPreset {
  id: string;
  name: string;
  hpfEnabled: boolean;
  hpfFreq: number;
  source: AudioSourceKind;
  bands: Array<{ freq: number; gain: number; q: number; type: EqFilterType }>;
  note: string;
}

const BAND_META: Array<{ id: string; name: string; shortLabel: string; color: string }> = [
  { id: 'low', name: '1. Low (저역)', shortLabel: 'LOW', color: '#38bdf8' },
  { id: 'low-mid', name: '2. Low-Mid (중저역)', shortLabel: 'LO-MID', color: '#f59e0b' },
  { id: 'high-mid', name: '3. High-Mid (중고역)', shortLabel: 'HI-MID', color: '#10b981' },
  { id: 'high', name: '4. High (고역)', shortLabel: 'HIGH', color: '#a855f7' },
];

const PRESETS: EqPreset[] = [
  {
    id: 'flat',
    name: '플랫(초기화)',
    hpfEnabled: false,
    hpfFreq: 80,
    source: 'voice',
    bands: [
      { freq: 120, gain: 0, q: 1.2, type: 'LShv' },
      { freq: 350, gain: 0, q: 1.6, type: 'PEQ' },
      { freq: 2800, gain: 0, q: 1.4, type: 'PEQ' },
      { freq: 8500, gain: 0, q: 1.0, type: 'HShv' },
    ],
    note: '네 밴드가 모두 0dB이고 HPF가 꺼진 상태다. 여기서 HPF를 먼저 켜고 중저역을 깎아 가며 소리의 변화를 비교한다.',
  },
  {
    id: 'male-sermon',
    name: '남성 설교(먹먹함 제거·명료도)',
    hpfEnabled: true,
    hpfFreq: 100,
    source: 'voice',
    bands: [
      { freq: 155, gain: -2.5, q: 1.4, type: 'PEQ' },
      { freq: 320, gain: -4.5, q: 2.0, type: 'PEQ' },
      { freq: 2800, gain: 2.5, q: 1.5, type: 'PEQ' },
      { freq: 6500, gain: -2.0, q: 3.0, type: 'PEQ' },
    ],
    note: '100Hz HPF로 팝 노이즈와 진동을 줄이고 155Hz와 320Hz를 깎아 먹먹함을 덜어 낸 뒤, 2.8kHz만 2.5dB 올려 자음을 조금 또렷하게 한 설정이다. 6.5kHz는 치찰음을 고려해 2dB 낮췄다.',
  },
  {
    id: 'female-vocal',
    name: '여성 찬양 보컬',
    hpfEnabled: true,
    hpfFreq: 125,
    source: 'voice',
    bands: [
      { freq: 230, gain: -2.0, q: 1.5, type: 'PEQ' },
      { freq: 420, gain: -3.5, q: 2.2, type: 'PEQ' },
      { freq: 3200, gain: 2.0, q: 1.4, type: 'PEQ' },
      { freq: 10000, gain: 2.5, q: 0.9, type: 'HShv' },
    ],
    note: '125Hz HPF로 무대에서 새어 드는 저음을 줄이고 230Hz와 420Hz를 깎아 답답함을 덜어 낸 다음, 3.2kHz와 10kHz 하이 셸빙을 조금 올려 밝기를 더한 설정이다.',
  },
  {
    id: 'acoustic-guitar',
    name: '어쿠스틱 기타(보컬 양보)',
    hpfEnabled: true,
    hpfFreq: 95,
    source: 'chord',
    bands: [
      { freq: 175, gain: -3.5, q: 1.8, type: 'PEQ' },
      { freq: 360, gain: -3.5, q: 1.6, type: 'PEQ' },
      { freq: 2400, gain: -1.5, q: 1.8, type: 'PEQ' },
      { freq: 7500, gain: 3.0, q: 0.9, type: 'HShv' },
    ],
    note: '175Hz의 울림과 보컬과 겹치는 360Hz, 2.4kHz를 조금씩 낮춰 보컬이 들어갈 자리를 비우고, 7.5kHz 하이 셸빙을 올려 스트로크의 고역을 살린 설정이다.',
  },
  {
    id: 'piano',
    name: '피아노(250Hz 정리)',
    hpfEnabled: true,
    hpfFreq: 75,
    source: 'chord',
    bands: [
      { freq: 130, gain: -2.0, q: 1.1, type: 'LShv' },
      { freq: 270, gain: -4.5, q: 1.8, type: 'PEQ' },
      { freq: 2200, gain: 1.5, q: 1.4, type: 'PEQ' },
      { freq: 8500, gain: 2.0, q: 0.9, type: 'HShv' },
    ],
    note: '피아노는 넓은 대역을 차지하므로 보컬과 겹치는 270Hz 부근을 4.5dB 깎고 130Hz 로우 셸빙을 조금 내려, 인도자의 목소리가 들어갈 자리를 만든 설정이다.',
  },
  {
    id: 'kick',
    name: '드럼 킥',
    hpfEnabled: true,
    hpfFreq: 38,
    source: 'pink',
    bands: [
      { freq: 62, gain: 4.0, q: 1.4, type: 'PEQ' },
      { freq: 320, gain: -6.5, q: 2.2, type: 'PEQ' },
      { freq: 3800, gain: 3.5, q: 1.8, type: 'PEQ' },
      { freq: 9000, gain: -3.0, q: 1.0, type: 'HShv' },
    ],
    note: '38Hz HPF로 그 아래의 초저역을 줄이고, 62Hz와 3.8kHz를 올려 묵직함과 비터가 헤드를 때리는 소리를 살리며, 320Hz의 벙벙한 울림은 6.5dB 깎은 설정이다. 고르면 청음 소스가 핑크 노이즈로 바뀐다.',
  },
];

function buildBandsFromPreset(preset: EqPreset): EqBandState[] {
  return BAND_META.map((meta, idx) => ({
    ...meta,
    ...preset.bands[idx],
  }));
}

function freqToSlider(freq: number, min = MIN_FREQ, max = MAX_FREQ): number {
  const clamped = Math.max(min, Math.min(max, freq));
  return (Math.log(clamped / min) / Math.log(max / min)) * 1000;
}

function sliderToFreq(val: number, min = MIN_FREQ, max = MAX_FREQ): number {
  const raw = min * Math.pow(max / min, val / 1000);
  if (raw >= 1000) return Math.round(raw / 20) * 20;
  if (raw >= 200) return Math.round(raw / 5) * 5;
  return Math.round(raw);
}

function formatFreq(hz: number): string {
  if (hz >= 1000) {
    const k = hz / 1000;
    return `${k >= 10 ? k.toFixed(1) : k.toFixed(2).replace(/\.00$/, '').replace(/(\.\d)0$/, '$1')} kHz`;
  }
  return `${Math.round(hz)} Hz`;
}

// RBJ Audio EQ Cookbook 기반 정확한 Biquad 주파수 응답 크기(dB) 계산 (48kHz 기준)
function computeBiquadDbAt(
  freqHz: number,
  f0: number,
  gainDb: number,
  qVal: number,
  filterType: EqFilterType | 'HPF',
  sampleRate = 48000,
): number {
  const clampedF0 = Math.max(15, Math.min(sampleRate * 0.48, f0));
  const w0 = (2 * Math.PI * clampedF0) / sampleRate;
  const cosW0 = Math.cos(w0);
  const sinW0 = Math.sin(w0);
  const q = Math.max(0.25, qVal);

  let b0 = 1, b1 = 0, b2 = 0, a0 = 1, a1 = 0, a2 = 0;

  if (filterType === 'HPF') {
    const alpha = sinW0 / (2 * Math.SQRT1_2);
    b0 = (1 + cosW0) / 2;
    b1 = -(1 + cosW0);
    b2 = (1 + cosW0) / 2;
    a0 = 1 + alpha;
    a1 = -2 * cosW0;
    a2 = 1 - alpha;
  } else if (Math.abs(gainDb) < 0.01) {
    return 0;
  } else if (filterType === 'PEQ') {
    const A = Math.pow(10, gainDb / 40);
    const alpha = sinW0 / (2 * q);
    b0 = 1 + alpha * A;
    b1 = -2 * cosW0;
    b2 = 1 - alpha * A;
    a0 = 1 + alpha / A;
    a1 = -2 * cosW0;
    a2 = 1 - alpha / A;
  } else if (filterType === 'LShv') {
    const A = Math.pow(10, gainDb / 40);
    const slope = Math.min(2.2, Math.max(0.4, q));
    const alpha = (sinW0 / 2) * Math.sqrt((A + 1 / A) * (1 / slope - 1) + 2);
    const twoSqrtAAlpha = 2 * Math.sqrt(Math.max(0.001, A)) * alpha;
    b0 = A * (A + 1 - (A - 1) * cosW0 + twoSqrtAAlpha);
    b1 = 2 * A * (A - 1 - (A + 1) * cosW0);
    b2 = A * (A + 1 - (A - 1) * cosW0 - twoSqrtAAlpha);
    a0 = A + 1 + (A - 1) * cosW0 + twoSqrtAAlpha;
    a1 = -2 * (A - 1 + (A + 1) * cosW0);
    a2 = A + 1 + (A - 1) * cosW0 - twoSqrtAAlpha;
  } else {
    // HShv
    const A = Math.pow(10, gainDb / 40);
    const slope = Math.min(2.2, Math.max(0.4, q));
    const alpha = (sinW0 / 2) * Math.sqrt((A + 1 / A) * (1 / slope - 1) + 2);
    const twoSqrtAAlpha = 2 * Math.sqrt(Math.max(0.001, A)) * alpha;
    b0 = A * (A + 1 + (A - 1) * cosW0 + twoSqrtAAlpha);
    b1 = -2 * A * (A - 1 + (A + 1) * cosW0);
    b2 = A * (A + 1 + (A - 1) * cosW0 - twoSqrtAAlpha);
    a0 = A + 1 - (A - 1) * cosW0 + twoSqrtAAlpha;
    a1 = 2 * (A - 1 - (A + 1) * cosW0);
    a2 = A + 1 - (A - 1) * cosW0 - twoSqrtAAlpha;
  }

  const w = (2 * Math.PI * freqHz) / sampleRate;
  const cw = Math.cos(w);
  const sw = Math.sin(w);
  const c2w = Math.cos(2 * w);
  const s2w = Math.sin(2 * w);

  const numRe = (b0 + b1 * cw + b2 * c2w) / a0;
  const numIm = (-b1 * sw - b2 * s2w) / a0;
  const denRe = 1 + (a1 / a0) * cw + (a2 / a0) * c2w;
  const denIm = -(a1 / a0) * sw - (a2 / a0) * s2w;

  const magSq = (numRe * numRe + numIm * numIm) / Math.max(1e-12, denRe * denRe + denIm * denIm);
  return 10 * Math.log10(Math.max(1e-8, magSq));
}

function mapFilterTypeToWebAudio(t: EqFilterType): BiquadFilterType {
  if (t === 'LShv') return 'lowshelf';
  if (t === 'HShv') return 'highshelf';
  return 'peaking';
}

export default function EqLabSimulator() {
  const [hpfEnabled, setHpfEnabled] = useState<boolean>(true);
  const [hpfFreq, setHpfFreq] = useState<number>(100);
  const [bands, setBands] = useState<EqBandState[]>(() => buildBandsFromPreset(PRESETS[1]));
  const [selectedBand, setSelectedBand] = useState<number>(1);
  const [eqBypass, setEqBypass] = useState<boolean>(false);
  const [sourceKind, setSourceKind] = useState<AudioSourceKind>('voice');
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [activePreset, setActivePreset] = useState<string>('male-sermon');
  const [aiBanner, setAiBanner] = useState<string | null>(null);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const masterGainRef = useRef<GainNode | null>(null);
  const dryGainRef = useRef<GainNode | null>(null);
  const wetGainRef = useRef<GainNode | null>(null);
  const hpfNodeRef = useRef<BiquadFilterNode | null>(null);
  const bandNodesRef = useRef<BiquadFilterNode[]>([]);
  const analyserRef = useRef<AnalyserNode | null>(null);
  const sourceNodesRef = useRef<AudioNode[]>([]);
  const timersRef = useRef<number[]>([]);
  const rafRef = useRef<number>(0);

  const cleanupSourceNodes = useCallback(() => {
    timersRef.current.forEach((id) => window.clearInterval(id));
    timersRef.current = [];
    const nodes = sourceNodesRef.current;
    sourceNodesRef.current = [];
    nodes.forEach((n) => {
      try {
        if ('stop' in n && typeof (n as OscillatorNode).stop === 'function') {
          (n as OscillatorNode).stop();
        }
        n.disconnect();
      } catch {
        // ignore
      }
    });
  }, []);

  const stopAudio = useCallback(() => {
    const ctx = audioCtxRef.current;
    const master = masterGainRef.current;
    if (ctx && master) {
      const now = ctx.currentTime;
      master.gain.cancelScheduledValues(now);
      master.gain.setValueAtTime(master.gain.value, now);
      master.gain.linearRampToValueAtTime(0.0001, now + 0.045);
      window.setTimeout(() => {
        cleanupSourceNodes();
      }, 60);
    } else {
      cleanupSourceNodes();
    }
    setIsPlaying(false);
  }, [cleanupSourceNodes]);

  const buildAudioSource = useCallback(
    (ctx: AudioContext, kind: AudioSourceKind, dest: AudioNode) => {
      cleanupSourceNodes();
      const now = ctx.currentTime;
      const created: AudioNode[] = [];

      // 핑크 노이즈 공용 버퍼 생성 함수
      const makePinkNoiseBuffer = () => {
        const bufferSize = ctx.sampleRate * 3;
        const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
        const data = buffer.getChannelData(0);
        let b0 = 0, b1 = 0, b2 = 0, b3 = 0, b4 = 0, b5 = 0, b6 = 0;
        for (let i = 0; i < bufferSize; i++) {
          const white = Math.random() * 2 - 1;
          b0 = 0.99886 * b0 + white * 0.0555179;
          b1 = 0.99332 * b1 + white * 0.0750759;
          b2 = 0.969 * b2 + white * 0.153852;
          b3 = 0.8665 * b3 + white * 0.3104856;
          b4 = 0.55 * b4 + white * 0.5329522;
          b5 = -0.7616 * b5 - white * 0.016898;
          data[i] = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + white * 0.5362) * 0.085;
          b6 = white * 0.115926;
        }
        return buffer;
      };

      if (kind === 'pink') {
        const noise = ctx.createBufferSource();
        noise.buffer = makePinkNoiseBuffer();
        noise.loop = true;
        const srcGain = ctx.createGain();
        srcGain.gain.setValueAtTime(0.85, now);
        noise.connect(srcGain);
        srcGain.connect(dest);
        noise.start(now);
        created.push(noise, srcGain);
      } else if (kind === 'voice') {
        // 합성 목소리 포먼트 (130Hz 성대 진동 + 모음 포먼트 공명 + 미세 숨소리/자음 성분 + 무대 험 55Hz 소량)
        const voiceBus = ctx.createGain();
        voiceBus.gain.setValueAtTime(0.75, now);
        voiceBus.connect(dest);
        created.push(voiceBus);

        // 성대 기본 파형 (Sawtooth 두 개 디튠 + 부드러운 비브라토)
        const osc1 = ctx.createOscillator();
        const osc2 = ctx.createOscillator();
        osc1.type = 'sawtooth';
        osc2.type = 'sawtooth';
        osc1.frequency.setValueAtTime(132, now);
        osc2.frequency.setValueAtTime(132.8, now);

        const lfo = ctx.createOscillator();
        const lfoGain = ctx.createGain();
        lfo.frequency.setValueAtTime(4.8, now);
        lfoGain.gain.setValueAtTime(2.2, now);
        lfo.connect(lfoGain);
        lfoGain.connect(osc1.frequency);
        lfoGain.connect(osc2.frequency);

        // 3개 포먼트 공명 필터 병렬 (모음 '아/어' + 먹먹한 체스트 공명 + 자음 대역)
        const formants = [
          { f: 290, q: 2.2, g: 0.42 }, // 체스트/먹먹함 대역
          { f: 720, q: 3.5, g: 0.36 }, // 제1 포먼트
          { f: 2650, q: 4.0, g: 0.24 }, // 싱어스 포먼트(명료도)
        ];

        formants.forEach((fm) => {
          const bp = ctx.createBiquadFilter();
          bp.type = 'bandpass';
          bp.frequency.setValueAtTime(fm.f, now);
          bp.Q.setValueAtTime(fm.q, now);
          const fg = ctx.createGain();
          fg.gain.setValueAtTime(fm.g, now);
          osc1.connect(bp);
          osc2.connect(bp);
          bp.connect(fg);
          fg.connect(voiceBus);
          created.push(bp, fg);
        });

        // 강대상 바닥 진동 체감용 미세 초저음(55Hz) + 호흡/치찰 공기 성분
        const rumble = ctx.createOscillator();
        const rumbleGain = ctx.createGain();
        rumble.type = 'sine';
        rumble.frequency.setValueAtTime(55, now);
        rumbleGain.gain.setValueAtTime(0.18, now);
        rumble.connect(rumbleGain);
        rumbleGain.connect(voiceBus);

        const breath = ctx.createBufferSource();
        breath.buffer = makePinkNoiseBuffer();
        breath.loop = true;
        const breathGain = ctx.createGain();
        breathGain.gain.setValueAtTime(0.22, now);
        breath.connect(breathGain);
        breathGain.connect(voiceBus);

        // 말씀 억양처럼 부드럽게 음높이/호흡이 살짝살짝 바뀌는 주기적 모듈레이션
        const pitches = [132, 148, 125, 165, 138];
        let step = 0;
        const timerId = window.setInterval(() => {
          if (!audioCtxRef.current) return;
          const t = audioCtxRef.current.currentTime;
          const nextF = pitches[step % pitches.length];
          step++;
          osc1.frequency.setTargetAtTime(nextF, t, 0.09);
          osc2.frequency.setTargetAtTime(nextF * 1.005, t, 0.09);
        }, 900);
        timersRef.current.push(timerId);

        osc1.start(now);
        osc2.start(now);
        lfo.start(now);
        rumble.start(now);
        breath.start(now);
        created.push(osc1, osc2, lfo, lfoGain, rumble, rumbleGain, breath, breathGain);
      } else {
        // 어쿠스틱 화음 (풍성한 배음의 G add9 / D 코드 보이싱 + 은은한 스트로크 공기감)
        const chordBus = ctx.createGain();
        chordBus.gain.setValueAtTime(0.68, now);
        chordBus.connect(dest);
        created.push(chordBus);

        const notes = [98.0, 146.83, 196.0, 246.94, 293.66, 392.0, 587.33];
        notes.forEach((f, idx) => {
          const osc = ctx.createOscillator();
          osc.type = idx < 3 ? 'sawtooth' : 'triangle';
          osc.frequency.setValueAtTime(f, now);
          const lp = ctx.createBiquadFilter();
          lp.type = 'lowpass';
          lp.frequency.setValueAtTime(idx < 3 ? 2800 : 9500, now);
          const ng = ctx.createGain();
          ng.gain.setValueAtTime(idx < 2 ? 0.14 : 0.11, now);
          osc.connect(lp);
          lp.connect(ng);
          ng.connect(chordBus);
          osc.start(now);
          created.push(osc, lp, ng);
        });

        // 피크/현 마찰 고역 질감용 미세 노이즈
        const air = ctx.createBufferSource();
        air.buffer = makePinkNoiseBuffer();
        air.loop = true;
        const airGain = ctx.createGain();
        airGain.gain.setValueAtTime(0.16, now);
        air.connect(airGain);
        airGain.connect(chordBus);
        air.start(now);
        created.push(air, airGain);
      }

      sourceNodesRef.current = created;
    },
    [cleanupSourceNodes],
  );

  const startAudio = useCallback(
    async (overrideKind?: AudioSourceKind) => {
      const kind = overrideKind ?? sourceKind;
      const AudioCtx =
        window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return;

      if (!audioCtxRef.current) {
        audioCtxRef.current = new AudioCtx();
      }
      const ctx = audioCtxRef.current;
      if (ctx.state === 'suspended') {
        await ctx.resume();
      }

      // 체인이 아직 없으면 생성
      if (!masterGainRef.current || !analyserRef.current || bandNodesRef.current.length !== 4) {
        const inputSplit = ctx.createGain();
        const dryGain = ctx.createGain();
        const wetGain = ctx.createGain();

        const hpf = ctx.createBiquadFilter();
        hpf.type = 'highpass';
        hpf.Q.value = Math.SQRT1_2;

        const bNodes = bands.map((b) => {
          const f = ctx.createBiquadFilter();
          f.type = mapFilterTypeToWebAudio(b.type);
          f.frequency.value = b.freq;
          f.gain.value = b.gain;
          f.Q.value = b.q;
          return f;
        });

        const analyser = ctx.createAnalyser();
        analyser.fftSize = 2048;
        analyser.smoothingTimeConstant = 0.82;

        const master = ctx.createGain();
        const limiter = ctx.createDynamicsCompressor();
        limiter.threshold.value = -10;
        limiter.knee.value = 6;
        limiter.ratio.value = 14;
        limiter.attack.value = 0.002;
        limiter.release.value = 0.08;

        // Dry 경로: inputSplit -> dryGain -> analyser
        inputSplit.connect(dryGain);
        dryGain.connect(analyser);

        // Wet 경로: inputSplit -> hpf -> band0 -> band1 -> band2 -> band3 -> wetGain -> analyser
        inputSplit.connect(hpf);
        hpf.connect(bNodes[0]);
        bNodes[0].connect(bNodes[1]);
        bNodes[1].connect(bNodes[2]);
        bNodes[2].connect(bNodes[3]);
        bNodes[3].connect(wetGain);
        wetGain.connect(analyser);

        analyser.connect(master);
        master.connect(limiter);
        limiter.connect(ctx.destination);

        // inputSplit 노드를 hpfNodeRef의 입력 허브로 쓰기 위해 dryGain/wetGain 보관
        (hpf as unknown as { __inputHub?: GainNode }).__inputHub = inputSplit;
        dryGainRef.current = dryGain;
        wetGainRef.current = wetGain;
        hpfNodeRef.current = hpf;
        bandNodesRef.current = bNodes;
        analyserRef.current = analyser;
        masterGainRef.current = master;
      }

      const now = ctx.currentTime;
      const hub = (hpfNodeRef.current as unknown as { __inputHub: GainNode }).__inputHub;
      buildAudioSource(ctx, kind, hub);

      // 현재 EQ & Bypass 상태 동기화
      if (hpfNodeRef.current) {
        hpfNodeRef.current.frequency.setValueAtTime(hpfEnabled ? hpfFreq : 10, now);
      }
      bandNodesRef.current.forEach((node, idx) => {
        const b = bands[idx];
        node.type = mapFilterTypeToWebAudio(b.type);
        node.frequency.setValueAtTime(b.freq, now);
        node.gain.setValueAtTime(b.gain, now);
        node.Q.setValueAtTime(b.q, now);
      });
      if (dryGainRef.current && wetGainRef.current) {
        dryGainRef.current.gain.setValueAtTime(eqBypass ? 1 : 0, now);
        wetGainRef.current.gain.setValueAtTime(eqBypass ? 0 : 1, now);
      }

      if (masterGainRef.current) {
        masterGainRef.current.gain.cancelScheduledValues(now);
        masterGainRef.current.gain.setValueAtTime(0.0001, now);
        masterGainRef.current.gain.linearRampToValueAtTime(MAX_SAFE_MASTER, now + 0.05);
      }

      setIsPlaying(true);
    },
    [bands, buildAudioSource, eqBypass, hpfEnabled, hpfFreq, sourceKind],
  );

  // 실시간 EQ/HPF/Bypass 파라미터 반영
  useEffect(() => {
    const ctx = audioCtxRef.current;
    if (!ctx || !hpfNodeRef.current || bandNodesRef.current.length !== 4) return;
    const now = ctx.currentTime;

    hpfNodeRef.current.frequency.setTargetAtTime(hpfEnabled ? hpfFreq : 10, now, 0.02);
    bandNodesRef.current.forEach((node, idx) => {
      const b = bands[idx];
      const nextType = mapFilterTypeToWebAudio(b.type);
      if (node.type !== nextType) node.type = nextType;
      node.frequency.setTargetAtTime(b.freq, now, 0.02);
      node.gain.setTargetAtTime(b.gain, now, 0.02);
      node.Q.setTargetAtTime(b.q, now, 0.02);
    });

    if (dryGainRef.current && wetGainRef.current) {
      dryGainRef.current.gain.setTargetAtTime(eqBypass ? 1 : 0, now, 0.018);
      wetGainRef.current.gain.setTargetAtTime(eqBypass ? 0 : 1, now, 0.018);
    }
  }, [bands, eqBypass, hpfEnabled, hpfFreq]);

  useEffect(() => {
    return () => {
      stopAudio();
      if (audioCtxRef.current) {
        audioCtxRef.current.close().catch(() => {});
      }
    };
  }, [stopAudio]);

  // AI 챗봇 SimulatorBridge 수신 연동 ('eq-lab')
  useEffect(() => {
    const applyPayload = (detail: SimulatorActionEventDetail) => {
      if (detail.simId !== 'eq-lab') return;
      const p = detail.params as EqSimPayload;

      if (typeof p.hpf === 'number' && Number.isFinite(p.hpf)) {
        if (p.hpf > 20) {
          setHpfEnabled(true);
          setHpfFreq(Math.max(MIN_HPF, Math.min(MAX_HPF, Math.round(p.hpf))));
        } else {
          setHpfEnabled(false);
        }
      }

      if (Array.isArray(p.bands) && p.bands.length > 0) {
        const defaultFreqs = [130, 350, 2800, 8500];
        setBands(
          BAND_META.map((meta, idx) => {
            const incoming = p.bands?.[idx];
            if (!incoming) {
              return { ...meta, freq: defaultFreqs[idx], gain: 0, q: 1.4, type: 'PEQ' };
            }
            const clampedFreq = Math.max(MIN_FREQ, Math.min(MAX_FREQ, Math.round(Number(incoming.freq) || defaultFreqs[idx])));
            const clampedGain = Math.max(-15, Math.min(15, Math.round((Number(incoming.gain) || 0) * 2) / 2));
            const clampedQ = Math.max(0.4, Math.min(10, Math.round((Number(incoming.q) || 1.4) * 10) / 10));
            return {
              ...meta,
              freq: clampedFreq,
              gain: clampedGain,
              q: clampedQ,
              type: 'PEQ',
            };
          }),
        );
      }

      setEqBypass(false);
      setActivePreset('ai');
      setAiBanner(detail.label || p.label || 'AI 음향 팀장이 추천한 EQ 곡선을 적용했다.');
    };

    const pending = consumePendingSimulatorAction('eq-lab');
    if (pending) applyPayload(pending);

    const onEvent = (e: Event) => {
      const ce = e as CustomEvent<SimulatorActionEventDetail>;
      if (ce.detail) applyPayload(ce.detail);
    };
    window.addEventListener(SIM_EVENT_NAME, onEvent);
    return () => window.removeEventListener(SIM_EVENT_NAME, onEvent);
  }, []);

  // X32 PEQ + RTA 스타일 캔버스 렌더링
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx2d = canvas.getContext('2d');
    if (!ctx2d) return;

    const fftData = new Uint8Array(1024);

    const render = () => {
      const dpr = window.devicePixelRatio || 1;
      const rect = canvas.getBoundingClientRect();
      const width = Math.max(300, Math.floor(rect.width));
      const height = 240;
      if (canvas.width !== width * dpr || canvas.height !== height * dpr) {
        canvas.width = width * dpr;
        canvas.height = height * dpr;
      }
      ctx2d.setTransform(dpr, 0, 0, dpr, 0, 0);

      const padL = 38;
      const padR = 16;
      const padT = 16;
      const padB = 26;
      const plotW = width - padL - padR;
      const plotH = height - padT - padB;
      const zeroY = padT + plotH / 2;

      // X32 다크 콘솔 스크린 감성 배경
      ctx2d.fillStyle = '#0f141c';
      ctx2d.fillRect(0, 0, width, height);

      const freqToX = (hz: number) =>
        padL + (Math.log10(Math.max(MIN_FREQ, Math.min(MAX_FREQ, hz)) / MIN_FREQ) / Math.log10(MAX_FREQ / MIN_FREQ)) * plotW;
      const dbToY = (db: number) => zeroY - (Math.max(-18, Math.min(18, db)) / 18) * (plotH / 2);

      // 가로 dB 격자선 (+15, +10, +5, 0, -5, -10, -15)
      const dbTicks = [15, 10, 5, 0, -5, -10, -15];
      ctx2d.font = '10px "JetBrains Mono", monospace';
      dbTicks.forEach((db) => {
        const y = dbToY(db);
        ctx2d.strokeStyle = db === 0 ? 'rgba(148,163,184,0.45)' : 'rgba(148,163,184,0.12)';
        ctx2d.lineWidth = db === 0 ? 1.2 : 1;
        ctx2d.beginPath();
        ctx2d.moveTo(padL, y);
        ctx2d.lineTo(padL + plotW, y);
        ctx2d.stroke();

        ctx2d.fillStyle = db === 0 ? '#cbd5e1' : '#64748b';
        ctx2d.textAlign = 'right';
        ctx2d.fillText(db > 0 ? `+${db}` : `${db}`, padL - 6, y + 3.5);
      });

      // 세로 주파수 격자선
      const freqTicks = [
        { hz: 20, label: '20' },
        { hz: 50, label: '50' },
        { hz: 100, label: '100' },
        { hz: 200, label: '200' },
        { hz: 500, label: '500' },
        { hz: 1000, label: '1k' },
        { hz: 2000, label: '2k' },
        { hz: 5000, label: '5k' },
        { hz: 10000, label: '10k' },
        { hz: 20000, label: '20k' },
      ];
      freqTicks.forEach((tk) => {
        const x = freqToX(tk.hz);
        ctx2d.strokeStyle = tk.hz === 100 || tk.hz === 1000 || tk.hz === 10000 ? 'rgba(148,163,184,0.22)' : 'rgba(148,163,184,0.1)';
        ctx2d.lineWidth = 1;
        ctx2d.beginPath();
        ctx2d.moveTo(x, padT);
        ctx2d.lineTo(x, padT + plotH);
        ctx2d.stroke();

        ctx2d.fillStyle = '#94a3b8';
        ctx2d.textAlign = 'center';
        ctx2d.fillText(tk.label, x, height - 8);
      });

      // 실시간 RTA 막대 오버레이 (재생 중일 때)
      if (isPlaying && analyserRef.current && audioCtxRef.current) {
        const analyser = analyserRef.current;
        const sr = audioCtxRef.current.sampleRate;
        const binCount = analyser.frequencyBinCount;
        const rtaData = fftData.length === binCount ? fftData : new Uint8Array(binCount);
        analyser.getByteFrequencyData(rtaData);

        const numBars = 48;
        const barGap = 1.5;
        const barW = Math.max(2, plotW / numBars - barGap);

        for (let i = 0; i < numBars; i++) {
          const fStart = MIN_FREQ * Math.pow(MAX_FREQ / MIN_FREQ, i / numBars);
          const fEnd = MIN_FREQ * Math.pow(MAX_FREQ / MIN_FREQ, (i + 1) / numBars);
          const binStart = Math.max(1, Math.floor((fStart / (sr / 2)) * binCount));
          const binEnd = Math.min(binCount - 1, Math.max(binStart, Math.ceil((fEnd / (sr / 2)) * binCount)));

          let sum = 0;
          let count = 0;
          for (let b = binStart; b <= binEnd; b++) {
            sum += rtaData[b];
            count++;
          }
          const avg = count > 0 ? sum / count : 0;
          const norm = Math.pow(avg / 255, 1.15);
          const barH = norm * (plotH * 0.88);
          const bx = padL + (i / numBars) * plotW;
          const by = padT + plotH - barH;

          ctx2d.fillStyle = eqBypass ? 'rgba(148, 163, 184, 0.26)' : 'rgba(56, 189, 248, 0.25)';
          ctx2d.fillRect(bx, by, barW, barH);
          ctx2d.fillStyle = eqBypass ? 'rgba(203, 213, 225, 0.55)' : 'rgba(76, 179, 201, 0.75)';
          ctx2d.fillRect(bx, by, barW, 2);
        }
      }

      const steps = 160;

      // 개별 밴드 반투명 곡선 표시 (Bypass 아닐 때)
      if (!eqBypass) {
        bands.forEach((b, idx) => {
          if (Math.abs(b.gain) < 0.1) return;
          ctx2d.beginPath();
          ctx2d.moveTo(padL, zeroY);
          for (let i = 0; i <= steps; i++) {
            const t = i / steps;
            const hz = MIN_FREQ * Math.pow(MAX_FREQ / MIN_FREQ, t);
            const db = computeBiquadDbAt(hz, b.freq, b.gain, b.q, b.type);
            ctx2d.lineTo(padL + t * plotW, dbToY(db));
          }
          ctx2d.lineTo(padL + plotW, zeroY);
          ctx2d.closePath();
          ctx2d.fillStyle = idx === selectedBand ? `${b.color}28` : `${b.color}14`;
          ctx2d.fill();
        });
      }

      // 합성 전체 EQ 응답 곡선
      ctx2d.beginPath();
      const curvePts: Array<{ x: number; y: number }> = [];
      for (let i = 0; i <= steps; i++) {
        const t = i / steps;
        const hz = MIN_FREQ * Math.pow(MAX_FREQ / MIN_FREQ, t);
        let totalDb = 0;
        if (!eqBypass) {
          if (hpfEnabled) {
            totalDb += computeBiquadDbAt(hz, hpfFreq, 0, Math.SQRT1_2, 'HPF');
          }
          for (const b of bands) {
            totalDb += computeBiquadDbAt(hz, b.freq, b.gain, b.q, b.type);
          }
        }
        const x = padL + t * plotW;
        const y = dbToY(totalDb);
        curvePts.push({ x, y });
        if (i === 0) ctx2d.moveTo(x, y);
        else ctx2d.lineTo(x, y);
      }

      ctx2d.strokeStyle = eqBypass ? '#64748b' : '#f8fafc';
      ctx2d.lineWidth = 2.5;
      if (eqBypass) ctx2d.setLineDash([6, 4]);
      ctx2d.stroke();
      ctx2d.setLineDash([]);

      // 합성 곡선 영역 채우기
      if (!eqBypass && curvePts.length > 0) {
        ctx2d.beginPath();
        ctx2d.moveTo(padL, zeroY);
        curvePts.forEach((pt) => ctx2d.lineTo(pt.x, pt.y));
        ctx2d.lineTo(padL + plotW, zeroY);
        ctx2d.closePath();
        ctx2d.fillStyle = 'rgba(76, 179, 201, 0.14)';
        ctx2d.fill();
      }

      // HPF 마커 표시
      if (hpfEnabled && !eqBypass) {
        const hx = freqToX(hpfFreq);
        const hy = dbToY(-3);
        ctx2d.strokeStyle = '#fb7185';
        ctx2d.lineWidth = 1.3;
        ctx2d.setLineDash([3, 3]);
        ctx2d.beginPath();
        ctx2d.moveTo(hx, padT);
        ctx2d.lineTo(hx, padT + plotH);
        ctx2d.stroke();
        ctx2d.setLineDash([]);

        ctx2d.fillStyle = '#fb7185';
        ctx2d.beginPath();
        ctx2d.arc(hx, hy, 4.5, 0, Math.PI * 2);
        ctx2d.fill();
        ctx2d.font = 'bold 9.5px "JetBrains Mono", monospace';
        ctx2d.textAlign = 'left';
        ctx2d.fillText(`HPF ${hpfFreq}Hz`, Math.min(padL + plotW - 65, hx + 6), padT + 12);
      }

      // 4개 밴드 핸들 포인트 표시
      bands.forEach((b, idx) => {
        const bx = freqToX(b.freq);
        const by = dbToY(eqBypass ? 0 : b.gain);
        const isSel = idx === selectedBand;

        if (isSel && !eqBypass) {
          ctx2d.beginPath();
          ctx2d.arc(bx, by, 10, 0, Math.PI * 2);
          ctx2d.fillStyle = `${b.color}38`;
          ctx2d.fill();
        }

        ctx2d.beginPath();
        ctx2d.arc(bx, by, isSel ? 6.2 : 5, 0, Math.PI * 2);
        ctx2d.fillStyle = eqBypass ? '#64748b' : b.color;
        ctx2d.fill();
        ctx2d.lineWidth = 1.8;
        ctx2d.strokeStyle = '#0f141c';
        ctx2d.stroke();

        ctx2d.fillStyle = '#ffffff';
        ctx2d.font = 'bold 9px "JetBrains Mono", monospace';
        ctx2d.textAlign = 'center';
        ctx2d.fillText(`${idx + 1}`, bx, by - 9);
      });

      if (isPlaying) {
        rafRef.current = requestAnimationFrame(render);
      }
    };

    render();
    return () => cancelAnimationFrame(rafRef.current);
  }, [bands, eqBypass, hpfEnabled, hpfFreq, isPlaying, selectedBand]);

  const handleCanvasClick = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const clickX = e.clientX - rect.left;
    const clickY = e.clientY - rect.top;
    const padL = 38;
    const padR = 16;
    const padT = 16;
    const padB = 26;
    const plotW = rect.width - padL - padR;
    const plotH = 240 - padT - padB;
    const zeroY = padT + plotH / 2;

    let closestIdx = selectedBand;
    let minDist = Infinity;
    bands.forEach((b, idx) => {
      const bx = padL + (Math.log10(b.freq / MIN_FREQ) / Math.log10(MAX_FREQ / MIN_FREQ)) * plotW;
      const by = zeroY - (b.gain / 18) * (plotH / 2);
      const d = Math.hypot(clickX - bx, clickY - by);
      if (d < minDist) {
        minDist = d;
        closestIdx = idx;
      }
    });
    if (minDist < 42) {
      setSelectedBand(closestIdx);
    }
  };

  const applyPreset = (preset: EqPreset) => {
    setHpfEnabled(preset.hpfEnabled);
    setHpfFreq(preset.hpfFreq);
    setBands(buildBandsFromPreset(preset));
    setEqBypass(false);
    setActivePreset(preset.id);
    setAiBanner(null);
    if (preset.source !== sourceKind) {
      setSourceKind(preset.source);
      if (isPlaying) {
        startAudio(preset.source);
      }
    }
  };

  const updateBand = (idx: number, patch: Partial<EqBandState>) => {
    setBands((prev) => prev.map((b, i) => (i === idx ? { ...b, ...patch } : b)));
    setSelectedBand(idx);
    setActivePreset('custom');
  };

  const currentPresetNote = PRESETS.find((p) => p.id === activePreset)?.note;

  return (
    <div
      id="sim-eq-lab"
      data-simulator-id="eq-lab"
      className="my-8 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5 sm:p-6 shadow-xs"
    >
      {/* 상단 헤더 */}
      <div className="mb-4 flex flex-wrap items-start justify-between gap-3 border-b border-[var(--border)] pb-4">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-mono-num rounded-md bg-[var(--accent-soft)] px-2 py-0.5 text-[11px] font-bold text-[var(--accent)]">
              EQ LAB · RTA
            </span>
            <h3 className="m-0 text-lg font-bold text-[var(--ink)]">
              4밴드 파라메트릭 EQ &amp; 실시간 RTA
            </h3>
          </div>
          <p className="m-0 mt-1 text-xs text-[var(--ink-muted)]">
            X32 채널 EQ처럼 HPF와 4개 밴드(Freq·Gain·Q·필터 타입)를 조작하면서 EQ 곡선과 RTA, 소리의 변화를 함께 확인한다. 청음 소스는 합성음이다.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setEqBypass((prev) => !prev)}
            className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-bold transition ${
              eqBypass
                ? 'border-amber-500/60 bg-[var(--amber-soft)] text-[var(--amber)]'
                : 'border-emerald-600/50 bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
            }`}
          >
            <Power className="h-3.5 w-3.5" />
            {eqBypass ? 'BYPASS (원본 소리)' : 'EQ ON (적용 중)'}
          </button>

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
              applyPreset(PRESETS[0]);
            }}
            className="rounded-xl border border-[var(--border)] p-2 text-[var(--ink-muted)] hover:bg-[var(--surface-subtle)] hover:text-[var(--ink)]"
            title="플랫 초기화"
            aria-label="플랫 초기화"
          >
            <RotateCcw className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* AI 음향 팀장 추천 세팅 배지 */}
      {aiBanner && (
        <div className="mb-4 flex items-center justify-between gap-2 rounded-xl border border-[var(--accent)]/40 bg-[var(--accent-soft)] px-3.5 py-2.5 text-xs text-[var(--ink)]">
          <span className="flex flex-wrap items-center gap-2 font-medium">
            <span className="inline-flex items-center gap-1 rounded-md bg-[var(--accent)] px-2 py-0.5 text-[11px] font-bold text-white">
              <Sparkles className="h-3 w-3" />
              AI 음향 팀장 추천 세팅 적용됨
            </span>
            <span>{aiBanner}</span>
          </span>
          <button
            type="button"
            onClick={() => setAiBanner(null)}
            className="shrink-0 text-[var(--ink-muted)] hover:text-[var(--ink)]"
          >
            닫기
          </button>
        </div>
      )}

      {/* 음원 선택 & 교회 실전 프리셋 바 */}
      <div className="mb-4 space-y-2.5">
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[var(--border)] bg-[var(--bg)]/70 px-3.5 py-2">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="mr-1 text-xs font-semibold text-[var(--ink-muted)]">청음 소스:</span>
            {(
              [
                { id: 'voice', label: '합성 목소리 포먼트 (설교·보컬)' },
                { id: 'chord', label: '어쿠스틱 화음 (기타·피아노)' },
                { id: 'pink', label: '핑크 노이즈 (RTA 커브 확인용)' },
              ] as const
            ).map((src) => (
              <button
                key={src.id}
                type="button"
                onClick={() => {
                  setSourceKind(src.id);
                  if (isPlaying) startAudio(src.id);
                }}
                className={`rounded-lg px-2.5 py-1 text-xs font-medium transition ${
                  sourceKind === src.id
                    ? 'bg-[var(--accent)] text-white font-semibold'
                    : 'text-[var(--ink-muted)] hover:bg-[var(--surface-subtle)] hover:text-[var(--ink)]'
                }`}
              >
                {src.label}
              </button>
            ))}
          </div>
          <span className="text-[11px] text-[var(--ink-muted)]">
            재생 중 <strong>EQ ON / BYPASS</strong>를 번갈아 눌러 차이를 비교한다.
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          <span className="mr-1 text-xs font-semibold text-[var(--ink-muted)]">교회 프리셋:</span>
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

      {/* X32 스타일 PEQ 커브 + 실시간 RTA 캔버스 */}
      <div className="mb-5 overflow-hidden rounded-xl border border-slate-700/80 bg-[#0f141c]">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 px-3.5 py-2 text-[11px] text-slate-300">
          <span className="font-mono-num flex items-center gap-2 font-semibold">
            <Filter className="h-3.5 w-3.5 text-sky-400" />
            X32 CHANNEL PEQ + REAL-TIME RTA (20Hz – 20kHz / ±15dB)
          </span>
          <div className="font-mono-num flex flex-wrap items-center gap-3 text-[10px]">
            <span className="text-rose-400">
              HPF: {hpfEnabled ? `${hpfFreq}Hz ON` : 'OFF'}
            </span>
            <span className="text-sky-300">
              RTA: {isPlaying ? (eqBypass ? 'PRE (BYPASS)' : 'POST EQ') : '대기 중 (소리 켜면 동작)'}
            </span>
          </div>
        </div>
        <canvas
          ref={canvasRef}
          onClick={handleCanvasClick}
          className="block h-[240px] w-full cursor-pointer"
        />
      </div>

      {/* HPF (Low Cut) 컨트롤 바 */}
      <div className="mb-4 rounded-xl border border-[var(--border)] bg-[var(--bg)]/70 p-3.5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={() => {
                setHpfEnabled((prev) => !prev);
                setActivePreset('custom');
              }}
              className={`rounded-lg px-3 py-1.5 text-xs font-bold transition ${
                hpfEnabled
                  ? 'bg-rose-600 text-white'
                  : 'border border-[var(--border)] bg-[var(--surface)] text-[var(--ink-muted)]'
              }`}
            >
              LOW CUT (HPF) {hpfEnabled ? 'ON' : 'OFF'}
            </button>
            <div>
              <span className="block text-xs font-bold text-[var(--ink)]">
                하이패스 필터 (20Hz ~ 400Hz · 12dB/oct)
              </span>
              <span className="block text-[11px] text-[var(--ink-muted)]">
                냉난방기 소음, 바닥 진동, 팝 노이즈 같은 낮은 대역의 잡음을 줄인다
              </span>
            </div>
          </div>
          <span className="font-mono-num text-sm font-bold text-rose-600 dark:text-rose-400">
            {hpfEnabled ? `${hpfFreq} Hz 이하 컷` : '비활성 (전대역 통과)'}
          </span>
        </div>

        <div className="mt-2.5">
          <input
            type="range"
            min={0}
            max={1000}
            disabled={!hpfEnabled}
            value={Math.round(freqToSlider(hpfFreq, MIN_HPF, MAX_HPF))}
            onChange={(e) => {
              setHpfFreq(sliderToFreq(Number(e.target.value), MIN_HPF, MAX_HPF));
              setActivePreset('custom');
            }}
            className="studio-slider w-full disabled:opacity-40"
            aria-label="HPF 주파수"
          />
          <div className="font-mono-num mt-1 flex justify-between text-[10px] text-[var(--ink-muted)]">
            <span>20Hz</span>
            <span>40Hz (킥/베이스)</span>
            <span>80Hz (악기)</span>
            <span>100~120Hz (설교·보컬)</span>
            <span>250Hz (리버브)</span>
            <span>400Hz</span>
          </div>
        </div>
      </div>

      {/* 4밴드 파라메트릭 EQ 컨트롤 스트립 */}
      <div className="mb-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {bands.map((b, idx) => {
          const isSel = selectedBand === idx;
          return (
            <div
              key={b.id}
              onClick={() => setSelectedBand(idx)}
              className={`rounded-xl border p-3.5 transition ${
                isSel
                  ? 'border-[var(--accent)] bg-[var(--bg)] shadow-xs'
                  : 'border-[var(--border)] bg-[var(--bg)]/55 hover:border-[var(--accent)]/40'
              }`}
            >
              <div className="mb-2.5 flex items-center justify-between gap-1">
                <span className="flex items-center gap-1.5 text-xs font-bold text-[var(--ink)]">
                  <span
                    className="inline-block h-2.5 w-2.5 rounded-full"
                    style={{ backgroundColor: b.color }}
                  />
                  {b.name}
                </span>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    updateBand(idx, { gain: 0 });
                  }}
                  className="font-mono-num rounded border border-[var(--border)] px-1.5 py-0.5 text-[10px] text-[var(--ink-muted)] hover:bg-[var(--surface-subtle)] hover:text-[var(--ink)]"
                  title="이 밴드 Gain 0dB 초기화"
                >
                  0dB
                </button>
              </div>

              {/* 필터 타입 선택 (PEQ / LShv / HShv) */}
              <div className="mb-3 grid grid-cols-3 gap-1 rounded-lg border border-[var(--border)] bg-[var(--surface)] p-0.5">
                {(['PEQ', 'LShv', 'HShv'] as const).map((ft) => (
                  <button
                    key={ft}
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      updateBand(idx, { type: ft });
                    }}
                    className={`font-mono-num rounded-md py-1 text-[10px] font-bold transition ${
                      b.type === ft
                        ? 'bg-[var(--accent)] text-white'
                        : 'text-[var(--ink-muted)] hover:text-[var(--ink)]'
                    }`}
                  >
                    {ft}
                  </button>
                ))}
              </div>

              {/* Freq 슬라이더 */}
              <div className="mb-2.5">
                <div className="mb-0.5 flex items-center justify-between text-[11px]">
                  <span className="text-[var(--ink-muted)]">Freq</span>
                  <span className="font-mono-num font-bold text-[var(--ink)]">{formatFreq(b.freq)}</span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={1000}
                  value={Math.round(freqToSlider(b.freq))}
                  onChange={(e) => updateBand(idx, { freq: sliderToFreq(Number(e.target.value)) })}
                  className="studio-slider w-full"
                  aria-label={`${b.name} 주파수`}
                />
              </div>

              {/* Gain 슬라이더 */}
              <div className="mb-2.5">
                <div className="mb-0.5 flex items-center justify-between text-[11px]">
                  <span className="text-[var(--ink-muted)]">Gain</span>
                  <span
                    className={`font-mono-num font-bold ${
                      b.gain > 0
                        ? 'text-[var(--amber)]'
                        : b.gain < 0
                          ? 'text-[var(--accent)]'
                          : 'text-[var(--ink-muted)]'
                    }`}
                  >
                    {b.gain > 0 ? `+${b.gain.toFixed(1)}` : b.gain.toFixed(1)} dB
                  </span>
                </div>
                <input
                  type="range"
                  min={-15}
                  max={15}
                  step={0.5}
                  value={b.gain}
                  onChange={(e) => updateBand(idx, { gain: Number(e.target.value) })}
                  className="studio-slider w-full"
                  aria-label={`${b.name} 게인`}
                />
              </div>

              {/* Q 슬라이더 */}
              <div>
                <div className="mb-0.5 flex items-center justify-between text-[11px]">
                  <span className="text-[var(--ink-muted)]">Q (폭)</span>
                  <span className="font-mono-num font-semibold text-[var(--ink)]">
                    {b.q.toFixed(1)} {b.q >= 4 ? '(좁음)' : b.q <= 1 ? '(넓음)' : ''}
                  </span>
                </div>
                <input
                  type="range"
                  min={0.4}
                  max={10}
                  step={0.1}
                  value={b.q}
                  onChange={(e) => updateBand(idx, { q: Number(e.target.value) })}
                  className="studio-slider w-full"
                  aria-label={`${b.name} Q 대역폭`}
                />
              </div>
            </div>
          );
        })}
      </div>

      {/* 하단 실전 가이드 */}
      <div className="rounded-xl bg-[var(--surface-subtle)] px-4 py-3 text-xs leading-relaxed text-[var(--ink)]">
        <strong className="text-[var(--accent)]">세팅 해설:</strong>{' '}
        {currentPresetNote ??
          '직접 조정한 설정이다. 올리기 전에 남는 대역을 먼저 깎고, EQ ON / BYPASS를 번갈아 눌러 음색이 실제로 나아졌는지 확인한다. 비교할 때에는 음량이 아니라 음색의 차이를 듣는다.'}
      </div>
    </div>
  );
}
