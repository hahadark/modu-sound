// 동기화 코드로 연결한 학습자를 서버(/api/sync)와 맞춘다.
import {
  addLearner,
  applySyncedProfile,
  getActiveLearner,
  getLearnerList,
  getProgress,
  getSyncProfile,
  saveSyncedProgress,
  switchLearner,
  updateLearner,
  watchOtherTabs,
  type Learner,
} from './storage';
import { mergeProgress, normalizeCode, type SyncData } from './sync-shared';

export const SYNC_STATUS_EVENT = 'modu-sound:sync-status';
const DEBOUNCE_MS = 2000;

export interface SyncStatus {
  state: 'syncing' | 'ok' | 'error';
  message?: string;
}

const statuses = new Map<string, SyncStatus>();
const timers = new Map<string, number>();
const running = new Map<string, Promise<void>>();
const rerun = new Set<string>();

export const getSyncStatus = (learnerId: string) => statuses.get(learnerId);

function setStatus(learnerId: string, status: SyncStatus) {
  statuses.set(learnerId, status);
  window.dispatchEvent(new CustomEvent(SYNC_STATUS_EVENT));
}

const findLearner = (id: string) => getLearnerList().learners.find((l) => l.id === id);

function buildData(learner: Learner): SyncData {
  return {
    name: learner.name,
    nameAt: learner.nameAt,
    profile: getSyncProfile(),
    ...getProgress(learner.id),
  };
}

async function request<T>(path: string, method: string, data?: SyncData, keepalive = false): Promise<T> {
  let res: Response;
  try {
    res = await fetch(path, {
      method,
      keepalive,
      cache: 'no-store',
      ...(data
        ? { headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ data }) }
        : {}),
    });
  } catch {
    throw new Error('서버에 연결하지 못했다.');
  }
  const body = (await res.json().catch(() => null)) as (T & { error?: string }) | null;
  if (!res.ok || !body) throw new Error(body?.error || '동기화에 실패했다.');
  return body;
}

/** 서버가 돌려준 데이터를 이 기기의 데이터와 합쳐 저장한다. */
function applyRemote(learnerId: string, code: string, data: SyncData) {
  const learner = findLearner(learnerId);
  // 요청 중에 학습자를 삭제했거나 연결을 끊은 경우
  if (!learner || learner.code !== code) return;
  if (data.nameAt > learner.nameAt) updateLearner(learnerId, { name: data.name, nameAt: data.nameAt });
  saveSyncedProgress(learnerId, mergeProgress(data, getProgress(learnerId)));
  applySyncedProfile(data.profile);
}

async function syncOnce(learnerId: string, keepalive: boolean) {
  const learner = findLearner(learnerId);
  const code = learner?.code;
  if (!learner || !code) return;
  setStatus(learnerId, { state: 'syncing' });
  try {
    // 서버가 저장된 값과 합쳐 돌려주므로 받기와 올리기를 한 번에 한다.
    const { data } = await request<{ data: SyncData }>(`/api/sync/${code}`, 'PUT', buildData(learner), keepalive);
    applyRemote(learnerId, code, data);
    setStatus(learnerId, { state: 'ok' });
  } catch (e) {
    setStatus(learnerId, { state: 'error', message: (e as Error).message });
  }
}

export function syncLearner(learnerId: string, keepalive = false): Promise<void> {
  window.clearTimeout(timers.get(learnerId));
  timers.delete(learnerId);
  const current = running.get(learnerId);
  if (current) {
    rerun.add(learnerId);
    return current;
  }
  const task = (async () => {
    do {
      rerun.delete(learnerId);
      await syncOnce(learnerId, keepalive);
    } while (rerun.has(learnerId));
    running.delete(learnerId);
  })();
  running.set(learnerId, task);
  return task;
}

function scheduleSync(learnerId: string) {
  if (!findLearner(learnerId)?.code) return;
  window.clearTimeout(timers.get(learnerId));
  timers.set(
    learnerId,
    window.setTimeout(() => void syncLearner(learnerId), DEBOUNCE_MS),
  );
}

/** 현재 학습자의 코드를 만든다. */
export async function createSyncCode(learnerId: string): Promise<void> {
  const learner = findLearner(learnerId);
  if (!learner || learner.code) return;
  const { code } = await request<{ code: string }>('/api/sync', 'POST', buildData(learner));
  updateLearner(learnerId, { code });
  // 코드를 만드는 동안 바뀐 내용까지 올린다.
  await syncLearner(learnerId);
}

/** 코드의 학습자를 이 기기에 추가한다. 이미 연결한 코드면 그 학습자로 전환한다. */
export async function loadSyncCode(input: string): Promise<Learner> {
  const code = normalizeCode(input);
  if (!code) throw new Error('코드는 6자리다. 0, O, 1, I, L은 쓰지 않는다.');
  let learner = getLearnerList().learners.find((l) => l.code === code);
  if (learner) {
    switchLearner(learner.id);
  } else {
    const { data } = await request<{ data: SyncData }>(`/api/sync/${code}`, 'GET');
    learner = addLearner(data.name, { nameAt: data.nameAt, code });
    applyRemote(learner.id, code, data);
  }
  await syncLearner(learner.id);
  return learner;
}

export function unlinkSyncCode(learnerId: string): void {
  window.clearTimeout(timers.get(learnerId));
  timers.delete(learnerId);
  statuses.delete(learnerId);
  updateLearner(learnerId, { code: undefined });
}

/** 페이지마다 한 번 시작한다. */
export function startSync(): () => void {
  let activeId = getActiveLearner().id;
  const syncActive = () => void syncLearner(getActiveLearner().id);

  const onLocalChange = (e: Event) => scheduleSync((e as CustomEvent<string>).detail);
  const onLearners = () => {
    const next = getActiveLearner().id;
    if (next === activeId) return;
    activeId = next;
    syncActive();
  };
  const onVisibility = () => {
    if (document.visibilityState === 'visible') syncActive();
  };
  // 대기 중인 변경은 페이지를 떠날 때 바로 올린다.
  const onPageHide = () => {
    for (const id of [...timers.keys()]) void syncLearner(id, true);
  };

  window.addEventListener('modu-sound:local-change', onLocalChange);
  window.addEventListener('modu-sound:learners-changed', onLearners);
  document.addEventListener('visibilitychange', onVisibility);
  window.addEventListener('pagehide', onPageHide);
  const stopWatching = watchOtherTabs();
  syncActive();

  return () => {
    window.removeEventListener('modu-sound:local-change', onLocalChange);
    window.removeEventListener('modu-sound:learners-changed', onLearners);
    document.removeEventListener('visibilitychange', onVisibility);
    window.removeEventListener('pagehide', onPageHide);
    stopWatching();
  };
}
