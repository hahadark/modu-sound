import { useMemo, useState } from 'react';
import { ArrowRight, Search, Sparkles } from 'lucide-react';
import {
  GLOSSARY_CATEGORIES,
  GLOSSARY_TERMS,
  type GlossaryCategory,
} from '../../data/glossary';
import { getLessonBySlug } from '../../data/curriculum';

export default function GlossaryExplorer() {
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState<GlossaryCategory | '전체'>('전체');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return GLOSSARY_TERMS.filter((t) => {
      if (category !== '전체' && t.category !== category) return false;
      if (!q) return true;
      const hay = `${t.term} ${t.en} ${t.category} ${t.shortDef} ${t.detail} ${t.behringerNote}`.toLowerCase();
      return hay.includes(q);
    });
  }, [category, query]);

  const askAiAbout = (term: string, en: string) => {
    window.dispatchEvent(
      new CustomEvent('modu-sound:ask-ai', {
        detail: {
          mode: 'tutor',
          prompt: `‘${term} (${en})’ 용어를 초보 교회 음향 봉사자도 단번에 감이 오도록 쉬운 비유와 베링거 X32 적용 예시로 설명해 주세요.`,
          selectedText: `${term} (${en})`,
        },
      }),
    );
  };

  return (
    <div>
      {/* 검색 & 카테고리 필터 */}
      <div className="mb-6 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4 sm:p-5">
        <div className="relative mb-3.5">
          <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[var(--ink-muted)]" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="용어 이름, 영문 약어(dBFS, HPF, RTA, SOF…), 설명으로 실시간 검색"
            className="w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] py-2.5 pr-4 pl-10 text-sm text-[var(--ink)] placeholder:text-[var(--ink-muted)] focus:border-[var(--accent)] focus:outline-none"
          />
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            onClick={() => setCategory('전체')}
            className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
              category === '전체'
                ? 'bg-[var(--accent)] text-white'
                : 'border border-[var(--border)] bg-[var(--bg)] text-[var(--ink-muted)] hover:text-[var(--ink)]'
            }`}
          >
            전체 ({GLOSSARY_TERMS.length})
          </button>
          {GLOSSARY_CATEGORIES.map((cat) => {
            const count = GLOSSARY_TERMS.filter((t) => t.category === cat).length;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => setCategory(cat)}
                className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                  category === cat
                    ? 'bg-[var(--accent)] text-white'
                    : 'border border-[var(--border)] bg-[var(--bg)] text-[var(--ink-muted)] hover:text-[var(--ink)]'
                }`}
              >
                {cat} ({count})
              </button>
            );
          })}
        </div>
      </div>

      <p className="mb-4 text-xs text-[var(--ink-muted)]">
        총 <strong className="font-mono-num text-[var(--ink)]">{filtered.length}</strong>개의 용어가 표시됩니다.
      </p>

      {/* 용어 카드 그리드 */}
      {filtered.length === 0 ? (
        <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-10 text-center">
          <p className="m-0 text-sm font-semibold text-[var(--ink)]">검색어와 일치하는 용어가 없습니다.</p>
          <p className="m-0 mt-1 text-xs text-[var(--ink-muted)]">다른 키워드로 찾거나 AI 음향 팀장에게 직접 물어보세요.</p>
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {filtered.map((item) => {
            const lesson = getLessonBySlug(item.relatedLessonSlug);
            return (
              <article
                key={item.id}
                id={item.id}
                className="scroll-mt-24 flex flex-col justify-between rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5 transition hover:border-[var(--accent)]/45"
              >
                <div>
                  <div className="mb-2 flex items-start justify-between gap-2">
                    <div>
                      <h2 className="m-0 text-base font-bold text-[var(--ink)]">{item.term}</h2>
                      <p className="font-mono-num m-0 text-xs text-[var(--ink-muted)]">{item.en}</p>
                    </div>
                    <span className="shrink-0 rounded-full bg-[var(--surface-subtle)] px-2.5 py-0.5 text-[11px] font-semibold text-[var(--ink-muted)]">
                      {item.category}
                    </span>
                  </div>

                  <p className="mb-2 text-sm font-medium leading-relaxed text-[var(--ink)]">
                    {item.shortDef}
                  </p>
                  <p className="mb-3 text-xs leading-relaxed text-[var(--ink-muted)]">{item.detail}</p>

                  {item.behringerNote && (
                    <div className="mb-3.5 rounded-xl bg-[var(--amber-soft)]/80 px-3 py-2 text-xs leading-relaxed text-[var(--ink)]">
                      <strong className="text-[var(--amber)]">베링거 팁:</strong> {item.behringerNote}
                    </div>
                  )}
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[var(--border)] pt-3">
                  <button
                    type="button"
                    onClick={() => askAiAbout(item.term, item.en)}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-[var(--accent-soft)] px-2.5 py-1.5 text-xs font-semibold text-[var(--accent)] transition hover:bg-[var(--accent)] hover:text-white"
                  >
                    <Sparkles className="h-3.5 w-3.5" />
                    AI 팀장에게 더 쉽게 묻기
                  </button>

                  {lesson && (
                    <a
                      href={lesson.ready ? `/lessons/${lesson.slug}` : `/curriculum#${lesson.moduleId}`}
                      className="inline-flex items-center gap-1 text-xs font-medium text-[var(--ink-muted)] hover:text-[var(--accent)]"
                    >
                      <span>{lesson.id.toUpperCase()} {lesson.ready ? '강의 보기' : '(예정)'}</span>
                      <ArrowRight className="h-3 w-3" />
                    </a>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
