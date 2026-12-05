import { useEffect, useMemo, useState } from 'react';
import {
  CheckSquare,
  Printer,
  RotateCcw,
  Sliders,
  Square,
} from 'lucide-react';
import {
  DEFAULT_CHURCH_PROFILE,
  getChurchProfile,
  type ChurchProfile,
  type MixerType,
} from '../../lib/storage';

const CHECKLIST_STORAGE_KEY = 'modu-sound:ops-checklist';

interface ChecklistEntry {
  id: string;
  text: string;
  tip?: string;
  critical?: boolean;
  /** 특정 믹서 또는 송출 여부에 따른 조건부 표시 */
  mixers?: MixerType[];
  onlyWhenStreaming?: boolean;
}

interface ChecklistPhase {
  id: string;
  title: string;
  timing: string;
  subtitle: string;
  items: ChecklistEntry[];
}

const CHECKLIST_PHASES: ChecklistPhase[] = [
  {
    id: 'pre-60',
    title: '1. 예배 60분 전 (전원·장비 점검)',
    timing: '예배 60분 전',
    subtitle: '스피커를 보호하는 순서로 전원을 켜고, 콘솔의 기본 상태와 송출 경로를 점검한다.',
    items: [
      {
        id: 'p60-power',
        text: '전원은 ① 무선 수신기·PC·스테이지박스 → ② 믹싱 콘솔 → ③ DSP → ④ 파워앰프·액티브 스피커 순서로 켠다. 앰프와 액티브 스피커는 맨 마지막이다.',
        tip: '앰프를 켜기 전에 콘솔의 메인 LR 페이더와 앰프 볼륨이 내려가 있는지 먼저 확인한다.',
        critical: true,
      },
      {
        id: 'p60-x32-scene',
        text: '[X32/M32·WING] 주일 기본 씬(Scene)을 불러오고, 스테이지박스를 쓰면 연결 상태를 확인한다.',
        tip: '주중에 다른 모임이 바꿔 둔 라우팅이나 EQ가 남지 않도록 기본 씬을 불러온다.',
        mixers: ['X32/M32', 'WING', '기타 디지털'],
      },
      {
        id: 'p60-xr18-wifi',
        text: '[XR18/X-Air] 외부 공유기의 유선 연결을 확인하고, 태블릿의 X AIR Edit이나 Mixing Station으로 접속해 주일 스냅샷을 불러온다.',
        tip: 'XR18의 내장 무선은 2.4GHz 대역이어서 스마트폰과 주변 무선 신호가 많은 예배 시간에 연결이 불안정해지기 쉽다. 외부 공유기를 이더넷 단자에 유선으로 연결하고 5GHz로 접속하는 편이 안정적이다.',
        mixers: ['XR18/X-Air'],
        critical: true,
      },
      {
        id: 'p60-analog-zero',
        text: '[아날로그 믹서] 모든 채널의 게인, EQ, Aux 전송, 48V 스위치 위치가 기본 표시(테이프나 사진)와 같은지 눈으로 확인한다.',
        tip: '아날로그 콘솔에는 씬 저장 기능이 없으므로, 지난주에 다른 사람이 돌려 놓은 Aux나 Pan 노브가 없는지 하나씩 확인한다.',
        mixers: ['아날로그 믹서'],
        critical: true,
      },
      {
        id: 'p60-battery',
        text: '무선 마이크(설교·사회·찬양)의 배터리 잔량을 확인하고 새 배터리나 완충한 충전지로 바꾼다.',
        tip: '잔량 표시가 2칸 이하이면 바꾸는 것을 기준으로 삼는다. 송신기 자체의 뮤트나 잠금 상태도 함께 확인한다.',
        critical: true,
      },
      {
        id: 'p60-phantom',
        text: '콘덴서 마이크(강대상 구즈넥·성가대) 채널의 +48V를 확인한다. 48V는 채널을 뮤트한 상태에서 켜고 끈다.',
      },
      {
        id: 'p60-stream-level',
        text: '유튜브 송출 PC(OBS)의 오디오 입력 연결을 확인하고, 테스트 음원으로 평균 레벨이 대략 -18~-12dB에 오는지 본다.',
        tip: '방송용 버스의 리미터가 동작하는지, 캡처보드 오디오처럼 중복되는 입력이 OBS에서 음소거되어 있는지 미리 확인한다.',
        onlyWhenStreaming: true,
      },
    ],
  },
  {
    id: 'rehearsal-45',
    title: '2. 리허설·사운드체크 (45~15분 전)',
    timing: '45 ~ 15분 전',
    subtitle: '라인 체크, 게인, 모니터, 하울링 여유, PC 영상 오디오를 차례로 점검한다.',
    items: [
      {
        id: 'r45-linecheck',
        text: '드럼 → 베이스 → 건반 → 기타 → 보컬 순서로 라인 체크를 하며 신호가 제대로 들어오는지와 좌우 패닝을 확인한다.',
      },
      {
        id: 'r45-gain-digital',
        text: '[디지털 콘솔] 채널 게인을 맞춘다. 평소 연주와 말소리는 대략 -18dBFS, 큰 피크는 -6dBFS 안팎이 출발점이다.',
        mixers: ['X32/M32', 'XR18/X-Air', 'WING', '기타 디지털'],
        critical: true,
      },
      {
        id: 'r45-gain-analog',
        text: '[아날로그 믹서] 채널의 PFL(Solo) 버튼을 누르고, 마스터 미터가 0dB(0VU) 부근을 가리키도록 게인 노브를 맞춘다.',
        mixers: ['아날로그 믹서'],
        critical: true,
      },
      {
        id: 'r45-monitor',
        text: '무대 모니터(웨지·인이어) 밸런스를 맞춘 뒤 Sends on Fader(SOF)가 꺼져 있는지 확인한다.',
        tip: 'SOF가 켜진 채 예배가 시작되면 본당 음량을 조절하려던 페이더가 모니터 전송을 바꾼다.',
      },
      {
        id: 'r45-ringout',
        text: '강대상과 찬양 보컬 마이크의 하울링 여유를 링잉아웃(Ringing Out)으로 점검하고, 채널마다 HPF가 소스에 맞게 걸려 있는지 확인한다.',
      },
      {
        id: 'r45-pc-audio',
        text: '영상·자막 PC(광고 영상, 찬송 반주 음원)를 재생해 보고 60Hz 험이 섞이지 않는지, 입 모양과 소리가 어긋나지 않는지 확인한다.',
        critical: true,
      },
    ],
  },
  {
    id: 'during-worship',
    title: '3. 예배 진행 중 (운용)',
    timing: '예배 시작 ~ 축도',
    subtitle: '순서가 바뀔 때의 실수를 줄여 예배당과 온라인의 회중이 예배에 집중할 수 있게 한다.',
    items: [
      {
        id: 'w-pulpit-ready',
        text: '예배 5분 전: 토크백 마이크를 끄고, 설교자·사회자 마이크를 확인하고, 예배 순서지를 콘솔 옆에 둔다.',
        critical: true,
      },
      {
        id: 'w-mutegroup-digital',
        text: '[디지털 콘솔] 찬양에서 설교나 기도로 넘어갈 때 뮤트 그룹으로 찬양팀·악기 채널을 한꺼번에 끈다. 설교 마이크가 그 그룹에 들어 있지 않은지 미리 확인한다.',
        mixers: ['X32/M32', 'XR18/X-Air', 'WING', '기타 디지털'],
        critical: true,
      },
      {
        id: 'w-mutegroup-analog',
        text: '[아날로그 믹서] 순서가 바뀔 때 쓰지 않는 보컬·악기 채널의 MUTE 버튼을 하나씩 누르고 예비 마이크도 닫는다.',
        mixers: ['아날로그 믹서'],
        critical: true,
      },
      {
        id: 'w-online-mon',
        text: '헤드폰이나 스마트폰으로 유튜브 방송을 들으며 소리가 끊기거나 찌그러지지 않는지, 설교와 찬양의 음량 차이가 크지 않은지 확인한다.',
        onlyWhenStreaming: true,
      },
      {
        id: 'w-howling-ready',
        text: '설교자가 움직이거나 성가대가 일어설 때에는 해당 페이더에 손을 올려 두고, 하울링 조짐이 들리면 바로 3~6dB 내린다.',
      },
    ],
  },
  {
    id: 'wrap-up',
    title: '4. 예배 종료 및 정리',
    timing: '축도 후 15분',
    subtitle: '켤 때의 역순으로 전원을 끄고, 배터리와 케이블을 정리해 다음 주일의 사고를 줄인다.',
    items: [
      {
        id: 'e-power-off',
        text: '전원은 ① 메인·모니터 파워앰프와 액티브 스피커 → ② DSP → ③ 믹서 → ④ 무선 수신기·PC 순서로 끈다. 앰프를 가장 먼저 끈다.',
        tip: '믹서를 끄기 전에 앰프와 액티브 스피커가 모두 꺼졌는지 확인한다. 바꾼 설정을 다음 주에도 쓰려면 끄기 전에 씬으로 저장해 둔다.',
        critical: true,
      },
      {
        id: 'e-wireless-off',
        text: '무선 마이크 송신기를 모두 끄고 충전지는 빼서 충전기에 꽂는다. 알카라인 전지도 송신기에서 빼 두어 누액을 막는다.',
      },
      {
        id: 'e-cable',
        text: '마이크·악기 케이블을 오버-언더(8자) 방식으로 꼬이지 않게 감아 정해진 고리에 건다.',
      },
      {
        id: 'e-cover',
        text: '바뀐 씬은 필요하면 USB에 백업하고, 특이사항을 인수인계 메모에 적은 뒤 콘솔 덮개를 덮는다.',
      },
    ],
  },
];

