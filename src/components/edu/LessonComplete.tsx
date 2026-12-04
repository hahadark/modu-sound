import { useEffect, useState } from 'react';
import { CheckCircle2, Circle } from 'lucide-react';
import { getCompletedLessons, setLessonCompleted } from '../../lib/storage';

interface LessonCompleteProps {
  slug: string;
  lessonTitle: string;
}

export default function LessonComplete({ slug, lessonTitle }: LessonCompleteProps) {
  const [completed, setCompleted] = useState(false);

  useEffect(() => {
    const sync = () => setCompleted(getCompletedLessons().includes(slug));
    sync();
    window.addEventListener('modu-sound:progress-changed', sync);
    return () => window.removeEventListener('modu-sound:progress-changed', sync);
  }, [slug]);

  const toggle = () => {
    const next = !completed;
    setLessonCompleted(slug, next);
    setCompleted(next);
  };

  return (
    <div
      className={`my-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4 rounded-2xl border p-5 transition ${
        completed
          ? 'border-emerald-600/40 bg-emerald-50/70 dark:border-emerald-500/35 dark:bg-emerald-950/25'
          : 'border-[var(--border)] bg-[var(--surface)]'
      }`}
    >
      <div className="flex items-start gap-3">
        {completed ? (
          <CheckCircle2 className="mt-0.5 h-6 w-6 shrink-0 text-emerald-600 dark:text-emerald-400" />
        ) : (
          <Circle className="mt-0.5 h-6 w-6 shrink-0 text-[var(--ink-muted)]" />
        )}
        <div>
          <p className="m-0 text-sm font-bold text-[var(--ink)]">
            {completed ? '이 강의를 마쳤습니다!' : '학습을 마치셨나요?'}
          </p>
          <p className="m-0 mt-0.5 text-xs text-[var(--ink-muted)]">
            {completed
              ? `‘${lessonTitle}’ 완료 기록이 브라우저에 저장되었습니다.`
              : '체크하면 전체 커리큘럼 진도율에 바로 반영됩니다.'}
          </p>
        </div>
      </div>

      <button
        type="button"
        onClick={toggle}
        className={`inline-flex shrink-0 items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold transition ${
          completed
            ? 'border border-emerald-600/40 bg-[var(--surface)] text-emerald-700 hover:bg-emerald-50 dark:text-emerald-300'
            : 'bg-[var(--accent)] text-white hover:bg-[var(--accent-hover)]'
        }`}
      >
        {completed ? '완료 취소' : '이 강의를 마쳤습니다'}
      </button>
    </div>
  );
}
