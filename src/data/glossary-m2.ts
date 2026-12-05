import type { GlossaryTerm } from './glossary';

// Module 2(신호 흐름과 현장 장비) 추가 용어. glossary.ts 와 id 가 겹치지 않습니다.
export const GLOSSARY_M2: GlossaryTerm[] = [
  {
    id: 'cardioid',
    term: '단일지향성 (카디오이드)',
    en: 'Cardioid',
    category: '마이크·장비',
    shortDef: '정면 소리를 가장 잘 받고 정후방 180°의 소리를 가장 적게 받는, 심장 모양의 지향성이다.',
    detail:
      '교회의 핸드 보컬 마이크와 강대상 마이크에 가장 흔한 지향성이며, 웨지 모니터는 마이크 바로 뒤쪽에 두는 것이 기본 배치다. 그릴 부분을 손으로 감싸 쥐면 소리가 들어오는 경로가 바뀌어 지향성이 무너지므로 하울링이 쉽게 난다.',
    behringerNote: '카디오이드 마이크에서 모니터 하울링이 나면 X32 GEQ로 깎기 전에 웨지가 마이크 뒤쪽에 있는지 먼저 확인한다.',
    relatedLessonSlug: 'm2-01',
  },
  {
    id: 'supercardioid',
    term: '초지향성 (슈퍼카디오이드)',
    en: 'Supercardioid',
    category: '마이크·장비',
    shortDef: '카디오이드보다 옆 소리를 더 많이 막는 대신 정후방에 약간의 감도가 남는 지향성이다.',
    detail:
      '가장 둔감한 방향은 정면에서 대략 125° 부근으로, 뒤쪽 좌우 두 곳에 있다. 카디오이드처럼 웨지를 정후방에 두면 남아 있는 후면 감도 때문에 하울링이 날 수 있으므로, 웨지는 마이크 뒤쪽의 비스듬한 방향에 둔다.',
    behringerNote: '마이크를 바꾼 뒤에는 X32에서 모니터 음량을 올리기 전에 웨지 각도부터 다시 맞춘다.',
    relatedLessonSlug: 'm2-01',
  },
  {
    id: 'null-point',
    term: '사각지대 (널 포인트)',
    en: 'Null Point / Rejection Angle',
    category: '마이크·장비',
    shortDef: '마이크가 소리를 가장 적게 받아들이는 방향이다.',
    detail:
      '모니터 스피커나 시끄러운 악기를 이 방향에 두면 같은 마이크로도 하울링이 나기 전까지 올릴 수 있는 음량이 커진다. 실제 마이크는 주파수마다 지향 특성이 달라서 이 방향에서도 감도가 완전히 0이 되지는 않는다.',
    behringerNote: '링잉아웃 전에 웨지를 마이크의 가장 둔감한 방향에 맞춰 두면 X32 GEQ에서 깎아야 할 대역이 줄어든다.',
    relatedLessonSlug: 'm2-01',
  },
  {
    id: 'gooseneck-mic',
    term: '구즈넥 마이크',
    en: 'Gooseneck Microphone',
    category: '마이크·장비',
    shortDef: '구부릴 수 있는 긴 목 끝에 작은 콘덴서 캡슐이 달린 강대상용 마이크다.',
    detail:
      '대개 48V 팬텀파워가 필요하다. 입에서 한 뼘 안팎 떨어진 곳에서 입보다 조금 낮은 위치에 두고 입을 향하게 하면 파열음의 바람을 덜 받고, 설교자가 고개를 돌려도 거리 변화가 작다.',
    behringerNote: 'X32에서 48V를 켜고, Low Cut은 100Hz 부근에서 시작해 강단의 울림과 진동을 정리한다.',
    relatedLessonSlug: 'm2-01',
  },
  {
    id: 'uhf-wireless',
    term: 'UHF 무선 마이크',
    en: 'UHF Wireless System',
    category: '마이크·장비',
    shortDef: '극초단파(UHF) 대역의 전파로 송신기의 소리를 수신기에 보내는 무선 마이크 시스템이다.',
    detail:
      '함께 쓰는 송신기는 서로 다른 주파수를 써야 하며, 수신 안테나와 송신기 사이에 가리는 것이 없도록 설치해야 끊김과 혼선이 줄어든다. 국내에서 무선 마이크용으로 허용된 대역을 쓰는 적합성 인증 제품을 사용한다.',
    behringerNote: '수신기의 출력 레벨(마이크 또는 라인) 설정에 맞춰 X32 HA Gain을 정하고, 채널 이름에 수신기 번호를 함께 적어 둔다.',
    relatedLessonSlug: 'm2-01',
  },
  {
    id: 'mic-level',
    term: '마이크 레벨',
    en: 'Mic Level',
    category: '신호·레벨',
    shortDef: '마이크가 내보내는 작은 신호의 레벨로, 대략 -60~-40dBu 범위다.',
    detail:
      '그대로는 너무 작으므로 프리앰프에서 수십 dB를 키워야 쓸 수 있다. 레벨이 작을수록 케이블에서 끼어드는 잡음의 영향이 크므로 밸런스드 케이블로 보낸다.',
    behringerNote: 'X32의 XLR 입력에서는 HA Gain으로 마이크 레벨을 믹서가 다루는 레벨까지 키운다.',
    relatedLessonSlug: 'm2-03',
  },
  {
    id: 'line-level',
    term: '라인 레벨',
    en: 'Line Level',
    category: '신호·레벨',
    shortDef: '믹서, 건반, 앰프 입력처럼 장비끼리 주고받는 신호의 레벨로, 업무용은 +4dBu, 가정용은 -10dBV가 기준이다.',
    detail:
      '마이크 레벨보다 훨씬 크지만 스피커를 직접 울릴 만큼의 전력은 없으므로 앰프를 거쳐야 한다. 라인 출력을 마이크 입력에 그대로 넣으면 게인을 낮춰도 과입력이 되기 쉽다.',
    behringerNote: 'X32 뒷면의 Aux In 단자는 라인 레벨 장비를 연결하는 입력이다.',
    relatedLessonSlug: 'm2-03',
  },
  {
    id: 'ha-gain',
    term: 'HA 게인 (프리앰프 게인)',
    en: 'Head Amp Gain',
    category: '신호·레벨',
    shortDef: '입력 맨 앞의 마이크 프리앰프에서 신호를 얼마나 키울지 정하는 값이다.',
    detail:
      '여기서 정한 레벨이 뒤에 오는 EQ, 컴프레서, 모니터 전송, 방송 출력에 모두 그대로 전달된다. 채널 사이의 음량 균형을 맞추는 페이더와는 역할이 다르므로, 게인은 알맞은 입력 레벨을 만드는 데에만 쓴다.',
    behringerNote: 'X32 로컬 입력의 HA Gain은 -12dB에서 +60dB 범위다. 예배 중에 게인을 바꾸면 Pre-Fader로 보내는 모니터 음량도 함께 바뀌므로 주의한다.',
    relatedLessonSlug: 'm2-04',
  },
  {
    id: 'pfl',
    term: 'PFL (프리 페이더 리슨)',
    en: 'Pre-Fader Listen',
    category: '신호·레벨',
    shortDef: '페이더 위치와 관계없이 한 채널의 페이더 앞 신호를 헤드폰과 미터로 따로 듣고 보는 기능이다.',
    detail:
      '메인 출력에는 영향을 주지 않으므로 예배 중에도 게인을 확인하거나 소리가 끊긴 지점을 찾을 수 있다.',
    behringerNote: 'X32에서는 채널의 Solo 버튼으로 듣고, 모니터 설정에서 채널 솔로가 PFL로 되어 있는지 확인한다.',
    relatedLessonSlug: 'm2-04',
  },
  {
    id: 'passive-di',
    term: '패시브 DI',
    en: 'Passive DI Box',
    category: '마이크·장비',
    shortDef: '전원 없이 내부 트랜스포머로 신호를 밸런스드 마이크 레벨로 바꾸는 DI 박스다.',
    detail:
      '구조가 단순해 고장이 적고, 입력과 출력이 트랜스포머로 분리되어 접지 문제에 강하다. 건반, 노트북, 액티브 픽업처럼 출력 레벨이 충분한 소스에 알맞다.',
    behringerNote: '패시브 DI가 연결된 X32 채널은 48V를 켤 필요가 없다.',
    relatedLessonSlug: 'm2-02',
  },
  {
    id: 'active-di',
    term: '액티브 DI',
    en: 'Active DI Box',
    category: '마이크·장비',
    shortDef: '48V 팬텀파워나 배터리로 동작하는 전자 회로가 들어 있는 DI 박스다.',
    detail:
      '입력 임피던스가 높아서 패시브 픽업을 단 어쿠스틱 기타나 베이스처럼 출력이 약한 소스의 고역과 힘을 잘 보존한다.',
    behringerNote: '액티브 DI를 쓰는 X32 채널은 먼저 뮤트한 뒤 48V를 켜서 전원을 공급한다.',
    relatedLessonSlug: 'm2-02',
  },
  {
    id: 'ground-lift',
    term: '그라운드 리프트',
    en: 'Ground Lift',
    category: '마이크·장비',
    shortDef: 'DI 박스 등에서 오디오 신호선의 접지 연결을 끊어 그라운드 루프 험을 줄이는 스위치다.',
    detail:
      '오디오 케이블의 접지 연결만 끊는 것이어서 전원 플러그의 안전 접지와는 다르다. 전원 플러그의 접지를 없애면 감전 위험이 생기므로 험은 이 스위치나 아이솔레이터로 해결한다.',
    behringerNote: '험이 나는 채널을 뮤트한 뒤 DI의 Ground Lift 스위치를 바꾸고 다시 들어 본다.',
    relatedLessonSlug: 'm2-02',
  },
  {
    id: 'impedance',
    term: '임피던스 (Ω)',
    en: 'Impedance',
    category: '마이크·장비',
    shortDef: '교류 신호의 흐름을 방해하는 정도로, 단위는 옴(Ω)이다.',
    detail:
      '스피커의 임피던스가 낮을수록 앰프는 더 많은 전류를 내보내야 한다. 8Ω 스피커 두 대를 병렬로 연결하면 4Ω이 되며, 앰프가 허용하는 최소 부하보다 낮게 연결하면 앰프가 과열되거나 보호 회로가 동작한다.',
    behringerNote: 'X32에서 설정하는 항목이 아니므로 앰프 설명서에서 최소 부하(Ω)를 확인한다.',
    relatedLessonSlug: 'm2-05',
  },
  {
    id: 'crossover',
    term: '크로스오버',
    en: 'Crossover',
    category: '마이크·장비',
    shortDef: '신호를 주파수 대역별로 나누어 각 스피커가 잘 내는 대역만 보내는 필터다.',
    detail:
      '서브우퍼에는 대략 80~120Hz 아래를, 메인 스피커에는 그 위를 보내는 식으로 나누며, 두 대역이 겹치는 지점에서 위상과 레벨이 맞아야 그 부근이 꺼지거나 부풀지 않는다.',
    behringerNote: '전용 스피커 프로세서가 없다면 X32 Matrix를 메인용과 서브용으로 나누고, 각 Matrix EQ의 저역·고역 차단 필터로 대역을 나눌 수 있다.',
    relatedLessonSlug: 'm2-05',
  },
  {
    id: 'delay-speaker',
    term: '딜레이 스피커',
    en: 'Delay Speaker',
    category: '예배·현장',
    shortDef: '뒷자리를 보강하는 보조 스피커로, 메인 스피커 소리와 도착 시간이 맞도록 신호를 늦춰 보낸다.',
    detail:
      '소리는 20℃에서 1m를 가는 데 약 2.9ms가 걸리므로 메인 스피커와의 거리 차이에 해당하는 시간만큼 지연을 준다. 여기에 대략 수 ms에서 10ms 남짓을 더하면 메인 스피커 소리가 먼저 도착해 소리가 앞쪽에서 오는 것처럼 들린다.',
    behringerNote: 'X32에서는 보조 스피커로 나가는 출력의 딜레이를 ms 단위로 입력해 맞춘다.',
    relatedLessonSlug: 'm2-05',
  },
];
