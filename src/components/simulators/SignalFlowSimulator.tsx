import { useState } from 'react';
import { CheckCircle2, RotateCcw, Shuffle, XCircle } from 'lucide-react';

type BlockId =
  | 'source'
  | 'stagebox'
  | 'preamp'
  | 'process'
  | 'fader'
  | 'monbus'
  | 'fxbus'
  | 'main'
  | 'matrix'
  | 'amp'
  | 'speaker';

interface Block {
  id: BlockId;
  name: string;
  sub: string;
  level: 'Mic 레벨' | '디지털 (dBFS)' | 'Line 레벨' | 'Speaker 레벨' | '공기 중 소리';
  role: string;
  x32: string;
}

const BLOCKS: Record<BlockId, Block> = {
  source: { id: 'source', name: '마이크 / DI', sub: '입력 소스', level: 'Mic 레벨', role: '마이크는 목소리와 악기 소리를 아주 작은 전기 신호로 바꾸고, DI는 건반이나 기타의 출력을 밸런스드 마이크 레벨 신호로 바꾼다.', x32: '믹서 메뉴로는 확인할 수 없는 무대 쪽 장비이므로 마이크 스위치, 무선 송신기 배터리, DI의 스위치 설정을 직접 눈으로 확인한다.' },
  stagebox: { id: 'stagebox', name: '스테이지박스', sub: 'S16', level: 'Mic 레벨', role: '무대에서 마이크 신호를 받아 증폭하고 디지털로 바꾼 뒤 AES50 케이블로 방송실의 믹서에 보낸다.', x32: 'Routing 화면의 입력 설정에서 해당 입력 블록이 AES50 A 또는 B로 지정되어 있는지 확인하고, 스테이지박스와의 AES50 연결 표시가 정상인지 본다.' },
  preamp: { id: 'preamp', name: '프리앰프', sub: 'HA Gain / 48V', level: '디지털 (dBFS)', role: '작은 마이크 신호를 다루기 좋은 크기로 키운다. 콘덴서 마이크에 필요한 48V 팬텀 전원도 여기서 켠다.', x32: '채널의 SELECT를 누른 뒤 Config/Preamp 섹션의 Gain 노브와 48V 버튼으로 조작한다. S16에 연결한 입력이라면 실제 프리앰프는 S16 안에 있고, X32에서 원격으로 조정한다.' },
  process: { id: 'process', name: '채널 프로세싱', sub: 'HPF·Gate·Dyn·EQ', level: '디지털 (dBFS)', role: '필요 없는 저역을 줄이고 잡음과 음량 변화, 음색을 다듬는다.', x32: '상판의 Gate, Dynamics, Equalizer 섹션과 각 섹션의 VIEW 화면에서 조정한다.' },
  fader: { id: 'fader', name: '페이더 & Mute', sub: '채널 음량', level: '디지털 (dBFS)', role: '이 채널을 믹스에 얼마나 섞을지 정하는 지점이며, Mute와 Mute Group, DCA도 여기에 함께 작용한다.', x32: '입력 채널의 페이더와 Mute 버튼, Mute Group 1~6 버튼, DCA 1~8에 해당한다.' },
  monbus: { id: 'monbus', name: '모니터 버스', sub: 'Pre-Fader', level: '디지털 (dBFS)', role: '찬양팀이 듣는 별도의 믹스다. 페이더 앞에서 갈라지므로 채널 페이더를 움직여도 변하지 않는다.', x32: '해당 Mix Bus를 선택하고 Sends on Fader로 채널별 보낼 양을 정하며, 센드의 탭 지점은 Pre-Fader로 둔다.' },
  fxbus: { id: 'fxbus', name: 'FX·방송 버스', sub: 'Post-Fader', level: '디지털 (dBFS)', role: '리버브나 방송 송출에 쓰는 믹스다. 페이더 뒤에서 갈라지므로 채널 페이더를 따라 함께 커지고 작아진다.', x32: '리버브용 Mix Bus(예: 13~16)나 방송용 Bus의 센드를 Post-Fader로 둔다.' },
  main: { id: 'main', name: 'Main L/R', sub: '할당 & 마스터', level: '디지털 (dBFS)', role: '회중석으로 나가는 최종 믹스다. 채널이 Main LR에 할당되어 있어야 신호가 들어온다.', x32: '채널의 SELECT를 누른 뒤 Main Bus 섹션의 LR 할당 버튼으로 켜고, 전체 음량은 Main LR 마스터 페이더로 조정한다.' },
  matrix: { id: 'matrix', name: 'Matrix', sub: '로비·유아실', level: '디지털 (dBFS)', role: 'Main LR 같은 버스 신호를 다시 받아 로비나 유아실 같은 보조 공간에 맞게 따로 조절한다.', x32: 'Matrix 1~6을 쓴다. Main LR을 선택한 뒤 Sends on Fader로 각 Matrix에 보낼 양을 정한다.' },
  amp: { id: 'amp', name: '파워앰프', sub: 'Line → Speaker', level: 'Speaker 레벨', role: '콘솔에서 온 라인 레벨 신호를 스피커를 움직일 만큼 큰 전력으로 키운다. 액티브 스피커는 앰프가 스피커 안에 들어 있다.', x32: 'X32의 XLR 출력을 앰프의 라인 입력에 연결한다. 앰프의 전원과 보호(Protect) 표시등, 입력 볼륨을 확인한다.' },
  speaker: { id: 'speaker', name: '스피커', sub: '회중석', level: '공기 중 소리', role: '전기 신호를 다시 공기의 진동으로 바꾼다.', x32: 'Routing → Out 1-16 화면에서 어느 XLR 출력에 Main L/R이 연결되어 있는지 확인한다(초기 설정에서는 보통 15·16번이다).' },
};

