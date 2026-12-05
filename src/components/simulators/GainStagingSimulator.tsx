import { useCallback, useEffect, useRef, useState } from 'react';
import { Play, Target, VolumeX } from 'lucide-react';

type SourceId = 'whisper' | 'praise' | 'keys';

interface Source {
  id: SourceId;
  name: string;
  base: number; // HA Gain 0dB일 때 평균 레벨(dBFS) — 교육용 가정값
  crest: number; // 피크 - 평균 (dB)
  freq: number;
  harmonics: number[];
  note: string;
}

const SOURCES: Source[] = [
  { id: 'whisper', name: '작은 속삭임 설교', base: -62, crest: 10, freq: 130, harmonics: [1, 0.55, 0.35, 0.2, 0.1], note: '마이크에 들어오는 소리가 작아서 Gain을 많이 올려야 한다.' },
  { id: 'praise', name: '강한 찬양 보컬', base: -42, crest: 10, freq: 260, harmonics: [1, 0.5, 0.3, 0.18, 0.1], note: '본 예배에서는 리허설보다 소리가 커지기 쉬우므로 가장 큰 후렴을 기준으로 Gain을 정한다.' },
  { id: 'keys', name: '고출력 건반', base: -16, crest: 8, freq: 330, harmonics: [1, 0.35, 0.2, 0.08], note: '라인 레벨 출력이어서 신호가 이미 크다. Gain을 거의 올리지 않거나 오히려 0dB 아래로 낮춘다.' },
];

const GAIN_MIN = -12;
const GAIN_MAX = 60;
const FADER_OFF = -61;
const SYSTEM_NOISE = -72; // 프리앰프 뒤쪽에 고정으로 깔린 잡음(교육용 가정값, dBFS)
const MAX_SAFE_MASTER = 0.16; // 0.25 이하 안전 상한
const SEGMENTS = [-3, -6, -9, -12, -15, -18, -24, -30, -36, -48, -60];

const dbToLin = (db: number) => Math.pow(10, db / 20);
const signed = (v: number) => `${v > 0 ? '+' : ''}${v}`;
const fmtFader = (v: number) => (v <= FADER_OFF ? '-∞ dB' : `${signed(v)} dB`);

function Meter({ label, avg, peak }: { label: string; avg: number | null; peak: number | null }) {
  const clip = peak !== null && peak >= 0;
  const lit = (t: number) => avg !== null && avg >= t;
  const isPeak = (t: number, i: number) => peak !== null && peak >= t && (i === 0 || peak < SEGMENTS[i - 1]);
  return (
    <div
      className="flex flex-col items-center gap-[3px]"
      role="img"
      aria-label={`${label} 미터: 평균 ${avg === null ? '신호 없음' : `${avg} dBFS`}${clip ? ', 클리핑' : ''}`}
    >
      <span className="mb-1 text-[11px] font-semibold text-[var(--ink)]">{label}</span>
      <div className="flex items-center gap-1.5">
        <span className="font-mono-num w-7 text-right text-[9px] text-[var(--ink-muted)]">CLIP</span>
        <span className={`h-3 w-9 rounded-sm ${clip ? 'bg-red-600' : 'bg-red-600/15'}`} />
      </div>
      {SEGMENTS.map((t, i) => {
        const color = t > -18 ? 'bg-amber-500' : 'bg-emerald-500';
        return (
          <div key={t} className="flex items-center gap-1.5">
            <span
              className={`font-mono-num w-7 text-right text-[9px] ${t === -18 ? 'font-bold text-[var(--accent)]' : 'text-[var(--ink-muted)]'}`}
            >
              {t}
            </span>
            <span
              className={`h-3 w-9 rounded-sm ${color} ${lit(t) ? '' : isPeak(t, i) ? 'opacity-80' : 'opacity-15'} ${
                t === -18 ? 'ring-2 ring-[var(--accent)]' : ''
              }`}
            />
          </div>
        );
      })}
      <span className="font-mono-num mt-1 text-[11px] font-bold text-[var(--ink)]">
        {avg === null ? '-∞' : avg} dBFS
      </span>
    </div>
  );
}

// 결정적(seed 고정) 의사 난수: 렌더마다 파형이 흔들리지 않게
const pseudoNoise = (i: number) => {
  const x = Math.sin(i * 127.1) * 43758.5453;
  return (x - Math.floor(x)) * 2 - 1;
};

function wavePath(amp: number, noise: number): string {
  return Array.from({ length: 241 }, (_, i) => {
    const t = (i / 240) * Math.PI * 6;
    const s = (Math.sin(t) + 0.3 * Math.sin(2 * t)) / 1.12;
    const v = Math.max(-1, Math.min(1, s * amp + pseudoNoise(i) * noise));
    return `${i === 0 ? 'M' : 'L'}${i} ${(50 - v * 40).toFixed(1)}`;
  }).join(' ');
}

