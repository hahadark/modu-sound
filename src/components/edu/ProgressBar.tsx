import { useEffect, useState } from 'react';
import { getCompletedLessons } from '../../lib/storage';
import { READY_LESSONS, TOTAL_LESSONS } from '../../data/curriculum';

interface ProgressBarProps {
  compact?: boolean;
}

export default function ProgressBar({ compact = false }: ProgressBarProps) {
  const [completedCount, setCompletedCount] = useState(0);

  useEffect(() => {
    const sync = () => setCompletedCount(getCompletedLessons().length);
    sync();
    window.addEventListener('modu-sound:progress-changed', sync);
    return () => window.removeEventListener('modu-sound:progress-changed', sync);
  }, []);

  const totalPct = Math.round((completedCount / TOTAL_LESSONS) * 100);
  const readyCount = READY_LESSONS.length;

  if (compact) {
    return (
      <div className="flex items-center gap-2.5">
        <div className="h-1.5 w-20 overflow-hidden rounded-full bg-[var(--border)]">
          <div
            className="h-full rounded-full bg-[var(--accent)] transition-all duration-300"
            style={{ width: `${Math.max(totalPct, completedCount > 0 ? 4 : 0)}%` }}
          />
        </div>
        <span className="font-mono-num text-xs font-medium text-[var(--ink-muted)]">
          {completedCount}/{TOTAL_LESSONS}강
        </span>
      </div>
    );
  }

  return (
    <div className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-4 sm:p-5">
      <div className="mb-2 flex flex-wrap items-baseline justify-between gap-2">
        <span className="text-sm font-bold text-[var(--ink)]">나의 학습 진도</span>
        <span className="font-mono-num text-xs text-[var(--ink-muted)]">
          <strong className="text-sm text-[var(--accent)]">{completedCount}</strong> / {TOTAL_LESSONS}강 완료
          <span className="ml-1.5 text-[11px]">({totalPct}%)</span>
        </span>
      </div>
      <div className="h-2.5 w-full overflow-hidden rounded-full bg-[var(--surface-subtle)]">
        <div
          className="h-full rounded-full bg-[var(--accent)] transition-all duration-500"
          style={{ width: `${totalPct}%` }}
        />
      </div>
      <p className="mt-2 mb-0 text-xs text-[var(--ink-muted)]">
        {completedCount === 0
          ? 'Module 0 첫 강의부터 차근차근 시작해 보세요. 브라우저에 자동으로 기록됩니다.'
          : completedCount >= readyCount
            ? '33강 전 과정을 완주하셨습니다! 12종 인터랙티브 랩과 AI 팀장으로 현장을 더 깊이 다듬어 보세요.'
            : `전체 ${TOTAL_LESSONS}강 중 ${TOTAL_LESSONS - completedCount}강이 남았습니다.`}
      </p>
    </div>
  );
}
