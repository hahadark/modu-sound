export interface ChecklistItem {
  id: string;
  text: string;
  tip?: string;
  critical?: boolean;
}

export interface ChecklistSection {
  id: string;
  phase: string;
  timing: string;
  description: string;
  items: ChecklistItem[];
}

export const SUNDAY_CHECKLIST: ChecklistSection[] = [
  {
    id: 'power-on',
    phase: '1. 출근 및 전원 투입',
    timing: '예배 90분 전',
    description: '스피커를 보호하는 전원 순서를 지키고, 기본 Scene과 신호 동기화를 점검합니다.',
    items: [
      {
        id: 'p1',
        text: '전원 순서 준수: ① 무선 수신기·PC·스테이지박스 → ② 디지털 믹서(X32) → ③ 메인/모니터 앰프·스피커(가장 마지막)',
        tip: '켜기 전 앰프 볼륨이나 메인 페이더가 내려가 있는지 먼저 눈으로 확인하세요.',
        critical: true,
      },
      {
        id: 'p2',
        text: '주일 기본 Scene 불러오기 및 스테이지박스 AES50 연결 상태(초록불) 확인',
        tip: '어제 외부 팀이나 토요 모임이 믹서를 만졌을 수 있으므로 반드시 표준 Scene을 확인합니다.',
      },
      {
        id: 'p3',
        text: '무선 마이크(설교·사회·찬양) 배터리 잔량 확인 및 새 배터리/완충지 교체',
        tip: '잔량이 절반 이하라면 아끼지 말고 교체하세요. 송신기 Mute 스위치 위치도 확인합니다.',
        critical: true,
      },
      {
        id: 'p4',
        text: '강대상 구즈넥·성가대 등 콘덴서 마이크 48V 팬텀파워 인가 상태 확인 (반드시 Mute 상태에서 On)',
      },
      {
        id: 'p5',
        text: '예배당 배경음(BGM) 또는 테스트 음원으로 좌(L)·우(R) 메인 스피커 및 로비/유아실(Matrix) 출력 정상 여부 확인',
      },
    ],
  },
  {
    id: 'soundcheck',
    phase: '2. 사운드체크 및 예배 직전 점검',
    timing: '예배 60분 ~ 15분 전',
    description: '찬양팀 리허설을 평안하게 돕고, 설교·영상·유튜브 송출 라인을 최종 확인합니다.',
    items: [
      {
        id: 's1',
        text: '채널별 게인 스테이징 확인: 평소 말하기/연주 시 -18dBFS(녹색 상단~노란색 첫 칸), 최대 피크 -6dBFS 이하',
      },
      {
        id: 's2',
        text: '설교·사회·대표기도 마이크 위치 점검 및 테스트(직접 말하며 명료도·하울링 여유 확인)',
        critical: true,
      },
      {
        id: 's3',
        text: '찬양팀 모니터(웨지/인이어) 밸런스 조정 후 Sends on Fader 버튼이 꺼져 있는지 확인',
        tip: 'SOF가 켜진 채 예배에 들어가면 메인 조절하려다 모니터를 다 망가뜨리는 실수가 생깁니다.',
        critical: true,
      },
      {
        id: 's4',
        text: '영상/자막 PC(광고 영상·찬송 MR) 재생 테스트 및 60Hz 험 노이즈 여부 확인',
      },
      {
        id: 's5',
        text: '유튜브 온라인 송출 PC(OBS 등) 입력 오디오 레벨(-12 ~ -6dB 구간) 및 녹화/송출 상태 확인',
      },
      {
        id: 's6',
        text: '예배 시작 5분 전: Talkback 마이크 OFF 확인, 안 쓰는 채널 전체 Mute, 주보 순서지 옆에 배치',
        critical: true,
      },
    ],
  },
  {
    id: 'during-worship',
    phase: '3. 예배 진행 중 운용',
    timing: '예배 시작 ~ 축도',
    description: '화려한 조작보다 안정감과 집중을 지키는 ‘보이지 않는 음향’을 유지합니다.',
    items: [
      {
        id: 'w1',
        text: '순서 전환 시 쓰지 않는 마이크 즉시 Mute (강대상·사회·기도·찬양 마이크 중복 오픈 금지)',
        tip: '불필요한 마이크 1개만 닫아도 콤 필터링과 하울링 위험이 절반 가까이 줄어듭니다.',
      },
      {
        id: 'w2',
        text: '설교 시작 후 첫 1~2분간 목회자 컨디션과 발성 크기에 맞춰 페이더·EQ 미세 안정화',
      },
      {
        id: 'w3',
        text: '예배당 음압 수시 체크: 설교 72~78dBSPL, 찬양 82~88dBSPL 내외(장시간 90dB 초과 주의)',
      },
      {
        id: 'w4',
        text: '유튜브 방송 모니터링(헤드폰/스마트폰 확인): 송출 무음이나 한쪽 채널 치우침 여부 1회 이상 체크',
      },
    ],
  },
  {
    id: 'wrap-up',
    phase: '4. 예배 종료 및 안전한 마감',
    timing: '축도 후 15분',
    description: '장비 수명을 지키는 역순 전원 차단과 다음 주일을 위한 기록을 남깁니다.',
    items: [
      {
        id: 'e1',
        text: '유튜브 송출/녹화 종료 및 녹음 파일 정상 저장 여부 확인',
      },
      {
        id: 'e2',
        text: '오늘 개선된 세팅이 있다면 새 Scene으로 저장하고 특이사항(단선·잡음·배터리 부족)을 팀 노트에 기록',
      },
      {
        id: 'e3',
        text: '전원 차단 역순 준수: ① 메인/모니터 앰프·스피커(가장 먼저 OFF) → ② X32 Shutdown 후 전원 OFF → ③ 무선·스테이지박스·PC OFF',
        critical: true,
      },
      {
        id: 'e4',
        text: '무선 마이크 전원 끄기, 충전지 거치, 콘솔 먼지 덮개 덮기, 케이블 오버-언더(8자) 정리',
      },
    ],
  },
];
