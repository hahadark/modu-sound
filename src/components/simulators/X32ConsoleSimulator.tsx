import { useEffect, useMemo, useState } from 'react';
import { CheckCircle2, Circle, RotateCcw, Save, Download } from 'lucide-react';

/* ───────────── 타입 & 초기값 ───────────── */

interface ChannelState {
  gain: number; // HA Gain -12 ~ +60 dB
  phantom: boolean;
  phaseInv: boolean;
  hpfOn: boolean;
  hpfFreq: number;
  gateOn: boolean;
  gateThr: number;
  compOn: boolean;
  compThr: number;
  compRatio: number;
  eqOn: boolean;
  eq: [number, number, number, number]; // LOW, LO MID, HI MID, HIGH (dB)
  sends: [number, number, number, number]; // 웨지1, 웨지2, 인이어, 방송송출 (dB, -90 = -∞)
  fader: number;
  mute: boolean;
}

interface DcaState {
  fader: number;
  mute: boolean;
}

interface ConsoleState {
  channels: ChannelState[];
  buses: number[]; // 버스 마스터 페이더 dB
  dca: DcaState[];
  main: number;
}

const OFF = -90;

const CHANNEL_INFO = [
  { name: '설교', desc: '구즈넥', color: '#d4a106', source: -52, condenser: true },
  { name: '인도자', desc: '핸드', color: '#2563eb', source: -48, condenser: false },
  { name: '보컬1', desc: '핸드', color: '#2563eb', source: -50, condenser: false },
  { name: '보컬2', desc: '핸드', color: '#2563eb', source: -51, condenser: false },
  { name: '피아노', desc: 'DI', color: '#16a34a', source: -38, condenser: false },
  { name: '어쿠스틱', desc: 'DI', color: '#16a34a', source: -40, condenser: false },
  { name: '베이스', desc: 'DI', color: '#9333ea', source: -36, condenser: false },
  { name: '드럼', desc: '마이크', color: '#dc2626', source: -32, condenser: false },
] as const;

const BUSES = [
  { name: '웨지1', sub: 'Bus 1 · 인도자 · Pre', pre: true },
  { name: '웨지2', sub: 'Bus 2 · 보컬 · Pre', pre: true },
  { name: '인이어', sub: 'Bus 3 · 건반 · Pre', pre: true },
  { name: '방송송출', sub: 'Bus 9 · 유튜브 · Post', pre: false },
];

const DCAS = [
  { name: '설교', members: [0] },
  { name: '보컬', members: [1, 2, 3] },
  { name: '악기', members: [4, 5, 6, 7] },
  { name: '전체', members: [0, 1, 2, 3, 4, 5, 6, 7] },
];

const EQ_LABELS = ['LOW 100', 'LO MID 400', 'HI MID 2.5k', 'HIGH 10k'];

function baseChannel(overrides: Partial<ChannelState> = {}): ChannelState {
  return {
    gain: 30,
    phantom: false,
    phaseInv: false,
    hpfOn: false,
    hpfFreq: 80,
    gateOn: false,
    gateThr: -50,
    compOn: false,
    compThr: -18,
    compRatio: 3,
    eqOn: true,
    eq: [0, 0, 0, 0],
    sends: [OFF, OFF, OFF, OFF],
    fader: 0,
    mute: false,
    ...overrides,
  };
}

/** 리허설 초기화: 아직 아무것도 다듬지 않은 상태 */
function rehearsalState(): ConsoleState {
  return {
    channels: [
      baseChannel({ gain: 24, fader: -5, sends: [OFF, OFF, OFF, -10] }),
      baseChannel({ gain: 30, sends: [-5, -20, OFF, -8] }),
      baseChannel({ gain: 30, fader: -5, sends: [OFF, -5, OFF, -12] }),
      baseChannel({ gain: 30, fader: -5, sends: [OFF, -8, OFF, -12] }),
      baseChannel({ gain: 18, fader: -5, sends: [OFF, -15, -5, -10] }),
      baseChannel({ gain: 20, fader: -10, sends: [-20, OFF, -10, -12] }),
      baseChannel({ gain: 16, fader: -5, sends: [OFF, OFF, -10, -10] }),
      baseChannel({ gain: 12, fader: -10, sends: [OFF, OFF, -12, -15] }),
    ],
    buses: [0, 0, 0, 0],
    dca: DCAS.map(() => ({ fader: 0, mute: false })),
    main: 0,
  };
}

function sundayState(): ConsoleState {
  const s = rehearsalState();
  s.channels[0] = { ...s.channels[0], phantom: true, gain: 30, fader: 0, compOn: false, sends: [OFF, OFF, OFF, 0] };
  s.channels[1] = { ...s.channels[1], hpfOn: true, hpfFreq: 100, compOn: true, compThr: -20 };
  return s;
}

