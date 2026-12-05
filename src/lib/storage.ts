import {
  NAME_MAX,
  sanitizeProgress,
  stableStringify,
  type LearnerProgress,
  type QuizResult,
  type SyncProfile,
} from './sync-shared';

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

// 예전 단일 사용자 진도 키. 기본 학습자로 옮긴 뒤에도 지우지 않는다.
const LEGACY_COMPLETED_KEY = 'modu-sound:completed-lessons';
const LEARNERS_KEY = 'modu-sound:learners';
const DATA_KEY_PREFIX = 'modu-sound:learner-data:';
const PROFILE_KEY = 'modu-sound:church-profile';
const PROFILE_AT_KEY = 'modu-sound:church-profile-at';
const THEME_KEY = 'modu-sound:theme';

export const DEFAULT_LEARNER_ID = 'default';
const DEFAULT_LEARNER_NAME = '기본 학습자';

export interface Learner {
  id: string;
  name: string;
  nameAt: number;
  /** 연결된 동기화 코드 */
  code?: string;
}

export interface LearnerList {
  activeId: string;
  learners: Learner[];
}

function emit(name: string, detail?: unknown) {
  window.dispatchEvent(new CustomEvent(name, { detail }));
}

/** 이 기기에서 바꾼 내용. 연결된 학습자는 서버에 올린다. */
function emitLocalChange(learnerId: string) {
  emit('modu-sound:local-change', learnerId);
}

