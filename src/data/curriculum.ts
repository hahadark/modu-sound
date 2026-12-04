export interface LessonMeta {
  id: string;
  moduleId: string;
  order: number;
  slug: string;
  title: string;
  subtitle: string;
  duration: string;
  summary: string;
  ready: boolean;
  simulatorIds: string[];
  behringerFocus: string;
}

export interface ModuleMeta {
  id: string;
  number: number;
  code: string;
  title: string;
  subtitle: string;
  description: string;
  phaseLabel: string;
  accentColor: 'teal' | 'amber' | 'slate';
}

export const MODULES: ModuleMeta[] = [
  {
    id: 'm0',
    number: 0,
    code: 'Module 0',
    title: '오리엔테이션: 예배와 음향 봉사의 자리',
    subtitle: '기술보다 먼저 세우는 태도와 안전 원칙',
    description:
      '음향 봉사가 예배 안에서 맡은 영적·실무적 역할을 정립하고, 방송실에서 절대 지켜야 할 전기·청력·장비 안전 수칙을 익힙니다.',
    phaseLabel: '1단계 공개',
    accentColor: 'teal',
  },
  {
    id: 'm1',
    number: 1,
    code: 'Module 1',
    title: '소리의 물리학: 보이지 않는 소리를 눈으로 이해하기',
    subtitle: '주파수·dB·청각·공간·디지털의 핵심 원리',
    description:
      'EQ와 게인, 페이더를 암기하지 않고 스스로 판단할 수 있도록 음파, 데시벨, 인간의 귀, 예배당 잔향, 디지털 샘플링의 원리를 시뮬레이터와 함께 배웁니다.',
    phaseLabel: '1단계 공개',
    accentColor: 'teal',
  },
  {
    id: 'm2',
    number: 2,
    code: 'Module 2',
    title: '신호 흐름과 현장 장비: 마이크에서 스피커까지',
    subtitle: '마이크·DI·밸런스드 케이블·게인 스테이징',
    description:
      '소리가 마이크에서 전기로 바뀌어 스테이지박스와 콘솔을 거쳐 메인 스피커에 도달하기까지의 전체 신호 경로와 올바른 게인 설정을 다룹니다.',
    phaseLabel: '2단계 예정',
    accentColor: 'amber',
  },
  {
    id: 'm3',
    number: 3,
    code: 'Module 3',
    title: '믹싱의 4대 도구: EQ·다이내믹스·공간계·밸런스',
    subtitle: '설교는 또렷하게, 찬양은 따뜻하고 풍성하게',
    description:
      '하이패스 필터와 파라메트릭 EQ, 컴프레서와 노이즈 게이트, 리버브/딜레이, 스테레오 밸런스를 예배 소스에 맞춰 적용하는 법을 배웁니다.',
    phaseLabel: '2단계 예정',
    accentColor: 'amber',
  },
  {
    id: 'm4',
    number: 4,
    code: 'Module 4',
    title: '베링거 디지털 콘솔 실전: X32·M32·XR18·WING',
    subtitle: '한국 교회에서 가장 많이 쓰는 디지털 믹서 완전 정복',
    description:
      'X32/M32 채널 스트립, 버스·DCA·매트릭스 라우팅, Scene/Snippet/Safe 관리, X32-Edit·Mixing Station 원격 제어까지 실전 중심으로 익힙니다.',
    phaseLabel: '3단계 예정',
    accentColor: 'slate',
  },
  {
    id: 'm5',
    number: 5,
    code: 'Module 5',
    title: '예배 현장 운영: 리허설·모니터·하울링 제어',
    subtitle: '긴장되는 주일 예배를 평안하게 이끄는 실전 운영법',
    description:
      '설교 마이크 최적화, 찬양팀 사운드체크 순서, 웨지·인이어 모니터 믹싱, 하울링(피드백) 예방과 즉각 대응, 주일 돌발 사고 대처법을 훈련합니다.',
    phaseLabel: '3단계 예정',
    accentColor: 'slate',
  },
  {
    id: 'm6',
    number: 6,
    code: 'Module 6',
    title: '온라인 송출·시스템 관리·건강한 방송팀 세우기',
    subtitle: '유튜브 방송 믹스부터 장비 유지보수와 후임 양성까지',
    description:
      '예배당 소리와 다른 온라인 방송 믹스(LUFS·Matrix/Bus 분리), 멀티트랙 녹음과 버추얼 사운드체크, 케이블·배터리 관리, 지속 가능한 봉사팀 문화를 정리합니다.',
    phaseLabel: '4단계 예정',
    accentColor: 'slate',
  },
];

