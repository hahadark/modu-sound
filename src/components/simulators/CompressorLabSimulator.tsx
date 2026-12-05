import { useCallback, useEffect, useRef, useState } from 'react';
import { Activity, Pause, Play, Power, RotateCcw, Sparkles, VolumeX } from 'lucide-react';
import {
  consumePendingSimulatorAction,
  SIM_EVENT_NAME,
  type CompSimPayload,
  type SimulatorActionEventDetail,
} from './SimulatorBridge';

const MAX_SAFE_MASTER = 0.18; // 청력 보호 안전 상한 (0.25 이하 엄수)
const HISTORY_LEN = 220;

interface CompPreset {
  id: string;
  name: string;
  threshold: number;
  ratio: number;
  attack: number;
  release: number;
  makeup: number;
  kneeDb: number;
  note: string;
}

const PRESETS: CompPreset[] = [
  {
    id: 'sermon',
    name: '설교 마이크(부드럽게)',
    threshold: -20,
    ratio: 3,
    attack: 15,
    release: 120,
    makeup: 2.5,
    kneeDb: 8,
    note: 'Ratio 3:1을 Soft Knee로 완만하게 거는 설교용 출발점이다. 이 시뮬레이터의 입력에서는 평상시 말소리 구간에 GR이 최대 4dB 정도 걸리고, 소리를 높이는 외침 구간에서는 대략 8~12dB가 걸린다. 외침에서 GR을 줄이려면 Threshold를 올린다.',
  },
  {
    id: 'lead-vocal',
    name: '찬양 메인 보컬',
    threshold: -22,
    ratio: 3.5,
    attack: 12,
    release: 100,
    makeup: 3.5,
    kneeDb: 6,
    note: '조용한 1절과 힘 있는 후렴 사이의 음량 차이를 줄여 가사가 반주에 묻히지 않게 하는 설정이다. 설교 프리셋보다 Threshold가 낮고 Ratio가 높아 압축이 조금 더 깊다.',
  },
  {
    id: 'acoustic',
    name: '어쿠스틱 기타',
    threshold: -18,
    ratio: 4,
    attack: 8,
    release: 90,
    makeup: 2.0,
    kneeDb: 3,
    note: '아르페지오와 강한 스트로크가 번갈아 나올 때의 음량 차이를 줄이는 설정이다. Attack을 8ms로 두어 줄을 튕기는 순간의 어택은 일부 그대로 통과시킨다.',
  },
  {
    id: 'broadcast-limiter',
    name: '방송 송출 리미터',
    threshold: -10,
    ratio: 20,
    attack: 1,
    release: 60,
    makeup: 4.0,
    kneeDb: 0,
    note: '방송 송출 버스의 끝에 걸어 갑작스러운 박수나 외침의 피크를 강하게 누르는 Hard Knee 설정이다. Ratio 20:1은 리미터에 가까운 동작이며, 평상시 말소리는 Threshold 아래에 있어 거의 압축되지 않는다.',
  },
];

// Soft/Hard Knee를 포함한 정적 컴프레서 전달 함수 (Input dB -> 정적 압축 후 dB, 메이크업 전)
function computeStaticCompressedDb(inDb: number, threshold: number, ratio: number, kneeDb: number): number {
  const r = Math.max(1, ratio);
  if (kneeDb <= 0.1) {
    return inDb <= threshold ? inDb : threshold + (inDb - threshold) / r;
  }
  const halfK = kneeDb / 2;
  const diff = inDb - threshold;
  if (diff <= -halfK) {
    return inDb;
  }
  if (diff >= halfK) {
    return threshold + diff / r;
  }
  // Soft knee 2차 곡선 보간
  const x = diff + halfK;
  return inDb + ((1 / r - 1) * x * x) / (2 * kneeDb);
}

