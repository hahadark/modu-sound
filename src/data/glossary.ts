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
    shortDef: '공기가 1초에 몇 번 진동하는지 나타내는 값으로, 소리의 높낮이를 결정합니다.',
    detail:
      '단위는 헤르츠(Hz)입니다. 숫자가 낮으면 굵고 낮은 소리(저음), 높으면 가늘고 높은 소리(고음)가 됩니다. 사람의 귀는 보통 20Hz~20,000Hz(20kHz)까지 들으며, 설교 목소리의 핵심 명료도는 2kHz~4kHz 사이에 몰려 있습니다.',
    behringerNote: 'X32 EQ 화면의 가로축(20Hz~20kHz)과 RTA 그래프가 바로 주파수 분포를 보여줍니다.',
    relatedLessonSlug: 'm1-01',
  },
  {
    id: 'amplitude',
    term: '진폭',
    en: 'Amplitude',
    category: '소리·물리',
    shortDef: '음파가 위아래로 얼마나 크게 흔들리는지 나타내며, 소리의 크기(음량)를 결정합니다.',
    detail:
      '공기 압력 변화의 크기가 클수록 진폭이 크고 더 큰 소리로 들립니다. 믹서에서 페이더를 올리거나 프리앰프 게인을 높이는 것은 이 전기 신호의 진폭을 키우는 일입니다.',
    behringerNote: 'X32 채널 미터의 녹색·노란색·빨간색 막대 높이가 신호의 진폭 크기를 뜻합니다.',
    relatedLessonSlug: 'm1-01',
  },
  {
    id: 'harmonics',
    term: '배음',
    en: 'Harmonics / Overtones',
    category: '소리·물리',
    shortDef: '기본음 위에 2배, 3배, 4배 주파수로 함께 울리는 소리들로, 악기와 목소리의 음색을 만듭니다.',
    detail:
      '피아노와 플루트가 똑같은 ‘도(261.6Hz)’를 연주해도 다르게 들리는 이유는 기본음 위에 섞이는 배음의 비율이 다르기 때문입니다. 고배음이 부족하면 소리가 먹먹해지고, 과하면 날카롭게 들립니다.',
    behringerNote: '보컬의 따뜻함(200~400Hz)과 선명함(2~5kHz)은 배음 대역을 조절하는 작업입니다.',
    relatedLessonSlug: 'm1-01',
  },
  {
    id: 'octave',
    term: '옥타브',
    en: 'Octave',
    category: '소리·물리',
    shortDef: '주파수가 정확히 2배가 되거나 절반이 되는 음정 간격입니다.',
    detail:
      '예를 들어 100Hz에서 한 옥타브 올라가면 200Hz, 또 한 옥타브 올라가면 400Hz가 됩니다. 사람의 귀는 주파수 차이를 직선이 아니라 옥타브(배수) 단위로 인식하기 때문에 EQ 그래프도 로그 간격으로 그려집니다.',
    behringerNote: 'X32 31밴드 GEQ(그래픽 EQ)는 한 옥타브를 3등분(1/3 옥타브)해 정밀하게 깎을 수 있습니다.',
    relatedLessonSlug: 'm1-01',
  },
  {
    id: 'decibel',
    term: '데시벨',
    en: 'Decibel (dB)',
    category: '소리·물리',
    shortDef: '소리의 크기나 전기 신호의 비율을 사람의 귀 감각에 맞게 로그(Log)로 표현한 단위입니다.',
    detail:
      '데시벨은 절대값이 아니라 기준값 대비 비율입니다. +3dB는 전력 2배, +6dB는 음압/전압 2배, +10dB는 사람이 느끼는 체감 음량 약 2배에 해당합니다.',
    behringerNote: 'X32 페이더 눈금의 0dB는 ‘소리 없음’이 아니라 ‘입력을 증폭·감쇠 없이 그대로 통과(Unity Gain)’한다는 뜻입니다.',
    relatedLessonSlug: 'm1-02',
  },
  {
    id: 'dbspl',
    term: 'dBSPL',
    en: 'Decibel Sound Pressure Level',
    category: '소리·물리',
    shortDef: '공기 중 실제 소리의 물리적 크기(음압)를 측정하는 단위입니다.',
    detail:
      '사람이 들을 수 있는 가장 작은 소리(20μPa)를 0dBSPL로 삼습니다. 조용한 예배당은 35~45dBSPL, 일반 설교는 70~78dBSPL, 찬양 시에는 80~88dBSPL 정도가 편안하고 안전합니다.',
    behringerNote: '스마트폰 소음 측정기(dBA/dBC)로 예배당 중앙 음압을 확인하며 X32 Main LR 출력을 조절하세요.',
    relatedLessonSlug: 'm1-02',
  },
  {
    id: 'dbfs',
    term: 'dBFS',
    en: 'Decibel Full Scale',
    category: '소리·물리',
    shortDef: '디지털 오디오에서 표현할 수 있는 최대치(0dBFS)를 기준으로 아래로 내려가는 음수 눈금입니다.',
    detail:
      '디지털에서는 0dBFS가 절대 천장입니다. 이 선을 넘으면 파형 꼭대기가 납작하게 잘리는 디지털 클리핑이 발생해 찢어지는 소리가 납니다. 평소 -18dBFS 부근을 평균으로 유지하는 것이 안전합니다.',
    behringerNote: 'X32의 모든 채널·버스·메인 미터는 dBFS 기준이며, -18dBFS가 아날로그 0dBu에 대응합니다.',
    relatedLessonSlug: 'm1-02',
  },
  {
    id: 'inverse-square-law',
    term: '역제곱 법칙',
    en: 'Inverse Square Law',
    category: '소리·물리',
    shortDef: '음원에서 거리가 2배 멀어질 때마다 소리의 크기가 약 6dB씩 줄어드는 물리 법칙입니다.',
    detail:
      '스피커 앞 2m에서 90dB라면 4m에서는 84dB, 8m에서는 78dB로 떨어집니다. 이 원리 때문에 강대상 바로 앞 성도는 너무 시끄럽고 뒷자리 성도는 안 들리는 현상이 생기며, 스피커 높이와 각도, 딜레이 스피커 배치가 중요해집니다.',
    behringerNote: '앞뒤 편차가 큰 중대형 예배당에서는 X32 Matrix에 출력 Delay(ms)를 걸어 보조 스피커를 운용합니다.',
    relatedLessonSlug: 'm1-02',
  },
  {
    id: 'equal-loudness',
    term: '등청감 곡선',
    en: 'Equal-Loudness Contour (Fletcher-Munson)',
    category: '소리·물리',
    shortDef: '사람의 귀는 같은 크기라도 중음(2~5kHz)을 가장 민감하게 듣고, 볼륨이 작을수록 저음·고음을 덜 느끼는 특성입니다.',
    detail:
      '새벽예배처럼 볼륨을 작게 틀면 소리가 갑자기 얇고 힘없게 들리는 이유가 바로 등청감 곡선 때문입니다. 리허설과 본 예배의 볼륨 차이가 너무 크면 믹스 밸런스 자체가 달라져 들립니다.',
    behringerNote: '리허설을 본 예배와 비슷한 음압으로 맞추되, 소음량 예배에서는 저음(100Hz 부근)을 과도하게 깎지 않도록 주의하세요.',
    relatedLessonSlug: 'm1-03',
  },
  {
    id: 'masking',
    term: '주파수 마스킹',
    en: 'Frequency Masking',
    category: '소리·물리',
    shortDef: '비슷한 주파수 대역에 두 소리가 겹칠 때 큰 소리가 작은 소리를 덮어 안 들리게 만드는 현상입니다.',
    detail:
      '피아노 왼손이나 어쿠스틱 기타의 250~500Hz 대역이 풍성하면 인도자 목소리가 파묻혀 가사가 안 들립니다. 보컬 볼륨을 무조건 올리기보다 반주 악기의 겹치는 대역을 살짝 양보(컷)시키는 것이 해결책입니다.',
    behringerNote: 'X32 EQ 화면에서 건반·기타의 250~400Hz를 2~3dB만 줄여도 보컬이 확 앞으로 나옵니다.',
    relatedLessonSlug: 'm1-03',
  },
  {
    id: 'rt60',
    term: '잔향 시간 (RT60)',
    en: 'Reverberation Time (RT60)',
    category: '소리·물리',
    shortDef: '소리가 멈춘 뒤 벽에 반사되어 60dB 작아질 때까지 걸리는 시간(초)입니다.',
    detail:
      '대리석·유리·노출 콘크리트가 많은 예배당은 RT60이 2초 이상 길어져 설교 말끝이 겹치고 웅웅거립니다. 잔향이 긴 공간에서는 볼륨을 키울수록 반사음도 커져 오히려 더 안 들리므로, 지향성과 저음 정리가 핵심입니다.',
    behringerNote: '잔향이 긴 교회에서는 X32 내장 리버브를 최소화하고, 채널 HPF를 평소보다 약간 높게 잡으세요.',
    relatedLessonSlug: 'm1-04',
  },
  {
    id: 'phase',
    term: '위상',
    en: 'Phase',
    category: '소리·물리',
    shortDef: '파동이 주기의 어느 지점(올라가는 중/내려가는 중)에 있는지 나타내는 각도(0°~360°)입니다.',
    detail:
      '같은 두 파형이 똑같이 겹치면(동위상) 소리가 2배(+6dB) 커지지만, 정반대로 겹치면(역위상, 180°) 서로 상쇄되어 소리가 얇아지거나 사라집니다. 드럼 상·하부 마이크나 케이블 극성 반전 시 특히 중요합니다.',
    behringerNote: 'X32 채널 Config/Preamp 섹션의 Ø(Phase Invert) 버튼을 눌러 저음이 더 단단하게 들리는 쪽을 선택합니다.',
    relatedLessonSlug: 'm1-04',
  },
  {
    id: 'comb-filtering',
    term: '콤 필터링',
    en: 'Comb Filtering',
    category: '소리·물리',
    shortDef: '시간 차가 아주 미세한 두 소리가 합쳐져 특정 주파수들이 빗살 모양으로 푹푹 파이는 현상입니다.',
    detail:
      '강대상 구즈넥 마이크 두 개를 나란히 켜 두거나, 싱어 두 명이 너무 가까이 서서 노래하면 속이 빈 깡통·파이프 같은 부자연스러운 소리가 납니다. 쓰지 않는 마이크는 즉시 뮤트하고 3:1 법칙을 지켜야 합니다.',
    behringerNote: '강대상 예비 마이크는 평소 Mute 해 두거나, X32 Automixer를 적용해 콤 필터링을 줄일 수 있습니다.',
    relatedLessonSlug: 'm1-04',
  },
  {
    id: 'latency',
    term: '레이턴시',
    en: 'Latency',
    category: '소리·물리',
    shortDef: '소리가 디지털 장비로 들어가 처리되고 다시 나오기까지 걸리는 미세한 시간 지연(ms)입니다.',
    detail:
      '디지털 믹서 자체의 지연은 보통 0.8~2ms로 귀에 거의 안 느껴지지만, 무선 인이어·외부 플러그인·PC 오디오를 여러 번 거치면 10ms 이상 누적되어 노래하는 사람이 자기 목소리에 이질감을 느낍니다.',
    behringerNote: 'X32의 로컬 입력→메인 출력 레이턴시는 약 0.8ms(AES50 포함 약 1.1ms)로 매우 빠릅니다.',
    relatedLessonSlug: 'm1-05',
  },

  // 2. 마이크·장비 (11개)
  {
    id: 'dynamic-mic',
    term: '다이내믹 마이크',
    en: 'Dynamic Microphone',
    category: '마이크·장비',
    shortDef: '진동판과 코일, 자석으로 소리를 전기로 바꾸는 튼튼한 마이크로, 별도 전원(48V)이 필요 없습니다.',
    detail:
      '내구성이 강하고 큰 음압을 잘 견디며 주변 소리를 덜 타기 때문에 찬양팀 핸드 보컬(SM58 등), 기타 앰프, 드럼에 널리 쓰입니다.',
    behringerNote: 'X32에서 다이내믹 마이크 채널은 48V 팬텀파워를 꺼 두는 것이 안전합니다.',
    relatedLessonSlug: 'm2-01',
  },
  {
    id: 'condenser-mic',
    term: '콘덴서 마이크',
    en: 'Condenser Microphone',
    category: '마이크·장비',
    shortDef: '매우 얇은 진동판의 정전용량 변화로 소리를 담아내는 고감도 마이크로, 48V 팬텀파워가 필요합니다.',
    detail:
      '고음역대까지 섬세하고 멀리 있는 소리도 잘 수음해 강대상 구즈넥, 성가대 합창, 드럼 오버헤드에 많이 쓰입니다. 감도가 높은 만큼 하울링과 주변 소음 관리에 주의해야 합니다.',
    behringerNote: 'X32 해당 채널을 Select 한 뒤 Preamp 섹션의 48V 버튼을 길게/클릭해 개별 인가합니다.',
    relatedLessonSlug: 'm2-01',
  },
  {
    id: 'phantom-power',
    term: '팬텀파워 (48V)',
    en: 'Phantom Power (+48V)',
    category: '마이크·장비',
    shortDef: '콘덴서 마이크나 액티브 DI 박스가 작동하도록 믹서가 XLR 케이블로 보내는 직류 48V 전원입니다.',
    detail:
      '48V가 켜진 상태에서 케이블을 뽑거나 꽂으면 스피커에 큰 ‘퍽!’ 충격음(팝 노이즈)이 발생할 수 있습니다. 반드시 해당 채널을 Mute 한 상태에서 48V를 켜고 끄세요.',
    behringerNote: 'X32는 채널별 개별 48V를 지원합니다. 노트북 3.5mm 직결 케이블에는 절대 48V를 보내면 안 됩니다.',
    relatedLessonSlug: 'm0-02',
  },
  {
    id: 'polar-pattern',
    term: '지향성',
    en: 'Polar Pattern',
    category: '마이크·장비',
    shortDef: '마이크가 어느 방향의 소리를 잘 받아들이고 어느 방향을 거부하는지 나타내는 특성입니다.',
    detail:
      '단일지향성(Cardioid)은 정면 소리를 잘 받고 뒤쪽(180°) 소리를 가장 잘 막아줍니다. 초지향성(Supercardioid)은 뒤쪽 120° 부근이 가장 둔감하므로 무대 모니터 스피커 배치 각도가 달라집니다.',
    behringerNote: '모니터 하울링이 잦다면 EQ를 깎기 전에 웨지 스피커가 마이크의 사각지대(Null Point)를 향하는지 먼저 보세요.',
    relatedLessonSlug: 'm2-01',
  },
  {
    id: 'di-box',
    term: 'DI 박스',
    en: 'Direct Injection Box',
    category: '마이크·장비',
    shortDef: '건반·기타·노트북의 언밸런스드(TS) 신호를 잡음에 강한 밸런스드(XLR) 마이크 신호로 바꿔 주는 장비입니다.',
    detail:
      '긴 케이블을 지나도 고음 손실과 전기 잡음을 막아 주며, Ground Lift 스위치로 60Hz 웅~ 하는 접지 험 노이즈를 차단할 수 있습니다. 패시브형과 48V를 쓰는 액티브형이 있습니다.',
    behringerNote: '건반이나 어쿠스틱 기타를 스테이지박스(S16/DL32)에 연결할 때 반드시 DI 박스를 거치세요.',
    relatedLessonSlug: 'm2-02',
  },
  {
    id: 'balanced-cable',
    term: '밸런스드 전송',
    en: 'Balanced Audio (XLR / TRS)',
    category: '마이크·장비',
    shortDef: '신호를 정위상(+)과 역위상(-) 두 선으로 보내 케이블 도중 들어온 잡음을 수신 측에서 상쇄하는 방식입니다.',
    detail:
      '강대상에서 방송실까지 수십 미터를 연결해도 노이즈가 거의 들어오지 않는 핵심 기술입니다. 마이크용 XLR 3핀과 스테레오 모양의 TRS 케이블이 대표적입니다.',
    behringerNote: 'X32 뒷면 메인 출력(XLR)과 Aux 출력(TRS)은 밸런스드 규격을 지원합니다.',
    relatedLessonSlug: 'm2-02',
  },
  {
    id: 'ground-loop',
    term: '그라운드 루프',
    en: 'Ground Loop (60Hz Hum)',
    category: '마이크·장비',
    shortDef: '장비들이 서로 다른 전기 접지 경로로 연결되면서 60Hz 전류 잡음(‘웅~’)이 생기는 현상입니다.',
    detail:
      '노트북 전원 어댑터를 꽂았을 때나 무대 기타 앰프와 믹서 전원이 다를 때 자주 발생합니다. 오디오 장비 전원을 같은 분전함 계통으로 묶거나 DI 박스의 Ground Lift를 켜면 해결됩니다.',
    behringerNote: '절대 전원 멀티탭의 접지 단자를 테이프로 막지 말고, 오디오 경로의 DI Ground Lift(아이솔레이터)를 쓰세요.',
    relatedLessonSlug: 'm0-02',
  },
  {
    id: 'stagebox',
    term: '디지털 스테이지박스',
    en: 'Digital Stagebox (S16 / DL32)',
    category: '마이크·장비',
    shortDef: '무대 쪽에서 마이크 입력을 디지털로 변환해 랜선(CAT5e) 한 가닥으로 방송실 믹서에 보내는 장비입니다.',
    detail:
      '무거운 아날로그 멀티케이블 대신 차폐 랜선(STP CAT5e) 한두 가닥으로 최대 32~48채널 입출력을 깨끗하게 전송합니다.',
    behringerNote: 'X32/M32는 AES50 포트로 S16, S32, DL16, DL32와 연결하며 반드시 양쪽 쉴드(EtherCON) 케이블을 써야 합니다.',
    relatedLessonSlug: 'm2-02',
  },
  {
    id: 'wedge-monitor',
    term: '웨지 모니터',
    en: 'Floor Wedge Monitor',
    category: '마이크·장비',
    shortDef: '무대 바닥에 비스듬히 놓아 찬양팀이나 설교자가 자기 소리를 듣게 해 주는 스피커입니다.',
    detail:
      '편리하지만 무대 볼륨이 커지면 마이크에 다시 들어가 하울링과 예배당 소리 탁함의 원인이 됩니다. 꼭 필요한 소리만 적정 크기로 보내야 합니다.',
    behringerNote: 'X32에서 모니터용 Mix Bus는 반드시 Pre-Fader로 설정해 메인 볼륨 조절에 흔들리지 않게 하세요.',
    relatedLessonSlug: 'm5-03',
  },
  {
    id: 'iem',
    term: '인이어 모니터 (IEM)',
    en: 'In-Ear Monitor',
    category: '마이크·장비',
    shortDef: '연주자와 싱어가 귀에 직접 꽂고 듣는 개인 모니터 시스템입니다.',
    detail:
      '무대 바깥으로 소리가 새지 않아 예배당 소리가 훨씬 깨끗해지고 하울링 위험이 크게 줄어듭니다. 단, 갑작스러운 큰 신호로부터 청력을 보호하기 위해 리미터 설정이 중요합니다.',
    behringerNote: 'X32의 Ultranet 포트로 Behringer P16-M 퍼스널 믹서를 연결하면 연주자가 직접 본인 볼륨을 조절할 수 있습니다.',
    relatedLessonSlug: 'm5-03',
  },
  {
    id: 'proximity-effect',
    term: '근접 효과',
    en: 'Proximity Effect',
    category: '마이크·장비',
    shortDef: '지향성 마이크에 입을 아주 가까이 댈수록 저음역대가 급격히 부풀어 오르는 현상입니다.',
    detail:
      '목소리에 묵직함을 줄 수도 있지만, 지나치면 웅웅거려 설교나 가사 전달력이 떨어집니다. 입과 마이크 사이 거리를 주먹 반~한 개 정도로 유지하고 HPF로 과한 저음을 정리합니다.',
    behringerNote: '마이크를 입에 바짝 대는 보컬이나 설교자는 X32 Low Cut을 100~130Hz까지 올려 웅웅거림을 잡으세요.',
    relatedLessonSlug: 'm2-01',
  },

  // 3. 신호·레벨 (10개)
  {
    id: 'sample-rate',
    term: '샘플레이트',
    en: 'Sample Rate (kHz)',
    category: '신호·레벨',
    shortDef: '아날로그 소리를 1초에 몇 번 쪼개어 디지털 숫자로 기록하는지 나타내는 횟수입니다.',
    detail:
      '나이퀴스트 이론에 따라 가청 주파수(20kHz)를 온전히 담으려면 2배 이상인 44.1kHz(CD) 또는 48kHz(방송·라이브 표준)가 필요합니다. 높을수록 고주파 재현이 매끄럽지만 데이터와 연산량이 늘어납니다.',
    behringerNote: 'X32/M32는 48kHz(또는 44.1kHz)를 지원하며, 영상·유튜브 송출과 맞추기 위해 48kHz 사용을 권장합니다.',
    relatedLessonSlug: 'm1-05',
  },
  {
    id: 'bit-depth',
    term: '비트 뎁스',
    en: 'Bit Depth (16bit / 24bit)',
    category: '신호·레벨',
    shortDef: '한 번 샘플링할 때 소리의 크기를 얼마나 촘촘한 단계로 기록하는지 나타내는 정밀도입니다.',
    detail:
      '1비트당 약 6dB의 다이내믹 레인지가 확보됩니다. 16비트는 약 96dB, 24비트는 약 144dB의 넓은 폭을 표현할 수 있어 작은 속삭임부터 큰 찬양까지 잡음 없이 담을 수 있습니다.',
    behringerNote: 'X32의 AD/DA 컨버터는 24bit이며, 내부 믹싱 엔진은 40bit 부동소수점으로 연산해 내부 클리핑에 매우 강합니다.',
    relatedLessonSlug: 'm1-05',
  },
  {
    id: 'gain-staging',
    term: '게인 스테이징',
    en: 'Gain Staging',
    category: '신호·레벨',
    shortDef: '신호가 지나가는 각 단계(마이크→프리앰프→프로세서→출력)의 크기를 적정 구간에 맞추는 작업입니다.',
    detail:
      '입력이 너무 작으면 노이즈가 커지고, 너무 크면 클리핑으로 소리가 깨집니다. 프리앰프 게인을 -18dBFS 평균(피크 -6dBFS 이하)으로 맞춰 두면 컴프레서·이펙터·모니터 모두가 안정적으로 동작합니다.',
    behringerNote: 'X32에서 채널 페이더를 올리기 전 PFL Solo나 채널 미터를 보며 HA Gain을 녹색 상단~노란색 첫 칸에 맞추세요.',
    relatedLessonSlug: 'm2-04',
  },
  {
    id: 'headroom',
    term: '헤드룸',
    en: 'Headroom',
    category: '신호·레벨',
    shortDef: '평소 평균 음량과 소리가 깨지는 최대 한계(0dBFS) 사이에 남겨 두는 여유 공간입니다.',
    detail:
      '설교 중 목회자가 갑자기 목소리를 높이거나 찬양 클라이맥스가 터질 때 소리가 찢어지지 않도록 지키는 안전 마진입니다. 보통 12~18dB의 헤드룸을 확보합니다.',
    behringerNote: 'X32 미터에서 평소 -18dBFS를 유지하면 자동으로 18dB의 넉넉한 헤드룸이 확보됩니다.',
    relatedLessonSlug: 'm1-02',
  },
  {
    id: 'clipping',
    term: '클리핑',
    en: 'Clipping',
    category: '신호·레벨',
    shortDef: '신호가 장비가 감당할 수 있는 최대치를 넘어 파형 위아래가 잘려 나가는 왜곡 현상입니다.',
    detail:
      '아날로그 장비는 서서히 뭉개지지만, 디지털 오디오에서 0dBFS를 넘으면 즉시 날카롭고 불쾌한 ‘찌지직’ 소리가 발생하며 스피커 트위터에도 손상을 줄 수 있습니다.',
    behringerNote: 'X32 상단의 빨간색 CLIP LED가 깜빡이면 페이더가 아니라 먼저 HA Gain(프리앰프)을 줄여야 합니다.',
    relatedLessonSlug: 'm1-05',
  },
  {
    id: 'noise-floor',
    term: '노이즈 플로어',
    en: 'Noise Floor',
    category: '신호·레벨',
    shortDef: '소리가 없을 때도 장비·케이블·공간에서 기본적으로 깔려 있는 미세한 바닥 잡음(‘쉬~’) 수준입니다.',
    detail:
      '유효한 소리(Signal)와 바닥 잡음(Noise)의 간격(SNR)이 넓을수록 깨끗한 음향이 됩니다. 게인이 너무 낮아 페이더나 앰프를 과도하게 올리면 노이즈 플로어가 함께 커집니다.',
    behringerNote: '쓰지 않는 마이크 채널을 Mute 하는 습관만으로도 전체 예배당 노이즈 플로어가 눈에 띄게 조용해집니다.',
    relatedLessonSlug: 'm2-04',
  },
  {
    id: 'unity-gain',
    term: '유니티 게인 (0dB)',
    en: 'Unity Gain',
    category: '신호·레벨',
    shortDef: '페이더나 노브가 입력 신호를 키우지도 줄이지도 않고 1:1(0dB)로 그대로 통과시키는 기준 위치입니다.',
    detail:
      '페이더는 0dB 근처에서 눈금 간격이 가장 촘촘해 미세하게 볼륨을 조절하기 좋습니다. 게인을 잘 맞추면 예배 중 핵심 채널 페이더가 자연스럽게 0dB 부근에 놓입니다.',
    behringerNote: 'X32 Main LR 페이더를 0dB 부근에 두고 스피커/앰프 입력을 맞추면 해상도와 제어력이 가장 좋습니다.',
    relatedLessonSlug: 'm2-04',
  },
  {
    id: 'pre-post-fader',
    term: '프리/포스트 페이더',
    en: 'Pre-Fader / Post-Fader',
    category: '신호·레벨',
    shortDef: '신호를 채널 페이더 ‘앞(Pre)’에서 분기할지 ‘뒤(Post)’에서 분기할지 결정하는 방식입니다.',
    detail:
      '무대 모니터는 메인 페이더를 내려도 연주자 귀에 계속 들려야 하므로 Pre-Fader를 씁니다. 반대로 리버브 이펙트나 유튜브 방송 버스는 메인 밸런스를 따라가야 하므로 Post-Fader를 씁니다.',
    behringerNote: 'X32의 Mix Bus는 Config 탭에서 쌍(Pair) 단위로 Pre-Fader / Post-Fader / Subgroup을 지정할 수 있습니다.',
    relatedLessonSlug: 'm4-02',
  },
  {
    id: 'signal-flow',
    term: '신호 흐름',
    en: 'Signal Flow',
    category: '신호·레벨',
    shortDef: '소리가 마이크에서 시작해 프리앰프, 프로세싱, 버스, 앰프를 거쳐 스피커로 나오는 전체 경로입니다.',
    detail:
      '갑자기 소리가 안 나올 때 당황하지 않고 입력→게인→뮤트→라우팅→메인→앰프 순으로 짚어 가면 원인을 빠르게 찾을 수 있습니다.',
    behringerNote: 'X32는 왼쪽(입력/프리앰프)에서 오른쪽(버스/메인)으로 시선이 흐르도록 채널 스트립이 설계되어 있습니다.',
    relatedLessonSlug: 'm2-03',
  },
  {
    id: 'lufs',
    term: 'LUFS',
    en: 'Loudness Units Full Scale',
    category: '신호·레벨',
    shortDef: '사람이 실제로 느끼는 평균 음량을 국제 방송 표준으로 측정하는 단위입니다.',
    detail:
      '유튜브는 약 -14 LUFS를 권장 기준으로 삼습니다. 예배당 방송 음량이 -28 LUFS처럼 너무 작으면 온라인 성도가 스마트폰 볼륨을 끝까지 올려도 설교가 작게 들립니다.',
    behringerNote: '유튜브 송출용 Broadcast Bus에 컴프레서와 리미터를 걸어 OBS 미터가 노란색 상단(-12~-6dB)에 머물게 맞추세요.',
    relatedLessonSlug: 'm6-01',
  },

  // 4. 믹싱·이펙트 (12개)
  {
    id: 'hpf',
    term: '하이패스 필터 (HPF / Low Cut)',
    en: 'High-Pass Filter',
    category: '믹싱·이펙트',
    shortDef: '지정한 주파수보다 높은 소리만 통과시키고, 그 아래의 불필요한 저음을 부드럽게 잘라내는 필터입니다.',
    detail:
      '에어컨 소음, 발걸음 진동, 마이크 손잡이 툭툭거림, 웅웅거리는 저역을 정리해 예배당 전체를 한결 맑게 만듭니다. 설교·보컬은 80~120Hz에서 시작하는 것이 정석입니다.',
    behringerNote: 'X32 Preamp 섹션의 Low Cut 버튼과 노브로 모든 채널에서 1초 만에 적용할 수 있습니다.',
    relatedLessonSlug: 'm3-01',
  },
  {
    id: 'eq',
    term: '이퀄라이저 (EQ)',
    en: 'Equalizer',
    category: '믹싱·이펙트',
    shortDef: '특정 주파수 대역의 크기를 줄이거나 키워 소리의 균형과 음색을 다듬는 도구입니다.',
    detail:
      '예배 음향에서는 부족한 것을 키우기(부스트)보다 불필요하고 겹치는 대역을 먼저 깎는 ‘감산 EQ’가 하울링 예방과 자연스러운 음색에 훨씬 유리합니다.',
    behringerNote: 'X32는 채널당 4밴드 완전 파라메트릭 EQ + Low Cut을, 메인/버스에는 6밴드 EQ를 제공합니다.',
    relatedLessonSlug: 'm3-02',
  },
  {
    id: 'q-factor',
    term: 'Q 값 (대역폭)',
    en: 'Q Factor (Bandwidth)',
    category: '믹싱·이펙트',
    shortDef: 'EQ로 조절할 주파수 주변을 얼마나 좁게 혹은 넓게 건드릴지 정하는 값입니다.',
    detail:
      'Q 값이 크면(예: 5~10) 바늘처럼 좁게 깎아 하울링 제거에 적합합니다. Q 값이 작으면(예: 0.7~1.5) 완만하고 넓게 변해 음악적인 톤 보정에 자연스럽습니다.',
    behringerNote: 'X32 EQ 섹션의 Width(Q) 노브를 시계 방향으로 돌리면 좁아지고(높은 Q), 반시계로 돌리면 넓어집니다.',
    relatedLessonSlug: 'm3-02',
  },
  {
    id: 'compressor',
    term: '컴프레서',
    en: 'Compressor',
    category: '믹싱·이펙트',
    shortDef: '일정 기준(Threshold)을 넘는 큰 소리를 자동으로 눌러 주어 음량 기복을 부드럽게 다듬는 도구입니다.',
    detail:
      '속삭이듯 설교하다가 갑자기 크게 외치실 때 회중이 놀라지 않도록 감싸 주는 ‘자동 페이더 손’ 역할을 합니다. 과하게 걸면 숨소리와 하울링 위험이 커지므로 GR 3~6dB 정도가 적당합니다.',
    behringerNote: 'X32 Dynamics 탭에서 Threshold, Ratio(2.5:1~4:1), Attack, Release와 주황색 GR 미터를 보며 조절합니다.',
    relatedLessonSlug: 'm3-03',
  },
  {
    id: 'threshold',
    term: '스레숄드',
    en: 'Threshold',
    category: '믹싱·이펙트',
    shortDef: '컴프레서나 게이트가 작동을 시작하는 문턱(기준 음량, dB)입니다.',
    detail:
      '컴프레서에서는 신호가 Threshold를 넘을 때 압축이 시작됩니다. 게이트에서는 신호가 Threshold 아래로 떨어질 때 소리를 닫습니다.',
    behringerNote: 'X32 Dynamics 그래프에서 세로 점선을 움직여 평상시 목소리 피크보다 약간 아래에 두세요.',
    relatedLessonSlug: 'm3-03',
  },
  {
    id: 'ratio',
    term: '레이시오 (압축비)',
    en: 'Ratio',
    category: '믹싱·이펙트',
    shortDef: 'Threshold를 넘은 신호를 몇 대 1의 비율로 줄일지 정하는 값입니다.',
    detail:
      '예를 들어 4:1이면 기준을 4dB 넘은 소리를 1dB만 넘도록 눌러 줍니다. 설교·보컬은 보통 2.5:1~4:1, 리미터는 10:1 이상(∞:1)을 사용합니다.',
    behringerNote: 'X32 Dynamics의 Ratio 노브로 1.1:1부터 100:1(리미터 수준)까지 설정할 수 있습니다.',
    relatedLessonSlug: 'm3-03',
  },
  {
    id: 'attack-release',
    term: '어택 & 릴리즈',
    en: 'Attack & Release',
    category: '믹싱·이펙트',
    shortDef: '컴프레서가 얼마나 빨리 눌러 주기 시작하고(Attack), 소리가 줄어든 뒤 얼마나 빨리 풀지(Release) 정하는 시간(ms)입니다.',
    detail:
      'Attack이 너무 빠르면 자음의 또렷함이 뭉개질 수 있고, Release가 너무 느리면 다음 문장 첫 글자까지 눌려 답답해집니다. 보컬·설교는 보통 Attack 10~20ms, Release 80~150ms에서 시작합니다.',
    behringerNote: 'X32 Dynamics 화면에서 Attack(ms)과 Release(ms)를 보며 GR 미터가 문장 사이에 0으로 돌아오는지 확인하세요.',
    relatedLessonSlug: 'm3-03',
  },
  {
    id: 'limiter',
    term: '리미터',
    en: 'Limiter',
    category: '믹싱·이펙트',
    shortDef: '신호가 정해진 상한선을 절대 넘지 못하도록 강하게 막아 주는 초고압축(10:1 이상) 컴프레서입니다.',
    detail:
      '마이크를 바닥에 떨어뜨리거나 돌발 피크가 떴을 때 스피커와 인이어 착용자의 귀, 유튜브 방송 송출을 보호하는 최후의 안전벨트입니다.',
    behringerNote: 'X32 FX Rack의 Precision Limiter를 유튜브 방송용 Bus나 Main 출력에 인서트해 활용할 수 있습니다.',
    relatedLessonSlug: 'm6-01',
  },
  {
    id: 'noise-gate',
    term: '노이즈 게이트 / 익스팬더',
    en: 'Noise Gate / Expander',
    category: '믹싱·이펙트',
    shortDef: '소리가 들어오지 않을 때 채널을 자동으로 닫거나 줄여 주변 잡음을 억제하는 도구입니다.',
    detail:
      '드럼 탐이나 킥의 여운 정리에 유용합니다. 설교 마이크에 게이트를 너무 강하게 걸면 말머리가 잘려 부자연스러우므로 Range를 10dB 내외로 둔 익스팬더 모드가 안전합니다.',
    behringerNote: 'X32 Gate 섹션의 Mode를 GATE 대신 EXP2/EXP3로 바꾸면 훨씬 자연스럽게 잡음이 줄어듭니다.',
    relatedLessonSlug: 'm3-04',
  },
  {
    id: 'reverb',
    term: '리버브',
    en: 'Reverb',
    category: '믹싱·이펙트',
    shortDef: '소리가 공간 벽면에 울려 퍼지는 자연스러운 잔향을 인위적으로 만들어 입히는 공간 이펙트입니다.',
    detail:
      '건조한 찬양 보컬에 따뜻한 일체감을 더해 줍니다. 단, 잔향이 이미 긴 예배당에서 리버브를 많이 쓰면 가사가 뭉개지므로 Pre-Delay를 20~40ms 주고 저음을 깎아 써야 합니다.',
    behringerNote: 'X32 기본 FX 1~4에 Hall/Plate 리버브가 연결되어 있으며, FX Return 채널에서 Low Cut을 250Hz 이상 거세요.',
    relatedLessonSlug: 'm3-05',
  },
  {
    id: 'de-esser',
    term: '디에서',
    en: 'De-Esser',
    category: '믹싱·이펙트',
    shortDef: '‘스, 쓰, 치’ 같은 날카로운 치찰음(5~8kHz)이 튈 때만 선택적으로 눌러 주는 주파수 특화 컴프레서입니다.',
    detail:
      'EQ로 6kHz를 통째로 깎으면 목소리가 답답해지지만, 디에서는 치찰음이 나올 때만 잠깐 줄여 주어 선명함을 유지하면서 귀 따가움을 없애 줍니다.',
    behringerNote: 'X32 FX Rack의 Dual DeEsser를 설교나 리드 보컬 채널에 인서트해 5.5~7kHz 구간을 부드럽게 제어합니다.',
    relatedLessonSlug: 'm3-03',
  },
  {
    id: 'panning',
    term: '패닝',
    en: 'Panning (L/R)',
    category: '믹싱·이펙트',
    shortDef: '소리를 왼쪽(L)과 오른쪽(R) 스피커 사이에 어느 위치로 배치할지 정하는 기능입니다.',
    detail:
      '헤드폰 믹싱과 달리 교회 예배당에서는 왼쪽 벽에 앉은 성도도 오른쪽 악기를 들어야 하므로, 극단적인 좌우 패닝보다 중앙(설교·보컬·베이스·킥) 중심의 절제된 패닝이 좋습니다.',
    behringerNote: 'X32 Main Bus 섹션의 Pan 노브로 조절하며, 스테레오 건반은 좌우 30~50% 정도만 벌려도 자연스럽습니다.',
    relatedLessonSlug: 'm3-06',
  },

  // 5. 베링거·디지털 (10개)
  {
    id: 'x32-scribble',
    term: '스크리블 스트립',
    en: 'Scribble Strip',
    category: '베링거·디지털',
    shortDef: '디지털 믹서 각 페이더 위에 채널 이름, 색상, 아이콘을 표시하는 작은 LCD 창입니다.',
    detail:
      '아날로그 믹서에서 종이 테이프에 매직으로 이름을 적던 역할을 대신합니다. 보컬은 파랑, 설교는 노랑, 악기는 초록처럼 색상을 통일하면 급박한 예배 중 실수가 확 줄어듭니다.',
    behringerNote: 'X32 Setup → Scribble Strip 또는 채널 Select → Home/Config에서 색상·이름·아이콘을 지정합니다.',
    relatedLessonSlug: 'm4-01',
  },
  {
    id: 'mix-bus',
    term: '믹스 버스',
    en: 'Mix Bus',
    category: '베링거·디지털',
    shortDef: '여러 입력 채널의 소리를 원하는 비율로 다시 모아 별도 목적지(모니터·이펙트·방송)로 보내는 독립 통로입니다.',
    detail:
      '아날로그 믹서의 AUX Send와 Subgroup을 하나로 통합한 개념입니다. 목적에 따라 Pre-Fader(모니터), Post-Fader(이펙트·온라인 송출), Subgroup(묶음 제어)으로 설정합니다.',
    behringerNote: 'X32/M32는 총 16개의 Mix Bus를 제공하며, 보통 Bus 1~8은 모니터, 9~12는 서브그룹/방송, 13~16은 FX로 씁니다.',
    relatedLessonSlug: 'm4-02',
  },
  {
    id: 'sends-on-fader',
    term: '센즈 온 페이더',
    en: 'Sends on Fader (SOF)',
    category: '베링거·디지털',
    shortDef: '선택한 모니터 버스나 이펙트로 보내는 양을 노브 대신 큼직한 채널 페이더로 직관적으로 조절하는 기능입니다.',
    detail:
      '찬양팀이 “인도자 모니터에 피아노 조금만 올려주세요”라고 할 때 2초 만에 대응할 수 있게 해 주는 디지털 믹서 최고의 편의 기능입니다. 작업 후 반드시 SOF 버튼을 꺼야 메인 볼륨을 실수로 건드리지 않습니다.',
    behringerNote: 'X32 중앙의 깜빡이는 Sends on Fader 버튼! 모니터 버스 선택 → SOF 켜기 → 채널 페이더 조절 → SOF 끄기.',
    relatedLessonSlug: 'm4-02',
  },
  {
    id: 'dca',
    term: 'DCA 그룹',
    en: 'Digitally Controlled Amplifier',
    category: '베링거·디지털',
    shortDef: '실제 오디오 신호를 합치지 않고, 묶여 있는 여러 채널의 볼륨과 뮤트를 페이더 하나로 원격 제어하는 기능입니다.',
    detail:
      'Subgroup과 달리 오디오가 지나가지 않아 EQ·컴프레서를 걸 수 없지만, 페이더를 올리고 내릴 때 Post-Fader 이펙트 비율까지 함께 유지되어 찬양팀 전체/보컬 전체 볼륨 조절에 매우 편리합니다.',
    behringerNote: 'X32 우측 DCA 1~8에 ‘설교’, ‘보컬’, ‘악기’, ‘성가대’, ‘영상/PC’를 묶어 두면 주일 운영이 극도로 편해집니다.',
    relatedLessonSlug: 'm4-02',
  },
  {
    id: 'matrix',
    term: '매트릭스 출력',
    en: 'Matrix',
    category: '베링거·디지털',
    shortDef: '개별 채널이 아니라 이미 완성된 Main LR이나 Mix Bus를 다시 조합해 보조 공간으로 보내는 2차 믹서입니다.',
    detail:
      '본당 메인 스피커 외에 로비, 유아실, 자모실, 중층 딜레이 스피커, 녹음기로 소리를 따로 보낼 때 각 공간별 볼륨·EQ·딜레이를 독립적으로 맞출 수 있습니다.',
    behringerNote: 'X32는 6개의 Matrix(MTX 1~6)를 제공하며, Main LR을 선택하고 Sends on Fader로 Matrix에 보낼 수 있습니다.',
    relatedLessonSlug: 'm4-02',
  },
  {
    id: 'scene-snippet',
    term: '씬 & 스니펫',
    en: 'Scene & Snippet',
    category: '베링거·디지털',
    shortDef: 'Scene은 믹서 전체 상태를 통째로 저장하고, Snippet은 선택한 일부 채널·설정만 부분 저장해 불러오는 기능입니다.',
    detail:
      '1부·2부 예배나 금요기도회 세팅을 Scene으로 저장해 두면 1초 만에 전환할 수 있습니다. 토요일에 외부 팀이 만져도 주일 아침 Scene 한 번으로 원상 복구됩니다.',
    behringerNote: 'X32 Scenes View에서 저장 후 반드시 USB 메모리로 Show Export 백업을 남겨 두세요.',
    relatedLessonSlug: 'm4-03',
  },
  {
    id: 'recall-safe',
    term: '리콜 세이프',
    en: 'Recall Safe',
    category: '베링거·디지털',
    shortDef: '다른 Scene을 불러와도 지정한 채널(예: 설교 마이크나 메인 출력 설정)은 덮어쓰지 않고 보호하는 잠금 기능입니다.',
    detail:
      '예배 도중 찬양팀 Scene을 전환하다가 설교 마이크가 꺼지거나 방송 출력이 끊기는 대형 사고를 막아 주는 필수 안전장치입니다.',
    behringerNote: 'X32 Scenes → Safes 탭에서 Channel Safe, Parameter Safe(HA Gain, Routing 등)를 체크해 보호합니다.',
    relatedLessonSlug: 'm4-03',
  },
  {
    id: 'rta',
    term: 'RTA (실시간 주파수 분석기)',
    en: 'Real-Time Analyzer',
    category: '베링거·디지털',
    shortDef: '지금 들어오는 소리의 주파수별 에너지 분포를 실시간 막대그래프로 눈으로 보여 주는 도구입니다.',
    detail:
      '하울링이 났을 때 어느 주파수가 뾰족하게 솟았는지, 설교 목소리의 어느 저음 대역이 웅웅거리는지 귀와 눈으로 동시에 확인할 수 있습니다.',
    behringerNote: 'X32 EQ 화면에서 RTA 버튼을 활성화하고 Pre/Post, Bar/Spectrograph 모드를 선택해 사용합니다.',
    relatedLessonSlug: 'm1-01',
  },
  {
    id: 'aes50',
    term: 'AES50',
    en: 'Audio Engineering Society 50',
    category: '베링거·디지털',
    shortDef: '베링거 X32/M32와 스테이지박스(S16/DL32) 사이에 최대 48채널 디지털 오디오를 초저지연으로 주고받는 통신 규격입니다.',
    detail:
      '일반 비차폐(UTP) 인터넷 랜선을 쓰면 정전기로 연결이 끊기거나 ‘탁!’ 잡음이 발생할 수 있으므로 반드시 STP 차폐 케이블과 EtherCON 단자를 써야 합니다.',
    behringerNote: 'X32 상단 상태바의 AES50 A/B 표시등이 초록색이면 정상 동기화, 빨간색이면 케이블·클럭 점검이 필요합니다.',
    relatedLessonSlug: 'm1-05',
  },
  {
    id: 'automixer',
    term: '오토믹서',
    en: 'Automixer (Dugan-style)',
    category: '베링거·디지털',
    shortDef: '여러 사람이 동시에 마이크를 켜 둔 상황에서 현재 말하는 사람의 마이크만 자동으로 열어 주고 나머지를 줄여 주는 기능입니다.',
    detail:
      '사회자·대표기도자·설교자나 패널 대담 때 열려 있는 마이크 수만큼 하울링 위험과 콤 필터링이 커지는 문제를 자동으로 완화해 줍니다.',
    behringerNote: 'X32는 Ch 1~8에서 X/Y 두 그룹의 오토믹서를 내장 지원합니다(Channel Home → Automix).',
    relatedLessonSlug: 'm4-05',
  },

  // 6. 예배·현장 (9개)
  {
    id: 'feedback',
    term: '하울링 (피드백)',
    en: 'Acoustic Feedback',
    category: '예배·현장',
    shortDef: '스피커에서 나온 소리가 다시 마이크에 들어가 무한 증폭되면서 ‘삐—’ 또는 ‘웅—’ 하고 울리는 현상입니다.',
    detail:
      '마이크 위치(스피커 앞), 과도한 게인/볼륨, 열려 있는 마이크 개수 증가, 예배당 특정 공명 주파수가 겹칠 때 발생합니다. 즉시 해당 채널 페이더를 3~6dB 내린 뒤 문제 주파수를 좁게 깎아 해결합니다.',
    behringerNote: 'X32 RTA에서 가장 높게 솟은 주파수를 확인하고 PEQ(Q=6~8)나 모니터 GEQ로 -3~-6dB 컷합니다.',
    relatedLessonSlug: 'm5-04',
  },
  {
    id: 'ringing-out',
    term: '링잉아웃',
    en: 'Ringing Out',
    category: '예배·현장',
    shortDef: '예배 전에 마이크 볼륨을 의도적으로 살짝 올려 하울링이 먼저 터지는 주파수를 찾아 미리 깎아 두는 예방 작업입니다.',
    detail:
      '가장 먼저 울리는 상위 2~3개 주파수만 좁게(-3~-5dB) 정리해도 예배 중 쓸 수 있는 안전한 볼륨 여유(Gain Before Feedback)가 크게 늘어납니다. 너무 많은 대역을 깎으면 음색이 망가지므로 절제가 필요합니다.',
    behringerNote: '모니터 버스나 설교 그룹에 X32 Dual GEQ를 걸고 RTA를 보며 안전하게 2~3포인트만 정리하세요.',
    relatedLessonSlug: 'm5-04',
  },
  {
    id: 'three-to-one-rule',
    term: '3:1 법칙',
    en: '3:1 Mic Placement Rule',
    category: '예배·현장',
    shortDef: '두 마이크 사이의 거리는 각 마이크에서 음원(입)까지의 거리의 최소 3배 이상 떨어뜨려야 한다는 원칙입니다.',
    detail:
      '이 간격을 지키면 옆 마이크에 들어가는 소리 크기가 충분히 작아져 위상 상쇄와 콤 필터링(깡통 소리)을 예방할 수 있습니다.',
    behringerNote: '싱어 두 명이 가까이 설 때는 두 사람 간격을 넓히고, 강대상 예비 마이크는 평상시 Mute 해 두세요.',
    relatedLessonSlug: 'm1-04',
  },
  {
    id: 'power-sequence',
    term: '전원 시퀀스',
    en: 'Power On/Off Sequence',
    category: '예배·현장',
    shortDef: '스피커 손상(‘퍽!’ 충격음)을 막기 위해 정해진 순서대로 장비를 켜고 끄는 방송실 제1 안전 수칙입니다.',
    detail:
      '켤 때는 신호가 시작되는 쪽부터 [무선/소스 → 믹서 → 앰프·스피커(마지막)]. 끌 때는 정확히 반대로 [앰프·스피커(가장 먼저) → 믹서 → 소스] 순서를 지킵니다.',
    behringerNote: 'X32를 끄기 전에 반드시 메인 앰프(또는 액티브 스피커) 전원을 먼저 내리고, X32 Setup → Shutdown을 실행하세요.',
    relatedLessonSlug: 'm0-02',
  },
  {
    id: 'soundcheck',
    term: '사운드체크 & 라인체크',
    en: 'Soundcheck & Line Check',
    category: '예배·현장',
    shortDef: '라인체크는 신호가 정상 입력되는지 확인하는 과정, 사운드체크는 게인·EQ·모니터·전체 밸런스를 맞추는 과정입니다.',
    detail:
      '주일 아침 시간이 짧을 때는 드럼→베이스→건반→기타→보컬 순서로 라인과 게인을 빠르게 잡은 뒤, 찬양 한 곡을 합주하며 전체 밸런스를 다듬는 것이 가장 효율적입니다.',
    behringerNote: '전주 예배 Scene을 불러온 뒤 게인과 모니터만 미세 조정하면 사운드체크 시간을 절반 이하로 줄일 수 있습니다.',
    relatedLessonSlug: 'm5-02',
  },
  {
    id: 'virtual-soundcheck',
    term: '버추얼 사운드체크',
    en: 'Virtual Soundcheck',
    category: '예배·현장',
    shortDef: '예배 때 멀티트랙으로 녹음해 둔 각 악기·보컬 원본을 다시 믹서로 재생하며 연주자 없이 믹싱을 연습하는 기법입니다.',
    detail:
      '주일에는 시간이 없어 시도하지 못했던 EQ·컴프레서·리버브·유튜브 믹스 실험을 주중에 마음껏 연습할 수 있는 최고의 성장 도구입니다.',
    behringerNote: 'X32 Routing에서 Input을 Local/AES50 대신 Card 1-32(Play 모드)로 전환하면 즉시 시작할 수 있습니다.',
    relatedLessonSlug: 'm6-02',
  },
  {
    id: 'mute-group',
    term: '뮤트 그룹',
    en: 'Mute Group',
    category: '예배·현장',
    shortDef: '여러 채널을 버튼 하나로 동시에 음소거하거나 해제할 수 있게 묶어 놓은 기능입니다.',
    detail:
      '찬양이 끝나고 설교로 넘어갈 때 ‘찬양팀 전체’ 뮤트 그룹 버튼 하나만 누르면 무대 잡음과 실수 송출을 깔끔하게 막을 수 있습니다. 단, 설교 마이크가 함께 묶이지 않도록 주의하세요.',
    behringerNote: 'X32 우측 하단 6개 물리 Mute Group 버튼(1: 찬양보컬, 2: 밴드, 3: 성가대, 4: 이펙트 등)을 표준화하세요.',
    relatedLessonSlug: 'm5-01',
  },
  {
    id: 'talkback',
    term: '토크백',
    en: 'Talkback',
    category: '예배·현장',
    shortDef: '방송실 엔지니어가 메인 스피커로는 내보내지 않고 무대 모니터로만 찬양팀에게 말을 건네는 소통 마이크입니다.',
    detail:
      '리허설 때 소리 지르지 않고 차분하게 “피아노 한 번만 쳐 주세요”, “모니터 괜찮으신가요?”라고 소통할 수 있어 팀 분위기를 훨씬 평안하게 만듭니다.',
    behringerNote: 'X32 Talkback A/B 버튼을 모니터 버스에만 라우팅하고, 예배 시작 전에는 반드시 꺼져 있는지 확인하세요.',
    relatedLessonSlug: 'm5-02',
  },
  {
    id: 'stage-volume',
    term: '스테이지 볼륨',
    en: 'Stage Volume',
    category: '예배·현장',
    shortDef: '메인 스피커가 아니라 무대 위 드럼, 기타 앰프, 웨지 모니터에서 직접 울려 나오는 생소리 크기입니다.',
    detail:
      '중소형 예배당에서는 스테이지 볼륨이 너무 크면 메인 페이더를 다 내려도 시끄럽고, 보컬이 묻혀 믹싱 자체가 불가능해집니다. 무대 볼륨을 낮추는 것이 좋은 예배 음향의 시작입니다.',
    behringerNote: '드럼 쉴드, 기타 앰프 각도 조절, 인이어(IEM) 도입은 X32에서 어떤 플러그인을 거는 것보다 큰 효과를 냅니다.',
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
