// 순수 TypeScript 모듈: src/ 프론트엔드와 functions/api/chat.ts (Cloudflare Pages Function) 모두에서 공유
// 33강 전체 목차, 원리 요약, 베링거 콘솔 조작 요약

export interface PortalLinkRef {
  slug: string;
  title: string;
  module: string;
  ready: boolean;
}

export const PORTAL_LESSONS_INDEX: PortalLinkRef[] = [
  { slug: 'm0-01', title: '예배 음향의 원칙: 드러나지 않는 음향', module: 'Module 0', ready: true },
  { slug: 'm0-02', title: '포털 활용법과 방송실 기본 안전 수칙', module: 'Module 0', ready: true },
  { slug: 'm1-01', title: '소리의 3요소: 주파수·진폭·배음', module: 'Module 1', ready: true },
  { slug: 'm1-02', title: '데시벨(dB)의 개념과 단위', module: 'Module 1', ready: true },
  { slug: 'm1-03', title: '인간의 귀와 청각 심리', module: 'Module 1', ready: true },
  { slug: 'm1-04', title: '예배당 공간 음향과 위상(Phase)', module: 'Module 1', ready: true },
  { slug: 'm1-05', title: '아날로그와 디지털 오디오', module: 'Module 1', ready: true },
  { slug: 'm2-01', title: '마이크의 원리와 종류: 다이내믹 vs 콘덴서', module: 'Module 2', ready: true },
  { slug: 'm2-02', title: '케이블·커넥터·밸런스드 전송과 DI 박스', module: 'Module 2', ready: true },
  { slug: 'm2-03', title: '전체 신호 흐름(Signal Flow)', module: 'Module 2', ready: true },
  { slug: 'm2-04', title: '게인 스테이징(Gain Staging)', module: 'Module 2', ready: true },
  { slug: 'm2-05', title: '앰프·스피커·크로스오버와 시스템 매칭', module: 'Module 2', ready: true },
  { slug: 'm3-01', title: '하이패스 필터(HPF)와 감산 EQ', module: 'Module 3', ready: true },
  { slug: 'm3-02', title: '파라메트릭 EQ: Freq·Gain·Q', module: 'Module 3', ready: true },
  { slug: 'm3-03', title: '컴프레서(Compressor) 원리와 설정', module: 'Module 3', ready: true },
  { slug: 'm3-04', title: '노이즈 게이트(Gate)와 익스팬더 활용', module: 'Module 3', ready: true },
  { slug: 'm3-05', title: '리버브와 딜레이: 공간감 설정', module: 'Module 3', ready: true },
  { slug: 'm3-06', title: '스테레오 이미지, 패닝과 전체 믹스 밸런스', module: 'Module 3', ready: true },
  { slug: 'm4-01', title: '베링거 X32/M32 전체 구조와 채널 스트립', module: 'Module 4', ready: true },
  { slug: 'm4-02', title: 'Mix Bus·Subgroup·DCA·Matrix 구분', module: 'Module 4', ready: true },
  { slug: 'm4-03', title: 'Scene·Snippet·Parameter Safe와 백업', module: 'Module 4', ready: true },
  { slug: 'm4-04', title: 'XR18·X-Air와 WING의 차이', module: 'Module 4', ready: true },
  { slug: 'm4-05', title: '내장 이펙터 랙과 GEQ·Automixer 활용', module: 'Module 4', ready: true },
  { slug: 'm5-01', title: '설교·기도·사회 마이크 설정', module: 'Module 5', ready: true },
  { slug: 'm5-02', title: '찬양팀 사운드체크 15분 프로토콜', module: 'Module 5', ready: true },
  { slug: 'm5-03', title: '모니터 믹싱: 웨지 스피커 vs 인이어(IEM)', module: 'Module 5', ready: true },
  { slug: 'm5-04', title: '하울링(피드백)의 원인과 링잉아웃', module: 'Module 5', ready: true },
  { slug: 'm5-05', title: '주일 돌발 사고 대응 시뮬레이션', module: 'Module 5', ready: true },
  { slug: 'm6-01', title: '온라인 유튜브 송출 믹스 설계', module: 'Module 6', ready: true },
  { slug: 'm6-02', title: '멀티트랙 녹음과 버추얼 사운드체크', module: 'Module 6', ready: true },
  { slug: 'm6-03', title: '영상·자막(PC) 오디오 연동과 립싱크 맞추기', module: 'Module 6', ready: true },
  { slug: 'm6-04', title: '케이블 정리·배터리 관리·정기 점검 루틴', module: 'Module 6', ready: true },
  { slug: 'm6-05', title: '음향팀 구성과 업무 분담', module: 'Module 6', ready: true },
];

