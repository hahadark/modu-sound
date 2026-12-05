import { useEffect, useRef, useState } from 'react';
import { CheckCircle2, HelpCircle, RotateCcw, XCircle } from 'lucide-react';
import { getActiveLearner, getQuizResult, saveQuizResult } from '../../lib/storage';

function currentLessonSlug(): string | null {
  return window.location.pathname.match(/^\/lessons\/([^/]+)/)?.[1] ?? null;
}

export interface QuizQuestion {
  question: string;
  options: string[];
  answerIndex: number;
  explanation: string;
}

interface QuizBlockProps {
  title?: string;
  questions: QuizQuestion[];
}

export default function QuizBlock({ title = '강의 이해도 확인 퀴즈', questions }: QuizBlockProps) {
  const [selected, setSelected] = useState<Record<number, number>>({});
  const [submitted, setSubmitted] = useState(false);

  // 화면에 반영한 저장 결과(학습자·시각). 바뀌었을 때만 다시 불러온다.
  const shown = useRef('');

  useEffect(() => {
    const slug = currentLessonSlug();
    if (!slug) return;
    const sync = () => {
      const learnerId = getActiveLearner().id;
      const saved = getQuizResult(slug);
      const key = `${learnerId}:${saved?.at ?? ''}`;
      if (key === shown.current) return;
      const switched = !shown.current.startsWith(`${learnerId}:`);
      shown.current = key;
      // 문항이 바뀐 예전 결과는 쓰지 않는다.
      const usable =
        saved &&
        saved.answers.length === questions.length &&
        saved.answers.every((a, i) => a < questions[i].options.length);
      if (usable) {
        setSelected(Object.fromEntries(saved.answers.map((a, i) => [i, a])));
        setSubmitted(true);
      } else if (switched) {
        setSelected({});
        setSubmitted(false);
      }
    };
    sync();
    window.addEventListener('modu-sound:progress-changed', sync);
    return () => window.removeEventListener('modu-sound:progress-changed', sync);
  }, [questions]);

  const handleSubmit = () => {
    setSubmitted(true);
    const slug = currentLessonSlug();
    if (!slug) return;
    const answers = questions.map((_, i) => selected[i]);
    saveQuizResult(slug, { answers, correct: correctCount, total: questions.length });
  };

  const answeredCount = Object.keys(selected).length;
  const correctCount = questions.reduce(
    (acc, q, idx) => (selected[idx] === q.answerIndex ? acc + 1 : acc),
    0,
  );

  const handleSelect = (qIdx: number, optIdx: number) => {
    if (submitted) return;
    setSelected((prev) => ({ ...prev, [qIdx]: optIdx }));
  };

  const handleReset = () => {
    setSelected({});
    setSubmitted(false);
  };

  return (
    <section className="my-10 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5 sm:p-7 shadow-xs">
      <div className="mb-5 flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border)] pb-4">
        <div className="flex items-center gap-2.5">
          <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-[var(--accent-soft)] text-[var(--accent)]">
            <HelpCircle className="h-4.5 w-4.5" />
          </span>
          <div>
            <h3 className="m-0 text-lg font-bold text-[var(--ink)]">{title}</h3>
            <p className="m-0 text-xs text-[var(--ink-muted)]">
              강의에서 다룬 원리를 예배 현장 상황에 적용해 점검하는 문항이다 ({questions.length}문항)
            </p>
          </div>
        </div>
        {submitted && (
          <div className="flex items-center gap-2">
            <span className="font-mono-num rounded-full bg-[var(--accent-soft)] px-3 py-1 text-sm font-bold text-[var(--accent)]">
              {correctCount} / {questions.length} 정답
            </span>
            <button
              type="button"
              onClick={handleReset}
              className="inline-flex items-center gap-1 rounded-lg border border-[var(--border)] px-2.5 py-1 text-xs font-medium text-[var(--ink-muted)] hover:bg-[var(--surface-subtle)] hover:text-[var(--ink)]"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              다시 풀기
            </button>
          </div>
        )}
      </div>

      <div className="space-y-6">
        {questions.map((q, qIdx) => {
          const userPick = selected[qIdx];
          const isCorrect = userPick === q.answerIndex;
          return (
            <div key={qIdx} className="rounded-xl border border-[var(--border)]/80 bg-[var(--bg)]/60 p-4">
              <p className="mb-3 text-[0.98rem] font-semibold text-[var(--ink)]">
                <span className="font-mono-num mr-1.5 text-[var(--accent)]">Q{qIdx + 1}.</span>
                {q.question}
              </p>
              <div className="space-y-2">
                {q.options.map((opt, optIdx) => {
                  const isPicked = userPick === optIdx;
                  const isRightOpt = optIdx === q.answerIndex;

                  let style =
                    'border-[var(--border)] bg-[var(--surface)] text-[var(--ink)] hover:border-[var(--accent)]/60';
                  if (submitted) {
                    if (isRightOpt) {
                      style =
                        'border-emerald-600/60 bg-emerald-50 text-emerald-950 dark:bg-emerald-950/40 dark:text-emerald-100';
                    } else if (isPicked && !isRightOpt) {
                      style =
                        'border-[var(--danger)]/60 bg-[var(--danger-soft)] text-[var(--ink)]';
                    } else {
                      style = 'border-[var(--border)] bg-[var(--surface)]/60 text-[var(--ink-muted)]';
                    }
                  } else if (isPicked) {
                    style =
                      'border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--ink)] font-medium';
                  }

                  return (
                    <button
                      key={optIdx}
                      type="button"
                      onClick={() => handleSelect(qIdx, optIdx)}
                      disabled={submitted}
                      className={`flex w-full items-start gap-2.5 rounded-lg border px-3.5 py-2.5 text-left text-sm transition ${style}`}
                    >
                      <span className="font-mono-num mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full border border-current/30 text-[11px] font-semibold">
                        {optIdx + 1}
                      </span>
                      <span className="flex-1 leading-relaxed">{opt}</span>
                      {submitted && isRightOpt && (
                        <CheckCircle2 className="h-4.5 w-4.5 shrink-0 text-emerald-600 dark:text-emerald-400" />
                      )}
                      {submitted && isPicked && !isRightOpt && (
                        <XCircle className="h-4.5 w-4.5 shrink-0 text-[var(--danger)]" />
                      )}
                    </button>
                  );
                })}
              </div>

              {submitted && (
                <div
                  className={`mt-3 rounded-lg px-3.5 py-2.5 text-xs leading-relaxed ${
                    isCorrect
                      ? 'bg-emerald-50/90 text-emerald-950 dark:bg-emerald-950/35 dark:text-emerald-100'
                      : 'bg-[var(--amber-soft)] text-[var(--ink)]'
                  }`}
                >
                  <strong className="mr-1.5">{isCorrect ? '정답.' : '해설:'}</strong>
                  {q.explanation}
                </div>
              )}
            </div>
          );
        })}
      </div>

      {!submitted && (
        <div className="mt-5 flex items-center justify-between gap-3">
          <span className="text-xs text-[var(--ink-muted)]">
            {answeredCount} / {questions.length}문항 선택됨
          </span>
          <button
            type="button"
            onClick={handleSubmit}
            disabled={answeredCount < questions.length}
            className="rounded-lg bg-[var(--accent)] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[var(--accent-hover)] disabled:cursor-not-allowed disabled:opacity-45"
          >
            정답 확인하기
          </button>
        </div>
      )}
    </section>
  );
}
