import { useState } from 'react';
import { AlertTriangle, CheckCircle2 } from 'lucide-react';

type SourceId = 'lead' | 'sub' | 'piano' | 'guitar' | 'bass' | 'drums';

interface SourceState {
  level: number; // dB, -60 = 꺼짐
  pan: number; // -100(L) ~ +100(R)
  mute: boolean;
  solo: boolean;
}

type Mix = Record<SourceId, SourceState>;

const SOURCES: { id: SourceId; name: string; color: string; height: number; band: string }[] = [
  { id: 'lead', name: '인도자', color: '#2563eb', height: 105, band: '200Hz~4kHz' },
  { id: 'sub', name: '서브 보컬', color: '#0891b2', height: 75, band: '250Hz~5kHz' },
  { id: 'piano', name: '피아노', color: '#16a34a', height: 135, band: '100Hz~3kHz' },
  { id: 'guitar', name: '어쿠스틱', color: '#d97706', height: 60, band: '200Hz~8kHz' },
  { id: 'bass', name: '베이스', color: '#9333ea', height: 230, band: '40~250Hz' },
  { id: 'drums', name: '드럼', color: '#dc2626', height: 185, band: '60Hz~10kHz' },
];

const s = (level: number, pan = 0, mute = false): SourceState => ({ level, pan, mute, solo: false });

const PRESETS: { id: string; name: string; mix: Mix }[] = [
  {
    id: 'messy',
    name: '엉망인 초기 밸런스(연습용)',
    mix: { lead: s(-14, 35), sub: s(-6, -80), piano: s(-3, 0), guitar: s(-4, 90), bass: s(0, -60), drums: s(-1, 20) },
  },
  {
    id: 'standard',
    name: '보컬 중심 표준 예배 믹스',
    mix: { lead: s(0, 0), sub: s(-7, -20), piano: s(-8, -30), guitar: s(-10, 30), bass: s(-8, 0), drums: s(-9, 0) },
  },
  {
    id: 'sermon',
    name: '말씀·기도 잔잔한 반주',
    mix: { lead: s(-8, 0, true), sub: s(-14, 0, true), piano: s(-18, -15), guitar: s(-26, 20), bass: s(-30, 0, true), drums: s(-30, 0, true) },
  },
];

const clone = (mix: Mix): Mix => JSON.parse(JSON.stringify(mix)) as Mix;

const OFF = -60;
const audible = (st: SourceState) => !st.mute && st.level > OFF;

function diagnose(mix: Mix, quiet: boolean): string[] {
  const issues: string[] = [];
  const lead = mix.lead;
  const leadOn = audible(lead);

  if (quiet) {
    // 말씀·기도 반주 기준: 잔잔하고 좁게
    const loud = SOURCES.filter((src) => audible(mix[src.id]) && src.id !== 'lead' && mix[src.id].level > -12);
    if (loud.length) issues.push(`말씀과 기도의 배경으로는 ${loud.map((l) => l.name).join(', ')} 소리가 크다. -12dB 아래로 낮춘다.`);
    if (audible(mix.drums) && mix.drums.level > -24) issues.push('기도 중 드럼은 쉬거나 아주 작게 둔다.');
    if (!SOURCES.some((src) => audible(mix[src.id]))) issues.push('모든 채널이 꺼져 있다. 말씀과 기도의 배경으로 건반 패드 정도는 작게 남겨 둔다.');
  } else {
    if (!leadOn || lead.level < -24) {
      issues.push('인도자 보컬이 꺼져 있거나 너무 작다. 회중이 따라 부를 기준이 되는 소리가 없다.');
    } else {
      if (audible(mix.piano) && mix.piano.level > lead.level - 4) issues.push('피아노가 인도자 보컬과 비슷한 크기여서 보컬이 묻히기 쉽다. 피아노를 인도자보다 6~8dB 낮춘다.');
      if (audible(mix.guitar) && mix.guitar.level > lead.level - 4) issues.push('어쿠스틱 기타가 인도자 보컬과 비슷한 크기여서 스트로크 소리가 가사를 가리기 쉽다.');
      if (audible(mix.sub) && mix.sub.level > lead.level - 3) issues.push('서브 보컬이 인도자와 비슷하거나 더 크다. 서브는 인도자보다 6dB 안팎 작게 둔다.');
      if (audible(mix.bass) && mix.bass.level > lead.level - 3) issues.push('베이스가 인도자 보컬과 비슷하거나 더 크다. 저음이 지나치면 예배당이 웅웅거리고 가사가 흐려진다.');
      if (audible(mix.drums) && mix.drums.level > lead.level - 3) issues.push('드럼이 인도자 보컬과 비슷하거나 더 크다. 객석에는 무대에서 나는 드럼 생소리도 더해지므로 실제로는 더 크게 들린다.');
    }
  }

  SOURCES.forEach((src) => {
    const st = mix[src.id];
    if (!audible(st)) return;
    if (Math.abs(st.pan) > 50) {
      issues.push(
        `${src.name} 패닝이 한쪽으로 너무 치우쳐 있다. 예배당 ${st.pan < 0 ? '오른쪽' : '왼쪽'} 끝자리에서는 ${src.name} 소리가 잘 들리지 않는다.`,
      );
    } else if ((src.id === 'lead' || src.id === 'bass') && Math.abs(st.pan) > 10) {
      issues.push(`${src.name}은(는) 중앙에 둔다. ${src.id === 'bass' ? '저음은 양쪽 스피커가 함께 내야 예배당 어디에서나 고르게 들린다.' : '회중이 어느 자리에서나 같은 크기로 들어야 하는 소리다.'}`);
    }
  });

  return issues;
}