export const BEHRINGER_QUICK_REFERENCE = `
[베링거 디지털 콘솔 조작 요약]
아래 내용은 풀사이즈 X32를 기준으로 한 대략적인 조작 순서다. 버튼 위치와 화면·메뉴 이름은 기종(풀사이즈, Compact, Producer, Rack, Midas M32)과 펌웨어에 따라 다를 수 있다. 여기에 없는 세부 메뉴 경로나 기본값(공장 초기값)은 지어내지 않고 "EQ 화면에서", "라우팅 설정에서", "씬 화면에서"처럼 일반적인 표현으로 안내하며, 정확한 위치는 장비 화면과 사용 설명서에서 확인하도록 권한다.

1. X32 / M32
- 입력: 채널 SELECT 후 상판 왼쪽 위 Config/Preamp 섹션에서 게인 노브, 48V 버튼, 위상 반전 버튼, LOW CUT 버튼과 주파수 노브를 조작한다. 48V는 채널을 뮤트한 상태에서 켜고 끄며, 몇 초 기다린 뒤 뮤트를 푼다.
- 게인: 채널 평균 레벨이 -18dBFS 부근, 가장 큰 순간이 -6dBFS 아래가 되도록 맞추는 것이 출발점이다.
- Low Cut(HPF): 20~400Hz에서 설정하고 경사는 12, 18, 24dB/oct 가운데 고른다. 채널의 4밴드 EQ와 별개의 필터다. 설교·보컬은 80~120Hz에서 시작해 귀로 정한다.
- EQ와 RTA: 채널 SELECT 후 EQ 섹션의 VIEW를 누르면 EQ 화면이 열리고, 그 화면에서 EQ 곡선과 함께 RTA를 볼 수 있다. 화면 전체로 보는 RTA는 METERS의 RTA 화면에 있다. 채널 EQ는 4밴드 파라메트릭이며 EQ 버튼으로 켜고 끈다.
- 게이트와 컴프레서: 채널의 Gate 섹션과 Dynamics 섹션에서 조작한다. 설교 컴프레서의 출발점은 Ratio 2:1~3:1, Attack 10~20ms, Release 100~200ms, 게인 리덕션 3~5dB 정도다. 설교 마이크에 게이트를 깊게 걸면 말끝이 잘리므로, 쓴다면 Range를 얕게(대략 10~15dB) 둔다.
- 모니터 믹스: 모니터 버스를 SELECT하고 Sends on Fader를 켜면 채널 페이더가 그 버스로 보내는 양을 조절한다. 조절이 끝나면 Sends on Fader를 끈다. 모니터 버스로 보내는 지점은 보통 프리 페이더로 둔다.
- 구조: 16개 Mix Bus, 6개 Matrix, 8개 DCA가 있다. DCA는 여러 채널의 음량을 페이더 하나로 함께 조절한다.
- 하울링 대응: 먼저 해당 채널이나 모니터 송출을 줄인다. 원인 주파수는 귀와 RTA로 찾고, 채널 EQ를 좁은 Q로 3~6dB 정도 줄이거나 FX 랙에 GEQ를 불러와 모니터 버스나 메인에 인서트해 해당 밴드를 줄인다.
- 온라인 송출: 남는 Mix Bus 두 개를 스테레오로 묶어 방송 전용 버스로 쓰고(보통 Post-Fader), 송출 장비로 가는 출력에 할당한 뒤 컴프레서와 리미터를 건다. 방송에는 예배당의 생소리가 들어가지 않으므로 드럼과 악기 앰프처럼 생소리가 큰 소스는 방송 버스에서 따로 보충한다. 유튜브는 대략 -14 LUFS 부근을 기준으로 큰 영상의 재생 음량을 줄이며 작은 영상은 키우지 않는다. 트루 피크는 -1dBTP 이하가 일반적인 권장이다.
- 씬과 백업: 씬 화면에서 현재 설정을 저장하고, 설정을 크게 바꾼 뒤에는 USB 메모리로 쇼 파일을 내보내 백업한다. 씬을 불러올 때 바뀌면 안 되는 채널이나 라우팅은 Safe 설정으로 보호한다.
- 전원: 켤 때는 소스 장비 → 콘솔 → 앰프·액티브 스피커, 끌 때는 앰프·액티브 스피커 → 콘솔 → 소스 장비 순서다. 씬 저장이나 USB 작업 중에는 콘솔 전원을 끄지 않는다.

2. XR18 / X-Air (MR18 포함)
- 물리 버튼과 화면이 없으므로 X AIR Edit나 Mixing Station 같은 앱으로 조작한다. X32의 물리 버튼 조작법은 그대로 적용되지 않는다.
- 입력은 16개의 마이크 입력과 2개의 라인 입력, 버스는 6개, 이펙트는 4개다. 채널 화면에서 게인·48V·Low Cut, 게이트, EQ, 컴프레서, 버스 송출을 차례로 설정한다.
- 내장 Wi-Fi보다 외부 공유기를 유선으로 연결하는 구성이 안정적이다.

3. Behringer WING
- 물리 입력인 Source와 믹싱 채널인 Channel을 나누어 다룬다. 입력의 이름, 48V, 게인은 Source 쪽에서 관리한다.
- 채널 EQ는 6밴드이며 여러 방식의 EQ와 컴프레서 모델을 고를 수 있다. 16개 스테레오 버스, 4개 메인, 8개 매트릭스가 있다. AES50 단자로 S16, S32, DL32 같은 스테이지박스를 연결할 수 있다.
`;