function fridayState(): ConsoleState {
  const s = sundayState();
  s.channels[1] = { ...s.channels[1], fader: 3 };
  s.channels[4] = { ...s.channels[4], fader: -8 };
  s.channels[7] = { ...s.channels[7], fader: -20 };
  s.dca[2] = { fader: -5, mute: false };
  return s;
}

type SceneId = 'sunday' | 'friday' | 'reset';

const SCENES: { id: SceneId; label: string; savable: boolean }[] = [
  { id: 'sunday', label: '01 주일성결예배', savable: true },
  { id: 'friday', label: '02 금요기도회', savable: true },
  { id: 'reset', label: '03 리허설 초기화', savable: false },
];

const FACTORY: Record<SceneId, () => ConsoleState> = {
  sunday: sundayState,
  friday: fridayState,
  reset: rehearsalState,
};

const STORAGE_KEY = 'modu-sound:x32-sim-scenes';

/* ───────────── 페이더 법칙 & 신호 계산 ───────────── */

/** X32 페이더 눈금 근사: 위치 0..1 → dB */
function posToDb(p: number): number {
  let db: number;
  if (p >= 0.5) db = p * 40 - 30;
  else if (p >= 0.25) db = p * 80 - 50;
  else if (p >= 0.0625) db = p * 160 - 70;
  else db = p * 480 - 90;
  return Math.round(db * 2) / 2;
}

function dbToPos(db: number): number {
  if (db >= -10) return (db + 30) / 40;
  if (db >= -30) return (db + 50) / 80;
  if (db >= -60) return (db + 70) / 160;
  return Math.max(0, (db + 90) / 480);
}

function fmtDb(db: number): string {
  if (db <= OFF) return '-∞';
  return `${db > 0 ? '+' : ''}${db}`;
}

/** 채널 프로세싱을 거친 뒤(페이더 앞) 신호 레벨 */
function processChannel(ch: ChannelState, idx: number, wobble: number) {
  const info = CHANNEL_INFO[idx];
  const hasSignal = !info.condenser || ch.phantom;
  const input = hasSignal ? info.source + ch.gain + wobble : -90;
  let level = input;
  if (ch.hpfOn) level -= Math.max(0, (ch.hpfFreq - 80) / 80);
  if (ch.gateOn && level < ch.gateThr) level -= 40;
  let gr = 0;
  if (ch.compOn && level > ch.compThr) {
    gr = (level - ch.compThr) * (1 - 1 / ch.compRatio);
    level -= gr;
  }
  if (ch.eqOn) level += (ch.eq[0] + ch.eq[1] + ch.eq[2] + ch.eq[3]) / 6;
  return { input: Math.max(-90, Math.min(0, input)), processed: Math.max(-90, level), gr };
}

function dcaOffset(state: ConsoleState, idx: number) {
  let offset = 0;
  let muted = false;
  DCAS.forEach((d, i) => {
    if (!d.members.includes(idx)) return;
    if (state.dca[i].mute || state.dca[i].fader <= OFF) muted = true;
    offset += state.dca[i].fader;
  });
  return { offset, muted };
}

function sumDb(levels: number[]): number {
  const power = levels.reduce((acc, db) => (db <= -89 ? acc : acc + Math.pow(10, db / 10)), 0);
  return power > 0 ? Math.max(-90, 10 * Math.log10(power)) : -90;
}

/* ───────────── 미션 ───────────── */

interface MissionFlags {
  sofPiano: boolean;
  safePhantom: boolean;
  savedSunday: boolean; // 이번 접속에서 직접 저장했는지
}

interface MissionCtx {
  state: ConsoleState;
  sof: boolean;
  flags: MissionFlags;
  savedSunday: ConsoleState | null;
}

