import { useRef, useState, type KeyboardEvent, type PointerEvent } from 'react';
import { RotateCcw, Target } from 'lucide-react';

type PatternId = 'cardioid' | 'supercardioid' | 'hypercardioid' | 'omni' | 'figure8';
type Handle = 'mouth' | 'wedge';

interface Pattern {
  id: PatternId;
  name: string;
  a: number; // 1차 지향성 모델: 감도 = a + (1 - a)·cosθ
  nulls: number[];
  note: string;
}

const PATTERNS: Pattern[] = [
  { id: 'cardioid', name: '단일지향성 (Cardioid)', a: 0.5, nulls: [180], note: '정면 감도가 가장 높고 정후방(180°)의 감도가 가장 낮다. 웨지가 1대라면 마이크 바로 뒤쪽에 두는 것이 기본이다.' },
  { id: 'supercardioid', name: '초지향성 (Supercardioid)', a: 0.366, nulls: [126, 234], note: '카디오이드보다 옆에서 오는 소리를 덜 받지만 정후방에 작은 감도(후면 로브)가 있다. 따라서 웨지는 정후방보다 뒤쪽 좌우 126°/234° 부근에 두는 편이 유리하다.' },
  { id: 'hypercardioid', name: '하이퍼카디오이드 (Hypercardioid)', a: 0.25, nulls: [110, 250], note: '초지향성보다 옆에서 오는 소리를 더 적게 받지만 후면 로브는 더 크다. 사각지대는 뒤쪽 좌우 110°/250° 부근이다.' },
  { id: 'omni', name: '무지향성 (Omnidirectional)', a: 1, nulls: [], note: '모든 방향의 소리를 같은 감도로 받는다. 사각지대가 없으므로 웨지의 각도를 바꾸어도 하울링 여유는 달라지지 않는다.' },
  { id: 'figure8', name: '양지향성 (Figure-8)', a: 0, nulls: [90, 270], note: '앞과 뒤를 같은 감도로 받고 옆(90°/270°)의 소리는 거의 받지 않는다. 리본 마이크에 많은 패턴이며, 마주 앉은 두 사람을 마이크 하나로 받을 때 쓰기도 한다.' },
];

interface Preset {
  id: string;
  name: string;
  pattern: PatternId;
  mouth: number;
  wedge: number;
  note: string;
}

const PRESETS: Preset[] = [
  { id: 'pulpit', name: '강대상 구즈넥', pattern: 'cardioid', mouth: 20, wedge: 150, note: '설교자는 구즈넥 마이크의 축에서 조금 비켜 말하는 경우가 많아 입을 20°에 두었다. 강대상 모니터가 150°에 있을 때의 여유를 확인한 뒤 180°로 옮겨 비교한다.' },
  { id: 'praise', name: '찬양 보컬 SM58 + 웨지', pattern: 'cardioid', mouth: 0, wedge: 180, note: '카디오이드 핸드 마이크라면 웨지를 정후방에 두는 것이 기본이다. 다만 마이크를 수평에 가깝게 들수록 마이크 뒤쪽이 바닥의 웨지에서 벗어나므로 여유가 줄어든다.' },
  { id: 'beta', name: '초지향성 보컬 + 웨지 2대', pattern: 'supercardioid', mouth: 0, wedge: 126, note: 'Beta 58A 같은 초지향성 마이크라면 웨지 2대를 뒤쪽 좌우(126°/234° 부근)에 나누어 둔다.' },
  { id: 'choir', name: '성가대 콘덴서', pattern: 'cardioid', mouth: 35, wedge: 140, note: '성가대 마이크는 넓게 퍼진 음원을 멀리서 받으므로 정면에서 벗어난 방향의 소리도 함께 받는다. 모니터는 필요한 만큼만, 마이크 뒤쪽에서 보낸다.' },
  { id: 'lapel', name: '무선 핀 마이크 (무지향)', pattern: 'omni', mouth: 20, wedge: 160, note: '핀 마이크는 무지향성이 많다. 각도를 바꾸어도 하울링 여유가 달라지지 않으므로 모니터 음량을 줄이고 마이크를 입에 가깝게 단다.' },
];