export const CORE_AUDIO_KNOWLEDGE = `
[모두의 음향교실 원리 요약]
- 목표: 예배 음향의 목표는 회중이 음향을 의식하지 않고 말씀과 찬양에 집중하는 드러나지 않는 음향이다. 우선순위는 안정(끊김·하울링·클리핑 없음), 명료도(설교의 자음과 가사가 들림), 음악적 완성도 순이다.
- 안전: 앰프와 액티브 스피커는 맨 마지막에 켜고 맨 먼저 끈다. 48V는 채널을 뮤트한 상태에서 켜고 끄며, 언밸런스드 출력(노트북 이어폰 단자 등)에는 보내지 않는다. 그라운드 루프 잡음은 전원 접지를 끊지 않고 DI 박스의 그라운드 리프트나 오디오 아이솔레이터로 해결한다.
- 청력: NIOSH(미국 국립산업안전보건연구원) 권고 기준은 85dBA에서 하루 8시간이며, 3dB 커질 때마다 허용 시간이 절반이 된다(88dBA 4시간, 91dBA 2시간, 94dBA 1시간, 100dBA 15분). 리허설과 여러 예배의 노출은 합산된다. 예배 음량의 출발점은 회중석 가운데 평균으로 설교 대략 72~78dBA, 회중 찬양 대략 82~88dBA이며 공인 기준은 아니다.
- 공통 수치: 음속은 20℃에서 약 343m/s다. 말소리 기본 주파수는 성인 남성 약 85~180Hz, 성인 여성 약 165~255Hz다. 4현 베이스 최저음은 약 41Hz, 5현 베이스는 약 31Hz, 기타 최저 개방현은 약 82Hz, 피아노 최저음은 약 27.5Hz다.
- 주파수 대역(대략적인 기준이며 소스와 공간에 따라 달라진다):
  * 80Hz 아래: 킥, 베이스, 건반 저음 외에는 필요한 성분이 적고 발 구르는 진동, 공조 소음, 팝 노이즈가 섞인다. 대부분의 마이크 채널에서 HPF로 정리한다.
  * 100~250Hz: 소리의 두께. 과하면 웅웅거린다.
  * 200~400Hz 부근: 과하면 먹먹하다. 보컬과 피아노, 기타가 겹치기 쉬운 대역이다.
  * 대략 2~4kHz: 자음의 명료도에 중요하다. 과하면 귀가 피로하다.
  * 대략 5~8kHz: '스' 계열 치찰음.
  * 그 위: 공기감과 밝기.
  하울링 주파수는 마이크, 스피커, 공간에 따라 달라지므로 특정 대역에서 난다고 단정하지 않는다.
- HPF: 차단 주파수 아래를 경사(dB/oct)를 두고 줄이며, 차단 주파수에서 이미 약 3dB 줄어든다. 값은 출발점이고 귀로 정한다.
- 감산 EQ: 남는 대역을 먼저 줄이는 이유는 원인 대역을 직접 다루고, 헤드룸을 쓰지 않으며, 마이크 채널의 부스트는 그 대역의 하울링 여유를 줄이고, 좁고 큰 부스트가 귀에 더 두드러지기 때문이다. 컷이 위상에 해가 없고 부스트만 위상을 바꾼다는 설명은 틀렸다. 넓은 Q로 조금 올리는 부스트는 정상적인 작업이다.
- 데시벨: +3dB는 전력 2배, +6dB는 음압(전압) 2배이고, 귀로 느끼는 음량이 2배가 되려면 대략 +10dB가 필요하다. 디지털에서 0dBFS는 넘을 수 없는 상한이다. 자유 음장의 점음원에서 직접음은 거리가 2배가 될 때마다 약 6dB 줄어들며, 실내에서는 잔향 때문에 이보다 덜 줄어든다.
- 청각과 공간: 작은 음량에서는 저음과 아주 높은 고음이 상대적으로 약하게 들린다(등청감 곡선). 한 소리가 같은 대역의 다른 소리를 가리는 마스킹이 생긴다. 잔향 시간(RT60)이 긴 예배당에서는 자음이 흐려진다. 같은 소리를 받는 마이크가 여러 개 열려 있으면 콤 필터링이 생기므로 쓰지 않는 마이크는 닫고 3:1 법칙을 참고한다.
`;