// 설교/찬양 다이내믹 시뮬레이션용 시간대별 입력 엔벨로프 생성 (속삭임 -> 평상시 -> 강조 외침 -> 호흡)
function sampleSimulatedInputDb(tSec: number): { db: number; sectionLabel: string } {
  const cycle = tSec % 8.0;
  const microMod = Math.sin(tSec * 13.5) * 1.6 + Math.cos(tSec * 23.0) * 1.1;

  if (cycle < 1.8) {
    // 1. 조용한 속삭임 / 기도 톤 (-31 ~ -25 dB)
    const env = Math.sin((cycle / 1.8) * Math.PI);
    return {
      db: -35 + env * 8.5 + microMod * 0.7,
      sectionLabel: '조용한 도입·속삭임 (-28dB 부근 · 압축 안 됨)',
    };
  }
  if (cycle < 2.2) {
    return { db: -44 + Math.random() * 1.5, sectionLabel: '짧은 호흡 구간 (GR 0dB 복귀 확인)' };
  }
  if (cycle < 4.3) {
    // 2. 평상시 설교·1절 보컬 (-21 ~ -15 dB)
    const local = (cycle - 2.2) / 2.1;
    const syllable = Math.abs(Math.sin(local * Math.PI * 3));
    return {
      db: -24 + syllable * 8.5 + microMod * 0.8,
      sectionLabel: '평상시 설교·보컬 (-18dB 부근 · 살짝 다듬음)',
    };
  }
  if (cycle < 4.7) {
    return { db: -44 + Math.random() * 1.5, sectionLabel: '문장 사이 쉼표 (Release 속도 확인)' };
  }
  if (cycle < 6.9) {
    // 3. 갑작스러운 강조 외침 / 후렴 고음 피크! (-9 ~ -3 dB)
    const local = (cycle - 4.7) / 2.2;
    const punch = local < 0.08 ? local / 0.08 : 1 - local * 0.22;
    const wave = 0.78 + 0.22 * Math.sin(local * Math.PI * 4);
    return {
      db: -15 + punch * wave * 11.5 + microMod * 0.6,
      sectionLabel: '강조 외침·후렴 고음 (-4dB 피크 → 컴프레서 동작)',
    };
  }
  return {
    db: -43 + Math.sin(tSec * 5) * 1.2,
    sectionLabel: '말끝 여운 및 호흡 대기 (-43dB)',
  };
}