function readJson(key: string): unknown {
  try {
    const raw = window.localStorage.getItem(key);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

function writeJson(key: string, value: unknown) {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // 저장 공간을 쓸 수 없는 환경
  }
}

function legacyProgress(): LearnerProgress {
  const slugs = readJson(LEGACY_COMPLETED_KEY);
  const lessons: LearnerProgress['lessons'] = {};
  if (Array.isArray(slugs)) {
    for (const slug of slugs) if (typeof slug === 'string') lessons[slug] = { done: true, at: 0 };
  }
  return sanitizeProgress({ lessons });
}

export function getLearnerList(): LearnerList {
  const fallback: LearnerList = {
    activeId: DEFAULT_LEARNER_ID,
    learners: [{ id: DEFAULT_LEARNER_ID, name: DEFAULT_LEARNER_NAME, nameAt: 0 }],
  };
  if (typeof window === 'undefined') return fallback;
  const saved = readJson(LEARNERS_KEY) as LearnerList | null;
  if (saved && Array.isArray(saved.learners) && saved.learners.length > 0) {
    if (!saved.learners.some((l) => l.id === saved.activeId)) saved.activeId = saved.learners[0].id;
    return saved;
  }
  // 첫 방문: 기본 학습자를 만들고 예전 진도를 옮긴다.
  if (!readJson(DATA_KEY_PREFIX + DEFAULT_LEARNER_ID)) {
    writeJson(DATA_KEY_PREFIX + DEFAULT_LEARNER_ID, legacyProgress());
  }
  writeJson(LEARNERS_KEY, fallback);
  return fallback;
}

export function getActiveLearner(): Learner {
  const list = getLearnerList();
  return list.learners.find((l) => l.id === list.activeId) ?? list.learners[0];
}

function saveLearnerList(list: LearnerList) {
  writeJson(LEARNERS_KEY, list);
  emit('modu-sound:learners-changed');
}

export function switchLearner(id: string): void {
  const list = getLearnerList();
  if (list.activeId === id || !list.learners.some((l) => l.id === id)) return;
  saveLearnerList({ ...list, activeId: id });
  emit('modu-sound:progress-changed');
}

/** 학습자를 추가하고 그 학습자로 전환한다. */
export function addLearner(name: string, options: { nameAt?: number; code?: string } = {}): Learner {
  const list = getLearnerList();
  const learner: Learner = {
    id: `l${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`,
    name: name.trim().slice(0, NAME_MAX),
    nameAt: options.nameAt ?? Date.now(),
    ...(options.code ? { code: options.code } : {}),
  };
  saveLearnerList({ activeId: learner.id, learners: [...list.learners, learner] });
  emit('modu-sound:progress-changed');
  return learner;
}

export function updateLearner(id: string, patch: Partial<Omit<Learner, 'id'>>): void {
  const list = getLearnerList();
  saveLearnerList({
    ...list,
    learners: list.learners.map((l) => (l.id === id ? { ...l, ...patch } : l)),
  });
}

export function renameLearner(id: string, name: string): void {
  updateLearner(id, { name: name.trim().slice(0, NAME_MAX), nameAt: Date.now() });
  emitLocalChange(id);
}

/** 마지막 학습자는 지우지 않는다. */
export function removeLearner(id: string): void {
  const list = getLearnerList();
  const learners = list.learners.filter((l) => l.id !== id);
  if (learners.length === 0 || learners.length === list.learners.length) return;
  saveLearnerList({ activeId: list.activeId === id ? learners[0].id : list.activeId, learners });
  try {
    window.localStorage.removeItem(DATA_KEY_PREFIX + id);
  } catch {
    // 무시
  }
  emit('modu-sound:progress-changed');
}

export function getProgress(learnerId: string = getActiveLearner().id): LearnerProgress {
  return sanitizeProgress(readJson(DATA_KEY_PREFIX + learnerId));
}

/** 서버에서 받은 진도를 저장한다. 다시 올리지 않는다. */
export function saveSyncedProgress(learnerId: string, progress: LearnerProgress): void {
  if (stableStringify(progress) === stableStringify(getProgress(learnerId))) return;
  writeJson(DATA_KEY_PREFIX + learnerId, progress);
  emit('modu-sound:progress-changed');
}

function updateProgress(change: (progress: LearnerProgress) => void) {
  const { id } = getActiveLearner();
  const progress = getProgress(id);
  change(progress);
  writeJson(DATA_KEY_PREFIX + id, progress);
  emit('modu-sound:progress-changed');
  emitLocalChange(id);
}

export function getCompletedLessons(): string[] {
  if (typeof window === 'undefined') return [];
  return Object.entries(getProgress().lessons)
    .filter(([, mark]) => mark.done)
    .map(([slug]) => slug);
}

export function setLessonCompleted(slug: string, completed: boolean): string[] {
  if (typeof window === 'undefined') return [];
  updateProgress((p) => {
    p.lessons[slug] = { done: completed, at: Date.now() };
  });
  return getCompletedLessons();
}

export function getQuizResult(slug: string): QuizResult | null {
  if (typeof window === 'undefined') return null;
  return getProgress().quiz[slug] ?? null;
}

export function saveQuizResult(slug: string, result: Omit<QuizResult, 'at'>): QuizResult {
  const saved = { ...result, at: Date.now() };
  updateProgress((p) => {
    p.quiz[slug] = saved;
  });
  return saved;
}

export function getChurchProfile(): ChurchProfile {
  if (typeof window === 'undefined') return DEFAULT_CHURCH_PROFILE;
  const parsed = readJson(PROFILE_KEY) as Partial<ChurchProfile> | null;
  if (!parsed) return DEFAULT_CHURCH_PROFILE;
  return {
    mixer: parsed.mixer || DEFAULT_CHURCH_PROFILE.mixer,
    monitor: parsed.monitor || DEFAULT_CHURCH_PROFILE.monitor,
    streaming: parsed.streaming || DEFAULT_CHURCH_PROFILE.streaming,
    roomSize: parsed.roomSize || DEFAULT_CHURCH_PROFILE.roomSize,
  };
}

export function saveChurchProfile(profile: ChurchProfile): void {
  if (typeof window === 'undefined') return;
  writeJson(PROFILE_KEY, profile);
  writeJson(PROFILE_AT_KEY, Date.now());
  emit('modu-sound:profile-changed', profile);
  emitLocalChange(getActiveLearner().id);
}

/** 이 기기에서 저장한 적이 있는 장비 프로필. 없으면 null. */
export function getSyncProfile(): SyncProfile | null {
  if (!readJson(PROFILE_KEY)) return null;
  return { value: { ...getChurchProfile() }, at: Number(readJson(PROFILE_AT_KEY)) || 0 };
}

/** 서버의 장비 프로필이 더 최근이거나 이 기기에 없을 때만 적용한다. */
export function applySyncedProfile(remote: SyncProfile | null): void {
  if (!remote) return;
  const local = getSyncProfile();
  if (local && remote.at <= local.at) return;
  writeJson(PROFILE_KEY, remote.value);
  writeJson(PROFILE_AT_KEY, remote.at);
  emit('modu-sound:profile-changed', getChurchProfile());
}

/** 다른 탭에서 바꾼 내용을 현재 탭 화면에 반영한다. */
export function watchOtherTabs(): () => void {
  const onStorage = (e: StorageEvent) => {
    if (e.key === LEARNERS_KEY) emit('modu-sound:learners-changed');
    if (e.key === LEARNERS_KEY || e.key?.startsWith(DATA_KEY_PREFIX)) emit('modu-sound:progress-changed');
    if (e.key === PROFILE_KEY) emit('modu-sound:profile-changed', getChurchProfile());
  };
  window.addEventListener('storage', onStorage);
  return () => window.removeEventListener('storage', onStorage);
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