const MISSIONS: { title: string; hint: string; check: (c: MissionCtx) => boolean }[] = [
  {
    title: 'Sends on Fader로 인도자 모니터(웨지1)에 피아노 올리기',
    hint: '웨지1 선택 → SENDS ON FADER 켜기 → 피아노 페이더를 -10dB 이상으로 → SOF 다시 끄기',
    check: (c) => c.flags.sofPiano && c.state.channels[4].sends[0] >= -10 && !c.sof,
  },
  {
    title: '설교 채널 HPF 100Hz 켜고 주일 Scene에 저장하기',
    hint: 'Ch1 SELECT → Preamp에서 HPF ON, 100Hz → “01 주일성결예배” 저장 버튼',
    check: (c) =>
      !!c.savedSunday &&
      c.savedSunday.channels[0].hpfOn &&
      c.savedSunday.channels[0].hpfFreq >= 95 &&
      c.savedSunday.channels[0].hpfFreq <= 105,
  },
  {
    title: '구즈넥 콘덴서에 팝 노이즈 없이 48V 넣기',
    hint: '“03 리허설 초기화” 상태에서: Ch1 MUTE → 48V 켜기 → MUTE 해제',
    check: (c) => c.flags.safePhantom && c.state.channels[0].phantom && !c.state.channels[0].mute,
  },
  {
    title: '설교 게인 스테이징 + 컴프레서 출발점 잡기',
    hint: 'Ch1 입력 미터 -22~-14dBFS가 되도록 Gain 조절, COMP ON(Ratio 2.5~4), GR 2~8dB',
    check: (c) => {
      const ch = c.state.channels[0];
      const sig = processChannel(ch, 0, 0);
      return (
        sig.input >= -22 &&
        sig.input <= -14 &&
        ch.compOn &&
        ch.compRatio >= 2.5 &&
        ch.compRatio <= 4 &&
        sig.gr >= 2 &&
        sig.gr <= 8
      );
    },
  },
  {
    title: '설교 전환: DCA로 악기 전체 내리기 (설교 채널은 유지)',
    hint: 'DCA 3(악기)을 -20dB 이하로 내리거나 DCA MUTE. 설교 채널과 DCA 1·4는 열려 있어야 한다.',
    check: (c) =>
      (c.state.dca[2].mute || c.state.dca[2].fader <= -20) &&
      !c.state.channels[0].mute &&
      !c.state.dca[0].mute &&
      c.state.dca[0].fader > -20 &&
      !c.state.dca[3].mute &&
      c.state.dca[3].fader > -20 &&
      c.state.channels[0].fader > -20,
  },
];

/* ───────────── 작은 UI 조각 ───────────── */

function Meter({ db, label, height = 'h-28' }: { db: number; label?: string; height?: string }) {
  const pct = Math.max(0, Math.min(100, ((db + 60) / 60) * 100));
  const color = db > -3 ? '#ef4444' : db > -12 ? '#eab308' : '#22c55e';
  return (
    <div className="flex flex-col items-center gap-0.5">
      <div className={`relative w-2 overflow-hidden rounded-sm bg-black/70 ${height}`}>
        <div
          className="absolute bottom-0 left-0 w-full transition-[height] duration-100"
          style={{ height: `${pct}%`, backgroundColor: color }}
        />
        {/* -18dBFS 기준선 */}
        <div className="absolute left-0 h-px w-full bg-white/60" style={{ bottom: '70%' }} />
      </div>
      {label && <span className="font-mono-num text-[8px] text-[var(--ink-muted)]">{label}</span>}
    </div>
  );
}

function VFader({
  value,
  onChange,
  label,
  accent,
}: {
  value: number;
  onChange: (db: number) => void;
  label: string;
  accent?: string;
}) {
  return (
    <input
      type="range"
      min={0}
      max={1000}
      value={Math.round(dbToPos(value) * 1000)}
      onChange={(e) => onChange(posToDb(Number(e.target.value) / 1000))}
      aria-label={label}
      aria-valuetext={`${fmtDb(value)} dB`}
      className="h-28 w-6 cursor-pointer"
      style={{ writingMode: 'vertical-lr', direction: 'rtl', accentColor: accent || 'var(--accent)' }}
    />
  );
}

function Toggle({ on, onClick, children, tone = 'accent' }: { on: boolean; onClick: () => void; children: React.ReactNode; tone?: 'accent' | 'amber' | 'danger' }) {
  const active = {
    accent: 'border-[var(--accent)] bg-[var(--accent)] text-white',
    amber: 'border-[var(--amber)] bg-[var(--amber)] text-white',
    danger: 'border-[var(--danger)] bg-[var(--danger)] text-white',
  }[tone];
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={on}
      className={`rounded-md border px-2 py-1 text-[11px] font-bold transition ${
        on ? active : 'border-[var(--border)] bg-[var(--surface)] text-[var(--ink-muted)] hover:text-[var(--ink)]'
      }`}
    >
      {children}
    </button>
  );
}

function Param({
  label,
  value,
  min,
  max,
  step = 1,
  display,
  onChange,
}: {
  label: string;
  value: number;
  min: number;
  max: number;
  step?: number;
  display: string;
  onChange: (v: number) => void;
}) {
  return (
    <label className="block">
      <span className="flex items-center justify-between text-[11px] text-[var(--ink-muted)]">
        <span>{label}</span>
        <span className="font-mono-num font-semibold text-[var(--ink)]">{display}</span>
      </span>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        className="studio-slider w-full"
      />
    </label>
  );
}

function Panel({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="space-y-2 rounded-xl border border-[var(--border)] bg-[var(--bg)] p-3">
      <div className="font-mono-num text-[11px] font-bold tracking-wider text-[var(--accent)] uppercase">{title}</div>
      {children}
    </div>
  );
}

