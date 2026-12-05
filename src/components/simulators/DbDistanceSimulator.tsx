import { useCallback, useEffect, useRef, useState } from 'react';
import { Play, Sparkles, VolumeX } from 'lucide-react';
import {
  consumePendingSimulatorAction,
  SIM_EVENT_NAME,
  type DbDistanceSimPayload,
  type SimulatorActionEventDetail,
} from './SimulatorBridge';

const MAX_SAFE_MASTER = 0.2; // 0.25 이하 안전 제한
const DELTA_OPTIONS = [-6, -3, 0, 3, 6, 10] as const;

type SourceType = 'pink' | 'chord';

function getDeltaExplanation(delta: number) {
  switch (delta) {
    case -6:
      return {
        power: '0.25배 (1/4)',
        pressure: '0.5배 (절반)',
        perceived: '확연히 작아짐 (거리 2배 멀어짐과 동일)',
        tip: '페이더를 6dB 내리면 음압은 절반, 전력은 1/4이 된다. 점음원의 직접음이라면 스피커에서 두 배 멀어졌을 때와 같은 변화다.',
      };
    case -3:
      return {
        power: '0.5배 (절반)',
        pressure: '0.71배',
        perceived: '약간 작아짐',
        tip: '전력이 절반이 되는 변화로, 귀에는 조금 작아진 정도로 들린다. 반주를 보컬 아래로 약간 물릴 때처럼 작은 조정에 쓰는 폭이다.',
      };
    case 0:
      return {
        power: '1.0배 (기준)',
        pressure: '1.0배 (기준)',
        perceived: '기준 음량 (0 dB)',
        tip: '비교의 기준이 되는 음량이다. 위 버튼으로 +3, +6, +10dB를 번갈아 골라 들리는 크기의 차이를 비교한다.',
      };
    case 3:
      return {
        power: '2.0배 (전력 2배)',
        pressure: '1.41배',
        perceived: '조금 커짐',
        tip: '귀에는 조금 커진 정도로 들리지만 앰프 전력은 2배가 필요하다.',
      };
    case 6:
      return {
        power: '4.0배 (전력 4배)',
        pressure: '2.0배 (음압 2배)',
        perceived: '분명하게 커짐 (거리 절반 접근과 동일)',
        tip: '전압과 음압이 2배가 되는 변화다. 신호가 커진 만큼 클리핑까지 남은 헤드룸은 6dB 줄어든다.',
      };
    case 10:
    default:
      return {
        power: '10.0배 (전력 10배)',
        pressure: '3.16배',
        perceived: '사람 귀에 약 2배 크게 들림',
        tip: '귀에 대략 2배 크게 들리려면 앰프 전력이 10배가 되어야 한다. 음량을 조금만 더 키우려 해도 필요한 전력은 빠르게 늘어난다.',
      };
  }
}

function getSplDescription(spl: number): { label: string; colorClass: string; note: string } {
  if (spl < 55) return { label: '조용한 기도실', colorClass: 'text-sky-600 dark:text-sky-400', note: '조용한 실내 정도의 음압이다. 설교를 전달하기에는 대개 작다.' };
  if (spl < 70) return { label: '일반 대화 수준', colorClass: 'text-emerald-600 dark:text-emerald-400', note: '1m 거리에서 나누는 보통 대화가 대략 60dB 안팎이다. 조용한 작은 예배실이라면 들리지만 배경 소음이 있으면 설교에는 부족하기 쉽다.' };
  if (spl < 80) return { label: '설교 최적 구간', colorClass: 'text-[var(--accent)]', note: '설교 음량으로 흔히 권하는 대략 72~78dB를 포함하는 구간이다. 알맞은 값은 예배당의 배경 소음과 잔향에 따라 달라진다.' };
  if (spl < 89) return { label: '찬양 활기 구간', colorClass: 'text-[var(--amber)]', note: '찬양 때 흔히 쓰는 대략 82~88dB를 포함하는 구간이다. 이 음량이 오래 이어지면 귀가 피로해지므로 예배 전체의 음량 흐름을 함께 본다.' };
  if (spl < 96) return { label: '청력 피로 주의', colorClass: 'text-[var(--danger)]', note: '오래 들으면 귀에 부담이 되는 음량이다. 직업 소음 노출 권고(NIOSH)는 85dBA에서 하루 8시간을 기준으로 삼고 3dB 오를 때마다 허용 시간을 절반으로 줄이므로, 91dBA라면 2시간이다.' };
  return { label: '과음압 위험 (96dB+)', colorClass: 'text-[var(--danger)] font-bold', note: '앞줄에서 불편을 느낄 만큼 큰 음압이다. 뒷줄까지 소리를 보내려고 앞쪽이 이만큼 커진다면 스피커의 높이와 각도를 조정하거나 딜레이 스피커를 더하는 방법을 검토한다.' };
}

