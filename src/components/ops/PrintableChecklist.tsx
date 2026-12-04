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
    subtitle: '스피커를 보호하는 전원 투입 순서와 콘솔 기본 상태·송출 경로를 점검합니다.',
    items: [
      {
        id: 'p60-power',
        text: '전원 ON 절대 순서 준수: ① 무선 수신기·PC·스테이지박스 → ② 믹싱 콘솔 → ③ DSP → ④ 파워앰프/액티브 스피커(가장 마지막)',
        tip: '앰프를 켜기 전에 콘솔 Main LR 페이더가 -∞ 또는 0dB 이하인지 먼저 확인하세요.',
        critical: true,
      },
      {
        id: 'p60-x32-scene',
        text: '[X32/M32·WING] 주일 표준 Scene 불러오기 및 AES50 스테이지박스 초록불 동기화 확인',
        tip: '전날 외부 팀이나 토요 모임에서 바뀐 라우팅·EQ가 남지 않도록 기본 Scene을 로드합니다.',
        mixers: ['X32/M32', 'WING', '기타 디지털'],
      },
      {
        id: 'p60-xr18-wifi',
        text: '[XR18/X-Air] 외부 5GHz 공유기 유선 연결 확인, 태블릿 Mixing Station / X-Air Edit 접속 및 주일 Snapshot 불러오기',
        tip: '내장 Access Point 대신 외부 5GHz 공유기를 써야 성도 스마트폰 간섭으로 연결이 끊기지 않습니다.',
        mixers: ['XR18/X-Air'],
        critical: true,
      },
      {
        id: 'p60-analog-zero',
        text: '[아날로그 믹서] 모든 채널 Gain·EQ·Aux Send·팬텀파워(48V) 위치가 기본 마킹(테이프/사진)과 일치하는지 육안 점검',
        tip: '아날로그 콘솔은 Scene 저장이 없으므로 전주에 누가 돌려 놓은 Aux나 Pan 노브를 꼭 짚고 넘어가야 합니다.',
        mixers: ['아날로그 믹서'],
        critical: true,
      },
      {
        id: 'p60-battery',
        text: '무선 마이크(설교·사회·찬양) 배터리 전압 확인 및 새 배터리/완충 에네루프 교체',
        tip: '잔량 2칸 이하면 미련 없이 교체하고, 송신기 자체 Mute 잠금 여부도 함께 확인하세요.',
        critical: true,
      },
      {
        id: 'p60-phantom',
        text: '콘덴서 마이크(강대상 구즈넥·성가대) 채널 +48V 인가 확인 (반드시 Mute 상태에서 On/Off)',
      },
      {
        id: 'p60-stream-level',
        text: '유튜브 송출 PC(OBS) 오디오 입력 연결 및 테스트 음원으로 -18 ~ -12dBFS 레벨 확인',
        tip: 'Broadcast Bus 리미터 동작 여부와 캡처보드 중복 오디오 Mute 상태를 미리 확인합니다.',
        onlyWhenStreaming: true,
      },
    ],
  },
  {
    id: 'rehearsal-45',
    title: '2. 리허설·사운드체크 (45~15분 전)',
    timing: '45 ~ 15분 전',
    subtitle: '라인체크부터 게인 스테이징, 모니터, 하울링 예방, PC 영상 오디오까지 정리합니다.',
    items: [
      {
        id: 'r45-linecheck',
        text: '드럼 → 베이스 → 건반 → 기타 → 보컬 순으로 라인체크 (정상 신호 입력 및 좌우 패닝 확인)',
      },
      {
        id: 'r45-gain-digital',
        text: '[디지털 콘솔] 채널 게인 스테이징: 평소 연주/발성 시 -18dBFS(녹색 상단~노란색 첫 칸), 피크 -6dBFS 이하 확보',
        mixers: ['X32/M32', 'XR18/X-Air', 'WING', '기타 디지털'],
        critical: true,
      },
      {
        id: 'r45-gain-analog',
        text: '[아날로그 믹서] 채널 PFL(Solo) 버튼 눌러 마스터 미터 0dB(0VU) 부근으로 Gain 노브 맞추기',
        mixers: ['아날로그 믹서'],
        critical: true,
      },
      {
        id: 'r45-monitor',
        text: '무대 모니터(웨지/인이어) 밸런스 세팅 후 Sends on Fader(SOF) 반드시 해제 확인',
        tip: 'SOF가 켜진 채 예배가 시작되면 본당 볼륨을 조절하려다 모니터를 전부 틀어 놓는 사고가 납니다.',
      },
      {
        id: 'r45-ringout',
        text: '강대상·찬양 보컬 마이크 링잉아웃(Ringing Out) 점검 및 불필요한 100Hz 이하 저음 HPF 정리',
      },
      {
        id: 'r45-pc-audio',
        text: '영상·자막 PC(광고 영상·찬송 MR) 재생 테스트 및 60Hz 험 노이즈·립싱크 지연 여부 확인',
        critical: true,
      },
    ],
  },
  {
    id: 'during-worship',
    title: '3. 예배 진행 중 (운용)',
    timing: '예배 시작 ~ 축도',
    subtitle: '순서 전환 실수를 줄이고 예배당과 온라인 회중 모두가 말씀에 집중하도록 돕습니다.',
    items: [
      {
        id: 'w-pulpit-ready',
        text: '예배 시작 5분 전: Talkback 마이크 OFF, 설교자·사회자 마이크 테스트 및 주보 순서지 콘솔 옆 배치',
        critical: true,
      },
      {
        id: 'w-mutegroup-digital',
        text: '[디지털 콘솔] 찬양 → 설교/기도 전환 시 Mute Group으로 찬양팀·악기 채널 일괄 음소거 (설교 마이크 제외 확인)',
        mixers: ['X32/M32', 'XR18/X-Air', 'WING', '기타 디지털'],
        critical: true,
      },
      {
        id: 'w-mutegroup-analog',
        text: '[아날로그 믹서] 순서 전환 시 쓰지 않는 보컬·악기 채널 MUTE 버튼 수동 확인 및 예비 마이크 닫기',
        mixers: ['아날로그 믹서'],
        critical: true,
      },
      {
        id: 'w-online-mon',
        text: '유튜브 실시간 방송 헤드폰/스마트폰 모니터링 (무음, 찢어짐, 설교·찬양 음량 편차 확인)',
        onlyWhenStreaming: true,
      },
      {
        id: 'w-howling-ready',
        text: '하울링 대비: 설교자 동선·성가대 기립 시 페이더 위에 손 대기 (이상 공진 시 즉시 -3~-6dB 대응)',
      },
    ],
  },
  {
    id: 'wrap-up',
    title: '4. 예배 종료 및 정리',
    timing: '축도 후 15분',
    subtitle: '전원 차단 역순과 배터리·케이블 정리가 다음 주일 방송실 사고의 80%를 예방합니다.',
    items: [
      {
        id: 'e-power-off',
        text: '전원 OFF 역순 준수: ① 메인/모니터 파워앰프·액티브 스피커(가장 먼저!) → ② DSP → ③ 믹서(X32 Shutdown) → ④ 무선·PC',
        tip: 'X32/M32는 Setup → Global → Shutdown 실행 후 “Safe to power off” 문구를 보고 뒷면 스위치를 끄세요.',
        critical: true,
      },
      {
        id: 'e-wireless-off',
        text: '모든 무선 마이크 송신기 전원 끄기, 충전지 분리 후 충전기 거치 (알카라인 잔여량 분리 보관)',
      },
      {
        id: 'e-cable',
        text: '마이크·악기 케이블 오버-언더(8자 감기)로 꼬임 없이 감아 지정 고리에 걸기',
      },
      {
        id: 'e-cover',
        text: '변경된 Scene USB 백업(필요 시), 특이사항 인수인계 메모 기록 후 콘솔 먼지 덮개 덮기',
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
          <strong>{profile.streaming}</strong>)에 맞춘 점검 항목이 자동 표시됩니다. 브라우저에 체크 상태가 저장되며, A4 인쇄 시 방송실 벽면 부착용 1~2장 양식으로 깔끔하게 출력됩니다.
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
            <div>날짜: 202__년 __월 __일 (____예배)</div>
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
                              💡 {item.tip}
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