export default function CompressorLabSimulator() {
  const [threshold, setThreshold] = useState<number>(-20);
  const [ratio, setRatio] = useState<number>(3);
  const [attack, setAttack] = useState<number>(15);
  const [release, setRelease] = useState<number>(120);
  const [makeup, setMakeup] = useState<number>(2.5);
  const [kneeDb, setKneeDb] = useState<number>(8);
  const [bypass, setBypass] = useState<boolean>(false);

  const [isPlayingAudio, setIsPlayingAudio] = useState<boolean>(false);
  const [isPausedVisual, setIsPausedVisual] = useState<boolean>(false);
  const [activePreset, setActivePreset] = useState<string>('sermon');
  const [aiBanner, setAiBanner] = useState<string | null>(null);

  // 실시간 미터 표시용 상태
  const [liveStats, setLiveStats] = useState<{
    inDb: number;
    outDb: number;
    grDb: number;
    peakGrDb: number;
    section: string;
  }>({
    inDb: -22,
    outDb: -19.5,
    grDb: 0,
    peakGrDb: 0,
    section: '평상시 설교·보컬',
  });

  const timelineCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const masterGainRef = useRef<GainNode | null>(null);
  const compNodeRef = useRef<DynamicsCompressorNode | null>(null);
  const makeupNodeRef = useRef<GainNode | null>(null);
  const dryGainRef = useRef<GainNode | null>(null);
  const wetGainRef = useRef<GainNode | null>(null);
  const phraseGainRef = useRef<GainNode | null>(null);
  const oscNodesRef = useRef<OscillatorNode[]>([]);

  // 시뮬레이션 히스토리 버퍼
  const historyRef = useRef<{
    inArr: number[];
    outArr: number[];
    grArr: number[];
    currentGr: number;
    peakGr: number;
    simTime: number;
  }>({
    inArr: new Array(HISTORY_LEN).fill(-44),
    outArr: new Array(HISTORY_LEN).fill(-44),
    grArr: new Array(HISTORY_LEN).fill(0),
    currentGr: 0,
    peakGr: 0,
    simTime: 0,
  });

  // 최신 파라미터 ref (애니메이션 루프에서 재시작 없이 참조)
  const paramsRef = useRef({ threshold, ratio, attack, release, makeup, kneeDb, bypass, isPlayingAudio });
  paramsRef.current = { threshold, ratio, attack, release, makeup, kneeDb, bypass, isPlayingAudio };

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
      window.setTimeout(() => {
        oscs.forEach((o) => {
          try {
            o.stop();
            o.disconnect();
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

    oscNodesRef.current.forEach((o) => {
      try {
        o.stop();
        o.disconnect();
      } catch {
        // ignore
      }
    });

    const now = ctx.currentTime;
    const phraseGain = ctx.createGain();
    phraseGain.gain.setValueAtTime(0.08, now);

    const dryGain = ctx.createGain();
    const wetGain = ctx.createGain();

    const comp = ctx.createDynamicsCompressor();
    comp.threshold.setValueAtTime(threshold, now);
    comp.ratio.setValueAtTime(Math.min(20, Math.max(1, ratio)), now);
    comp.attack.setValueAtTime(attack / 1000, now);
    comp.release.setValueAtTime(release / 1000, now);
    comp.knee.setValueAtTime(kneeDb, now);

    const makeupGain = ctx.createGain();
    makeupGain.gain.setValueAtTime(Math.pow(10, makeup / 20), now);

    const safetyLimiter = ctx.createDynamicsCompressor();
    safetyLimiter.threshold.value = -8;
    safetyLimiter.ratio.value = 16;
    safetyLimiter.attack.value = 0.002;
    safetyLimiter.release.value = 0.06;

    const master = ctx.createGain();
    master.gain.setValueAtTime(0.0001, now);
    master.gain.linearRampToValueAtTime(MAX_SAFE_MASTER, now + 0.05);

    // 따뜻한 보컬/오르간 톤 합성 (속삭임과 외침 대비가 잘 들리는 배음 구성)
    const freqs = [196.0, 293.66, 392.0, 493.88];
    const oscs: OscillatorNode[] = [];
    freqs.forEach((f, idx) => {
      const osc = ctx.createOscillator();
      osc.type = idx === 0 ? 'sawtooth' : 'triangle';
      osc.frequency.setValueAtTime(f, now);
      const lp = ctx.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.setValueAtTime(2200, now);
      const g = ctx.createGain();
      g.gain.setValueAtTime(idx === 0 ? 0.34 : 0.22, now);
      osc.connect(lp);
      lp.connect(g);
      g.connect(phraseGain);
      osc.start(now);
      oscs.push(osc);
    });

    phraseGain.connect(dryGain);
    dryGain.connect(master);

    phraseGain.connect(comp);
    comp.connect(makeupGain);
    makeupGain.connect(wetGain);
    wetGain.connect(master);

    master.connect(safetyLimiter);
    safetyLimiter.connect(ctx.destination);

    dryGain.gain.setValueAtTime(bypass ? 1 : 0, now);
    wetGain.gain.setValueAtTime(bypass ? 0 : 1, now);

    phraseGainRef.current = phraseGain;
    compNodeRef.current = comp;
    makeupNodeRef.current = makeupGain;
    dryGainRef.current = dryGain;
    wetGainRef.current = wetGain;
    masterGainRef.current = master;
    oscNodesRef.current = oscs;

    setIsPausedVisual(false);
    setIsPlayingAudio(true);
  }, [attack, bypass, kneeDb, makeup, ratio, release, threshold]);

  // 오디오 노드 실시간 업데이트
  useEffect(() => {
    const ctx = audioCtxRef.current;
    if (!ctx || !compNodeRef.current || !makeupNodeRef.current) return;
    const now = ctx.currentTime;
    compNodeRef.current.threshold.setTargetAtTime(threshold, now, 0.02);
    compNodeRef.current.ratio.setTargetAtTime(Math.min(20, Math.max(1, ratio)), now, 0.02);
    compNodeRef.current.attack.setTargetAtTime(attack / 1000, now, 0.02);
    compNodeRef.current.release.setTargetAtTime(release / 1000, now, 0.02);
    compNodeRef.current.knee.setTargetAtTime(kneeDb, now, 0.02);
    makeupNodeRef.current.gain.setTargetAtTime(Math.pow(10, makeup / 20), now, 0.025);

    if (dryGainRef.current && wetGainRef.current) {
      dryGainRef.current.gain.setTargetAtTime(bypass ? 1 : 0, now, 0.02);
      wetGainRef.current.gain.setTargetAtTime(bypass ? 0 : 1, now, 0.02);
    }
  }, [attack, bypass, kneeDb, makeup, ratio, release, threshold]);

  useEffect(() => {
    return () => {
      stopAudio();
      if (audioCtxRef.current) {
        audioCtxRef.current.close().catch(() => {});
      }
    };
  }, [stopAudio]);

  // AI 챗봇 SimulatorBridge 수신 연동 ('compressor-lab')
  useEffect(() => {
    const applyPayload = (detail: SimulatorActionEventDetail) => {
      if (detail.simId !== 'compressor-lab') return;
      const p = detail.params as CompSimPayload;
      if (typeof p.threshold === 'number' && Number.isFinite(p.threshold)) {
        setThreshold(Math.max(-40, Math.min(0, Math.round(p.threshold))));
      }
      if (typeof p.ratio === 'number' && Number.isFinite(p.ratio)) {
        setRatio(Math.max(1, Math.min(20, Math.round(p.ratio * 2) / 2)));
      }
      if (typeof p.attack === 'number' && Number.isFinite(p.attack)) {
        setAttack(Math.max(0.5, Math.min(100, Math.round(p.attack * 2) / 2)));
      }
      if (typeof p.release === 'number' && Number.isFinite(p.release)) {
        setRelease(Math.max(20, Math.min(1000, Math.round(p.release))));
      }
      setBypass(false);
      setActivePreset('ai');
      setAiBanner(detail.label || p.label || 'AI 음향 팀장이 추천한 컴프레서 설정을 적용했다.');
    };

    const pending = consumePendingSimulatorAction('compressor-lab');
    if (pending) applyPayload(pending);

    const onEvent = (e: Event) => {
      const ce = e as CustomEvent<SimulatorActionEventDetail>;
      if (ce.detail) applyPayload(ce.detail);
    };
    window.addEventListener(SIM_EVENT_NAME, onEvent);
    return () => window.removeEventListener(SIM_EVENT_NAME, onEvent);
  }, []);

  // 실시간 엔벨로프 시뮬레이션 & 흐르는 파형 타임라인 렌더링
  useEffect(() => {
    let rafId = 0;
    let lastTs = performance.now();
    let frameCounter = 0;

    const tick = (nowTs: number) => {
      const dt = Math.min(0.05, Math.max(0.005, (nowTs - lastTs) / 1000));
      lastTs = nowTs;

      const p = paramsRef.current;
      const hist = historyRef.current;

      if (!isPausedVisual) {
        hist.simTime += dt;
        const sampled = sampleSimulatedInputDb(hist.simTime);
        const inDb = Math.max(-48, Math.min(0, sampled.db));

        // 목표 정적 Gain Reduction 계산
        const staticOut = computeStaticCompressedDb(inDb, p.threshold, p.ratio, p.kneeDb);
        const targetGr = p.bypass ? 0 : Math.max(0, inDb - staticOut);

        // Attack / Release 시상수 반영
        const tauSec = targetGr > hist.currentGr ? Math.max(0.0005, p.attack / 1000) : Math.max(0.02, p.release / 1000);
        const coeff = 1 - Math.exp(-dt / tauSec);
        hist.currentGr += (targetGr - hist.currentGr) * coeff;

        const outDb = p.bypass ? inDb : Math.min(0, inDb - hist.currentGr + p.makeup);
        hist.peakGr = Math.max(hist.currentGr, hist.peakGr * 0.992);

        // 오디오 재생 중이면 입력 엔벨로프를 실제 Web Audio 신호에 동기화!
        if (p.isPlayingAudio && audioCtxRef.current && phraseGainRef.current) {
          const linearAmp = Math.pow(10, inDb / 20);
          phraseGainRef.current.gain.setTargetAtTime(linearAmp * 0.95, audioCtxRef.current.currentTime, 0.018);
        }

        frameCounter++;
        if (frameCounter % 2 === 0) {
          hist.inArr.push(inDb);
          hist.outArr.push(outDb);
          hist.grArr.push(hist.currentGr);
          if (hist.inArr.length > HISTORY_LEN) hist.inArr.shift();
          if (hist.outArr.length > HISTORY_LEN) hist.outArr.shift();
          if (hist.grArr.length > HISTORY_LEN) hist.grArr.shift();
        }

        if (frameCounter % 4 === 0) {
          setLiveStats({
            inDb: Math.round(inDb * 10) / 10,
            outDb: Math.round(outDb * 10) / 10,
            grDb: Math.round(hist.currentGr * 10) / 10,
            peakGrDb: Math.round(hist.peakGr * 10) / 10,
            section: sampled.sectionLabel,
          });
        }
      }

      // 타임라인 캔버스 그리기
      const canvas = timelineCanvasRef.current;
      if (canvas) {
        const ctx2d = canvas.getContext('2d');
        if (ctx2d) {
          const dpr = window.devicePixelRatio || 1;
          const rect = canvas.getBoundingClientRect();
          const width = Math.max(260, Math.floor(rect.width));
          const height = 215;
          if (canvas.width !== width * dpr || canvas.height !== height * dpr) {
            canvas.width = width * dpr;
            canvas.height = height * dpr;
          }
          ctx2d.setTransform(dpr, 0, 0, dpr, 0, 0);

          ctx2d.fillStyle = '#0f141c';
          ctx2d.fillRect(0, 0, width, height);

          const padL = 34;
          const padR = 10;
          const padT = 14;
          const padB = 18;
          const plotW = width - padL - padR;
          const plotH = height - padT - padB;

          const dbToY = (db: number) => padT + ((0 - Math.max(-48, Math.min(0, db))) / 48) * plotH;

          // dB 배경 격자
          ctx2d.font = '9.5px "JetBrains Mono", monospace';
          [0, -12, -24, -36, -48].forEach((db) => {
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

          // Threshold 기준 점선
          const thY = dbToY(p.threshold);
          ctx2d.strokeStyle = 'rgba(245, 158, 11, 0.7)';
          ctx2d.lineWidth = 1.2;
          ctx2d.setLineDash([4, 3]);
          ctx2d.beginPath();
          ctx2d.moveTo(padL, thY);
          ctx2d.lineTo(padL + plotW, thY);
          ctx2d.stroke();
          ctx2d.setLineDash([]);
          ctx2d.fillStyle = '#fbbf24';
          ctx2d.textAlign = 'left';
          ctx2d.fillText(`Threshold ${p.threshold}dB`, padL + 6, Math.max(padT + 10, thY - 4));

          // 1. 원본 회색 파형 엔벨로프 (Input)
          ctx2d.beginPath();
          ctx2d.moveTo(padL, padT + plotH);
          for (let i = 0; i < hist.inArr.length; i++) {
            const x = padL + (i / (HISTORY_LEN - 1)) * plotW;
            ctx2d.lineTo(x, dbToY(hist.inArr[i]));
          }
          ctx2d.lineTo(padL + plotW, padT + plotH);
          ctx2d.closePath();
          ctx2d.fillStyle = 'rgba(148, 163, 184, 0.22)';
          ctx2d.fill();

          ctx2d.beginPath();
          for (let i = 0; i < hist.inArr.length; i++) {
            const x = padL + (i / (HISTORY_LEN - 1)) * plotW;
            const y = dbToY(hist.inArr[i]);
            if (i === 0) ctx2d.moveTo(x, y);
            else ctx2d.lineTo(x, y);
          }
          ctx2d.strokeStyle = '#94a3b8';
          ctx2d.lineWidth = 1.5;
          ctx2d.stroke();

          // 2. 압축 후 틸색 파형 엔벨로프 (Compressed + Make-up Output)
          if (!p.bypass) {
            ctx2d.beginPath();
            ctx2d.moveTo(padL, padT + plotH);
            for (let i = 0; i < hist.outArr.length; i++) {
              const x = padL + (i / (HISTORY_LEN - 1)) * plotW;
              ctx2d.lineTo(x, dbToY(hist.outArr[i]));
            }
            ctx2d.lineTo(padL + plotW, padT + plotH);
            ctx2d.closePath();
            ctx2d.fillStyle = 'rgba(45, 212, 191, 0.22)';
            ctx2d.fill();

            ctx2d.beginPath();
            for (let i = 0; i < hist.outArr.length; i++) {
              const x = padL + (i / (HISTORY_LEN - 1)) * plotW;
              const y = dbToY(hist.outArr[i]);
              if (i === 0) ctx2d.moveTo(x, y);
              else ctx2d.lineTo(x, y);
            }
            ctx2d.strokeStyle = '#2dd4bf';
            ctx2d.lineWidth = 2.2;
            ctx2d.stroke();
          }

          // 3. 상단에서 아래로 내려오는 빨간 Gain Reduction(GR) 트레이스
          ctx2d.beginPath();
          ctx2d.moveTo(padL, padT);
          for (let i = 0; i < hist.grArr.length; i++) {
            const x = padL + (i / (HISTORY_LEN - 1)) * plotW;
            const grHeight = (Math.min(24, hist.grArr[i]) / 48) * plotH * 1.4;
            ctx2d.lineTo(x, padT + grHeight);
          }
          ctx2d.lineTo(padL + plotW, padT);
          ctx2d.closePath();
          ctx2d.fillStyle = 'rgba(239, 68, 68, 0.28)';
          ctx2d.fill();

          ctx2d.beginPath();
          for (let i = 0; i < hist.grArr.length; i++) {
            const x = padL + (i / (HISTORY_LEN - 1)) * plotW;
            const grHeight = (Math.min(24, hist.grArr[i]) / 48) * plotH * 1.4;
            if (i === 0) ctx2d.moveTo(x, padT + grHeight);
            else ctx2d.lineTo(x, padT + grHeight);
          }
          ctx2d.strokeStyle = '#ef4444';
          ctx2d.lineWidth = 1.8;
          ctx2d.stroke();
        }
      }

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [isPausedVisual]);

  const applyPreset = (preset: CompPreset) => {
    setThreshold(preset.threshold);
    setRatio(preset.ratio);
    setAttack(preset.attack);
    setRelease(preset.release);
    setMakeup(preset.makeup);
    setKneeDb(preset.kneeDb);
    setBypass(false);
    setActivePreset(preset.id);
    setAiBanner(null);
  };

  // SVG 입출력 전달 곡선 계산 (-48dB ~ 0dB)
  const mapTransferX = (db: number) => 36 + ((Math.max(-48, Math.min(0, db)) + 48) / 48) * 180;
  const mapTransferY = (db: number) => 196 - ((Math.max(-48, Math.min(0, db)) + 48) / 48) * 180;

  const transferPathPoints: string[] = [];
  for (let i = 0; i <= 48; i++) {
    const inVal = -48 + i;
    const rawOut = bypass ? inVal : computeStaticCompressedDb(inVal, threshold, ratio, kneeDb) + makeup;
    const clampedOut = Math.max(-48, Math.min(0, rawOut));
    transferPathPoints.push(`${i === 0 ? 'M' : 'L'} ${mapTransferX(inVal).toFixed(1)} ${mapTransferY(clampedOut).toFixed(1)}`);
  }

  const dotX = mapTransferX(liveStats.inDb);
  const dotY = mapTransferY(liveStats.outDb);
  const grMeterPct = Math.min(100, (liveStats.grDb / 18) * 100);
  const currentPresetNote = PRESETS.find((p) => p.id === activePreset)?.note;

  return (
    <div
      id="sim-compressor-lab"
      data-simulator-id="compressor-lab"
      className="my-8 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5 sm:p-6 shadow-xs"
    >
      {/* 헤더 */}
      <div className="mb-4 flex flex-wrap items-start justify-between gap-3 border-b border-[var(--border)] pb-4">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-mono-num rounded-md bg-[var(--accent-soft)] px-2 py-0.5 text-[11px] font-bold text-[var(--accent)]">
              COMP LAB · DYNAMICS
            </span>
            <h3 className="m-0 text-lg font-bold text-[var(--ink)]">컴프레서 다이내믹스 시각화 랩</h3>
          </div>
          <p className="m-0 mt-1 text-xs text-[var(--ink-muted)]">
            입출력 곡선과 Gain Reduction(GR) 미터를 보면서 조용한 말소리와 큰 외침 사이의 음량 차이가 압축으로 줄어드는 과정을 확인한다. 입력은 말소리의 크기 변화를 흉내 낸 합성음이다.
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
            {bypass ? 'BYPASS (압축 해제)' : 'COMP ON (압축 동작)'}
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
            title={isPausedVisual ? '파형 흐름 재생' : '파형 흐름 일시정지'}
            aria-label={isPausedVisual ? '파형 흐름 재생' : '파형 흐름 일시정지'}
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
            title="기본값 초기화"
            aria-label="기본값 초기화"
          >
            <RotateCcw className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* AI 연동 배너 */}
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

      {/* 프리셋 & Knee 선택 바 */}
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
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

        <div className="inline-flex items-center rounded-lg border border-[var(--border)] bg-[var(--bg)] p-0.5 text-xs">
          <button
            type="button"
            onClick={() => {
              setKneeDb(8);
              setActivePreset('custom');
            }}
            className={`rounded-md px-2.5 py-1 text-[11px] font-semibold transition ${
              kneeDb > 0 ? 'bg-[var(--accent)] text-white' : 'text-[var(--ink-muted)] hover:text-[var(--ink)]'
            }`}
          >
            Soft Knee (보컬·설교)
          </button>
          <button
            type="button"
            onClick={() => {
              setKneeDb(0);
              setActivePreset('custom');
            }}
            className={`rounded-md px-2.5 py-1 text-[11px] font-semibold transition ${
              kneeDb === 0 ? 'bg-[var(--accent)] text-white' : 'text-[var(--ink-muted)] hover:text-[var(--ink)]'
            }`}
          >
            Hard Knee (드럼·리미터)
          </button>
        </div>
      </div>

      {/* 시각화 2개 + 빨간 GR 미터 바 */}
      <div className="mb-5 grid gap-4 lg:grid-cols-12">
        {/* 1. 입출력 전달 곡선 (Transfer Curve + Knee + 현재 레벨 점) */}
        <div className="lg:col-span-4 rounded-xl border border-slate-700/80 bg-[#0f141c] p-3 text-slate-200">
          <div className="mb-1.5 flex items-center justify-between text-[11px]">
            <span className="font-mono-num font-semibold text-slate-300">TRANSFER CURVE (입출력 곡선)</span>
            <span className="font-mono-num text-[10px] text-teal-400">
              {kneeDb > 0 ? `Soft Knee (${kneeDb}dB)` : 'Hard Knee'}
            </span>
          </div>

          <svg viewBox="0 0 232 222" className="w-full h-auto" role="img" aria-label="컴프레서 입출력 전달 곡선">
            {/* 격자 */}
            {[-48, -36, -24, -12, 0].map((db) => {
              const x = mapTransferX(db);
              const y = mapTransferY(db);
              return (
                <g key={db}>
                  <line x1={x} y1="16" x2={x} y2="196" stroke="rgba(148,163,184,0.14)" />
                  <line x1="36" y1={y} x2="216" y2={y} stroke="rgba(148,163,184,0.14)" />
                  <text x={x} y="210" textAnchor="middle" fontSize="8.5" fill="#94a3b8">
                    {db}
                  </text>
                  <text x="30" y={y + 3} textAnchor="end" fontSize="8.5" fill="#94a3b8">
                    {db}
                  </text>
                </g>
              );
            })}

            {/* 1:1 기준 대각선 */}
            <line
              x1={mapTransferX(-48)}
              y1={mapTransferY(-48)}
              x2={mapTransferX(0)}
              y2={mapTransferY(0)}
              stroke="rgba(148,163,184,0.35)"
              strokeDasharray="4 4"
            />

            {/* Threshold 수직선 */}
            <line
              x1={mapTransferX(threshold)}
              y1="16"
              x2={mapTransferX(threshold)}
              y2="196"
              stroke="#fbbf24"
              strokeOpacity="0.65"
              strokeDasharray="3 3"
            />

            {/* 전달 곡선 */}
            <path d={transferPathPoints.join(' ')} fill="none" stroke={bypass ? '#94a3b8' : '#2dd4bf'} strokeWidth="2.6" />

            {/* 현재 입출력 동작 점 */}
            <circle cx={dotX} cy={dotY} r="7.5" fill="rgba(45,212,191,0.25)" />
            <circle cx={dotX} cy={dotY} r="4.2" fill="#fbbf24" stroke="#0f141c" strokeWidth="1.5" />

            <text x="126" y="220" textAnchor="middle" fontSize="8.5" fill="#64748b">
              Input (dBFS) →
            </text>
          </svg>

          <div className="font-mono-num mt-1 flex justify-between text-[10px] text-slate-400">
            <span>IN: {liveStats.inDb.toFixed(1)}dB</span>
            <span className="text-teal-300">OUT: {liveStats.outDb.toFixed(1)}dB</span>
          </div>
        </div>

        {/* 2. 실시간 흐르는 파형 타임라인 + 우측 X32 빨간 GR 미터 바 */}
        <div className="lg:col-span-8 flex flex-col justify-between rounded-xl border border-slate-700/80 bg-[#0f141c] p-3 text-slate-200">
          <div className="mb-2 flex flex-wrap items-center justify-between gap-2 text-[11px]">
            <span className="font-mono-num flex items-center gap-1.5 font-semibold text-slate-300">
              <Activity className="h-3.5 w-3.5 text-teal-400" />
              WAVEFORM &amp; GAIN REDUCTION TIMELINE
            </span>
            <div className="flex flex-wrap items-center gap-3 text-[10px]">
              <span className="inline-flex items-center gap-1 text-slate-400">
                <span className="h-2 w-2 rounded-full bg-slate-400" /> 원본(Input)
              </span>
              <span className="inline-flex items-center gap-1 text-teal-300">
                <span className="h-2 w-2 rounded-full bg-teal-400" /> 압축 후(Output)
              </span>
              <span className="inline-flex items-center gap-1 text-rose-400">
                <span className="h-2 w-2 rounded-full bg-rose-500" /> GR(눌림량)
              </span>
            </div>
          </div>

          <div className="flex gap-3">
            <div className="min-w-0 flex-1 overflow-hidden rounded-lg border border-slate-800">
              <canvas ref={timelineCanvasRef} className="block h-[215px] w-full" />
            </div>

            {/* X32 스타일 세로 빨간 Gain Reduction (GR) 미터 바 */}
            <div className="flex w-16 shrink-0 flex-col items-center justify-between rounded-lg border border-slate-800 bg-slate-950/90 p-2">
              <span className="font-mono-num text-[10px] font-bold text-rose-400">GR</span>
              <div className="relative my-1.5 flex h-36 w-5 flex-col justify-start overflow-hidden rounded bg-slate-900 ring-1 ring-slate-800">
                {/* 위에서 아래로 내려오는 빨간 GR 막대 (X32 표준 방식) */}
                <div
                  className="w-full bg-gradient-to-b from-amber-400 via-rose-500 to-red-600 transition-all duration-75"
                  style={{ height: `${grMeterPct}%` }}
                />
                {/* 3dB, 6dB 권장 눈금 표시선 */}
                <div
                  className="pointer-events-none absolute right-0 left-0 border-t border-dashed border-emerald-400/60"
                  style={{ top: `${(6 / 18) * 100}%` }}
                  title="-6dB 권장 상한"
                />
              </div>
              <div className="text-center">
                <span className="font-mono-num block text-xs font-bold text-rose-400">
                  -{liveStats.grDb.toFixed(1)}
                </span>
                <span className="font-mono-num block text-[9px] text-slate-500">
                  PK -{liveStats.peakGrDb.toFixed(1)}
                </span>
              </div>
            </div>
          </div>

          <div className="mt-2 flex flex-wrap items-center justify-between gap-2 rounded-lg bg-slate-900/90 px-3 py-1.5 text-[11px]">
            <span className="text-slate-300">현재 구간: {liveStats.section}</span>
            <span
              className={`font-mono-num font-bold ${
                liveStats.grDb > 9
                  ? 'text-rose-400'
                  : liveStats.grDb >= 2.5
                    ? 'text-emerald-400'
                    : 'text-slate-400'
              }`}
            >
              {liveStats.grDb > 9
                ? '과압축 주의 (하울링·답답함 위험)'
                : liveStats.grDb >= 2.5
                  ? '권장 GR 구간 (3~6dB)'
                  : '대기 / 미세 동작'}
            </span>
          </div>
        </div>
      </div>

      {/* 5개 핵심 파라미터 슬라이더 */}
      <div className="mb-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
        {/* Threshold */}
        <div className="rounded-xl border border-[var(--border)] bg-[var(--bg)]/60 p-3">
          <div className="mb-1 flex items-center justify-between text-xs">
            <span className="font-semibold text-[var(--ink)]">Threshold</span>
            <span className="font-mono-num font-bold text-[var(--amber)]">{threshold} dB</span>
          </div>
          <input
            type="range"
            min={-40}
            max={0}
            step={1}
            value={threshold}
            onChange={(e) => {
              setThreshold(Number(e.target.value));
              setActivePreset('custom');
            }}
            className="studio-slider w-full"
            aria-label="Threshold"
          />
          <span className="mt-1 block text-[10px] text-[var(--ink-muted)]">입력이 이 레벨을 넘으면 압축이 시작된다</span>
        </div>

        {/* Ratio */}
        <div className="rounded-xl border border-[var(--border)] bg-[var(--bg)]/60 p-3">
          <div className="mb-1 flex items-center justify-between text-xs">
            <span className="font-semibold text-[var(--ink)]">Ratio</span>
            <span className="font-mono-num font-bold text-[var(--accent)]">{ratio}:1</span>
          </div>
          <input
            type="range"
            min={1}
            max={20}
            step={0.5}
            value={ratio}
            onChange={(e) => {
              setRatio(Number(e.target.value));
              setActivePreset('custom');
            }}
            className="studio-slider w-full"
            aria-label="Ratio"
          />
          <span className="mt-1 block text-[10px] text-[var(--ink-muted)]">
            {ratio >= 10 ? '리미터 영역 (강한 제한)' : ratio >= 2.5 ? '보컬·설교 권장 비율' : '약한 압축'}
          </span>
        </div>

        {/* Attack */}
        <div className="rounded-xl border border-[var(--border)] bg-[var(--bg)]/60 p-3">
          <div className="mb-1 flex items-center justify-between text-xs">
            <span className="font-semibold text-[var(--ink)]">Attack</span>
            <span className="font-mono-num font-bold text-[var(--ink)]">{attack} ms</span>
          </div>
          <input
            type="range"
            min={0.5}
            max={100}
            step={0.5}
            value={attack}
            onChange={(e) => {
              setAttack(Number(e.target.value));
              setActivePreset('custom');
            }}
            className="studio-slider w-full"
            aria-label="Attack"
          />
          <span className="mt-1 block text-[10px] text-[var(--ink-muted)]">
            {attack < 5 ? '초고속 (피크 즉시 억제)' : attack <= 25 ? '자음 어택 보존 (권장)' : '느림 (펀치감 강조)'}
          </span>
        </div>

        {/* Release */}
        <div className="rounded-xl border border-[var(--border)] bg-[var(--bg)]/60 p-3">
          <div className="mb-1 flex items-center justify-between text-xs">
            <span className="font-semibold text-[var(--ink)]">Release</span>
            <span className="font-mono-num font-bold text-[var(--ink)]">{release} ms</span>
          </div>
          <input
            type="range"
            min={20}
            max={1000}
            step={10}
            value={release}
            onChange={(e) => {
              setRelease(Number(e.target.value));
              setActivePreset('custom');
            }}
            className="studio-slider w-full"
            aria-label="Release"
          />
          <span className="mt-1 block text-[10px] text-[var(--ink-muted)]">
            {release < 60 ? '빠른 복귀 (펌핑 주의)' : release <= 200 ? '자연스러운 호흡 복귀' : '느린 복귀 (다음 말머리 주의)'}
          </span>
        </div>

        {/* Make-up Gain */}
        <div className="rounded-xl border border-[var(--border)] bg-[var(--bg)]/60 p-3">
          <div className="mb-1 flex items-center justify-between text-xs">
            <span className="font-semibold text-[var(--ink)]">Make-up Gain</span>
            <span className="font-mono-num font-bold text-emerald-600 dark:text-emerald-400">
              +{makeup.toFixed(1)} dB
            </span>
          </div>
          <input
            type="range"
            min={0}
            max={18}
            step={0.5}
            value={makeup}
            onChange={(e) => {
              setMakeup(Number(e.target.value));
              setActivePreset('custom');
            }}
            className="studio-slider w-full"
            aria-label="Make-up Gain"
          />
          <span className="mt-1 block text-[10px] text-[var(--ink-muted)]">
            {makeup > 6 ? '과다 증폭 (하울링 주의)' : '눌린 음량만큼 보충'}
          </span>
        </div>
      </div>

      {/* 하단 해설 */}
      <div className="rounded-xl bg-[var(--surface-subtle)] px-4 py-3 text-xs leading-relaxed text-[var(--ink)]">
        <strong className="text-[var(--accent)]">세팅 해설:</strong>{' '}
        {currentPresetNote ??
          '직접 조정한 설정이다. 외침 구간에서 빨간 GR 막대가 얼마나 내려가는지 보고, 짧은 호흡 구간에서 0dB로 돌아오는 빠르기가 Release 값에 따라 어떻게 달라지는지 확인한다.'}
      </div>
    </div>
  );
}
