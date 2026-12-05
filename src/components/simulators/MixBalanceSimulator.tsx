import { useEffect, useRef, useState } from 'react';
import { CheckCircle2, Circle, Pause, Play, Repeat, SkipBack } from 'lucide-react';
import {
  DEFAULT_MASTER_DB,
  FADER_MIN,
  FLAT,
  REFERENCE,
  SECTION_COUNT,
  SECTION_SECONDS,
  STEMS,
  TASKS,
  cloneMix,
  type ChannelState,
  type CompState,
  type MixState,
  type StemId,
} from '../../lib/mixer/config';
import { MASTER_METER, MixEngine, type Loop } from '../../lib/mixer/engine';

/* 페이더 눈금: 콘솔처럼 0dB 부근이 넓다. [슬라이더 위치(0~1000), dB] */
const LAW: [number, number][] = [
  [0, FADER_MIN],
  [50, -60],
  [250, -30],
  [500, -10],
  [750, 0],
  [1000, 10],
];
const interpolate = (x: number, from: 0 | 1, to: 0 | 1) => {
  const i = Math.max(1, LAW.findIndex((p) => p[from] >= x));
  const a = LAW[i - 1];
  const b = LAW[i];
  return a[to] + ((x - a[from]) / (b[from] - a[from])) * (b[to] - a[to]);
};
const posToDb = (pos: number) => Math.round(interpolate(pos, 0, 1) * 2) / 2;
const dbToPos = (db: number) => Math.round(interpolate(db, 1, 0));

const dbText = (db: number) => (db <= FADER_MIN ? '-∞' : `${db > 0 ? '+' : ''}${db} dB`);
const panText = (pan: number) => (pan === 0 ? 'C' : pan < 0 ? `L${-pan}` : `R${pan}`);
const hzText = (hz: number) => (hz >= 1000 ? `${+(hz / 1000).toFixed(1)}kHz` : `${hz}Hz`);
const timeText = (sec: number) => `${Math.floor(sec / 60)}:${String(Math.floor(sec % 60)).padStart(2, '0')}`;
const meterRatio = (peak: number) => Math.max(0, Math.min(1, (20 * Math.log10(peak + 1e-6) + 60) / 60));

type Status = 'idle' | 'loading' | 'ready' | 'error';

const btn = 'rounded-lg border px-2.5 py-1.5 text-xs font-semibold disabled:opacity-40';
const btnOff = 'border-[var(--border)] bg-[var(--bg)] text-[var(--ink)]';
const btnOn = 'border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent)]';

function Slider(props: {
  label: string;
  value: string;
  min: number;
  max: number;
  step?: number;
  position: number;
  disabled?: boolean;
  onChange: (n: number) => void;
}) {
  return (
    <label className="block min-w-0 text-[11px] text-[var(--ink-muted)]">
      <span className="flex justify-between gap-2">
        <span>{props.label}</span>
        <span className="font-mono-num font-semibold text-[var(--ink)]">{props.value}</span>
      </span>
      <input
        type="range"
        className="studio-slider my-2 w-full disabled:opacity-50"
        aria-label={props.label}
        aria-valuetext={props.value}
        min={props.min}
        max={props.max}
        step={props.step ?? 1}
        value={props.position}
        disabled={props.disabled}
        onChange={(e) => props.onChange(Number(e.target.value))}
      />
    </label>
  );
}