const FLOOR_DB = -25; // 실제 마이크는 사각지대에서도 완전한 0이 되지 않습니다.
const CX = 170;
const CY = 170;
const R = 118;

const norm = (deg: number) => ((Math.round(deg) % 360) + 360) % 360;

function sensitivityDb(p: Pattern, deg: number): number {
  const s = Math.abs(p.a + (1 - p.a) * Math.cos((deg * Math.PI) / 180));
  return Math.max(FLOOR_DB, 20 * Math.log10(Math.max(1e-6, s)));
}

// 0°(마이크 정면)를 화면 위쪽으로, 시계 방향으로 증가
function polar(deg: number, r: number): [number, number] {
  const rad = (deg * Math.PI) / 180;
  return [CX + r * Math.sin(rad), CY - r * Math.cos(rad)];
}

const dbToRadius = (db: number) => ((db - FLOOR_DB) / -FLOOR_DB) * R;

function fmtDb(db: number) {
  if (db <= FLOOR_DB + 0.05) return `${FLOOR_DB} dB 이하`;
  const v = Math.round(db * 10) / 10;
  return `${v === 0 ? '0.0' : v.toFixed(1)} dB`;
}

export default function PolarPatternSimulator() {
  const [patternId, setPatternId] = useState<PatternId>('cardioid');
  const [mouth, setMouth] = useState(0);
  const [wedge, setWedge] = useState(135);
  const [presetId, setPresetId] = useState<string | null>(null);
  const svgRef = useRef<SVGSVGElement | null>(null);
  const dragRef = useRef<Handle | null>(null);

  const pattern = PATTERNS.find((p) => p.id === patternId)!;
  const mouthDb = sensitivityDb(pattern, mouth);
  const wedgeDb = sensitivityDb(pattern, wedge);
  // 입 소리 대비 모니터 소리가 얼마나 덜 들어가는가 (음수가 클수록 안전)
  const margin = wedgeDb - mouthDb;

  const safety =
    margin <= -12
      ? { label: '안전', cls: 'bg-emerald-600 text-white', desc: '모니터 소리가 목소리보다 12dB 이상 덜 수음된다.' }
      : margin <= -6
        ? { label: '주의', cls: 'bg-[var(--amber)] text-white', desc: '모니터 소리가 목소리보다 6~12dB 덜 수음된다. 모니터 볼륨을 올리면 하울링이 나기 쉽다.' }
        : { label: '위험', cls: 'bg-[var(--danger)] text-white', desc: '모니터 소리와 목소리의 수음 차이가 6dB도 되지 않는다. 웨지의 위치나 마이크의 종류를 바꾼다.' };

  const path =
    Array.from({ length: 181 }, (_, i) => {
      const deg = i * 2;
      const [x, y] = polar(deg, dbToRadius(sensitivityDb(pattern, deg)));
      return `${i === 0 ? 'M' : 'L'}${x.toFixed(1)} ${y.toFixed(1)}`;
    }).join(' ') + ' Z';

  const setAngle = (h: Handle, deg: number) => {
    (h === 'mouth' ? setMouth : setWedge)(norm(deg));
    setPresetId(null);
  };

  const angleFromPointer = (e: PointerEvent) => {
    const rect = svgRef.current!.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 340 - CX;
    const y = ((e.clientY - rect.top) / rect.height) * 340 - CY;
    return (Math.atan2(x, -y) * 180) / Math.PI;
  };

  const startDrag = (h: Handle) => (e: PointerEvent) => {
    e.preventDefault();
    dragRef.current = h;
    svgRef.current?.setPointerCapture(e.pointerId);
  };

  const onKey = (h: Handle) => (e: KeyboardEvent) => {
    const cur = h === 'mouth' ? mouth : wedge;
    if (e.key === 'ArrowRight' || e.key === 'ArrowUp') {
      e.preventDefault();
      setAngle(h, cur + 5);
    } else if (e.key === 'ArrowLeft' || e.key === 'ArrowDown') {
      e.preventDefault();
      setAngle(h, cur - 5);
    }
  };

  const snapToNull = () => {
    if (!pattern.nulls.length) return;
    const dist = (a: number, b: number) => Math.min(norm(a - b), norm(b - a));
    const best = pattern.nulls.reduce((acc, n) => (dist(n, wedge) < dist(acc, wedge) ? n : acc), pattern.nulls[0]);
    setAngle('wedge', best);
  };

  const applyPreset = (p: Preset) => {
    setPatternId(p.pattern);
    setMouth(p.mouth);
    setWedge(p.wedge);
    setPresetId(p.id);
  };

  const [mx, my] = polar(mouth, R + 22);
  const [wx, wy] = polar(wedge, R + 22);
  const [mdx, mdy] = polar(mouth, dbToRadius(mouthDb));
  const [wdx, wdy] = polar(wedge, dbToRadius(wedgeDb));
  const preset = PRESETS.find((p) => p.id === presetId);

  return (
    <div
      id="sim-polar-pattern"
      data-simulator-id="polar-pattern"
      className="my-8 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5 sm:p-6 shadow-xs"
    >
      <div className="mb-4 flex flex-wrap items-start justify-between gap-3 border-b border-[var(--border)] pb-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="font-mono-num rounded-md bg-[var(--accent-soft)] px-2 py-0.5 text-[11px] font-bold text-[var(--accent)]">
              SIM 03
            </span>
            <h3 className="m-0 text-lg font-bold text-[var(--ink)]">마이크 지향성 &amp; 모니터 배치 시뮬레이터</h3>
          </div>
          <p className="m-0 mt-1 text-xs text-[var(--ink-muted)]">
            파란 점(입)과 주황 점(웨지)을 끌거나 슬라이더로 움직이면, 마이크가 각 방향의 소리를 얼마나 받는지와 그에 따른 하울링 안전도가 표시된다.
          </p>
        </div>
        <button
          type="button"
          onClick={() => {
            setPatternId('cardioid');
            setMouth(0);
            setWedge(135);
            setPresetId(null);
          }}
          className="rounded-xl border border-[var(--border)] p-2 text-[var(--ink-muted)] hover:bg-[var(--surface-subtle)] hover:text-[var(--ink)]"
          title="초기화"
          aria-label="초기화"
        >
          <RotateCcw className="h-4 w-4" />
        </button>
      </div>

      <div className="mb-2 text-[11px] font-semibold text-[var(--ink-muted)]">교회 현장 프리셋</div>
      <div className="mb-3 flex flex-wrap gap-1.5">
        {PRESETS.map((p) => (
          <button
            key={p.id}
            type="button"
            onClick={() => applyPreset(p)}
            aria-pressed={presetId === p.id}
            className={`rounded-lg border px-2.5 py-1.5 text-xs font-medium transition ${
              presetId === p.id
                ? 'border-[var(--amber)] bg-[var(--amber-soft)] font-semibold text-[var(--amber)]'
                : 'border-[var(--border)] bg-[var(--bg)] text-[var(--ink-muted)] hover:text-[var(--ink)]'
            }`}
          >
            {p.name}
          </button>
        ))}
      </div>

      <div className="mb-2 text-[11px] font-semibold text-[var(--ink-muted)]">마이크 지향 패턴</div>
      <div className="mb-4 flex flex-wrap gap-1.5">
        {PATTERNS.map((p) => (
          <button
            key={p.id}
            type="button"
            onClick={() => {
              setPatternId(p.id);
              setPresetId(null);
            }}
            aria-pressed={patternId === p.id}
            className={`rounded-lg border px-2.5 py-1.5 text-xs font-medium transition ${
              patternId === p.id
                ? 'border-[var(--accent)] bg-[var(--accent-soft)] font-semibold text-[var(--accent)]'
                : 'border-[var(--border)] bg-[var(--bg)] text-[var(--ink-muted)] hover:text-[var(--ink)]'
            }`}
          >
            {p.name}
          </button>
        ))}
      </div>

      <div className="mb-4 grid gap-4 lg:grid-cols-2">
        <div className="rounded-xl border border-[var(--border)] bg-[var(--bg)] p-2">
          <svg
            ref={svgRef}
            viewBox="0 0 340 340"
            className="mx-auto block h-auto w-full max-w-[380px] touch-none select-none"
            role="group"
            aria-label={`${pattern.name} 극좌표 그래프`}
            onPointerMove={(e) => {
              if (dragRef.current) setAngle(dragRef.current, angleFromPointer(e));
            }}
            onPointerUp={() => (dragRef.current = null)}
            onPointerCancel={() => (dragRef.current = null)}
          >
            {[0, -6, -12, -18].map((db) => (
              <g key={db}>
                <circle cx={CX} cy={CY} r={dbToRadius(db)} fill="none" stroke="var(--border)" />
                <text x={CX + 3} y={CY - dbToRadius(db) + 11} fontSize="9" fill="var(--ink-muted)">
                  {db}dB
                </text>
              </g>
            ))}
            {[0, 45, 90, 135, 180, 225, 270, 315].map((deg) => {
              const [x, y] = polar(deg, R);
              const [lx, ly] = polar(deg, R + 42);
              return (
                <g key={deg}>
                  <line x1={CX} y1={CY} x2={x} y2={y} stroke="var(--border)" strokeDasharray="2 3" />
                  <text x={lx} y={ly + 3} textAnchor="middle" fontSize="9.5" fill="var(--ink-muted)">
                    {deg}°
                  </text>
                </g>
              );
            })}

            <path d={path} fill="var(--accent-soft)" stroke="var(--accent)" strokeWidth="2.5" />

            {pattern.nulls.map((n) => {
              const [x, y] = polar(n, R);
              return (
                <g key={n}>
                  <line x1={CX} y1={CY} x2={x} y2={y} stroke="#059669" strokeWidth="2" strokeDasharray="6 4" />
                  <circle cx={x} cy={y} r="4" fill="#059669" />
                </g>
              );
            })}

            <line x1={CX} y1={CY} x2={mx} y2={my} stroke="var(--accent)" strokeOpacity="0.5" />
            <line x1={CX} y1={CY} x2={wx} y2={wy} stroke="var(--amber)" strokeOpacity="0.6" />
            <circle cx={mdx} cy={mdy} r="4" fill="var(--accent)" />
            <circle cx={wdx} cy={wdy} r="4" fill="var(--amber)" />

            {/* 마이크 본체 (위쪽이 정면) */}
            <rect x={CX - 5} y={CY - 6} width="10" height="26" rx="3" fill="var(--ink)" />
            <circle cx={CX} cy={CY - 10} r="8" fill="var(--ink)" />

            {(
              [
                { h: 'mouth', x: mx, y: my, color: 'var(--accent)', label: '입', value: mouth },
                { h: 'wedge', x: wx, y: wy, color: 'var(--amber)', label: '웨지', value: wedge },
              ] as const
            ).map((d) => (
              <g
                key={d.h}
                transform={`translate(${d.x} ${d.y})`}
                onPointerDown={startDrag(d.h)}
                onKeyDown={onKey(d.h)}
                tabIndex={0}
                role="slider"
                aria-label={`${d.label} 각도`}
                aria-valuemin={0}
                aria-valuemax={359}
                aria-valuenow={d.value}
                className="cursor-grab"
              >
                <circle r="15" fill={d.color} stroke="var(--surface)" strokeWidth="2" />
                <text y="3.5" textAnchor="middle" fontSize="10" fontWeight="700" fill="#ffffff">
                  {d.label}
                </text>
              </g>
            ))}
          </svg>
        </div>

        <div className="flex flex-col gap-3">
          <div className="rounded-xl border border-[var(--border)] bg-[var(--bg)]/60 p-3.5" aria-live="polite">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-semibold text-[var(--ink)]">하울링 안전도</span>
              <span className={`rounded-full px-3 py-1 text-sm font-bold ${safety.cls}`}>{safety.label}</span>
            </div>
            <p className="m-0 mt-2 text-xs leading-relaxed text-[var(--ink-muted)]">{safety.desc}</p>
          </div>

          <div className="grid grid-cols-3 gap-2">
            {[
              { label: '입 수음 감도', value: fmtDb(mouthDb), color: 'text-[var(--accent)]' },
              { label: '웨지 수음 감도', value: fmtDb(wedgeDb), color: 'text-[var(--amber)]' },
              { label: '웨지 − 입', value: `${margin > 0 ? '+' : ''}${margin.toFixed(1)} dB`, color: 'text-[var(--ink)]' },
            ].map((c) => (
              <div key={c.label} className="rounded-xl border border-[var(--border)] bg-[var(--bg)]/60 p-2.5">
                <span className="block text-[10px] text-[var(--ink-muted)]">{c.label}</span>
                <span className={`font-mono-num mt-1 block text-sm font-bold ${c.color}`}>{c.value}</span>
              </div>
            ))}
          </div>

          {(
            [
              { h: 'wedge', label: '웨지 모니터 각도', value: wedge, color: 'text-[var(--amber)]' },
              { h: 'mouth', label: '설교자·보컬 입 위치 각도', value: mouth, color: 'text-[var(--accent)]' },
            ] as const
          ).map((s) => (
            <div key={s.h} className="rounded-xl border border-[var(--border)] bg-[var(--bg)]/60 p-3.5">
              <div className="mb-1.5 flex items-center justify-between">
                <label htmlFor={`polar-${s.h}`} className="text-xs font-semibold text-[var(--ink)]">
                  {s.label}
                </label>
                <span className={`font-mono-num text-sm font-bold ${s.color}`}>{s.value}°</span>
              </div>
              <input
                id={`polar-${s.h}`}
                type="range"
                min={0}
                max={360}
                value={s.value}
                onChange={(e) => {
                  (s.h === 'mouth' ? setMouth : setWedge)(Number(e.target.value));
                  setPresetId(null);
                }}
                className="studio-slider w-full"
              />
            </div>
          ))}

          <button
            type="button"
            onClick={snapToNull}
            disabled={!pattern.nulls.length}
            className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-[var(--accent)] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[var(--accent-hover)] disabled:cursor-not-allowed disabled:opacity-45"
          >
            <Target className="h-4 w-4" />
            최적 모니터 각도로 맞추기
          </button>
        </div>
      </div>

      <div className="rounded-xl bg-[var(--surface-subtle)] px-4 py-3 text-xs leading-relaxed text-[var(--ink)]">
        <span className="font-bold text-[var(--accent)]">
          [사각지대 {pattern.nulls.length ? pattern.nulls.map((n) => `${n}°`).join(' / ') : '없음'}]
        </span>{' '}
        {pattern.note}
        {preset && <span className="mt-1 block text-[var(--ink-muted)]">• {preset.note}</span>}
        <span className="mt-1 block text-[var(--ink-muted)]">
          • 1차 지향성 공식으로 계산한 이론 모델이다. 실제 마이크의 지향성은 주파수마다 다르고 벽에서 반사된 소리도 들어오므로, 현장에서는 낮은 볼륨부터 올리며 확인한다.
        </span>
      </div>
    </div>
  );
}
