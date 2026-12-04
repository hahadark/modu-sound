// 순수 TypeScript 모듈: src/ 프론트엔드와 functions/api/chat.ts (Cloudflare Pages Function) 모두에서 공유
// 33강 전체 목차·핵심 원리·베링거 콘솔 조작 경로 요약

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
[베링거 디지털 콘솔 핵심 조작 경로]
1. X32 / M32:
- 프리앰프/게인/48V/위상/HPF: 채널 SELECT → 좌측 Config/Preamp 섹션 (HA Gain 노브, 48V 버튼, Ø 위상반전, Low Cut 버튼+주파수 노브). 목표 입력 레벨: -18dBFS 평균(녹색 상단~노란색 첫 칸), 피크 -6dBFS 이하.
- EQ & RTA: 채널 SELECT → Equalizer 섹션 VIEW 버튼 → 4밴드 PEQ(Low/Lo-Mid/Hi-Mid/High) + RTA 버튼으로 실시간 스펙트럼 오버레이 확인.
- 컴프레서/게이트: 채널 SELECT → Gate 섹션(EXP2/EXP3 모드 권장, Range 10~15dB) / Dynamics 섹션(Comp: Threshold, Ratio 2.5:1~4:1, Attack 10~20ms, Release 80~150ms, GR 3~6dB 목표).
- 모니터 송출: 우측 Bus 1-8 레이어에서 해당 모니터 버스 SELECT → 중앙 Sends on Fader(SOF) 점등 → 좌측 채널 페이더 조절 → 작업 후 반드시 SOF 해제! 모니터 버스는 Config에서 Pre-Fader 설정.
- 하울링 제어: FX Rack(Slot 5~8)에 Dual GEQ 또는 TruEQ를 모니터/메인에 Insert 후 RTA로 튀는 주파수 확인 → 3~6dB 컷. 또는 채널 PEQ 높은 Q(6~8)로 좁게 컷.
- 온라인 송출: Mix Bus 11-12(Stereo Link, Post-Fader)로 Broadcast Bus 구성 → 출력 Out 1-16 또는 Card/Aux Out 할당 → FX Precision Limiter로 -14 LUFS 내외 안정화.
- 백업/안전: Scenes → Save → Utility → Export Show(USB). Recall Safe(Scenes → Safes)로 설교 채널/Routing 보호.
- 전원 시퀀스: 켤 때 [소스 → X32 → 앰프/스피커], 끌 때 [앰프/스피커 → X32(Setup→Shutdown) → 소스].

2. XR18 / X-Air (태블릿·PC 앱: X-Air Edit / Mixing Station):
- 내장 Wi-Fi AP 대신 외부 5GHz 공유기 Ethernet 연결 필수.
- 채널 탭 → Input(Gain/48V/Ø/Low Cut) → Gate → EQ(4밴드+RTA) → Comp → Sends(Pre/Post Bus 1~6) → Main.

3. Behringer WING:
- Source(물리 입력)와 Channel(믹싱 채널)이 분리된 구조. Routing → Sources에서 이름·아이콘·48V·게인 관리.
- 채널당 6밴드 EQ + 다양한 아날로그 복각 모델(EQ/Comp) 내장, 16 Stereo Bus + 4 Main Bus + 8 Matrix.
`;

export const CORE_AUDIO_KNOWLEDGE = `
[모두의 음향교실 핵심 원리 요약]
- 철학: 가장 좋은 음향은 회중이 음향을 의식하지 않고 말씀과 찬양에 집중하는 '보이지 않는 음향'.
- 안전: 전원 순서(켤 때 앰프 마지막, 끌 때 앰프 먼저), 48V 팬텀파워는 채널 Mute 후 인가/해제, 85dBSPL 이상 장시간 노출 주의.
- 주파수 대역 가이드:
  * 20~80Hz: 초저역(에어컨·발소리·마이크 진동 → 대부분 채널 HPF로 정리)
  * 100~250Hz: 따뜻함·두께(과하면 웅웅거림/부밍)
  * 250~500Hz: 먹먹함·상자 소리(보컬·피아노 마스킹 주범, 감산 EQ 핵심 구간)
  * 1kHz~4kHz: 자음 명료도·존재감(2.5~3.5kHz 설교 핵심, 과하면 귀 피로)
  * 5kHz~8kHz: 치찰음('스/쓰/치', 6kHz 부근 주의)
  * 8kHz~16kHz: 공기감·반짝임
