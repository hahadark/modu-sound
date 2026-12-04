import type { GlossaryTerm } from './glossary';

export const GLOSSARY_M3: GlossaryTerm[] = [
  {
    id: 'subtractive-eq',
    term: '감산 EQ',
    en: 'Subtractive Equalization',
    category: '믹싱·이펙트',
    shortDef: '부족한 대역을 올리기(Boost) 전에 불필요하거나 겹치는 주파수를 먼저 깎아(Cut) 소리를 정리하는 접근법이다.',
    detail:
      'EQ를 과하게 부스트하면 헤드룸이 줄고 위상 왜곡과 하울링 위험이 커진다. 웅웅거리는 저역이나 먹먹한 중저역(200~450Hz)을 2~4dB 줄이면 나머지 명료도 대역이 살아나고 예배당 전체 소리가 편안해진다.',
    behringerNote: 'X32 EQ에서 먼저 Low Cut(HPF)을 켜고, RTA에서 두드러지게 솟은 먹먹한 대역을 -2~-4dB 컷하는 순서로 진행한다.',
    relatedLessonSlug: 'm3-01',
  },
  {
    id: 'bell-filter',
    term: '벨 필터 (피킹 EQ)',
    en: 'Bell / Peaking Filter (PEQ)',
    category: '믹싱·이펙트',
    shortDef: '선택한 중심 주파수를 기준으로 종(Bell) 모양 곡선을 그려 주변 대역을 함께 올리거나 깎는 기본 EQ 필터이다.',
    detail:
      '파라메트릭 EQ의 기본 필터이다. 중심 주파수(Freq), 증감폭(Gain), 대역폭(Q)을 조합해 좁은 대역이나 넓은 대역을 조정한다. 보컬의 먹먹함 제거(250Hz 컷)나 자음 존재감 보강(3kHz 소폭 부스트)에 주로 쓴다.',
    behringerNote: 'X32 채널 EQ Mode에서 PEQ(일반 벨)와 VEQ(빈티지 스타일의 완만한 벨) 중 하나를 선택할 수 있다.',
    relatedLessonSlug: 'm3-02',
  },
  {
    id: 'shelving-eq',
    term: '쉘빙 필터',
    en: 'Shelving Filter (Low Shelf / High Shelf)',
    category: '믹싱·이펙트',
    shortDef: '기준 주파수 아래 전체(Low Shelf) 또는 위 전체(High Shelf)를 선반(Shelf) 모양으로 평평하게 올리거나 내리는 필터이다.',
    detail:
      'HPF/LPF는 기준 주파수 너머를 계속 잘라 내는 경사이고, 쉘빙 필터는 지정한 dB만큼만 일정하게 올리거나 내린다. 보컬과 어쿠스틱 기타에 공기감(8~12kHz High Shelf)을 더하거나 건반 왼손 저음 전체를 낮출 때 쓴다.',
    behringerNote: 'X32 채널 EQ의 1번 밴드(Low)는 기본 LShv, 4번 밴드(High)는 기본 HShv로 설정되어 있다. Mode 버튼으로 PEQ와 전환할 수 있다.',
    relatedLessonSlug: 'm3-02',
  },
  {
    id: 'notch-filter',
    term: '노치 필터',
    en: 'Notch / Narrow Cut Filter',
    category: '믹싱·이펙트',
    shortDef: '매우 높은 Q 값(좁은 폭)으로 특정 문제 주파수 하나만 깊게 깎는 필터이다.',
    detail:
      '강대상 구즈넥 마이크의 특정 공명음이나 예배당 하울링 주파수를 잡을 때 쓴다. 주변 음색 손상을 최소화하면서 문제 대역만 억제한다. 노치를 많이 쓰면 소리가 부자연스러워지므로 2~3개 이내로 제한해야 한다.',
    behringerNote: 'X32 채널 EQ에서 Q를 최대(10.0)로 높이거나 Mode를 LCut/PEQ 고Q로 두고, 하울링 주파수를 -3~-6dB 컷한다.',
    relatedLessonSlug: 'm3-02',
  },
  {
    id: 'knee',
    term: '니 (컴프레서 곡률)',
    en: 'Knee (Hard Knee / Soft Knee)',
    category: '믹싱·이펙트',
    shortDef: '신호가 Threshold를 넘을 때 압축이 급하게(Hard) 시작되는지 완만하게(Soft) 시작되는지를 결정하는 곡률이다.',
    detail:
      'Hard Knee(0)는 Threshold를 넘는 순간 지정된 Ratio가 바로 적용되며, 드럼이나 리미터처럼 단단한 제어에 맞다. Soft Knee(2~5)는 Threshold 근처에서 압축 비율이 서서히 높아지며, 설교와 찬양 보컬에서 압축이 드러나지 않게 한다.',
    behringerNote: 'X32 Dynamics 탭의 Knee 값은 설교·보컬에 2~4(부드러운 곡선), 드럼·리미터에 0~1(직각)로 설정한다.',
    relatedLessonSlug: 'm3-03',
  },
  {
    id: 'makeup-gain',
    term: '메이크업 게인',
    en: 'Make-up Gain (Output Gain)',
    category: '믹싱·이펙트',
    shortDef: '컴프레서가 큰 소리를 눌러 줄어든 전체 음량을 압축 후 단계에서 다시 보충하는 출력 증폭량이다.',
    detail:
      '큰 피크를 4~6dB 누른 뒤 메이크업 게인을 2~3dB 올리면 최대 피크는 유지되고 작은 속삭임과 말끝이 또렷하게 들린다. 라이브 예배당에서는 메이크업 게인을 올린 만큼 하울링 마진(GBF)도 줄어들므로 주의해야 한다.',
    behringerNote: 'X32 Dynamics의 M.Gain 노브는 많이 올리지 않는다. Bypass 전후 평균 음량이 비슷해지는 선(+1~+3dB)에 맞추는 것이 안전하다.',
    relatedLessonSlug: 'm3-03',
  },
  {
    id: 'gain-reduction',
    term: '게인 리덕션 (GR)',
    en: 'Gain Reduction',
    category: '믹싱·이펙트',
    shortDef: '컴프레서가 현재 입력 신호를 몇 dB 줄이고 있는지 나타내는 실제 압축량이다.',
    detail:
      'Threshold와 Ratio 수치보다 실제 GR 미터의 움직임이 더 중요하다. 설교와 보컬은 평상시 0~2dB가 적절하다. 힘주어 말하거나 후렴 고음을 부를 때 GR이 3~6dB 내려왔다가 쉬는 구간에 즉시 0dB로 복귀하는 상태가 가장 자연스럽다.',
    behringerNote: 'X32 채널 스트립의 주황색/빨간색 COMP 미터와 화면의 빨간 아래쪽 막대가 실시간 GR 양을 나타낸다.',
    relatedLessonSlug: 'm3-03',
  },
  {
    id: 'expander',
    term: '익스팬더 (하향 확장기)',
    en: 'Downward Expander',
    category: '믹싱·이펙트',
    shortDef: 'Threshold 아래의 작은 소리를 완전히 끊지 않고 일정 비율(1:2, 1:3 등)로 더 작게 줄이는 다이내믹 도구이다.',
    detail:
      '일반 노이즈 게이트는 소리를 잘라 내므로 말머리나 숨소리가 어색해지기 쉽다. 익스팬더는 작은 잡음일수록 서서히 낮추므로 설교 마이크, 찬양 보컬, 어쿠스틱 악기의 무대 블리드 정리에 더 자연스럽다.',
    behringerNote: 'X32 Gate 섹션에서 Mode를 GATE 대신 EXP2(완만함) 또는 EXP3(중간)로 선택하면 말끝이 잘리지 않게 제어할 수 있다.',
    relatedLessonSlug: 'm3-04',
  },
  {
    id: 'gate-range',
    term: '게이트 레인지 (감쇠 깊이)',
    en: 'Gate Range / Attenuation Depth',
    category: '믹싱·이펙트',
    shortDef: '게이트가 닫혔을 때 소리를 완전 무음(-60dB)까지 내릴지, 일정 깊이(예: -10~-15dB)까지만 줄일지 정하는 최대 감쇠 폭이다.',
    detail:
      'Range를 60dB로 두면 게이트가 열리고 닫힐 때 배경 공기 소리까지 끊겼다 살아나는 이질감(Chattering/Pumping)이 생긴다. Range를 8~15dB로 제한하면 연주하지 않을 때 블리드는 충분히 줄고 현장감은 유지된다.',
    behringerNote: 'X32 Gate 화면의 Range 노브 기본값(60dB)을 그대로 쓰지 않는다. 드럼 탐은 15~25dB, 목소리 계열은 6~12dB로 줄인다.',
    relatedLessonSlug: 'm3-04',
  },
  {
    id: 'hold-time',
    term: '홀드 타임 (유지 시간)',
    en: 'Hold Time',
    category: '믹싱·이펙트',
    shortDef: '신호가 Threshold 아래로 떨어진 뒤에도 게이트가 곧바로 닫히지 않고 열린 상태를 잠시 유지하는 시간(ms)이다.',
    detail:
      '드럼 탐의 울림이나 단어 사이의 짧은 호흡에서 게이트가 떨리며 열림과 닫힘을 반복하는 채터링(Chattering) 현상을 막는다. Release와 함께 조절해 여운을 자연스럽게 만든다.',
    behringerNote: 'X32 Gate 탭에서 Hold를 40~120ms 내외로 설정하면 빠른 연타나 말끝에서도 게이트가 떨리지 않는다.',
    relatedLessonSlug: 'm3-04',
  },
  {
    id: 'pre-delay',
    term: '프리딜레이',
    en: 'Pre-Delay',
    category: '믹싱·이펙트',
    shortDef: '원본 직접음이 들린 뒤 첫 리버브 잔향이 시작되기까지 두는 짧은 시간 간격(ms)이다.',
    detail:
      'Pre-Delay가 0ms이면 보컬 자음과 동시에 리버브가 시작되어 목소리가 뒤로 밀려 들린다. 20~45ms의 Pre-Delay를 주면 직접음 자음이 먼저 또렷하게 들리고 잔향이 뒤따른다. 이렇게 하면 가사 명료도와 공간감을 함께 확보할 수 있다.',
    behringerNote: 'X32 FX Rack의 Hall/Plate 리버브에서 PreDelay를 찬양 발라드는 25~40ms, 빠른 곡은 15~25ms로 설정한다.',
    relatedLessonSlug: 'm3-05',
  },
  {
    id: 'decay-time',
    term: '디케이 타임',
    en: 'Reverb Decay Time',
    category: '믹싱·이펙트',
    shortDef: '디지털 리버브 이펙터가 만드는 잔향 꼬리가 사라지기까지 걸리는 길이(초)이다.',
    detail:
      '곡의 템포와 예배당 자체의 물리 잔향(RT60)에 맞춰 조절해야 한다. 느린 발라드 찬양에는 1.8~2.8초가 맞다. 빠른 찬양이나 울림이 큰 본당에서 Decay가 너무 길면 다음 코드와 가사가 겹쳐 믹스가 탁해진다.',
    behringerNote: 'X32 FX1(Hall/Plate)의 Decay 노브로 조절한다. 설교 시간에는 Mute Group으로 FX Return을 반드시 뮤트한다.',
    relatedLessonSlug: 'm3-05',
  },
  {
    id: 'abbey-road-eq',
    term: '애비 로드 리버브 EQ 기법',
    en: 'Abbey Road Reverb EQ Trick',
    category: '믹싱·이펙트',
    shortDef: '리버브 잔향의 저역(웅웅거림)과 초고역(치찰음 번짐)을 잘라 내고 중역대 잔향만 남기는 믹싱 기법이다.',
    detail:
      '영국 애비 로드 스튜디오에서 유래한 기법으로, 리버브 채널에 HPF(250~500Hz)와 LPF(5~8kHz)를 건다. 리버브 양을 넉넉히 올려도 저음이 뭉치지 않고 보컬의 ‘스, 츠’ 치찰음이 번지지 않는다.',
    behringerNote: 'X32의 FX1L/FX1R Return 채널을 선택하고 EQ 탭에서 250~400Hz 이하와 6~8kHz 이상을 깎는다.',
    relatedLessonSlug: 'm3-05',
  },
  {
    id: 'stereo-image',
    term: '스테레오 이미지 & LCR 전략',
    en: 'Stereo Image & Church LCR Balance',
    category: '믹싱·이펙트',
    shortDef: '좌우 스피커 사이에 악기의 좌우 위치(Pan)와 앞뒤 깊이(Depth)를 배치하되, 예배당 전 좌석의 청취를 고려해 폭을 제한하는 공간 설계이다.',
    detail:
      '스튜디오 음반과 달리 교회 예배당에서는 왼쪽 벽 쪽에 앉은 성도가 오른쪽 끝(100% R)으로 보낸 기타 소리를 거의 듣지 못한다. 교회 현장에서는 설교·리드보컬·킥·베이스를 정중앙(C)에 두고, 건반·오버헤드·코러스만 좌우 20~50% 범위로 벌리는 것이 기본이다.',
    behringerNote: 'X32 스테레오 건반 채널을 Link 한 뒤에도 Pan을 좌우 100%까지 벌리지 않고 35~50% 내외로 모으면 모든 좌석에서 고르게 들린다.',
    relatedLessonSlug: 'm3-06',
  },
];
