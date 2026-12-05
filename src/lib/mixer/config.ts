// 믹싱 실습의 채널 구성, 기준 믹스, 과제. 음원은 scripts/stems/split.py로 6구간으로 나눠 R2에 올린다.

export const MEDIA_BASE = '/media/stems/jeoncheong-2026';
export const SAMPLE_RATE = 48000;
export const SECTION_COUNT = 6;
export const SECTION_SECONDS = 2384000 / SAMPLE_RATE; // 298초 ÷ 6
export const FADER_MIN = -90; // 이 값은 -∞(꺼짐)

export const STEMS = [
  { id: 'kick', name: '킥', stereo: false },
  { id: 'snare', name: '스네어', stereo: false },
  { id: 'toms', name: '탐', stereo: false },
  { id: 'overhead', name: '오버헤드', stereo: true },
  { id: 'bass', name: '베이스', stereo: false },
  { id: 'egtr', name: '일렉기타', stereo: false },
  { id: 'key1', name: '건반1', stereo: true },
  { id: 'key2', name: '건반2', stereo: true },
  { id: 'vox_main', name: '메인 보컬', stereo: false },
  { id: 'vox_bgv1', name: '보조 보컬1', stereo: false },
  { id: 'vox_bgv2', name: '보조 보컬2', stereo: false },
  { id: 'amb', name: '앰비언스', stereo: true },
] as const;

export type StemId = (typeof STEMS)[number]['id'];

export interface ChannelState {
  fader: number; // dB
  pan: number; // -100(L) ~ 100(R). 스테레오 채널에서는 밸런스
  mute: boolean;
  solo: boolean;
  hpfOn: boolean;
  hpf: number; // Hz
  low: number; // 100Hz 셸빙, dB
  midFreq: number; // Hz
  mid: number; // 피킹(Q 1), dB
  high: number; // 8kHz 셸빙, dB
}

export interface CompState {
  on: boolean;
  threshold: number; // dBFS
  ratio: number;
}

export interface MixState {
  channels: Record<StemId, ChannelState>;
  comp: CompState; // 메인 보컬
}

export const DEFAULT_MASTER_DB = -4;

const ch = (fader: number, patch: Partial<ChannelState> = {}): ChannelState => ({
  fader,
  pan: 0,
  mute: false,
  solo: false,
  hpfOn: false,
  hpf: 100,
  low: 0,
  midFreq: 1000,
  mid: 0,
  high: 0,
  ...patch,
});
const hp = (freq: number) => ({ hpfOn: true, hpf: freq });

// 기준 믹스: 스템별 RMS를 바탕으로 메인 보컬이 가장 크게 오도록 정한 값이다.
export const REFERENCE: MixState = {
  channels: {
    kick: ch(-1, { low: 2, midFreq: 400, mid: -3 }),
    snare: ch(-2, { ...hp(80), high: 1 }),
    toms: ch(-3, { ...hp(60), pan: -10, midFreq: 500, mid: -2 }),
    overhead: ch(1, hp(250)),
    bass: ch(7, { ...hp(40), midFreq: 300, mid: -2 }),
    egtr: ch(5, { ...hp(100), pan: -30 }),
    key1: ch(-8, { ...hp(100), low: -2, mid: -2 }),
    key2: ch(1, { ...hp(120), mid: -1 }),
    vox_main: ch(4, { ...hp(100), low: -2, midFreq: 3000, mid: 2, high: 1 }),
    vox_bgv1: ch(-5, { ...hp(120), pan: -30, low: -2, midFreq: 2500 }),
    vox_bgv2: ch(-3, { ...hp(120), pan: 30, low: -2, midFreq: 2500 }),
    amb: ch(-10, hp(150)),
  },
  comp: { on: true, threshold: -18, ratio: 3 },
};

export function cloneMix(mix: MixState): MixState {
  return JSON.parse(JSON.stringify(mix)) as MixState;
}

function from(patches: Partial<Record<StemId, Partial<ChannelState>>>, comp: Partial<CompState> = {}): MixState {
  const mix = cloneMix(REFERENCE);
  for (const [id, patch] of Object.entries(patches)) Object.assign(mix.channels[id as StemId], patch);
  Object.assign(mix.comp, comp);
  return mix;
}

/** 모든 페이더 0dB, 처리 없음 */
export const FLAT: MixState = {
  channels: Object.fromEntries(STEMS.map((s) => [s.id, ch(0)])) as Record<StemId, ChannelState>,
  comp: { on: false, threshold: -18, ratio: 3 },
};

export interface Check {
  label: string;
  ok: (mix: MixState) => boolean;
}

export interface Task {
  id: string;
  name: string;
  brief: string;
  start: MixState;
  checks: Check[];
}

