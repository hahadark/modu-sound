import type { GlossaryTerm } from './glossary';

export const GLOSSARY_M6: GlossaryTerm[] = [
  {
    id: 'true-peak',
    term: '트루 피크 (dBTP)',
    en: 'True Peak (Decibel True Peak)',
    category: '신호·레벨',
    shortDef: '디지털 샘플과 샘플 사이를 아날로그로 복원할 때 실제로 나타나는 최대 순간 음압이다.',
    detail:
      '일반 디지털 미터가 0dBFS 아래를 표시해도, 유튜브·스마트폰 DAC에서 아날로그로 변환될 때 샘플 사이 봉우리가 0dBFS를 넘어 찌그러짐(Inter-sample Peak)이 생길 수 있다. 국제 방송 표준은 온라인 송출 마스터 출력을 -1.0 dBTP 이하로 제한한다.',
    behringerNote: 'X32 Precision Limiter의 Output(Ceiling)을 -1.0dB로 설정하면 온라인 스트림 인코딩 시 클리핑을 막을 수 있다.',
    relatedLessonSlug: 'm6-01',
  },
  {
    id: 'broadcast-bus',
    term: '방송 전용 버스',
    en: 'Broadcast Mix Bus (Post-Fader)',
    category: '베링거·디지털',
    shortDef: '본당 스피커(Main LR)와 독립적으로 유튜브 온라인 송출용 밸런스를 만드는 전용 스테레오 버스다.',
    detail:
      '예배당에서는 드럼·기타 앰프의 생소리가 크기 때문에 믹서에서 악기를 적게 연다. 온라인 방송에는 마이크·라인 신호만 전달된다. Post-Fader 전용 방송 버스를 쓰면 본당 페이더 움직임을 따라가면서 드럼·건반·앰비언스 비중만 온라인에 맞게 높일 수 있다.',
    behringerNote: 'X32 Mix Bus 11-12(또는 9-10)를 Stereo Link하고 Config에서 Post-Fader로 지정해 방송 전용 마스터로 운용한다.',
    relatedLessonSlug: 'm6-01',
  },
  {
    id: 'ambience-mic',
    term: '앰비언스 마이크',
    en: 'Ambience / Room Microphone',
    category: '마이크·장비',
    shortDef: '본당 스피커로 내보내지 않고 온라인 방송이나 녹음에만 회중의 찬양과 현장음을 섞는 마이크다.',
    detail:
      '설교와 악기 소리만 100% 직결로 송출하면 온라인 시청자에게는 고립된 스튜디오 녹음처럼 들린다. 무대 양끝이나 천장에 회중석을 향한 콘덴서 마이크 1~2개를 설치한다. 본당 Main LR 할당(ST)을 끄고 방송 버스로만 보내면 방송에 현장감이 더해진다.',
    behringerNote: 'X32에서 앰비언스 채널을 SELECT한 뒤 Main Bus의 ST 버튼을 반드시 끄고(하울링 방지), Low Cut 150Hz 이상을 걸어 방송 버스로만 보낸다.',
    relatedLessonSlug: 'm6-01',
  },
  {
    id: 'precision-limiter',
    term: '프리시전 리미터',
    en: 'Precision Limiter',
    category: '믹싱·이펙트',
    shortDef: '신호의 최대 피크를 정밀하게 제한하면서 전체 평균 음량(LUFS)을 올리는 마스터링용 리미터다.',
    detail:
      '유튜브 권장 음량인 -14 LUFS를 맞추려면 작은 설교는 키우고 돌발 피크는 -1dBTP 아래로 막아야 한다. 방송 출력 마지막 단에는 일반 채널 컴프레서보다 왜곡이 적고 반응이 빠른 브릭월(Brickwall) 성격의 리미터를 배치한다.',
    behringerNote: 'X32 FX Rack Slot 5~8에 Precision Limiter를 불러와 Broadcast Bus에 Insert하고, Input Gain으로 음량을 올린 뒤 Output은 -1.0dB로 고정한다.',
    relatedLessonSlug: 'm6-01',
  },
  {
    id: 'multitrack',
    term: '멀티트랙 녹음',
    en: 'Multitrack Recording',
    category: '베링거·디지털',
    shortDef: '1번 채널부터 32번 채널까지의 원본 소리를 스테레오 한 파일로 합치지 않고 각각 독립 트랙으로 기록하는 방식이다.',
    detail:
      '스테레오 녹음은 나중에 보컬만 키우거나 설교 잡음을 줄일 수 없다. 멀티트랙 녹음은 각 마이크와 악기의 프리앰프 직후(Tap Point: Input/Post-HA) 신호를 그대로 담으므로 사후 보정과 버추얼 사운드체크가 가능하다.',
    behringerNote: 'X32 Routing → Card Out에서 Local 1-8, AES50 A 1-24 등을 지정하면 믹서 뒷면 카드 슬롯으로 최대 32트랙이 동시에 녹음된다.',
    relatedLessonSlug: 'm6-02',
  },
  {
    id: 'x-live',
    term: 'X-LIVE · X-USB 확장 카드',
    en: 'Behringer X-LIVE / X-USB Expansion Card',
    category: '베링거·디지털',
    shortDef: 'X32 뒷면 슬롯에 장착되어 PC(USB)나 듀얼 SD카드로 32채널 양방향 멀티트랙 입출력을 담당하는 인터페이스 카드다.',
    detail:
      '기본 장착된 X-USB 카드는 USB 케이블 하나로 노트북 DAW와 연결해 32트랙을 녹음·재생한다. X-LIVE 카드는 PC 없이 본체 SD카드 두 장에 32채널 WAV 멀티트랙을 직접 녹음하므로 주일 운용 안정성이 높다.',
    behringerNote: 'X-LIVE는 반드시 Class 10 / UHS-I 이상의 FAT32 포맷(최대 32GB 권장) SD카드를 사용해야 드롭아웃 없이 기록된다.',
    relatedLessonSlug: 'm6-02',
  },
  {
    id: 'daw',
    term: 'DAW (디지털 오디오 워크스테이션)',
    en: 'Digital Audio Workstation',
    category: '믹싱·이펙트',
    shortDef: 'PC에서 멀티트랙 오디오를 녹음·편집·재생하는 소프트웨어다.',
    detail:
      '교회에서는 Reaper(가벼운 비용·초경량), Waves Tracks Live, Cakewalk, Logic Pro 등이 널리 쓰인다. 주일에 DAW로 32트랙을 녹음해 두면 주중에 X32와 연결해 버추얼 사운드체크 훈련에 쓸 수 있다.',
    behringerNote: 'Windows 환경에서는 베링거 공식 X-USB ASIO 드라이버를 설치해야 DAW에서 32채널 입출력이 모두 인식된다.',
    relatedLessonSlug: 'm6-02',
  },
  {
    id: 'lipsync-delay',
    term: '립싱크 딜레이',
    en: 'Lip-Sync Audio Delay (ms)',
    category: '예배·현장',
    shortDef: '카메라·영상 스위처 처리 시간 때문에 영상이 소리보다 늦게 도착할 때, 오디오에 지연(ms)을 주어 입 모양과 맞추는 기술이다.',
    detail:
      '소리는 거의 즉시(1~2ms) 도착하지만 HD/4K 카메라와 스위처(ATEM 등), 캡처보드를 거친 영상은 보통 60~150ms(약 2~5프레임) 늦어진다. 방송용 오디오 출력에만 이 차이만큼 딜레이를 걸어야 시청 화면에서 입 모양과 소리가 맞는다.',
    behringerNote: 'X32 Routing → Out 1-16(또는 Aux Out)의 방송용 출력 포트에서 Delay를 활성화해 60~120ms를 적용하거나 OBS Sync Offset으로 보정한다.',
    relatedLessonSlug: 'm6-03',
  },
  {
    id: 'audio-isolator',
    term: '오디오 아이솔레이터 (절연 트랜스)',
    en: 'Audio Ground Loop Isolator',
    category: '마이크·장비',
    shortDef: '두 장비 사이에서 오디오 신호는 자기장으로 전달하고, 60Hz 험 노이즈를 일으키는 접지선(전기 경로)은 물리적으로 끊는 장치다.',
    detail:
      '영상·자막 노트북을 믹서에 연결하면 전원 어댑터 때문에 ‘웅~’ 하는 그라운드 루프 잡음이 자주 발생한다. 패시브 스테레오 DI 박스의 Ground Lift나 전용 1:1 절연 트랜스를 중간에 넣으면 감전 위험 없이 잡음이 제거된다.',
    behringerNote: 'USB 오디오 인터페이스(밸런스드 TRS 출력) + 패시브 스테레오 DI(Ground Lift ON) 조합이 방송실 PC 연동의 가장 안전한 표준 구성이다.',
    relatedLessonSlug: 'm6-03',
  },
  {
    id: 'over-under',
    term: '오버-언더 8자 감기',
    en: 'Over-Under Cable Coiling',
    category: '예배·현장',
    shortDef: '케이블 내부 구리선이 꼬이거나 단선되지 않도록 정방향과 역방향 루프를 번갈아 만들며 감는 음향 케이블 정리법이다.',
    detail:
      '팔꿈치에 케이블을 걸고 한 방향으로만 감으면 내부 심선과 쉴드 피복에 영구적인 비틀림(메모리 꼬임)이 쌓여 단선이 빨라진다. 한 번은 바깥쪽(Over), 다음 한 번은 손목을 안쪽으로 비틀어(Under) 감는다. 이렇게 감은 케이블은 바닥에 던졌을 때 매듭 없이 일자로 펴진다.',
    behringerNote: '무대 마이크 케이블, AES50 쉴드 랜선 모두 오버-언더 방식으로 감고 벨크로 타이로 묶어 보관해야 수명이 3배 이상 길어진다.',
    relatedLessonSlug: 'm6-04',
  },
  {
    id: 'fader-calibration',
    term: '모터 페이더 캘리브레이션',
    en: 'Motor Fader Calibration',
    category: '베링거·디지털',
    shortDef: '디지털 콘솔의 모터 페이더 물리 위치와 내부 dB 눈금이 일치하도록 영점을 다시 맞추는 유지보수 기능이다.',
    detail:
      '오래 사용하거나 먼지가 쌓여 페이더 움직임이 뻑뻑해지면 0dB 눈금에 맞춰도 화면에 +1dB로 표시되거나, Scene 전환 시 페이더가 제자리를 찾지 못하는 경우가 생긴다. 정기 점검 때 캘리브레이션을 실행하면 정밀도가 복구된다.',
    behringerNote: 'X32 전원을 켠 직후 Setup → Config(또는 유틸리티 테스트 모드)에서 페이더 캘리브레이션을 점검한다. 평상시에는 반드시 먼지 덮개를 덮어 둔다.',
    relatedLessonSlug: 'm6-04',
  },
  {
    id: 'onboarding-roadmap',
    term: '4주 온보딩 로드맵',
    en: '4-Week Volunteer Onboarding',
    category: '예배·현장',
    shortDef: '음향 경험이 없는 새 봉사자가 한 달 안에 기본 예배 운용과 안전 수칙을 익히도록 단계별로 짠 팀 교육 계획이다.',
    detail:
      '첫날부터 X32 전체 기능을 가르치면 신입 봉사자가 부담을 느껴 중도에 포기하기 쉽다. 교육 단계는 1주차(관찰·전원·체크리스트) → 2주차(음소거·마이크 관리·버추얼 연습) → 3주차(리허설 보조·게인 확인) → 4주차(팀장 입회하에 본 예배 운용)로 나눈다.',
    behringerNote: '신입 봉사자용 매뉴얼은 1장으로 압축한다. 복잡한 Routing 탭 대신 X32 기본 Scene 불러오기와 DCA/Mute Group 4가지만 먼저 익히게 한다.',
    relatedLessonSlug: 'm6-05',
  },
];
