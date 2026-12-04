import { useEffect, useMemo, useRef, useState } from 'react';
import { AlertTriangle, BookOpen, FlaskConical, Search, Sparkles, X } from 'lucide-react';
import { LESSONS, MODULES } from '../../data/curriculum';
import { GLOSSARY_TERMS } from '../../data/glossary';
import { SIMULATORS } from '../simulators/registry';
import { EMERGENCY_CASES } from '../../data/emergency';

interface SearchResultItem {
  type: 'lesson' | 'glossary' | 'lab' | 'emergency';
  title: string;
  subtitle: string;
  href: string;
  badge: string;
  ready?: boolean;
}

export default function SearchModal() {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setOpen((prev) => !prev);
      } else if (e.key === 'Escape') {
        setOpen(false);
      }
    };
    const onOpen = () => setOpen(true);

    document.addEventListener('keydown', onKeyDown);
    window.addEventListener('modu-sound:open-search', onOpen);
    return () => {
      document.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('modu-sound:open-search', onOpen);
    };
  }, []);

  useEffect(() => {
    if (open) {
      window.setTimeout(() => inputRef.current?.focus(), 30);
    } else {
      setQuery('');
    }
  }, [open]);

  const results = useMemo<SearchResultItem[]>(() => {
    const q = query.trim().toLowerCase();

    if (!q) {
      return [
        ...LESSONS.filter((l) => l.ready).map((l) => ({
          type: 'lesson' as const,
          title: l.title,
          subtitle: l.subtitle,
          href: `/lessons/${l.slug}`,
          badge: l.id.toUpperCase(),
          ready: true,
        })),
        ...SIMULATORS.filter((s) => s.ready).map((s) => ({
          type: 'lab' as const,
          title: s.title,
          subtitle: s.subtitle,
          href: `/lab#sim-${s.id}`,
          badge: '시뮬레이터',
          ready: true,
        })),
      ];
    }

    const out: SearchResultItem[] = [];

    for (const l of LESSONS) {
      const mod = MODULES.find((m) => m.id === l.moduleId);
      const hay = `${l.id} ${l.title} ${l.subtitle} ${l.summary} ${l.behringerFocus} ${mod?.title ?? ''}`.toLowerCase();
      if (hay.includes(q)) {
        out.push({
          type: 'lesson',
          title: l.title,
          subtitle: l.ready ? l.subtitle : `[예정] ${l.subtitle}`,
          href: l.ready ? `/lessons/${l.slug}` : `/curriculum#${l.moduleId}`,
          badge: l.ready ? l.id.toUpperCase() : '예정 강의',
          ready: l.ready,
        });
      }
    }

    for (const t of GLOSSARY_TERMS) {
      const hay = `${t.term} ${t.en} ${t.category} ${t.shortDef} ${t.detail} ${t.behringerNote}`.toLowerCase();
      if (hay.includes(q)) {
        out.push({
          type: 'glossary',
          title: `${t.term} (${t.en})`,
          subtitle: t.shortDef,
          href: `/glossary#${t.id}`,
          badge: t.category,
        });
      }
    }

    for (const s of SIMULATORS) {
      const hay = `${s.title} ${s.subtitle} ${s.description} ${s.tags.join(' ')}`.toLowerCase();
      if (hay.includes(q)) {
        out.push({
          type: 'lab',
          title: s.title,
          subtitle: s.description,
          href: s.ready ? `/lab#sim-${s.id}` : '/lab',
          badge: s.ready ? '시뮬레이터' : '랩 예정',
        });
      }
    }

    for (const em of EMERGENCY_CASES) {
      const hay = `${em.title} ${em.symptom} ${em.threeSecondAction} ${em.behringerCheck}`.toLowerCase();
      if (hay.includes(q)) {
        out.push({
          type: 'emergency',
          title: em.title,
          subtitle: em.threeSecondAction,
          href: `/emergency#${em.id}`,
          badge: '응급실',
        });
      }
    }

    return out.slice(0, 18);
  }, [query]);

  if (!open) return null;

  return (
    <div
      className="no-print fixed inset-0 z-[75] flex items-start justify-center bg-black/50 px-4 pt-16 sm:pt-24 backdrop-blur-[2px]"
      onClick={() => setOpen(false)}
      role="dialog"
      aria-modal="true"
      aria-label="전체 검색"
    >
      <div
        className="w-full max-w-xl overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--surface)] shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center gap-2.5 border-b border-[var(--border)] px-4 py-3">
          <Search className="h-4.5 w-4.5 shrink-0 text-[var(--ink-muted)]" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="강의, 음향 용어(예: dBFS, 콤 필터링, X32), 응급 증상 검색…"
            className="flex-1 bg-transparent text-sm text-[var(--ink)] placeholder:text-[var(--ink-muted)] focus:outline-none"
          />
          <kbd className="font-mono-num hidden sm:inline-block rounded border border-[var(--border)] bg-[var(--bg)] px-1.5 py-0.5 text-[10px] text-[var(--ink-muted)]">
            ESC
          </kbd>
          <button
            type="button"
            onClick={() => setOpen(false)}
            className="rounded p-1 text-[var(--ink-muted)] hover:bg-[var(--surface-subtle)]"
            aria-label="검색 닫기"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="max-h-[60vh] overflow-y-auto p-2">
          {results.length === 0 ? (
            <div className="p-6 text-center">
              <p className="m-0 text-sm font-semibold text-[var(--ink)]">일치하는 검색 결과가 없습니다.</p>
              <p className="m-0 mt-1 text-xs text-[var(--ink-muted)]">
                ‘{query}’에 대해 AI 음향 팀장에게 바로 물어보시겠어요?
              </p>
              <button
                type="button"
                onClick={() => {
                  const q = query;
                  setOpen(false);
                  window.dispatchEvent(
                    new CustomEvent('modu-sound:ask-ai', {
                      detail: { mode: 'tutor', prompt: `${q}에 대해 교회 음향 관점에서 쉽게 설명해 주세요.` },
                    }),
                  );
                }}
                className="mt-3 inline-flex items-center gap-1.5 rounded-xl bg-[var(--accent)] px-4 py-2 text-xs font-semibold text-white hover:bg-[var(--accent-hover)]"
              >
                <Sparkles className="h-3.5 w-3.5" />
                AI 음향 팀장에게 질문하기
              </button>
            </div>
          ) : (
            <ul className="m-0 list-none space-y-1 p-0">
              {results.map((item, idx) => (
                <li key={`${item.href}-${idx}`}>
                  <a
                    href={item.href}
                    onClick={() => setOpen(false)}
                    className="flex items-start gap-3 rounded-xl px-3 py-2.5 transition hover:bg-[var(--surface-subtle)]"
                  >
                    <span className="mt-0.5 shrink-0 text-[var(--accent)]">
                      {item.type === 'lesson' && <BookOpen className="h-4 w-4" />}
                      {item.type === 'lab' && <FlaskConical className="h-4 w-4 text-[var(--amber)]" />}
                      {item.type === 'emergency' && <AlertTriangle className="h-4 w-4 text-[var(--danger)]" />}
                      {item.type === 'glossary' && (
                        <span className="font-mono-num inline-flex h-4 w-4 items-center justify-center rounded bg-[var(--accent-soft)] text-[10px] font-bold">
                          Aa
                        </span>
                      )}
                    </span>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2">
                        <span className="truncate text-sm font-semibold text-[var(--ink)]">{item.title}</span>
                        <span className="font-mono-num shrink-0 rounded bg-[var(--surface-subtle)] px-1.5 py-0.5 text-[10px] font-semibold text-[var(--ink-muted)]">
                          {item.badge}
                        </span>
                      </div>
                      <p className="m-0 mt-0.5 truncate text-xs text-[var(--ink-muted)]">{item.subtitle}</p>
                    </div>
                  </a>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}