/** 기준 믹스와의 페이더 차이를 메인 보컬 기준으로 본 값(dB). 양수면 보컬에 비해 기준보다 크다. */
const versusVocal = (m: MixState, id: StemId) => {
  const diff = (k: StemId) => m.channels[k].fader - REFERENCE.channels[k].fader;
  return m.channels[id].mute ? -Infinity : diff(id) - diff('vox_main');
};
const hpfAt = (m: MixState, id: StemId, min: number) => m.channels[id].hpfOn && m.channels[id].hpf >= min;
const vocalAlive = (m: MixState) =>
  !m.channels.vox_main.mute && m.channels.vox_main.fader >= REFERENCE.channels.vox_main.fader - 10;

export const TASKS: Task[] = [
  {
    id: 'buried-vocal',
    name: '과제 1 · 묻힌 보컬',
    brief:
      '메인 보컬이 건반과 일렉기타에 가려 가사가 잘 들리지 않는다. 보컬을 올리기 전에 가리는 채널부터 내려 본다.',
    start: from(
      { vox_main: { fader: -4, mid: -4, high: -2 }, key1: { fader: 2, mid: 3 }, key2: { fader: 9, mid: 2 }, egtr: { fader: 10, midFreq: 2500, mid: 5, pan: 0 } },
      { on: false },
    ),
    checks: [
      { label: '건반1·건반2·일렉기타가 보컬에 비해 지나치게 크지 않다', ok: (m) => vocalAlive(m) && (['key1', 'key2', 'egtr'] as const).every((id) => versusVocal(m, id) <= 3) },
      { label: '보컬 페이더를 +7dB 넘게 올려 해결하지 않았다', ok: (m) => vocalAlive(m) && m.channels.vox_main.fader <= 7 },
      { label: '일렉기타의 중음 부스트를 줄였다', ok: (m) => m.channels.egtr.mid <= 2 },
      { label: '메인 보컬의 컴프레서를 켰다', ok: (m) => m.comp.on && m.comp.ratio >= 2 },
    ],
  },
  {
    id: 'boomy',
    name: '과제 2 · 뭉친 저음',
    brief:
      '저음이 넘쳐 전체가 웅웅거리고 가사가 흐리다. 저음 셸빙을 정리하고, 저음이 필요 없는 채널에는 HPF를 건다.',
    start: from({
      kick: { fader: 4, low: 8, mid: 0 },
      bass: { fader: 10, low: 9, hpfOn: false, mid: 0 },
      key1: { fader: -5, low: 9, hpfOn: false },
      key2: { low: 8, hpfOn: false },
      vox_main: { low: 6, hpfOn: false, mid: -2, high: -3 },
      vox_bgv1: { low: 5, hpfOn: false },
      vox_bgv2: { low: 5, hpfOn: false },
    }),
    checks: [
      { label: '킥과 베이스의 저음 셸빙이 +3dB 이하이다', ok: (m) => m.channels.kick.low <= 3 && m.channels.bass.low <= 3 },
      { label: '베이스가 보컬에 비해 지나치게 크지 않다', ok: (m) => vocalAlive(m) && versusVocal(m, 'bass') <= 2 },
      { label: '보컬 세 채널에 80Hz 이상의 HPF를 걸었다', ok: (m) => (['vox_main', 'vox_bgv1', 'vox_bgv2'] as const).every((id) => hpfAt(m, id, 80)) },
      { label: '건반의 저음 부스트를 없애고 HPF를 걸었다', ok: (m) => (['key1', 'key2'] as const).every((id) => m.channels[id].low <= 0 && hpfAt(m, id, 60)) },
    ],
  },
  {
    id: 'lopsided',
    name: '과제 3 · 쏠린 좌우와 앞선 드럼',
    brief:
      '보컬과 베이스가 한쪽으로 치우쳐 있고 드럼이 노래를 덮는다. 중심에 둘 소리를 가운데로 모으고 드럼을 뒤로 보낸다.',
    start: from({
      kick: { fader: 5, pan: -40 },
      snare: { fader: 8, pan: 60, midFreq: 2500, mid: 4 },
      toms: { fader: 6, pan: -100 },
      overhead: { fader: 10, high: 5 },
      bass: { pan: -80 },
      vox_main: { fader: 0, pan: 55 },
      key1: { pan: -100 },
      egtr: { pan: 100 },
    }),
    checks: [
      { label: '메인 보컬·베이스·킥·스네어가 가운데(±10 안)에 있다', ok: (m) => (['vox_main', 'bass', 'kick', 'snare'] as const).every((id) => Math.abs(m.channels[id].pan) <= 10) },
      { label: '어느 채널도 좌우 50을 넘겨 치우치지 않았다', ok: (m) => STEMS.every((s) => Math.abs(m.channels[s.id].pan) <= 50) },
      { label: '드럼 네 채널이 보컬에 비해 지나치게 크지 않다', ok: (m) => vocalAlive(m) && (['kick', 'snare', 'toms', 'overhead'] as const).every((id) => versusVocal(m, id) <= 3) },
    ],
  },
];