- 데시벨(dB): +3dB=전력 2배, +6dB=음압/전압 2배, +10dB=체감 음량 2배. 디지털 0dBFS 절대 한계, -18dBFS 평균 권장. 역제곱 법칙: 거리 2배마다 -6dB.
- 청각·공간·디지털: 등청감 곡선(작게 틀면 저·고음 먼저 사라짐), 마스킹(겹치는 대역 양보), RT60(한국 교회 긴 잔향 대처), 위상 상쇄/콤 필터링(3:1 법칙, 미사용 마이크 뮤트), 48kHz/24bit 디지털 오디오.
`;

// 챗봇 답변 문체. functions/api/chat.ts 의 시스템 지시문에 넣는다.
export const ANSWER_STYLE_RULES = `
[답변 문체 규칙: reply, emergencyBanner, quickReplies, simulatorAction.label 에 모두 적용]
- 기술 매뉴얼 문체로 쓴다. 문장 종결은 평서 '-다'체(해라체)다. 예: "게인은 프리앰프의 증폭량이다." 존댓말('-니다', '-요', '-세요')을 쓰지 않는다. 사용자가 존댓말로 물어도 같다.
- 지시는 "~한다", "~하지 않는다", "~해야 한다"로 쓴다. 짧은 항목과 선택지는 명사형으로 끝내도 된다.
- 쓰지 않는 것: 인사말, 공감·격려·안심 문구, 감탄문, 수사 의문문, 비유·은유, 과장 형용사(완벽한, 놀라운, 강력한, 핵심적인), "단순히 ~가 아니라 ~이다" 식 대비, 이모지, 맺음 요약.
- 순서는 정의 → 원리 → 수치·조건 → 절차다. 한 문장에 한 가지 사실만 쓴다. 절차는 번호 목록, 조건과 값은 목록으로 쓴다.
- 단위, 수치, X32 메뉴 경로, 버튼 이름은 정확히 쓴다. 지식 베이스에 없는 수치나 메뉴를 지어내지 않는다.
`;

export function buildKnowledgeSummaryForPrompt(): string {
  const allLessonsList = PORTAL_LESSONS_INDEX.map(
    (l) => `- /lessons/${l.slug}: ${l.title} (${l.module})`,
  ).join('\n');

  return `${CORE_AUDIO_KNOWLEDGE}\n${BEHRINGER_QUICK_REFERENCE}\n[전체 33강 커리큘럼 (전 강의 공개·열람 가능)]\n${allLessonsList}\n\n[포털 주요 페이지 및 12종 인터랙티브 랩]\n- /lab: 인터랙티브 음향 랩 12종 전체 공개 (AI 자동 연동 지원: wave, db-distance, eq-lab, compressor-lab / 추가 실습: polar-pattern, signal-flow, gain-staging, gate-lab, reverb-lab, mix-balance, x32-console, feedback-trainer)\n- /glossary: 음향·베링거 통합 용어 사전 (120+ 용어)\n- /emergency: 방송실 응급실 (증상별 인터랙티브 진단 트리 + 전원 ON/OFF 순서 시뮬레이터 + 3초 응급처치)\n- /behringer: 베링거 실전 허브 (X32 가상 콘솔 트레이너 내장, X32/M32·XR18·WING 비교)\n- /checklist: 주일 예배 방송실 체크리스트 (A4 인쇄·브라우저 저장)\n- /curriculum: 7개 모듈 33강 전체 커리큘럼`;
}
