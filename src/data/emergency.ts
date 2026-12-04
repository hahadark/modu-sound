export interface EmergencyCase {
  id: string;
  title: string;
  badge: string;
  symptom: string;
  threeSecondAction: string;
  steps: string[];
  behringerCheck: string;
  aiPrompt: string;
  relatedSlug: string;
}

export const EMERGENCY_CASES: EmergencyCase[] = [
  {
    id: 'howling',
    title: '갑자기 “삐—” 또는 “웅—” 하울링이 나요',
    badge: '최우선 응급',
    symptom: '설교·찬양 중 스피커에서 날카로운 고음(삐—)이나 낮은 웅웅거림이 점점 커지며 울립니다.',
    threeSecondAction: '울리는 마이크 채널 페이더를 지금 즉시 3~6dB 내리세요! (찾기 어려우면 의심되는 강대상/모니터부터)',
    steps: [
      '1단계(3초): 소리 나는 채널(또는 해당 DCA) 페이더를 3~6dB 내려 공진을 멈춥니다.',
      '2단계(10초): 쓰지 않는 다른 마이크(예비 구즈넥, 성가대, 사회자)가 열려 있다면 모두 Mute 합니다.',
      '3단계(20초): X32 EQ 화면의 RTA에서 가장 높이 솟은 주파수 막대를 확인하고, PEQ 좁은 Q(6~8)로 -3~-5dB 깎습니다.',
      '4단계(예배 후): 마이크가 메인 스피커 앞이나 웨지 모니터를 향하고 있지 않은지 위치를 조정합니다.',
    ],
    behringerCheck: 'X32: 해당 채널 SELECT → EQ VIEW → RTA 확인 → 튀는 대역 -4dB (Q=6~8). 모니터 울림이면 해당 Bus GEQ 확인.',
    aiPrompt: '예배 중 갑자기 하울링(피드백)이 나고 있어요. 지금 3초 안에 무엇부터 해야 하고 어떻게 원인을 잡나요?',
    relatedSlug: 'm5-04',
  },
  {
    id: 'no-sound',
    title: '마이크·악기 소리가 전혀 안 나와요',
    badge: '신호 단절',
    symptom: '말하거나 연주하는데 예배당 스피커에서 아무 소리도 나지 않습니다.',
    threeSecondAction: '채널 MUTE, Mute Group(우측 하단), DCA 뮤트·페이더가 내려가 있는지 3초 안에 확인하세요!',
    steps: [
      '1단계(3초): 채널 MUTE 불빛, 우측 하단 MUTE GROUP, 소속된 DCA 페이더/뮤트를 확인합니다.',
      '2단계(10초): 채널 상단 신호 미터(녹색 LED)가 움직이는지 봅니다. 움직이지 않으면 무대 쪽 문제(무선 마이크 전원·배터리·수신기·48V·케이블)입니다.',
      '3단계(20초): 신호 미터는 뜨는데 소리만 안 나면, 채널이 Main LR(ST 버튼)에 할당되었는지, Sends on Fader가 켜져 있지 않은지 확인합니다.',
      '4단계(30초): 콘솔 Main LR 미터도 뜨는데 본당이 무음이면 앰프 전원·스피커 보호 모드·Matrix 출력을 확인합니다.',
    ],
    behringerCheck: 'X32: 채널 SELECT → Main Bus 섹션의 ST(Stereo Bus) 점등 확인 / 중앙 Sends on Fader 꺼짐 확인 / AES50 초록불 확인.',
    aiPrompt: '갑자기 마이크 소리가 예배당에 전혀 안 나와요. 어디부터 순서대로 점검해야 하나요?',
    relatedSlug: 'm5-05',
  },
  {
    id: 'hum-buzz',
    title: '스피커에서 “웅~” 또는 “지지직” 잡음이 계속 나요',
    badge: '노이즈·접지',
    symptom: '아무도 말하지 않는데 낮고 일정한 60Hz 웅~ 소리나 찌지직거리는 전기 잡음이 깔립니다.',
    threeSecondAction: '노트북/건반/기타 채널을 하나씩 잠깐 MUTE 해 보며 어느 입력에서 잡음이 들어오는지 3초 만에 찾으세요!',
    steps: [
      '1단계(3초): 의심 채널(노트북 영상 PC, 전자피아노, 기타, 어쿠스틱)을 순서대로 잠깐 Mute 하며 잡음이 멈추는 채널을 찾습니다.',
      '2단계(10초): 노트북이라면 전원 어댑터를 잠깐 빼서 배터리로 돌렸을 때 사라지는지 확인합니다(그라운드 루프).',
      '3단계(20초): 해당 악기/PC에 연결된 DI 박스의 Ground Lift 스위치를 전환합니다.',
      '4단계(예배 후): 언밸런스드 긴 케이블을 밸런스드+DI 구성으로 바꾸고, 조명 디머선과 오디오 케이블을 분리합니다.',
    ],
    behringerCheck: 'X32: 잡음 채널 Low Cut(HPF) 확인 및 48V가 노트북/라인 입력에 잘못 켜져 있지 않은지 점검.',
    aiPrompt: '스피커에서 웅~ 하는 60Hz 잡음이나 지지직 노이즈가 계속 나요. 원인 찾는 법과 응급 처치를 알려주세요.',
    relatedSlug: 'm0-02',
  },
  {
    id: 'livestream-bad',
    title: '유튜브 온라인 방송 소리가 너무 작거나 이상해요',
    badge: '온라인 송출',
    symptom: '본당은 괜찮은데 유튜브에서는 설교가 너무 작거나, 찬양 반주만 크고 보컬이 안 들리거나, 소리가 찢어집니다.',
    threeSecondAction: 'OBS/송출 PC 오디오 미터가 빨간색(클립)인지, -30dB 아래인지 확인하고 방송 전용 Bus 마스터를 조정하세요!',
    steps: [
      '1단계(3초): 송출 PC(OBS 등) 입력 미터를 보고 노란색 구간(-12 ~ -6dB)에 오도록 방송 Bus/Matrix 출력 또는 인터페이스 게인을 조절합니다.',
      '2단계(10초): 소리가 찢어진다면 인터페이스 입력 게인이 과도한 것입니다(라인 입력에 마이크 레벨 과입력 여부 확인).',
      '3단계(20초): 본당은 드럼·기타 생소리가 크지만 유튜브에는 마이크/라인 신호만 들어갑니다. 방송 전용 Post-Fader Bus에서 보컬과 설교를 본당보다 2~3dB 더 뚜렷하게 보내세요.',
      '4단계(예배 후): 방송 Bus에 컴프레서와 리미터를 적용해 설교와 찬양의 음량 편차를 줄입니다.',
    ],
    behringerCheck: 'X32: Broadcast용 Mix Bus(Post-Fader) 마스터 레벨과 FX Precision Limiter 동작 여부, Aux/Card 출력 레벨 확인.',
    aiPrompt: '유튜브 온라인 예배 방송 소리가 본당과 달리 너무 작거나 밸런스가 무너져요. 지금 바로 손볼 수 있는 방법 알려주세요.',
    relatedSlug: 'm6-01',
  },
  {
    id: 'clipping',
    title: '목소리나 악기 소리가 “찌지직” 찢어지고 깨져요',
    badge: '클리핑·과입력',
    symptom: '크게 설교하거나 찬양 클라이맥스 때 소리가 거칠게 찢어지며 빨간 불이 들어옵니다.',
    threeSecondAction: '페이더를 내리지 말고, 빨간 CLIP 불이 뜨는 채널의 프리앰프 HA GAIN 노브를 즉시 3~6dB 줄이세요!',
    steps: [
      '1단계(3초): 채널 상단 빨간색 CLIP LED가 켜지는지 확인하고, 프리앰프 HA Gain을 줄여 미터가 녹색~노란색(-18~-6dBFS)에 머물게 합니다.',
      '2단계(10초): 무선 마이크라면 수신기(Receiver)와 송신기(핸드/바디팩) 자체의 Gain/Sensitivity가 너무 높아 피크가 뜨지 않는지 확인합니다.',
      '3단계(20초): 채널 미터는 정상인데 메인에서 깨진다면 Main LR 페이더나 출력 컴프/리미터, 앰프 입력을 점검합니다.',
    ],
    behringerCheck: 'X32: 채널 페이더는 프리앰프 뒤쪽에 있습니다. 입력단 클리핑은 반드시 좌측 상단 HA Gain으로 줄여야 해결됩니다.',
    aiPrompt: '설교나 찬양 중 크게 말할 때마다 소리가 찌지직 찢어지고 빨간 불이 떠요. 지금 어떻게 조치하나요?',
    relatedSlug: 'm1-05',
  },
  {
    id: 'monitor-war',
    title: '찬양팀이 “모니터가 안 들려요”라고 계속 올려달래요',
    badge: '모니터 응급',
    symptom: '모니터를 올릴수록 무대가 시끄러워지고 하울링 직전까지 갔는데도 싱어가 자기 목소리가 안 들린다고 합니다.',
    threeSecondAction: '원하는 악기만 올리지 말고, 그 모니터 버스에서 불필요한 다른 악기들을 3~4dB 내려 공간을 비워 주세요!',
    steps: [
      '1단계(3초): 해당 모니터 버스를 선택(Sends on Fader)하고, 지금 요청한 소리 외에 덜 중요한 채널들을 먼저 3dB씩 줄입니다.',
      '2단계(10초): 요청한 보컬 채널의 Low Cut(100~120Hz)과 250~400Hz 먹먹함을 살짝 정리해 명료도를 높입니다.',
      '3단계(20초): 작업이 끝나면 반드시 Sends on Fader 버튼을 끕니다!',
    ],
    behringerCheck: 'X32: 모니터 버스 SELECT → SOF 점등 → 빼기 위주 정리 → SOF 반드시 해제.',
    aiPrompt: '무대 웨지 모니터를 계속 올려달라고 하는데 이미 하울링 직전이에요. 어떻게 해결하면 좋을까요?',
    relatedSlug: 'm5-03',
  },
];
