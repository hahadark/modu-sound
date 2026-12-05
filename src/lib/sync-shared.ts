// 동기화 데이터 형식·검증·병합 규칙. 브라우저와 Pages Function이 함께 쓰므로 순수 TS만 둔다.

export interface LessonMark {
  done: boolean;
  at: number;
}

export interface QuizResult {
  answers: number[];
  correct: number;
  total: number;
  at: number;
}

export interface LearnerProgress {
  lessons: Record<string, LessonMark>;
  quiz: Record<string, QuizResult>;
}

export interface SyncProfile {
  value: { mixer: string; monitor: string; streaming: string; roomSize: string };
  at: number;
}

export interface SyncData extends LearnerProgress {
  name: string;
  nameAt: number;
  profile: SyncProfile | null;
}

export const NAME_MAX = 20;
export const SYNC_BODY_MAX = 32 * 1024;

// 헷갈리는 0/O, 1/I/L 제외
export const CODE_ALPHABET = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';
const CODE_PATTERN = new RegExp(`^[${CODE_ALPHABET}]{6}$`);
const SLUG_PATTERN = /^m\d-\d{2}$/;
const MAX_ENTRIES = 100;
const MAX_QUESTIONS = 30;

/** 입력값에서 하이픈·공백을 없앤 6자리 코드를 돌려준다. 형식이 틀리면 null. */
export function normalizeCode(input: string): string | null {
  const code = input.toUpperCase().replace(/[\s-]/g, '');
  return CODE_PATTERN.test(code) ? code : null;
}

export function formatCode(code: string): string {
  return `${code.slice(0, 4)}-${code.slice(4)}`;
}

const isObject = (v: unknown): v is Record<string, unknown> =>
  Boolean(v) && typeof v === 'object' && !Array.isArray(v);

const toTime = (v: unknown): number =>
  typeof v === 'number' && Number.isFinite(v) && v > 0 ? Math.floor(v) : 0;

function entries(v: unknown): Array<[string, Record<string, unknown>]> {
  if (!isObject(v)) return [];
  return Object.entries(v)
    .filter((e): e is [string, Record<string, unknown>] => SLUG_PATTERN.test(e[0]) && isObject(e[1]))
    .slice(0, MAX_ENTRIES);
}

export function sanitizeProgress(input: unknown): LearnerProgress {
  const raw = isObject(input) ? input : {};
  const lessons: LearnerProgress['lessons'] = {};
  for (const [slug, m] of entries(raw.lessons)) {
    lessons[slug] = { done: m.done === true, at: toTime(m.at) };
  }
  const quiz: LearnerProgress['quiz'] = {};
  for (const [slug, q] of entries(raw.quiz)) {
    const { answers, correct, total } = q;
    if (!Array.isArray(answers) || answers.length < 1 || answers.length > MAX_QUESTIONS) continue;
    if (!answers.every((a) => Number.isInteger(a) && a >= 0 && a < 20)) continue;
    if (total !== answers.length || !Number.isInteger(correct)) continue;
    const c = correct as number;
    if (c < 0 || c > answers.length) continue;
    quiz[slug] = { answers: answers as number[], correct: c, total: answers.length, at: toTime(q.at) };
  }
  return { lessons, quiz };
}

function sanitizeProfile(input: unknown): SyncProfile | null {
  if (!isObject(input) || !isObject(input.value)) return null;
  const v = input.value;
  const text = (x: unknown) => (typeof x === 'string' ? x.slice(0, 30) : '');
  return {
    value: {
      mixer: text(v.mixer),
      monitor: text(v.monitor),
      streaming: text(v.streaming),
      roomSize: text(v.roomSize),
    },
    at: toTime(input.at),
  };
}

export function sanitizeSyncData(input: unknown): SyncData | null {
  if (!isObject(input) || typeof input.name !== 'string') return null;
  const name = input.name.trim().slice(0, NAME_MAX);
  if (!name) return null;
  return {
    name,
    nameAt: toTime(input.nameAt),
    profile: sanitizeProfile(input.profile),
    ...sanitizeProgress(input),
  };
}

/**
 * 완료한 강의는 합집합이다. 완료 취소는 해당 강의의 완료보다 나중에 한 경우에만 반영한다.
 * 퀴즈는 강의별로 최근 결과를 남긴다. 시각이 같으면 a를 남긴다.
 */
export function mergeProgress(a: LearnerProgress, b: LearnerProgress): LearnerProgress {
  const lessons = { ...a.lessons };
  for (const [slug, mark] of Object.entries(b.lessons)) {
    const cur = lessons[slug];
    if (!cur || mark.at > cur.at || (mark.at === cur.at && mark.done && !cur.done)) lessons[slug] = mark;
  }
  const quiz = { ...a.quiz };
  for (const [slug, result] of Object.entries(b.quiz)) {
    const cur = quiz[slug];
    if (!cur || result.at > cur.at) quiz[slug] = result;
  }
  return { lessons, quiz };
}

export function mergeSyncData(a: SyncData, b: SyncData): SyncData {
  const named = b.nameAt > a.nameAt ? b : a;
  const profile = !a.profile || (b.profile && b.profile.at > a.profile.at) ? b.profile : a.profile;
  return { name: named.name, nameAt: named.nameAt, profile, ...mergeProgress(a, b) };
}

/** 키 순서와 무관한 비교용 문자열 */
export function stableStringify(v: unknown): string {
  if (Array.isArray(v)) return `[${v.map(stableStringify).join(',')}]`;
  if (isObject(v)) {
    return `{${Object.keys(v)
      .sort()
      .map((k) => `${JSON.stringify(k)}:${stableStringify(v[k])}`)
      .join(',')}}`;
  }
  return JSON.stringify(v) ?? 'null';
}
