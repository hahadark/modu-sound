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
    title: '오리엔테이션: 예배와 음향 봉사의 역할',
    subtitle: '예배 음향의 목표와 방송실 안전',
    description:
      '예배 음향이 무엇을 목표로 하는지와 방송실 봉사자가 예배 안에서 맡는 일을 정리하고, 전원 순서, 48V 팬텀파워, 전원 접지, 청력 보호에 관한 안전 수칙을 다룬다.',
    phaseLabel: '필수 입문',
    accentColor: 'teal',
  },
  {
    id: 'm1',
    number: 1,
    code: 'Module 1',
    title: '소리의 물리학 기초',
    subtitle: '주파수·dB·청각·공간·디지털의 기본 원리',
    description:
      'EQ와 게인, 페이더를 외운 값이 아니라 원리로 판단할 수 있도록 음파와 데시벨, 귀의 특성, 예배당의 잔향과 위상, 디지털 오디오의 원리를 시뮬레이터와 함께 다룬다.',
    phaseLabel: '소리 물리',
    accentColor: 'teal',
  },
  {
    id: 'm2',
    number: 2,
    code: 'Module 2',
    title: '신호 흐름과 현장 장비: 마이크에서 스피커까지',
    subtitle: '마이크·케이블·DI·게인 스테이징·앰프와 스피커',
    description:
      '소리가 마이크에서 전기 신호로 바뀌어 스테이지박스와 콘솔을 거쳐 스피커에 이르는 경로를 따라가며, 각 장비의 역할과 단계마다 레벨을 맞추는 방법을 다룬다.',
    phaseLabel: '장비·신호',
    accentColor: 'amber',
  },
  {
    id: 'm3',
    number: 3,
    code: 'Module 3',
    title: '믹싱 도구: EQ·다이내믹스·공간계·밸런스',
    subtitle: '설교 명료도와 찬양 음색을 위한 믹싱 도구',
    description:
      '하이패스 필터와 파라메트릭 EQ, 컴프레서와 노이즈 게이트, 리버브와 딜레이, 패닝과 전체 밸런스를 설교와 찬양의 각 소스에 맞게 쓰는 방법을 다룬다.',
    phaseLabel: '믹싱 4대 도구',
    accentColor: 'amber',
  },
  {
    id: 'm4',
    number: 4,
    code: 'Module 4',
    title: '베링거 디지털 콘솔 운용: X32·M32·XR18·WING',
    subtitle: '교회에서 널리 쓰이는 베링거 계열 디지털 믹서',
    description:
      'X32/M32의 채널 스트립, 버스·DCA·매트릭스의 구분, 씬과 스니펫·Safe 관리, 내장 이펙터와 GEQ를 실제 조작 중심으로 다루고, XR18과 WING이 X32와 어떻게 다른지 정리한다.',
    phaseLabel: '베링거 실전',
    accentColor: 'slate',
  },
  {
    id: 'm5',
    number: 5,
    code: 'Module 5',
    title: '예배 현장 운영: 리허설·모니터·하울링 제어',
    subtitle: '설교 마이크부터 돌발 사고 대응까지',
    description:
      '설교·기도·사회 마이크 설정, 찬양팀 사운드체크 순서, 웨지와 인이어 모니터 믹싱, 하울링의 원인과 링잉아웃, 예배 중 돌발 사고에 대응하는 순서를 다룬다.',
    phaseLabel: '예배 현장',
    accentColor: 'slate',
  },
  {
    id: 'm6',
    number: 6,
    code: 'Module 6',
    title: '온라인 송출·시스템 관리·방송팀 운영',
    subtitle: '유튜브 방송 믹스부터 장비 유지보수와 후임 양성까지',
    description:
      '예배당과 다르게 만들어야 하는 온라인 방송 믹스(방송 전용 버스, LUFS), 멀티트랙 녹음과 버추얼 사운드체크, 영상과 소리의 싱크, 케이블·배터리 관리와 정기 점검, 음향팀 구성과 업무 분담을 다룬다.',
    phaseLabel: '송출·운영',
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
    title: '예배 음향의 원칙: 드러나지 않는 음향',
    subtitle: '예배 음향의 목표와 우선순위, 무대와의 소통',
    duration: '15분',
    summary:
      '회중이 음향을 의식하지 않고 말씀과 찬양에 집중하는 상태를 예배 음향의 목표로 삼고, 안정·명료도·음악적 완성도의 우선순위, 무대의 감각적 표현을 음향 용어로 옮겨 응답하는 방법, 예배 중 방송실 봉사자의 운용 태도를 다룬다.',
    ready: true,
    simulatorIds: [],
    behringerFocus: 'X32/M32에서 DCA와 스크리블 스트립으로 예배 중 만질 페이더를 한곳에 모으기',
  },
  {
    id: 'm0-02',
    moduleId: 'm0',
    order: 2,
    slug: 'm0-02',
    title: '포털 활용법과 방송실 기본 안전 수칙',
    subtitle: '공부하는 순서와 전원·48V·접지·청력 안전',
    duration: '18분',
    summary:
      '33강 교재와 시뮬레이터, 용어 사전, AI 팀장을 주일 현장과 연결해 공부하는 방법을 정리하고, 스피커를 보호하는 전원 순서, 48V 팬텀파워를 다룰 때의 주의점, 전원 접지와 그라운드 루프, 85dBA를 기준으로 한 청력 보호를 다룬다.',
    ready: true,
    simulatorIds: [],
    behringerFocus: 'X32/M32 Config/Preamp 섹션의 48V 버튼을 채널 뮤트 상태에서 조작하는 습관과 전원을 끄기 전의 확인',
  },

  // Module 1 (5 lessons — Phase 1 Ready)
  {
    id: 'm1-01',
    moduleId: 'm1',
    order: 3,
    slug: 'm1-01',
    title: '소리의 3요소: 주파수·진폭·배음',
    subtitle: '공기 진동과 음색의 관계',
    duration: '25분',
    summary:
      '소리를 공기 압력의 변화로 이해하고, 음높이를 정하는 주파수와 옥타브, 소리의 크기와 관련된 진폭, 음색을 만드는 배음과 소리의 시작·감쇠 모양을 파형 시뮬레이터로 확인한다.',
    ready: true,
    simulatorIds: ['wave'],
    behringerFocus: 'X32 RTA(실시간 주파수 분석기)로 설교 음성과 악기의 주파수 분포 읽기',
  },
  {
    id: 'm1-02',
    moduleId: 'm1',
    order: 4,
    slug: 'm1-02',
    title: '데시벨(dB)의 개념과 단위',
    subtitle: '비율의 단위 dB, 기준을 붙인 dBSPL·dBu·dBFS, 거리에 따른 음압',
    duration: '25분',
    summary:
      '데시벨이 두 값의 비를 로그로 나타낸 단위라는 점에서 출발해 전력의 10log와 전압·음압의 20log, +3·+6·+10dB의 뜻, dBSPL·dBu·dBFS의 기준값, 자유음장에서 거리가 2배가 될 때 약 6dB 줄어드는 역제곱 법칙과 실내에서 그 법칙이 어긋나는 이유를 다룬다.',
    ready: true,
    simulatorIds: ['db-distance'],
    behringerFocus: 'X32 미터의 dBFS 눈금과 페이더의 dB 눈금 구별, 평소 레벨 -18dBFS 부근을 출발점으로 한 헤드룸 확보',
  },
  {
    id: 'm1-03',
    moduleId: 'm1',
    order: 5,
    slug: 'm1-03',
    title: '인간의 귀와 청각 심리',
    subtitle: '등청감 곡선, 마스킹, 청각 피로와 청력 보호',
    duration: '22분',
    summary:
      '귀의 감도가 주파수와 음량에 따라 달라지는 등청감 곡선과 dBA 가중치, 한 소리가 다른 소리를 가리는 마스킹, 큰 소리에 오래 노출될 때 생기는 일시적 청력 저하와 노출 기준을 다루고, 이를 리허설 음량과 반주 대역 정리, 방송실의 귀 관리에 적용한다.',
    ready: true,
    simulatorIds: [],
    behringerFocus: 'X32 채널 EQ로 반주 악기의 겹치는 중저역을 덜어 보컬 자리 만들기와 EQ 켜고 끄기 비교',
  },
  {
    id: 'm1-04',
    moduleId: 'm1',
    order: 6,
    slug: 'm1-04',
    title: '예배당 공간 음향과 위상(Phase)',
    subtitle: '직접음·반사음·잔향 시간(RT60), 위상과 극성, 콤 필터링',
    duration: '26분',
    summary:
      '스피커에서 나온 소리가 직접음, 초기 반사음, 잔향으로 나뉘어 회중석에 닿는 과정과 잔향 시간(RT60), 음량을 올려도 말소리가 또렷해지지 않는 이유를 살피고, 시간 차로 생기는 위상차와 극성 반전의 차이, 같은 소리가 시간 차를 두고 합쳐질 때 생기는 콤 필터링과 3:1 법칙을 다룬다.',
    ready: true,
    simulatorIds: [],
    behringerFocus: 'X32 채널의 극성 반전(Ø) 켜고 끄기 비교, 쓰지 않는 마이크 닫기, 말하는 마이크가 여럿일 때의 Automix',
  },
  {
    id: 'm1-05',
    moduleId: 'm1',
    order: 7,
    slug: 'm1-05',
    title: '아날로그와 디지털 오디오',
    subtitle: '샘플레이트·비트 뎁스·레이턴시·디지털 클리핑과 클럭',
    duration: '24분',
    summary:
      '아날로그 신호가 ADC에서 숫자로 바뀌고 DAC에서 전압으로 돌아오는 과정, 샘플레이트와 나이퀴스트 주파수, 비트 뎁스와 다이내믹 레인지, 디지털 처리에서 생기는 지연과 인이어 모니터, 0dBFS에서 잘리는 디지털 클리핑, 장비 사이의 샘플레이트와 클럭 맞추기를 다룬다.',
    ready: true,
    simulatorIds: [],
    behringerFocus: 'X32의 48kHz 운용과 클럭 동기 확인, 입력단 클리핑을 페이더가 아닌 입력 게인으로 해결하기',
  },

  // Module 2 (5 lessons — Phase 2 Planned)
  {
    id: 'm2-01',
    moduleId: 'm2',
    order: 8,
    slug: 'm2-01',
    title: '마이크의 원리와 종류: 다이내믹 vs 콘덴서',
    subtitle: '변환 방식·형태·지향성으로 고르는 교회 마이크',
    duration: '24분',
    summary:
      '다이내믹과 콘덴서 마이크가 소리를 전기로 바꾸는 방식, 핸드·구즈넥·핀·이어셋의 쓰임새, 지향 패턴의 사각지대를 이용한 웨지 배치, 근접 효과와 팬텀파워, 무선 마이크 운용의 기본을 다룬다.',
    ready: true,
    simulatorIds: ['polar-pattern'],
    behringerFocus: 'X32 채널별 48V 설정과 무선 수신기 출력 레벨 확인',
  },
  {
    id: 'm2-02',
    moduleId: 'm2',
    order: 9,
    slug: 'm2-02',
    title: '케이블·커넥터·밸런스드 전송과 DI 박스',
    subtitle: '신호의 크기와 잡음 차단 방식으로 고르는 연결',
    duration: '22분',
    summary:
      '언밸런스드와 밸런스드 전송의 차이와 차동 입력이 잡음을 지우는 원리, 커넥터별 쓰임새, 건반·기타·노트북을 DI 박스로 연결하는 이유와 패시브·액티브 DI의 선택, 그라운드 루프와 Ground Lift로 험을 줄이는 방법을 다룬다.',
    ready: true,
    simulatorIds: ['signal-flow'],
    behringerFocus: 'S16·DL32 스테이지박스 입력 구성과 AES50 연결용 차폐 CAT5e 케이블',
  },
  {
    id: 'm2-03',
    moduleId: 'm2',
    order: 10,
    slug: 'm2-03',
    title: '전체 신호 흐름(Signal Flow)',
    subtitle: '입력·프리앰프·채널 처리·버스·출력으로 이어지는 신호 지도',
    duration: '25분',
    summary:
      '마이크에서 스피커까지 신호가 거치는 단계와 구간마다 다른 신호의 크기, 버스로 보내는 신호를 페이더 앞과 뒤에서 나누는 Pre/Post Fader의 차이, 소리가 나지 않을 때 신호가 사라진 지점을 좁혀 가는 점검 순서를 다룬다.',
    ready: true,
    simulatorIds: ['signal-flow'],
    behringerFocus: 'X32 블록 다이어그램과 라우팅 설정(입력, Out 1-16, AES50)',
  },
  {
    id: 'm2-04',
    moduleId: 'm2',
    order: 11,
    slug: 'm2-04',
    title: '게인 스테이징(Gain Staging)',
    subtitle: '페이더를 만지기 전에 입력 레벨을 맞추는 일',
    duration: '24분',
    summary:
      'HA 게인과 페이더의 역할 차이, 노이즈 플로어와 0dBFS 사이에서 평균 -18dBFS 부근을 출발점으로 삼는 이유, PFL 미터로 채널 게인을 맞추는 순서와 예배 중 입력 클리핑에 대응하는 방법을 다룬다.',
    ready: true,
    simulatorIds: ['gain-staging'],
    behringerFocus: 'X32의 Gain 노브와 입력 미터, 디지털 입력의 트림, PFL 솔로 확인',
  },
  {
    id: 'm2-05',
    moduleId: 'm2',
    order: 12,
    slug: 'm2-05',
    title: '앰프·스피커·크로스오버와 시스템 매칭',
    subtitle: '패시브·액티브 스피커, 임피던스, 서브우퍼와 딜레이 스피커',
    duration: '20분',
    summary:
      '파워앰프와 스피커의 역할, 패시브와 액티브 스피커의 연결 차이, 임피던스와 앰프 출력의 관계, 서브우퍼와 메인 스피커의 대역을 나누는 크로스오버, 뒤쪽 보조 스피커의 지연 시간 계산과 전원 순서를 다룬다.',
    ready: true,
    simulatorIds: ['db-distance'],
    behringerFocus: 'X32 Matrix 출력으로 메인·서브·보조 스피커를 나누어 제어하기',
  },

  // Module 3 (6 lessons — Phase 2 Planned)
  {
    id: 'm3-01',
    moduleId: 'm3',
    order: 13,
    slug: 'm3-01',
    title: '하이패스 필터(HPF)와 감산 EQ',
    subtitle: 'HPF로 시작하는 채널 음색 정리',
    duration: '24분',
    summary:
      'HPF(Low Cut)가 차단 주파수 아래를 경사를 두고 줄이는 원리와 소스별 출발 주파수를 정리하고, 모자란 대역을 올리기 전에 남는 대역을 먼저 줄이는 감산 EQ의 근거를 헤드룸·하울링 여유·청감의 관점에서 다룬다.',
    ready: true,
    simulatorIds: ['eq-lab'],
    behringerFocus: 'X32 Config/Preamp 섹션의 Low Cut(설교·보컬 80~120Hz 출발)과 4밴드 PEQ의 감산 운용',
  },
  {
    id: 'm3-02',
    moduleId: 'm3',
    order: 14,
    slug: 'm3-02',
    title: '파라메트릭 EQ: Freq·Gain·Q',
    subtitle: '주파수·증감폭·대역폭으로 문제 대역을 찾아 다루기',
    duration: '28분',
    summary:
      '파라메트릭 EQ의 세 조절값인 주파수, 증감폭, Q가 곡선을 어떻게 바꾸는지와 벨·쉘빙·좁은 컷의 쓰임을 정리하고, 문제 대역을 찾는 방법과 설교·보컬·악기별 출발점, 합주에서 대역을 나누어 맡기는 방법을 다룬다.',
    ready: true,
    simulatorIds: ['eq-lab'],
    behringerFocus: 'X32 채널 4밴드 EQ의 Freq·Gain·Q와 밴드 형태(PEQ·VEQ·쉘빙), EQ 화면의 RTA Pre/Post 비교',
  },
  {
    id: 'm3-03',
    moduleId: 'm3',
    order: 15,
    slug: 'm3-03',
    title: '컴프레서(Compressor) 원리와 설정',
    subtitle: '설교와 보컬의 큰 음량 변화를 고르게 다듬기',
    duration: '28분',
    summary:
      '컴프레서의 Threshold, Ratio, Knee, Attack, Release, Make-up Gain이 각각 무엇을 정하는지와, 메이크업 게인이 하울링 여유를 줄이는 원리를 정리하고, Gain Reduction 미터를 기준으로 설교·보컬·악기 채널에 출발점을 잡는 방법을 다룬다.',
    ready: true,
    simulatorIds: ['compressor-lab'],
    behringerFocus: 'X32 채널 다이내믹스의 컴프레서 파라미터와 GR 미터 읽기, 검출 방식(Peak/RMS)의 차이',
  },
  {
    id: 'm3-04',
    moduleId: 'm3',
    order: 16,
    slug: 'm3-04',
    title: '노이즈 게이트(Gate)와 익스팬더 활용',
    subtitle: '쉬는 마이크의 잡음과 블리드를 줄이는 방법',
    duration: '22분',
    summary:
      '게이트와 하향 익스팬더가 Threshold 아래의 작은 소리를 줄이는 방식의 차이, Range·Hold·Release가 말끝 잘림과 채터링에 미치는 영향, 드럼과 보컬과 설교 마이크에서 각각 어느 정도로 쓰는지를 다룬다.',
    ready: true,
    simulatorIds: ['gate-lab'],
    behringerFocus: 'X32 채널 게이트의 모드(GATE·EXP2·EXP3 등)와 Range·Hold·Release, 키 필터 활용',
  },
  {
    id: 'm3-05',
    moduleId: 'm3',
    order: 17,
    slug: 'm3-05',
    title: '리버브와 딜레이: 공간감 설정',
    subtitle: '예배당의 잔향을 고려한 리버브·딜레이 운용',
    duration: '24분',
    summary:
      '예배당 자체의 잔향 시간을 먼저 확인한 뒤 보컬에 공간감을 더하는 방법으로서 Pre-Delay와 Decay, 리버브 리턴의 저역·고역 정리를 다루고, 리버브와 딜레이를 포스트 페이더 센드와 리턴으로 운용하는 이유와 템포에 맞춘 딜레이 시간 계산을 정리한다.',
    ready: true,
    simulatorIds: ['reverb-lab'],
    behringerFocus: 'X32 FX 슬롯을 믹스 버스 센드로 쓰는 구조, 포스트 페이더 센드와 FX 리턴, 리버브 파라미터(Pre Delay·Decay·저역/고역 컷)',
  },
  {
    id: 'm3-06',
    moduleId: 'm3',
    order: 18,
    slug: 'm3-06',
    title: '스테레오 이미지, 패닝과 전체 믹스 밸런스',
    subtitle: '모든 좌석을 고려한 패닝과 보컬 중심 밸런스',
    duration: '20분',
    summary:
      '예배당의 왼쪽 끝과 오른쪽 끝 좌석에서도 모든 파트가 들리도록 패닝 폭을 제한하는 이유와 기준을 정리하고, 좌우·주파수·앞뒤로 소스를 나누어 놓는 방법과 말씀과 노래를 앞세우는 밸런스 순서, 전체 음량이 조금씩 올라가는 현상을 막는 방법을 다룬다.',
    ready: true,
    simulatorIds: ['mix-balance'],
    behringerFocus: 'X32 스테레오 링크(홀수·짝수 채널 쌍), DCA로 밸런스 계층 다루기, Main LR과 모노 버스',
  },

  // Module 4 (5 lessons — Phase 3 Planned)
  {
    id: 'm4-01',
    moduleId: 'm4',
    order: 19,
    slug: 'm4-01',
    title: '베링거 X32/M32 전체 구조와 채널 스트립',
    subtitle: '공용 노브·페이더 레이어·화면으로 이루어진 조작 구조',
    duration: '26분',
    summary:
      'X32 Full·Compact·Producer·Rack과 M32의 입출력과 페이더 구성을 비교하고, SELECT한 채널 하나를 공용 노브와 화면으로 다루는 조작 방식, 페이더 레이어, 채널 스트립의 신호 순서, Scribble Strip의 이름과 색 규칙을 정리한다.',
    ready: true,
    simulatorIds: ['x32-console'],
    behringerFocus: 'X32 상판 채널 스트립 섹션(Config/Preamp·Gate·Dynamics·EQ·Bus Sends·Main Bus)과 SELECT·VIEW 조작',
  },
  {
    id: 'm4-02',
    moduleId: 'm4',
    order: 20,
    slug: 'm4-02',
    title: 'Mix Bus·Subgroup·DCA·Matrix 구분',
    subtitle: '디지털 믹서의 네 가지 묶음·보내기 도구',
    duration: '30분',
    summary:
      '오디오가 실제로 지나가는지와 무엇을 모아 어디로 보내는지를 기준으로 Mix Bus·Subgroup·DCA·Matrix를 구별하고, Pre/Post 전송 지점, Sends on Fader 조작, 교회용 버스·DCA·Matrix 배치표를 정리한다.',
    ready: true,
    simulatorIds: ['x32-console'],
    behringerFocus: 'X32 Sends on Fader와 16 Mix Bus·8 DCA·6 Matrix 배치',
  },
  {
    id: 'm4-03',
    moduleId: 'm4',
    order: 21,
    slug: 'm4-03',
    title: 'Scene·Snippet·Parameter Safe와 백업',
    subtitle: '다른 사람이 만진 콘솔을 주일 설정으로 되돌리는 절차',
    duration: '24분',
    summary:
      'X32 Show 안에서 Cue·Scene·Snippet이 맡는 범위를 구별하고, Scene을 불러와도 바뀌지 않게 지키는 Recall Safe, 예배별 Scene 번호 규칙, USB 백업과 주일 아침 복구 절차를 다룬다.',
    ready: true,
    simulatorIds: ['x32-console'],
    behringerFocus: 'X32 Scenes 화면의 Cue·Scene·Snippet과 Safe 설정, USB 내보내기',
  },
  {
    id: 'm4-04',
    moduleId: 'm4',
    order: 22,
    slug: 'm4-04',
    title: 'XR18·X-Air와 WING의 차이',
    subtitle: 'X32와 비교한 XR18의 무선 운용과 WING의 구조',
    duration: '22분',
    summary:
      'X32·XR18·WING의 규모와 조작 방식을 비교하고, 앱으로만 조작하는 XR18을 믹싱 전용 공유기로 안정적으로 연결하는 구성, 봉사자용 간소화 화면, WING의 Source와 Channel 분리 구조를 다룬다.',
    ready: true,
    simulatorIds: [],
    behringerFocus: 'XR18의 유선 공유기 연결, X AIR Edit·Mixing Station 화면 구성, WING의 Source·Channel',
  },
  {
    id: 'm4-05',
    moduleId: 'm4',
    order: 23,
    slug: 'm4-05',
    title: '내장 이펙터 랙과 GEQ·Automixer 활용',
    subtitle: 'X32 내장 FX 슬롯과 GEQ, Automixer의 교회 운용',
    duration: '25분',
    summary:
      'X32 FX 랙 8개 슬롯의 센드와 인서트 연결을 구별하고, 번갈아 말하는 마이크들을 게인 공유 방식으로 관리하는 Automixer, 모니터 버스에 인서트하는 31밴드 Dual GEQ와 TruEQ의 운용을 다룬다.',
    ready: true,
    simulatorIds: ['eq-lab'],
    behringerFocus: 'X32 FX 슬롯 1~4(센드·인서트)와 5~8(인서트 전용), 채널 1~8의 Automix X/Y 그룹',
  },

  // Module 5 (5 lessons — Phase 3 Planned)
  {
    id: 'm5-01',
    moduleId: 'm5',
    order: 24,
    slug: 'm5-01',
    title: '설교·기도·사회 마이크 설정',
    subtitle: '말씀 순서 마이크의 위치·처리·운용',
    duration: '24분',
    summary:
      '입과 마이크의 거리가 명료도와 하울링 여유를 함께 정한다는 원리에서 출발해 마이크 종류별 위치, 게인·HPF·감산 EQ·컴프레서의 출발점, 페이더 라이딩, 사용자가 자주 바뀌는 기도·사회 마이크의 운용을 다룬다.',
    ready: true,
    simulatorIds: ['eq-lab', 'compressor-lab'],
    behringerFocus: 'X32 설교·사회 채널의 DCA 고정 배정과 Mute Group 분리',
  },
  {
    id: 'm5-02',
    moduleId: 'm5',
    order: 25,
    slug: 'm5-02',
    title: '찬양팀 사운드체크 15분 프로토콜',
    subtitle: '주일 아침 짧은 시간의 점검 순서',
    duration: '26분',
    summary:
      '라인체크, 게인과 악기, 모니터, 합주 밸런스의 네 단계를 15분 안에 진행하는 순서와 그 순서를 바꿀 수 없는 이유, 인도자 보컬을 중심에 두는 밸런스 기준, 토크백으로 찬양팀과 짧고 구체적으로 소통하는 방법을 다룬다.',
    ready: true,
    simulatorIds: ['mix-balance'],
    behringerFocus: 'X32 토크백 목적지 설정과 Sends on Fader로 모니터 전송 맞추기',
  },
  {
    id: 'm5-03',
    moduleId: 'm5',
    order: 26,
    slug: 'm5-03',
    title: '모니터 믹싱: 웨지 스피커 vs 인이어(IEM)',
    subtitle: '무대 음량과 객석 소리의 관계',
    duration: '25분',
    summary:
      '웨지 모니터 음량이 서로 올라가는 순환과 그것이 객석 소리와 하울링에 미치는 영향, 마이크 지향성의 사각지대를 이용한 웨지 배치, 찬양팀의 요청을 음향 조치로 옮기는 방법, 인이어와 P16-M 퍼스널 모니터의 운용을 다룬다.',
    ready: true,
    simulatorIds: [],
    behringerFocus: 'X32 Ultranet(P16) 16채널 출력 할당과 Pre-Fader 모니터 버스',
  },
  {
    id: 'm5-04',
    moduleId: 'm5',
    order: 27,
    slug: 'm5-04',
    title: '하울링(피드백)의 원인과 링잉아웃',
    subtitle: '하울링이 커지는 조건과 예방·응급 대응',
    duration: '26분',
    summary:
      '마이크에서 스피커를 거쳐 다시 마이크로 돌아오는 피드백 루프가 스스로 커지는 조건, 하울링 여유를 늘리는 방법의 우선순위, 예배 전 링잉아웃 절차와 안전 수칙, 예배 중 응급 대응과 과도한 EQ 컷의 문제를 다룬다.',
    ready: true,
    simulatorIds: ['feedback-trainer'],
    behringerFocus: 'X32 RTA로 하울링 주파수 찾기와 GEQ·PEQ의 좁은 컷(-3~-6dB)',
  },
  {
    id: 'm5-05',
    moduleId: 'm5',
    order: 28,
    slug: 'm5-05',
    title: '주일 돌발 사고 대응 시뮬레이션',
    subtitle: '무음과 잡음이 생겼을 때의 판단 순서',
    duration: '22분',
    summary:
      '예배 중 소리가 나지 않거나 잡음이 날 때 입력 미터로 고장 구간을 콘솔 앞뒤로 나누는 판단 순서와, 무선 마이크 방전·무선 혼선·케이블 불량·Mute Group 오조작·PC 영상 무음·팝과 험의 여섯 가지 대표 사고에 대한 첫 조치와 예방을 다룬다.',
    ready: true,
    simulatorIds: ['signal-flow'],
    behringerFocus: 'X32 미터·Mute·Mute Group·DCA 상태를 눈으로 확인하는 순서',
  },

  // Module 6 (5 lessons — Phase 4 Planned)
  {
    id: 'm6-01',
    moduleId: 'm6',
    order: 29,
    slug: 'm6-01',
    title: '온라인 유튜브 송출 믹스 설계',
    subtitle: '예배당에서 듣는 소리와 송출되는 소리의 차이',
    duration: '28분',
    summary:
      '무대 생소리가 담기지 않는 송출 신호의 특성, 매트릭스 복사와 Post-Fader 송출 버스의 차이, LUFS와 트루 피크의 기준, 송출 버스의 컴프레서·리미터와 앰비언스 마이크 운용을 다룬다.',
    ready: true,
    simulatorIds: ['compressor-lab'],
    behringerFocus: 'X32 Post-Fader 스테레오 송출 버스와 Precision Limiter 인서트',
  },
  {
    id: 'm6-02',
    moduleId: 'm6',
    order: 30,
    slug: 'm6-02',
    title: '멀티트랙 녹음과 버추얼 사운드체크',
    subtitle: '찬양팀 없이 녹음 파일로 하는 믹싱 연습',
    duration: '24분',
    summary:
      '주일 예배의 입력을 X-USB 또는 X-LIVE 카드로 멀티트랙 녹음하고, 주중에 그 트랙을 콘솔 입력으로 되돌려 EQ·컴프레서·송출 믹스를 연습하는 버추얼 사운드체크의 신호 경로와 전환 절차, 주의점을 다룬다.',
    ready: true,
    simulatorIds: [],
    behringerFocus: 'X32 Card Out 녹음 경로, 입력 블록의 Card 전환과 연습 뒤 무대 입력 복구',
  },
  {
    id: 'm6-03',
    moduleId: 'm6',
    order: 31,
    slug: 'm6-03',
    title: '영상·자막(PC) 오디오 연동과 립싱크 맞추기',
    subtitle: '자막 PC 연결, 송출 장비 레벨, 영상 지연 보정',
    duration: '20분',
    summary:
      '자막·영상 노트북을 믹서에 연결할 때 생기는 그라운드 루프 잡음의 원인과 해결책, OBS와 ATEM 같은 송출 장비로 보내는 레벨, 카메라와 영상 처리 지연 때문에 어긋나는 립싱크를 송출 경로의 오디오 딜레이로 맞추는 방법을 다룬다.',
    ready: true,
    simulatorIds: [],
    behringerFocus: 'X32 Aux In 라인 입력으로 PC 받기, 송출 출력 딜레이와 OBS Sync Offset으로 립싱크 보정',
  },
  {
    id: 'm6-04',
    moduleId: 'm6',
    order: 32,
    slug: 'm6-04',
    title: '케이블 정리·배터리 관리·정기 점검 루틴',
    subtitle: '고장을 줄이는 케이블·배터리·콘솔 관리 습관',
    duration: '18분',
    summary:
      '케이블 단선을 줄이는 오버-언더 감기, 알카라인 건전지와 니켈수소 충전지의 방전 특성에 맞춘 무선 마이크 배터리 관리, 콘솔 먼지 관리와 Show 백업, 주간·월간·분기별 점검 루틴을 다룬다.',
    ready: true,
    simulatorIds: [],
    behringerFocus: 'X32 Show 파일 USB 백업, 모터 페이더 점검과 보정, 펌웨어 업데이트 시기',
  },
  {
    id: 'm6-05',
    moduleId: 'm6',
    order: 33,
    slug: 'm6-05',
    title: '음향팀 구성과 업무 분담',
    subtitle: '순번 편성·한 장짜리 안내문·신입 봉사자 훈련',
    duration: '20분',
    summary:
      '한 사람에게 기대지 않는 순번 편성과 인수인계, 처음 온 사람도 따라 할 수 있는 한 장짜리 방송실 안내문, 신입 봉사자를 네 주에 걸쳐 단계적으로 예배 운용에 참여시키는 과정과 팀 운영의 원칙을 다룬다.',
    ready: true,
    simulatorIds: [],
    behringerFocus: 'X32 주일 기본 Scene 고정, Recall Safe와 스크리블 스트립 색으로 운용 표준화',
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
