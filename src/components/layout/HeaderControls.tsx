import { useEffect, useState } from 'react';
import { Menu, Moon, Search, Settings2, Sparkles, Sun, X } from 'lucide-react';
import {
  DEFAULT_CHURCH_PROFILE,
  getChurchProfile,
  getTheme,
  setTheme,
  type ChurchProfile,
} from '../../lib/storage';
import LearnerMenu from './LearnerMenu';

const NAV_LINKS = [
  { href: '/curriculum', label: '커리큘럼' },
  { href: '/lab', label: '인터랙티브 랩' },
  { href: '/behringer', label: '베링거 실전' },
  { href: '/emergency', label: '사고 응급실' },
  { href: '/glossary', label: '용어 사전' },
  { href: '/checklist', label: '체크리스트' },
];

export default function HeaderControls({ currentPath }: { currentPath: string }) {
  const [theme, setThemeState] = useState<'light' | 'dark'>('light');
  const [profile, setProfile] = useState<ChurchProfile>(DEFAULT_CHURCH_PROFILE);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    setThemeState(getTheme());
    setProfile(getChurchProfile());

    const onProfile = () => setProfile(getChurchProfile());
    const onTheme = () => setThemeState(getTheme());
    window.addEventListener('modu-sound:profile-changed', onProfile);
    window.addEventListener('modu-sound:theme-changed', onTheme);
    return () => {
      window.removeEventListener('modu-sound:profile-changed', onProfile);
      window.removeEventListener('modu-sound:theme-changed', onTheme);
    };
  }, []);

  const toggleTheme = () => {
    const next = theme === 'dark' ? 'light' : 'dark';
    setTheme(next);
    setThemeState(next);
  };

  return (
    <>
      <div className="flex items-center gap-1 sm:gap-2">
        <LearnerMenu />

        {/* 검색 버튼 */}
        <button
          type="button"
          onClick={() => window.dispatchEvent(new CustomEvent('modu-sound:open-search'))}
          className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border)] bg-[var(--bg)] px-2.5 py-1.5 text-xs text-[var(--ink-muted)] transition hover:border-[var(--accent)]/60 hover:text-[var(--ink)]"
          aria-label="전체 검색 (Ctrl+K)"
        >
          <Search className="h-3.5 w-3.5" />
          <span className="hidden md:inline">검색</span>
          <kbd className="font-mono-num hidden lg:inline rounded bg-[var(--surface-subtle)] px-1 py-0.5 text-[10px]">
            Ctrl K
          </kbd>
        </button>

        {/* 우리 교회 장비 설정 */}
        <button
          type="button"
          onClick={() => window.dispatchEvent(new CustomEvent('modu-sound:open-profile'))}
          className="hidden sm:inline-flex items-center gap-1.5 rounded-lg border border-[var(--border)] bg-[var(--surface)] px-2.5 py-1.5 text-xs font-medium text-[var(--ink)] transition hover:border-[var(--amber)]/60 hover:bg-[var(--amber-soft)]/60"
          title="우리 교회 장비 프로필 설정"
        >
          <Settings2 className="h-3.5 w-3.5 text-[var(--amber)]" />
          <span className="max-w-[92px] truncate">{profile.mixer}</span>
        </button>

        {/* 다크모드 (방송실 모드) 토글 */}
        <button
          type="button"
          onClick={toggleTheme}
          className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[var(--border)] bg-[var(--surface)] text-[var(--ink-muted)] transition hover:border-[var(--accent)]/60 hover:text-[var(--ink)]"
          title={theme === 'dark' ? '라이트 모드로 전환' : '방송실 다크 모드로 전환'}
          aria-label="다크모드 전환"
        >
          {theme === 'dark' ? <Sun className="h-4 w-4 text-[var(--amber)]" /> : <Moon className="h-4 w-4" />}
        </button>

        {/* AI 음향 팀장 버튼 */}
        <button
          type="button"
          onClick={() => window.dispatchEvent(new CustomEvent('modu-sound:toggle-ai'))}
          className="inline-flex items-center gap-1.5 rounded-lg bg-[var(--accent)] px-2 py-1.5 sm:px-3 text-xs font-semibold text-white transition hover:bg-[var(--accent-hover)]"
        >
          <Sparkles className="h-3.5 w-3.5" />
          <span className="hidden xs:inline sm:inline">AI 팀장</span>
        </button>

        {/* 모바일 메뉴 토글 */}
        <button
          type="button"
          onClick={() => setMobileOpen((p) => !p)}
          className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[var(--border)] bg-[var(--surface)] text-[var(--ink)] lg:hidden"
          aria-label="메뉴 열기"
        >
          {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
        </button>
      </div>

      {/* 모바일 드롭다운 내비게이션 */}
      {mobileOpen && (
        <div className="fixed inset-x-0 top-15 z-50 border-b border-[var(--border)] bg-[var(--surface)] p-4 shadow-xl lg:hidden">
          <nav className="grid grid-cols-2 gap-2">
            {NAV_LINKS.map((link) => {
              const active = currentPath === link.href || currentPath.startsWith(`${link.href}/`);
              return (
                <a
                  key={link.href}
                  href={link.href}
                  onClick={() => setMobileOpen(false)}
                  className={`rounded-xl border px-3 py-2.5 text-sm font-semibold ${
                    active
                      ? 'border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent)]'
                      : 'border-[var(--border)] bg-[var(--bg)] text-[var(--ink)]'
                  }`}
                >
                  {link.label}
                </a>
              );
            })}
          </nav>
          <button
            type="button"
            onClick={() => {
              setMobileOpen(false);
              window.dispatchEvent(new CustomEvent('modu-sound:open-profile'));
            }}
            className="mt-3 flex w-full items-center justify-center gap-2 rounded-xl border border-[var(--amber)]/40 bg-[var(--amber-soft)] py-2 text-xs font-bold text-[var(--amber)]"
          >
            <Settings2 className="h-3.5 w-3.5" />
            우리 교회 장비 설정 ({profile.mixer} · {profile.roomSize})
          </button>
        </div>
      )}
    </>
  );
}
