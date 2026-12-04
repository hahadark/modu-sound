import type { GlossaryTerm } from './glossary';

// Module 2(신호 흐름과 현장 장비) 추가 용어. glossary.ts 와 id 가 겹치지 않습니다.
export const GLOSSARY_M2: GlossaryTerm[] = [
  {
    id: 'cardioid',
    term: '단일지향성 (카디오이드)',
    en: 'Cardioid',
    category: '마이크·장비',
    shortDef: '정면 소리를 가장 잘 받고 정후방(180°)을 가장 강하게 거부하는 심장 모양의 지향성입니다.',
    detail:
      '교회 핸드 보컬 마이크와 강대상 마이크에 가장 흔합니다. 웨지 모니터는 마이크 뒤쪽에 두는 것이 기본이며, 헤드(그릴)를 손으로 감싸 쥐면 지향성이 무너져 하울링이 쉽게 납니다.',
    behringerNote: '카디오이드 마이크의 모니터가 울리면 X32 GEQ를 깎기 전에 웨지가 마이크 뒤쪽에 있는지 먼저 확인하세요.',
    relatedLessonSlug: 'm2-01',
  },
  {
    id: 'supercardioid',
    term: '초지향성 (슈퍼카디오이드)',
    en: 'Supercardioid',
    category: '마이크·장비',
    shortDef: '카디오이드보다 옆 소리를 더 막지만 정후방에 작은 감도가 남는 지향성입니다.',
    detail:
      '가장 둔감한 방향이 약 126°와 234°입니다. 웨지를 정후방에 두는 습관 그대로 쓰면 후면 감도 때문에 하울링이 날 수 있습니다.',
    behringerNote: '마이크를 바꿨다면 X32 모니터 볼륨을 다시 올리기 전에 웨지 각도부터 새로 맞추세요.',
    relatedLessonSlug: 'm2-01',
  },
  {
    id: 'null-point',
    term: '사각지대 (널 포인트)',
    en: 'Null Point / Rejection Angle',
    category: '마이크·장비',
    shortDef: '마이크가 소리를 가장 적게 받아들이는 방향입니다.',
    detail:
      '모니터 스피커나 시끄러운 악기를 이 방향에 두면 같은 마이크로도 하울링 전까지의 음량 여유가 커집니다. 실제 마이크는 주파수마다 지향성이 달라 완전히 0이 되지는 않습니다.',
    behringerNote: '링잉아웃 전에 웨지를 널 포인트에 맞추면 X32 GEQ에서 깎아야 하는 대역이 줄어듭니다.',
    relatedLessonSlug: 'm2-01',
  },
  {
    id: 'gooseneck-mic',
    term: '구즈넥 마이크',
    en: 'Gooseneck Microphone',
    category: '마이크·장비',
    shortDef: '구부릴 수 있는 긴 목 끝에 작은 콘덴서 캡슐이 달린 강대상용 마이크입니다.',
    detail:
      '대개 48V 팬텀파워가 필요합니다. 입에서 한 뼘 안팎의 거리에 두고 입 아래쪽에서 입을 향하게 하면 파열음과 거리 변화가 줄어듭니다.',
    behringerNote: 'X32에서 48V를 켜고 Low Cut 100Hz 부근부터 시작해 강대상 울림을 정리하세요.',
    relatedLessonSlug: 'm2-01',
  },
  {
    id: 'uhf-wireless',
    term: 'UHF 무선 마이크',
    en: 'UHF Wireless System',
    category: '마이크·장비',
    shortDef: '극초단파 전파로 송신기(마이크)의 소리를 수신기에 보내는 무선 마이크 시스템입니다.',
    detail:
      '송신기마다 다른 주파수를 쓰고, 수신 안테나가 송신기를 가리지 않고 보이도록 설치해야 끊김과 혼선이 줄어듭니다. 국내에서 허용된 주파수의 인증 제품을 사용합니다.',
    behringerNote: '수신기 출력(Mic/Line)에 맞춰 X32 HA Gain을 설정하고 채널 이름에 수신기 번호를 함께 적어 두세요.',
    relatedLessonSlug: 'm2-01',
  },
  {
    id: 'mic-level',
    term: '마이크 레벨',
    en: 'Mic Level',
    category: '신호·레벨',
    shortDef: '마이크가 내보내는 아주 작은 전기 신호 크기(대략 -60~-40dBu)입니다.',
    detail:
      '그대로는 너무 작아 프리앰프로 수십 dB 키워야 합니다. 작은 신호일수록 잡음에 약하므로 밸런스드 케이블로 전송합니다.',
    behringerNote: 'X32의 XLR 입력은 HA Gain으로 마이크 레벨을 작업 레벨까지 올립니다.',
    relatedLessonSlug: 'm2-03',
  },
  {
    id: 'line-level',
    term: '라인 레벨',
    en: 'Line Level',
    category: '신호·레벨',
    shortDef: '믹서·건반·앰프 입력처럼 장비끼리 주고받는 중간 크기의 신호(프로 +4dBu, 가정용 -10dBV)입니다.',
    detail:
      '마이크 레벨보다 훨씬 크지만 스피커를 직접 울릴 힘은 없습니다. 라인 출력을 마이크 입력에 그대로 넣으면 쉽게 과입력이 됩니다.',
    behringerNote: 'X32의 Aux In(TRS·RCA)은 라인 레벨 장비를 연결하는 입력입니다.',
    relatedLessonSlug: 'm2-03',
  },
  {
    id: 'ha-gain',
    term: 'HA 게인 (프리앰프 게인)',
    en: 'Head Amp Gain',
    category: '신호·레벨',
    shortDef: '입력 맨 앞의 마이크 프리앰프에서 신호를 얼마나 키울지 정하는 값입니다.',
    detail:
      '여기서 정한 크기가 이후의 EQ·컴프레서·모니터·방송에 모두 전달됩니다. 음량 균형을 맞추는 페이더와는 역할이 다릅니다.',
    behringerNote: 'X32 HA Gain 범위는 -12dB~+60dB이며, 예배 중에 바꾸면 모니터 음량도 함께 변합니다.',
    relatedLessonSlug: 'm2-04',
  },
  {
    id: 'pfl',
    term: 'PFL (프리 페이더 리슨)',
    en: 'Pre-Fader Listen',
    category: '신호·레벨',
    shortDef: '페이더 위치와 상관없이 한 채널의 신호를 헤드폰과 미터로 따로 확인하는 기능입니다.',
    detail:
      '메인 출력에 영향을 주지 않고 게인을 맞추거나 고장 지점을 추적할 수 있습니다.',
    behringerNote: 'X32는 Solo 버튼을 누르고, Monitor 화면에서 채널 솔로가 PFL로 되어 있는지 확인합니다.',
    relatedLessonSlug: 'm2-04',
  },
  {
    id: 'passive-di',
    term: '패시브 DI',
    en: 'Passive DI Box',
    category: '마이크·장비',
    shortDef: '전원 없이 트랜스포머로 신호를 밸런스드 마이크 레벨로 바꾸는 DI 박스입니다.',
    detail:
      '구조가 단순하고 접지 분리에 강해 건반·노트북·액티브 픽업처럼 출력이 충분한 소스에 잘 맞습니다.',
    behringerNote: '패시브 DI를 꽂은 X32 채널은 48V를 켤 필요가 없습니다.',
    relatedLessonSlug: 'm2-02',
  },
  {
    id: 'active-di',
    term: '액티브 DI',
    en: 'Active DI Box',
    category: '마이크·장비',
    shortDef: '48V나 배터리로 동작하는 전자회로를 가진 DI 박스입니다.',
    detail:
      '입력 임피던스가 매우 높아 패시브 픽업 어쿠스틱 기타·베이스의 고음과 힘을 잘 보존합니다.',
    behringerNote: '액티브 DI는 X32 해당 채널을 Mute 한 뒤 48V를 켜서 전원을 공급합니다.',
    relatedLessonSlug: 'm2-02',
  },
  {
    id: 'ground-lift',
    term: '그라운드 리프트',
    en: 'Ground Lift',
    category: '마이크·장비',
    shortDef: 'DI 박스 등에서 오디오 신호선의 접지 연결을 끊어 접지 루프 험을 없애는 스위치입니다.',
    detail:
      '전원 플러그의 안전 접지와는 다릅니다. 전원 접지를 제거하는 것은 감전 위험이 있어 절대 해서는 안 됩니다.',
    behringerNote: '‘웅—’ 소리가 나는 채널을 Mute 한 뒤 DI의 Ground Lift를 바꾸고 다시 확인하세요.',
    relatedLessonSlug: 'm2-02',
  },
  {
    id: 'impedance',
    term: '임피던스 (Ω)',
    en: 'Impedance',
    category: '마이크·장비',
    shortDef: '교류 신호의 흐름을 방해하는 정도로, 단위는 옴(Ω)입니다.',
    detail:
      '스피커의 임피던스가 낮을수록 앰프는 더 많은 전류를 내야 합니다. 8Ω 스피커 두 대를 병렬로 연결하면 4Ω이 되며, 앰프가 허용하는 최소값보다 낮추면 과열·보호 동작이 일어납니다.',
    behringerNote: 'X32가 아니라 앰프 설명서의 최소 부하(Ω)를 확인해야 하는 항목입니다.',
    relatedLessonSlug: 'm2-05',
  },
  {
    id: 'crossover',
    term: '크로스오버',
    en: 'Crossover',
    category: '마이크·장비',
    shortDef: '소리를 주파수 대역별로 나눠 각 스피커가 잘 내는 구간만 보내는 필터입니다.',
    detail:
      '서브우퍼에는 약 80~120Hz 아래를, 메인 스피커에는 그 위를 보내는 식으로 설정합니다. 두 대역이 겹치는 지점의 위상과 레벨을 함께 확인해야 합니다.',
    behringerNote: 'X32 Matrix를 메인용과 서브용으로 나눠 Low Cut·High Cut 필터를 걸 수 있습니다.',
    relatedLessonSlug: 'm2-05',
  },
  {
    id: 'delay-speaker',
    term: '딜레이 스피커',
    en: 'Delay Speaker',
    category: '예배·현장',
    shortDef: '뒤쪽 좌석을 보강하되 메인 스피커 소리와 도착 시간이 맞도록 지연을 준 보조 스피커입니다.',
    detail:
      '소리는 1m에 약 2.9ms가 걸립니다. 메인과의 거리 차이만큼 지연을 주고, 필요하면 수 ms~10ms 남짓을 더해 소리가 앞에서 오는 느낌을 유지합니다.',
    behringerNote: 'X32 출력(Out 1-16) 설정의 Delay를 ms 단위로 입력해 맞춥니다.',
    relatedLessonSlug: 'm2-05',
  },
];