export default function PrintableChecklist() {
  const [profile, setProfile] = useState<ChurchProfile>(DEFAULT_CHURCH_PROFILE);
  const [checked, setChecked] = useState<Record<string, boolean>>({});

  useEffect(() => {
    setProfile(getChurchProfile());
    try {
      const raw = window.localStorage.getItem(CHECKLIST_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && typeof parsed === 'object') setChecked(parsed);
      }
    } catch {
      // ignore storage read error
    }

    const onProfileChanged = () => setProfile(getChurchProfile());
    window.addEventListener('modu-sound:profile-changed', onProfileChanged);
    return () => window.removeEventListener('modu-sound:profile-changed', onProfileChanged);
  }, []);

  const visiblePhases = useMemo(() => {
    const isStreaming = profile.streaming !== '송출 안 함';
    return CHECKLIST_PHASES.map((phase) => ({
      ...phase,
      items: phase.items.filter((item) => {
        if (item.mixers && !item.mixers.includes(profile.mixer)) return false;
        if (item.onlyWhenStreaming && !isStreaming) return false;
        return true;
      }),
    }));
  }, [profile]);

  const totalItems = useMemo(
    () => visiblePhases.reduce((acc, p) => acc + p.items.length, 0),
    [visiblePhases],
  );

  const doneCount = useMemo(
    () =>
      visiblePhases.reduce(
        (acc, p) => acc + p.items.filter((it) => Boolean(checked[it.id])).length,
        0,
      ),
    [visiblePhases, checked],
  );

  const toggleItem = (id: string) => {
    setChecked((prev) => {
      const next = { ...prev, [id]: !prev[id] };
      try {
        window.localStorage.setItem(CHECKLIST_STORAGE_KEY, JSON.stringify(next));
      } catch {
        // ignore
      }
      return next;
    });
  };

  const resetAll = () => {
    setChecked({});
    try {
      window.localStorage.removeItem(CHECKLIST_STORAGE_KEY);
    } catch {
      // ignore
    }
  };

  const progressPct = totalItems > 0 ? Math.round((doneCount / totalItems) * 100) : 0;

  return (
    <div className="ops-checklist-root">
      <style>{`
        @media print {
          @page {
            size: A4 portrait;
            margin: 10mm 11mm;
          }
          .ops-checklist-root .print-hide-tip {
            display: none !important;
          }
          .ops-checklist-root .print-compact-card {
            padding: 10px 12px !important;
            margin-bottom: 8px !important;
            break-inside: avoid;
            border: 1px solid #cbd5e1 !important;
            background: #ffffff !important;
            box-shadow: none !important;
          }
          .ops-checklist-root .print-item-row {
            padding: 4px 6px !important;
            border: none !important;
            border-bottom: 1px dashed #e2e8f0 !important;
            border-radius: 0 !important;
            background: transparent !important;
          }
        }
      `}</style>

      {/* 상단 컨트롤 & 프로필 연동 배너 (인쇄 시 숨김) */}
      <div className="no-print mb-6 space-y-3 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4 sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2.5">
            <span className="font-mono-num rounded-xl bg-[var(--accent-soft)] px-3 py-1.5 text-sm font-extrabold text-[var(--accent)]">
              {doneCount} / {totalItems} 점검 완료 ({progressPct}%)
            </span>
            <span className="rounded-lg border border-[var(--amber)]/35 bg-[var(--amber-soft)] px-2.5 py-1 text-xs font-bold text-[var(--amber)]">
              적용 믹서: {profile.mixer} · {profile.streaming}
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => window.dispatchEvent(new CustomEvent('modu-sound:open-profile'))}
              className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3 py-2 text-xs font-semibold text-[var(--ink)] hover:border-[var(--accent)]"
            >
              <Sliders className="h-3.5 w-3.5 text-[var(--accent)]" />
              교회 장비 변경
            </button>
            <button
              type="button"
              onClick={resetAll}
              className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--border)] px-3 py-2 text-xs font-medium text-[var(--ink-muted)] hover:bg-[var(--surface-subtle)] hover:text-[var(--ink)]"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              체크 초기화
            </button>
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[var(--accent)] px-4 py-2 text-xs font-bold text-white shadow-xs hover:bg-[var(--accent-hover)]"
            >
              <Printer className="h-3.5 w-3.5" />
              A4 인쇄하기
            </button>
          </div>
        </div>

        {/* 진행률 바 */}
        <div className="h-2 w-full overflow-hidden rounded-full bg-[var(--surface-subtle)]">
          <div
            className="h-full rounded-full bg-[var(--accent)] transition-all duration-300"
            style={{ width: `${progressPct}%` }}
          />
        </div>

        <p className="m-0 text-xs text-[var(--ink-muted)]">
          우리 교회 장비 프로필(<strong>{profile.mixer}</strong> / <strong>{profile.monitor}</strong> /{' '}
          <strong>{profile.streaming}</strong>)에 맞는 점검 항목만 표시된다. 체크 상태는 이 브라우저에 저장되며, A4로 인쇄하면 방송실 벽에 붙일 1~2장 분량의 양식이 나온다.
        </p>
      </div>

      {/* 인쇄 전용 헤더 */}
      <div className="print-only hidden mb-3 border-b-2 border-slate-800 pb-2">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <div>
            <h1 className="m-0 text-lg font-extrabold text-slate-900">
              주일 예배 방송실 표준 체크리스트
            </h1>
            <p className="m-0 text-[10pt] text-slate-600">
              장비 프로필: {profile.mixer} · {profile.monitor} · {profile.streaming}
            </p>
          </div>
          <div className="text-right text-[10pt] text-slate-700">
            <div>날짜: 20__년 __월 __일 (____예배)</div>
            <div>담당 봉사자: ___________________</div>
          </div>
        </div>
      </div>

      {/* 4단계 타임라인 체크리스트 */}
      <div className="space-y-4">
        {visiblePhases.map((phase) => {
          const phaseDone = phase.items.filter((it) => Boolean(checked[it.id])).length;
          return (
            <section
              key={phase.id}
              className="print-card print-compact-card rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4 sm:p-5"
            >
              <div className="mb-2.5 flex flex-wrap items-baseline justify-between gap-2 border-b border-[var(--border)] pb-2">
                <div>
                  <h2 className="m-0 text-base font-extrabold text-[var(--ink)]">{phase.title}</h2>
                  <p className="print-hide-tip m-0 mt-0.5 text-xs text-[var(--ink-muted)]">
                    {phase.subtitle}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <span className="no-print font-mono-num text-xs font-semibold text-[var(--ink-muted)]">
                    {phaseDone}/{phase.items.length}
                  </span>
                  <span className="font-mono-num rounded-md bg-[var(--surface-subtle)] px-2.5 py-0.5 text-xs font-bold text-[var(--accent)]">
                    {phase.timing}
                  </span>
                </div>
              </div>

              <ul className="m-0 list-none space-y-2 p-0">
                {phase.items.map((item) => {
                  const isDone = Boolean(checked[item.id]);
                  return (
                    <li key={item.id}>
                      <button
                        type="button"
                        onClick={() => toggleItem(item.id)}
                        className={`print-item-row flex w-full items-start gap-2.5 rounded-xl border px-3.5 py-2.5 text-left transition ${
                          isDone
                            ? 'border-emerald-600/35 bg-emerald-50/60 dark:bg-emerald-950/20'
                            : item.critical
                              ? 'border-[var(--amber)]/40 bg-[var(--amber-soft)]/35 hover:border-[var(--accent)]/60'
                              : 'border-[var(--border)]/80 bg-[var(--bg)]/50 hover:border-[var(--accent)]/60'
                        }`}
                      >
                        <span className="mt-0.5 shrink-0">
                          {isDone ? (
                            <CheckSquare className="h-4.5 w-4.5 text-emerald-600 dark:text-emerald-400" />
                          ) : (
                            <Square className="h-4.5 w-4.5 text-[var(--ink-muted)]" />
                          )}
                        </span>
                        <span className="flex-1">
                          <span
                            className={`block text-sm leading-snug ${
                              isDone
                                ? 'line-through text-[var(--ink-muted)]'
                                : 'font-medium text-[var(--ink)]'
                            }`}
                          >
                            {item.critical && (
                              <span className="mr-1.5 inline-block rounded bg-[var(--danger)] px-1.5 py-0.5 align-middle text-[10px] font-bold text-white">
                                필수
                              </span>
                            )}
                            {item.text}
                          </span>
                          {item.tip && (
                            <span className="print-hide-tip mt-1 block text-xs leading-relaxed text-[var(--ink-muted)]">
                              {item.tip}
                            </span>
                          )}
                        </span>
                      </button>
                    </li>
                  );
                })}
              </ul>
            </section>
          );
        })}
      </div>

      {/* 인쇄용 특이사항 & 인수인계 메모 칸 */}
      <div className="print-card print-compact-card mt-4 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4 sm:p-5">
        <div className="flex items-center justify-between gap-2">
          <h3 className="m-0 text-sm font-bold text-[var(--ink)]">
            방송실 특이사항 &amp; 다음 주 전달 메모 (단선·배터리·세팅 변경)
          </h3>
          <span className="print-only hidden text-[9pt] text-slate-500">
            전원 OFF 순서: 스피커/앰프 → DSP → 믹서 → 소스
          </span>
        </div>
        <div className="space-y-3 pt-2">
          <div className="h-5 border-b border-dashed border-[var(--border)]" />
          <div className="h-5 border-b border-dashed border-[var(--border)]" />
          <div className="h-5 border-b border-dashed border-[var(--border)]" />
        </div>
      </div>
    </div>
  );
}