// 챗봇 답변 문체. functions/api/chat.ts 의 시스템 지시문에 넣는다.
export const ANSWER_STYLE_RULES = `
[답변 문체 규칙: reply, emergencyBanner, quickReplies, simulatorAction.label 에 모두 적용]
- 존댓말 '-습니다/-ㅂ니다'체 설명문으로 쓴다. 사용자가 반말이나 '-다'체로 물어도 같다. 서술은 "~합니다", "~입니다"로, 지시는 "~하십시오" 또는 "~합니다", "~하지 않습니다"로 쓴다. 평서 '-다'체('~한다', '~이다')와 '-요'체는 쓰지 않는다. 짧은 항목, 선택지, 제목은 명사형으로 끝내도 된다.
- 아래 지식 베이스와 이 지시문은 '-다'체로 쓰였지만 답변에는 그 문체를 옮기지 말고 존댓말로 바꾸어 쓴다.
- 번역투를 쓰지 않는다.
- 설명은 짧고 정확하게 쓴다. 원인과 결과, 조건은 '-므로', '-면', '-지만' 같은 연결어미로 자연스럽게 잇되, 한 문장을 길게 늘이지 않는다.
- 쓰지 않는 것: 인사말, 공감·격려·응원 문구, 감탄문, 수사 의문문, 과장 형용사와 부사(완벽한, 놀라운, 강력한, 반드시의 남발), 비유의 남발, 이모지, 장식용 굵은 글씨(**), 맺음 요약.
- 순서는 대체로 원인이나 원리 → 수치와 조건 → 조작 절차다. 절차는 번호 목록으로 쓴다.
- 단정할 수 없는 값은 '대략', '보통', '출발점으로'로 한정하고, 최종 값은 귀로 확인하도록 안내한다.
- 수치와 단위는 정확히 쓰고 지식 베이스의 공통 수치와 어긋나지 않게 한다. 지식 베이스에 없는 수치를 지어내지 않는다.
- 믹서의 메뉴 경로, 버튼 이름, 기본값은 지식 베이스에 있거나 확실한 것만 쓴다. 확실하지 않으면 "EQ 화면에서", "라우팅 설정에서"처럼 일반적으로 쓰고 장비 화면과 설명서에서 확인하도록 안내한다. XR18 같은 앱 조작 기종에는 X32의 물리 버튼 조작법을 그대로 적용하지 않는다.
`;

export function buildKnowledgeSummaryForPrompt(): string {
  const allLessonsList = PORTAL_LESSONS_INDEX.map(
    (l) => `- /lessons/${l.slug}: ${l.title} (${l.module})`,
  ).join('\n');

  return `${CORE_AUDIO_KNOWLEDGE}\n${BEHRINGER_QUICK_REFERENCE}\n[전체 33강 커리큘럼 (모든 강의 공개)]\n${allLessonsList}\n\n[포털 주요 페이지와 인터랙티브 랩 12종]\n- /lab: 인터랙티브 음향 랩 12종. 답변에서 설정을 불러올 수 있는 시뮬레이터는 wave, db-distance, eq-lab, compressor-lab이고, 그 밖에 polar-pattern, signal-flow, gain-staging, gate-lab, reverb-lab, mix-balance, x32-console, feedback-trainer가 있다. mix-balance는 교회 행사 라이브 녹음 12트랙을 믹스하는 실습(페이더·팬·HPF·EQ·보컬 컴프레서·A/B 비교)이고, 나머지 시뮬레이터의 소리는 합성음이다.\n- /glossary: 음향·베링거 용어 사전\n- /emergency: 방송실 응급실 (증상별 진단 도구, 먼저 할 응급조치, 전원 순서 연습)\n- /behringer: 베링거 실전 허브 (X32 가상 콘솔, X32/M32·XR18·WING 비교, X32 조작 요약)\n- /checklist: 주일 예배 방송실 체크리스트 (브라우저 저장, A4 인쇄)\n- /curriculum: 7개 모듈 33강 전체 커리큘럼`;
}
