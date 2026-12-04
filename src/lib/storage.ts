export type MixerType = 'X32/M32' | 'XR18/X-Air' | 'WING' | '아날로그 믹서' | '기타 디지털';
export type MonitorType = '웨지 스피커' | '인이어(IEM)' | '웨지 + 인이어 병행' | '모니터 없음';
export type StreamingType = '유튜브 송출 함' | '송출 안 함' | '준비 중';
export type RoomSizeType = '소형(100석 이하)' | '중형(100~400석)' | '대형(400석 이상)';

export interface ChurchProfile {
  mixer: MixerType;
  monitor: MonitorType;
  streaming: StreamingType;
  roomSize: RoomSizeType;
}

export const DEFAULT_CHURCH_PROFILE: ChurchProfile = {
  mixer: 'X32/M32',
  monitor: '웨지 + 인이어 병행',
  streaming: '유튜브 송출 함',
  roomSize: '중형(100~400석)',
};

const COMPLETED_KEY = 'modu-sound:completed-lessons';
const PROFILE_KEY = 'modu-sound:church-profile';
const THEME_KEY = 'modu-sound:theme';

export function getCompletedLessons(): string[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(COMPLETED_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.filter((x) => typeof x === 'string') : [];
  } catch {
    return [];
  }
}

export function setLessonCompleted(slug: string, completed: boolean): string[] {
  const current = new Set(getCompletedLessons());
  if (completed) {
    current.add(slug);
  } else {
    current.delete(slug);
  }
  const next = Array.from(current);
  if (typeof window !== 'undefined') {
    window.localStorage.setItem(COMPLETED_KEY, JSON.stringify(next));
    window.dispatchEvent(new CustomEvent('modu-sound:progress-changed', { detail: next }));
  }
  return next;
}

export function getChurchProfile(): ChurchProfile {
  if (typeof window === 'undefined') return DEFAULT_CHURCH_PROFILE;
  try {
    const raw = window.localStorage.getItem(PROFILE_KEY);
    if (!raw) return DEFAULT_CHURCH_PROFILE;
    const parsed = JSON.parse(raw);
    return {
      mixer: parsed.mixer || DEFAULT_CHURCH_PROFILE.mixer,
      monitor: parsed.monitor || DEFAULT_CHURCH_PROFILE.monitor,
      streaming: parsed.streaming || DEFAULT_CHURCH_PROFILE.streaming,
      roomSize: parsed.roomSize || DEFAULT_CHURCH_PROFILE.roomSize,
    };
  } catch {
    return DEFAULT_CHURCH_PROFILE;
  }
}

export function saveChurchProfile(profile: ChurchProfile): void {
  if (typeof window === 'undefined') return;
  window.localStorage.setItem(PROFILE_KEY, JSON.stringify(profile));
  window.dispatchEvent(new CustomEvent('modu-sound:profile-changed', { detail: profile }));
}

export function getTheme(): 'light' | 'dark' {
  if (typeof window === 'undefined') return 'light';
  const saved = window.localStorage.getItem(THEME_KEY);
  if (saved === 'dark' || saved === 'light') return saved;
  return document.documentElement.classList.contains('dark') ? 'dark' : 'light';
}

export function setTheme(theme: 'light' | 'dark'): void {
  if (typeof window === 'undefined') return;
  window.localStorage.setItem(THEME_KEY, theme);
  document.documentElement.classList.toggle('dark', theme === 'dark');
  window.dispatchEvent(new CustomEvent('modu-sound:theme-changed', { detail: theme }));
}