function Meter({ barRef, clipRef, label }: { barRef: (el: HTMLDivElement | null) => void; clipRef: (el: HTMLButtonElement | null) => void; label: string }) {
  return (
    <div className="flex items-center gap-1">
      <div className="relative h-2 min-w-0 flex-1 overflow-hidden rounded-full bg-[var(--surface-subtle)]">
        <div ref={barRef} data-meter={label} className="h-full w-full origin-left" style={{ transform: 'scaleX(0)', background: 'var(--accent)' }} />
      </div>
      <button
        type="button"
        ref={clipRef}
        data-clip="false"
        aria-label={`${label} 클리핑 표시 지우기`}
        title="0dBFS에 닿으면 켜진다. 누르면 꺼진다."
        onClick={(e) => (e.currentTarget.dataset.clip = 'false')}
        className="rounded border border-[var(--border)] px-1 text-[9px] font-bold leading-4 text-[var(--ink-muted)] data-[clip=true]:border-[var(--danger)] data-[clip=true]:bg-[var(--danger)] data-[clip=true]:text-white"
      >
        CLIP
      </button>
    </div>
  );
}

export default function MixBalanceSimulator() {
  const [mix, setMix] = useState<MixState>(() => cloneMix(TASKS[0].start));
  const [taskId, setTaskId] = useState<string>(TASKS[0].id);
  const [useRefMix, setUseRefMix] = useState(false);
  const [masterDb, setMasterDb] = useState(DEFAULT_MASTER_DB);
  const [openId, setOpenId] = useState<StemId | null>(null);
  const [section, setSection] = useState(0);
  const [status, setStatus] = useState<Status>('idle');
  const [progress, setProgress] = useState({ ratio: 0, decoded: 0 });
  const [error, setError] = useState('');
  const [playing, setPlaying] = useState(false);
  const [position, setPosition] = useState(0);
  const [loop, setLoopState] = useState<Loop>({ enabled: true, start: 0, end: SECTION_SECONDS });

  const engine = useRef<MixEngine | null>(null);
  const abort = useRef<AbortController | null>(null);
  const bars = useRef<(HTMLDivElement | null)[]>([]);
  const clips = useRef<(HTMLButtonElement | null)[]>([]);
  const compGr = useRef<HTMLDivElement | null>(null);
  const compGrText = useRef<HTMLSpanElement | null>(null);
  const limiterText = useRef<HTMLSpanElement | null>(null);

  const task = TASKS.find((t) => t.id === taskId);

  // 소리에 적용하는 설정. 기준 믹스를 듣는 동안에도 솔로는 그대로 쓸 수 있다.
  const heard: MixState = useRefMix
    ? {
        comp: REFERENCE.comp,
        channels: Object.fromEntries(STEMS.map((s) => [s.id, { ...REFERENCE.channels[s.id], solo: mix.channels[s.id].solo }])) as MixState['channels'],
      }
    : mix;
  const latest = useRef({ heard, masterDb });
  latest.current = { heard, masterDb };

  useEffect(() => {
    void engine.current?.apply(heard, masterDb).catch(() => {});
  }, [mix, useRefMix, masterDb]);

  useEffect(
    () => () => {
      abort.current?.abort();
      engine.current?.close();
      engine.current = null;
    },
    [],
  );

  // 미터와 재생 위치. 미터는 다시 그리기를 피하려고 DOM을 직접 바꾼다.
  useEffect(() => {
    if (status !== 'ready') return;
    let frame = 0;
    let lastPosition = 0;
    const shown = new Float32Array(STEMS.length + 1);
    const tick = (now: number) => {
      const e = engine.current;
      if (e) {
        for (let i = 0; i < shown.length; i++) {
          const peak = e.peaks[i];
          e.peaks[i] = 0;
          shown[i] = Math.max(peak, shown[i] * 0.9);
          const bar = bars.current[i];
          if (bar) {
            bar.style.transform = `scaleX(${meterRatio(shown[i])})`;
            bar.style.background = shown[i] >= 1 ? 'var(--danger)' : shown[i] >= 0.5 ? 'var(--amber)' : 'var(--accent)';
          }
          if (peak >= 1 && clips.current[i]) clips.current[i]!.dataset.clip = 'true';
        }
        const gr = e.playing ? e.compGr : 0;
        if (compGr.current) compGr.current.style.transform = `scaleX(${Math.min(1, gr / 18)})`;
        if (compGrText.current) compGrText.current.textContent = `${gr.toFixed(1)} dB`;
        if (limiterText.current) limiterText.current.textContent = `${(e.playing ? e.limiterGr : 0).toFixed(1)} dB`;
        if (now - lastPosition > 100) {
          lastPosition = now;
          setPosition(e.position());
        }
      }
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [status]);

  const load = async (index: number) => {
    abort.current?.abort();
    const controller = new AbortController();
    abort.current = controller;
    setSection(index);
    setStatus('loading');
    setProgress({ ratio: 0, decoded: 0 });
    setError('');
    setPlaying(false);
    setPosition(0);
    setLoopState((l) => ({ ...l, start: 0, end: SECTION_SECONDS }));
    try {
      if (!engine.current) {
        engine.current = new MixEngine(); // 클릭 안에서 생성
        engine.current.onEnded = () => setPlaying(false);
      }
      const e = engine.current;
      await e.apply(latest.current.heard, latest.current.masterDb);
      await e.load(index, controller.signal, (ratio, decoded) => {
        if (!controller.signal.aborted) setProgress({ ratio, decoded });
      });
      if (controller.signal.aborted) return;
      setStatus('ready');
    } catch (cause) {
      if (controller.signal.aborted) return;
      controller.abort();
      engine.current?.close();
      engine.current = null;
      setError(cause instanceof Error ? cause.message : '음원을 불러오지 못했다.');
      setStatus('error');
    }
  };

  const togglePlay = async () => {
    const e = engine.current;
    if (!e) return;
    if (e.playing) {
      e.pause();
      setPlaying(false);
    } else {
      await e.play();
      setPlaying(e.playing);
    }
    setPosition(e.position());
  };

  const rewind = async () => {
    const e = engine.current;
    if (!e) return;
    const to = loop.enabled ? loop.start : 0;
    await e.seek(to);
    setPosition(to);
  };

  const seek = async (to: number) => {
    setPosition(to);
    await engine.current?.seek(to);
  };

  const setLoop = async (next: Loop) => {
    setLoopState(next);
    await engine.current?.setLoop(next);
  };
  const markA = () => void setLoop({ enabled: true, start: position, end: loop.end > position + 1 ? loop.end : SECTION_SECONDS });
  const markB = () => void setLoop({ enabled: true, start: loop.start < position - 1 ? loop.start : 0, end: Math.max(1, position) });

  const patch = (id: StemId, change: Partial<ChannelState>) =>
    setMix((m) => ({ ...m, channels: { ...m.channels, [id]: { ...m.channels[id], ...change } } }));
  const patchComp = (change: Partial<CompState>) => setMix((m) => ({ ...m, comp: { ...m.comp, ...change } }));

  const chooseMix = (id: string) => {
    const next = TASKS.find((t) => t.id === id)?.start ?? FLAT;
    setTaskId(id);
    setUseRefMix(false);
    setMix(cloneMix(next));
  };

  const ready = status === 'ready';
  const sectionStart = section * SECTION_SECONDS;
  const anySolo = STEMS.some((s) => mix.channels[s.id].solo);
  const passed = task ? task.checks.filter((c) => c.ok(mix)).length : 0;

  return (
    <div
      id="sim-mix-balance"
      data-simulator-id="mix-balance"
      data-status={status}
      className="not-prose my-8 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-3 leading-normal text-[var(--ink)] shadow-xs sm:p-6"
    >
      <div className="mb-3 border-b border-[var(--border)] pb-3">
        <div className="flex flex-wrap items-center gap-2">
          <span className="font-mono-num rounded-md bg-[var(--accent-soft)] px-2 py-0.5 text-[11px] font-bold text-[var(--accent)]">MIX LAB</span>
          <div role="heading" aria-level={3} className="text-lg font-bold">12트랙 실제 녹음 믹싱 실습</div>
        </div>
        <div className="mt-1 text-xs text-[var(--ink-muted)]">
          교회 행사 라이브 녹음을 콘솔 채널별로 녹음한 12트랙이다. 298초를 6구간으로 나누었으며 한 번에 한 구간(약 50초)을 불러온다. 이어폰이나 헤드폰으로 듣고, 기기 볼륨은 작게 두고 시작한다.
        </div>
      </div>

      {/* 불러오기와 재생 */}
      <div className="mb-3 rounded-xl border border-[var(--border)] bg-[var(--bg)] p-3">
        <div className="mb-2 flex flex-wrap items-center gap-1.5">
          <span className="mr-1 text-[11px] font-bold text-[var(--ink-muted)]">구간</span>
          {Array.from({ length: SECTION_COUNT }, (_, i) => (
            <button
              key={i}
              type="button"
              aria-pressed={section === i}
              aria-label={`${i + 1}구간`}
              disabled={status === 'loading'}
              onClick={() => {
                if (i === section && ready) return;
                if (status === 'idle') setSection(i);
                else void load(i);
              }}
              className={`${btn} font-mono-num ${section === i ? btnOn : btnOff}`}
            >
              {timeText(i * SECTION_SECONDS)}
            </button>
          ))}
        </div>

        {status === 'idle' || status === 'error' ? (
          <div>
            <button type="button" onClick={() => void load(section)} className="rounded-lg bg-[var(--accent)] px-4 py-2 text-sm font-bold text-white">
              {status === 'error' ? '다시 불러오기' : '음원 불러오기'}
            </button>
            <span className="ml-2 text-[11px] text-[var(--ink-muted)]">구간 하나에 약 6~11MB를 내려받는다.</span>
            {error && <div role="alert" className="mt-2 text-xs text-[var(--danger)]">{error}</div>}
          </div>
        ) : status === 'loading' ? (
          <div role="status">
            <div className="mb-1 text-xs">
              불러오는 중 <span className="font-mono-num">{Math.round(progress.ratio * 100)}%</span> · {progress.decoded}/{STEMS.length}트랙 준비
            </div>
            <progress className="h-2 w-full" max={1} value={progress.ratio} aria-label="음원 불러오기 진행률" />
          </div>
        ) : (
          <>
            <div className="flex flex-wrap items-center gap-1.5">
              <button type="button" onClick={() => void togglePlay()} className="flex items-center gap-1.5 rounded-lg bg-[var(--accent)] px-4 py-2 text-sm font-bold text-white">
                {playing ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
                {playing ? '정지' : '재생'}
              </button>
              <button type="button" onClick={() => void rewind()} className={`${btn} ${btnOff} flex items-center gap-1`}>
                <SkipBack className="h-3.5 w-3.5" /> 처음으로
              </button>
              <button type="button" aria-pressed={loop.enabled} onClick={() => void setLoop({ ...loop, enabled: !loop.enabled })} className={`${btn} ${loop.enabled ? btnOn : btnOff} flex items-center gap-1`}>
                <Repeat className="h-3.5 w-3.5" /> 구간 반복
              </button>
              <button type="button" onClick={markA} className={`${btn} ${btnOff}`}>여기부터(A)</button>
              <button type="button" onClick={markB} className={`${btn} ${btnOff}`}>여기까지(B)</button>
              {(loop.start > 0 || loop.end < SECTION_SECONDS) && (
                <button type="button" onClick={() => void setLoop({ ...loop, start: 0, end: SECTION_SECONDS })} className={`${btn} ${btnOff}`}>A·B 지우기</button>
              )}
            </div>
            <input
              type="range"
              className="studio-slider mt-3 w-full"
              aria-label="재생 위치"
              aria-valuetext={timeText(sectionStart + position)}
              min={0}
              max={SECTION_SECONDS}
              step={0.1}
              value={position}
              onChange={(e) => void seek(Number(e.target.value))}
            />
            <div className="font-mono-num flex flex-wrap justify-between gap-2 text-[11px] text-[var(--ink-muted)]">
              <span data-testid="position">{timeText(sectionStart + position)} / {timeText(sectionStart + SECTION_SECONDS)}</span>
              {loop.enabled && <span>반복 {timeText(sectionStart + loop.start)}–{timeText(sectionStart + loop.end)}</span>}
            </div>
          </>
        )}
      </div>

      {/* 과제와 A/B */}
      <div className="mb-3 rounded-xl border border-[var(--border)] bg-[var(--bg)] p-3">
        <div className="flex flex-wrap gap-1.5">
          {[...TASKS, { id: 'flat', name: '처리 없음(모두 0dB)' }].map((t) => (
            <button key={t.id} type="button" aria-pressed={taskId === t.id} onClick={() => chooseMix(t.id)} className={`${btn} ${taskId === t.id ? btnOn : btnOff}`}>
              {t.name}
            </button>
          ))}
        </div>
        <div className="mt-2 text-xs leading-relaxed">
          {task ? task.brief : '모든 페이더가 0dB이고 EQ와 컴프레서가 꺼진 상태다. 녹음된 레벨 그대로의 소리를 듣고 처음부터 밸런스를 잡는다.'}
        </div>
        {task && (
          <details className="mt-2 text-xs">
            <summary className="cursor-pointer font-semibold">
              설정 점검 <span className="font-mono-num">{passed}/{task.checks.length}</span>
            </summary>
            <div className="mt-1.5 space-y-1">
              {task.checks.map((c) => {
                const ok = c.ok(mix);
                return (
                  <div key={c.label} data-ok={ok} className="flex items-start gap-1.5">
                    {ok ? <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[var(--accent)]" /> : <Circle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[var(--ink-muted)]" />}
                    <span>{c.label}</span>
                    <span className="sr-only">{ok ? '(충족)' : '(미충족)'}</span>
                  </div>
                );
              })}
              <div className="text-[var(--ink-muted)]">점검은 설정값만 보고 판정하며 소리를 듣고 평가하지 않는다. 마지막 판단은 아래의 A/B 비교로 직접 한다.</div>
            </div>
          </details>
        )}
        <div className="mt-3 flex flex-wrap items-center gap-1.5">
          <span className="mr-1 text-[11px] font-bold text-[var(--ink-muted)]">A/B 비교</span>
          <button type="button" aria-pressed={!useRefMix} onClick={() => setUseRefMix(false)} className={`${btn} ${!useRefMix ? btnOn : btnOff}`}>A · 내 믹스</button>
          <button type="button" aria-pressed={useRefMix} onClick={() => setUseRefMix(true)} className={`${btn} ${useRefMix ? btnOn : btnOff}`}>B · 기준 믹스</button>
        </div>
        {useRefMix && (
          <div role="status" className="mt-2 rounded-lg bg-[var(--amber-soft)] px-3 py-2 text-xs">
            기준 믹스를 듣는 중이다. 아래 조작부는 기준값을 보여 주며 솔로만 바꿀 수 있다. 기준 믹스는 하나의 예시이지 정답이 아니다.
          </div>
        )}
      </div>

      {/* 채널 스트립 */}
      <div className="divide-y divide-[var(--border)] rounded-xl border border-[var(--border)] bg-[var(--bg)]">
        {STEMS.map((stem, index) => {
          const c = heard.channels[stem.id];
          const open = openId === stem.id;
          const silent = c.mute || (anySolo && !c.solo);
          const isVocal = stem.id === 'vox_main';
          const processed = c.hpfOn || c.low !== 0 || c.mid !== 0 || c.high !== 0 || (isVocal && heard.comp.on);
          return (
            <div key={stem.id} data-channel={stem.id} className="p-2">
              <div className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-3 gap-y-1 md:grid-cols-[6.5rem_10.5rem_minmax(0,2fr)_minmax(0,1fr)]">
                <div className={`min-w-0 ${silent ? 'opacity-50' : ''}`}>
                  <div className="truncate text-xs font-bold">
                    {stem.name}
                    {stem.stereo && <span className="ml-1 text-[9px] font-medium text-[var(--ink-muted)]">ST</span>}
                  </div>
                  <Meter label={stem.name} barRef={(el) => { bars.current[index] = el; }} clipRef={(el) => { clips.current[index] = el; }} />
                </div>
                <div className="flex gap-1">
                  <button
                    type="button"
                    aria-pressed={c.mute}
                    aria-label={`${stem.name} 뮤트`}
                    disabled={useRefMix}
                    onClick={() => patch(stem.id, { mute: !c.mute })}
                    className={`h-8 w-8 rounded text-xs font-bold disabled:opacity-40 ${c.mute ? 'bg-[var(--danger)] text-white' : 'bg-[var(--surface-subtle)]'}`}
                  >
                    M
                  </button>
                  <button
                    type="button"
                    aria-pressed={c.solo}
                    aria-label={`${stem.name} 솔로`}
                    onClick={() => patch(stem.id, { solo: !mix.channels[stem.id].solo })}
                    className={`h-8 w-8 rounded text-xs font-bold ${c.solo ? 'bg-[var(--amber)] text-white' : 'bg-[var(--surface-subtle)]'}`}
                  >
                    S
                  </button>
                  <button
                    type="button"
                    aria-expanded={open}
                    aria-label={`${stem.name} EQ·필터${isVocal ? '·컴프레서' : ''}`}
                    onClick={() => setOpenId(open ? null : stem.id)}
                    className={`h-8 rounded border px-2 text-[11px] font-bold ${open ? btnOn : processed ? 'border-[var(--accent)] text-[var(--accent)]' : btnOff}`}
                  >
                    {isVocal ? 'EQ·COMP' : 'EQ'}
                  </button>
                </div>
                <div className="col-span-2 md:col-span-1">
                  <Slider label={`${stem.name} 페이더`} value={dbText(c.fader)} min={0} max={1000} step={5} position={dbToPos(c.fader)} disabled={useRefMix} onChange={(n) => patch(stem.id, { fader: posToDb(n) })} />
                  <div aria-hidden="true" className="font-mono-num relative -mt-1.5 h-3 text-[9px] text-[var(--ink-muted)]">
                    {[-30, -10, 0].map((db) => (
                      <span key={db} className="absolute -translate-x-1/2" style={{ left: `${dbToPos(db) / 10}%` }}>{db}</span>
                    ))}
                    <span className="absolute left-0">-∞</span>
                    <span className="absolute right-0">+10</span>
                  </div>
                </div>
                <div className="col-span-2 md:col-span-1">
                  <Slider label={`${stem.name} ${stem.stereo ? '밸런스' : '팬'}`} value={panText(c.pan)} min={-100} max={100} step={5} position={c.pan} disabled={useRefMix} onChange={(pan) => patch(stem.id, { pan })} />
                </div>
              </div>

              {open && (
                <fieldset disabled={useRefMix} className="mt-2 grid min-w-0 gap-3 rounded-lg border border-[var(--border)] bg-[var(--surface)] p-3 sm:grid-cols-2 lg:grid-cols-3">
                  <div>
                    <label className="mb-1 flex items-center gap-1.5 text-xs font-bold">
                      <input type="checkbox" checked={c.hpfOn} onChange={(e) => patch(stem.id, { hpfOn: e.target.checked })} /> HPF
                    </label>
                    <Slider label="HPF 주파수" value={c.hpfOn ? hzText(c.hpf) : '꺼짐'} min={20} max={400} step={5} position={c.hpf} disabled={useRefMix || !c.hpfOn} onChange={(hpf) => patch(stem.id, { hpf })} />
                  </div>
                  <div>
                    <Slider label="저음 (100Hz 셸빙)" value={dbText(c.low)} min={-15} max={15} step={1} position={c.low} onChange={(low) => patch(stem.id, { low })} />
                    <Slider label="고음 (8kHz 셸빙)" value={dbText(c.high)} min={-15} max={15} step={1} position={c.high} onChange={(high) => patch(stem.id, { high })} />
                  </div>
                  <div>
                    <Slider label="중음 (피킹)" value={dbText(c.mid)} min={-15} max={15} step={1} position={c.mid} onChange={(mid) => patch(stem.id, { mid })} />
                    <Slider label="중음 주파수" value={hzText(c.midFreq)} min={200} max={5000} step={100} position={c.midFreq} onChange={(midFreq) => patch(stem.id, { midFreq })} />
                  </div>
                  {isVocal && (
                    <div className="border-t border-[var(--border)] pt-3 sm:col-span-2 lg:col-span-3">
                      <label className="mb-1 flex items-center gap-1.5 text-xs font-bold">
                        <input type="checkbox" checked={heard.comp.on} onChange={(e) => patchComp({ on: e.target.checked })} /> 컴프레서
                      </label>
                      <div className="grid gap-3 sm:grid-cols-2">
                        <Slider label="Threshold" value={`${heard.comp.threshold} dBFS`} min={-40} max={0} position={heard.comp.threshold} disabled={useRefMix || !heard.comp.on} onChange={(threshold) => patchComp({ threshold })} />
                        <Slider label="Ratio" value={`${heard.comp.ratio}:1`} min={1} max={10} step={0.5} position={heard.comp.ratio} disabled={useRefMix || !heard.comp.on} onChange={(ratio) => patchComp({ ratio })} />
                      </div>
                      <div className="flex items-center gap-2 text-[11px]">
                        <span className="font-bold">GR</span>
                        <div className="h-2 flex-1 overflow-hidden rounded-full bg-[var(--surface-subtle)]">
                          <div ref={compGr} className="h-full w-full origin-left bg-[var(--amber)]" style={{ transform: 'scaleX(0)' }} />
                        </div>
                        <span ref={compGrText} data-testid="comp-gr" className="font-mono-num w-16 text-right">0.0 dB</span>
                      </div>
                      <div className="mt-1 text-[11px] text-[var(--ink-muted)]">
                        Attack 10ms, Release 150ms로 고정되어 있고 자동 보정 게인은 없다. 줄어든 만큼은 페이더로 보충한다. 이 녹음의 메인 보컬에는 입력 단계에서 0dBFS에 닿은 샘플이 일부 있다.
                      </div>
                    </div>
                  )}
                </fieldset>
              )}
            </div>
          );
        })}

        {/* 마스터 */}
        <div data-channel="master" className="grid grid-cols-1 items-center gap-x-3 gap-y-1 bg-[var(--surface-subtle)] p-2 md:grid-cols-[11rem_minmax(0,1fr)]">
          <div>
            <div className="text-xs font-bold">마스터</div>
            <Meter label="마스터" barRef={(el) => { bars.current[MASTER_METER] = el; }} clipRef={(el) => { clips.current[MASTER_METER] = el; }} />
          </div>
          <div>
            <Slider label="마스터 페이더" value={dbText(masterDb)} min={0} max={750} step={5} position={dbToPos(masterDb)} onChange={(n) => setMasterDb(posToDb(n))} />
            <div className="text-[11px] text-[var(--ink-muted)]">
              출력 끝의 리미터가 -3dBFS를 넘지 않게 막는다. 리미터 GR <span ref={limiterText} data-testid="limiter-gr" className="font-mono-num font-semibold text-[var(--ink)]">0.0 dB</span>. 이 값이 계속 움직이면 채널이나 마스터를 내린다.
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
