import { GLOSSARY_M2 } from './glossary-m2';
import { GLOSSARY_M3 } from './glossary-m3';
import { GLOSSARY_M4_M5 } from './glossary-m4-m5';
import { GLOSSARY_M6 } from './glossary-m6';

export type GlossaryCategory =
  | '소리·물리'
  | '마이크·장비'
  | '신호·레벨'
  | '믹싱·이펙트'
  | '베링거·디지털'
  | '예배·현장';

export interface GlossaryTerm {
  id: string;
  term: string;
  en: string;
  category: GlossaryCategory;
  shortDef: string;
  detail: string;
  behringerNote: string;
  relatedLessonSlug: string;
}

export const GLOSSARY_CATEGORIES: GlossaryCategory[] = [
  '소리·물리',
  '마이크·장비',
  '신호·레벨',
  '믹싱·이펙트',
  '베링거·디지털',
  '예배·현장',
];

const BASE_GLOSSARY_TERMS: GlossaryTerm[] = [
  // 1. 소리·물리 (14개)
  {
    id: 'frequency',
    term: '주파수',
    en: 'Frequency (Hz)',
    category: '소리·물리',
    shortDef: '소리의 압력 변화가 1초 동안 되풀이되는 횟수로, 음높이를 정한다.',
    detail:
      '단위는 헤르츠(Hz)이며 값이 낮을수록 낮은 음, 높을수록 높은 음으로 들린다. 청력이 건강한 젊은 사람은 대략 20Hz에서 20kHz까지 듣고, 나이가 들면 높은 쪽부터 들리는 범위가 줄어든다. 귀는 음높이의 간격을 주파수의 차가 아니라 비로 느끼므로 주파수는 몇 배 차이인지로 생각하는 편이 실제로 들리는 변화와 맞는다. 말의 내용을 알아듣는 데에는 대략 2~4kHz 대역이 중요하다.',
    behringerNote: 'X32의 EQ 화면과 RTA는 가로축에 20Hz부터 20kHz까지를 로그 눈금으로 표시하므로, 화면 한가운데는 10kHz가 아니라 대략 600Hz 부근이다.',
    relatedLessonSlug: 'm1-01',
  },
  {
    id: 'amplitude',
    term: '진폭',
    en: 'Amplitude',
    category: '소리·물리',
    shortDef: '파형이 중심에서 위아래로 벗어나는 폭, 곧 압력 변화의 크기로, 소리의 크기와 관련된다.',
    detail:
      '주파수가 같다면 진폭이 클수록 소리가 크게 들리지만, 귀의 감도가 주파수마다 달라서 진폭과 귀로 느끼는 음량이 같은 것은 아니다. 믹서 안에서는 전기 신호의 크기가 진폭이며, 프리앰프 게인이나 페이더를 올리면 파형의 모양은 그대로 둔 채 진폭만 커진다. 진폭이 장비의 한계를 넘으면 파형 꼭대기가 잘리는 클리핑이 일어난다.',
    behringerNote: 'X32의 채널 미터는 신호의 크기를 dBFS 눈금으로 보여 주며, 맨 위에 가까울수록 디지털 상한인 0dBFS에 가깝다.',
    relatedLessonSlug: 'm1-01',
  },
  {
    id: 'harmonics',
    term: '배음',
    en: 'Harmonics / Overtones',
    category: '소리·물리',
    shortDef: '기본음 주파수의 2배, 3배, 4배 같은 정수배 자리에서 함께 울리는 성분으로, 그 구성에 따라 음색이 달라진다.',
    detail:
      '피아노와 플루트가 같은 높이의 음을 내도 구별되는 것은 각 배음의 세기 비율이 다르고, 소리가 시작되고 사그라지는 모양도 다르기 때문이다. 440Hz 음이라면 배음은 880Hz, 1,320Hz, 1,760Hz 자리에 놓인다. 특정 차수의 배음이 특정한 느낌을 만든다고 단정하기는 어렵고 여러 배음의 비율이 전체 음색을 정하며, 클리핑처럼 파형이 찌그러지면 원래 없던 배음이 생긴다.',
    behringerNote: 'EQ는 기본 주파수를 바꾸지 않으므로 음높이는 그대로 두고 기본음과 배음 사이의 세기 비율만 바꾼다. 목소리가 먹먹할 때 200~400Hz 부근의 낮은 배음이 과하지 않은지 먼저 확인하는 것도 이 때문이다.',
    relatedLessonSlug: 'm1-01',
  },
  {
    id: 'octave',
    term: '옥타브',
    en: 'Octave',
    category: '소리·물리',
    shortDef: '주파수가 2배 또는 절반이 되는 간격이다.',
    detail:
      '100Hz의 한 옥타브 위는 200Hz, 그 위는 400Hz이며, 가청 범위인 20Hz에서 20kHz까지는 약 10옥타브다. 귀는 100Hz에서 200Hz로 오를 때와 1kHz에서 2kHz로 오를 때를 같은 간격으로 느끼므로 EQ와 RTA 화면의 가로축은 로그 눈금으로 그린다. 필터의 경사를 옥타브마다 줄어드는 양(dB/oct)으로 나타내는 것도 같은 까닭이다.',
    behringerNote: 'X32 FX 랙의 31밴드 그래픽 EQ는 1/3옥타브 간격의 고정 주파수를 쓰므로 이웃한 세 밴드가 대략 한 옥타브를 차지한다.',
    relatedLessonSlug: 'm1-01',
  },
  {
    id: 'decibel',
    term: '데시벨',
    en: 'Decibel (dB)',
    category: '소리·물리',
    shortDef: '두 값의 비율을 로그로 나타낸 단위로, 소리의 크기와 신호 레벨을 표시할 때 쓴다.',
    detail:
      'dB는 기준값에 대한 비율이므로 dBSPL, dBu, dBFS처럼 무엇을 기준으로 삼았는지가 함께 붙어야 절대적인 크기를 뜻한다. 전력으로는 +3dB가 약 2배, 음압과 전압으로는 +6dB가 약 2배이며, 귀로 느끼는 크기가 대략 2배가 되려면 +10dB 정도가 필요하다.',
    behringerNote: 'X32 페이더 눈금의 0dB는 신호를 키우지도 줄이지도 않고 통과시키는 위치(유니티 게인)를 뜻하며, 소리가 없다는 뜻이 아니다.',
    relatedLessonSlug: 'm1-02',
  },
  {
    id: 'dbspl',
    term: 'dBSPL',
    en: 'Decibel Sound Pressure Level',
    category: '소리·물리',
    shortDef: '공기 중 음압의 크기를 20μPa 기준으로 나타낸 단위다.',
    detail:
      '20μPa는 1kHz 부근에서 건강한 귀가 겨우 들을 수 있는 음압이며 이것을 0dBSPL로 삼는다. 조용한 빈 예배당의 배경 소음은 대략 35~45dBSPL이고, 설교는 대략 70~80dBSPL, 찬양은 80~90dBSPL 범위에서 운용하는 경우가 많다. 알맞은 음량은 공간과 회중에 따라 다르므로 이 값은 출발점으로만 쓴다.',
    behringerNote: '소음계나 스마트폰 측정 앱으로 회중석 가운데의 음압을 재면서 X32의 Main LR 레벨을 정한다. 스마트폰 앱은 기기마다 오차가 있으므로 같은 기기로 잰 값끼리 비교한다.',
    relatedLessonSlug: 'm1-02',
  },
  {
    id: 'dbfs',
    term: 'dBFS',
    en: 'Decibel Full Scale',
    category: '소리·물리',
    shortDef: '디지털 장비가 나타낼 수 있는 최대 레벨을 0dBFS로 두고 그 아래를 음수로 표시하는 눈금이다.',
    detail:
      '디지털 신호는 0dBFS를 넘을 수 없으므로 그 이상이 들어오면 파형 꼭대기가 잘리는 디지털 클리핑이 일어나 찌그러진 소리가 난다. 순간적인 피크를 받아 줄 여유를 남기기 위해 평균 레벨은 출발점으로 -18dBFS 부근에 두는 경우가 많다.',
    behringerNote: 'X32의 채널·버스·메인 미터는 dBFS 기준이며 미터 맨 위가 0dBFS다. 게인을 맞출 때에는 평소 신호가 -18dBFS 부근에 오도록 출발한다.',
    relatedLessonSlug: 'm1-02',
  },
  {
    id: 'inverse-square-law',
    term: '역제곱 법칙',
    en: 'Inverse Square Law',
    category: '소리·물리',
    shortDef: '점음원에서 나온 소리의 음압 레벨이 거리가 2배가 될 때마다 약 6dB씩 줄어드는 관계다.',
    detail:
      '소리 에너지가 거리의 제곱에 비례하는 넓이로 퍼져 나가기 때문에 생기며, 스피커 앞 2m에서 90dB라면 4m에서는 약 84dB, 8m에서는 약 78dB가 된다. 실내에서는 반사음이 더해지므로 먼 자리에서는 이보다 덜 줄어들지만, 직접음만 놓고 보면 앞자리와 뒷자리의 차이가 크다. 그래서 스피커의 높이와 각도를 조정하고, 거리가 먼 자리는 딜레이 스피커로 보강한다.',
    behringerNote: '앞뒤 거리가 긴 예배당에서 보조 스피커를 쓸 때에는 X32의 출력 딜레이로 메인 스피커 소리와 도착 시간을 맞춘다.',
    relatedLessonSlug: 'm1-02',
  },
  {
    id: 'equal-loudness',
    term: '등청감 곡선',
    en: 'Equal-Loudness Contour (Fletcher-Munson)',
    category: '소리·물리',
    shortDef: '같은 크기로 들리는 음압을 주파수별로 이은 곡선으로, 귀의 감도가 주파수와 음량에 따라 달라짐을 보여 준다.',
    detail:
      '귀는 대략 2~5kHz에서 가장 민감하고 저음에는 둔한데, 전체 음량이 작아질수록 저음을 덜 느끼는 정도가 더 커진다. 그래서 새벽기도회처럼 작은 음량으로 운용하면 소리가 얇게 들리고, 리허설과 예배의 음량이 크게 다르면 같은 믹스도 균형이 다르게 들린다. 처음 측정한 연구자의 이름을 따 플레처-먼슨 곡선이라고도 부르며, 지금은 ISO 226 규격의 곡선을 쓴다.',
    behringerNote: '리허설은 예배 때와 비슷한 음량으로 한다. 작은 음량으로 운용하는 예배에서는 저음이 얇게 들리는 것을 감안해 100Hz 부근을 지나치게 깎지 않는다.',
    relatedLessonSlug: 'm1-03',
  },
  {
    id: 'masking',
    term: '주파수 마스킹',
    en: 'Frequency Masking',
    category: '소리·물리',
    shortDef: '큰 소리가 비슷한 주파수 대역의 작은 소리를 가려 잘 들리지 않게 하는 현상이다.',
    detail:
      '가리는 효과는 같은 대역에서 가장 크고, 가리는 소리보다 높은 주파수 쪽으로 더 넓게 미친다. 피아노 왼손이나 어쿠스틱 기타의 250~500Hz가 많으면 인도자 목소리의 같은 대역과 그 위를 가려 가사가 묻히므로, 보컬 페이더를 올리기 전에 반주 악기의 겹치는 대역을 줄여 본다.',
    behringerNote: 'X32 채널 EQ로 건반이나 기타의 250~400Hz를 2~3dB 줄이고, EQ를 켜고 끄며 보컬이 또렷해지는지 비교한다.',
    relatedLessonSlug: 'm1-03',
  },
  {
    id: 'rt60',
    term: '잔향 시간 (RT60)',
    en: 'Reverberation Time (RT60)',
    category: '소리·물리',
    shortDef: '소리가 멈춘 뒤 실내의 음압 레벨이 60dB 낮아지는 데 걸리는 시간(초)이다.',
    detail:
      '대리석, 유리, 노출 콘크리트처럼 단단한 면이 많고 흡음이 적은 예배당일수록 RT60이 길어지며, 대략 2초를 넘으면 앞 음절의 잔향이 다음 음절을 덮어 설교가 잘 들리지 않는다. 이런 공간에서 음량을 올리면 직접음과 잔향이 함께 커지므로 명료도는 나아지지 않는다. 스피커가 회중석을 향하게 해 벽과 천장으로 가는 소리를 줄이고, 잔향이 오래 남는 저역을 정리하는 편이 효과적이다.',
    behringerNote: '잔향이 긴 예배당에서는 X32 내장 리버브를 적게 쓰고, 채널 HPF를 평소보다 조금 높게 잡는 것을 출발점으로 삼는다.',
    relatedLessonSlug: 'm1-04',
  },
  {
    id: 'phase',
    term: '위상',
    en: 'Phase',
    category: '소리·물리',
    shortDef: '주기적인 파형이 한 주기 가운데 어느 지점에 있는지를 0~360°의 각도로 나타낸 값이다.',
    detail:
      '같은 파형 두 개가 같은 위상으로 더해지면 진폭이 2배가 되어 약 6dB 커지고, 180° 어긋나 더해지면 서로 상쇄된다. 두 마이크가 한 소리를 서로 다른 거리에서 받으면 도착 시간 차이 때문에 주파수마다 위상차가 달라져 어떤 대역은 커지고 어떤 대역은 줄어든다. 신호의 극성을 뒤집는 것은 모든 주파수에서 부호를 바꾸는 일이어서 시간 차이로 생긴 위상차와는 성격이 다르다.',
    behringerNote: 'X32 Config/Preamp 섹션의 Ø 버튼은 채널의 극성을 뒤집는다. 스네어 위아래 마이크처럼 서로 마주 보는 마이크에서 이 버튼을 눌러 비교하고, 저음이 더 단단하게 들리는 쪽을 고른다.',
    relatedLessonSlug: 'm1-04',
  },
  {
    id: 'comb-filtering',
    term: '콤 필터링',
    en: 'Comb Filtering',
    category: '소리·물리',
    shortDef: '시간 차가 있는 같은 소리 두 개가 더해질 때 일정한 간격의 주파수들이 패여 주파수 응답이 빗살 모양이 되는 현상이다.',
    detail:
      '두 신호의 도착 시간 차이가 t초라면 상쇄되는 주파수는 1/(2t)Hz에서 시작해 1/t Hz 간격으로 되풀이된다. 강대상에 구즈넥 마이크 두 개를 나란히 켜 두거나 싱어 두 사람이 마이크를 가까이 두고 노래하면 속이 빈 듯한 소리가 나는데, 쓰지 않는 마이크를 꺼 두고 3:1 법칙에 맞춰 간격을 두면 줄어든다.',
    behringerNote: '강대상 예비 마이크는 평소 뮤트해 두고, 여러 마이크를 함께 열어야 하는 순서에서는 X32의 오토믹서를 쓰는 방법도 있다.',
    relatedLessonSlug: 'm1-04',
  },
  {
    id: 'latency',
    term: '레이턴시',
    en: 'Latency',
    category: '소리·물리',
    shortDef: '신호가 장비에 들어가 처리된 뒤 다시 나오기까지 걸리는 지연 시간(ms)이다.',
    detail:
      '디지털 믹서 자체의 지연은 대개 수 ms 이내여서 그것만으로는 거의 느끼지 못한다. 그러나 디지털 무선 인이어, 외부 플러그인 처리, 컴퓨터 오디오를 차례로 거치면 지연이 쌓이고, 대략 10ms를 넘으면 노래하는 사람이 자기 목소리를 어색하게 느끼기 쉽다.',
    behringerNote: '제조사가 밝힌 X32의 입력에서 출력까지의 지연은 1ms 안팎이며, 스테이지박스나 외부 장비를 거치는 경로에서는 그만큼 더해진다.',
    relatedLessonSlug: 'm1-05',
  },

  // 2. 마이크·장비 (11개)
  {
    id: 'dynamic-mic',
    term: '다이내믹 마이크',
    en: 'Dynamic Microphone',
    category: '마이크·장비',
    shortDef: '진동판에 붙은 코일이 자석 사이에서 움직이며 전압을 만드는 마이크로, 팬텀파워가 필요 없다.',
    detail:
      '구조가 튼튼하고 큰 음압을 잘 견디며, 감도가 콘덴서 마이크보다 낮아 멀리서 오는 소리를 덜 받는다. 그래서 찬양팀 핸드 보컬(SM58 계열), 기타 앰프, 드럼처럼 음원 가까이 대고 쓰는 자리에 많이 쓰인다.',
    behringerNote: 'X32에서 다이내믹 마이크 채널은 48V를 꺼 둔다. 정상적인 밸런스드 배선이라면 48V가 켜져 있어도 대개 손상되지 않지만, 필요 없는 전원은 끄는 것이 원칙이다.',
    relatedLessonSlug: 'm2-01',
  },
  {
    id: 'condenser-mic',
    term: '콘덴서 마이크',
    en: 'Condenser Microphone',
    category: '마이크·장비',
    shortDef: '얇은 진동판과 뒤판 사이의 정전용량 변화로 소리를 받는 마이크로, 대부분 48V 팬텀파워가 필요하다.',
    detail:
      '진동판이 가벼워 고역과 작은 소리까지 세밀하게 받으므로 강대상 구즈넥, 성가대, 드럼 오버헤드에 많이 쓰인다. 감도가 높은 만큼 멀리 있는 소음과 스피커 소리도 함께 받으므로 하울링과 주변 소음에 주의한다.',
    behringerNote: 'X32에서는 해당 채널을 SELECT한 뒤 Config/Preamp 섹션의 48V 버튼으로 채널마다 따로 공급한다.',
    relatedLessonSlug: 'm2-01',
  },
  {
    id: 'phantom-power',
    term: '팬텀파워 (48V)',
    en: 'Phantom Power (+48V)',
    category: '마이크·장비',
    shortDef: '콘덴서 마이크와 액티브 DI 박스를 동작시키기 위해 믹서가 XLR 케이블의 신호선으로 함께 보내는 직류 48V 전원이다.',
    detail:
      '오디오 신호가 지나는 두 선에 같은 전압을 실어 보내므로 밸런스드 입력에서는 오디오에 섞이지 않는다. 48V가 켜진 채 케이블을 꽂거나 뽑으면 큰 충격음이 스피커로 나갈 수 있으므로 해당 채널을 뮤트한 상태에서 켜고 끈다.',
    behringerNote: 'X32는 입력 채널마다 48V를 따로 켤 수 있다. 노트북이나 휴대폰을 3.5mm 변환 케이블로 마이크 입력에 연결할 때에는 48V를 끈다.',
    relatedLessonSlug: 'm0-02',
  },
  {
    id: 'polar-pattern',
    term: '지향성',
    en: 'Polar Pattern',
    category: '마이크·장비',
    shortDef: '마이크가 방향에 따라 소리를 얼마나 받아들이는지를 나타낸 특성이다.',
    detail:
      '단일지향성(카디오이드)은 정면을 가장 잘 받고 정후방 180°를 가장 적게 받는다. 초지향성(슈퍼카디오이드)은 옆 소리를 더 많이 막는 대신 가장 둔감한 방향이 대략 125° 부근으로 옮겨 가고 정후방에 약간의 감도가 남으므로, 무대 모니터를 놓는 각도가 달라진다.',
    behringerNote: '모니터 하울링이 잦으면 EQ로 깎기 전에 웨지 스피커가 마이크의 가장 둔감한 방향에 놓여 있는지 먼저 확인한다.',
    relatedLessonSlug: 'm2-01',
  },
  {
    id: 'di-box',
    term: 'DI 박스',
    en: 'Direct Injection Box',
    category: '마이크·장비',
    shortDef: '건반, 기타, 노트북의 언밸런스드 신호를 믹서의 마이크 입력에 맞는 밸런스드 신호로 바꾸는 장비다.',
    detail:
      '임피던스가 높은 언밸런스드 신호는 케이블이 길어지면 고역이 줄고 잡음이 들기 쉬운데, DI를 거치면 임피던스가 낮은 밸런스드 신호가 되어 무대에서 방송실까지 길게 보낼 수 있다. 접지 연결을 끊는 그라운드 리프트 스위치로 험을 줄일 수 있으며, 전원이 필요 없는 패시브형과 48V나 배터리로 동작하는 액티브형이 있다.',
    behringerNote: '건반이나 어쿠스틱 기타를 S16, DL32 같은 스테이지박스의 마이크 입력에 연결할 때에는 DI 박스를 거친다.',
    relatedLessonSlug: 'm2-02',
  },
  {
    id: 'balanced-cable',
    term: '밸런스드 전송',
    en: 'Balanced Audio (XLR / TRS)',
    category: '마이크·장비',
    shortDef: '같은 신호를 극성이 반대인 두 선으로 보내고 받는 쪽에서 두 선의 차이만 취해, 도중에 들어온 잡음을 상쇄하는 전송 방식이다.',
    detail:
      '케이블에 끼어드는 잡음은 두 선에 거의 같은 크기로 실리므로 차이를 취하는 과정에서 대부분 사라지고, 그래서 강단에서 방송실까지 수십 미터를 연결해도 잡음이 적다. XLR 3핀 케이블과 TRS 케이블이 대표적인데, TRS 단자는 모양이 스테레오 잭과 같으므로 밸런스드 입출력인지는 장비 사양으로 확인한다.',
    behringerNote: 'X32 뒷면의 XLR 출력은 밸런스드다. 다른 단자의 규격은 설명서에서 확인한다.',
    relatedLessonSlug: 'm2-02',
  },
  {
    id: 'ground-loop',
    term: '그라운드 루프',
    en: 'Ground Loop (60Hz Hum)',
    category: '마이크·장비',
    shortDef: '장비들이 서로 다른 접지 경로로 이어져 생긴 고리로 전류가 흘러, 60Hz와 그 배수 주파수의 험이 생기는 현상이다.',
    detail:
      '노트북 전원 어댑터를 꽂을 때나 무대의 기타 앰프와 방송실 믹서가 서로 다른 콘센트 계통에서 전원을 받을 때 자주 생긴다. 오디오 장비의 전원을 같은 계통에서 받거나 DI 박스의 그라운드 리프트, 오디오 아이솔레이터를 쓰면 대개 줄어든다.',
    behringerNote: '멀티탭이나 전원 플러그의 접지 단자를 테이프로 막는 방법은 감전 위험이 있으므로 쓰지 않는다. 험은 오디오 신호 경로에서 DI의 그라운드 리프트나 아이솔레이터로 해결한다.',
    relatedLessonSlug: 'm0-02',
  },
  {
    id: 'stagebox',
    term: '디지털 스테이지박스',
    en: 'Digital Stagebox (S16 / DL32)',
    category: '마이크·장비',
    shortDef: '무대 쪽에서 마이크 신호를 받아 디지털로 바꾸고, 랜선 한 가닥으로 방송실 믹서와 주고받는 입출력 장비다.',
    detail:
      '굵은 아날로그 멀티 케이블 대신 차폐 CAT5e 케이블을 쓰며, 기종에 따라 16~32개 입력과 여러 개의 출력을 제공한다. 마이크 프리앰프가 무대 쪽에 있으므로 긴 아날로그 배선에서 생기는 잡음과 신호 손실이 줄어든다.',
    behringerNote: 'X32/M32는 AES50 포트로 S16, S32, DL16, DL32 같은 스테이지박스와 연결한다. 케이블은 차폐(STP) CAT5e를 쓰고 단자는 EtherCON을 권장한다.',
    relatedLessonSlug: 'm2-02',
  },
  {
    id: 'wedge-monitor',
    term: '웨지 모니터',
    en: 'Floor Wedge Monitor',
    category: '마이크·장비',
    shortDef: '무대 바닥에 비스듬히 놓아 찬양팀이나 설교자가 자기 소리를 듣게 하는 스피커다.',
    detail:
      '웨지 음량이 커지면 그 소리가 마이크로 다시 들어가 하울링을 일으키기 쉽고, 회중석까지 새어 나가 예배당 소리를 탁하게 만든다. 그래서 연주자에게 꼭 필요한 소리만 필요한 크기로 보낸다.',
    behringerNote: 'X32에서 모니터용 Mix Bus는 Pre-Fader로 설정해 메인 페이더를 움직여도 모니터 음량이 바뀌지 않게 한다.',
    relatedLessonSlug: 'm5-03',
  },
  {
    id: 'iem',
    term: '인이어 모니터 (IEM)',
    en: 'In-Ear Monitor',
    category: '마이크·장비',
    shortDef: '연주자와 싱어가 귀에 꽂는 이어폰으로 자기 모니터 소리를 듣는 시스템이다.',
    detail:
      '모니터 소리가 무대 밖으로 나가지 않으므로 무대 음량과 하울링 위험이 줄고 예배당 소리가 깨끗해진다. 소리가 귀에 바로 전달되므로 갑작스러운 큰 신호에서 청력을 보호하려면 인이어로 가는 출력에 리미터를 건다.',
    behringerNote: 'X32의 Ultranet 포트에 베링거 P16-M 퍼스널 믹서를 연결하면 연주자가 자기 인이어 믹스를 직접 조절할 수 있다.',
    relatedLessonSlug: 'm5-03',
  },
  {
    id: 'proximity-effect',
    term: '근접 효과',
    en: 'Proximity Effect',
    category: '마이크·장비',
    shortDef: '지향성 마이크에 음원이 가까워질수록 저역이 실제보다 커져 수음되는 현상이다.',
    detail:
      '입과 마이크 사이가 몇 cm 안쪽으로 줄어들면 효과가 뚜렷해져 목소리에 무게가 실리지만, 지나치면 소리가 둔해지고 설교 내용이 잘 들리지 않는다. 마이크와의 거리를 일정하게 유지하도록 안내하고 HPF로 부푼 저역을 정리하며, 무지향성 마이크에서는 이 현상이 거의 생기지 않는다.',
    behringerNote: '마이크를 입에 바짝 대는 설교자나 보컬은 X32 Low Cut을 100~120Hz 쪽으로 올려 부푼 저역을 줄인다.',
    relatedLessonSlug: 'm2-01',
  },

  // 3. 신호·레벨 (10개)
  {
    id: 'sample-rate',
    term: '샘플레이트',
    en: 'Sample Rate (kHz)',
    category: '신호·레벨',
    shortDef: '아날로그 신호를 1초에 몇 번 측정해 디지털 값으로 기록하는지 나타내는 값이다.',
    detail:
      '나이퀴스트 정리에 따라 샘플레이트의 절반보다 낮은 주파수까지만 기록할 수 있으므로, 가청 상한인 20kHz를 담으려면 40kHz보다 높아야 한다. 그래서 CD는 44.1kHz, 방송과 영상은 48kHz를 쓴다. 샘플레이트를 높이면 기록할 수 있는 주파수의 상한이 올라갈 뿐 가청 대역 안의 파형이 더 매끄러워지는 것은 아니며, 데이터 양과 연산량은 늘어난다.',
    behringerNote: 'X32/M32는 44.1kHz와 48kHz로 동작한다. 영상과 함께 송출하거나 녹화하는 교회라면 48kHz로 맞춘다.',
    relatedLessonSlug: 'm1-05',
  },
  {
    id: 'bit-depth',
    term: '비트 뎁스',
    en: 'Bit Depth (16bit / 24bit)',
    category: '신호·레벨',
    shortDef: '샘플 하나의 크기를 몇 비트로 기록하는지 나타내는 값으로, 기록할 수 있는 레벨의 범위와 정밀도를 정한다.',
    detail:
      '1비트마다 이론적인 다이내믹 레인지가 약 6dB씩 늘어나므로 16비트는 약 96dB, 24비트는 약 144dB다. 실제 변환기의 성능은 이 이론값보다 낮지만, 24비트로 녹음하면 레벨을 조금 낮게 잡아도 잡음이 문제 되지 않아 헤드룸을 넉넉히 둘 수 있다.',
    behringerNote: 'X32의 AD/DA 변환은 24비트이고 내부 연산은 40비트 부동소수점이어서 믹서 안의 처리 과정에서는 클리핑이 잘 생기지 않는다. 다만 입력 변환과 출력 단계에서는 0dBFS를 넘으면 그대로 클리핑된다.',
    relatedLessonSlug: 'm1-05',
  },
  {
    id: 'gain-staging',
    term: '게인 스테이징',
    en: 'Gain Staging',
    category: '신호·레벨',
    shortDef: '신호가 마이크, 프리앰프, 처리 장치, 출력을 차례로 지나는 동안 각 단계의 레벨을 알맞은 범위에 맞추는 작업이다.',
    detail:
      '입력 레벨이 너무 작으면 뒤에서 키울 때 잡음도 함께 커지고, 너무 크면 클리핑이 일어난다. 출발점으로 프리앰프 게인을 평균 -18dBFS 부근, 피크가 -6dBFS를 넘지 않을 정도로 맞추면 뒤에 오는 컴프레서, 이펙트, 모니터 전송도 예상한 대로 동작한다.',
    behringerNote: 'X32에서는 채널 페이더를 올리기 전에 솔로(PFL)나 채널 미터를 보며 HA Gain부터 맞춘다.',
    relatedLessonSlug: 'm2-04',
  },
  {
    id: 'headroom',
    term: '헤드룸',
    en: 'Headroom',
    category: '신호·레벨',
    shortDef: '평소 신호 레벨과 장비가 클리핑되는 한계 사이에 남겨 두는 여유다.',
    detail:
      '설교자가 갑자기 목소리를 높이거나 찬양이 절정에 이를 때의 피크가 이 여유 안에 들어와야 소리가 찌그러지지 않는다. 디지털 믹서에서는 출발점으로 12~18dB 정도를 남긴다.',
    behringerNote: 'X32 미터에서 평소 신호가 -18dBFS 부근에 있으면 0dBFS까지 약 18dB의 헤드룸이 남는다.',
    relatedLessonSlug: 'm1-02',
  },
  {
    id: 'clipping',
    term: '클리핑',
    en: 'Clipping',
    category: '신호·레벨',
    shortDef: '신호가 장비가 다룰 수 있는 최대치를 넘어 파형의 위아래가 잘리는 왜곡이다.',
    detail:
      '아날로그 장비는 한계 부근에서 비교적 서서히 찌그러지지만, 디지털 신호는 0dBFS를 넘는 순간 파형이 평평하게 잘려 거친 소리가 난다. 잘린 파형에는 원래 없던 고역 배음이 생기므로, 클리핑된 신호를 큰 출력으로 계속 재생하면 스피커의 고음 유닛에 무리가 갈 수 있다.',
    behringerNote: 'X32 미터가 맨 위까지 닿아 클리핑을 표시하면 페이더보다 HA Gain을 먼저 줄인다. 페이더를 내려도 입력 단계에서 생긴 클리핑은 없어지지 않는다.',
    relatedLessonSlug: 'm1-05',
  },
  {
    id: 'noise-floor',
    term: '노이즈 플로어',
    en: 'Noise Floor',
    category: '신호·레벨',
    shortDef: '신호가 없을 때에도 장비, 케이블, 공간에서 깔려 있는 바탕 잡음의 크기다.',
    detail:
      '원하는 신호가 바탕 잡음보다 얼마나 큰지를 나타내는 신호 대 잡음비(SNR)가 클수록 소리가 깨끗하다. 입력 게인을 너무 낮게 잡고 뒤에서 페이더나 앰프로 크게 키우면 바탕 잡음도 함께 커진다.',
    behringerNote: '쓰지 않는 마이크 채널을 뮤트하면 각 마이크가 받던 실내 소음과 잡음이 믹스에서 빠지므로 전체 바탕 잡음이 낮아진다.',
    relatedLessonSlug: 'm2-04',
  },
  {
    id: 'unity-gain',
    term: '유니티 게인 (0dB)',
    en: 'Unity Gain',
    category: '신호·레벨',
    shortDef: '페이더나 노브가 신호를 키우지도 줄이지도 않고 그대로 통과시키는 0dB 위치다.',
    detail:
      '페이더는 0dB 부근에서 같은 거리를 움직일 때 레벨 변화가 가장 작아 세밀하게 조절하기 쉽다. 입력 게인을 알맞게 잡으면 예배 중 주요 채널의 페이더가 0dB 부근에 놓이게 된다.',
    behringerNote: 'X32의 Main LR 페이더를 0dB 부근에 두고 앰프나 액티브 스피커의 입력 감도를 맞추면 메인 페이더로 세밀하게 조절할 수 있는 범위가 넓어진다.',
    relatedLessonSlug: 'm2-04',
  },
  {
    id: 'pre-post-fader',
    term: '프리/포스트 페이더',
    en: 'Pre-Fader / Post-Fader',
    category: '신호·레벨',
    shortDef: '버스로 보내는 신호를 채널 페이더 앞(Pre)에서 나눌지 뒤(Post)에서 나눌지 정하는 전송 지점이다.',
    detail:
      '무대 모니터는 엔지니어가 메인 믹스의 페이더를 움직여도 연주자에게 같은 크기로 들려야 하므로 Pre-Fader로 보낸다. 리버브 같은 이펙트와 방송용 버스는 메인 밸런스를 따라가야 하므로 Post-Fader로 보낸다.',
    behringerNote: 'X32에서는 Mix Bus로 보내는 지점을 Pre나 Post로 정할 수 있고, 버스를 Subgroup으로 지정할 수도 있다.',
    relatedLessonSlug: 'm4-02',
  },
  {
    id: 'signal-flow',
    term: '신호 흐름',
    en: 'Signal Flow',
    category: '신호·레벨',
    shortDef: '소리가 마이크에서 출발해 프리앰프, 채널 처리, 버스, 출력, 앰프를 거쳐 스피커에 이르는 경로다.',
    detail:
      '소리가 나오지 않을 때에는 이 경로를 따라 입력, 게인, 뮤트, 라우팅, 메인 출력, 앰프 순으로 확인하면 어느 단계에서 끊겼는지 찾을 수 있다.',
    behringerNote: 'X32 상판의 채널 처리 구역은 Config/Preamp, Gate, Dynamics, Equalizer, Bus Sends, Main Bus 순서로 왼쪽에서 오른쪽으로 놓여 있다.',
    relatedLessonSlug: 'm2-03',
  },
  {
    id: 'lufs',
    term: 'LUFS',
    en: 'Loudness Units Full Scale',
    category: '신호·레벨',
    shortDef: 'ITU-R BS.1770 방식으로 귀의 감도를 반영해 측정한 평균 음량의 단위다.',
    detail:
      '피크 미터가 순간 최대치를 보여 주는 것과 달리 LUFS는 일정 시간 동안 사람이 느끼는 평균 크기를 나타낸다. 유튜브는 대략 -14 LUFS를 기준으로 이보다 큰 영상의 재생 음량을 낮추고 작은 영상은 대개 키워 주지 않으므로, 예배 방송이 -28 LUFS처럼 작게 나가면 다른 영상보다 훨씬 작게 들린다.',
    behringerNote: '유튜브 송출용 버스에 컴프레서와 리미터를 걸고, 송출 프로그램의 라우드니스 미터나 측정 플러그인으로 평균 음량을 확인한다.',
    relatedLessonSlug: 'm6-01',
  },

  // 4. 믹싱·이펙트 (12개)
  {
    id: 'hpf',
    term: '하이패스 필터 (HPF / Low Cut)',
    en: 'High-Pass Filter',
    category: '믹싱·이펙트',
    shortDef: '정해 둔 차단 주파수보다 높은 대역은 통과시키고 그 아래 대역은 경사를 두고 줄이는 필터다.',
    detail:
      '차단 주파수에서 이미 약 3dB가 줄고 그 아래로 내려갈수록 감쇠가 커지며, 기울기는 옥타브마다 줄어드는 양(dB/oct)으로 나타낸다. 냉난방 소음, 발걸음 진동, 핸들링 노이즈, 근접 효과로 부푼 저역처럼 내용에 보탬이 되지 않는 성분을 줄여 헤드룸과 믹스의 명료도를 지킨다. 설교와 보컬은 출발점으로 80~120Hz에서 시작해 귀로 정한다.',
    behringerNote: 'X32에서는 Config/Preamp 섹션의 LOW CUT 버튼과 주파수 노브로 채널마다 켜며, 주파수는 20~400Hz, 경사는 12·18·24dB/oct 가운데에서 고른다. 4밴드 EQ와 별개의 필터이므로 EQ를 꺼도 따로 동작한다.',
    relatedLessonSlug: 'm3-01',
  },
  {
    id: 'eq',
    term: '이퀄라이저 (EQ)',
    en: 'Equalizer',
    category: '믹싱·이펙트',
    shortDef: '특정 주파수 대역의 레벨을 올리거나 내려 소리의 균형과 음색을 다듬는 장치다.',
    detail:
      '예배 음향에서는 모자란 대역을 올리기 전에 남거나 겹치는 대역을 먼저 줄이는 감산 EQ를 기본으로 삼는다. 부스트는 헤드룸과 하울링 여유를 쓰기 때문이며, 남는 대역을 정리한 뒤 넓은 폭으로 조금 올리는 것은 정상적인 작업이다.',
    behringerNote: 'X32는 입력 채널마다 4밴드 파라메트릭 EQ와 별도의 Low Cut을, 버스와 메인에는 6밴드 EQ를 제공한다.',
    relatedLessonSlug: 'm3-02',
  },
  {
    id: 'q-factor',
    term: 'Q 값 (대역폭)',
    en: 'Q Factor (Bandwidth)',
    category: '믹싱·이펙트',
    shortDef: 'EQ 밴드가 중심 주파수 주변을 얼마나 넓게 또는 좁게 조절하는지 나타내는 값이다.',
    detail:
      'Q가 클수록 폭이 좁고 작을수록 넓다. 하울링이나 공명처럼 폭이 좁은 문제를 깎을 때에는 5~10 정도의 높은 Q를, 음색을 다듬을 때에는 0.7~1.5 정도의 낮은 Q를 출발점으로 쓴다. 좁고 크게 올린 봉우리는 귀에 두드러지므로 올릴 때에는 넓은 Q로 조금만 올린다.',
    behringerNote: 'X32 Equalizer 섹션에서 밴드를 고른 뒤 Q 노브로 폭을 정하고, 화면의 EQ 곡선으로 폭이 어떻게 바뀌는지 확인한다.',
    relatedLessonSlug: 'm3-02',
  },
  {
    id: 'compressor',
    term: '컴프레서',
    en: 'Compressor',
    category: '믹싱·이펙트',
    shortDef: '레벨이 스레숄드를 넘는 부분을 정해진 비율로 줄여 음량의 기복을 좁히는 장치다.',
    detail:
      '설교자가 작게 말하다가 갑자기 목소리를 높일 때 그 부분을 자동으로 줄여 회중석의 음량 변화를 완만하게 한다. 많이 누른 뒤 메이크업 게인으로 전체를 끌어올리면 숨소리와 주변 소리가 함께 커지고 하울링 여유도 줄어들므로, 설교와 보컬은 큰 소리에서 3~6dB 정도 줄어드는 설정을 출발점으로 쓴다.',
    behringerNote: 'X32 Dynamics 섹션에서 Threshold, Ratio, Attack, Release를 정하고, 게인 리덕션 미터로 실제로 줄어드는 양을 확인한다.',
    relatedLessonSlug: 'm3-03',
  },
  {
    id: 'threshold',
    term: '스레숄드',
    en: 'Threshold',
    category: '믹싱·이펙트',
    shortDef: '컴프레서나 게이트가 동작을 시작하는 기준 레벨(dB)이다.',
    detail:
      '컴프레서는 신호가 스레숄드를 넘는 부분을 줄이고, 게이트와 익스팬더는 신호가 스레숄드 아래로 내려가면 레벨을 낮춘다. 컴프레서에서 스레숄드를 낮출수록 더 많은 부분이 압축된다.',
    behringerNote: 'X32 Dynamics 화면에서 설교 채널의 Threshold를 평소 말소리의 피크보다 조금 아래에 두고 출발한다.',
    relatedLessonSlug: 'm3-03',
  },
  {
    id: 'ratio',
    term: '레이시오 (압축비)',
    en: 'Ratio',
    category: '믹싱·이펙트',
    shortDef: '스레숄드를 넘은 부분을 몇 대 1로 줄일지 정하는 값이다.',
    detail:
      '4:1이면 스레숄드를 4dB 넘은 입력이 1dB만 넘도록 줄어든다. 설교와 보컬은 출발점으로 2.5:1~4:1을 쓰고, 10:1 이상의 큰 비율은 피크를 막는 리미터 용도에 가깝다.',
    behringerNote: 'X32 채널 컴프레서의 Ratio는 1.1:1부터 100:1까지 단계별로 고를 수 있다.',
    relatedLessonSlug: 'm3-03',
  },
  {
    id: 'attack-release',
    term: '어택 & 릴리즈',
    en: 'Attack & Release',
    category: '믹싱·이펙트',
    shortDef: '컴프레서가 스레숄드를 넘은 신호를 줄이기 시작하는 속도(Attack)와, 신호가 내려간 뒤 줄이던 것을 풀어 주는 속도(Release)를 정하는 시간(ms)이다.',
    detail:
      '어택이 너무 빠르면 말머리와 자음의 순간적인 에너지까지 눌려 소리가 둔해지고, 릴리즈가 너무 느리면 앞 문장에서 시작된 압축이 다음 문장 첫머리까지 이어져 답답해진다. 보컬과 설교는 출발점으로 어택 10~20ms, 릴리즈 80~150ms에서 시작해 귀로 조정한다.',
    behringerNote: 'X32 Dynamics 화면에서 Attack과 Release를 조정하며, 문장 사이의 쉼에서 게인 리덕션 미터가 0으로 돌아오는지 확인한다.',
    relatedLessonSlug: 'm3-03',
  },
  {
    id: 'limiter',
    term: '리미터',
    en: 'Limiter',
    category: '믹싱·이펙트',
    shortDef: '신호가 정해 둔 상한을 넘지 않도록 막는, 비율이 대략 10:1 이상인 컴프레서다.',
    detail:
      '마이크를 떨어뜨리거나 갑작스러운 피크가 생겼을 때 스피커, 인이어를 쓰는 사람의 귀, 방송 송출을 보호하는 마지막 단계로 쓴다. 평소에는 거의 동작하지 않도록 상한을 두는 것이 원칙이며, 늘 눌리고 있다면 앞 단계의 레벨부터 다시 확인한다.',
    behringerNote: 'X32 FX 랙의 Precision Limiter를 방송용 버스나 메인 출력에 인서트해 쓸 수 있다.',
    relatedLessonSlug: 'm6-01',
  },
  {
    id: 'noise-gate',
    term: '노이즈 게이트 / 익스팬더',
    en: 'Noise Gate / Expander',
    category: '믹싱·이펙트',
    shortDef: '신호가 스레숄드 아래로 내려가면 채널을 닫거나 레벨을 줄여 주변 잡음을 억제하는 장치다.',
    detail:
      '드럼 탐이나 킥 마이크에 들어오는 다른 악기 소리와 여운을 정리할 때 주로 쓴다. 설교 마이크에 게이트를 강하게 걸면 말머리와 말끝이 잘리므로, 닫힐 때 줄이는 양을 10dB 안팎으로 제한하거나 완만하게 줄이는 익스팬더를 쓰는 편이 자연스럽다.',
    behringerNote: 'X32 Gate 섹션의 Mode를 GATE 대신 EXP2나 EXP3로 바꾸면 소리를 끊지 않고 비율에 따라 줄이므로 목소리 채널에서 덜 어색하다.',
    relatedLessonSlug: 'm3-04',
  },
  {
    id: 'reverb',
    term: '리버브',
    en: 'Reverb',
    category: '믹싱·이펙트',
    shortDef: '실내에서 소리가 벽과 천장에 반사되며 남는 잔향을 신호 처리로 만들어 더하는 이펙트다.',
    detail:
      '찬양 보컬과 악기에 공간감을 더해 소리가 한데 어우러지게 한다. 잔향이 이미 긴 예배당에서 리버브를 많이 쓰면 가사가 뭉개지므로, 프리딜레이를 20~40ms 정도 주고 리턴의 저역을 정리해 적게 쓰는 것이 출발점이다.',
    behringerNote: 'X32에서 리버브는 보통 FX 슬롯 1~4에 두고 센드 방식으로 쓰며, 리턴 쪽 EQ나 리버브 자체의 저역 차단 설정으로 대략 200~400Hz 아래를 줄인다.',
    relatedLessonSlug: 'm3-05',
  },
  {
    id: 'de-esser',
    term: '디에서',
    en: 'De-Esser',
    category: '믹싱·이펙트',
    shortDef: '‘스’, ‘츠’ 같은 치찰음이 지나칠 때 그 대역만 순간적으로 줄이는, 특정 주파수 대역에 반응하는 컴프레서다.',
    detail:
      '치찰음은 대략 5~8kHz에 있는데, EQ로 이 대역을 계속 깎아 두면 치찰음이 없는 순간에도 목소리가 답답해진다. 디에서는 치찰음이 나올 때만 줄이므로 나머지 시간의 밝기를 유지하면서 귀에 거슬리는 소리를 다스린다.',
    behringerNote: 'X32 FX 랙의 디에서(DeEsser)를 설교나 리드 보컬 채널에 인서트해 쓰며, 동작 대역은 목소리를 들으며 대략 5~8kHz 사이에서 정한다.',
    relatedLessonSlug: 'm3-03',
  },
  {
    id: 'panning',
    term: '패닝',
    en: 'Panning (L/R)',
    category: '믹싱·이펙트',
    shortDef: '소리를 왼쪽과 오른쪽 스피커 사이의 어느 위치에 놓을지 정하는 조작이다.',
    detail:
      '예배당에서는 한쪽 벽 가까이 앉은 회중도 반대쪽 스피커로 보낸 악기를 들어야 하므로 헤드폰으로 듣는 음반처럼 좌우로 크게 벌리지 않는다. 설교, 리드 보컬, 베이스, 킥은 가운데에 두고 나머지도 좌우로 적당히만 벌리는 것이 출발점이다.',
    behringerNote: 'X32에서는 채널의 Main Bus 섹션에 있는 PAN 노브로 정한다. 스테레오 건반은 좌우 30~50% 정도만 벌려 출발한다.',
    relatedLessonSlug: 'm3-06',
  },

  // 5. 베링거·디지털 (10개)
  {
    id: 'x32-scribble',
    term: '스크리블 스트립',
    en: 'Scribble Strip',
    category: '베링거·디지털',
    shortDef: '디지털 믹서의 페이더 위에 채널 이름, 색, 아이콘을 표시하는 작은 화면이다.',
    detail:
      '아날로그 믹서에서 마스킹 테이프에 채널 이름을 적던 일을 대신한다. 보컬, 설교, 악기처럼 역할에 따라 색을 정해 두고 팀 전체가 같은 규칙을 쓰면 예배 중에 채널을 잘못 잡는 실수가 줄어든다.',
    behringerNote: 'X32에서는 채널을 SELECT한 뒤 채널 설정 화면에서 이름, 색, 아이콘을 지정한다.',
    relatedLessonSlug: 'm4-01',
  },
  {
    id: 'mix-bus',
    term: '믹스 버스',
    en: 'Mix Bus',
    category: '베링거·디지털',
    shortDef: '여러 입력 채널의 소리를 원하는 비율로 모아 모니터, 이펙트, 방송 같은 별도 출력으로 보내는 통로다.',
    detail:
      '아날로그 믹서의 AUX 전송과 서브그룹 역할을 함께 맡으며, 용도에 따라 Pre-Fader(모니터), Post-Fader(이펙트·방송), Subgroup(묶음 처리)으로 설정한다.',
    behringerNote: 'X32/M32에는 Mix Bus가 16개 있다. 예를 들어 1~8번은 모니터, 9~12번은 방송과 서브그룹, 13~16번은 이펙트 전송에 쓰는 식으로 교회마다 배정 규칙을 정해 둔다.',
    relatedLessonSlug: 'm4-02',
  },
  {
    id: 'sends-on-fader',
    term: '센즈 온 페이더',
    en: 'Sends on Fader (SOF)',
    category: '베링거·디지털',
    shortDef: '선택한 버스로 보내는 양을 노브 대신 채널 페이더로 조절하게 바꾸는 기능이다.',
    detail:
      '찬양팀이 인도자 모니터에 피아노를 조금 더 달라고 할 때 해당 버스를 고르고 페이더로 보내는 양을 바로 바꿀 수 있다. 작업이 끝나면 기능을 꺼서 페이더를 메인 믹스 조작으로 되돌려야 하며, 켜 둔 채로 두면 메인 음량을 조절한다고 생각하면서 모니터 전송을 바꾸는 실수가 생긴다.',
    behringerNote: 'X32에서는 Sends on Fader 버튼을 켜고 모니터 버스를 고른 뒤 채널 페이더로 보내는 양을 맞추고, 끝나면 버튼을 다시 끈다.',
    relatedLessonSlug: 'm4-02',
  },
  {
    id: 'dca',
    term: 'DCA 그룹',
    en: 'Digitally Controlled Amplifier',
    category: '베링거·디지털',
    shortDef: '오디오를 합치지 않고, 묶인 여러 채널의 페이더 레벨과 뮤트를 페이더 하나로 함께 조절하는 기능이다.',
    detail:
      'DCA로는 소리가 지나가지 않으므로 서브그룹과 달리 EQ나 컴프레서를 걸 수 없다. 대신 각 채널의 페이더를 함께 움직인 것과 같아서 Post-Fader 이펙트 전송의 비율이 그대로 유지되므로, 보컬 전체나 찬양팀 전체의 음량을 조절할 때 편하다.',
    behringerNote: 'X32의 DCA 8개에 설교, 보컬, 악기, 성가대, 영상·PC 같은 묶음을 배정해 두면 예배 중에 다룰 페이더 수가 줄어든다.',
    relatedLessonSlug: 'm4-02',
  },
  {
    id: 'matrix',
    term: '매트릭스 출력',
    en: 'Matrix',
    category: '베링거·디지털',
    shortDef: 'Main LR이나 Mix Bus처럼 이미 만들어진 믹스를 다시 섞어 별도 출력으로 보내는 출력 버스다.',
    detail:
      '본당 메인 스피커 외에 로비, 유아실, 자모실, 중층 보조 스피커, 녹음 장비로 소리를 보낼 때 공간마다 음량과 EQ를 따로 맞출 수 있다.',
    behringerNote: 'X32에는 Matrix가 6개(MTX 1~6) 있다. Main LR과 Mix Bus에서 각 Matrix로 보내는 양을 정하고, 보조 스피커의 도착 시간은 출력 딜레이로 맞춘다.',
    relatedLessonSlug: 'm4-02',
  },
  {
    id: 'scene-snippet',
    term: '씬 & 스니펫',
    en: 'Scene & Snippet',
    category: '베링거·디지털',
    shortDef: '씬은 믹서 전체의 설정을 저장하고 불러오는 기능이고, 스니펫은 고른 채널과 항목만 저장하고 불러오는 기능이다.',
    detail:
      '1부와 2부 예배, 금요기도회처럼 편성이 다른 설정을 씬으로 저장해 두면 빠르게 전환할 수 있고, 다른 팀이 설정을 바꿔 놓아도 주일 씬을 불러와 되돌릴 수 있다. 씬을 불러오면 저장된 값으로 덮어쓰므로 바뀌면 안 되는 항목은 리콜 세이프로 보호한다.',
    behringerNote: 'X32의 Scenes 화면에서 저장하며, 콘솔 고장에 대비해 쇼 파일을 USB 메모리로 내보내 따로 보관한다.',
    relatedLessonSlug: 'm4-03',
  },
  {
    id: 'recall-safe',
    term: '리콜 세이프',
    en: 'Recall Safe',
    category: '베링거·디지털',
    shortDef: '씬을 불러와도 지정한 채널이나 항목은 덮어쓰지 않도록 보호하는 기능이다.',
    detail:
      '예배 중 찬양팀 씬으로 바꿀 때 설교 마이크 설정이나 방송 출력이 함께 바뀌어 소리가 끊기는 사고를 막는다.',
    behringerNote: 'X32의 Scenes 화면에 있는 세이프 설정에서 보호할 채널과 항목(입력 게인, 라우팅 등)을 고른다.',
    relatedLessonSlug: 'm4-03',
  },
  {
    id: 'rta',
    term: 'RTA (실시간 주파수 분석기)',
    en: 'Real-Time Analyzer',
    category: '베링거·디지털',
    shortDef: '지금 들어오는 소리의 에너지가 주파수별로 어떻게 분포하는지 실시간으로 보여 주는 분석기다.',
    detail:
      '하울링이 났을 때 솟아오른 주파수나 설교 음성에서 과하게 울리는 저역을 귀로 들은 것과 화면으로 함께 확인할 수 있다. 화면은 귀로 판단한 것을 확인하는 데 쓰며, 막대 모양을 평평하게 만드는 것을 목표로 삼지 않는다.',
    behringerNote: 'X32에서는 채널을 SELECT하고 Equalizer 섹션의 VIEW를 눌러 EQ 화면에서 RTA를 보며, 분석 지점은 EQ 앞(Pre)과 뒤(Post) 가운데에서 고른다. 전체 화면 분석은 METERS의 RTA 화면에서 본다.',
    relatedLessonSlug: 'm1-01',
  },
  {
    id: 'aes50',
    term: 'AES50',
    en: 'Audio Engineering Society 50',
    category: '베링거·디지털',
    shortDef: 'X32/M32와 스테이지박스 사이에서 케이블 한 가닥으로 방향마다 최대 48채널의 디지털 오디오를 주고받는 규격이다.',
    detail:
      '오디오와 함께 클럭과 프리앰프 제어 신호도 오가므로 방송실에서 무대 쪽 프리앰프의 게인과 48V를 조절할 수 있다. 차폐되지 않은 일반 랜선을 쓰면 정전기나 잡음 때문에 연결이 끊기거나 딸깍거리는 소리가 날 수 있으므로 차폐(STP) 케이블을 쓴다.',
    behringerNote: 'X32에는 AES50 포트가 A, B 두 개 있다. 연결이 자주 끊기면 케이블과 단자, 클럭 설정을 차례로 점검한다.',
    relatedLessonSlug: 'm1-05',
  },
  {
    id: 'automixer',
    term: '오토믹서',
    en: 'Automixer (Dugan-style)',
    category: '베링거·디지털',
    shortDef: '여러 마이크가 함께 열려 있을 때 말하는 사람의 마이크 레벨은 유지하고 나머지는 자동으로 낮추는 기능이다.',
    detail:
      '사회자, 대표기도자, 설교자가 차례로 말하거나 패널 대담처럼 마이크가 여러 개 열려 있으면 열린 수만큼 하울링 여유가 줄고 콤 필터링이 생긴다. 오토믹서는 열린 마이크 전체의 이득 합을 일정하게 유지해 이 문제를 줄인다.',
    behringerNote: 'X32는 1~8번 채널에 오토믹서를 쓸 수 있으며, 채널을 X와 Y 두 그룹으로 나누어 배정한다.',
    relatedLessonSlug: 'm4-05',
  },

  // 6. 예배·현장 (9개)
  {
    id: 'feedback',
    term: '하울링 (피드백)',
    en: 'Acoustic Feedback',
    category: '예배·현장',
    shortDef: '스피커에서 나온 소리가 다시 마이크로 들어가 되풀이 증폭되면서 한 주파수가 계속 울리는 현상이다.',
    detail:
      '마이크에서 스피커를 거쳐 다시 마이크로 돌아오는 경로의 이득, 곧 루프 게인이 어떤 주파수에서 1배(0dB)에 이르면 그 주파수부터 시작된다. 마이크가 스피커 앞에 있거나 게인과 음량이 지나치거나 열린 마이크가 많을수록 잘 생기며, 어느 주파수에서 날지는 마이크, 스피커, 공간에 따라 달라진다. 하울링이 나면 먼저 해당 채널이나 출력 레벨을 3~6dB 내리고, 그다음 문제 주파수를 찾아 좁게 깎는다.',
    behringerNote: 'X32 RTA에서 솟아오른 주파수를 확인하고, 채널 PEQ를 높은 Q로 쓰거나 모니터 버스의 GEQ로 그 주파수를 3~6dB 정도 깎는다.',
    relatedLessonSlug: 'm5-04',
  },
  {
    id: 'ringing-out',
    term: '링잉아웃',
    en: 'Ringing Out',
    category: '예배·현장',
    shortDef: '예배 전에 마이크 음량을 조금씩 올려 하울링이 먼저 나는 주파수를 찾아 미리 깎아 두는 작업이다.',
    detail:
      '먼저 울리는 두세 개 주파수를 좁은 폭으로 3~5dB 깎으면 하울링 여유가 몇 dB 늘어난다. 깎은 대역이 하울링을 제한하던 대역일 때에만 효과가 있고, 여러 대역을 깎을수록 음색이 상하는 데 비해 늘어나는 여유는 작아지므로 깎는 수를 제한한다. 마이크와 스피커의 배치를 먼저 바로잡은 뒤에 하는 작업이다.',
    behringerNote: '모니터 버스나 메인 출력에 X32 FX 랙의 GEQ를 인서트하고 RTA를 보며 두세 곳만 정리한다.',
    relatedLessonSlug: 'm5-04',
  },
  {
    id: 'three-to-one-rule',
    term: '3:1 법칙',
    en: '3:1 Mic Placement Rule',
    category: '예배·현장',
    shortDef: '두 마이크 사이 거리를 각 마이크와 음원 사이 거리의 3배 이상으로 두라는 배치 원칙이다.',
    detail:
      '거리가 3배가 되면 역제곱 법칙에 따라 이웃 마이크로 들어가는 소리가 대략 9dB 이상 작아지므로, 두 마이크가 함께 열려 있어도 콤 필터링이 크게 줄어든다. 입에서 20cm 떨어진 마이크라면 이웃 마이크와는 60cm 이상 떨어뜨린다.',
    behringerNote: '싱어 두 사람이 가까이 설 때에는 마이크 간격을 넓히고, 강대상 예비 마이크는 평소 뮤트해 둔다.',
    relatedLessonSlug: 'm1-04',
  },
  {
    id: 'power-sequence',
    term: '전원 시퀀스',
    en: 'Power On/Off Sequence',
    category: '예배·현장',
    shortDef: '스피커로 충격음이 나가지 않도록 장비를 정해진 순서로 켜고 끄는 절차다.',
    detail:
      '켤 때에는 신호가 시작되는 쪽부터 소스 장비, 믹서, 앰프와 액티브 스피커 순으로 켜고, 끌 때에는 거꾸로 앰프와 액티브 스피커를 먼저 끈 뒤 믹서와 소스 장비를 끈다. 앰프가 켜진 상태에서 앞쪽 장비의 전원이 바뀌면 그때 생긴 충격 신호가 그대로 증폭되어 스피커로 나가기 때문이다.',
    behringerNote: 'X32를 끄기 전에 메인 앰프나 액티브 스피커의 전원을 먼저 내리고, 켤 때에는 X32가 완전히 부팅된 뒤 앰프를 켠다.',
    relatedLessonSlug: 'm0-02',
  },
  {
    id: 'soundcheck',
    term: '사운드체크 & 라인체크',
    en: 'Soundcheck & Line Check',
    category: '예배·현장',
    shortDef: '라인체크는 모든 입력이 올바른 채널로 들어오는지 확인하는 과정이고, 사운드체크는 게인, EQ, 모니터, 전체 균형을 맞추는 과정이다.',
    detail:
      '주일 아침처럼 시간이 짧을 때에는 드럼, 베이스, 건반, 기타, 보컬 순으로 라인과 게인을 확인한 뒤 찬양 한 곡을 합주하며 모니터와 전체 균형을 맞추는 방식이 효율적이다.',
    behringerNote: '지난주 예배 씬을 불러온 뒤 게인과 모니터만 다시 확인하면 사운드체크 시간을 줄일 수 있다.',
    relatedLessonSlug: 'm5-02',
  },
  {
    id: 'virtual-soundcheck',
    term: '버추얼 사운드체크',
    en: 'Virtual Soundcheck',
    category: '예배·현장',
    shortDef: '예배를 멀티트랙으로 녹음해 두었다가 그 트랙을 믹서 입력으로 재생해 연주자 없이 믹싱을 연습하는 방법이다.',
    detail:
      '주일에는 시간이 없어 시도하기 어려운 EQ, 컴프레서, 리버브, 방송 믹스 설정을 주중에 실제 예배 소리로 연습하고 비교할 수 있다.',
    behringerNote: 'X32의 라우팅 화면에서 입력 채널의 소스를 Local이나 AES50 대신 Card로 바꾸면 컴퓨터나 SD 카드에서 재생하는 트랙이 채널로 들어온다.',
    relatedLessonSlug: 'm6-02',
  },
  {
    id: 'mute-group',
    term: '뮤트 그룹',
    en: 'Mute Group',
    category: '예배·현장',
    shortDef: '여러 채널을 묶어 버튼 하나로 함께 뮤트하거나 해제하는 기능이다.',
    detail:
      '찬양이 끝나고 설교로 넘어갈 때 찬양팀 묶음을 한 번에 뮤트하면 무대 잡음과 실수로 나가는 소리를 막을 수 있다. 설교 마이크가 같은 그룹에 묶이지 않았는지 배정을 확인한다.',
    behringerNote: 'X32에는 뮤트 그룹 버튼이 6개 있다. 1번은 찬양 보컬, 2번은 밴드, 3번은 성가대, 4번은 이펙트처럼 번호별 용도를 정해 두면 누가 맡아도 같은 버튼을 누르게 된다.',
    relatedLessonSlug: 'm5-01',
  },
  {
    id: 'talkback',
    term: '토크백',
    en: 'Talkback',
    category: '예배·현장',
    shortDef: '방송실 엔지니어가 메인 스피커로는 내보내지 않고 무대 모니터로만 찬양팀에게 말하는 마이크다.',
    detail:
      '리허설 중에 큰 소리를 내지 않고도 연주 요청이나 모니터 상태 확인을 차분하게 전할 수 있다.',
    behringerNote: 'X32의 Talkback A, B는 모니터 버스로만 보내도록 지정하고, 예배 시작 전에 꺼져 있는지 확인한다.',
    relatedLessonSlug: 'm5-02',
  },
  {
    id: 'stage-volume',
    term: '스테이지 볼륨',
    en: 'Stage Volume',
    category: '예배·현장',
    shortDef: '메인 스피커가 아니라 무대 위 드럼, 기타 앰프, 웨지 모니터에서 직접 나오는 소리의 크기다.',
    detail:
      '중소형 예배당에서 무대 소리가 크면 메인 페이더를 모두 내려도 시끄럽고, 그 소리가 보컬 마이크로 새어 들어가 믹스를 조절할 여지가 줄어든다. 그래서 예배당 소리를 개선할 때에는 무대 음량을 줄이는 일부터 한다.',
    behringerNote: '드럼 실드, 기타 앰프의 방향 조정, 인이어 도입처럼 무대 음량을 줄이는 조치는 콘솔에서 하는 처리보다 효과가 큰 경우가 많다.',
    relatedLessonSlug: 'm5-03',
  },
];

function mergeGlossaryTerms(...lists: GlossaryTerm[][]): GlossaryTerm[] {
  const deduped = new Map<string, GlossaryTerm>();
  for (const list of lists) {
    for (const item of list) {
      if (!deduped.has(item.id)) {
        deduped.set(item.id, item);
      }
    }
  }
  return Array.from(deduped.values());
}

export const GLOSSARY_TERMS: GlossaryTerm[] = mergeGlossaryTerms(
  BASE_GLOSSARY_TERMS,
  GLOSSARY_M2,
  GLOSSARY_M3,
  GLOSSARY_M4_M5,
  GLOSSARY_M6,
);

export function getGlossaryTermById(id: string): GlossaryTerm | undefined {
  return GLOSSARY_TERMS.find((t) => t.id === id);
}
