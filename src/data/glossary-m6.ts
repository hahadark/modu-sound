import type { GlossaryTerm } from './glossary';

export const GLOSSARY_M6: GlossaryTerm[] = [
  {
    id: 'true-peak',
    term: '트루 피크 (dBTP)',
    en: 'True Peak (Decibel True Peak)',
    category: '신호·레벨',
    shortDef: '디지털 샘플 사이를 연속된 파형으로 복원했을 때 나타나는 실제 최대 레벨로, 단위는 dBTP다.',
    detail:
      '샘플 값만 보는 일반 피크 미터가 0dBFS 아래를 가리켜도 샘플 사이의 파형은 그보다 높이 솟을 수 있다. 이런 인터샘플 피크는 재생 장치의 DA 변환이나 온라인 플랫폼의 인코딩 과정에서 클리핑을 일으킬 수 있으므로, 유럽 방송 기준인 EBU R128은 트루 피크 상한을 -1dBTP로 두고 온라인 송출도 이 값을 출발점으로 쓴다.',
    behringerNote: '샘플 피크를 기준으로 동작하는 리미터는 인터샘플 피크까지 막지 못하므로, X32 리미터의 상한은 -1dB보다 조금 낮게 두고 송출 프로그램의 트루 피크 미터로 결과를 확인한다.',
    relatedLessonSlug: 'm6-01',
  },
  {
    id: 'broadcast-bus',
    term: '방송 전용 버스',
    en: 'Broadcast Mix Bus (Post-Fader)',
    category: '베링거·디지털',
    shortDef: '본당 스피커용 Main LR과 따로 유튜브 송출용 균형을 만드는 스테레오 버스다.',
    detail:
      '예배당에서는 드럼과 기타 앰프의 생소리가 이미 크게 들리므로 믹서에서 악기를 적게 열지만, 온라인 방송에는 마이크와 라인으로 받은 신호만 전달된다. Post-Fader 방송 버스를 쓰면 본당 페이더의 움직임은 따라가면서 드럼, 건반, 앰비언스의 비중을 온라인에 맞게 높일 수 있다.',
    behringerNote: 'X32에서는 남는 Mix Bus 두 개를 스테레오로 링크하고 Post-Fader로 설정해 방송 전용 버스로 쓴다.',
    relatedLessonSlug: 'm6-01',
  },
  {
    id: 'ambience-mic',
    term: '앰비언스 마이크',
    en: 'Ambience / Room Microphone',
    category: '마이크·장비',
    shortDef: '본당 스피커로는 내보내지 않고 방송과 녹음에만 회중의 찬양과 현장음을 더하는 마이크다.',
    detail:
      '설교와 악기 소리만 직접 받아 송출하면 온라인에서는 현장감 없이 건조하게 들린다. 무대 양끝이나 천장에 회중석을 향한 콘덴서 마이크 한두 개를 두고 방송 버스로만 보내면 회중의 소리와 공간의 울림이 더해진다.',
    behringerNote: 'X32에서는 앰비언스 채널의 메인 LR 할당을 꺼서 본당 스피커로 나가지 않게 하고(하울링 방지), Low Cut은 150Hz 안팎에서 출발해 방송 버스로만 보낸다.',
    relatedLessonSlug: 'm6-01',
  },
  {
    id: 'precision-limiter',
    term: '프리시전 리미터',
    en: 'Precision Limiter',
    category: '믹싱·이펙트',
    shortDef: '신호의 피크를 정해 둔 상한 아래로 제한하는 X32 FX 랙의 리미터 이펙트다.',
    detail:
      '리미터 앞에서 입력 레벨을 올리면 피크는 상한에서 막히고 평균 음량은 올라가므로, 작은 설교 음성을 유튜브 기준 음량인 대략 -14 LUFS 쪽으로 키우면서 돌발 피크를 막을 수 있다. 방송 출력의 마지막 단에는 채널 컴프레서보다 반응이 빠르고 상한을 넘기지 않는 리미터를 둔다.',
    behringerNote: 'X32 FX 랙에 Precision Limiter를 불러와 방송 버스에 인서트하고, 입력 쪽 게인으로 음량을 맞춘 뒤 출력 상한은 -1dB보다 조금 낮게 둔다.',
    relatedLessonSlug: 'm6-01',
  },
  {
    id: 'multitrack',
    term: '멀티트랙 녹음',
    en: 'Multitrack Recording',
    category: '베링거·디지털',
    shortDef: '각 입력 채널의 소리를 스테레오 파일 하나로 합치지 않고 채널마다 따로 된 트랙으로 기록하는 방식이다.',
    detail:
      '스테레오 녹음으로는 나중에 보컬만 키우거나 설교의 잡음만 줄일 수 없지만, 멀티트랙은 각 마이크와 악기의 신호를 따로 담으므로 뒤에 다시 믹싱할 수 있다. 프리앰프 직후의 신호를 기록해 두면 EQ와 컴프레서를 거치기 전의 소리가 남아 버추얼 사운드체크에 그대로 쓸 수 있다.',
    behringerNote: 'X32의 라우팅 화면에서 카드 출력(Card Out)으로 보낼 입력을 8채널 단위로 지정하면 확장 카드를 통해 최대 32트랙을 동시에 녹음할 수 있다.',
    relatedLessonSlug: 'm6-02',
  },
  {
    id: 'x-live',
    term: 'X-LIVE · X-USB 확장 카드',
    en: 'Behringer X-LIVE / X-USB Expansion Card',
    category: '베링거·디지털',
    shortDef: 'X32 뒷면 확장 슬롯에 꽂아 컴퓨터(USB)나 SD 카드로 32채널 멀티트랙을 녹음하고 재생하는 인터페이스 카드다.',
    detail:
      'X-USB 카드는 USB 케이블 하나로 노트북의 DAW와 연결해 32채널을 주고받는다. X-LIVE 카드는 USB 연결에 더해 SD 카드 두 장에 32채널 WAV 파일을 직접 녹음할 수 있으므로 녹음용 컴퓨터 없이도 예배를 멀티트랙으로 남길 수 있다.',
    behringerNote: 'X-LIVE에 쓰는 SD 카드의 규격, 용량, 포맷은 제조사가 권장하는 사양을 따르고, 예배 전에 시험 녹음으로 끊김이 없는지 확인한다.',
    relatedLessonSlug: 'm6-02',
  },
  {
    id: 'daw',
    term: 'DAW (디지털 오디오 워크스테이션)',
    en: 'Digital Audio Workstation',
    category: '믹싱·이펙트',
    shortDef: '컴퓨터에서 멀티트랙 오디오를 녹음, 편집, 재생하는 소프트웨어다.',
    detail:
      '교회에서는 비용 부담이 적고 가벼운 Reaper를 비롯해 Waves Tracks Live, Cakewalk, Logic Pro 등을 쓴다. 주일 예배를 DAW로 멀티트랙 녹음해 두면 주중에 X32와 연결해 버추얼 사운드체크에 쓸 수 있다.',
    behringerNote: 'Windows 컴퓨터에서는 베링거의 X-USB ASIO 드라이버를 설치해야 DAW에서 32채널 입출력을 모두 쓸 수 있다.',
    relatedLessonSlug: 'm6-02',
  },
  {
    id: 'lipsync-delay',
    term: '립싱크 딜레이',
    en: 'Lip-Sync Audio Delay (ms)',
    category: '예배·현장',
    shortDef: '영상이 카메라와 스위처 처리 때문에 소리보다 늦게 도착할 때, 오디오를 그만큼 늦춰 입 모양과 맞추는 조정이다.',
    detail:
      '믹서를 거친 소리는 몇 ms 안에 송출 장비에 도착하지만, 카메라, 스위처, 캡처 장비를 거친 영상은 장비 구성에 따라 대략 수십 ms에서 150ms 안팎까지 늦어진다. 이 차이만큼 방송용 오디오에만 지연을 걸어야 시청 화면에서 입 모양과 소리가 맞으며, 정확한 값은 손뼉 치는 장면을 녹화해 확인한다.',
    behringerNote: 'X32에서 방송용으로 나가는 출력에 딜레이를 걸거나 OBS의 동기화 오프셋으로 보정하며, 본당 스피커로 가는 출력에는 걸지 않는다.',
    relatedLessonSlug: 'm6-03',
  },
  {
    id: 'audio-isolator',
    term: '오디오 아이솔레이터 (절연 트랜스)',
    en: 'Audio Ground Loop Isolator',
    category: '마이크·장비',
    shortDef: '두 장비 사이에서 오디오 신호는 트랜스포머로 전달하고 접지의 전기적 연결은 끊어 그라운드 루프 험을 줄이는 장치다.',
    detail:
      '영상이나 자막용 노트북을 믹서에 연결하면 전원 어댑터 때문에 험이 생기는 경우가 많다. 패시브 DI 박스의 그라운드 리프트나 1:1 절연 트랜스를 중간에 넣으면 전원의 안전 접지는 그대로 둔 채 잡음을 줄일 수 있다.',
    behringerNote: '방송실 컴퓨터는 밸런스드 출력이 있는 USB 오디오 인터페이스를 거쳐 연결하고, 험이 남으면 패시브 스테레오 DI의 그라운드 리프트를 켜는 구성이 무난하다.',
    relatedLessonSlug: 'm6-03',
  },
  {
    id: 'over-under',
    term: '오버-언더 8자 감기',
    en: 'Over-Under Cable Coiling',
    category: '예배·현장',
    shortDef: '정방향 고리와 역방향 고리를 번갈아 만들며 케이블을 감아 내부 선이 꼬이지 않게 하는 정리 방법이다.',
    detail:
      '팔꿈치에 걸어 한 방향으로만 감으면 감을 때마다 케이블이 한 바퀴씩 비틀리고, 그 비틀림이 심선과 쉴드에 쌓여 단선이 빨라진다. 한 번은 그대로 고리를 만들고 다음 한 번은 손목을 뒤집어 반대 방향 고리를 만들면 비틀림이 서로 상쇄되어, 펼칠 때 매듭 없이 곧게 풀린다.',
    behringerNote: '무대 마이크 케이블과 AES50용 차폐 랜선 모두 이 방법으로 감고 벨크로 타이로 묶어 보관한다.',
    relatedLessonSlug: 'm6-04',
  },
  {
    id: 'fader-calibration',
    term: '모터 페이더 캘리브레이션',
    en: 'Motor Fader Calibration',
    category: '베링거·디지털',
    shortDef: '모터 페이더의 실제 위치와 콘솔이 인식하는 레벨 값이 일치하도록 다시 맞추는 유지보수 작업이다.',
    detail:
      '오래 쓰거나 먼지가 쌓이면 페이더가 표시된 값과 다른 위치에 서거나 씬을 불러올 때 제자리를 찾지 못하는 일이 생긴다. 이런 증상이 보이면 보정을 실행하고, 그래도 계속되면 페이더 부품의 점검이나 교체가 필요하다.',
    behringerNote: 'X32의 페이더 보정 방법은 펌웨어 버전에 따라 다를 수 있으므로 제조사 설명서를 따르고, 평소에는 덮개를 씌워 먼지가 들어가지 않게 한다.',
    relatedLessonSlug: 'm6-04',
  },
  {
    id: 'onboarding-roadmap',
    term: '4주 온보딩 로드맵',
    en: '4-Week Volunteer Onboarding',
    category: '예배·현장',
    shortDef: '음향 경험이 없는 새 봉사자가 한 달 동안 기본 운용과 안전 수칙을 단계별로 익히도록 짠 교육 계획이다.',
    detail:
      '처음부터 콘솔 기능 전체를 가르치면 부담이 커서 그만두기 쉬우므로 단계를 나눈다. 1주차에는 관찰과 전원 순서, 점검표를, 2주차에는 뮤트와 마이크 관리, 버추얼 사운드체크 연습을, 3주차에는 리허설 보조와 게인 확인을 익히고, 4주차에 팀장이 곁에 있는 상태에서 예배를 직접 운용한다.',
    behringerNote: '신입 봉사자용 안내는 한 장으로 줄이고, 라우팅 화면 대신 씬 불러오기와 DCA, 뮤트 그룹 사용법부터 익히게 한다.',
    relatedLessonSlug: 'm6-05',
  },
];