export default function MixBalanceSimulator() {
  const [mix, setMix] = useState<Mix>(() => clone(PRESETS[0].mix));
  const [preset, setPreset] = useState('messy');
  const [quiet, setQuiet] = useState(false);

  const update = (id: SourceId, patch: Partial<SourceState>) => {
    setMix((prev) => ({ ...prev, [id]: { ...prev[id], ...patch } }));
  };

  const applyPreset = (id: string) => {
    const found = PRESETS.find((p) => p.id === id);
    if (!found) return;
    setMix(clone(found.mix));
    setPreset(id);
    setQuiet(id === 'sermon');
  };

  const anySolo = SOURCES.some((src) => mix[src.id].solo);
  const heard = (id: SourceId) => audible(mix[id]) && (!anySolo || mix[id].solo);
  const issues = diagnose(mix, quiet);

  return (
    <div
      id="sim-mix-balance"
      data-simulator-id="mix-balance"
      className="my-8 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4 sm:p-6 shadow-xs text-[var(--ink)] leading-normal"
    >
      <div className="mb-3 border-b border-[var(--border)] pb-3">
        <div className="flex items-center gap-2">
          <span className="font-mono-num rounded-md bg-[var(--accent-soft)] px-2 py-0.5 text-[11px] font-bold text-[var(--accent)]">
            MIX LAB
          </span>
          <h3 style={{ margin: 0 }} className="m-0 text-lg font-bold">찬양팀 믹스 밸런스 & 패닝 스튜디오</h3>
        </div>
        <div className="m-0 mt-1 text-xs text-[var(--ink-muted)]">
          각 소스의 볼륨과 패닝을 바꾸면 사운드 스테이지 그림과 밸런스 진단이 바로 갱신된다. 소리는 나지 않으며 화면으로 연습하는 도구다.
        </div>
      </div>

      <div className="mb-3 flex flex-wrap gap-1.5">
        {PRESETS.map((p) => (
          <button
            key={p.id}
            type="button"
            onClick={() => applyPreset(p.id)}
            aria-pressed={preset === p.id}
            className={`rounded-lg border px-2.5 py-1.5 text-xs font-medium ${
              preset === p.id
                ? 'border-[var(--accent)] bg-[var(--accent-soft)] font-semibold text-[var(--accent)]'
                : 'border-[var(--border)] bg-[var(--bg)] text-[var(--ink-muted)]'
            }`}
          >
            {p.name}
          </button>
        ))}
        <label className="ml-auto flex items-center gap-1.5 text-xs text-[var(--ink-muted)]">
          <input type="checkbox" checked={quiet} onChange={(e) => setQuiet(e.target.checked)} />
          말씀·기도 반주 기준으로 진단
        </label>
      </div>

      {/* 2D 사운드 스테이지 */}
      <svg viewBox="0 0 600 280" className="mb-3 h-auto w-full rounded-xl border border-[var(--border)] bg-[var(--bg)]" role="img" aria-label="사운드 스테이지: 가로는 좌우 위치, 세로는 주파수 높이, 원 크기는 볼륨">
        <line x1="300" y1="20" x2="300" y2="260" stroke="var(--border)" strokeDasharray="4 4" />
        <line x1="175" y1="20" x2="175" y2="260" stroke="var(--border)" strokeDasharray="2 6" />
        <line x1="425" y1="20" x2="425" y2="260" stroke="var(--border)" strokeDasharray="2 6" />
        <text x="50" y="272" fontSize="11" fill="var(--ink-muted)">◀ 왼쪽(L)</text>
        <text x="300" y="272" fontSize="11" textAnchor="middle" fill="var(--ink-muted)">중앙</text>
        <text x="550" y="272" fontSize="11" textAnchor="end" fill="var(--ink-muted)">오른쪽(R) ▶</text>
        <text x="8" y="18" fontSize="11" fill="var(--ink-muted)">↑ 고음</text>
        <text x="8" y="252" fontSize="11" fill="var(--ink-muted)">↓ 저음</text>
        {SOURCES.map((src) => {
          const st = mix[src.id];
          const on = heard(src.id);
          const x = 300 + st.pan * 2.5;
          const r = Math.max(8, 8 + (st.level + 40) * 0.8);
          return (
            <g key={src.id} opacity={on ? 1 : 0.2}>
              <circle cx={x} cy={src.height} r={r} fill={src.color} fillOpacity="0.35" stroke={src.color} strokeWidth="2" />
              <text x={x} y={src.height + 4} fontSize="11" fontWeight="700" textAnchor="middle" fill="var(--ink)">
                {src.name}
              </text>
            </g>
          );
        })}
      </svg>

      {/* 소스 컨트롤 */}
      <div className="mb-3 grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
        {SOURCES.map((src) => {
          const st = mix[src.id];
          return (
            <div key={src.id} className="rounded-xl border border-[var(--border)] bg-[var(--bg)] p-3" style={{ borderTop: `3px solid ${src.color}` }}>
              <div className="mb-1.5 flex items-center justify-between gap-1">
                <span className="text-xs font-bold">
                  {src.name}
                  <span className="font-mono-num ml-1 text-[10px] font-medium text-[var(--ink-muted)]">{src.band}</span>
                </span>
                <span className="flex gap-1">
                  <button
                    type="button"
                    aria-pressed={st.solo}
                    aria-label={`${src.name} 솔로`}
                    onClick={() => update(src.id, { solo: !st.solo })}
                    className={`h-6 w-6 rounded text-[11px] font-bold ${st.solo ? 'bg-[var(--amber)] text-white' : 'bg-[var(--surface-subtle)]'}`}
                  >
                    S
                  </button>
                  <button
                    type="button"
                    aria-pressed={st.mute}
                    aria-label={`${src.name} 뮤트`}
                    onClick={() => update(src.id, { mute: !st.mute })}
                    className={`h-6 w-6 rounded text-[11px] font-bold ${st.mute ? 'bg-[var(--danger)] text-white' : 'bg-[var(--surface-subtle)]'}`}
                  >
                    M
                  </button>
                </span>
              </div>
              <label className="block text-[11px] text-[var(--ink-muted)]">
                볼륨 <span className="font-mono-num font-semibold text-[var(--ink)]">{st.level <= OFF ? '-∞' : `${st.level > 0 ? '+' : ''}${st.level} dB`}</span>
                <input type="range" min={OFF} max={6} value={st.level} onChange={(e) => update(src.id, { level: Number(e.target.value) })} className="studio-slider w-full" />
              </label>
              <label className="block text-[11px] text-[var(--ink-muted)]">
                패닝 <span className="font-mono-num font-semibold text-[var(--ink)]">{st.pan === 0 ? 'C' : st.pan < 0 ? `L${-st.pan}` : `R${st.pan}`}</span>
                <input type="range" min={-100} max={100} step={5} value={st.pan} onChange={(e) => update(src.id, { pan: Number(e.target.value) })} className="studio-slider w-full" />
              </label>
            </div>
          );
        })}
      </div>

      {/* 진단 */}
      <div role="status" className={`rounded-xl px-4 py-3 text-xs leading-relaxed ${issues.length ? 'bg-[var(--amber-soft)]' : 'bg-[var(--accent-soft)]'}`}>
        {issues.length === 0 ? (
          <div className="flex items-center gap-2 font-bold text-[var(--accent)]">
            <CheckCircle2 className="h-4 w-4 shrink-0" />
            {quiet ? '말씀과 기도를 받쳐 주는 반주 밸런스로 진단 기준을 통과했다.' : '보컬 중심 예배 믹스의 진단 기준을 통과했다.'}
          </div>
        ) : (
          <>
            <div className="mb-1 flex items-center gap-2 font-bold text-[var(--amber)]">
              <AlertTriangle className="h-4 w-4 shrink-0" /> 밸런스 진단 {issues.length}건
            </div>
            <div className="space-y-1">
              {issues.map((t) => (
                <div key={t}>• {t}</div>
              ))}
            </div>
          </>
        )}
        {anySolo && <div className="m-0 mt-1 text-[var(--ink-muted)]">SOLO는 듣고 확인하는 용도이며, 진단은 SOLO와 관계없이 전체 믹스를 기준으로 한다.</div>}
      </div>
    </div>
  );
}
