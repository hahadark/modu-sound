import { useCallback, useEffect, useRef, useState } from 'react';
import { DoorClosed, DoorOpen, Pause, Play, Power, RotateCcw, VolumeX } from 'lucide-react';

const MAX_SAFE_MASTER = 0.18; // 청력 보호 안전 상한 (0.25 이하 엄수)
const HISTORY_LEN = 220;

export type GateMode = 'gate' | 'exp2' | 'exp3';
export type GateSourceKind = 'drum' | 'sermon';
export type GateStateLabel = 'OPEN' | 'HOLD' | 'CLOSED';

interface GatePreset {
  id: string;
  name: string;
  mode: GateMode;
  source: GateSourceKind;
  threshold: number;
  rangeDb: number;
  holdMs: number;
  releaseMs: number;
  note: string;
}

const PRESETS: GatePreset[] = [
  {
    id: 'drum-tom',
    name: '드럼 스네어·탐 정석 (Range 18dB)',
    mode: 'gate',
    source: 'drum',
    threshold: -24,
    rangeDb: 18,
    holdMs: 85,
    releaseMs: 220,
    note: '타격음이 Threshold를 넘으면 바로 열리고(OPEN), Hold 85ms 동안 열린 채로 울림을 통과시킨 뒤 닫히면서 타격 사이에 들어오는 심벌 블리드를 18dB 낮춘다.',
  },
  {
    id: 'sermon-exp2',
    name: '설교 마이크 안전 세팅 (EXP 1:2)',
    mode: 'exp2',
    source: 'sermon',
    threshold: -36,
    rangeDb: 12,
    holdMs: 140,
    releaseMs: 320,
    note: 'Gate 대신 Threshold 아래를 완만하게 줄이는 Expander(1:2)를 쓰고 Range를 12dB로 제한한 설정이다. 작은 말머리와 말끝이 갑자기 잘리지 않으면서, 말이 멈춘 사이에 들리는 공조기 소음이 줄어든다.',
  },
  {
    id: 'vocal-exp3',
    name: '찬양 보컬 무대 블리드 억제 (EXP 1:3)',
    mode: 'exp3',
    source: 'sermon',
    threshold: -32,
    rangeDb: 15,
    holdMs: 110,
    releaseMs: 250,
    note: '노래하지 않는 간주 구간에 드럼과 모니터 소리가 보컬 마이크로 새어 드는 양을 줄이는 설정이다. 이 시뮬레이터에서는 설교 목소리 입력으로 동작을 확인한다.',
  },
  {
    id: 'bad-chatter',
    name: '나쁜 예: 과격한 Gate (Range 60dB 뚝 끊김!)',
    mode: 'gate',
    source: 'sermon',
    threshold: -20,
    rangeDb: 60,
    holdMs: 15,
    releaseMs: 60,
    note: 'Threshold를 -20dB로 높게 두고 Range를 60dB로 깊게 잡은 설정이다. 작은 말끝이 Threshold 아래로 내려가 잘리고, 게이트가 열리고 닫힐 때마다 배경 소음이 나타났다 사라지기를 되풀이한다.',
  },
];

// 시간 흐름에 따른 배경 블리드(-38dB 부근) + 목표 신호(스네어 타격 / 설교 문장) 생성
function sampleGateSignalDb(tSec: number, kind: GateSourceKind): { totalDb: number; bleedDb: number; isTarget: boolean } {
  // 지속적인 배경 잡음/무대 블리드 (-40 ~ -33 dB 흔들림)
  const bleedWave = Math.sin(tSec * 19) * 1.8 + Math.cos(tSec * 31) * 1.4 + (Math.random() - 0.5) * 2.2;
  const bleedDb = kind === 'drum' ? -34 + bleedWave : -39 + bleedWave * 0.85;

  if (kind === 'drum') {
    // 1.6초 주기로 스네어/탐 타격 (-6dB 피크 -> 지수 감쇠 여운)
    const beat = tSec % 1.6;
    if (beat < 0.55) {
      const hitDb = -5 - Math.pow(beat / 0.55, 0.78) * 34;
      const combined = 10 * Math.log10(Math.pow(10, hitDb / 10) + Math.pow(10, bleedDb / 10));
      return { totalDb: Math.min(0, combined), bleedDb, isTarget: beat < 0.32 };
    }
    // 중간에 옆 드럼 심벌/킥 큰 블리드 살짝 튀는 구간 (-28dB)
    if (beat > 0.95 && beat < 1.12) {
      const ghostBleed = -28.5 + Math.sin(((beat - 0.95) / 0.17) * Math.PI) * 3;
      return { totalDb: ghostBleed, bleedDb: ghostBleed, isTarget: false };
    }
    return { totalDb: bleedDb, bleedDb, isTarget: false };
  }

  // 설교 목소리: 큰 첫 어절(-12dB) -> 부드럽게 작아지는 말끝(-25dB) -> 침묵(에어컨 잡음 -39dB)
  const phrase = tSec % 3.2;
  if (phrase < 1.85) {
    let voiceDb = -45;
    if (phrase < 0.65) {
      // 첫 강조 단어 (-11 ~ -16dB)
      voiceDb = -18 + Math.sin((phrase / 0.65) * Math.PI) * 7.5;
    } else if (phrase > 0.78 && phrase < 1.85) {
      // 뒤이어 작게 흐려지는 말끝 조사/어미 (-19 ~ -29dB -> 높은 Threshold면 잘려 나감!)
      const tailProgress = (phrase - 0.78) / 1.07;
      voiceDb = -17 - tailProgress * 15 + Math.sin(tailProgress * Math.PI * 2) * 2.2;
    }
    const combined = 10 * Math.log10(Math.pow(10, voiceDb / 10) + Math.pow(10, bleedDb / 10));
    return { totalDb: Math.min(0, combined), bleedDb, isTarget: voiceDb > -32 };
  }
  return { totalDb: bleedDb, bleedDb, isTarget: false };
}

