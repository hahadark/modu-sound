export type SimulatorCategory = '소리·물리' | '장비·신호' | '믹싱·이펙트' | '베링거·현장';

export interface SimulatorMeta {
  id: string;
  title: string;
  subtitle: string;
  description: string;
  category: SimulatorCategory;
  phase: string;
  ready: boolean;
  relatedLessonSlug: string;
  tags: string[];
}

export const SIMULATOR_CATEGORIES: SimulatorCategory[] = [
  '소리·물리',
  '장비·신호',
  '믹싱·이펙트',
  '베링거·현장',
];

export const SIMULATORS: SimulatorMeta[] = [
  {
    id: 'wave',
    title: '음파·주파수·배음 시뮬레이터',
    subtitle: 'Wave, Frequency & Harmonics Lab',
    description:
      '기본 주파수(60Hz~8kHz)와 2~5차 배음의 비율을 바꾸며 파형과 스펙트럼, 합성음의 음색이 어떻게 달라지는지 확인한다.',
    category: '소리·물리',
    phase: '소리·물리',
    ready: true,
    relatedLessonSlug: 'm1-01',
    tags: ['Web Audio', '오실로스코프', '배음', 'AI 연동'],
  },
  {
    id: 'db-distance',
    title: 'dB 체감 & 예배당 거리 감쇠 모델러',
    subtitle: 'Decibel & Inverse Square Law Lab',
    description:
      '+3dB, +6dB, +10dB의 크기 차이를 귀로 비교하고, 역제곱 법칙으로 계산한 예배당 앞·중간·뒷자리의 직접음 음압(dBSPL)을 본다.',
    category: '소리·물리',
    phase: '소리·물리',
    ready: true,
    relatedLessonSlug: 'm1-02',
    tags: ['Web Audio', '역제곱 법칙', 'dBSPL', 'AI 연동'],
  },
  {
    id: 'polar-pattern',
    title: '마이크 지향성 & 모니터 배치 시뮬레이터',
    subtitle: 'Polar Pattern & Null Point Lab',
    description:
      '마이크의 지향 패턴과 웨지 모니터의 각도를 바꾸며 감도가 가장 낮은 방향(널 포인트)과 하울링 여유의 관계를 확인한다.',
    category: '장비·신호',
    phase: '장비·신호',
    ready: true,
    relatedLessonSlug: 'm2-01',
    tags: ['지향성', '마이크 배치', 'Null Point'],
  },
  {
    id: 'signal-flow',
    title: '신호 흐름(Signal Flow) 진단 보드',
    subtitle: 'Interactive Signal Chain Tracer',
    description:
      '마이크에서 스피커까지의 신호 경로를 블록으로 나누어 고장 지점을 찾고, 페이더 앞과 뒤에서 갈라지는 Pre/Post 분기를 확인한다.',
    category: '장비·신호',
    phase: '장비·신호',
    ready: true,
    relatedLessonSlug: 'm2-03',
    tags: ['신호 흐름', '고장 진단', 'Pre/Post'],
  },
  {
    id: 'gain-staging',
    title: '게인 스테이징 & 헤드룸 미터 랩',
    subtitle: 'Gain Staging & Clipping Sandbox',
    description:
      'HA 게인과 페이더를 바꾸며 노이즈 플로어와 디지털 클리핑(0dBFS) 사이에서 입력 레벨이 어디에 놓이는지 미터와 소리로 비교한다.',
    category: '장비·신호',
    phase: '장비·신호',
    ready: true,
    relatedLessonSlug: 'm2-04',
    tags: ['게인', '헤드룸', '-18dBFS'],
  },
  {
    id: 'eq-lab',
    title: '4밴드 파라메트릭 EQ & RTA 스튜디오',
    subtitle: 'Interactive Church PEQ & HPF Lab',
    description:
      '합성한 목소리와 악기 음원에 HPF와 4밴드 PEQ(Freq/Gain/Q)를 걸고 EQ 곡선과 소리의 변화를 함께 확인한다.',
    category: '믹싱·이펙트',
    phase: '믹싱·이펙트',
    ready: true,
    relatedLessonSlug: 'm3-02',
    tags: ['Web Audio', 'EQ', 'HPF', 'RTA', 'AI 연동'],
  },
  {
    id: 'compressor-lab',
    title: '컴프레서 다이내믹스 시각화 랩',
    subtitle: 'Threshold, Ratio, Attack & Release Lab',
    description:
      '작은 말소리와 큰 외침이 섞인 파형에 컴프레서를 걸고 Threshold와 Ratio에 따라 Gain Reduction(GR)이 어떻게 움직이는지 본다.',
    category: '믹싱·이펙트',
    phase: '믹싱·이펙트',
    ready: true,
    relatedLessonSlug: 'm3-03',
    tags: ['Web Audio', '컴프레서', 'GR 미터', 'AI 연동'],
  },
  {
    id: 'gate-lab',
    title: '노이즈 게이트 & 익스팬더 랩',
    subtitle: 'Noise Gate, Range & Downward Expander Lab',
    description:
      '드럼 블리드와 설교 마이크 잡음을 예로 게이트와 익스팬더(EXP2/EXP3), Range·Hold 설정의 차이를 파형과 소리로 비교한다.',
    category: '믹싱·이펙트',
    phase: '믹싱·이펙트',
    ready: true,
    relatedLessonSlug: 'm3-04',
    tags: ['Web Audio', '노이즈 게이트', '익스팬더', 'Range'],
  },
  {
    id: 'reverb-lab',
    title: '예배당 리버브 & Pre-Delay 체험기',
    subtitle: 'Space & Clarity Reverb Lab',
    description:
      'Pre-Delay, Decay Time, 리버브 리턴의 HPF/LPF 설정에 따라 가사의 명료도와 공간감이 어떻게 달라지는지 비교한다.',
    category: '믹싱·이펙트',
    phase: '믹싱·이펙트',
    ready: true,
    relatedLessonSlug: 'm3-05',
    tags: ['Web Audio', '리버브', 'Pre-Delay', '공간감'],
  },
  {
    id: 'mix-balance',
    title: '12트랙 실제 녹음 믹싱 실습',
    subtitle: 'Live Multitrack Mixing Lab',
    description:
      '교회 행사 라이브 녹음 12트랙을 페이더, 팬, HPF, EQ, 보컬 컴프레서로 믹스한다. 일부러 틀어 놓은 믹스를 고치고 기준 믹스와 A/B로 비교한다.',
    category: '믹싱·이펙트',
    phase: '믹싱·이펙트',
    ready: true,
    relatedLessonSlug: 'm3-06',
    tags: ['Web Audio', '멀티트랙', '믹스 밸런스', 'A/B 비교'],
  },
  {
    id: 'x32-console',
    title: '베링거 X32 가상 콘솔 트레이너',
    subtitle: 'Virtual X32/M32 Workflow Simulator',
    description:
      '실제 콘솔 없이 X32의 채널 스트립, Sends on Fader, DCA, Matrix, Scene 저장과 불러오기를 연습하는 가상 패널이다. 실제 화면 구성과는 다르다.',
    category: '베링거·현장',
    phase: '베링거·현장',
    ready: true,
    relatedLessonSlug: 'm4-01',
    tags: ['X32/M32', 'Sends on Fader', 'DCA', 'Scene'],
  },
  {
    id: 'feedback-trainer',
    title: '하울링 주파수 청음 & 링잉아웃 트레이너',
    subtitle: 'Feedback Frequency Ear Trainer',
    description:
      '무작위로 고른 하울링 주파수를 귀와 RTA로 찾아 31밴드 GEQ에서 해당 밴드를 내리는 청음 훈련이다.',
    category: '베링거·현장',
    phase: '베링거·현장',
    ready: true,
    relatedLessonSlug: 'm5-04',
    tags: ['Web Audio', '하울링', 'RTA', '청음 훈련'],
  },
];