const CHAIN: BlockId[] = ['source', 'stagebox', 'preamp', 'process', 'fader'];
const OUTPUT: BlockId[] = ['main', 'amp', 'speaker'];

interface Scenario {
  title: string;
  symptom: string;
  fault: BlockId;
  dead: BlockId[]; // PFL/미터에서 신호가 잡히지 않는 지점
  readings: Partial<Record<BlockId, string>>;
  solution: string;
}

const SCENARIOS: Scenario[] = [
  {
    title: '고장 1',
    symptom: '성가대 콘덴서 마이크 소리가 회중석에도 모니터에도 나오지 않는다. 케이블은 새것으로 바꿔 꽂았다.',
    fault: 'preamp',
    dead: ['source', 'stagebox', 'preamp', 'process', 'fader', 'monbus', 'fxbus', 'main', 'matrix', 'amp', 'speaker'],
    readings: {
      source: '성가대는 노래하고 있고, 콘덴서 마이크의 전원 표시등은 꺼져 있다.',
      stagebox: 'S16의 신호(Sig) 표시등이 켜지지 않는다. AES50 연결 표시는 정상이다.',
      preamp: 'PFL 미터가 움직이지 않는다. Gain은 평소 값인 +35dB이고 48V 표시는 꺼져 있다.',
    },
    solution: '48V 팬텀 전원이 꺼져 있어 콘덴서 마이크가 동작하지 않았다. 켜는 순간의 팝 잡음이 스피커로 나가지 않도록 채널을 Mute한 뒤 48V를 켜고, 몇 초 기다린 다음 Mute를 해제한다.',
  },
  {
    title: '고장 2',
    symptom: '찬양이 시작됐는데 보컬 소리가 나오지 않는다. 채널 위쪽 신호 LED는 노래에 맞춰 움직인다.',
    fault: 'fader',
    dead: ['monbus', 'fxbus', 'main', 'matrix', 'amp', 'speaker'],
    readings: {
      preamp: 'PFL 미터 -18 dBFS. 입력 레벨은 정상이다.',
      process: '프로세싱 뒤 신호 정상. Gate도 열려 있다.',
      fader: '페이더는 0dB인데 Mute 버튼이 빨간색이다. Mute Group 1(찬양보컬)이 눌려 있다.',
    },
    solution: 'Mute Group 1이 켜져 있어 보컬 채널이 함께 꺼져 있었다. Mute Group 버튼을 해제한다. X32에서는 채널이 Mute되면 모니터로 가는 Pre-Fader 센드도 함께 끊긴다.',
  },
  {
    title: '고장 3',
    symptom: '모니터에서는 인도자 목소리가 들리는데 회중석 스피커에서만 나오지 않는다. 다른 채널은 회중석에 정상으로 나온다.',
    fault: 'main',
    dead: ['main', 'matrix', 'amp', 'speaker'],
    readings: {
      fader: '페이더 0dB, Mute 해제. 페이더 뒤 신호 정상.',
      fxbus: 'Post-Fader 버스에 신호가 들어온다. 페이더까지는 문제가 없다.',
      main: '이 채널만 Main LR 미터에 반영되지 않는다. LR 할당 표시가 꺼져 있다.',
      amp: '이 채널의 소리는 앰프에 도착하지 않는다. 다른 채널 신호는 정상이다.',
    },
    solution: '채널의 Main LR 할당이 해제되어 있었다. 채널의 SELECT를 누르고 Main Bus 섹션에서 LR 할당을 켠다.',
  },
  {
    title: '고장 4',
    symptom: '회중석에는 건반 소리가 나오는데 싱어 웨지 모니터에서는 건반이 들리지 않는다. 모니터의 다른 소리는 나온다.',
    fault: 'monbus',
    dead: ['monbus'],
    readings: {
      fader: '페이더와 Mute 모두 정상이다.',
      monbus: '싱어 모니터 버스를 Sends on Fader로 확인하면 건반 센드가 -∞ 이다.',
      main: 'Main LR에는 건반이 정상으로 들어온다.',
    },
    solution: '건반 채널에서 싱어 모니터 버스로 가는 Pre-Fader 센드가 -∞로 내려가 있었다. 해당 버스를 선택하고 Sends on Fader 상태에서 건반 채널의 페이더를 올린 뒤 Sends on Fader를 끈다.',
  },
  {
    title: '고장 5',
    symptom: '주일 아침, 믹서 미터는 모두 움직이는데 예배당 메인 스피커에서 아무 소리도 나지 않는다.',
    fault: 'amp',
    dead: ['amp', 'speaker'],
    readings: {
      preamp: 'PFL 미터 정상.',
      main: 'Main LR 미터가 크게 움직인다.',
      matrix: '로비 Matrix 스피커에서는 소리가 난다.',
      amp: '메인 앰프의 전원 LED가 꺼져 있다.',
      speaker: '스피커에 귀를 대도 히스 잡음조차 들리지 않는다.',
    },
    solution: '파워앰프의 전원이 꺼져 있었다. Main 페이더를 내린 상태에서 앰프를 켜고, 페이더를 천천히 올린다.',
  },
];