function eqPath(ch: ChannelState): string {
  const centers = [100, 400, 2500, 10000];
  const points: string[] = [];
  for (let i = 0; i <= 60; i++) {
    const f = 20 * Math.pow(1000, i / 60);
    let db = 0;
    if (ch.eqOn) {
      centers.forEach((c, b) => {
        const dist = Math.log2(f / c);
        db += ch.eq[b] * Math.exp(-(dist * dist) / 1.2);
      });
    }
    if (ch.hpfOn && f < ch.hpfFreq) db -= Math.log2(ch.hpfFreq / f) * 18;
    const x = (i / 60) * 200;
    const y = Math.max(2, Math.min(68, 35 - db * 2));
    points.push(`${i === 0 ? 'M' : 'L'}${x.toFixed(1)},${y.toFixed(1)}`);
  }
  return points.join(' ');
}

/* ───────────── 본체 ───────────── */

export default function X32ConsoleSimulator() {
  const [state, setState] = useState<ConsoleState>(rehearsalState);
  const [selected, setSelected] = useState(0);
  const [sof, setSof] = useState(false);
  const [bus, setBus] = useState(0);
  const [scenes, setScenes] = useState<Partial<Record<SceneId, ConsoleState>>>({});
  const [currentScene, setCurrentScene] = useState<SceneId>('reset');
  const [safeSermon, setSafeSermon] = useState(false);
  const [flags, setFlags] = useState<MissionFlags>({ sofPiano: false, safePhantom: false, savedSunday: false });
  const [done, setDone] = useState<boolean[]>(() => MISSIONS.map(() => false));
  const [message, setMessage] = useState('Ch1을 SELECT한 뒤 노브를 조작한다. 아래 미션 5개는 조작에 따라 자동으로 채점된다.');
  const [tick, setTick] = useState(0);

  // 저장된 Scene 복원
  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        const valid: Partial<Record<SceneId, ConsoleState>> = {};
        (['sunday', 'friday'] as const).forEach((id) => {
          const s = parsed?.[id];
          if (s?.channels?.length === 8 && s?.dca?.length === 4 && s?.buses?.length === 4) valid[id] = s;
        });
        setScenes(valid);
      }
    } catch {
      // 저장소를 쓸 수 없으면 메모리에만 보관
    }
  }, []);

  // 미터 움직임
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const id = window.setInterval(() => setTick((t) => t + 1), 150);
    return () => window.clearInterval(id);
  }, []);

  // 미션 자동 채점 (한 번 성공하면 유지)
  useEffect(() => {
    const ctx: MissionCtx = { state, sof, flags, savedSunday: flags.savedSunday ? (scenes.sunday ?? null) : null };
    setDone((prev) => {
      const next = prev.map((v, i) => v || MISSIONS[i].check(ctx));
      return next.some((v, i) => v !== prev[i]) ? next : prev;
    });
  }, [state, sof, flags, scenes]);

  const signals = useMemo(
    () =>
      state.channels.map((ch, i) => {
        const wobble = Math.sin(tick * 0.9 + i * 1.7) * 3 + Math.sin(tick * 2.3 + i * 4.1) * 2;
        const sig = processChannel(ch, i, wobble);
        const dca = dcaOffset(state, i);
        const muted = ch.mute || dca.muted;
        const out = muted || ch.fader <= OFF ? -90 : Math.max(-90, Math.min(0, sig.processed + ch.fader + dca.offset));
        const busSends = BUSES.map((b, bi) => {
          const send = ch.sends[bi];
          if (send <= OFF || ch.mute) return -90;
          if (b.pre) return sig.processed + send;
          return out <= -90 ? -90 : out + send;
        });
        return { ...sig, out, muted, dcaMuted: dca.muted, busSends };
      }),
    [state, tick],
  );

  const mainLevel = state.main <= OFF ? -90 : Math.min(0, sumDb(signals.map((s) => s.out)) + state.main - 3);
  const busLevel =
    state.buses[bus] <= OFF ? -90 : Math.min(0, sumDb(signals.map((s) => s.busSends[bus])) + state.buses[bus] - 3);

  const ch = state.channels[selected];
  const info = CHANNEL_INFO[selected];

  const patchChannel = (idx: number, patch: Partial<ChannelState>) => {
    setState((prev) => ({
      ...prev,
      channels: prev.channels.map((c, i) => (i === idx ? { ...c, ...patch } : c)),
    }));
  };

  const setSend = (idx: number, busIdx: number, db: number) => {
    setState((prev) => ({
      ...prev,
      channels: prev.channels.map((c, i) => {
        if (i !== idx) return c;
        const sends = [...c.sends] as ChannelState['sends'];
        sends[busIdx] = db;
        return { ...c, sends };
      }),
    }));
  };

  const handleStripFader = (idx: number, db: number) => {
    if (sof) {
      setSend(idx, bus, db);
      if (idx === 4 && bus === 0) setFlags((f) => ({ ...f, sofPiano: true }));
    } else {
      patchChannel(idx, { fader: db });
    }
  };

  const togglePhantom = () => {
    const next = !ch.phantom;
    patchChannel(selected, { phantom: next });
    if (selected === 0 && next) setFlags((f) => ({ ...f, safePhantom: ch.mute }));
    if (!ch.mute) {
      setMessage('경고: MUTE 없이 48V를 전환했다. 실제 현장에서는 이때 생기는 충격음이 스피커로 나갈 수 있다. 순서는 MUTE → 48V → 해제다.');
    } else {
      setMessage('MUTE 상태에서 48V를 전환했다. 몇 초 기다려 전원이 안정된 뒤 MUTE를 해제한다.');
    }
  };

  const saveScene = (id: SceneId) => {
    const next = { ...scenes, [id]: JSON.parse(JSON.stringify(state)) as ConsoleState };
    setScenes(next);
    setCurrentScene(id);
    if (id === 'sunday') setFlags((f) => ({ ...f, savedSunday: true }));
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    } catch {
      // ignore
    }
    setMessage(`Scene 저장 완료: ${SCENES.find((s) => s.id === id)?.label}`);
  };

  const loadScene = (id: SceneId) => {
    const source = scenes[id] ?? FACTORY[id]();
    const loaded = JSON.parse(JSON.stringify(source)) as ConsoleState;
    if (safeSermon) loaded.channels[0] = state.channels[0];
    setState(loaded);
    setCurrentScene(id);
    setSof(false);
    if (!safeSermon) setFlags((f) => ({ ...f, safePhantom: false }));
    setMessage(
      `Scene 불러오기: ${SCENES.find((s) => s.id === id)?.label}${
        safeSermon ? ' — Recall Safe: Ch1 설교 채널은 그대로 유지했다.' : ''
      }`,
    );
  };

  const resetAll = () => {
    setState(rehearsalState());
    setScenes({});
    setCurrentScene('reset');
    setSof(false);
    setSelected(0);
    setBus(0);
    setSafeSermon(false);
    setFlags({ sofPiano: false, safePhantom: false, savedSunday: false });
    setDone(MISSIONS.map(() => false));
    setMessage('트레이너를 처음 상태로 되돌렸다.');
    try {
      window.localStorage.removeItem(STORAGE_KEY);
    } catch {
      // ignore
    }
  };

  const doneCount = done.filter(Boolean).length;

  return (
    <div
      id="sim-x32-console"
      data-simulator-id="x32-console"
      className="my-8 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-3 sm:p-5 shadow-xs text-[var(--ink)] leading-normal"
    >
      {/* 헤더 */}
      <div className="mb-3 flex flex-wrap items-start justify-between gap-3 border-b border-[var(--border)] pb-3">
        <div>
          <div className="flex items-center gap-2">
            <span className="font-mono-num rounded-md bg-[var(--accent-soft)] px-2 py-0.5 text-[11px] font-bold text-[var(--accent)]">
              X32 TRAINER
            </span>
            <h3 style={{ margin: 0 }} className="m-0 text-lg font-bold">베링거 X32 가상 콘솔</h3>
          </div>
          <div className="m-0 mt-1 text-xs text-[var(--ink-muted)]">
            X32의 조작 흐름을 익히기 위한 학습용 모형으로 8채널, 4버스, 4 DCA만 있다. 소리는 나지 않으며 미터는 계산으로 흉내 낸 신호 레벨을 보여 준다.
          </div>
        </div>
        <div className="flex items-center gap-2">
          <span className="font-mono-num rounded-lg bg-black px-2.5 py-1.5 text-[11px] text-emerald-400">
            SCENE {SCENES.find((s) => s.id === currentScene)?.label}
          </span>
          <button
            type="button"
            onClick={resetAll}
            className="rounded-lg border border-[var(--border)] p-2 text-[var(--ink-muted)] hover:text-[var(--ink)]"
            aria-label="트레이너 전체 초기화"
            title="전체 초기화"
          >
            <RotateCcw className="h-4 w-4" />
          </button>
        </div>
      </div>

      <div className="mb-3 rounded-lg bg-[var(--surface-subtle)] px-3 py-2 text-xs" role="status">
        {message}
      </div>

      {/* 선택 채널 스트립 */}
      <div className="mb-3 rounded-xl border-2 p-3" style={{ borderColor: info.color }}>
        <div className="mb-2 flex flex-wrap items-center gap-2 text-sm font-bold">
          <span className="h-3 w-3 rounded-full" style={{ backgroundColor: info.color }} />
          SELECTED · Ch{selected + 1} {info.name}
          <span className="text-xs font-medium text-[var(--ink-muted)]">({info.desc})</span>
          <span className="font-mono-num ml-auto text-xs text-[var(--ink-muted)]">
            IN {Math.round(signals[selected].input)} dBFS · GR {signals[selected].gr.toFixed(1)} dB
          </span>
        </div>
        <div className="grid gap-2 sm:grid-cols-2 xl:grid-cols-3">
          <Panel title="Config / Preamp">
            <Param label="HA Gain" min={-12} max={60} value={ch.gain} display={`${fmtDb(ch.gain)} dB`} onChange={(v) => patchChannel(selected, { gain: v })} />
            <div className="flex flex-wrap gap-1.5">
              <Toggle on={ch.phantom} tone="danger" onClick={togglePhantom}>48V</Toggle>
              <Toggle on={ch.phaseInv} onClick={() => patchChannel(selected, { phaseInv: !ch.phaseInv })}>Ø 위상</Toggle>
              <Toggle on={ch.hpfOn} onClick={() => patchChannel(selected, { hpfOn: !ch.hpfOn })}>HPF</Toggle>
            </div>
            <Param label="Low Cut" min={20} max={400} step={5} value={ch.hpfFreq} display={`${ch.hpfFreq} Hz`} onChange={(v) => patchChannel(selected, { hpfFreq: v })} />
            {info.condenser && !ch.phantom && (
              <div className="m-0 text-[11px] font-semibold text-[var(--danger)]">콘덴서 마이크: 48V가 꺼져 있어 신호가 없다.</div>
            )}
          </Panel>

          <Panel title="Gate">
            <Toggle on={ch.gateOn} onClick={() => patchChannel(selected, { gateOn: !ch.gateOn })}>GATE {ch.gateOn ? 'ON' : 'OFF'}</Toggle>
            <Param label="Threshold" min={-80} max={0} value={ch.gateThr} display={`${ch.gateThr} dB`} onChange={(v) => patchChannel(selected, { gateThr: v })} />
            <div className="m-0 text-[11px] text-[var(--ink-muted)]">
              {ch.gateOn && signals[selected].input < ch.gateThr ? '● 게이트 닫힘 — 신호가 문턱 아래' : '문턱보다 작은 신호를 닫는다.'}
            </div>
          </Panel>

          <Panel title="Dynamics">
            <Toggle on={ch.compOn} onClick={() => patchChannel(selected, { compOn: !ch.compOn })}>COMP {ch.compOn ? 'ON' : 'OFF'}</Toggle>
            <Param label="Threshold" min={-60} max={0} value={ch.compThr} display={`${ch.compThr} dB`} onChange={(v) => patchChannel(selected, { compThr: v })} />
            <Param label="Ratio" min={1.5} max={10} step={0.5} value={ch.compRatio} display={`${ch.compRatio}:1`} onChange={(v) => patchChannel(selected, { compRatio: v })} />
            <div className="h-1.5 w-full overflow-hidden rounded bg-[var(--border)]">
              <div className="ml-auto h-full bg-[var(--amber)]" style={{ width: `${Math.min(100, (signals[selected].gr / 18) * 100)}%` }} />
            </div>
          </Panel>

          <Panel title="EQ (4-Band)">
            <div className="flex items-center gap-2">
              <Toggle on={ch.eqOn} onClick={() => patchChannel(selected, { eqOn: !ch.eqOn })}>EQ {ch.eqOn ? 'ON' : 'OFF'}</Toggle>
              <svg viewBox="0 0 200 70" className="h-12 flex-1 rounded bg-black/80" role="img" aria-label="선택 채널 EQ 곡선">
                <line x1="0" y1="35" x2="200" y2="35" stroke="#475569" strokeWidth="0.8" />
                <path d={eqPath(ch)} fill="none" stroke="#fbbf24" strokeWidth="2" />
              </svg>
            </div>
            {EQ_LABELS.map((label, b) => (
              <Param
                key={label}
                label={label}
                min={-12}
                max={12}
                value={ch.eq[b]}
                display={`${fmtDb(ch.eq[b])} dB`}
                onChange={(v) => {
                  const eq = [...ch.eq] as ChannelState['eq'];
                  eq[b] = v;
                  patchChannel(selected, { eq });
                }}
              />
            ))}
          </Panel>

          <Panel title="Bus Sends">
            {BUSES.map((b, bi) => (
              <Param
                key={b.name}
                label={`${b.name} (${b.pre ? 'Pre' : 'Post'})`}
                min={0}
                max={1000}
                value={Math.round(dbToPos(ch.sends[bi]) * 1000)}
                display={`${fmtDb(ch.sends[bi])} dB`}
                onChange={(v) => setSend(selected, bi, posToDb(v / 1000))}
              />
            ))}
          </Panel>

          <Panel title="Main Bus">
            <div className="m-0 text-[11px] text-[var(--ink-muted)]">
              채널 페이더 {fmtDb(ch.fader)} dB + DCA {signals[selected].dcaMuted ? 'MUTE' : `${fmtDb(dcaOffset(state, selected).offset)} dB`}
            </div>
            <div className="font-mono-num m-0 text-sm font-bold">
              실제 출력 {signals[selected].out <= -89 ? '-∞' : Math.round(signals[selected].out)} dBFS
            </div>
            <div className="m-0 text-[11px] text-[var(--ink-muted)]">
              소속 DCA: {DCAS.filter((d) => d.members.includes(selected)).map((d) => d.name).join(', ')}
            </div>
          </Panel>
        </div>
      </div>

      {/* Sends on Fader + 버스 선택 */}
      <div className="mb-3 flex flex-wrap items-center gap-2 rounded-xl border border-[var(--border)] bg-[var(--bg)] p-3">
        <button
          type="button"
          onClick={() => setSof((v) => !v)}
          aria-pressed={sof}
          className={`rounded-lg border-2 px-4 py-2 text-xs font-extrabold tracking-wide ${
            sof
              ? 'animate-pulse motion-reduce:animate-none border-[var(--amber)] bg-[var(--amber)] text-white'
              : 'border-[var(--amber)] text-[var(--amber)]'
          }`}
        >
          SENDS ON FADER
        </button>
        <div className="flex flex-wrap gap-1.5">
          {BUSES.map((b, bi) => (
            <Toggle key={b.name} on={bus === bi} tone="amber" onClick={() => setBus(bi)}>
              {b.name}
            </Toggle>
          ))}
        </div>
        <span className="text-[11px] text-[var(--ink-muted)]">{BUSES[bus].sub}</span>
        <span className={`ml-auto text-xs font-bold ${sof ? 'text-[var(--amber)]' : 'text-[var(--accent)]'}`}>
          {sof ? `페이더 = ${BUSES[bus].name} 전송량` : '페이더 = 메인(FOH) 볼륨'}
        </span>
      </div>

      <div className="mb-3 space-y-3">
        {/* 입력 8채널 */}
        <div className={`overflow-x-auto rounded-xl border p-2 ${sof ? 'border-[var(--amber)] bg-[var(--amber-soft)]' : 'border-[var(--border)] bg-[var(--bg)]'}`}>
          <div className="flex min-w-max gap-1.5 sm:min-w-0">
            {state.channels.map((c, i) => {
              const meta = CHANNEL_INFO[i];
              const value = sof ? c.sends[bus] : c.fader;
              return (
                <div
                  key={meta.name}
                  className={`flex w-[68px] flex-col items-center gap-1.5 rounded-lg border bg-[var(--surface)] p-1.5 sm:w-auto sm:min-w-[68px] sm:flex-1 ${
                    selected === i ? 'border-[var(--accent)] ring-2 ring-[var(--accent)]/40' : 'border-[var(--border)]'
                  }`}
                >
                  <Toggle on={selected === i} onClick={() => setSelected(i)}>SEL</Toggle>
                  <div className="flex items-end gap-1">
                    <Meter db={signals[i].input} label="IN" />
                    <VFader
                      value={value}
                      onChange={(db) => handleStripFader(i, db)}
                      label={`Ch${i + 1} ${meta.name} ${sof ? `${BUSES[bus].name} 전송량` : '페이더'}`}
                      accent={sof ? 'var(--amber)' : undefined}
                    />
                    <Meter db={sof ? signals[i].busSends[bus] : signals[i].out} label={sof ? 'SND' : 'OUT'} />
                  </div>
                  <span className="font-mono-num text-[10px] font-semibold">{fmtDb(value)}</span>
                  <Toggle on={c.mute} tone="danger" onClick={() => patchChannel(i, { mute: !c.mute })}>MUTE</Toggle>
                  {signals[i].dcaMuted && <span className="text-[9px] font-bold text-[var(--danger)]">DCA MUTE</span>}
                  <div className="w-full rounded px-0.5 py-1 text-center leading-tight text-white" style={{ backgroundColor: meta.color }}>
                    <div className="font-mono-num text-[9px] opacity-90">Ch{i + 1}</div>
                    <div className="truncate text-[11px] font-bold">{meta.name}</div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* DCA / 버스 / 메인 */}
        <div className="overflow-x-auto rounded-xl border border-[var(--border)] bg-[var(--bg)] p-2">
          <div className="flex min-w-max gap-1.5">
            {state.dca.map((d, i) => (
              <div key={DCAS[i].name} className="flex w-[52px] flex-col items-center gap-1.5 rounded-lg border border-[var(--border)] bg-[var(--surface)] p-1.5">
                <span className="font-mono-num text-[10px] font-bold text-[var(--ink-muted)]">DCA{i + 1}</span>
                <VFader
                  value={d.fader}
                  onChange={(db) => setState((p) => ({ ...p, dca: p.dca.map((x, j) => (j === i ? { ...x, fader: db } : x)) }))}
                  label={`DCA ${i + 1} ${DCAS[i].name} 페이더`}
                />
                <span className="font-mono-num text-[10px] font-semibold">{fmtDb(d.fader)}</span>
                <Toggle on={d.mute} tone="danger" onClick={() => setState((p) => ({ ...p, dca: p.dca.map((x, j) => (j === i ? { ...x, mute: !x.mute } : x)) }))}>
                  M
                </Toggle>
                <span className="text-[11px] font-bold">{DCAS[i].name}</span>
              </div>
            ))}
            <div className="flex w-[56px] flex-col items-center gap-1.5 rounded-lg border border-[var(--amber)]/50 bg-[var(--surface)] p-1.5">
              <span className="font-mono-num text-[10px] font-bold text-[var(--amber)]">BUS</span>
              <div className="flex items-end gap-1">
                <VFader
                  value={state.buses[bus]}
                  onChange={(db) => setState((p) => ({ ...p, buses: p.buses.map((x, j) => (j === bus ? db : x)) }))}
                  label={`${BUSES[bus].name} 버스 마스터`}
                  accent="var(--amber)"
                />
                <Meter db={busLevel} />
              </div>
              <span className="font-mono-num text-[10px] font-semibold">{fmtDb(state.buses[bus])}</span>
              <span className="mt-auto text-[10px] font-bold">{BUSES[bus].name}</span>
            </div>
            <div className="flex w-[56px] flex-col items-center gap-1.5 rounded-lg border border-[var(--danger)]/40 bg-[var(--surface)] p-1.5">
              <span className="font-mono-num text-[10px] font-bold text-[var(--danger)]">MAIN</span>
              <div className="flex items-end gap-1">
                <VFader value={state.main} onChange={(db) => setState((p) => ({ ...p, main: db }))} label="메인 LR 페이더" accent="var(--danger)" />
                <Meter db={mainLevel} />
              </div>
              <span className="font-mono-num text-[10px] font-semibold">{fmtDb(state.main)}</span>
              <span className="mt-auto text-[10px] font-bold">LR</span>
            </div>
          </div>
        </div>
      </div>

      {/* Scene & 미션 */}
      <div className="grid gap-3 md:grid-cols-5">
        <div className="space-y-2 rounded-xl border border-[var(--border)] bg-[var(--bg)] p-3 md:col-span-2">
          <div className="text-xs font-bold">Scene 저장 & 불러오기</div>
          {SCENES.map((s) => (
            <div key={s.id} className="flex items-center gap-1.5">
              <span className={`flex-1 text-xs ${currentScene === s.id ? 'font-bold text-[var(--accent)]' : ''}`}>{s.label}</span>
              <button type="button" onClick={() => loadScene(s.id)} className="inline-flex items-center gap-1 rounded-md border border-[var(--border)] bg-[var(--surface)] px-2 py-1 text-[11px] font-semibold hover:border-[var(--accent)]">
                <Download className="h-3 w-3" /> 불러오기
              </button>
              <button
                type="button"
                onClick={() => saveScene(s.id)}
                disabled={!s.savable}
                className="inline-flex items-center gap-1 rounded-md border border-[var(--border)] bg-[var(--surface)] px-2 py-1 text-[11px] font-semibold hover:border-[var(--amber)] disabled:opacity-30"
              >
                <Save className="h-3 w-3" /> 저장
              </button>
            </div>
          ))}
          <label className="flex items-center gap-2 pt-1 text-[11px] text-[var(--ink-muted)]">
            <input type="checkbox" checked={safeSermon} onChange={(e) => setSafeSermon(e.target.checked)} />
            Recall Safe: Ch1 설교 채널 보호
          </label>
        </div>

        <div className="rounded-xl border border-[var(--border)] bg-[var(--bg)] p-3 md:col-span-3">
          <div className="mb-2 flex items-center justify-between text-xs font-bold">
            <span>실습 미션 (자동 채점)</span>
            <span className="font-mono-num text-[var(--accent)]">{doneCount} / {MISSIONS.length}</span>
          </div>
          <div className="space-y-1.5">
            {MISSIONS.map((m, i) => (
              <div key={m.title} className="flex items-start gap-2 text-xs">
                {done[i] ? (
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400" />
                ) : (
                  <Circle className="mt-0.5 h-4 w-4 shrink-0 text-[var(--ink-muted)]" />
                )}
                <span>
                  <strong>미션 {i + 1}.</strong> {m.title}
                  <span className="sr-only">{done[i] ? ' (완료)' : ' (미완료)'}</span>
                  {!done[i] && <span className="block text-[11px] text-[var(--ink-muted)]">{m.hint}</span>}
                </span>
              </div>
            ))}
          </div>
          {doneCount === MISSIONS.length && (
            <div className="m-0 mt-2 rounded-lg bg-[var(--accent-soft)] px-3 py-2 text-xs font-bold text-[var(--accent)]">
              모든 미션을 완료했다. 실제 콘솔에서도 같은 순서로 연습한다.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
