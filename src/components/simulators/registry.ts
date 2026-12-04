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
      '기본 주파수(60Hz~8kHz)와 2~5차 배음 비율을 직접 조절하며 실시간 오실로스코프 파형과 스펙트럼, 실제 소리의 음색 변화를 체험합니다.',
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
      '+3dB/+6dB/+10dB 소리 크기 차이를 귀로 비교하고, 역제곱 법칙에 따라 예배당 앞·중간·뒷자리 음압(dBSPL)이 어떻게 변하는지 시각화합니다.',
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
      '단일지향성(Cardioid)·초지향성(Supercardioid)·무지향성 마이크와 웨지 모니터 각도를 돌려가며 하울링 사각지대(Null Point)를 찾습니다.',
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
      '마이크→프리앰프→인서트→페이더→버스→매트릭스→스피커 경로 중 고장 지점을 추적하고 Pre/Post Fader 분기를 실습합니다.',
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
      'HA Gain과 페이더 조합에 따라 노이즈 플로어와 디지털 클리핑(0dBFS)이 어떻게 달라지는지 실시간 미터와 음질로 비교합니다.',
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
      '설교·보컬·피아노 샘플에 HPF와 4밴드 PEQ(Freq/Gain/Q)를 적용하며 실시간 커브와 마스킹 해소 효과를 귀로 듣습니다.',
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
      '설교의 작은 속삭임과 큰 외침 파형에 컴프레서를 걸어 Gain Reduction(GR) 움직임과 음량 안정화 원리를 체험합니다.',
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
      '드럼 블리드와 설교 마이크 잡음 상황에서 Gate와 Expander(EXP2/EXP3), Range·Hold 설정 차이를 실시간 파형과 소리로 비교합니다.',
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
      'Pre-Delay, Decay Time, 리버브 HPF/LPF(Abbey Road EQ) 설정에 따라 보컬 가사 명료도와 공간감이 어떻게 바뀌는지 비교합니다.',
    category: '믹싱·이펙트',
    phase: '믹싱·이펙트',
    ready: true,
    relatedLessonSlug: 'm3-05',
    tags: ['Web Audio', '리버브', 'Pre-Delay', '공간감'],
  },
  {
    id: 'mix-balance',
    title: '찬양팀 믹스 밸런스 & 패닝 스튜디오',
    subtitle: 'Worship Band Fader & Panning Lab',
    description:
      '리드보컬·코러스·건반·기타·베이스·드럼의 페이더와 좌우 패닝을 조절하며 교회 예배당 전 좌석에 고르게 들리는 밸런스를 설계합니다.',
    category: '믹싱·이펙트',
    phase: '믹싱·이펙트',
    ready: true,
    relatedLessonSlug: 'm3-06',
    tags: ['Web Audio', '패닝', '믹스 밸런스', 'LCR'],
  },
  {
    id: 'x32-console',
    title: '베링거 X32 가상 콘솔 트레이너',
    subtitle: 'Virtual X32/M32 Workflow Simulator',
    description:
      '실제 교회 콘솔을 켜지 않고도 X32 채널 스트립, Sends on Fader, DCA, Matrix, Scene 저장·복구를 연습할 수 있는 가상 패널입니다.',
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
      '무작위로 발생하는 하울링 주파수를 RTA와 귀로 3초 안에 찾아 31밴드 GEQ에서 정확히 깎아내는 실전 훈련 게임입니다.',
    category: '베링거·현장',
    phase: '베링거·현장',
    ready: true,
    relatedLessonSlug: 'm5-04',
    tags: ['Web Audio', '하울링', 'RTA', '청음 훈련'],
  },
];