const fmtFader = (v: number) => (v <= -61 ? '-∞' : `${v > 0 ? '+' : ''}${v}`) + ' dB';

export default function SignalFlowSimulator() {
  const [mode, setMode] = useState<'explore' | 'quiz'>('explore');
  const [selected, setSelected] = useState<BlockId>('source');
  const [fader, setFader] = useState(0);
  const [muted, setMuted] = useState(false);
  const [mainFader, setMainFader] = useState(0);
  const [scenarioIdx, setScenarioIdx] = useState(0);
  const [probed, setProbed] = useState<BlockId[]>([]);
  const [answer, setAnswer] = useState<BlockId | null>(null);

  const scenario = SCENARIOS[scenarioIdx];
  const solved = answer === scenario.fault;

  // 탐색 모드: 각 지점의 평균 레벨(dBFS), null 이면 신호 없음
  const pre = muted ? null : -18;
  const post = muted || fader <= -61 ? null : -18 + fader;
  const mainOut = post === null || mainFader <= -61 ? null : post + mainFader;
  const exploreLevel: Record<BlockId, number | null> = {
    source: -18,
    stagebox: -18,
    preamp: -18,
    process: -18,
    fader: post,
    monbus: pre,
    fxbus: post,
    main: mainOut,
    matrix: mainOut,
    amp: mainOut,
    speaker: mainOut,
  };

  const loadScenario = (idx: number) => {
    setScenarioIdx(idx);
    setProbed([]);
    setAnswer(null);
    setSelected('source');
  };

  const select = (id: BlockId) => {
    setSelected(id);
    if (mode === 'quiz' && !probed.includes(id)) setProbed((p) => [...p, id]);
  };

  const flowState = (id: BlockId): 'on' | 'off' | 'unknown' => {
    if (mode === 'explore') return exploreLevel[id] === null ? 'off' : 'on';
    if (solved) return 'on';
    if (!probed.includes(id)) return 'unknown';
    return scenario.dead.includes(id) ? 'off' : 'on';
  };

  const renderBlock = (id: BlockId, tone: 'main' | 'pre' | 'post' = 'main') => {
    const b = BLOCKS[id];
    const state = flowState(id);
    const dot = state === 'on' ? 'bg-emerald-500' : state === 'off' ? 'bg-[var(--danger)]' : 'bg-[var(--border)]';
    const toneCls = tone === 'pre' ? 'border-[var(--amber)]/60' : tone === 'post' ? 'border-[var(--accent)]/60' : 'border-[var(--border)]';
    return (
      <button
        type="button"
        onClick={() => select(id)}
        aria-pressed={selected === id}
        className={`min-w-[92px] flex-1 rounded-xl border-2 px-2 py-2 text-center transition ${
          selected === id ? 'border-[var(--accent)] bg-[var(--accent-soft)]' : `${toneCls} bg-[var(--bg)] hover:bg-[var(--surface-subtle)]`
        }`}
      >
        <span className="flex items-center justify-center gap-1.5">
          <span className={`h-2 w-2 shrink-0 rounded-full ${dot}`} aria-hidden="true" />
          <span className="text-xs font-bold text-[var(--ink)]">{b.name}</span>
        </span>
        <span className="mt-0.5 block text-[10px] text-[var(--ink-muted)]">{b.sub}</span>
        <span className="sr-only">{state === 'on' ? '신호 있음' : state === 'off' ? '신호 없음' : '미확인'}</span>
      </button>
    );
  };

  // 다음 블록으로 가는 연결선: 신호가 있으면 흐르는 점선
  const link = (to: BlockId) => {
    const state = mode === 'explore' ? flowState(to) : solved ? 'on' : 'unknown';
    return (
      <span
        aria-hidden="true"
        className={`sf-link ${state === 'on' ? 'sf-flow' : ''}`}
        style={{ color: state === 'on' ? 'var(--accent)' : state === 'off' ? 'var(--danger)' : 'var(--border)' }}
      />
    );
  };

  const block = BLOCKS[selected];
  const level = exploreLevel[selected];
  const dead = scenario.dead.includes(selected) && !solved;
  const meterDb = mode === 'explore' ? level : dead ? null : -18;
  const meterPct = meterDb === null ? 0 : Math.max(0, Math.min(100, ((meterDb + 60) / 60) * 100));
  const reading =
    scenario.readings[selected] ?? (dead ? '이 지점에서는 신호가 잡히지 않는다.' : '이 지점은 정상이다.');

  return (
    <div
      id="sim-signal-flow"
      data-simulator-id="signal-flow"
      className="my-8 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5 sm:p-6 shadow-xs"
    >
      <style>{`
        .sf-link{align-self:center;flex:0 0 14px;height:3px;background:repeating-linear-gradient(90deg,currentColor 0 4px,transparent 4px 7px)}
        .sf-flow{animation:sf-move .6s linear infinite}
        @keyframes sf-move{from{background-position:0 0}to{background-position:7px 0}}
        @media (prefers-reduced-motion:reduce){.sf-flow{animation:none}}
      `}</style>

      <div className="mb-4 flex flex-wrap items-start justify-between gap-3 border-b border-[var(--border)] pb-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="font-mono-num rounded-md bg-[var(--accent-soft)] px-2 py-0.5 text-[11px] font-bold text-[var(--accent)]">
              SIM 04
            </span>
            <h3 className="m-0 text-lg font-bold text-[var(--ink)]">신호 흐름(Signal Flow) 진단 보드</h3>
          </div>
          <p className="m-0 mt-1 text-xs text-[var(--ink-muted)]">
            블록을 누르면 그 지점의 역할과 X32에서 해당하는 조작이 표시된다. 고장 진단 퀴즈에서는 지점마다 신호를 확인하며 소리가 나지 않는 원인을 찾는다.
          </p>
        </div>
        <div className="inline-flex rounded-xl border border-[var(--border)] bg-[var(--bg)] p-1">
          {(
            [
              ['explore', '1. 블록 탐색 & Pre/Post'],
              ['quiz', '2. 고장 진단 퀴즈'],
            ] as const
          ).map(([id, label]) => (
            <button
              key={id}
              type="button"
              onClick={() => {
                setMode(id);
                loadScenario(scenarioIdx);
              }}
              aria-pressed={mode === id}
              className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                mode === id ? 'bg-[var(--accent)] text-white' : 'text-[var(--ink-muted)] hover:text-[var(--ink)]'
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      {mode === 'quiz' && (
        <div className="mb-4 rounded-xl border border-[var(--amber)]/40 bg-[var(--amber-soft)] p-3.5">
          <div className="mb-2 flex flex-wrap items-center gap-1.5">
            {SCENARIOS.map((s, i) => (
              <button
                key={s.title}
                type="button"
                onClick={() => loadScenario(i)}
                aria-pressed={scenarioIdx === i}
                className={`rounded-lg border px-2.5 py-1 text-xs font-semibold ${
                  scenarioIdx === i
                    ? 'border-[var(--amber)] bg-[var(--amber)] text-white'
                    : 'border-[var(--border)] bg-[var(--surface)] text-[var(--ink-muted)]'
                }`}
              >
                {s.title}
              </button>
            ))}
            <button
              type="button"
              onClick={() =>
                loadScenario((scenarioIdx + 1 + Math.floor(Math.random() * (SCENARIOS.length - 1))) % SCENARIOS.length)
              }
              className="inline-flex items-center gap-1 rounded-lg border border-[var(--border)] bg-[var(--surface)] px-2.5 py-1 text-xs font-semibold text-[var(--ink)]"
            >
              <Shuffle className="h-3.5 w-3.5" />
              랜덤
            </button>
          </div>
          <p className="m-0 text-sm leading-relaxed text-[var(--ink)]">
            <strong className="text-[var(--amber)]">증상:</strong> {scenario.symptom}
          </p>
          <p className="m-0 mt-1 text-[11px] text-[var(--ink-muted)]">
            블록을 누르면 해당 지점의 PFL·미터 값이 표시된다. 확인한 지점: <span className="font-mono-num">{probed.length}</span>곳
          </p>
        </div>
      )}

      <div className="mb-4 space-y-2">
        <div className="text-[11px] font-semibold text-[var(--ink-muted)]">① 입력 → 채널</div>
        <div className="flex flex-wrap items-stretch gap-y-2">
          {CHAIN.map((id, i) => (
            <span key={id} className="flex flex-1 items-stretch">
              {i > 0 && link(id)}
              {renderBlock(id)}
            </span>
          ))}
        </div>

        <div className="text-[11px] font-semibold text-[var(--ink-muted)]">② 버스 분기</div>
        <div className="grid gap-2 sm:grid-cols-2">
          <div className="flex items-stretch">
            <span className="mr-1 self-center text-[10px] font-bold text-[var(--amber)]">페이더 앞</span>
            {link('monbus')}
            {renderBlock('monbus', 'pre')}
          </div>
          <div className="flex items-stretch">
            <span className="mr-1 self-center text-[10px] font-bold text-[var(--accent)]">페이더 뒤</span>
            {link('fxbus')}
            {renderBlock('fxbus', 'post')}
          </div>
        </div>

        <div className="text-[11px] font-semibold text-[var(--ink-muted)]">③ 메인 출력</div>
        <div className="flex flex-wrap items-stretch gap-y-2">
          {OUTPUT.map((id) => (
            <span key={id} className="flex flex-1 items-stretch">
              {link(id)}
              {renderBlock(id)}
            </span>
          ))}
        </div>
        <div className="flex items-stretch sm:w-1/2">
          <span className="mr-1 self-center text-[10px] font-bold text-[var(--ink-muted)]">Main에서 분기</span>
          {link('matrix')}
          {renderBlock('matrix')}
        </div>
      </div>

      {mode === 'explore' && (
        <div className="mb-4 grid gap-3 md:grid-cols-3">
          <div className="rounded-xl border border-[var(--border)] bg-[var(--bg)]/60 p-3.5">
            <div className="mb-1.5 flex justify-between text-xs">
              <label htmlFor="sf-fader" className="font-semibold text-[var(--ink)]">채널 페이더</label>
              <span className="font-mono-num font-bold text-[var(--accent)]">{fmtFader(fader)}</span>
            </div>
            <input id="sf-fader" type="range" min={-61} max={10} value={fader} onChange={(e) => setFader(Number(e.target.value))} className="studio-slider w-full" />
          </div>
          <div className="rounded-xl border border-[var(--border)] bg-[var(--bg)]/60 p-3.5">
            <div className="mb-1.5 flex justify-between text-xs">
              <label htmlFor="sf-main" className="font-semibold text-[var(--ink)]">Main LR 페이더</label>
              <span className="font-mono-num font-bold text-[var(--accent)]">{fmtFader(mainFader)}</span>
            </div>
            <input id="sf-main" type="range" min={-61} max={10} value={mainFader} onChange={(e) => setMainFader(Number(e.target.value))} className="studio-slider w-full" />
          </div>
          <button
            type="button"
            onClick={() => setMuted((m) => !m)}
            aria-pressed={muted}
            className={`rounded-xl border p-3.5 text-sm font-bold ${
              muted ? 'border-[var(--danger)] bg-[var(--danger)] text-white' : 'border-[var(--border)] bg-[var(--bg)] text-[var(--ink)]'
            }`}
          >
            채널 Mute {muted ? 'ON' : 'OFF'}
          </button>
          <div className="grid grid-cols-3 gap-2 md:col-span-3" aria-live="polite">
            {[
              { label: '모니터 (Pre)', v: pre },
              { label: 'FX·방송 (Post)', v: post },
              { label: '회중석 (Main)', v: mainOut },
            ].map((m) => (
              <div key={m.label} className="rounded-xl border border-[var(--border)] bg-[var(--bg)]/60 p-2.5">
                <span className="block text-[11px] text-[var(--ink-muted)]">{m.label}</span>
                <span className="my-1.5 block h-2 overflow-hidden rounded-full bg-[var(--surface-subtle)]">
                  <span
                    className={`block h-full transition-all ${m.v !== null && m.v > -9 ? 'bg-amber-500' : 'bg-emerald-500'}`}
                    style={{ width: `${m.v === null ? 0 : Math.max(2, Math.min(100, ((m.v + 60) / 60) * 100))}%` }}
                  />
                </span>
                <span className="font-mono-num text-xs font-bold text-[var(--ink)]">
                  {m.v === null || m.v < -60 ? '신호 없음' : m.v >= 0 ? 'CLIP' : `${m.v} dBFS`}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="rounded-xl border border-[var(--border)] bg-[var(--bg)]/60 p-4" aria-live="polite">
        <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
          <span className="text-sm font-bold text-[var(--ink)]">
            {block.name} <span className="text-xs font-medium text-[var(--ink-muted)]">({block.sub})</span>
          </span>
          <span className="rounded-md bg-[var(--amber-soft)] px-2 py-0.5 text-[11px] font-bold text-[var(--amber)]">{block.level}</span>
        </div>

        {mode === 'explore' ? (
          <>
            <p className="m-0 text-xs leading-relaxed text-[var(--ink)]">{block.role}</p>
            <p className="m-0 mt-2 text-xs leading-relaxed text-[var(--ink-muted)]">
              <strong className="text-[var(--amber)]">X32 대응:</strong> {block.x32}
            </p>
          </>
        ) : probed.includes(selected) ? (
          <>
            <span className="mb-2 block h-2 overflow-hidden rounded-full bg-[var(--surface-subtle)]">
              <span className="block h-full bg-emerald-500 transition-all" style={{ width: `${meterPct}%` }} />
            </span>
            <p className="m-0 text-xs leading-relaxed text-[var(--ink)]">{solved ? '수리 후 신호가 정상으로 흐른다.' : reading}</p>
            {!solved && (
              <button
                type="button"
                onClick={() => setAnswer(selected)}
                className="mt-3 rounded-lg bg-[var(--accent)] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[var(--accent-hover)]"
              >
                ‘{block.name}’이(가) 고장 원인이다
              </button>
            )}
          </>
        ) : (
          <p className="m-0 text-xs text-[var(--ink-muted)]">위 흐름도에서 확인할 블록을 누르면 PFL 미터 값이 표시된다.</p>
        )}

        {mode === 'quiz' && answer && (
          <div
            className={`mt-3 flex items-start gap-2 rounded-lg px-3 py-2.5 text-xs leading-relaxed text-[var(--ink)] ${
              solved ? 'bg-[var(--accent-soft)]' : 'bg-[var(--danger-soft)]'
            }`}
          >
            {solved ? (
              <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
            ) : (
              <XCircle className="h-4 w-4 shrink-0 text-[var(--danger)]" />
            )}
            <span>
              {solved
                ? `정답. ${probed.length}곳을 확인해 원인을 찾았다. ${scenario.solution}`
                : `‘${BLOCKS[answer].name}’은(는) 원인이 아니다. 신호가 마지막으로 살아 있는 지점과 처음 사라지는 지점을 비교한다.`}
            </span>
          </div>
        )}
        {mode === 'quiz' && (probed.length > 0 || answer) && (
          <button
            type="button"
            onClick={() => loadScenario(scenarioIdx)}
            className="mt-3 inline-flex items-center gap-1 rounded-lg border border-[var(--border)] px-2.5 py-1 text-xs text-[var(--ink-muted)] hover:text-[var(--ink)]"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            이 고장 다시 풀기
          </button>
        )}
      </div>
    </div>
  );
}