interface AudioNodes {
  stoppables: AudioScheduledSourceNode[];
  drive: GainNode;
  makeup: GainNode;
  noise: GainNode;
  master: GainNode;
}

export default function GainStagingSimulator() {
  const [sourceId, setSourceId] = useState<SourceId>('praise');
  const [gain, setGain] = useState(12);
  const [fader, setFader] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);

  const ctxRef = useRef<AudioContext | null>(null);
  const nodesRef = useRef<AudioNodes | null>(null);

  const source = SOURCES.find((s) => s.id === sourceId)!;
  const rawAvg = source.base + gain;
  const rawPeak = rawAvg + source.crest;
  const inAvg = Math.min(0, rawAvg);
  const inPeak = Math.min(0, rawPeak);
  const off = fader <= FADER_OFF;
  const outAvg = off ? null : Math.min(0, inAvg + fader);
  const outPeak = off ? null : inPeak + fader;
  const clipping = rawPeak >= 0;
  const outClipping = outPeak !== null && outPeak >= 0;
  const snr = Math.round(inAvg - SYSTEM_NOISE);

  const status = clipping
    ? { label: '입력 클리핑', cls: 'bg-[var(--danger)] text-white', tip: '프리앰프와 A/D 변환 단계에서 이미 파형이 잘렸으므로 페이더를 내려도 일그러짐은 그대로 남는다. HA Gain을 내린다.' }
    : outClipping
      ? { label: '출력 과다', cls: 'bg-[var(--danger)] text-white', tip: '입력은 정상이지만 페이더를 0dB 위로 올려 출력 쪽 신호가 넘친다. 페이더를 내린다.' }
      : rawAvg > -12
        ? { label: '헤드룸 부족', cls: 'bg-[var(--amber)] text-white', tip: '피크까지 남은 여유가 작아 조금만 크게 소리 내도 클리핑된다. Gain을 낮춰 평균을 -18dBFS 부근으로 맞춘다.' }
        : rawAvg >= -22
          ? { label: '스위트 스팟', cls: 'bg-emerald-600 text-white', tip: '평균이 -18dBFS 부근이어서 피크까지의 여유와 잡음과의 거리가 모두 충분하다. 음량 균형은 이제 페이더로 맞춘다.' }
          : rawAvg >= -30
            ? { label: '조금 낮음', cls: 'bg-[var(--amber)] text-white', tip: '쓸 수는 있지만 Gain을 조금 더 올리면 신호 대 잡음비가 나아진다.' }
            : { label: '너무 낮음 (노이즈)', cls: 'bg-[var(--amber)] text-white', tip: '신호가 바닥 잡음에 가까워서, 뒤 단계에서 키우면 \'쉬—\' 하는 잡음도 함께 커진다.' };

  // 청음 파라미터: 음질 비교를 위해 낮은 Gain은 음량을 보정해 들려줍니다.
  const driveLin = dbToLin(Math.min(18, rawPeak));
  const makeupLin = 1 / Math.min(1, driveLin);
  const noiseLin = Math.min(0.2, dbToLin(SYSTEM_NOISE - rawAvg) * 2);
  const masterLin = off ? 0 : Math.min(MAX_SAFE_MASTER, 0.09 * dbToLin(fader / 2));

  const stopAudio = useCallback(() => {
    const nodes = nodesRef.current;
    nodesRef.current = null;
    if (nodes) {
      nodes.master.disconnect();
      nodes.stoppables.forEach((n) => {
        try {
          n.stop();
          n.disconnect();
        } catch {
          // 이미 정지됨
        }
      });
    }
    setIsPlaying(false);
  }, []);

  const startAudio = async () => {
    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;
    if (!ctxRef.current) ctxRef.current = new AudioCtx();
    const ctx = ctxRef.current;
    if (ctx.state === 'suspended') await ctx.resume();
    stopAudio();

    const osc = ctx.createOscillator();
    const real = new Float32Array(source.harmonics.length + 1);
    const imag = new Float32Array([0, ...source.harmonics]);
    osc.setPeriodicWave(ctx.createPeriodicWave(real, imag)); // 피크 1로 자동 정규화
    osc.frequency.value = source.freq;

    const drive = ctx.createGain();
    drive.gain.value = driveLin;
    // 입력이 ±1을 넘으면 WaveShaper가 곡선 끝값에서 잘라 냅니다 = 디지털 하드 클리핑
    const shaper = ctx.createWaveShaper();
    shaper.curve = new Float32Array([-1, 0, 1]);
    const makeup = ctx.createGain();
    makeup.gain.value = makeupLin;

    const buffer = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
    const hiss = ctx.createBufferSource();
    hiss.buffer = buffer;
    hiss.loop = true;
    const noise = ctx.createGain();
    noise.gain.value = noiseLin;

    const master = ctx.createGain();
    master.gain.setValueAtTime(0, ctx.currentTime);
    master.gain.linearRampToValueAtTime(masterLin, ctx.currentTime + 0.05);

    const limiter = ctx.createDynamicsCompressor();
    limiter.threshold.value = -10;
    limiter.ratio.value = 12;
    limiter.attack.value = 0.003;
    limiter.release.value = 0.08;

    osc.connect(drive).connect(shaper).connect(makeup).connect(master);
    hiss.connect(noise).connect(master);
    master.connect(limiter).connect(ctx.destination);
    osc.start();
    hiss.start();

    nodesRef.current = { stoppables: [osc, hiss], drive, makeup, noise, master };
    setIsPlaying(true);
  };

  useEffect(() => {
    const nodes = nodesRef.current;
    const ctx = ctxRef.current;
    if (!nodes || !ctx) return;
    const now = ctx.currentTime;
    nodes.drive.gain.setTargetAtTime(driveLin, now, 0.02);
    nodes.makeup.gain.setTargetAtTime(makeupLin, now, 0.02);
    nodes.noise.gain.setTargetAtTime(noiseLin, now, 0.02);
    nodes.master.gain.setTargetAtTime(masterLin, now, 0.02);
  }, [driveLin, makeupLin, noiseLin, masterLin]);

  useEffect(
    () => () => {
      stopAudio();
      ctxRef.current?.close().catch(() => {});
      ctxRef.current = null;
    },
    [stopAudio],
  );

  const autoSet = () => {
    setGain(Math.max(GAIN_MIN, Math.min(GAIN_MAX, -18 - source.base)));
    setFader(0);
  };

  // 출력 파형: 너무 낮으면 음량 보정 후 잡음이 드러나는 모습, 너무 높으면 잘린 모습
  const outAmp = off ? 0 : clipping ? dbToLin(rawPeak) * 1.3 : outClipping ? dbToLin(outPeak) * 1.3 : 0.6;
  const outNoise = off ? 0 : Math.min(0.4, dbToLin(SYSTEM_NOISE - rawAvg) * 4);
  const red = clipping || outClipping;

  return (
    <div
      id="sim-gain-staging"
      data-simulator-id="gain-staging"
      className="my-8 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5 sm:p-6 shadow-xs"
    >
      <div className="mb-4 flex flex-wrap items-start justify-between gap-3 border-b border-[var(--border)] pb-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="font-mono-num rounded-md bg-[var(--accent-soft)] px-2 py-0.5 text-[11px] font-bold text-[var(--accent)]">
              SIM 05
            </span>
            <h3 className="m-0 text-lg font-bold text-[var(--ink)]">게인 스테이징 &amp; 헤드룸 미터 랩</h3>
          </div>
          <p className="m-0 mt-1 text-xs text-[var(--ink-muted)]">
            HA Gain과 페이더를 움직이며 미터와 파형, 소리의 변화를 비교한다. 출력에는 안전 리미터가 걸려 있지만 처음에는 기기 볼륨을 낮추고 시작한다.
          </p>
        </div>
        <button
          type="button"
          onClick={() => (isPlaying ? stopAudio() : startAudio())}
          className={`inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-sm font-semibold text-white transition ${
            isPlaying ? 'bg-[var(--danger)] hover:opacity-90' : 'bg-[var(--accent)] hover:bg-[var(--accent-hover)]'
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
      </div>

      <div className="mb-2 flex flex-wrap gap-1.5">
        {SOURCES.map((s) => (
          <button
            key={s.id}
            type="button"
            onClick={() => {
              stopAudio(); // 음원이 바뀌면 급격한 음량 변화를 막기 위해 정지
              setSourceId(s.id);
            }}
            aria-pressed={sourceId === s.id}
            className={`rounded-lg border px-2.5 py-1.5 text-xs font-medium transition ${
              sourceId === s.id
                ? 'border-[var(--accent)] bg-[var(--accent-soft)] font-semibold text-[var(--accent)]'
                : 'border-[var(--border)] bg-[var(--bg)] text-[var(--ink-muted)] hover:text-[var(--ink)]'
            }`}
          >
            {s.name}
          </button>
        ))}
      </div>
      <p className="m-0 mb-4 text-xs text-[var(--ink-muted)]">{source.note}</p>

      <div className="mb-4 grid gap-4 md:grid-cols-[auto_1fr]">
        <div className="flex justify-center gap-5 rounded-xl border border-[var(--border)] bg-[var(--bg)] px-4 py-3">
          <Meter label="입력 (PFL)" avg={inAvg} peak={inPeak} />
          <Meter label="페이더 후" avg={outAvg} peak={outPeak} />
        </div>

        <div className="flex flex-col gap-3">
          {[
            { title: '입력 파형 (원래 소리 모양)', d: wavePath(0.6, 0), color: 'var(--accent)' },
            { title: '출력 파형 (현재 Gain·Fader, 음량 보정 표시)', d: wavePath(outAmp, outNoise), color: red ? 'var(--danger)' : outNoise > 0.08 ? 'var(--amber)' : 'var(--accent)' },
          ].map((w) => (
            <div key={w.title} className="overflow-hidden rounded-xl border border-[var(--border)] bg-[var(--bg)]">
              <div className="border-b border-[var(--border)] px-3 py-1.5 text-[11px] font-semibold text-[var(--ink-muted)]">{w.title}</div>
              <svg viewBox="0 0 240 100" preserveAspectRatio="none" className="block h-[100px] w-full" role="img" aria-label={w.title}>
                {[10, 90].map((y) => (
                  <line key={y} x1="0" y1={y} x2="240" y2={y} stroke="var(--danger)" strokeOpacity="0.4" strokeDasharray="4 3" vectorEffect="non-scaling-stroke" />
                ))}
                <line x1="0" y1="50" x2="240" y2="50" stroke="var(--border)" vectorEffect="non-scaling-stroke" />
                <path d={w.d} fill="none" stroke={w.color} strokeWidth="2" vectorEffect="non-scaling-stroke" />
              </svg>
            </div>
          ))}

          <div className="rounded-xl bg-[var(--surface-subtle)] px-4 py-3 text-xs leading-relaxed text-[var(--ink)]" aria-live="polite">
            <span className={`mr-2 inline-block rounded-full px-2.5 py-0.5 font-bold ${status.cls}`}>{status.label}</span>
            {status.tip}
            <span className="font-mono-num mt-1.5 block text-[var(--ink-muted)]">
              평균 {inAvg} dBFS · 헤드룸 {Math.max(0, -inAvg)} dB · 피크 여유 {Math.max(0, -inPeak)} dB · 신호 대 잡음 약 {snr} dB
            </span>
          </div>
        </div>
      </div>

      <div className="mb-4 grid gap-4 md:grid-cols-2">
        <div className="rounded-xl border border-[var(--border)] bg-[var(--bg)]/60 p-3.5">
          <div className="mb-1.5 flex items-center justify-between">
            <label htmlFor="gs-gain" className="text-xs font-semibold text-[var(--ink)]">HA Gain (프리앰프)</label>
            <span className="font-mono-num text-sm font-bold text-[var(--accent)]">{signed(gain)} dB</span>
          </div>
          <input id="gs-gain" type="range" min={GAIN_MIN} max={GAIN_MAX} value={gain} onChange={(e) => setGain(Number(e.target.value))} className="studio-slider w-full" />
          <div className="font-mono-num mt-1 flex justify-between text-[10px] text-[var(--ink-muted)]">
            <span>-12</span>
            <span>+60 dB</span>
          </div>
        </div>
        <div className="rounded-xl border border-[var(--border)] bg-[var(--bg)]/60 p-3.5">
          <div className="mb-1.5 flex items-center justify-between">
            <label htmlFor="gs-fader" className="text-xs font-semibold text-[var(--ink)]">Channel Fader</label>
            <span className="font-mono-num text-sm font-bold text-[var(--ink)]">{fmtFader(fader)}</span>
          </div>
          <input id="gs-fader" type="range" min={FADER_OFF} max={10} value={fader} onChange={(e) => setFader(Number(e.target.value))} className="studio-slider w-full" />
          <div className="font-mono-num mt-1 flex justify-between text-[10px] text-[var(--ink-muted)]">
            <span>-∞</span>
            <span>0 (Unity)</span>
            <span>+10</span>
          </div>
        </div>
      </div>

      <button
        type="button"
        onClick={autoSet}
        className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl bg-[var(--accent)] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[var(--accent-hover)]"
      >
        <Target className="h-4 w-4" />
        자동으로 -18dBFS 스위트 스팟 맞추기
      </button>
      <p className="m-0 mt-2 text-[11px] text-[var(--ink-muted)]">
        음원 크기와 잡음 수치는 원리 이해용 가정값이다. 실제 Gain 값은 마이크와 발성에 따라 다르다.
      </p>
    </div>
  );
}
