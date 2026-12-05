import type { GlossaryTerm } from './glossary';

export const GLOSSARY_M3: GlossaryTerm[] = [
  {
    id: 'subtractive-eq',
    term: '감산 EQ',
    en: 'Subtractive Equalization',
    category: '믹싱·이펙트',
    shortDef: '모자란 대역을 올리기 전에 남거나 겹치는 대역을 먼저 줄여 소리를 정리하는 EQ 방식이다.',
    detail:
      '부스트는 올린 만큼 헤드룸을 쓰고, 마이크 채널에서는 그 대역의 루프 게인을 높여 하울링 여유를 줄인다. 웅웅거리는 저역이나 먹먹한 200~400Hz 부근을 2~4dB 줄이면 아무것도 올리지 않아도 중고역이 또렷해진다. 일반적인 EQ에서 같은 조건의 컷과 부스트는 위상을 대칭으로 바꾸므로 위상은 컷을 먼저 하는 이유가 되지 않으며, 정리한 뒤 넓은 Q로 조금 올리는 것은 정상적인 작업이다.',
    behringerNote: 'X32에서는 먼저 Low Cut을 켜고, 귀와 RTA로 찾은 과한 대역을 2~4dB 줄인 뒤 EQ 버튼으로 켜고 끄며 비교한다.',
    relatedLessonSlug: 'm3-01',
  },
  {
    id: 'bell-filter',
    term: '벨 필터 (피킹 EQ)',
    en: 'Bell / Peaking Filter (PEQ)',
    category: '믹싱·이펙트',
    shortDef: '중심 주파수를 기준으로 종 모양 곡선을 그리며 그 주변 대역을 올리거나 내리는 EQ 필터다.',
    detail:
      '파라메트릭 EQ의 기본 필터로, 중심 주파수, 증감량, Q를 정해 좁은 대역이나 넓은 대역을 조절한다. 목소리의 먹먹함을 줄이는 250Hz 부근의 컷이나 자음을 또렷하게 하는 3kHz 부근의 작은 부스트에 주로 쓴다.',
    behringerNote: 'X32 채널 EQ의 밴드 형태로는 일반 벨인 PEQ와 빈티지 방식의 벨인 VEQ를 고를 수 있다.',
    relatedLessonSlug: 'm3-02',
  },
  {
    id: 'shelving-eq',
    term: '쉘빙 필터',
    en: 'Shelving Filter (Low Shelf / High Shelf)',
    category: '믹싱·이펙트',
    shortDef: '기준 주파수 아래 전체(로우 쉘프)나 위 전체(하이 쉘프)를 선반 모양으로 일정하게 올리거나 내리는 필터다.',
    detail:
      'HPF와 LPF는 기준 주파수 너머를 경사를 따라 계속 줄이지만, 쉘빙 필터는 정한 양만큼만 올리거나 내린 뒤 평평하게 유지된다. 보컬이나 어쿠스틱 기타에 8~12kHz 하이 쉘프로 공기감을 더하거나, 건반 왼손의 저역 전체를 조금 낮출 때 쓴다.',
    behringerNote: 'X32 채널 EQ의 가장 낮은 밴드와 가장 높은 밴드는 형태를 쉘빙(LShv, HShv)으로 바꿀 수 있다.',
    relatedLessonSlug: 'm3-02',
  },
  {
    id: 'notch-filter',
    term: '노치 필터',
    en: 'Notch / Narrow Cut Filter',
    category: '믹싱·이펙트',
    shortDef: '아주 높은 Q로 특정 주파수 하나만 좁고 깊게 깎는 필터다.',
    detail:
      '강대상 마이크의 공명이나 하울링 주파수처럼 폭이 좁은 문제를 잡을 때 쓰며, 주변 음색은 거의 건드리지 않는다. 그래도 여러 곳을 깎을수록 소리가 부자연스러워지므로 두세 곳 안으로 제한한다.',
    behringerNote: 'X32 채널 EQ에는 노치 전용 형태가 따로 없으므로 PEQ 밴드의 Q를 최대(10) 가까이 올려 하울링 주파수를 3~6dB 깎는다.',
    relatedLessonSlug: 'm3-02',
  },
  {
    id: 'knee',
    term: '니 (컴프레서 곡률)',
    en: 'Knee (Hard Knee / Soft Knee)',
    category: '믹싱·이펙트',
    shortDef: '신호가 스레숄드를 넘을 때 압축이 곧바로 시작되는지(하드 니) 서서히 시작되는지(소프트 니)를 정하는 설정이다.',
    detail:
      '하드 니는 스레숄드를 넘는 순간 정한 비율이 바로 적용되어 드럼이나 리미터처럼 단단하게 제어할 때 맞다. 소프트 니는 스레숄드 부근에서 비율이 점점 커지므로 설교와 보컬에서 압축이 귀에 드러나지 않게 한다.',
    behringerNote: 'X32 Dynamics의 Knee는 0~5 범위이며, 설교와 보컬은 2~4, 드럼과 리미터 용도는 0~1에서 출발한다.',
    relatedLessonSlug: 'm3-03',
  },
  {
    id: 'makeup-gain',
    term: '메이크업 게인',
    en: 'Make-up Gain (Output Gain)',
    category: '믹싱·이펙트',
    shortDef: '컴프레서로 줄어든 레벨을 압축 뒤 단계에서 다시 보충하는 출력 증폭량이다.',
    detail:
      '큰 피크를 4~6dB 누른 뒤 메이크업 게인을 2~3dB 올리면 피크는 원래보다 낮게 유지되면서 작은 말소리와 말끝이 커진다. 라이브 예배당에서는 메이크업 게인으로 올린 만큼 루프 게인도 높아져 하울링 여유가 줄어든다.',
    behringerNote: 'X32 Dynamics의 메이크업 게인은 많이 올리지 않고, 압축을 켜고 껐을 때 평균 음량이 비슷해지는 정도(+1~+3dB)에서 출발한다.',
    relatedLessonSlug: 'm3-03',
  },
  {
    id: 'gain-reduction',
    term: '게인 리덕션 (GR)',
    en: 'Gain Reduction',
    category: '믹싱·이펙트',
    shortDef: '컴프레서가 지금 신호를 몇 dB 줄이고 있는지 나타내는 값이다.',
    detail:
      'Threshold와 Ratio의 숫자보다 실제로 줄어드는 양이 소리를 결정하므로 GR 미터를 보며 조정한다. 설교와 보컬은 평소 0~2dB, 힘주어 말하거나 고음을 부를 때 3~6dB 정도 줄었다가 쉬는 구간에서 0으로 돌아오는 상태가 출발점이다.',
    behringerNote: 'X32에서는 Dynamics 섹션과 화면의 게인 리덕션 미터로 줄어드는 양을 확인한다.',
    relatedLessonSlug: 'm3-03',
  },
  {
    id: 'expander',
    term: '익스팬더 (하향 확장기)',
    en: 'Downward Expander',
    category: '믹싱·이펙트',
    shortDef: '스레숄드 아래의 작은 소리를 끊지 않고 정한 비율로 더 작게 줄이는 다이내믹 처리 장치다.',
    detail:
      '게이트는 스레숄드 아래에서 소리를 크게 잘라 내므로 말머리와 숨소리가 어색해지기 쉽지만, 익스팬더는 작은 소리일수록 조금씩 더 줄이므로 변화가 완만하다. 그래서 설교 마이크, 찬양 보컬, 어쿠스틱 악기에 새어 드는 무대 소리를 정리할 때 게이트보다 자연스럽다.',
    behringerNote: 'X32 Gate 섹션의 Mode를 GATE 대신 EXP2나 EXP3로 고르면 말끝을 자르지 않고 줄일 수 있으며, 숫자가 클수록 줄이는 비율이 크다.',
    relatedLessonSlug: 'm3-04',
  },
  {
    id: 'gate-range',
    term: '게이트 레인지 (감쇠 깊이)',
    en: 'Gate Range / Attenuation Depth',
    category: '믹싱·이펙트',
    shortDef: '게이트가 닫혔을 때 신호를 최대 몇 dB까지 줄일지 정하는 값이다.',
    detail:
      'Range를 60dB 정도로 크게 두면 게이트가 닫힐 때 배경 소리까지 사라졌다가 열릴 때 다시 나타나므로 그 변화가 귀에 띈다. Range를 8~15dB 정도로 제한하면 연주하지 않을 때 새어 드는 소리는 충분히 줄면서 현장감은 남는다.',
    behringerNote: 'X32 Gate의 Range는 드럼 탐은 15~25dB, 목소리 채널은 6~12dB 정도에서 출발해 귀로 조정한다.',
    relatedLessonSlug: 'm3-04',
  },
  {
    id: 'hold-time',
    term: '홀드 타임 (유지 시간)',
    en: 'Hold Time',
    category: '믹싱·이펙트',
    shortDef: '신호가 스레숄드 아래로 내려간 뒤에도 게이트가 곧바로 닫히지 않고 열린 상태를 유지하는 시간(ms)이다.',
    detail:
      '드럼 탐의 울림이나 단어 사이의 짧은 쉼에서 게이트가 빠르게 열리고 닫히기를 되풀이하는 채터링을 막는다. 릴리즈와 함께 조절해 소리가 끝나는 모양을 자연스럽게 만든다.',
    behringerNote: 'X32 Gate의 Hold를 40~120ms 정도에서 출발하면 빠른 연타나 말끝에서 게이트가 떨리는 것을 줄일 수 있다.',
    relatedLessonSlug: 'm3-04',
  },
  {
    id: 'pre-delay',
    term: '프리딜레이',
    en: 'Pre-Delay',
    category: '믹싱·이펙트',
    shortDef: '직접음이 들린 뒤 리버브의 잔향이 시작되기까지 두는 시간 간격(ms)이다.',
    detail:
      '프리딜레이가 0ms에 가까우면 자음과 잔향이 동시에 시작되어 가사가 잔향에 덮이고 목소리가 뒤로 물러난 것처럼 들린다. 20~40ms 정도를 주면 자음이 먼저 들리고 잔향이 뒤따르므로 가사의 명료도와 공간감을 함께 얻을 수 있다.',
    behringerNote: 'X32 리버브 이펙트의 PreDelay는 느린 곡에서 25~40ms, 빠른 곡에서 15~25ms 정도로 출발한다.',
    relatedLessonSlug: 'm3-05',
  },
  {
    id: 'decay-time',
    term: '디케이 타임',
    en: 'Reverb Decay Time',
    category: '믹싱·이펙트',
    shortDef: '리버브 이펙트가 만드는 잔향이 사라지기까지 걸리는 시간(초)이다.',
    detail:
      '곡의 빠르기와 예배당 자체의 잔향 시간(RT60)을 함께 고려해 정한다. 느린 찬양에서는 대략 1.8~2.8초에서 출발하지만, 빠른 곡이나 잔향이 긴 본당에서 디케이를 길게 두면 다음 코드와 가사가 잔향과 겹쳐 믹스가 탁해진다.',
    behringerNote: 'X32 리버브 이펙트의 Decay로 조절한다. 설교 시간에는 FX 리턴을 뮤트 그룹 등으로 꺼 두어 설교 음성에 잔향이 섞이지 않게 한다.',
    relatedLessonSlug: 'm3-05',
  },
  {
    id: 'abbey-road-eq',
    term: '애비 로드 리버브 EQ 기법',
    en: 'Abbey Road Reverb EQ Trick',
    category: '믹싱·이펙트',
    shortDef: '리버브의 저역과 고역을 잘라 중역 잔향만 남기는 믹싱 방법이다.',
    detail:
      '영국 애비 로드 스튜디오에서 쓰던 방법으로 알려져 있으며, 흔히 소개되는 값은 리버브에 대략 600Hz HPF와 10kHz LPF를 거는 것이다. 저역 잔향이 줄어 리버브를 넉넉히 써도 믹스가 탁해지지 않고, 고역 잔향이 줄어 치찰음이 번지지 않는다. 예배당에서는 HPF는 200~400Hz, LPF는 6~10kHz 부근에서 시작해 귀로 정한다.',
    behringerNote: 'X32에서는 FX 리턴 채널의 EQ나 리버브 이펙트 자체의 저역·고역 차단 설정으로 같은 효과를 낸다.',
    relatedLessonSlug: 'm3-05',
  },
  {
    id: 'stereo-image',
    term: '스테레오 이미지 & LCR 전략',
    en: 'Stereo Image & Church LCR Balance',
    category: '믹싱·이펙트',
    shortDef: '좌우 스피커 사이에서 각 소리의 위치와 넓이를 정하되, 예배당의 모든 좌석에서 들을 수 있도록 폭을 제한하는 배치 방식이다.',
    detail:
      '음반과 달리 예배당에서는 왼쪽 벽 쪽에 앉은 회중이 오른쪽 끝으로 보낸 기타를 작게 듣거나 거의 듣지 못한다. 그래서 설교, 리드 보컬, 킥, 베이스는 가운데에 두고 건반, 오버헤드, 코러스만 좌우 20~50% 범위로 벌리는 것이 출발점이다.',
    behringerNote: 'X32에서 스테레오 건반 채널을 링크한 뒤에도 Pan을 좌우 끝까지 벌리지 않고 35~50% 정도로 모으면 좌석에 따른 차이가 줄어든다.',
    relatedLessonSlug: 'm3-06',
  },
];
