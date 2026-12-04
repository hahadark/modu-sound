export type SimulatorId =
  | 'wave'
  | 'db-distance'
  | 'polar-pattern'
  | 'signal-flow'
  | 'gain-staging'
  | 'eq-lab'
  | 'compressor-lab'
  | 'gate-lab'
  | 'reverb-lab'
  | 'mix-balance'
  | 'feedback-trainer'
  | 'x32-console';

export interface WaveSimPayload {
  freq?: number;
  volumeDb?: number;
  harmonics?: [number, number, number, number]; // h2, h3, h4, h5 (0..1)
  label?: string;
}

export interface DbDistanceSimPayload {
  tab?: 'compare' | 'distance';
  deltaDb?: number;
  sourceSpl?: number;
  distanceM?: number;
  label?: string;
}

export interface EqBandSpec {
  freq: number;
  gain: number;
  q: number;
}

export interface EqSimPayload {
  hpf?: number;
  bands?: EqBandSpec[];
  label?: string;
}

export interface CompSimPayload {
  threshold?: number;
  ratio?: number;
  attack?: number;
  release?: number;
  label?: string;
}

export interface SimulatorActionEventDetail {
  simId: 'wave' | 'db-distance' | 'eq-lab' | 'compressor-lab';
  label: string;
  params: WaveSimPayload | DbDistanceSimPayload | EqSimPayload | CompSimPayload;
}

export const SIM_EVENT_NAME = 'modu-sound:apply-sim';
const PENDING_SIM_KEY = 'modu-sound:pending-sim-action';

export function dispatchSimulatorAction(detail: SimulatorActionEventDetail): boolean {
  if (typeof window === 'undefined') return false;

  const targetEl = document.querySelector(`[data-simulator-id="${detail.simId}"]`);
  if (targetEl) {
    // 랩의 카테고리 필터로 숨겨진 섹션이면 다시 보이게 한다
    targetEl.closest('.sim-section')?.classList.remove('hidden');

    // client:visible 섬이 아직 hydrate 전이면 이벤트가 유실되므로, 저장해 두고 스크롤로 hydrate를 유도한다
    if (targetEl.closest('astro-island')?.hasAttribute('ssr')) {
      window.sessionStorage.setItem(PENDING_SIM_KEY, JSON.stringify(detail));
      targetEl.scrollIntoView({ behavior: 'smooth', block: 'center' });
      return true;
    }

    window.dispatchEvent(new CustomEvent<SimulatorActionEventDetail>(SIM_EVENT_NAME, { detail }));
    targetEl.scrollIntoView({ behavior: 'smooth', block: 'center' });
    return true;
  }

  // 현재 페이지에 해당 시뮬레이터가 없으면 sessionStorage에 저장하고 /lab으로 이동
  if (
    detail.simId === 'wave' ||
    detail.simId === 'db-distance' ||
    detail.simId === 'eq-lab' ||
    detail.simId === 'compressor-lab'
  ) {
    window.sessionStorage.setItem(PENDING_SIM_KEY, JSON.stringify(detail));
    window.location.href = `/lab#sim-${detail.simId}`;
    return true;
  }

  return false;
}

export function consumePendingSimulatorAction(
  simId: SimulatorActionEventDetail['simId'],
): SimulatorActionEventDetail | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = window.sessionStorage.getItem(PENDING_SIM_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as SimulatorActionEventDetail;
    if (parsed.simId === simId) {
      window.sessionStorage.removeItem(PENDING_SIM_KEY);
      return parsed;
    }
  } catch {
    // ignore
  }
  return null;
}
