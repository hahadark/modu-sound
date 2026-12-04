import type { GlossaryTerm } from './glossary';

export const GLOSSARY_M3: GlossaryTerm[] = [
  {
    id: 'subtractive-eq',
    term: '감산 EQ',
    en: 'Subtractive Equalization',
    category: '믹싱·이펙트',
    shortDef: '부족한 대역을 무작정 올리기(Boost) 전에 불필요하고 겹치는 주파수를 먼저 깎아(Cut) 소리를 맑게 만드는 접근법입니다.',
    detail:
      'EQ를 과하게 부스트하면 헤드룸이 줄어들고 위상 왜곡과 하울링 위험이 커집니다. 반대로 웅웅거리는 저역이나 먹먹한 중저역(200~450Hz)을 2~4dB만 덜어 내면 나머지 명료도 대역이 자연스럽게 살아나고 예배당 전체 소리가 편안해집니다.',
    behringerNote: 'X32 EQ에서 먼저 Low Cut(HPF)을 켜고, RTA에서 유독 불룩 솟은 먹먹한 대역을 -2~-4dB 컷하는 순서로 접근하세요.',
    relatedLessonSlug: 'm3-01',
  },
  {
    id: 'bell-filter',
    term: '벨 필터 (피킹 EQ)',
    en: 'Bell / Peaking Filter (PEQ)',
    category: '믹싱·이펙트',
    shortDef: '선택한 중심 주파수를 기준으로 종(Bell) 모양 곡선을 그려 주변 대역을 함께 올리거나 깎는 가장 기본적인 EQ 필터입니다.',
    detail:
      '파라메트릭 EQ의 핵심 필터로, 중심 주파수(Freq), 증감폭(Gain), 대역폭(Q) 세 가지를 조합해 좁은 수술칼처럼 쓸 수도 있고 넓은 붓처럼 쓸 수도 있습니다. 보컬의 먹먹함 제거(250Hz 컷)나 자음 존재감 보강(3kHz 소폭 부스트)에 주로 쓰입니다.',
    behringerNote: 'X32 채널 EQ Mode에서 PEQ(일반 벨)와 VEQ(빈티지 스타일의 완만한 벨) 중 선택할 수 있습니다.',
    relatedLessonSlug: 'm3-02',
  },
  {
    id: 'shelving-eq',
    term: '쉘빙 필터',
    en: 'Shelving Filter (Low Shelf / High Shelf)',
    category: '믹싱·이펙트',
    shortDef: '기준 주파수 아래 전체(Low Shelf) 또는 위 전체(High Shelf)를 선반(Shelf)처럼 평평하게 들어 올리거나 내리는 필터입니다.',
    detail:
      'HPF/LPF가 끝까지 계속 잘라내는 경사라면, 쉘빙 필터는 지정한 dB만큼만 계단처럼 일정하게 올리거나 내립니다. 보컬과 어쿠스틱 기타에 상쾌한 공기감(8~12kHz High Shelf)을 더하거나 건반 왼손 저음 전체를 차분히 낮출 때 유용합니다.',
    behringerNote: 'X32 채널 EQ의 1번 밴드(Low)는 기본 LShv, 4번 밴드(High)는 기본 HShv로 세팅되어 있으며 Mode 버튼으로 PEQ와 전환 가능합니다.',
    relatedLessonSlug: 'm3-02',
  },
  {
    id: 'notch-filter',
    term: '노치 필터',
    en: 'Notch / Narrow Cut Filter',
    category: '믹싱·이펙트',
    shortDef: '아주 높은 Q 값(좁은 폭)으로 특정 문제 주파수 하나만 핀셋처럼 깊게 도려내는 필터입니다.',
    detail:
      '강대상 구즈넥 마이크의 특정 공명음이나 예배당 하울링 주파수를 잡을 때 주변 음색 손상을 최소화하면서 문제 대역만 정밀하게 억제합니다. 단, 너무 많은 노치를 남발하면 소리가 부자연스러워지므로 2~3개 이내로 절제해야 합니다.',
    behringerNote: 'X32 채널 EQ에서 Q를 최대(10.0)로 조이거나 Mode를 LCut/PEQ 고Q로 두어 하울링 주파수를 -3~-6dB 핀셋 컷합니다.',
    relatedLessonSlug: 'm3-02',
  },
  {
    id: 'knee',
    term: '니 (컴프레서 곡률)',
    en: 'Knee (Hard Knee / Soft Knee)',
    category: '믹싱·이펙트',
    shortDef: '신호가 Threshold 문턱을 넘을 때 압축이 얼마나 날카롭게(Hard) 혹은 완만하게(Soft) 시작될지 결정하는 모서리 곡률입니다.',
    detail:
      'Hard Knee(0)는 Threshold를 넘는 순간 지정된 Ratio로 칼같이 꺾여 드럼이나 리미터처럼 단단한 제어에 어울립니다. Soft Knee(2~5)는 Threshold 근처에서 서서히 압축 비율이 높아져 설교와 찬양 보컬에 컴프레서가 걸린 티가 나지 않게 감싸 줍니다.',
    behringerNote: 'X32 Dynamics 탭의 Knee 값을 설교·보컬에는 2~4(부드러운 곡선), 드럼·리미터에는 0~1(직각)로 설정해 보세요.',
    relatedLessonSlug: 'm3-03',
  },
  {
    id: 'makeup-gain',
    term: '메이크업 게인',
    en: 'Make-up Gain (Output Gain)',
    category: '믹싱·이펙트',
    shortDef: '컴프레서가 큰 소리를 눌러 줄어든 전체 음량을 압축 후 단계에서 다시 보충해 주는 출력 증폭량입니다.',
    detail:
      '큰 피크를 4~6dB 눌러 놓은 뒤 메이크업 게인을 2~3dB 올리면 최대 피크는 안전하게 유지되면서 작은 속삭임과 말끝이 또렷하게 들립니다. 다만 라이브 예배당에서는 메이크업 게인을 과하게 올린 만큼 하울링 마진(GBF)도 똑같이 줄어드니 주의해야 합니다.',
    behringerNote: 'X32 Dynamics의 M.Gain 노브를 무조건 많이 올리기보다, Bypass 전후 평균 음량이 비슷해지는 선(+1~+3dB)에 맞추는 것이 안전합니다.',
    relatedLessonSlug: 'm3-03',
  },
  {
    id: 'gain-reduction',
    term: '게인 리덕션 (GR)',
    en: 'Gain Reduction',
    category: '믹싱·이펙트',
    shortDef: '컴프레서가 현재 순간에 입력 신호를 몇 dB만큼 눌러 줄이고 있는지 보여 주는 실제 압축량입니다.',
    detail:
      'Threshold와 Ratio 숫자 자체보다 실제 GR 미터가 얼마나 움직이는지가 훨씬 중요합니다. 설교와 보컬은 평상시 0~2dB, 힘주어 말하거나 후렴 고음을 부를 때 GR이 3~6dB 정도 내려왔다가 쉬는 구간에 즉시 0dB로 복귀하는 상태가 가장 자연스럽습니다.',
    behringerNote: 'X32 채널 스트립의 주황색/빨간색 COMP 미터와 화면의 빨간 아래쪽 막대가 실시간 GR 양을 나타냅니다.',
    relatedLessonSlug: 'm3-03',
  },
  {
    id: 'expander',
    term: '익스팬더 (하향 확장기)',
    en: 'Downward Expander',
    category: '믹싱·이펙트',
    shortDef: 'Threshold 아래의 작은 소리를 완전히 끊지 않고 일정 비율(1:2, 1:3 등)로 부드럽게 더 작게 줄여 주는 다이내믹 도구입니다.',
    detail:
      '일반 노이즈 게이트가 문을 쾅 닫듯 소리를 잘라 말머리나 숨소리가 어색해지기 쉬운 반면, 익스팬더는 작은 잡음일수록 서서히 낮춰 주기 때문에 설교 마이크, 찬양 보컬, 어쿠스틱 악기의 무대 블리드 정리에 훨씬 음악적이고 자연스럽습니다.',
    behringerNote: 'X32 Gate 섹션에서 Mode를 GATE 대신 EXP2(완만함) 또는 EXP3(중간)로 선택하면 말끝 잘림 없는 깔끔한 제어가 가능합니다.',
    relatedLessonSlug: 'm3-04',
  },
  {
    id: 'gate-range',
    term: '게이트 레인지 (감쇠 깊이)',
    en: 'Gate Range / Attenuation Depth',
    category: '믹싱·이펙트',
    shortDef: '게이트가 닫혔을 때 소리를 완전 무음(-60dB)까지 내릴지, 적당한 깊이(예: -10~-15dB)까지만 줄일지 정하는 최대 감쇠 폭입니다.',
    detail:
      'Range를 60dB로 두면 게이트가 열리고 닫힐 때 배경 공기 소리까지 뚝 끊겼다 확 살아나는 이질감(Chattering/Pumping)이 생깁니다. Range를 8~15dB로 제한하면 안 칠 때 블리드는 충분히 줄이면서도 자연스러운 현장감이 유지됩니다.',
    behringerNote: 'X32 Gate 화면의 Range 노브 기본값(60dB)을 그대로 쓰지 말고, 드럼 탐은 15~25dB, 목소리 계열은 6~12dB로 줄여 보세요.',
    relatedLessonSlug: 'm3-04',
  },
  {
    id: 'hold-time',
    term: '홀드 타임 (유지 시간)',
    en: 'Hold Time',
    category: '믹싱·이펙트',
    shortDef: '신호가 Threshold 아래로 떨어진 뒤에도 게이트가 곧바로 닫히지 않고 열린 상태를 잠깐 기다려 주는 시간(ms)입니다.',
    detail:
      '드럼 탐의 울림이나 단어 사이의 짧은 호흡에서 게이트가 ‘드르륵’ 하고 떨리며 열렸다 닫혔다 반복하는 채터링(Chattering) 현상을 막아 줍니다. Release와 함께 조절해 자연스러운 여운을 만듭니다.',
    behringerNote: 'X32 Gate 탭에서 Hold를 40~120ms 내외로 설정하면 빠른 연타나 말끝에서도 게이트가 떨리지 않고 안정됩니다.',
    relatedLessonSlug: 'm3-04',
  },
  {
    id: 'pre-delay',
    term: '프리딜레이',
    en: 'Pre-Delay',
    category: '믹싱·이펙트',
    shortDef: '원본 직접음이 들린 뒤 첫 리버브 잔향이 시작되기까지 의도적으로 비워 두는 짧은 시간 간격(ms)입니다.',
    detail:
      'Pre-Delay가 0ms이면 보컬 자음이 터지는 동시에 리버브가 덮쳐 목소리가 동굴 속으로 뒤로 밀려납니다. 20~45ms의 Pre-Delay를 주면 직접음 자음이 먼저 귀에 또렷이 꽂힌 뒤 따뜻한 잔향이 뒤따라와 가사 명료도와 공간감을 동시에 잡을 수 있습니다.',
    behringerNote: 'X32 FX Rack의 Hall/Plate 리버브에서 PreDelay를 찬양 발라드는 25~40ms, 빠른 곡은 15~25ms로 설정해 보세요.',
    relatedLessonSlug: 'm3-05',
  },
  {
    id: 'decay-time',
    term: '디케이 타임',
    en: 'Reverb Decay Time',
    category: '믹싱·이펙트',
    shortDef: '디지털 리버브 이펙터가 만들어 내는 잔향 꼬리가 사그라들기까지 걸리는 길이(초)입니다.',
    detail:
      '곡의 템포와 예배당 자체의 물리 잔향(RT60)에 맞춰 조절해야 합니다. 느린 발라드 찬양에는 1.8~2.8초가 어울리지만, 빠른 찬양이나 이미 울림이 큰 본당에서 Decay가 너무 길면 다음 코드와 가사가 겹쳐 믹스가 탁해집니다.',
    behringerNote: 'X32 FX1(Hall/Plate)의 Decay 노브를 조절하거나, 설교 시간에는 Mute Group으로 FX Return을 반드시 뮤트하세요.',
    relatedLessonSlug: 'm3-05',
  },
  {
    id: 'abbey-road-eq',
    term: '애비 로드 리버브 EQ 기법',
    en: 'Abbey Road Reverb EQ Trick',
    category: '믹싱·이펙트',
    shortDef: '리버브 잔향의 저역(웅웅거림)과 초고역(치찰음 번짐)을 과감히 잘라 내고 중역대 잔향만 따뜻하게 남기는 클래식 믹싱 기법입니다.',
    detail:
      '영국 애비 로드 스튜디오에서 유래한 실전 노하우로, 리버브 채널에 HPF(250~500Hz)와 LPF(5~8kHz)를 걸어 줍니다. 이렇게 하면 리버브 양을 넉넉히 올려도 저음이 탕탕 뭉치지 않고 보컬의 ‘스, 츠’ 치찰음이 철판처럼 번지지 않습니다.',
    behringerNote: 'X32의 FX1L/FX1R Return 채널을 선택해 EQ 탭에서 250~400Hz 이하와 6~8kHz 이상을 깎아 주면 고급스러운 잔향이 완성됩니다.',
    relatedLessonSlug: 'm3-05',
  },
  {
    id: 'stereo-image',
    term: '스테레오 이미지 & LCR 전략',
    en: 'Stereo Image & Church LCR Balance',
    category: '믹싱·이펙트',
    shortDef: '좌우 스피커 사이에 악기들의 넓이(Pan)와 앞뒤 깊이(Depth)를 배치하되, 예배당 전 좌석 청취를 고려해 절제하는 공간 설계입니다.',
    detail:
      '스튜디오 음반과 달리 교회 예배당에서는 왼쪽 벽 자리에 앉은 성도가 오른쪽 끝(100% R)으로 보낸 기타 소리를 거의 듣지 못합니다. 설교·리드보컬·킥·베이스는 정중앙(C)에 단단히 두고, 건반·오버헤드·코러스만 좌우 20~50% 범위로 벌리는 절제된 스테레오가 교회 현장의 정석입니다.',
    behringerNote: 'X32 스테레오 건반 채널을 Link 한 뒤에도 Pan을 좌우 100% 끝까지 벌리는 대신 35~50% 내외로 모으면 모든 좌석에서 고르게 들립니다.',
    relatedLessonSlug: 'm3-06',
  },
];