// 모드별 목표 감쇠량(Attenuation dB, 0 ~ rangeDb) 계산
function computeTargetAttenuationDb(
  inDb: number,
  threshold: number,
  rangeDb: number,
  mode: GateMode,
): number {
  if (inDb >= threshold) return 0;
  const below = threshold - inDb;
  if (mode === 'gate') {
    return rangeDb;
  }
  // Downward Expander: ratio 1:2 -> Threshold 아래 1dB당 1dB 추가 감쇠, 1:3 -> 1dB당 2dB 추가 감쇠
  const slope = mode === 'exp2' ? 1.0 : 2.0;
  return Math.min(rangeDb, below * slope);
}

export default function GateLabSimulator() {
  const [mode, setMode] = useState<GateMode>('gate');
  const [sourceKind, setSourceKind] = useState<GateSourceKind>('drum');
  const [threshold, setThreshold] = useState<number>(-24);
  const [rangeDb, setRangeDb] = useState<number>(18);
  const [holdMs, setHoldMs] = useState<number>(85);
  const [releaseMs, setReleaseMs] = useState<number>(220);
  const [bypass, setBypass] = useState<boolean>(false);

  const [isPlayingAudio, setIsPlayingAudio] = useState<boolean>(false);
  const [isPausedVisual, setIsPausedVisual] = useState<boolean>(false);
  const [activePreset, setActivePreset] = useState<string>('drum-tom');

  const [liveStatus, setLiveStatus] = useState<{
    state: GateStateLabel;
    attenDb: number;
    inDb: number;
    outDb: number;
  }>({
    state: 'CLOSED',
    attenDb: 18,
    inDb: -34,
    outDb: -52,
  });

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const masterGainRef = useRef<GainNode | null>(null);
  const gateVcaGainRef = useRef<GainNode | null>(null);
  const targetToneGainRef = useRef<GainNode | null>(null);
  const bleedGainRef = useRef<GainNode | null>(null);
  const activeNodesRef = useRef<AudioNode[]>([]);

  const stateRef = useRef({
    inArr: new Array(HISTORY_LEN).fill(-38),
    outArr: new Array(HISTORY_LEN).fill(-54),
    attenArr: new Array(HISTORY_LEN).fill(18),
    currentAtten: 18,
    holdRemainSec: 0,
    simTime: 0,
  });

  const paramsRef = useRef({
    mode,
    sourceKind,
    threshold,
    rangeDb,
    holdMs,
    releaseMs,
    bypass,
    isPlayingAudio,
  });
  paramsRef.current = {
    mode,
    sourceKind,
    threshold,
    rangeDb,
    holdMs,
    releaseMs,
    bypass,
    isPlayingAudio,
  };

  const stopAudio = useCallback(() => {
    const ctx = audioCtxRef.current;
    const master = masterGainRef.current;
    if (ctx && master) {
      const now = ctx.currentTime;
      master.gain.cancelScheduledValues(now);
      master.gain.setValueAtTime(master.gain.value, now);
      master.gain.linearRampToValueAtTime(0.0001, now + 0.045);

      const nodes = activeNodesRef.current;
      activeNodesRef.current = [];
      window.setTimeout(() => {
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
      }, 60);
    }
    setIsPlayingAudio(false);
  }, []);

  const startAudio = useCallback(async () => {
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

    activeNodesRef.current.forEach((n) => {
      try {
        if ('stop' in n && typeof (n as OscillatorNode).stop === 'function') {
          (n as OscillatorNode).stop();
        }
        n.disconnect();
      } catch {
        // ignore
      }
    });

    const now = ctx.currentTime;
    const created: AudioNode[] = [];

    // 배경 블리드 노이즈 생성 (심벌 쉬~ 소리 + 공조기 저음 험)
    const bufLen = ctx.sampleRate * 2;
    const noiseBuf = ctx.createBuffer(1, bufLen, ctx.sampleRate);
    const data = noiseBuf.getChannelData(0);
    let prev = 0;
    for (let i = 0; i < bufLen; i++) {
      const w = Math.random() * 2 - 1;
      prev = prev * 0.82 + w * 0.18;
      data[i] = (prev + w * 0.25) * 0.5;
    }
    const noiseSrc = ctx.createBufferSource();
    noiseSrc.buffer = noiseBuf;
    noiseSrc.loop = true;

    const bleedGain = ctx.createGain();
    bleedGain.gain.setValueAtTime(0.06, now);
    noiseSrc.connect(bleedGain);

    // 목표 악기/목소리 합성 오실레이터 (타임라인 엔벨로프에 맞춰 실시간 게인 구동)
    const osc1 = ctx.createOscillator();
    const osc2 = ctx.createOscillator();
    osc1.type = 'triangle';
    osc2.type = 'sawtooth';
    osc1.frequency.setValueAtTime(sourceKind === 'drum' ? 145 : 175, now);
    osc2.frequency.setValueAtTime(sourceKind === 'drum' ? 218 : 350, now);

    const lp = ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.setValueAtTime(1800, now);

    const targetGain = ctx.createGain();
    targetGain.gain.setValueAtTime(0.001, now);

    osc1.connect(lp);
    osc2.connect(lp);
    lp.connect(targetGain);

    // Gate VCA (실제 감쇠가 일어나는 게인 단)
    const gateVca = ctx.createGain();
    gateVca.gain.setValueAtTime(1, now);

    bleedGain.connect(gateVca);
    targetGain.connect(gateVca);

    const limiter = ctx.createDynamicsCompressor();
    limiter.threshold.value = -10;
    limiter.ratio.value = 14;
    limiter.attack.value = 0.002;
    limiter.release.value = 0.08;

    const master = ctx.createGain();
    master.gain.setValueAtTime(0.0001, now);
    master.gain.linearRampToValueAtTime(MAX_SAFE_MASTER, now + 0.05);

    gateVca.connect(master);
    master.connect(limiter);
    limiter.connect(ctx.destination);

    noiseSrc.start(now);
    osc1.start(now);
    osc2.start(now);

    created.push(noiseSrc, bleedGain, osc1, osc2, lp, targetGain, gateVca);
    activeNodesRef.current = created;
    bleedGainRef.current = bleedGain;
    targetToneGainRef.current = targetGain;
    gateVcaGainRef.current = gateVca;
    masterGainRef.current = master;

    setIsPausedVisual(false);
    setIsPlayingAudio(true);
  }, [sourceKind]);

  useEffect(() => {
    return () => {
      stopAudio();
      if (audioCtxRef.current) {
        audioCtxRef.current.close().catch(() => {});
      }
    };
  }, [stopAudio]);

  // 실시간 Gate/Expander 상태 머신 & 파형 렌더링
  useEffect(() => {
    let rafId = 0;
    let lastTs = performance.now();
    let frameCount = 0;

    const tick = (nowTs: number) => {
      const dt = Math.min(0.05, Math.max(0.005, (nowTs - lastTs) / 1000));
      lastTs = nowTs;

      const p = paramsRef.current;
      const st = stateRef.current;

      if (!isPausedVisual) {
        st.simTime += dt;
        const sig = sampleGateSignalDb(st.simTime, p.sourceKind);
        const inDb = Math.max(-64, Math.min(0, sig.totalDb));

        let gateState: GateStateLabel = 'CLOSED';
        let desiredAtten = 0;

        if (p.bypass) {
          gateState = 'OPEN';
          desiredAtten = 0;
          st.currentAtten = 0;
        } else if (inDb >= p.threshold) {
          // 신호가 Threshold 이상이면 즉시 열림(Fast Attack ~2ms) + Hold 타이머 충전
          gateState = 'OPEN';
          st.holdRemainSec = p.holdMs / 1000;
          desiredAtten = 0;
          const openCoeff = 1 - Math.exp(-dt / 0.004);
          st.currentAtten += (0 - st.currentAtten) * openCoeff;
        } else if (st.holdRemainSec > 0) {
          // Threshold 아래로 내려갔지만 Hold 시간 유지 중!
          st.holdRemainSec = Math.max(0, st.holdRemainSec - dt);
          gateState = 'HOLD';
          desiredAtten = 0;
        } else {
          // Hold 종료 -> Release 속도로 목표 감쇠량(Range 또는 Expander 비율)까지 닫힘
          desiredAtten = computeTargetAttenuationDb(inDb, p.threshold, p.rangeDb, p.mode);
          const relTau = Math.max(0.02, p.releaseMs / 1000);
          const relCoeff = 1 - Math.exp(-dt / relTau);
          st.currentAtten += (desiredAtten - st.currentAtten) * relCoeff;
          gateState = st.currentAtten > 1.5 ? 'CLOSED' : 'OPEN';
        }

        const outDb = Math.max(-72, inDb - st.currentAtten);

        // Web Audio 실시간 동기화
        if (p.isPlayingAudio && audioCtxRef.current && gateVcaGainRef.current && targetToneGainRef.current && bleedGainRef.current) {
          const tNow = audioCtxRef.current.currentTime;
          const bleedAmp = Math.pow(10, sig.bleedDb / 20) * 2.4;
          const totalAmp = Math.pow(10, inDb / 20) * 1.1;
          const targetOnlyAmp = Math.max(0.0001, totalAmp - bleedAmp * 0.45);
          const vcaLinear = Math.pow(10, -st.currentAtten / 20);

          bleedGainRef.current.gain.setTargetAtTime(bleedAmp, tNow, 0.015);
          targetToneGainRef.current.gain.setTargetAtTime(sig.isTarget ? targetOnlyAmp : 0.0001, tNow, 0.012);
          gateVcaGainRef.current.gain.setTargetAtTime(vcaLinear, tNow, 0.012);
        }

        frameCount++;
        if (frameCount % 2 === 0) {
          st.inArr.push(inDb);
          st.outArr.push(outDb);
          st.attenArr.push(st.currentAtten);
          if (st.inArr.length > HISTORY_LEN) st.inArr.shift();
          if (st.outArr.length > HISTORY_LEN) st.outArr.shift();
          if (st.attenArr.length > HISTORY_LEN) st.attenArr.shift();
        }

        if (frameCount % 4 === 0) {
          setLiveStatus({
            state: gateState,
            attenDb: Math.round(st.currentAtten * 10) / 10,
            inDb: Math.round(inDb * 10) / 10,
            outDb: Math.round(outDb * 10) / 10,
          });
        }
      }

      // 캔버스 렌더링
      const canvas = canvasRef.current;
      if (canvas) {
        const ctx2d = canvas.getContext('2d');
        if (ctx2d) {
          const dpr = window.devicePixelRatio || 1;
          const rect = canvas.getBoundingClientRect();
          const width = Math.max(280, Math.floor(rect.width));
          const height = 225;
          if (canvas.width !== width * dpr || canvas.height !== height * dpr) {
            canvas.width = width * dpr;
            canvas.height = height * dpr;
          }
          ctx2d.setTransform(dpr, 0, 0, dpr, 0, 0);

          ctx2d.fillStyle = '#0f141c';
          ctx2d.fillRect(0, 0, width, height);

          const padL = 36;
          const padR = 14;
          const padT = 14;
          const padB = 20;
          const plotW = width - padL - padR;
          const plotH = height - padT - padB;

          const dbToY = (db: number) => padT + ((0 - Math.max(-66, Math.min(0, db))) / 66) * plotH;

          // dB 격자선
          ctx2d.font = '9.5px "JetBrains Mono", monospace';
          [0, -15, -30, -45, -60].forEach((db) => {
            const y = dbToY(db);
            ctx2d.strokeStyle = 'rgba(148,163,184,0.12)';
            ctx2d.lineWidth = 1;
            ctx2d.beginPath();
            ctx2d.moveTo(padL, y);
            ctx2d.lineTo(padL + plotW, y);
            ctx2d.stroke();

            ctx2d.fillStyle = '#64748b';
            ctx2d.textAlign = 'right';
            ctx2d.fillText(`${db}`, padL - 5, y + 3);
          });

          // 1. 원본 신호 + 배경 블리드 (점선/반투명 앰버-그레이)
          ctx2d.beginPath();
          ctx2d.moveTo(padL, padT + plotH);
          for (let i = 0; i < st.inArr.length; i++) {
            const x = padL + (i / (HISTORY_LEN - 1)) * plotW;
            ctx2d.lineTo(x, dbToY(st.inArr[i]));
          }
          ctx2d.lineTo(padL + plotW, padT + plotH);
          ctx2d.closePath();
          ctx2d.fillStyle = 'rgba(245, 158, 11, 0.16)';
          ctx2d.fill();

          ctx2d.beginPath();
          for (let i = 0; i < st.inArr.length; i++) {
            const x = padL + (i / (HISTORY_LEN - 1)) * plotW;
            const y = dbToY(st.inArr[i]);
            if (i === 0) ctx2d.moveTo(x, y);
            else ctx2d.lineTo(x, y);
          }
          ctx2d.strokeStyle = 'rgba(251, 191, 36, 0.65)';
          ctx2d.lineWidth = 1.4;
          ctx2d.setLineDash([3, 3]);
          ctx2d.stroke();
          ctx2d.setLineDash([]);

          // 2. 게이트/익스팬더 통과 후 실제 출력 파형 (선명한 에메랄드/틸)
          ctx2d.beginPath();
          ctx2d.moveTo(padL, padT + plotH);
          for (let i = 0; i < st.outArr.length; i++) {
            const x = padL + (i / (HISTORY_LEN - 1)) * plotW;
            ctx2d.lineTo(x, dbToY(st.outArr[i]));
          }
          ctx2d.lineTo(padL + plotW, padT + plotH);
          ctx2d.closePath();
          ctx2d.fillStyle = 'rgba(16, 185, 129, 0.28)';
          ctx2d.fill();

          ctx2d.beginPath();
          for (let i = 0; i < st.outArr.length; i++) {
            const x = padL + (i / (HISTORY_LEN - 1)) * plotW;
            const y = dbToY(st.outArr[i]);
            if (i === 0) ctx2d.moveTo(x, y);
            else ctx2d.lineTo(x, y);
          }
          ctx2d.strokeStyle = '#34d399';
          ctx2d.lineWidth = 2.3;
          ctx2d.stroke();

          // Threshold 수평선
          const thY = dbToY(p.threshold);
          ctx2d.strokeStyle = '#38bdf8';
          ctx2d.lineWidth = 1.4;
          ctx2d.setLineDash([5, 3]);
          ctx2d.beginPath();
          ctx2d.moveTo(padL, thY);
          ctx2d.lineTo(padL + plotW, thY);
          ctx2d.stroke();
          ctx2d.setLineDash([]);
          ctx2d.fillStyle = '#7dd3fc';
          ctx2d.textAlign = 'left';
          ctx2d.fillText(`Threshold ${p.threshold}dB (이 선 위에서만 열림)`, padL + 6, Math.max(padT + 10, thY - 5));
        }
      }

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [isPausedVisual]);

  const applyPreset = (p: GatePreset) => {
    setMode(p.mode);
    setSourceKind(p.source);
    setThreshold(p.threshold);
    setRangeDb(p.rangeDb);
    setHoldMs(p.holdMs);
    setReleaseMs(p.releaseMs);
    setBypass(false);
    setActivePreset(p.id);
    if (isPlayingAudio && p.source !== sourceKind) {
      stopAudio();
    }
  };

  const currentPresetNote = PRESETS.find((p) => p.id === activePreset)?.note;
  const rangeNaturalnessInfo =
    rangeDb <= 16
      ? {
          badge: '자연스러운 감쇠 (권장 Range 8~15dB)',
          tone: 'border-emerald-500/40 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300',
          desc: '배경 잡음을 줄이면서도 닫혔을 때 공간의 소리가 완전히 사라지지는 않으므로, 게이트가 열리고 닫히는 것이 덜 드러난다.',
        }
      : rangeDb <= 30
        ? {
            badge: '드럼·타악기 정리 구간 (Range 16~30dB)',
            tone: 'border-[var(--accent)]/40 bg-[var(--accent-soft)] text-[var(--accent)]',
            desc: '탐이나 킥의 여운과 다른 악기의 블리드를 정리할 때 쓰는 깊이다. 설교나 보컬 마이크에 쓰면 말끝이 어색하게 끊길 수 있다.',
          }
        : {
            badge: `과도한 완전 차단 주의 (Range ${rangeDb}dB)`,
            tone: 'border-rose-500/50 bg-[var(--danger-soft)] text-[var(--danger)]',
            desc: '게이트가 닫히면 신호가 거의 들리지 않을 만큼 줄어든다. 다시 열릴 때마다 배경 소음이 갑자기 나타나므로 소리가 부자연스럽게 끊겨 들린다.',
          };

  return (
    <div
      id="sim-gate-lab"
      data-simulator-id="gate-lab"
      className="my-8 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5 sm:p-6 shadow-xs"
    >
      {/* 헤더 */}
      <div className="mb-4 flex flex-wrap items-start justify-between gap-3 border-b border-[var(--border)] pb-4">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-mono-num rounded-md bg-[var(--accent-soft)] px-2 py-0.5 text-[11px] font-bold text-[var(--accent)]">
              GATE LAB · EXPANDER
            </span>
            <h3 className="m-0 text-lg font-bold text-[var(--ink)]">노이즈 게이트 &amp; 익스팬더 체험기</h3>
          </div>
          <p className="m-0 mt-1 text-xs text-[var(--ink-muted)]">
            Threshold와 Range(감쇠 깊이), Hold, Release를 바꾸어 가며 게이트가 열리고 닫히는 모습과 배경 잡음이 줄어드는 정도를 OPEN / CLOSED 표시와 소리로 확인한다. 소리는 합성음이다.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setBypass((prev) => !prev)}
            className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-bold transition ${
              bypass
                ? 'border-amber-500/60 bg-[var(--amber-soft)] text-[var(--amber)]'
                : 'border-emerald-600/50 bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
            }`}
          >
            <Power className="h-3.5 w-3.5" />
            {bypass ? 'BYPASS (잡음 그대로)' : 'GATE ON (동작 중)'}
          </button>

          <button
            type="button"
            onClick={() => (isPlayingAudio ? stopAudio() : startAudio())}
            className={`inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-sm font-semibold transition ${
              isPlayingAudio
                ? 'bg-[var(--danger)] text-white hover:opacity-90'
                : 'bg-[var(--accent)] text-white hover:bg-[var(--accent-hover)]'
            }`}
          >
            {isPlayingAudio ? (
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
            onClick={() => setIsPausedVisual((prev) => !prev)}
            className="rounded-xl border border-[var(--border)] p-2 text-[var(--ink-muted)] hover:bg-[var(--surface-subtle)] hover:text-[var(--ink)]"
            title={isPausedVisual ? '파형 재생' : '파형 일시정지'}
            aria-label={isPausedVisual ? '파형 재생' : '파형 일시정지'}
          >
            {isPausedVisual ? <Play className="h-4 w-4" /> : <Pause className="h-4 w-4" />}
          </button>

          <button
            type="button"
            onClick={() => {
              stopAudio();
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

      {/* 모드 선택 & 소스 전환 & 프리셋 */}
      <div className="mb-4 space-y-2.5">
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[var(--border)] bg-[var(--bg)]/70 px-3.5 py-2">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="mr-1 text-xs font-semibold text-[var(--ink-muted)]">동작 모드:</span>
            {(
              [
                { id: 'gate', label: 'Gate (칼같이 개폐)' },
                { id: 'exp2', label: 'Expander 1:2 (X32 EXP2·완만)' },
                { id: 'exp3', label: 'Expander 1:3 (X32 EXP3·중간)' },
              ] as const
            ).map((m) => (
              <button
                key={m.id}
                type="button"
                onClick={() => {
                  setMode(m.id);
                  setActivePreset('custom');
                }}
                className={`rounded-lg px-2.5 py-1 text-xs font-semibold transition ${
                  mode === m.id
                    ? 'bg-[var(--accent)] text-white'
                    : 'text-[var(--ink-muted)] hover:bg-[var(--surface-subtle)] hover:text-[var(--ink)]'
                }`}
              >
                {m.label}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-1.5">
            <span className="text-xs font-semibold text-[var(--ink-muted)]">입력 상황:</span>
            <button
              type="button"
              onClick={() => {
                setSourceKind('drum');
                if (isPlayingAudio) stopAudio();
              }}
              className={`rounded-lg px-2.5 py-1 text-xs font-medium ${
                sourceKind === 'drum'
                  ? 'bg-[var(--amber-soft)] text-[var(--amber)] font-bold'
                  : 'text-[var(--ink-muted)] hover:text-[var(--ink)]'
              }`}
            >
              드럼 스네어 + 심벌 블리드
            </button>
            <button
              type="button"
              onClick={() => {
                setSourceKind('sermon');
                if (isPlayingAudio) stopAudio();
              }}
              className={`rounded-lg px-2.5 py-1 text-xs font-medium ${
                sourceKind === 'sermon'
                  ? 'bg-[var(--amber-soft)] text-[var(--amber)] font-bold'
                  : 'text-[var(--ink-muted)] hover:text-[var(--ink)]'
              }`}
            >
              설교 목소리 + 공조기 소음
            </button>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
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

      {/* 실시간 파형 + OPEN/HOLD/CLOSED LED 상태 패널 */}
      <div className="mb-4 grid gap-4 lg:grid-cols-12">
        <div className="lg:col-span-9 overflow-hidden rounded-xl border border-slate-700/80 bg-[#0f141c] p-3 text-slate-200">
          <div className="mb-2 flex flex-wrap items-center justify-between gap-2 text-[11px]">
            <span className="font-mono-num font-semibold text-slate-300">
              NOISE BLEED vs GATED OUTPUT TIMELINE
            </span>
            <div className="flex flex-wrap items-center gap-3 text-[10px]">
              <span className="inline-flex items-center gap-1 text-amber-300">
                <span className="h-0.5 w-3 border-t border-dashed border-amber-400" /> 원본(목표음+배경잡음)
              </span>
              <span className="inline-flex items-center gap-1 text-emerald-300">
                <span className="h-2 w-2 rounded-full bg-emerald-400" /> 게이트 통과 출력
              </span>
            </div>
          </div>
          <canvas ref={canvasRef} className="block h-[225px] w-full rounded-lg border border-slate-800" />
        </div>

        {/* 우측 OPEN / HOLD / CLOSED LED 하드웨어 상태창 */}
        <div className="lg:col-span-3 flex flex-col justify-between rounded-xl border border-slate-700/80 bg-[#0f141c] p-4 text-slate-200">
          <div>
            <span className="font-mono-num block text-[10px] font-bold tracking-wider text-slate-400 uppercase">
              GATE STATUS LED
            </span>

            <div className="mt-3 space-y-2">
              <div
                className={`flex items-center justify-between rounded-lg border px-3 py-2 text-xs font-bold transition ${
                  liveStatus.state === 'OPEN'
                    ? 'border-emerald-400 bg-emerald-500/20 text-emerald-300 shadow-[0_0_12px_rgba(16,185,129,0.3)]'
                    : 'border-slate-800 bg-slate-900/60 text-slate-600'
                }`}
              >
                <span className="flex items-center gap-1.5">
                  <DoorOpen className="h-4 w-4" />
                  OPEN (열림)
                </span>
                <span
                  className={`h-2.5 w-2.5 rounded-full ${
                    liveStatus.state === 'OPEN' ? 'bg-emerald-400' : 'bg-slate-700'
                  }`}
                />
              </div>

              <div
                className={`flex items-center justify-between rounded-lg border px-3 py-2 text-xs font-bold transition ${
                  liveStatus.state === 'HOLD'
                    ? 'border-amber-400 bg-amber-500/20 text-amber-300'
                    : 'border-slate-800 bg-slate-900/60 text-slate-600'
                }`}
              >
                <span>HOLD (여운 대기)</span>
                <span
                  className={`h-2.5 w-2.5 rounded-full ${
                    liveStatus.state === 'HOLD' ? 'bg-amber-400' : 'bg-slate-700'
                  }`}
                />
              </div>

              <div
                className={`flex items-center justify-between rounded-lg border px-3 py-2 text-xs font-bold transition ${
                  liveStatus.state === 'CLOSED'
                    ? 'border-rose-400 bg-rose-500/20 text-rose-300'
                    : 'border-slate-800 bg-slate-900/60 text-slate-600'
                }`}
              >
                <span className="flex items-center gap-1.5">
                  <DoorClosed className="h-4 w-4" />
                  CLOSED (감쇠)
                </span>
                <span
                  className={`h-2.5 w-2.5 rounded-full ${
                    liveStatus.state === 'CLOSED' ? 'bg-rose-500' : 'bg-slate-700'
                  }`}
                />
              </div>
            </div>
          </div>

          {/* 실시간 감쇠 깊이 미터 */}
          <div className="mt-4 rounded-lg border border-slate-800 bg-slate-950/90 p-3">
            <div className="mb-1 flex items-center justify-between text-[11px]">
              <span className="text-slate-400">현재 감쇠량</span>
              <span className="font-mono-num font-bold text-rose-400">-{liveStatus.attenDb.toFixed(1)} dB</span>
            </div>
            <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-800">
              <div
                className="h-full bg-rose-500 transition-all duration-75"
                style={{ width: `${Math.min(100, (liveStatus.attenDb / 60) * 100)}%` }}
              />
            </div>
            <div className="font-mono-num mt-2 flex justify-between text-[10px] text-slate-400">
              <span>IN {liveStatus.inDb}dB</span>
              <span className="text-emerald-300">OUT {liveStatus.outDb}dB</span>
            </div>
          </div>
        </div>
      </div>

      {/* Range 12dB vs 60dB 빠른 비교 팁 박스 */}
      <div className={`mb-4 flex flex-wrap items-center justify-between gap-3 rounded-xl border px-3.5 py-2.5 text-xs ${rangeNaturalnessInfo.tone}`}>
        <div>
          <strong className="mr-1.5">[{rangeNaturalnessInfo.badge}]</strong>
          <span className="text-[var(--ink)]">{rangeNaturalnessInfo.desc}</span>
        </div>
        <div className="flex shrink-0 items-center gap-1.5">
          <button
            type="button"
            onClick={() => {
              setRangeDb(12);
              setActivePreset('custom');
            }}
            className="font-mono-num rounded-lg border border-current/40 bg-[var(--surface)] px-2.5 py-1 text-[11px] font-bold text-[var(--ink)] hover:opacity-85"
          >
            Range 12dB (자연스러움)
          </button>
          <button
            type="button"
            onClick={() => {
              setRangeDb(60);
              setActivePreset('custom');
            }}
            className="font-mono-num rounded-lg border border-current/40 bg-[var(--surface)] px-2.5 py-1 text-[11px] font-bold text-[var(--ink)] hover:opacity-85"
          >
            Range 60dB (완전 차단 비교)
          </button>
        </div>
      </div>

      {/* 4개 컨트롤 슬라이더 */}
      <div className="mb-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-xl border border-[var(--border)] bg-[var(--bg)]/60 p-3">
          <div className="mb-1 flex items-center justify-between text-xs">
            <span className="font-semibold text-[var(--ink)]">Threshold</span>
            <span className="font-mono-num font-bold text-[var(--accent)]">{threshold} dB</span>
          </div>
          <input
            type="range"
            min={-60}
            max={-10}
            step={1}
            value={threshold}
            onChange={(e) => {
              setThreshold(Number(e.target.value));
              setActivePreset('custom');
            }}
            className="studio-slider w-full"
            aria-label="Threshold"
          />
          <span className="mt-1 block text-[10px] text-[var(--ink-muted)]">배경 소음보다 조금 위에 둔다</span>
        </div>

        <div className="rounded-xl border border-[var(--border)] bg-[var(--bg)]/60 p-3">
          <div className="mb-1 flex items-center justify-between text-xs">
            <span className="font-semibold text-[var(--ink)]">Range (감쇠 깊이)</span>
            <span className="font-mono-num font-bold text-[var(--amber)]">{rangeDb} dB</span>
          </div>
          <input
            type="range"
            min={0}
            max={60}
            step={1}
            value={rangeDb}
            onChange={(e) => {
              setRangeDb(Number(e.target.value));
              setActivePreset('custom');
            }}
            className="studio-slider w-full"
            aria-label="Range"
          />
          <span className="mt-1 block text-[10px] text-[var(--ink-muted)]">보컬·설교 8~14dB / 드럼 15~25dB</span>
        </div>

        <div className="rounded-xl border border-[var(--border)] bg-[var(--bg)]/60 p-3">
          <div className="mb-1 flex items-center justify-between text-xs">
            <span className="font-semibold text-[var(--ink)]">Hold (열림 유지)</span>
            <span className="font-mono-num font-bold text-[var(--ink)]">{holdMs} ms</span>
          </div>
          <input
            type="range"
            min={10}
            max={500}
            step={5}
            value={holdMs}
            onChange={(e) => {
              setHoldMs(Number(e.target.value));
              setActivePreset('custom');
            }}
            className="studio-slider w-full"
            aria-label="Hold"
          />
          <span className="mt-1 block text-[10px] text-[var(--ink-muted)]">채터링(드르륵 떨림) 방지</span>
        </div>

        <div className="rounded-xl border border-[var(--border)] bg-[var(--bg)]/60 p-3">
          <div className="mb-1 flex items-center justify-between text-xs">
            <span className="font-semibold text-[var(--ink)]">Release (닫힘 속도)</span>
            <span className="font-mono-num font-bold text-[var(--ink)]">{releaseMs} ms</span>
          </div>
          <input
            type="range"
            min={50}
            max={1000}
            step={10}
            value={releaseMs}
            onChange={(e) => {
              setReleaseMs(Number(e.target.value));
              setActivePreset('custom');
            }}
            className="studio-slider w-full"
            aria-label="Release"
          />
          <span className="mt-1 block text-[10px] text-[var(--ink-muted)]">여운이 부드럽게 사라지도록 설정</span>
        </div>
      </div>

      {/* 하단 해설 */}
      <div className="rounded-xl bg-[var(--surface-subtle)] px-4 py-3 text-xs leading-relaxed text-[var(--ink)]">
        <strong className="text-[var(--accent)]">세팅 해설:</strong>{' '}
        {currentPresetNote ??
          '직접 조정한 설정이다. 입력 상황을 설교 목소리로 두고, 나쁜 예(Range 60dB, 높은 Threshold)와 설교 마이크 안전 세팅(EXP 1:2, Range 12dB)에서 말끝이 어떻게 다르게 들리는지 비교한다.'}
      </div>
    </div>
  );
}