export const LESSONS: LessonMeta[] = [
  // Module 0 (2 lessons — Phase 1 Ready)
  {
    id: 'm0-01',
    moduleId: 'm0',
    order: 1,
    slug: 'm0-01',
    title: '가장 좋은 음향은 ‘보이지 않는 음향’이다',
    subtitle: '예배 속 음향 봉사의 의미와 건강한 소통 언어',
    duration: '15분',
    summary:
      '회중이 음향을 의식하지 않고 말씀과 찬양에만 집중할 수 있을 때 가장 훌륭한 음향이 됩니다. 조정실의 영적 자리와 목회자·찬양팀과의 소통 원칙을 정리합니다.',
    ready: true,
    simulatorIds: [],
    behringerFocus: 'X32/M32 조정실 기본 시선 배치와 예배 중 페이더 운용 태도',
  },
  {
    id: 'm0-02',
    moduleId: 'm0',
    order: 2,
    slug: 'm0-02',
    title: '이 포털 활용법과 방송실 기본 안전 수칙',
    subtitle: '원리 중심 독학 로드맵과 전원·48V·청력 보호 원칙',
    duration: '18분',
    summary:
      '33강 커리큘럼을 주일 현장과 연결해 공부하는 방법, 스피커를 망가뜨리지 않는 전원 On/Off 순서, 48V 팬텀파워 안전 수칙, 85dB 청력 보호 기준을 익힙니다.',
    ready: true,
    simulatorIds: [],
    behringerFocus: 'X32 전원 시퀀스, 48V 팝 노이즈 방지(Mute 선행), Safe Level 습관',
  },

  // Module 1 (5 lessons — Phase 1 Ready)
  {
    id: 'm1-01',
    moduleId: 'm1',
    order: 3,
    slug: 'm1-01',
    title: '소리의 3요소: 주파수·진폭·배음',
    subtitle: '공기 진동이 목소리와 악기의 음색이 되기까지',
    duration: '25분',
    summary:
      '주파수(Hz)와 옥타브, 진폭과 음량, 그리고 같은 음높이에서도 피아노와 플루트 소리가 다르게 들리는 이유인 배음(Harmonics)의 원리를 파형 시뮬레이터로 직접 체험합니다.',
    ready: true,
    simulatorIds: ['wave'],
    behringerFocus: 'X32 RTA(실시간 주파수 분석기)로 설교 목소리와 악기 대역 읽기',
  },
  {
    id: 'm1-02',
    moduleId: 'm1',
    order: 4,
    slug: 'm1-02',
    title: '데시벨(dB) 완전 정복',
    subtitle: '+3dB/+6dB/+10dB, dBSPL·dBu·dBFS, 역제곱 법칙',
    duration: '25분',
    summary:
      '음향이 덧셈 대신 로그(dB)를 쓰는 이유, 디지털 콘솔 0dBFS의 절대 천장과 -18dBFS 기준, 스피커 거리가 두 배 멀어질 때마다 6dB씩 줄어드는 역제곱 법칙을 시뮬레이터로 익힙니다.',
    ready: true,
    simulatorIds: ['db-distance'],
    behringerFocus: 'X32 채널 미터 -18dBFS(녹색~노란색 경계) 기준과 Headroom 확보',
  },
  {
    id: 'm1-03',
    moduleId: 'm1',
    order: 5,
    slug: 'm1-03',
    title: '인간의 귀와 청각 심리',
    subtitle: '등청감 곡선, 주파수 마스킹, 청각 피로 관리',
    duration: '22분',
    summary:
      '볼륨을 줄이면 왜 저음과 고음이 먼저 사라지는지(플레처-먼슨 곡선), 피아노와 보컬이 서로 소리를 가리는 마스킹 현상, 긴 리허설 중 귀의 피로를 지키는 방법을 배웁니다.',
    ready: true,
    simulatorIds: [],
    behringerFocus: 'X32 EQ로 마스킹 대역(250~500Hz) 양보시키기 & 적정 음압 유지',
  },
  {
    id: 'm1-04',
    moduleId: 'm1',
    order: 6,
    slug: 'm1-04',
    title: '예배당 공간 음향과 위상(Phase)',
    subtitle: '직접음·잔향(RT60)·동위상/역위상·콤 필터링',
    duration: '26분',
    summary:
      '유리와 석재가 많은 한국 교회 예배당의 잔향(RT60) 특성, 두 소리가 만나 상쇄되는 위상 간섭, 강대상 마이크 두 개가 가까울 때 깡통 소리가 나는 콤 필터링 원리를 이해합니다.',
    ready: true,
    simulatorIds: [],
    behringerFocus: 'X32 채널 Phase Invert(Ø) 버튼 활용과 3:1 마이크 법칙',
  },
  {
    id: 'm1-05',
    moduleId: 'm1',
    order: 7,
    slug: 'm1-05',
    title: '아날로그와 디지털 오디오',
    subtitle: '샘플레이트·비트 뎁스·레이턴시·디지털 클리핑',
    duration: '24분',
    summary:
      '연속된 아날로그 전기 신호가 48kHz·24bit 디지털 숫자로 변환되는 원리, 인이어 모니터에서 지연(레이턴시)이 느껴지는 이유, 아날로그 포화와 디지털 클리핑의 치명적 차이를 정리합니다.',
    ready: true,
    simulatorIds: [],
    behringerFocus: 'X32 내부 48kHz/40bit 부동소수점 처리와 AES50 클럭 동기화',
  },

  // Module 2 (5 lessons — Phase 2 Planned)
  {
    id: 'm2-01',
    moduleId: 'm2',
    order: 8,
    slug: 'm2-01',
    title: '마이크의 원리와 종류: 다이내믹 vs 콘덴서',
    subtitle: '설교·보컬·성가대·악기별 올바른 마이크 선택과 지향성',
    duration: '24분',
    summary:
      '다이내믹·콘덴서·구즈넥·무선 핀/헤드셋 마이크의 구조 차이, 단일지향성(Cardioid)과 초지향성(Supercardioid)의 사각지대 활용법을 다룹니다.',
    ready: false,
    simulatorIds: ['polar-pattern'],
    behringerFocus: 'X32 프리앰프 48V 개별 인가 및 무선 수신기 출력 레벨 매칭',
  },
  {
    id: 'm2-02',
    moduleId: 'm2',
    order: 9,
    slug: 'm2-02',
    title: '케이블·커넥터·밸런스드 전송과 DI 박스',
    subtitle: 'XLR·TRS·TS 차이와 잡음을 막는 평형 전송의 마법',
    duration: '22분',
    summary:
      '왜 마이크 케이블은 3심 밸런스드(XLR)를 쓰는지, 건반과 어쿠스틱 기타에 왜 DI 박스가 필수인지, Ground Lift로 60Hz 험 노이즈를 잡는 원리를 배웁니다.',
    ready: false,
    simulatorIds: ['signal-flow'],
    behringerFocus: 'S16/DL32 스테이지박스 입력 구성과 AES50 CAT5e 차폐 케이블 규격',
  },
  {
    id: 'm2-03',
    moduleId: 'm2',
    order: 10,
    slug: 'm2-03',
    title: '전체 신호 흐름(Signal Flow) 한눈에 보기',
    subtitle: '입력·프리앰프·프로세싱·버스·출력까지의 지도',
    duration: '25분',
    summary:
      '소리가 나지 않을 때 당황하지 않고 원인을 10초 안에 추적할 수 있도록 입력에서 스피커까지의 신호 지도와 Pre/Post Fader 분기점을 완전히 익힙니다.',
    ready: false,
    simulatorIds: ['signal-flow'],
    behringerFocus: 'X32 블록 다이어그램과 Routing 탭(Input / Out 1-16 / AES50) 이해',
  },
  {
    id: 'm2-04',
    moduleId: 'm2',
    order: 11,
    slug: 'm2-04',
    title: '게인 스테이징(Gain Staging)의 정석',
    subtitle: '페이더를 올리기 전에 끝내는 깨끗한 소리 설계',
    duration: '24분',
    summary:
      '게인(Gain)과 페이더(Fader)의 역할 차이, 노이즈 플로어와 헤드룸 사이의 스위트 스팟(-18dBFS), PFL 솔로 미터로 정확한 게인을 맞추는 실전 루틴을 배웁니다.',
    ready: false,
    simulatorIds: ['gain-staging'],
    behringerFocus: 'X32 HA Gain 노브, Trim, Clip LED 확인 및 PFL 미터링',
  },
  {
    id: 'm2-05',
    moduleId: 'm2',
    order: 12,
    slug: 'm2-05',
    title: '앰프·스피커·크로스오버와 시스템 매칭',
    subtitle: '메인 스피커, 서브우퍼, 딜레이 스피커의 역할',
    duration: '20분',
    summary:
      '패시브/액티브 스피커 구조, 임피던스(Ω)와 출력 매칭, 서브우퍼 크로스오버와 중층 딜레이 스피커 시간 정렬의 기초를 이해합니다.',
    ready: false,
    simulatorIds: ['db-distance'],
    behringerFocus: 'X32 Matrix 출력을 이용한 메인·서브·딜레이 스피커 분리 제어',
  },

  // Module 3 (6 lessons — Phase 2 Planned)
  {
    id: 'm3-01',
    moduleId: 'm3',
    order: 13,
    slug: 'm3-01',
    title: '하이패스 필터(HPF)와 감산 EQ의 철학',
    subtitle: '소리를 맑게 만드는 가장 강력한 첫 번째 노브',
    duration: '24분',
    summary:
      '불필요한 초저역 웅웅거림을 정리하는 HPF(Low Cut) 설정 기준과, 올리기 전에 먼저 깎는 감산 EQ가 왜 예배 음향을 훨씬 자연스럽게 만드는지 배웁니다.',
    ready: false,
    simulatorIds: ['eq-lab'],
    behringerFocus: 'X32 Preamp 섹션 Low Cut(80~120Hz) 및 4밴드 PEQ 운용',
  },
  {
    id: 'm3-02',
    moduleId: 'm3',
    order: 14,
    slug: 'm3-02',
    title: '파라메트릭 EQ 완전 정복: Freq·Gain·Q',
    subtitle: '설교·보컬·피아노·기타·드럼 대역별 실전 가이드',
    duration: '28분',
    summary:
      '주파수(Freq), 증감폭(Gain), 대역폭(Q)의 3요소와 벨·쉘빙 필터의 차이, 설교 명료도와 찬양팀 악기 분리를 위한 실전 EQ 접근법을 익힙니다.',
    ready: false,
    simulatorIds: ['eq-lab'],
    behringerFocus: 'X32 View EQ 화면, RTA 오버레이(Pre/Post), PEQ/VEQ/LShv/HShv 모드',
  },
  {
    id: 'm3-03',
    moduleId: 'm3',
    order: 15,
    slug: 'm3-03',
    title: '컴프레서(Compressor) 원리와 실전 세팅',
    subtitle: '갑자기 커지는 설교와 보컬을 부드럽게 감싸기',
    duration: '28분',
    summary:
      'Threshold, Ratio, Attack, Release, Knee, Make-up Gain의 물리적 의미를 이해하고, 과도한 압축 없이 안정적인 설교·보컬 다이내믹을 만드는 법을 배웁니다.',
    ready: false,
    simulatorIds: ['compressor-lab'],
    behringerFocus: 'X32 Dynamics 컴프레서 그래프, Gain Reduction(GR) 3~6dB 기준',
  },
  {
    id: 'm3-04',
    moduleId: 'm3',
    order: 16,
    slug: 'm3-04',
    title: '노이즈 게이트(Gate)와 익스팬더 활용',
    subtitle: '안 쓸 때 마이크 잡음과 드럼 블리드 줄이기',
    duration: '22분',
    summary:
      '게이트가 소리를 자를 때 부자연스러워지는 이유와 Range(깊이)를 조절하는 익스팬더 활용법, 설교 마이크에 게이트를 조심해서 써야 하는 이유를 다룹니다.',
    ready: false,
    simulatorIds: ['gate-lab'],
    behringerFocus: 'X32 Gate 섹션의 EXP2/EXP3 모드와 Range 10~15dB 자연스러운 설정',
  },
  {
    id: 'm3-05',
    moduleId: 'm3',
    order: 17,
    slug: 'm3-05',
    title: '리버브와 딜레이: 공간감을 입히는 법',
    subtitle: '잔향이 많은 예배당에서 이펙트를 쓰는 지혜',
    duration: '24분',
    summary:
      'Pre-Delay와 Decay Time으로 가사 명료도를 해치지 않으면서 보컬에 따뜻한 공간감을 더하는 법, Send/Return 버스 구조와 리버브 EQ 정리를 익힙니다.',
    ready: false,
    simulatorIds: ['reverb-lab'],
    behringerFocus: 'X32 FX Rack(Vintage Room / Hall / Plate) & FX Return EQ(HPF/LPF)',
  },
  {
    id: 'm3-06',
    moduleId: 'm3',
    order: 18,
    slug: 'm3-06',
    title: '스테레오 이미지, 패닝과 전체 믹스 밸런스',
    subtitle: '예배당에서 모노와 스테레오를 어떻게 설계할까',
    duration: '20분',
    summary:
      '좌우 끝자리에 앉은 성도도 모든 악기를 들을 수 있는 교회용 절제된 패닝 원칙, 보컬 중심 믹스 계층 구조(Depth & Hierarchy)를 정리합니다.',
    ready: false,
    simulatorIds: ['mix-balance'],
    behringerFocus: 'X32 Stereo Link 채널 운영 및 LCR/LR+M 버스 전략',
  },

  // Module 4 (5 lessons — Phase 3 Planned)
  {
    id: 'm4-01',
    moduleId: 'm4',
    order: 19,
    slug: 'm4-01',
    title: '베링거 X32/M32 전체 구조와 채널 스트립',
    subtitle: '물리 노브·레이어·화면 구조를 한 번에 잡기',
    duration: '26분',
    summary:
      'X32 Full / Compact / Producer / Rack 및 M32의 하드웨어 레이아웃, Select 중심 조작 철학, Scribble Strip 색상·아이콘 정리 원칙을 익힙니다.',
    ready: false,
    simulatorIds: ['x32-console'],
    behringerFocus: 'X32 채널 스트립 7개 섹션(Config/Gate/Dyn/EQ/Bus/Main) 완독',
  },
  {
    id: 'm4-02',
    moduleId: 'm4',
    order: 20,
    slug: 'm4-02',
    title: 'Mix Bus·Subgroup·DCA·Matrix 완벽 구분',
    subtitle: '디지털 믹서 라우팅의 핵심 4총사',
    duration: '30분',
    summary:
      '모니터용 Pre-Fader Mix Bus, 묶음 프로세싱용 Subgroup, 볼륨 원격 제어용 DCA, 로비·유아실·방송실 출력용 Matrix의 차이를 실전 구성도로 정리합니다.',
    ready: false,
    simulatorIds: ['x32-console'],
    behringerFocus: 'X32 Sends on Fader 버튼과 16 Mix Bus / 8 DCA / 6 Matrix 설계',
  },
  {
    id: 'm4-03',
    moduleId: 'm4',
    order: 21,
    slug: 'm4-03',
    title: 'Scene·Snippet·Parameter Safe와 백업 습관',
    subtitle: '누가 만져도 3초 만에 주일 세팅으로 복구하기',
    duration: '24분',
    summary:
      '예배별 Scene 저장과 불러오기, 특정 채널만 바꾸는 Snippet, 게인이나 출력을 보호하는 Recall Safe 설정, USB 정기 백업 루틴을 익힙니다.',
    ready: false,
    simulatorIds: ['x32-console'],
    behringerFocus: 'X32 Show Control(Cues/Scenes/Snippets) & USB Export',
  },
  {
    id: 'm4-04',
    moduleId: 'm4',
    order: 22,
    slug: 'm4-04',
    title: 'XR18·X-Air와 WING 핵심 차이 가이드',
    subtitle: '태블릿 믹서 XR18과 차세대 WING 사용자 실전 팁',
    duration: '22분',
    summary:
      '소형 교회에서 널리 쓰는 XR18/MR18의 Wi-Fi 공유기 안정화 및 Mixing Station 활용, WING의 Source-Channel 분리 개념을 X32와 비교해 설명합니다.',
    ready: false,
    simulatorIds: [],
    behringerFocus: 'XR18 외부 5GHz 공유기 연결, X32-Edit / Mixing Station 단축 레이어',
  },
  {
    id: 'm4-05',
    moduleId: 'm4',
    order: 23,
    slug: 'm4-05',
    title: '내장 이펙터 랙과 GEQ·Automixer 활용',
    subtitle: 'X32가 숨겨둔 교회 실전 무기들',
    duration: '25분',
    summary:
      '강대상·사회자·기도자 마이크를 매끄럽게 관리하는 Dugan 스타일 Automixer, 모니터 피드백 제어용 31밴드 GEQ, Dual TruEQ 활용법을 다룹니다.',
    ready: false,
    simulatorIds: ['eq-lab'],
    behringerFocus: 'X32 Automix(X/Y 그룹)와 FX Slot 5~8 Insert GEQ 운용',
  },

  // Module 5 (5 lessons — Phase 3 Planned)
  {
    id: 'm5-01',
    moduleId: 'm5',
    order: 24,
    slug: 'm5-01',
    title: '설교·기도·사회 마이크 최적화 실전',
    subtitle: '목소리가 선명하고 편안하게 들리는 말씀 음향',
    duration: '24분',
    summary:
      '구즈넥·핀·이어셋·핸드 마이크별 위치와 HPF/EQ/컴프레서 출발점, 목회자 발성 변화에 흔들리지 않는 페이더 라이딩 요령을 배웁니다.',
    ready: false,
    simulatorIds: ['eq-lab', 'compressor-lab'],
    behringerFocus: '설교 채널 전용 DCA 배치와 Mute Group 분리',
  },
  {
    id: 'm5-02',
    moduleId: 'm5',
    order: 25,
    slug: 'm5-02',
    title: '찬양팀 사운드체크 15분 프로토콜',
    subtitle: '짧은 주일 아침, 빠르고 평안하게 밸런스 잡기',
    duration: '26분',
    summary:
      '드럼→베이스→건반→기타→보컬 순서로 라인체크·게인·모니터·전체 합주 밸런스를 15분 안에 정리하는 표준 진행 순서와 멘트 가이드를 제공합니다.',
    ready: false,
    simulatorIds: ['mix-balance'],
    behringerFocus: 'X32 Talkback 마이크 설정과 Sends on Fader 빠른 모니터 응대',
  },
  {
    id: 'm5-03',
    moduleId: 'm5',
    order: 26,
    slug: 'm5-03',
    title: '모니터 믹싱: 웨지 스피커 vs 인이어(IEM)',
    subtitle: '무대 볼륨을 줄이면 예배당 소리가 살아난다',
    duration: '25분',
    summary:
      '무대 웨지 스피커의 음량 경쟁(Stage Volume War)을 막는 배치법, P16-M 퍼스널 믹서와 스마트폰 인이어 연동, 모노/스테레오 IEM 운용 팁을 배웁니다.',
    ready: false,
    simulatorIds: [],
    behringerFocus: 'X32 Ultranet(P16-M) 16채널 출력 할당과 Pre-Fader 버스 규칙',
  },
  {
    id: 'm5-04',
    moduleId: 'm5',
    order: 27,
    slug: 'm5-04',
    title: '하울링(피드백)의 과학적 원인과 링잉아웃',
    subtitle: '당황하지 않고 3초 안에 잡고, 미리 예방하기',
    duration: '26분',
    summary:
      '마이크→앰프→스피커→마이크로 이어지는 피드백 루프의 물리학, 예배 전 안전한 링잉아웃 절차, RTA로 피드백 주파수를 찾는 훈련을 진행합니다.',
    ready: false,
    simulatorIds: ['feedback-trainer'],
    behringerFocus: 'X32 RTA + 31밴드 GEQ(Dual GEQ) 및 PEQ 좁은 Q(-3~-6dB) 컷',
  },
  {
    id: 'm5-05',
    moduleId: 'm5',
    order: 28,
    slug: 'm5-05',
    title: '주일 돌발 사고 대응 시뮬레이션',
    subtitle: '갑자기 소리가 안 나올 때, 잡음이 터질 때의 판단 트리',
    duration: '22분',
    summary:
      '예배 중 가장 흔한 6가지 돌발 상황(무선 마이크 배터리·주파수 혼선·케이블 단선·Mute Group 오작동·PC 영상 무음)의 단계별 점검 절차를 훈련합니다.',
    ready: false,
    simulatorIds: ['signal-flow'],
    behringerFocus: 'X32 Mute Groups, Channel Mute, Signal LED 빠른 육안 진단',
  },

  // Module 6 (5 lessons — Phase 4 Planned)
  {
    id: 'm6-01',
    moduleId: 'm6',
    order: 29,
    slug: 'm6-01',
    title: '온라인 유튜브 송출 믹스 설계',
    subtitle: '예배당 소리를 그대로 보내면 왜 답답할까?',
    duration: '28분',
    summary:
      '생소리(드럼·앰프)가 빠지는 온라인 방송의 특성, Post-Fader 전용 Broadcast Bus 구성, 목표 음량(-14 LUFS)과 리미터·엠비언스 마이크 활용을 배웁니다.',
    ready: false,
    simulatorIds: ['compressor-lab'],
    behringerFocus: 'X32 Post-Fader Stereo Broadcast Bus + Precision Limiter 인서트',
  },
  {
    id: 'm6-02',
    moduleId: 'm6',
    order: 30,
    slug: 'm6-02',
    title: '멀티트랙 녹음과 버추얼 사운드체크',
    subtitle: '찬양팀 없이도 혼자 믹싱을 연습하는 최고의 방법',
    duration: '24분',
    summary:
      'X-USB / X-LIVE SD카드로 주일 예배를 멀티트랙 녹음하고, 주중에 재생(Card Input)하며 EQ·컴프레서를 마음껏 연습하는 버추얼 사운드체크 워크플로를 익힙니다.',
    ready: false,
    simulatorIds: [],
    behringerFocus: 'X32 Routing Record/Play 토글과 X-USB 드라이버 32채널 연결',
  },
  {
    id: 'm6-03',
    moduleId: 'm6',
    order: 31,
    slug: 'm6-03',
    title: '영상·자막(PC) 오디오 연동과 립싱크 맞추기',
    subtitle: 'OBS·ATEM·노트북 소리를 노이즈 없이 받기',
    duration: '20분',
    summary:
      '노트북 전원 어댑터 험 노이즈를 없애는 USB 오디오 인터페이스·스테레오 DI 활용, 카메라 지연과 오디오 싱크(Delay ms) 맞추는 법을 다룹니다.',
    ready: false,
    simulatorIds: [],
    behringerFocus: 'X32 Aux In 1-6 활용 및 출력 딜레이(ms) 립싱크 보정',
  },
  {
    id: 'm6-04',
    moduleId: 'm6',
    order: 32,
    slug: 'm6-04',
    title: '케이블 정리·배터리 관리·정기 점검 루틴',
    subtitle: '고장 나지 않는 방송실을 만드는 작은 습관들',
    duration: '18분',
    summary:
      '오버-언더(8자) 케이블 감기, 무선 마이크 충전지 교체 주기, 콘솔 먼지 덮개와 분기별 단자 점검표로 장비 수명을 늘리는 방법을 배웁니다.',
    ready: false,
    simulatorIds: [],
    behringerFocus: 'X32 펌웨어 관리, 모터 페이더 캘리브레이션, Scene 월간 백업',
  },
  {
    id: 'm6-05',
    moduleId: 'm6',
    order: 33,
    slug: 'm6-05',
    title: '혼자 떠안지 않는 건강한 음향팀 세우기',
    subtitle: '매뉴얼화·인수인계·신입 봉사자 온보딩 가이드',
    duration: '20분',
    summary:
      '한 사람에게 의존하지 않는 로테이션 편성, 사진으로 남기는 1장짜리 방송실 매뉴얼, 신입 봉사자가 4주 안에 예배를 돕도록 이끄는 훈련 로드맵을 완성합니다.',
    ready: false,
    simulatorIds: [],
    behringerFocus: '우리 교회 전용 X32 기본 템플릿(Default Scene) 문서화',
  },
];

export const TOTAL_LESSONS = LESSONS.length;
export const READY_LESSONS = LESSONS.filter((l) => l.ready);

export function getModuleById(moduleId: string): ModuleMeta | undefined {
  return MODULES.find((m) => m.id === moduleId);
}

export function getLessonsByModule(moduleId: string): LessonMeta[] {
  return LESSONS.filter((l) => l.moduleId === moduleId).sort((a, b) => a.order - b.order);
}

export function getLessonBySlug(slug: string): LessonMeta | undefined {
  return LESSONS.find((l) => l.slug === slug);
}

export function getAdjacentLessons(slug: string): {
  prev: LessonMeta | null;
  next: LessonMeta | null;
} {
  const idx = LESSONS.findIndex((l) => l.slug === slug);
  if (idx === -1) return { prev: null, next: null };
  return {
    prev: idx > 0 ? LESSONS[idx - 1] : null,
    next: idx < LESSONS.length - 1 ? LESSONS[idx + 1] : null,
  };
}
