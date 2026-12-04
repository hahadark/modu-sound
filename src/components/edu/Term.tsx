import React, { useEffect, useRef, useState } from 'react';
import { getGlossaryTermById } from '../../data/glossary';
import { BookOpen, Sparkles, X } from 'lucide-react';

interface TermProps {
  id: string;
  children?: React.ReactNode;
}

export default function Term({ id, children }: TermProps) {
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLSpanElement>(null);
  const entry = getGlossaryTermById(id);

  useEffect(() => {
    if (!open) return;
    const onDocClick = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    document.addEventListener('mousedown', onDocClick);
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('mousedown', onDocClick);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [open]);

  if (!entry) {
    return <span>{children ?? id}</span>;
  }

  const handleAskAi = () => {
    setOpen(false);
    window.dispatchEvent(
      new CustomEvent('modu-sound:ask-ai', {
        detail: {
          mode: 'tutor',
          prompt: `‘${entry.term}(${entry.en})’ 개념을 교회 음향 초보자도 단번에 이해할 수 있도록 쉬운 비유와 예배 현장 예시로 설명해 주세요.`,
          selectedText: `${entry.term} (${entry.en})`,
        },
      }),
    );
  };

  return (
    <span ref={containerRef} className="relative inline-block">
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        className="cursor-pointer border-b border-dashed border-[var(--accent)] font-medium text-[var(--accent)] transition-colors hover:bg-[var(--accent-soft)] hover:rounded-sm px-0.5"
        aria-expanded={open}
      >
        {children ?? entry.term}
      </button>

      {open && (
        <span
          role="dialog"
          aria-label={`${entry.term} 용어 설명`}
          className="fixed left-4 right-4 bottom-20 z-50 sm:absolute sm:left-0 sm:right-auto sm:bottom-auto sm:top-full sm:mt-2 sm:w-80 rounded-xl border border-[var(--border)] bg-[var(--surface)] p-4 text-left shadow-xl"
        >
          <span className="flex items-start justify-between gap-2 mb-1.5">
            <span>
              <span className="block text-sm font-bold text-[var(--ink)]">{entry.term}</span>
              <span className="block font-mono-num text-[11px] text-[var(--ink-muted)]">{entry.en}</span>
            </span>
            <button
              type="button"
              onClick={() => setOpen(false)}
              className="rounded p-1 text-[var(--ink-muted)] hover:bg-[var(--surface-subtle)] hover:text-[var(--ink)]"
              aria-label="닫기"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </span>

          <span className="block text-[13px] leading-relaxed text-[var(--ink)] mb-2.5">
            {entry.shortDef}
          </span>

          {entry.behringerNote && (
            <span className="block rounded-lg bg-[var(--amber-soft)] px-2.5 py-2 text-[12px] leading-relaxed text-[var(--ink)] mb-3">
              <strong className="text-[var(--amber)]">베링거 팁:</strong> {entry.behringerNote}
            </span>
          )}

          <span className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleAskAi}
              className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg bg-[var(--accent)] px-2.5 py-1.5 text-xs font-semibold text-white transition hover:bg-[var(--accent-hover)]"
            >
              <Sparkles className="h-3.5 w-3.5" />
              AI 팀장에게 더 쉽게 물어보기
            </button>
            <a
              href={`/glossary#${entry.id}`}
              className="inline-flex items-center gap-1 rounded-lg border border-[var(--border)] px-2.5 py-1.5 text-xs font-medium text-[var(--ink)] hover:bg-[var(--surface-subtle)]"
            >
              <BookOpen className="h-3.5 w-3.5" />
              사전
            </a>
          </span>
        </span>
      )}
    </span>
  );
}