export default function DbDistanceSimulator() {
  const [tab, setTab] = useState<'compare' | 'distance'>('compare');
  const [deltaDb, setDeltaDb] = useState<number>(0);
  const [sourceType, setSourceType] = useState<SourceType>('pink');
  const [isPlaying, setIsPlaying] = useState(false);

  // 거리 감쇠 파라미터
  const [sourceSpl, setSourceSpl] = useState<number>(100); // 1m 기준 dBSPL
  const [distanceM, setDistanceM] = useState<number>(8); // 청중 거리 (1~32m)
  const [aiBanner, setAiBanner] = useState<string | null>(null);

  const audioCtxRef = useRef<AudioContext | null>(null);
  const masterGainRef = useRef<GainNode | null>(null);
  const activeNodesRef = useRef<AudioNode[]>([]);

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
      }, 65);
    }
    setIsPlaying(false);
  }, []);

  // deltaDb(+10dB가 MAX_SAFE_MASTER 이하가 되도록 기준음(0dB)을 -10dB 여유에 배치)
  const calcTargetGain = useCallback((dDb: number, src: SourceType) => {
    const baseGain = src === 'pink' ? 0.055 : 0.045;
    const gain = baseGain * Math.pow(10, dDb / 20);
    return Math.min(MAX_SAFE_MASTER, Math.max(0.002, gain));
  }, []);

  const startAudio = useCallback(
    async (srcOverride?: SourceType) => {
      const src = srcOverride ?? sourceType;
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

      // 기존 노드 정리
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

      const limiter = ctx.createDynamicsCompressor();
      limiter.threshold.value = -10;
      limiter.ratio.value = 12;
      limiter.attack.value = 0.003;
      limiter.release.value = 0.08;

      const master = ctx.createGain();
      const now = ctx.currentTime;
      master.gain.setValueAtTime(0.0001, now);
      master.gain.linearRampToValueAtTime(calcTargetGain(deltaDb, src), now + 0.05);
      master.connect(limiter);
      limiter.connect(ctx.destination);
      masterGainRef.current = master;

      const created: AudioNode[] = [];

      if (src === 'pink') {
        // 3초 핑크노이즈 버퍼 생성 (Paul Kellet 필터)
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
          data[i] = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + white * 0.5362) * 0.09;
          b6 = white * 0.115926;
        }
        const noise = ctx.createBufferSource();
        noise.buffer = buffer;
        noise.loop = true;

        // 귀가 편하도록 부드러운 밴드 제한
        const lp = ctx.createBiquadFilter();
        lp.type = 'lowpass';
        lp.frequency.value = 4200;

        noise.connect(lp);
        lp.connect(master);
        noise.start(now);
        created.push(noise, lp);
      } else {
        // 따뜻한 C major 패드 화음 (C4, E4, G4)
        const freqs = [261.63, 329.63, 392.0];
        freqs.forEach((f) => {
          const osc = ctx.createOscillator();
          const g = ctx.createGain();
          osc.type = 'triangle';
          osc.frequency.setValueAtTime(f, now);
          g.gain.setValueAtTime(0.35, now);
          osc.connect(g);
          g.connect(master);
          osc.start(now);
          created.push(osc, g);
        });
      }

      activeNodesRef.current = created;
      setIsPlaying(true);
    },
    [calcTargetGain, deltaDb, sourceType],
  );

  useEffect(() => {
    if (!isPlaying || !audioCtxRef.current || !masterGainRef.current) return;
    const ctx = audioCtxRef.current;
    masterGainRef.current.gain.setTargetAtTime(calcTargetGain(deltaDb, sourceType), ctx.currentTime, 0.03);
  }, [calcTargetGain, deltaDb, isPlaying, sourceType]);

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
      if (detail.simId !== 'db-distance') return;
      const p = detail.params as DbDistanceSimPayload;
      if (p.tab === 'compare' || p.tab === 'distance') setTab(p.tab);
      if (typeof p.deltaDb === 'number') setDeltaDb(p.deltaDb);
      if (typeof p.sourceSpl === 'number') setSourceSpl(Math.max(80, Math.min(115, Math.round(p.sourceSpl))));
      if (typeof p.distanceM === 'number') setDistanceM(Math.max(1, Math.min(32, Math.round(p.distanceM))));
      setAiBanner(detail.label || p.label || 'AI 팀장이 추천한 설정을 적용했다.');
    };

    const pending = consumePendingSimulatorAction('db-distance');
    if (pending) applyPayload(pending);

    const onEvent = (e: Event) => {
      const ce = e as CustomEvent<SimulatorActionEventDetail>;
      if (ce.detail) applyPayload(ce.detail);
    };
    window.addEventListener(SIM_EVENT_NAME, onEvent);
    return () => window.removeEventListener(SIM_EVENT_NAME, onEvent);
  }, []);

  // 역제곱 법칙 계산: SPL(d) = SPL(1m) - 20 * log10(d)
  const calcSplAt = (d: number) => Math.round((sourceSpl - 20 * Math.log10(Math.max(1, d))) * 10) / 10;
  const frontSpl = calcSplAt(3);
  const midSpl = calcSplAt(12);
  const backSpl = calcSplAt(24);
  const currentSpl = calcSplAt(distanceM);
  const splDiff = Math.round((frontSpl - backSpl) * 10) / 10;
  const currentInfo = getSplDescription(currentSpl);
  const deltaInfo = getDeltaExplanation(deltaDb);

  // 예배당 단면 SVG에서 청중 위치 X좌표 (1m -> 95, 32m -> 545)
  const listenerX = 95 + ((distanceM - 1) / 31) * 450;

  return (
    <div
      id="sim-db-distance"
      data-simulator-id="db-distance"
      className="my-8 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5 sm:p-6 shadow-xs"
    >
      {/* 헤더 */}
      <div className="mb-4 flex flex-wrap items-start justify-between gap-3 border-b border-[var(--border)] pb-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="font-mono-num rounded-md bg-[var(--accent-soft)] px-2 py-0.5 text-[11px] font-bold text-[var(--accent)]">
              SIM 02
            </span>
            <h3 className="m-0 text-lg font-bold text-[var(--ink)]">dB 체감 &amp; 예배당 거리 감쇠 모델러</h3>
          </div>
          <p className="m-0 mt-1 text-xs text-[var(--ink-muted)]">
            +3, +6, +10dB의 크기 차이를 들어 보고, 스피커에서 멀어질 때 음압이 줄어드는 정도(역제곱 법칙)를 확인한다. 거리 감쇠는 잔향을 뺀 직접음만 계산한다.
          </p>
        </div>

        {/* 탭 스위치 */}
        <div className="inline-flex rounded-xl border border-[var(--border)] bg-[var(--bg)] p-1">
          <button
            type="button"
            onClick={() => setTab('compare')}
            className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
              tab === 'compare'
                ? 'bg-[var(--accent)] text-white'
                : 'text-[var(--ink-muted)] hover:text-[var(--ink)]'
            }`}
          >
            1. dB 체감 비교
          </button>
          <button
            type="button"
            onClick={() => {
              stopAudio();
              setTab('distance');
            }}
            className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
              tab === 'distance'
                ? 'bg-[var(--accent)] text-white'
                : 'text-[var(--ink-muted)] hover:text-[var(--ink)]'
            }`}
          >
            2. 예배당 거리 감쇠
          </button>
        </div>
      </div>

      {aiBanner && (
        <div className="mb-4 flex items-center justify-between gap-2 rounded-xl border border-[var(--accent)]/40 bg-[var(--accent-soft)] px-3.5 py-2.5 text-xs text-[var(--ink)]">
          <span className="flex items-center gap-2 font-medium">
            <Sparkles className="h-4 w-4 shrink-0 text-[var(--accent)]" />
            {aiBanner}
          </span>
          <button type="button" onClick={() => setAiBanner(null)} className="text-[var(--ink-muted)]">
            닫기
          </button>
        </div>
      )}

      {tab === 'compare' ? (
        <div>
          {/* 재생 컨트롤 & 음원 선택 */}
          <div className="mb-5 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[var(--border)] bg-[var(--bg)]/60 p-3.5">
            <div className="flex items-center gap-2">
              <span className="text-xs font-semibold text-[var(--ink-muted)]">테스트 음원:</span>
              <button
                type="button"
                onClick={() => {
                  setSourceType('pink');
                  if (isPlaying) startAudio('pink');
                }}
                className={`rounded-lg px-2.5 py-1 text-xs font-medium ${
                  sourceType === 'pink'
                    ? 'bg-[var(--accent-soft)] text-[var(--accent)] font-semibold'
                    : 'text-[var(--ink-muted)] hover:bg-[var(--surface-subtle)]'
                }`}
              >
                핑크 노이즈 (예배당 음향 측정용)
              </button>
              <button
                type="button"
                onClick={() => {
                  setSourceType('chord');
                  if (isPlaying) startAudio('chord');
                }}
                className={`rounded-lg px-2.5 py-1 text-xs font-medium ${
                  sourceType === 'chord'
                    ? 'bg-[var(--accent-soft)] text-[var(--accent)] font-semibold'
                    : 'text-[var(--ink-muted)] hover:bg-[var(--surface-subtle)]'
                }`}
              >
                부드러운 화음 (C Major)
              </button>
            </div>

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
                  비교음 재생
                </>
              )}
            </button>
          </div>

          {/* dB 버튼 그리드 */}
          <div className="mb-5 grid grid-cols-3 gap-2 sm:grid-cols-6">
            {DELTA_OPTIONS.map((opt) => {
              const active = deltaDb === opt;
              return (
                <button
                  key={opt}
                  type="button"
                  onClick={() => setDeltaDb(opt)}
                  className={`font-mono-num rounded-xl border py-3 text-center transition ${
                    active
                      ? 'border-[var(--accent)] bg-[var(--accent)] text-white shadow-sm'
                      : 'border-[var(--border)] bg-[var(--bg)] text-[var(--ink)] hover:border-[var(--accent)]/60'
                  }`}
                >
                  <span className="block text-base font-bold">
                    {opt > 0 ? `+${opt}` : opt} dB
                  </span>
                  <span className={`block text-[10px] mt-0.5 ${active ? 'text-white/85' : 'text-[var(--ink-muted)]'}`}>
                    {opt === 0 ? '기준' : opt === 3 ? '전력 2배' : opt === 6 ? '음압 2배' : opt === 10 ? '체감 2배' : opt === -3 ? '전력 ½' : '음압 ½'}
                  </span>
                </button>
              );
            })}
          </div>

          {/* 비교 수치 카드 3개 */}
          <div className="mb-4 grid gap-3 sm:grid-cols-3">
            <div className="rounded-xl border border-[var(--border)] bg-[var(--bg)]/60 p-3.5">
              <span className="block text-[11px] font-medium text-[var(--ink-muted)]">앰프 전력 (Power)</span>
              <span className="font-mono-num mt-1 block text-base font-bold text-[var(--ink)]">{deltaInfo.power}</span>
            </div>
            <div className="rounded-xl border border-[var(--border)] bg-[var(--bg)]/60 p-3.5">
              <span className="block text-[11px] font-medium text-[var(--ink-muted)]">음압 / 전압 (SPL / Voltage)</span>
              <span className="font-mono-num mt-1 block text-base font-bold text-[var(--accent)]">{deltaInfo.pressure}</span>
            </div>
            <div className="rounded-xl border border-[var(--border)] bg-[var(--bg)]/60 p-3.5">
              <span className="block text-[11px] font-medium text-[var(--ink-muted)]">사람 귀 체감 음량</span>
              <span className="mt-1 block text-sm font-bold text-[var(--amber)]">{deltaInfo.perceived}</span>
            </div>
          </div>

          <div className="rounded-xl bg-[var(--surface-subtle)] px-4 py-3 text-xs leading-relaxed text-[var(--ink)]">
            <strong className="text-[var(--accent)]">현장 적용:</strong> {deltaInfo.tip}
          </div>
        </div>
      ) : (
        <div>
          {/* 예배당 단면 SVG */}
          <div className="mb-5 overflow-hidden rounded-xl border border-[var(--border)] bg-[var(--bg)] p-3">
            <svg viewBox="0 0 600 185" className="w-full h-auto" role="img" aria-label="예배당 거리에 따른 음압 감소 단면도">
              {/* 천장 & 바닥 */}
              <line x1="25" y1="22" x2="575" y2="22" stroke="currentColor" strokeOpacity="0.2" strokeWidth="2" />
              <line x1="25" y1="152" x2="575" y2="152" stroke="currentColor" strokeOpacity="0.35" strokeWidth="2" />

              {/* 강대상 무대 */}
              <rect x="25" y="130" width="75" height="22" rx="3" fill="currentColor" fillOpacity="0.1" stroke="currentColor" strokeOpacity="0.25" />
              <text x="62" y="145" textAnchor="middle" fontSize="10" fill="currentColor" fillOpacity="0.7">강대상</text>

              {/* 메인 스피커 */}
              <rect x="78" y="42" width="18" height="34" rx="3" fill="var(--accent)" />
              <polygon points="96,46 106,42 106,76 96,72" fill="var(--accent)" fillOpacity="0.65" />

              {/* 음파 확산 원호 */}
              {[90, 180, 290, 410].map((r, idx) => (
                <path
                  key={idx}
                  d={`M ${95 + r * 0.85} ${58 - r * 0.16} Q ${100 + r * 0.92} ${68 + r * 0.1} ${95 + r * 0.78} ${142}`}
                  fill="none"
                  stroke="var(--accent)"
                  strokeOpacity={0.38 - idx * 0.08}
                  strokeWidth="1.5"
                  strokeDasharray="4 4"
                />
              ))}

              {/* 앞/중간/뒷줄 기준 마커 */}
              {[
                { label: '앞줄 3m', x: 95 + (2 / 31) * 450, spl: frontSpl },
                { label: '중간 12m', x: 95 + (11 / 31) * 450, spl: midSpl },
                { label: '뒷줄 24m', x: 95 + (23 / 31) * 450, spl: backSpl },
              ].map((m, i) => (
                <g key={i}>
                  <line x1={m.x} y1="146" x2={m.x} y2="158" stroke="currentColor" strokeOpacity="0.4" strokeWidth="1.5" />
                  <text x={m.x} y="170" textAnchor="middle" fontSize="10" fill="currentColor" fillOpacity="0.65">
                    {m.label}
                  </text>
                  <text x={m.x} y="182" textAnchor="middle" fontSize="10" fontWeight="700" fill="var(--accent)">
                    {m.spl}dB
                  </text>
                </g>
              ))}

              {/* 현재 선택된 성도 위치 */}
              <g transform={`translate(${listenerX}, 116)`}>
                <line x1="0" y1="-44" x2="0" y2="34" stroke="var(--amber)" strokeWidth="1.5" strokeDasharray="3 2" />
                <circle cx="0" cy="0" r="8" fill="var(--amber)" />
                <rect x="-7" y="10" width="14" height="22" rx="5" fill="var(--amber)" fillOpacity="0.85" />
                <rect x="-38" y="-68" width="76" height="24" rx="6" fill="var(--amber)" />
                <text x="0" y="-52" textAnchor="middle" fontSize="11" fontWeight="700" fill="#ffffff">
                  {currentSpl} dBSPL
                </text>
              </g>

              <text x="90" y="34" textAnchor="middle" fontSize="10" fontWeight="700" fill="var(--accent)">
                1m: {sourceSpl}dB
              </text>
            </svg>
          </div>

          {/* 슬라이더 2개 */}
          <div className="mb-5 grid gap-4 md:grid-cols-2">
            <div className="rounded-xl border border-[var(--border)] bg-[var(--bg)]/60 p-3.5">
              <div className="mb-1.5 flex items-center justify-between">
                <label htmlFor="spl-slider" className="text-xs font-semibold text-[var(--ink)]">
                  스피커 출력 (1m 기준 음압)
                </label>
                <span className="font-mono-num text-sm font-bold text-[var(--accent)]">{sourceSpl} dBSPL</span>
              </div>
              <input
                id="spl-slider"
                type="range"
                min={80}
                max={115}
                value={sourceSpl}
                onChange={(e) => setSourceSpl(Number(e.target.value))}
                className="studio-slider w-full"
              />
              <div className="font-mono-num mt-1 flex justify-between text-[10px] text-[var(--ink-muted)]">
                <span>80 dB (소형)</span>
                <span>98 dB (일반)</span>
                <span>115 dB (대형)</span>
              </div>
            </div>

            <div className="rounded-xl border border-[var(--border)] bg-[var(--bg)]/60 p-3.5">
              <div className="mb-1.5 flex items-center justify-between">
                <label htmlFor="dist-slider" className="text-xs font-semibold text-[var(--ink)]">
                  성도 좌석 거리 (스피커로부터)
                </label>
                <span className="font-mono-num text-sm font-bold text-[var(--amber)]">{distanceM} m</span>
              </div>
              <input
                id="dist-slider"
                type="range"
                min={1}
                max={32}
                value={distanceM}
                onChange={(e) => setDistanceM(Number(e.target.value))}
                className="studio-slider w-full"
              />
              <div className="font-mono-num mt-1 flex justify-between text-[10px] text-[var(--ink-muted)]">
                <span>1m</span>
                <span>4m (-12dB)</span>
                <span>8m (-18dB)</span>
                <span>16m (-24dB)</span>
                <span>32m (-30dB)</span>
              </div>
            </div>
          </div>

          {/* 결과 해석 */}
          <div className="grid gap-3 sm:grid-cols-3 mb-4">
            <div className="rounded-xl border border-[var(--border)] bg-[var(--bg)]/60 p-3.5">
              <span className="block text-[11px] text-[var(--ink-muted)]">현재 위치 ({distanceM}m) 음압</span>
              <span className={`font-mono-num mt-1 block text-lg font-bold ${currentInfo.colorClass}`}>
                {currentSpl} dBSPL
              </span>
              <span className="text-[11px] font-semibold text-[var(--ink)]">{currentInfo.label}</span>
            </div>
            <div className="rounded-xl border border-[var(--border)] bg-[var(--bg)]/60 p-3.5">
              <span className="block text-[11px] text-[var(--ink-muted)]">거리 감쇠량 (1m 대비)</span>
              <span className="font-mono-num mt-1 block text-lg font-bold text-[var(--ink)]">
                -{(sourceSpl - currentSpl).toFixed(1)} dB
              </span>
              <span className="text-[11px] text-[var(--ink-muted)]">2배 멀어질 때마다 -6dB</span>
            </div>
            <div className="rounded-xl border border-[var(--border)] bg-[var(--bg)]/60 p-3.5">
              <span className="block text-[11px] text-[var(--ink-muted)]">앞줄(3m) vs 뒷줄(24m) 편차</span>
              <span className="font-mono-num mt-1 block text-lg font-bold text-[var(--amber)]">
                {splDiff} dB 차이
              </span>
              <span className="text-[11px] text-[var(--ink-muted)]">앞줄이 체감 3~4배 더 큼</span>
            </div>
          </div>

          <div className="rounded-xl bg-[var(--surface-subtle)] px-4 py-3 text-xs leading-relaxed text-[var(--ink)]">
            <strong className="text-[var(--accent)]">청감 해석:</strong> {currentInfo.note}
          </div>
        </div>
      )}
    </div>
  );
}
