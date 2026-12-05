import { useEffect, useState } from 'react';
import { CheckSquare, Printer, RotateCcw, Square } from 'lucide-react';
import { SUNDAY_CHECKLIST } from '../../data/checklist';

const STORAGE_KEY = 'modu-sound:sunday-checklist';

export default function ChecklistApp() {
  const [checked, setChecked] = useState<Record<string, boolean>>({});

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (raw) setChecked(JSON.parse(raw));
    } catch {
      // ignore
    }
  }, []);

  const toggle = (id: string) => {
    setChecked((prev) => {
      const next = { ...prev, [id]: !prev[id] };
      try {
        window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
      } catch {
        // ignore
      }
      return next;
    });
  };

  const resetAll = () => {
    setChecked({});
    try {
      window.localStorage.removeItem(STORAGE_KEY);
    } catch {
      // ignore
    }
  };

  const totalItems = SUNDAY_CHECKLIST.reduce((acc, s) => acc + s.items.length, 0);
  const doneItems = Object.values(checked).filter(Boolean).length;

  return (
    <div>
      {/* 상단 액션 바 (인쇄 시 숨김) */}
      <div className="no-print mb-6 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4">
        <div className="flex items-center gap-3">
          <div className="font-mono-num rounded-xl bg-[var(--accent-soft)] px-3 py-1.5 text-sm font-bold text-[var(--accent)]">
            {doneItems} / {totalItems} 점검 완료
          </div>
          <span className="text-xs text-[var(--ink-muted)] hidden sm:inline">
            주일마다 화면에서 체크하거나, A4로 인쇄해 방송실 콘솔 옆에 붙여 두고 쓴다.
          </span>
        </div>

        <div className="flex items-center gap-2">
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
            className="inline-flex items-center gap-1.5 rounded-xl bg-[var(--accent)] px-4 py-2 text-xs font-semibold text-white hover:bg-[var(--accent-hover)]"
          >
            <Printer className="h-3.5 w-3.5" />
            A4 인쇄하기
          </button>
        </div>
      </div>

      {/* 인쇄 전용 헤더 */}
      <div className="print-only hidden mb-4 border-b-2 border-slate-800 pb-2">
        <div className="flex items-baseline justify-between">
          <h1 className="m-0 text-xl font-bold">모두의 음향교실 — 주일 예배 방송실 표준 체크리스트</h1>
          <span className="text-xs">날짜: 20__년 __월 __일 / 담당자: ____________</span>
        </div>
      </div>

      {/* 섹션 목록 */}
      <div className="space-y-5">
        {SUNDAY_CHECKLIST.map((section) => (
          <section
            key={section.id}
            className="print-card rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5"
          >
            <div className="mb-3 flex flex-wrap items-baseline justify-between gap-2 border-b border-[var(--border)] pb-2.5">
              <div>
                <h2 className="m-0 text-base font-bold text-[var(--ink)]">{section.phase}</h2>
                <p className="m-0 mt-0.5 text-xs text-[var(--ink-muted)]">{section.description}</p>
              </div>
              <span className="font-mono-num rounded-md bg-[var(--surface-subtle)] px-2.5 py-0.5 text-xs font-semibold text-[var(--accent)]">
                {section.timing}
              </span>
            </div>

            <ul className="m-0 list-none space-y-2.5 p-0">
              {section.items.map((item) => {
                const isDone = Boolean(checked[item.id]);
                return (
                  <li key={item.id}>
                    <button
                      type="button"
                      onClick={() => toggle(item.id)}
                      className={`flex w-full items-start gap-3 rounded-xl border px-3.5 py-2.5 text-left transition ${
                        isDone
                          ? 'border-emerald-600/35 bg-emerald-50/60 dark:bg-emerald-950/20'
                          : item.critical
                            ? 'border-[var(--amber)]/35 bg-[var(--amber-soft)]/35 hover:border-[var(--accent)]/50'
                            : 'border-[var(--border)]/80 bg-[var(--bg)]/50 hover:border-[var(--accent)]/50'
                      }`}
                    >
                      <span className="mt-0.5 shrink-0 text-[var(--accent)]">
                        {isDone ? (
                          <CheckSquare className="h-4.5 w-4.5 text-emerald-600 dark:text-emerald-400" />
                        ) : (
                          <Square className="h-4.5 w-4.5 text-[var(--ink-muted)]" />
                        )}
                      </span>
                      <span className="flex-1">
                        <span
                          className={`block text-sm leading-snug ${
                            isDone ? 'line-through text-[var(--ink-muted)]' : 'font-medium text-[var(--ink)]'
                          }`}
                        >
                          {item.critical && !isDone && (
                            <span className="mr-1.5 inline-block rounded bg-[var(--danger)] px-1.5 py-0.5 align-middle text-[10px] font-bold text-white">
                              필수
                            </span>
                          )}
                          {item.text}
                        </span>
                        {item.tip && (
                          <span className="mt-1 block text-xs text-[var(--ink-muted)]">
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
        ))}
      </div>

      {/* 인쇄용 하단 메모 칸 */}
      <div className="print-card mt-5 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5">
        <h3 className="m-0 mb-2 text-sm font-bold text-[var(--ink)]">오늘 방송실 특이사항 &amp; 다음 주 전달 메모</h3>
        <div className="space-y-4 pt-2">
          <div className="h-6 border-b border-dashed border-[var(--border)]" />
          <div className="h-6 border-b border-dashed border-[var(--border)]" />
          <div className="h-6 border-b border-dashed border-[var(--border)]" />
        </div>
      </div>
    </div>
  );
}
