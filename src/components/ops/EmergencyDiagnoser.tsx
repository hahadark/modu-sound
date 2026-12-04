import { useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  Award,
  BookOpen,
  CheckCircle2,
  Power,
  RotateCcw,
  ShieldAlert,
  Sparkles,
  Volume2,
  VolumeX,
  Wifi,
  Zap,
} from 'lucide-react';

type ActiveTab = 'diagnosis' | 'power';

interface DiagnosisOption {
  label: string;
  sub?: string;
  nextNodeId?: string;
  result?: DiagnosisResult;
}

interface DiagnosisNode {
  id: string;
  question: string;
  hint?: string;
  options: DiagnosisOption[];
}

interface DiagnosisResult {
  title: string;
  cause: string;
  x32Steps: string[];
  lessonHref: string;
  lessonTitle: string;
  aiPrompt: string;
}

interface SymptomFlow {
  id: string;
  label: string;
  badge: string;
  shortDesc: string;
  threeSecondBanner: string;
  startNodeId: string;
  nodes: Record<string, DiagnosisNode>;
}

const SYMPTOM_FLOWS: SymptomFlow[] = [
  {
    id: 'howling',
    label: '하울링(삐~/웅~)',
    badge: '최우선 응급',
    shortDesc: '스피커에서 날카로운 고음(삐~)이나 저음 공진(웅~)이 점점 커질 때',
    threeSecondBanner:
      '지금 즉시 의심 채널(또는 강대상/보컬 DCA) 페이더를 3~6dB 내리고, 사용하지 않는 마이크 채널을 Mute 하세요!',
    startNodeId: 'h-q1',
    nodes: {
      'h-q1': {
        id: 'h-q1',
        question: '1단계: 지금 울리는 하울링 소리는 어떤 음높이인가요?',
        hint: '소리 높이에 따라 원인 대역과 X32 조치 위치가 완전히 다릅니다.',
        options: [
          {
            label: '날카로운 고음 “삐—” 소리 (약 2kHz ~ 6kHz)',
            sub: '귀를 찌르듯 맑고 높은 톤으로 울림',
            nextNodeId: 'h-q2-high',
          },
          {
            label: '낮고 무거운 저음 “웅—” 소리 (약 100Hz ~ 300Hz)',
            sub: '예배당 바닥이나 벽이 울리듯 묵직하게 웅웅거림',
            nextNodeId: 'h-q2-low',
          },
        ],
      },
      'h-q2-high': {
        id: 'h-q2-high',
        question: '2단계: 어느 마이크/위치에서 주로 울리고 있나요?',
        options: [
          {
            label: '강대상 설교·기도·사회 마이크',
            sub: '콘덴서 구즈넥이나 핀/이어셋 마이크 착용 중',
            nextNodeId: 'h-q3-pulpit',
          },
          {
            label: '찬양팀 보컬 마이크 또는 무대 웨지 모니터',
            sub: '싱어가 무대에서 노래할 때 삐~ 소리가 남',
            result: {
              title: '무대 웨지 모니터 피드백 루프 (지향성·과다 전송)',
              cause:
                '보컬 마이크가 무대 웨지 모니터의 지향 각도(또는 메인 스피커 앞쪽)를 향해 있거나, 특정 모니터 버스로 너무 많은 양이 전송되어 2~4kHz 대역이 순환 증폭되고 있습니다.',
              x32Steps: [
                '울리는 보컬 채널 페이더를 3dB 내리거나, 해당 모니터 버스를 SELECT → Sends on Fader 켜고 문제 보컬 전송량을 -4dB 줄입니다.',
                '작업 후 반드시 중앙의 Sends on Fader 버튼을 꺼서 메인 믹스와 헷갈리지 않게 합니다.',
                'FX Rack Slot 5~8에 걸린 모니터용 Dual GEQ(31밴드)로 이동해 RTA에서 가장 뾰족한 주파수(보통 2.5k / 3.15k / 4kHz)를 -3 ~ -5dB 내립니다.',
                '찬양팀에게 마이크를 손으로 감싸지 말고(컵핑 금지), 모니터 스피커 정면에서 조금 비켜 서도록 안내합니다.',
              ],
              lessonHref: '/lessons/m5-04',
              lessonTitle: 'm5-04. 하울링(피드백)의 과학적 원인과 링잉아웃',
              aiPrompt:
                '찬양팀 보컬 마이크와 웨지 모니터 사이에서 날카로운 고음(삐~) 하울링이 발생합니다. X32에서 모니터 GEQ와 Sends on Fader로 즉시 잡는 법을 알려주세요.',
            },
          },
        ],
      },
      'h-q3-pulpit': {
        id: 'h-q3-pulpit',
        question: '3단계: 혹시 다른 마이크가 동시에 열려 있거나 이어셋/핀 마이크인가요?',
        options: [
          {
            label: '강대상 구즈넥 2개 이상 또는 사회·성가대 마이크가 같이 켜져 있음',
            result: {
              title: '복수 마이크 동시 오픈으로 인한 게인 여유 급감',
              cause:
                '열려 있는 마이크 수가 2배로 늘 때마다 하울링 한계(Gain Before Feedback)가 3dB씩 낮아지고, 콤 필터링까지 겹쳐 고음 피드백이 쉽게 터집니다.',
              x32Steps: [
                '현재 쓰지 않는 예비 구즈넥·사회·성가대 마이크 채널의 MUTE 버튼을 즉시 눌러 닫습니다.',
                '설교 채널을 SELECT → EQ VIEW → RTA를 켜고 솟아오른 주파수(보통 2~5kHz)를 PEQ Band 3/4에서 Q=6~8로 좁혀 -4dB 컷합니다.',
                '강대상 마이크를 여러 개 켜야 한다면 Ch 1~8에서 Automix(X 그룹)를 활성화해 말하는 마이크만 열리게 합니다.',
              ],
              lessonHref: '/lessons/m5-04',
              lessonTitle: 'm5-04. 하울링(피드백)의 과학적 원인과 링잉아웃',
              aiPrompt:
                '강대상 마이크 여러 개가 열린 상태에서 고음 하울링이 납니다. X32 RTA 컷과 Automixer 활용법을 알려주세요.',
            },
          },
          {
            label: '설교자 단독 핀/이어셋 마이크인데 본당 중앙·앞쪽에서 울림',
            result: {
              title: '무지향성/고감도 핀·이어셋 마이크의 메인 스피커 피드백',
              cause:
                '핀·이어셋 마이크는 입과 거리가 있거나 무지향성인 경우가 많아 메인 스피커 소리를 쉽게 다시 빨아들입니다. 특히 컴프레서 Make-up Gain이 높으면 쉴 때 주변음을 끌어올려 하울링이 심해집니다.',
              x32Steps: [
                '설교 채널 페이더를 3dB 내리고, Dynamics(컴프레서)의 Make-up Gain이 과도하게(+3dB 이상) 올라가 있다면 0~+2dB로 낮춥니다.',
                'Channel SELECT → EQ VIEW → RTA 활성화 후 가장 높이 튀는 고음 피크 1~2개만 Q=7 이상으로 좁게 -4~-6dB 깎습니다.',
                '예배 후 목회자 동선이 메인 스피커 앞쪽을 지나지 않도록 스피커 각도(Toe-in)와 마이크 위치를 점검합니다.',
              ],
              lessonHref: '/lessons/m5-01',
              lessonTitle: 'm5-01. 설교·기도·사회 마이크 최적화 실전',
              aiPrompt:
                '목사님 핀/이어셋 마이크에서 고음 하울링이 계속 발생합니다. 컴프레서 설정과 X32 PEQ 컷 기준을 알려주세요.',
            },
          },
        ],
      },
      'h-q2-low': {
        id: 'h-q2-low',
        question: '2단계: 저음 “웅—” 공진은 어느 소스에서 나오고 있나요?',
        options: [
          {
            label: '설교·보컬 마이크 (입 가까이 댈 때 웅웅거림)',
            result: {
              title: '근접 효과 + HPF(Low Cut) 미적용 저역 공진',
              cause:
                '지향성 마이크에 가까이 말할 때 100~250Hz 저음이 부풀어 오르는데, 하이패스 필터(HPF)가 꺼져 있으면 예배당 실내 공진 주파수와 맞물려 저음 하울링이 발생합니다.',
              x32Steps: [
                '해당 마이크 채널 SELECT → 좌측 상단 Preamp 섹션에서 Low Cut(HPF) 버튼을 켭니다.',
                'Low Cut 주파수 노브를 설교·보컬 기준 100Hz ~ 125Hz까지 올립니다.',
                '여전히 웅웅거리면 EQ VIEW에서 Band 1을 160~250Hz로 맞추고 Q=2.5~4로 -3~-5dB 감산합니다.',
              ],
              lessonHref: '/lessons/m3-01',
              lessonTitle: 'm3-01. 하이패스 필터(HPF)와 감산 EQ의 철학',
              aiPrompt:
                '마이크에서 웅— 하는 저음 공진 하울링이 납니다. X32에서 Low Cut(HPF)과 저중역 EQ를 어떻게 잡아야 하나요?',
            },
          },
          {
            label: '어쿠스틱 기타 또는 강대상 나무 울림',
            result: {
              title: '어쿠스틱 바디 공명(100~200Hz) 및 서브우퍼 회귀',
              cause:
                '통기타 울림통 공진 대역(110~180Hz)이 모니터 스피커나 서브우퍼를 통해 다시 기타 바디를 울리는 저역 피드백입니다.',
              x32Steps: [
                '어쿠스틱 기타 채널 Low Cut을 90~110Hz로 설정합니다.',
                'EQ 화면에서 RTA를 보며 웅— 하고 길게 뻗는 120~200Hz 막대를 찾아 Q=5~8의 좁은 노치로 -5~-8dB 깊게 깎아 줍니다.',
                '기타가 포함된 모니터 버스에서는 기타 채널 저음을 조금 더 줄이고, 가능하면 기타 사운드홀 커버(피드백 버스터)를 장착합니다.',
              ],
              lessonHref: '/lessons/m5-04',
              lessonTitle: 'm5-04. 하울링(피드백)의 과학적 원인과 링잉아웃',
              aiPrompt:
                '어쿠스틱 기타에서 저음 웅— 하울링이 멈추지 않습니다. X32 노치 EQ로 공진 주파수를 잡는 순서를 알려주세요.',
            },
          },
        ],
      },
    },
  },
  {
    id: 'no-sound',
    label: '소리가 전혀 안 나옴',
    badge: '신호 단절',
    shortDesc: '마이크에 말하거나 악기를 치는데 예배당에서 아무 소리도 나오지 않을 때',
    threeSecondBanner:
      '먼저 채널 MUTE 불빛, 우측 하단 MUTE GROUP, 소속 DCA 페이더/뮤트, 그리고 중앙 Sends on Fader 점등 여부를 3초 안에 확인하세요!',
    startNodeId: 'ns-q1',
    nodes: {
      'ns-q1': {
        id: 'ns-q1',
        question: '1단계: X32 해당 채널 상단의 녹색 신호 미터(LED)가 깜빡이나요?',
        hint: '소리가 믹서까지 들어오고 있는지, 무대 쪽에서 끊겼는지 1초 만에 가르는 핵심 질문입니다.',
        options: [
          {
            label: '예, 채널 미터는 움직이는데 스피커에서 소리가 안 나옴',
            sub: '믹서까지는 소리가 정상 입력됨',
            nextNodeId: 'ns-q2-in-ok',
          },
          {
            label: '아니요, 채널 입력 미터가 전혀 안 움직임 (완전 무반응)',
            sub: '마이크/악기 신호가 콘솔에 못 들어옴',
            nextNodeId: 'ns-q2-no-in',
          },
        ],
      },
      'ns-q2-in-ok': {
        id: 'ns-q2-in-ok',
        question: '2단계: X32 우측 상단 Main LR 출력 미터도 함께 움직이나요?',
        options: [
          {
            label: '아니요, 채널 미터만 뜨고 Main LR 미터는 깜깜함',
            result: {
              title: '믹서 내부 뮤트 · DCA · Main Bus 할당 · SOF 오류',
              cause:
                '신호는 프리앰프까지 정상 진입했으나, 채널 Mute, Mute Group, DCA Mute/페이더 내림, 혹은 Main LR(ST) 라우팅 해제로 출력 버스로 못 나가고 있습니다.',
              x32Steps: [
                '채널 하단 MUTE 버튼과 우측 하단 MUTE GROUP 1~6 중 빨간 불이 켜진 것이 있는지 확인해 해제합니다.',
                '우측 DCA 1~8 페이더 중 이 채널이 속한 DCA가 내려가 있거나 MUTE 되어 있지 않은지 확인합니다.',
                '채널 SELECT → 우측 Main Bus 섹션의 ST(Stereo Bus) 버튼이 켜져 있는지 확인합니다(꺼져 있으면 본당으로 안 나감!).',
                '중앙의 Sends on Fader 버튼이 깜빡이고 있다면 즉시 눌러 끄고, 본당 페이더가 올라가 있는지 확인합니다.',
              ],
              lessonHref: '/lessons/m5-05',
              lessonTitle: 'm5-05. 주일 돌발 사고 대응 시뮬레이션',
              aiPrompt:
                'X32 채널 입력 미터는 움직이는데 Main LR 출력 미터가 안 뜨고 소리가 안 나옵니다. 체크해야 할 라우팅/뮤트 항목을 순서대로 알려주세요.',
            },
          },
          {
            label: '예, Main LR 미터도 뜨는데 본당 스피커만 소리가 안 남',
            result: {
              title: '출력단 단절 (앰프 전원 · 스피커 · Matrix / Out 1-16)',
              cause:
                'X32 내부 믹스는 정상 출력 중입니다. X32 뒷면 출력 이후(Matrix 출력 뮤트, 파워앰프 전원/차단기, 스피커 보호 모드, 순차 전원기)가 끊겨 있습니다.',
              x32Steps: [
                '본당 스피커가 Matrix(MTX 1~2)를 통해 나가는 교회라면, Matrix 레이어에서 해당 MTX 페이더가 올라가고 MUTE가 풀려 있는지 확인합니다.',
                'X32 상단 Routing → Out 1-16 탭에서 메인 출력 포트(보통 Out 15/16 또는 S16 Out 7/8)가 Main L/R(또는 MTX)로 지정되어 있는지 확인합니다.',
                '앰프 랙으로 가서 순차 전원기 및 파워앰프 전원 불빛, Protect/Fault 빨간 불이 켜져 있지 않은지 확인합니다.',
              ],
              lessonHref: '/lessons/m5-05',
              lessonTitle: 'm5-05. 주일 돌발 사고 대응 시뮬레이션',
              aiPrompt:
                'X32 Main LR 미터는 정상적으로 뜨는데 본당 스피커에서 소리가 전혀 안 납니다. Matrix와 앰프 점검 순서를 알려주세요.',
            },
          },
        ],
      },
      'ns-q2-no-in': {
        id: 'ns-q2-no-in',
        question: '2단계: 소리가 안 들어오는 장비는 어떤 종류인가요?',
        options: [
          {
            label: '강대상 구즈넥 · 성가대 등 콘덴서 마이크 (유선)',
            result: {
              title: '48V 팬텀파워 OFF 또는 스테이지박스 패치/케이블 단선',
              cause:
                '콘덴서 마이크는 직류 48V 팬텀파워가 없으면 소리를 전혀 내지 못합니다. 또는 스테이지박스(S16/DL32) 포트 번호가 바뀐 경우입니다.',
              x32Steps: [
                '해당 채널을 먼저 MUTE 한 뒤, 채널 SELECT → Preamp 섹션의 +48V 불빛이 켜져 있는지 확인해 켭니다(2초 후 Unmute).',
                'X32 상단 화면의 AES50 A / B 표시등이 초록색인지 봅니다(빨간색이면 무대 스테이지박스 연결/전원 확인).',
                '여전히 미터가 안 뜨면 무대 마이크 스위치가 꺼져 있거나 케이블 단선·포트 오삽이므로 예비 케이블/옆 채널로 교체합니다.',
              ],
              lessonHref: '/lessons/m0-02',
              lessonTitle: 'm0-02. 이 포털 활용법과 방송실 기본 안전 수칙',
              aiPrompt:
                '강대상 콘덴서 마이크 신호가 X32 입력 미터에 아예 들어오지 않습니다. 48V와 스테이지박스 점검법을 알려주세요.',
            },
          },
          {
            label: '무선 마이크 또는 건반/노트북 (모든 채널 무반응 포함)',
            result: {
              title: '송신기 전원·Mute / 수신기 연결 / Input Routing Source 오류',
              cause:
                '무선 마이크 송신기 배터리 방전·내장 Mute 스위치, 수신기 출력 케이블 빠짐, 혹은 X32 Routing → Home에서 Local/AES50/Card 입력 소스가 잘못 지정되었습니다.',
              x32Steps: [
                '무선 마이크는 수신기 전면 패널의 AF(오디오) / RF(전파) 막대가 뜨는지 확인하고, 송신기 전원·배터리·Mute 스위치를 점검합니다.',
                '한 채널이 아니라 전체 입력이 안 들어온다면 X32 Routing → Inputs(Home) 탭에서 혹시 Card 1-32(Play)로 바뀌어 있지 않은지 확인해 Local/AES50으로 되돌립니다.',
                '건반/노트북은 본체 볼륨 노브와 DI 박스 연결(Pad/전원)을 확인합니다.',
              ],
              lessonHref: '/lessons/m6-02',
              lessonTitle: 'm6-02. 멀티트랙 녹음과 버추얼 사운드체크',
              aiPrompt:
                'X32에 입력 신호 미터가 전혀 뜨지 않습니다. 무선 수신기와 Routing Home(Local/AES50/Card) 점검법을 알려주세요.',
            },
          },
        ],
      },
    },
  },
  {
    id: 'hum-noise',
    label: '험(60Hz)/지직거림 잡음',
    badge: '노이즈·접지',
    shortDesc: '스피커에서 “웅~” 하는 전기 험이나 “지직/타닥” 잡음이 계속 날 때',
    threeSecondBanner:
      '의심 채널(노트북·영상 PC·건반·기타)을 하나씩 잠깐 MUTE 해 보며 어느 입력에서 잡음이 들어오는지 3초 만에 분리하세요!',
    startNodeId: 'hm-q1',
    nodes: {
      'hm-q1': {
        id: 'hm-q1',
        question: '1단계: 스피커에서 들리는 잡음은 어떤 소리인가요?',
        options: [
          {
            label: '낮고 일정하게 깔리는 “웅—” 소리 (60Hz 전기 험)',
            sub: '에어컨이나 변압기 소리처럼 일정한 저음 험',
            nextNodeId: 'hm-q2-60hz',
          },
          {
            label: '“지직/타닥” 찢어지거나 간헐적으로 튀는 잡음',
            sub: '말할 때 찢어지거나 불규칙하게 틱틱 튐',
            nextNodeId: 'hm-q2-crackle',
          },
        ],
      },
      'hm-q2-60hz': {
        id: 'hm-q2-60hz',
        question: '2단계: 노트북·건반·기타 채널을 Mute 하면 잡음이 멈추나요?',
        options: [
          {
            label: '예, 노트북(영상/자막 PC)이나 무대 악기 채널을 끄면 사라짐',
            result: {
              title: '전원 어댑터 그라운드 루프 (Ground Loop) 험 노이즈',
              cause:
                '노트북 전원 어댑터나 무대 악기 앰프가 믹서와 서로 다른 콘센트 접지를 타면서 60Hz 교류 전류 루프가 형성되었습니다. (절대 전원 플러그 접지 핀을 테이프로 막으면 안 됩니다!)',
              x32Steps: [
                '급한 예배 중이라면 노트북 전원 어댑터를 잠시 빼고 배터리 모드로 돌려 험이 즉시 사라지는지 확인합니다(임시 응급조치).',
                '해당 PC/건반에 연결된 DI 박스의 GND LIFT(Ground Lift) 스위치를 눌러 접지 루프를 끊습니다.',
                '노트북 3.5mm 케이블을 믹서에 직접 꽂았다면 X32에서 +48V가 켜져 있지 않은지 즉시 확인해 끕니다.',
                '예배 후 3.5mm 직결 대신 USB 오디오 인터페이스 또는 절연 트랜스(오디오 아이솔레이터)/스테레오 DI로 교체합니다.',
              ],
              lessonHref: '/lessons/m6-03',
              lessonTitle: 'm6-03. 영상·자막(PC) 오디오 연동과 립싱크 맞추기',
              aiPrompt:
                '노트북/영상 PC를 연결하면 60Hz 웅~ 험 노이즈가 납니다. 안전하게 접지 루프를 해결하는 DI/오디오 인터페이스 구성법을 알려주세요.',
            },
          },
          {
            label: '아니요, 모든 입력 채널을 다 Mute 해도 본당 스피커가 웅— 함',
            result: {
              title: '콘솔 이후 출력 케이블 간섭 또는 조명 디머/전원 계통 혼선',
              cause:
                '입력 채널이 아니라 X32 출력(XLR)에서 파워앰프 사이의 긴 언밸런스/불량 케이블, 혹은 조명 전력선과 오디오 선이 나란히 지나가며 유도된 험입니다.',
              x32Steps: [
                'X32 Main LR 페이더를 끝까지(-∞) 내려 봅니다. 그래도 웅— 하면 믹서 뒷면 출력 케이블이나 앰프 자체 문제입니다.',
                '음향 랙과 무대 조명(디머) 전원이 같은 멀티탭/분전함에 물려 있다면 전원 계통을 분리합니다.',
                'X32 출력→앰프 간 XLR 케이블의 1번 핀(쉴드/접지) 단선 여부를 예비 케이블로 교체 테스트합니다.',
              ],
              lessonHref: '/lessons/m0-02',
              lessonTitle: 'm0-02. 이 포털 활용법과 방송실 기본 안전 수칙',
              aiPrompt:
                '모든 입력 채널을 Mute 해도 스피커에서 웅~ 60Hz 험 소리가 납니다. 출력단과 전원 계통 점검 방법을 알려주세요.',
            },
          },
        ],
      },
      'hm-q2-crackle': {
        id: 'hm-q2-crackle',
        question: '2단계: “지직/타닥” 잡음은 언제 나타나나요?',
        options: [
          {
            label: '크게 말하거나 연주할 때만 찢어지고 빨간 CLIP 불이 뜸',
            result: {
              title: '디지털 입력 클리핑 (HA Gain 또는 무선 송신기 과입력)',
              cause:
                '신호가 디지털 최대 천장인 0dBFS를 넘어 파형이 잘리고 있습니다. 페이더가 아니라 프리앰프 입력 게인이 너무 큽니다.',
              x32Steps: [
                '빨간 CLIP 불이 깜빡이는 채널을 SELECT → 좌측 상단 HA GAIN 노브를 반시계 방향으로 3~6dB 줄입니다.',
                '채널 미터가 평소 -18dBFS(녹색 상단), 최대 피크 -6dBFS(노란색) 안에 머물도록 맞춥니다.',
                'X32 게인을 줄였는데도 찢어진다면 무선 마이크 송신기/수신기의 자체 Gain(Sensitivity)을 1~2단계 낮춥니다.',
              ],
              lessonHref: '/lessons/m1-05',
              lessonTitle: 'm1-05. 아날로그와 디지털 오디오',
              aiPrompt:
                '크게 설교하거나 노래할 때 소리가 찌지직 찢어집니다. X32 HA Gain과 무선 송신기 게인 조절법을 알려주세요.',
            },
          },
          {
            label: '말하지 않을 때도 불규칙하게 “타닥! 틱!” 튀거나 지직거림',
            result: {
              title: 'AES50 클럭 동기화 오류(비차폐 랜선) 또는 XLR 단자 접촉 불량',
              cause:
                'X32와 스테이지박스(S16/DL32)를 연결하는 랜선이 비차폐(UTP)이면 정전기나 노이즈로 디지털 클럭이 흔들려 큰 “타닥!” 잡음이 터집니다. 또는 케이블 납땜이 떨어지기 직전입니다.',
              x32Steps: [
                'X32 상단 화면의 AES50 A/B 상태 표시가 초록불에서 잠깐씩 주황/빨강으로 변하는지 확인합니다.',
                'Setup → Config에서 Synchronization(클럭 소스)이 Internal(48kHz)로 올바르게 고정되어 있는지 확인합니다(스테이지박스 연결 시 믹서가 Master).',
                'AES50 케이블은 반드시 양쪽 쉴드 처리된 STP CAT5e + EtherCON 케이블로 교체하고, 흔들면 지직거리는 마이크 케이블은 즉시 빼둡니다.',
              ],
              lessonHref: '/lessons/m1-05',
              lessonTitle: 'm1-05. 아날로그와 디지털 오디오',
              aiPrompt:
                '가만히 있어도 스피커에서 타닥/틱 디지털 노이즈가 튑니다. X32 AES50 클럭 동기화와 케이블 점검 방법을 알려주세요.',
            },
          },
        ],
      },
    },
  },
  {
    id: 'youtube-bad',
    label: '유튜브 방송 소리가 이상함(작음/울림/끊김)',
    badge: '온라인 송출',
    shortDesc: '본당은 괜찮은데 유튜브 방송 소리가 너무 작거나, 에코처럼 울리거나, 입이 안 맞을 때',
    threeSecondBanner:
      '먼저 송출 PC(OBS 등) 오디오 미터가 -30dB 아래(너무 작음)인지 빨간색(클립)인지 확인하고, 방송 전용 Bus 마스터를 조정하세요!',
    startNodeId: 'yt-q1',
    nodes: {
      'yt-q1': {
        id: 'yt-q1',
        question: '1단계: 유튜브 온라인 방송에서 어떤 증상이 나타나고 있나요?',
        options: [
          {
            label: '소리가 너무 작거나, 설교·보컬이 반주에 묻혀 잘 안 들림',
            nextNodeId: 'yt-q2-balance',
          },
          {
            label: '소리가 두 번 울림(에코), 찢어짐, 또는 화면과 입이 안 맞음',
            nextNodeId: 'yt-q2-sync',
          },
        ],
      },
      'yt-q2-balance': {
        id: 'yt-q2-balance',
        question: '2단계: 현재 유튜브로 가는 오디오 신호는 X32에서 어떻게 만들고 있나요?',
        options: [
          {
            label: '본당 Main LR을 그대로 Matrix/Aux로 복사해서 내보냄',
            result: {
              title: 'FOH와 온라인 방송 믹스의 구조적 차이 (생소리 누락)',
              cause:
                '예배당에서는 드럼과 기타 앰프의 생소리가 크게 울려 믹서에서 악기를 적게 열지만, 유튜브에는 오직 마이크·라인 신호만 들어가므로 본당과 완전히 다른 밸런스(악기 실종 또는 보컬 묻힘)가 됩니다.',
              x32Steps: [
                'X32 Mix Bus 11-12(예시)를 Stereo Link하고 Config에서 Post-Fader로 설정해 전용 Broadcast Bus를 만듭니다.',
                '모든 채널을 Broadcast Bus로 보내되(Sends on Fader), 본당 생소리가 큰 드럼·기타·앰비언스 마이크는 방송 버스에 +3~+6dB 더 보냅니다.',
                '설교와 인도자 보컬은 온라인에서 가장 잘 들리도록 본당보다 2~3dB 앞세워 믹스합니다.',
              ],
              lessonHref: '/lessons/m6-01',
              lessonTitle: 'm6-01. 온라인 유튜브 송출 믹스 설계',
              aiPrompt:
                '본당 Main LR을 그대로 유튜브로 보냈더니 소리가 너무 이상합니다. X32에서 Post-Fader 전용 Broadcast Bus 세팅하는 법을 단계별로 알려주세요.',
            },
          },
          {
            label: '전용 방송 버스를 쓰는데 전체 음량이 너무 작고 기복이 큼',
            result: {
              title: '유튜브 권장 음량(-14 LUFS) 미달 및 리미터 미적용',
              cause:
                '본당은 다이나믹 레인지가 커서 설교 때 -28 LUFS까지 떨어지기 쉽습니다. 온라인 시청자는 스마트폰 작은 스피커로 듣기 때문에 버스 컴프레서와 리미터로 평균 음량을 끌어올려야 합니다.',
              x32Steps: [
                'Broadcast Bus를 SELECT → Dynamics(컴프레서) 켜기 → Ratio 2.5:1~3:1, Threshold를 조절해 찬양/설교 시 GR 3~5dB가 걸리게 합니다.',
                'FX Rack Slot 5~8 중 하나에 Precision Limiter를 불러와 Broadcast Bus에 Insert 합니다(Out Gain으로 음량을 올리고 Ceiling/Output은 -1dB 유지).',
                'OBS 오디오 미터가 평소 노란색 구간(-18 ~ -10dBFS), 최대 피크 -3dBFS 이내에 오도록 마스터와 인터페이스 게인을 맞춥니다.',
              ],
              lessonHref: '/lessons/m6-01',
              lessonTitle: 'm6-01. 온라인 유튜브 송출 믹스 설계',
              aiPrompt:
                '유튜브 방송 음량이 너무 작아서 스마트폰 볼륨을 끝까지 올려야 들립니다. X32 Precision Limiter로 -14 LUFS 맞추는 법 알려주세요.',
            },
          },
        ],
      },
      'yt-q2-sync': {
        id: 'yt-q2-sync',
        question: '2단계: 구체적으로 어떤 이상 증상인가요?',
        options: [
          {
            label: '목소리가 두 번 겹쳐 울리거나(에코) 지지직 찢어짐',
            result: {
              title: 'OBS 중복 입력(캠코더 마이크/데스크톱 오디오) 또는 게인 클리핑',
              cause:
                '송출 PC(OBS)에 오디오 인터페이스 입력 외에 웹캠·캡처보드 HDMI 오디오나 데스크톱 오디오가 동시에 열려 있으면 시차가 있는 두 소리가 겹쳐 동굴처럼 울립니다.',
              x32Steps: [
                'OBS 오디오 믹서에서 실제 믹서 오디오 인터페이스(또는 X-USB) 채널 1개만 남기고, 캡처보드 HDMI 오디오·웹캠 마이크·데스크톱 오디오는 모두 음소거(Mute)합니다.',
                '소리가 찢어진다면 오디오 인터페이스 입력 게인이 너무 크거나 X32 출력(+4dBu 라인 레벨)이 PC 마이크 단자(Mic Level)에 잘못 꽂힌 것입니다.',
                'OBS 오디오 입력이 모노 한쪽만 나오면 X32 방송 Bus가 Stereo Link 되어 있는지와 케이블 2채널(L/R) 연결을 점검합니다.',
              ],
              lessonHref: '/lessons/m6-03',
              lessonTitle: 'm6-03. 영상·자막(PC) 오디오 연동과 립싱크 맞추기',
              aiPrompt:
                '유튜브 방송 소리가 두 번 겹쳐 에코처럼 울리거나 한쪽만 나오고 찢어집니다. OBS와 X32 점검 순서를 알려주세요.',
            },
          },
          {
            label: '소리는 깨끗한데 설교자 입 모양과 소리가 안 맞음 (립싱크 오차)',
            result: {
              title: '카메라·비디오 스위처 영상 처리 지연 (Audio 앞서감)',
              cause:
                '카메라와 ATEM 스위처·캡처보드는 영상을 인코딩하느라 보통 60~150ms(약 2~5프레임) 늦게 도착하는 반면, 오디오는 거의 0ms로 먼저 도착해 소리가 입보다 빨라집니다.',
              x32Steps: [
                '방송실 스마트폰이나 녹화 파일로 손뼉 치는 장면을 찍어 소리가 얼마나 빠른지(보통 80~120ms) 확인합니다.',
                'X32에서 방송용 출력 포트(Routing → Out 1-16 또는 Aux Out)의 Delay를 켜고 60~120ms를 주거나, OBS 오디오 고급 속성에서 Sync Offset(ms)을 입력합니다.',
                '주의: X32 본당 Main LR 출력에는 딜레이를 걸지 말고, 반드시 방송용 출력 포트에만 걸어야 본당 싱크가 안 틀어집니다!',
              ],
              lessonHref: '/lessons/m6-03',
              lessonTitle: 'm6-03. 영상·자막(PC) 오디오 연동과 립싱크 맞추기',
              aiPrompt:
                '유튜브 방송에서 설교자 입 모양보다 소리가 먼저 나옵니다. X32 출력 딜레이(ms)와 OBS Sync Offset으로 립싱크 맞추는 법 알려주세요.',
            },
          },
        ],
      },
    },
  },
  {
    id: 'wireless-drop',
    label: '무선마이크 끊김·혼선',
    badge: '무선 RF',
    shortDesc: '예배 중 무선 마이크가 뚝뚝 끊기거나 칙칙거리고 다른 채널과 섞일 때',
    threeSecondBanner:
      '즉시 예비 유선(또는 다른 채널) 마이크를 준비하고, 수신기 전면의 RF(안테나) 게이지와 송신기 배터리 잔량을 확인하세요!',
    startNodeId: 'wl-q1',
    nodes: {
      'wl-q1': {
        id: 'wl-q1',
        question: '1단계: 무선 마이크에서 어떤 현상이 발생하고 있나요?',
        options: [
          {
            label: '소리가 뚝뚝 끊기거나 “칙—” 하는 치찰 잡음(드롭아웃)이 남',
            nextNodeId: 'wl-q2-drop',
          },
          {
            label: '다른 마이크 소리가 섞이거나, 켜면 갑자기 엉뚱한 소음이 남',
            result: {
              title: '주파수 혼선(동일 채널 중복) 또는 2.4GHz Wi-Fi 대역 간섭',
              cause:
                '두 대 이상의 무선 마이크가 같은 주파수(또는 상호변조 간섭 대역)에 맞춰져 있거나, 2.4GHz 무선 마이크가 예배당 Wi-Fi 공유기와 충돌하고 있습니다.',
              x32Steps: [
                '현재 안 쓰는 무선 마이크 중 같은 주파수 그룹을 쓰는 송신기가 켜져 있는지 즉시 확인해 끕니다.',
                '수신기 메뉴에서 Scan(빈 주파수 자동 탐색)을 실행해 깨끗한 채널을 찾은 뒤, 송신기 적외선 창을 수신기 IR Sync에 대고 동기화합니다.',
                '예배 중이라면 혼선 마이크를 MUTE 하고 예비 유선 마이크(또는 정상 동작 중인 다른 대역 무선 마이크)로 즉시 교체합니다.',
              ],
              lessonHref: '/lessons/m6-04',
              lessonTitle: 'm6-04. 케이블 정리·배터리 관리·정기 점검 루틴',
              aiPrompt:
                '무선 마이크 두 대가 서로 혼선되거나 와이파이와 겹쳐 소리가 섞입니다. 수신기 주파수 스캔과 채널 분리 원칙을 알려주세요.',
            },
          },
        ],
      },
      'wl-q2-drop': {
        id: 'wl-q2-drop',
        question: '2단계: 수신기 화면의 RF(안테나) 신호 막대는 어떤 상태인가요?',
        options: [
          {
            label: 'RF 막대가 1~2칸으로 낮거나, 설교자가 움직일 때 뚝 떨어짐',
            result: {
              title: '안테나 가시선(Line of Sight) 차폐 및 거리 초과',
              cause:
                '무선 수신기가 방송실 철제 랙 안쪽이나 벽 뒤에 숨어 있으면 전파가 사람 몸과 콘크리트 벽에 막혀 끊깁니다. 2.4GHz 디지털 무선은 특히 인체·벽 차폐에 민감합니다.',
              x32Steps: [
                '긴급 상황이면 수신기 안테나 두 개를 45도 V자 모양으로 세우고, 방송실 창문 쪽이나 랙 바깥쪽 높은 곳으로 빼내 무대가 직접 보이게 합니다.',
                '송신기(핸드 마이크 하단 안테나 부위)를 손으로 꽉 쥐거나 바디팩 안테나를 구부리지 않도록 안내합니다.',
                '예배 후 안테나 연장 케이블(BNC)이나 지향성 패들 안테나를 사용해 무대 쪽으로 안테나를 빼두는 구조를 점검합니다.',
              ],
              lessonHref: '/lessons/m5-05',
              lessonTitle: 'm5-05. 주일 돌발 사고 대응 시뮬레이션',
              aiPrompt:
                '설교자 무선 마이크 RF 신호가 자꾸 떨어지며 뚝뚝 끊깁니다. 수신기 안테나 배치와 긴급 대처법을 알려주세요.',
            },
          },
          {
            label: 'RF는 꽉 차 있는데도 소리가 끊기고 송신기 화면이 깜빡임',
            result: {
              title: '배터리 전압 저하 (충전지 노후) 또는 마이크 캡슐/케이블 단선',
              cause:
                '저가 일반 배터리나 수명이 다한 니켈수소 충전지(1.2V)는 잔량 표시가 남아 있어도 출력 전력이 떨어지며 순간적으로 전원이 꺼졌다 켜지는 현상이 생깁니다.',
              x32Steps: [
                '즉시 예비 마이크를 올리고, 해당 송신기의 배터리를 새 알카라인(1.5V) 또는 완충된 정품 에네루프로 교체합니다.',
                '바디팩형(핀/이어셋)이라면 3핀/4핀 미니 XLR 잭을 살짝 흔들었을 때 소리가 끊기는지 확인합니다(단선 징후).',
                'X32 해당 채널을 SELECT → Preamp/Gate가 과도하게 걸려 작은 목소리 끝이 잘리는 것은 아닌지도 함께 확인합니다(필요 시 Gate OFF).',
              ],
              lessonHref: '/lessons/m6-04',
              lessonTitle: 'm6-04. 케이블 정리·배터리 관리·정기 점검 루틴',
              aiPrompt:
                '무선 마이크 RF는 정상인데 소리가 끊기며 송신기가 깜빡입니다. 배터리 전압 기준과 바디팩 점검법을 알려주세요.',
            },
          },
        ],
      },
    },
  },
];

interface PowerDevice {
  id: string;
  stepOrderOn: number;
  name: string;
  role: string;
  detail: string;
}

const POWER_DEVICES: PowerDevice[] = [
  {
    id: 'source',
    stepOrderOn: 1,
    name: '1. 무선 수신기 / 악기·PC',
    role: '입력 소스 (Input)',
    detail: '무선마이크 수신기, 스테이지박스, 건반·영상 PC',
  },
  {
    id: 'mixer',
    stepOrderOn: 2,
    name: '2. 믹싱 콘솔 X32',
    role: '중앙 믹서 (Console)',
    detail: 'OS 부팅 완료 및 주일 기본 Scene 로드',
  },
  {
    id: 'dsp',
    stepOrderOn: 3,
    name: '3. 외부 프로세서 / DSP',
    role: '시스템 프로세싱',
    detail: '크로스오버, 시스템 EQ, 딜레이 프로세서',
  },
  {
    id: 'amp',
    stepOrderOn: 4,
    name: '4. 파워앰프 / 액티브 스피커',
    role: '고출력 증폭부',
    detail: '본당·모니터 앰프 (가장 높은 전압 증폭)',
  },
  {
    id: 'speaker',
    stepOrderOn: 5,
    name: '5. 메인 스피커',
    role: '최종 출력 확인',
    detail: '스피커 출력 뮤트 해제 및 테스트 음원 체크',
  },
];

export default function EmergencyDiagnoser() {
  const [activeTab, setActiveTab] = useState<ActiveTab>('diagnosis');

  // 탭 1 상태
  const [selectedSymptomId, setSelectedSymptomId] = useState<string>('howling');
  const [history, setHistory] = useState<Array<{ nodeId: string; pickedLabel: string }>>([]);
  const [currentNodeId, setCurrentNodeId] = useState<string>('h-q1');
  const [finalResult, setFinalResult] = useState<DiagnosisResult | null>(null);

  // 탭 2 상태 (전원 시뮬레이터)
  const [powerMode, setPowerMode] = useState<'on' | 'off'>('on');
  const [deviceStates, setDeviceStates] = useState<Record<string, boolean>>({
    source: false,
    mixer: false,
    dsp: false,
    amp: false,
    speaker: false,
  });
  const [powerAlert, setPowerAlert] = useState<{
    type: 'danger' | 'warn' | 'success';
    headline: string;
    message: string;
  } | null>(null);
  const [mistakes, setMistakes] = useState(0);
  const [completedBadge, setCompletedBadge] = useState<'on' | 'off' | null>(null);

  const activeFlow = useMemo(
    () => SYMPTOM_FLOWS.find((s) => s.id === selectedSymptomId) || SYMPTOM_FLOWS[0],
    [selectedSymptomId],
  );

  const handleSelectSymptom = (id: string) => {
    const flow = SYMPTOM_FLOWS.find((s) => s.id === id);
    if (!flow) return;
    setSelectedSymptomId(id);
    setHistory([]);
    setCurrentNodeId(flow.startNodeId);
    setFinalResult(null);
  };

  const handlePickOption = (opt: DiagnosisOption) => {
    setHistory((prev) => [...prev, { nodeId: currentNodeId, pickedLabel: opt.label }]);
    if (opt.result) {
      setFinalResult(opt.result);
    } else if (opt.nextNodeId) {
      setCurrentNodeId(opt.nextNodeId);
    }
  };

  const handleStepBack = () => {
    if (history.length === 0) return;
    const prevItem = history[history.length - 1];
    setHistory((prev) => prev.slice(0, -1));
    setCurrentNodeId(prevItem.nodeId);
    setFinalResult(null);
  };

  const handleResetTree = () => {
    setHistory([]);
    setCurrentNodeId(activeFlow.startNodeId);
    setFinalResult(null);
  };

  const handleAskAi = (prompt: string) => {
    window.dispatchEvent(
      new CustomEvent('modu-sound:ask-ai', {
        detail: { mode: 'emergency', prompt },
      }),
    );
  };

  // 전원 시뮬레이터 모드 전환
  const switchPowerMode = (mode: 'on' | 'off') => {
    setPowerMode(mode);
    const initial = mode === 'on' ? false : true;
    setDeviceStates({
      source: initial,
      mixer: initial,
      dsp: initial,
      amp: initial,
      speaker: initial,
    });
    setPowerAlert(null);
    setMistakes(0);
    setCompletedBadge(null);
  };

  const handleToggleDevice = (device: PowerDevice) => {
    if (completedBadge === powerMode) return;

    const currentIsOn = deviceStates[device.id];

    if (powerMode === 'on') {
      if (currentIsOn) return;
      const expectedNext = POWER_DEVICES.find((d) => !deviceStates[d.id]);
      if (expectedNext && expectedNext.id !== device.id) {
        setMistakes((m) => m + 1);
        const isAmpOrSpeaker = device.id === 'amp' || device.id === 'speaker';
        setPowerAlert({
          type: isAmpOrSpeaker ? 'danger' : 'warn',
          headline: isAmpOrSpeaker
            ? '💥 퍽! 스피커 트위터 손상 위험!'
            : '⚠️ 순서가 잘못되었습니다! 신호 흐름대로 켜야 합니다.',
          message: isAmpOrSpeaker
            ? `${device.name}를 ${expectedNext.name}보다 먼저 켜면, 앞단 장비가 부팅·초기화될 때 내보내는 전기적 충격 펄스(Transient)가 앰프에서 수백 배로 증폭되어 스피커 고음 트위터를 태울 수 있습니다!`
            : `켤 때는 반드시 신호가 시작되는 순서대로 켜야 합니다. 지금은 먼저 [${expectedNext.name}]의 전원을 켜 주세요.`,
        });
        return;
      }

      const nextStates = { ...deviceStates, [device.id]: true };
      setDeviceStates(nextStates);
      setPowerAlert(null);

      if (POWER_DEVICES.every((d) => nextStates[d.id])) {
        setCompletedBadge('on');
        setPowerAlert({
          type: 'success',
          headline: '✅ 전원 ON 시퀀스 완벽 완료!',
          message:
            '입력 소스 → 믹싱 콘솔 X32 → 외부 DSP → 파워앰프 → 메인 스피커 순서로 안전하게 켰습니다. 이제 “끌 때 (Power OFF)”도 연습해 보세요!',
        });
      }
    } else {
      // Power OFF mode: reverse order (speaker -> amp -> dsp -> mixer -> source)
      if (!currentIsOn) return;
      const reverseDevices = [...POWER_DEVICES].reverse();
      const expectedNext = reverseDevices.find((d) => deviceStates[d.id]);
      if (expectedNext && expectedNext.id !== device.id) {
        setMistakes((m) => m + 1);
        const isUpstreamOffEarly =
          (device.id === 'mixer' || device.id === 'dsp' || device.id === 'source') &&
          (deviceStates.amp || deviceStates.speaker);
        setPowerAlert({
          type: isUpstreamOffEarly ? 'danger' : 'warn',
          headline: isUpstreamOffEarly
            ? '💥 퍽! 스피커 트위터 손상 위험!'
            : '⚠️ 끄는 순서가 잘못되었습니다! 역순을 지켜주세요.',
          message: isUpstreamOffEarly
            ? `파워앰프와 스피커가 아직 켜져 있는데 [${device.name}] 전원을 먼저 끄면, 종료 시 발생하는 강력한 팝 노이즈(“퍽!”)가 그대로 증폭되어 스피커 유닛을 손상시킵니다!`
            : `끌 때는 켤 때의 정반대 역순입니다. 지금은 먼저 [${expectedNext.name}]부터 전원을 내려 주세요.`,
        });
        return;
      }

      const nextStates = { ...deviceStates, [device.id]: false };
      setDeviceStates(nextStates);
      setPowerAlert(null);

      if (POWER_DEVICES.every((d) => !nextStates[d.id])) {
        setCompletedBadge('off');
        setPowerAlert({
          type: 'success',
          headline: '✅ 전원 OFF 역순 차단 완벽 완료!',
          message:
            '스피커·파워앰프를 가장 먼저 차단하고 믹서 Shutdown → 입력 소스 순으로 안전하게 종료했습니다.',
        });
      }
    }
  };

  const currentNode = activeFlow.nodes[currentNodeId];
  const onCount = POWER_DEVICES.filter((d) => deviceStates[d.id]).length;

  return (
    <section className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4 sm:p-6 shadow-xs">
      {/* 상단 탭 전환 */}
      <div className="mb-6 flex flex-col gap-3 border-b border-[var(--border)] pb-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <span className="font-mono-num text-[11px] font-bold tracking-wider text-[var(--danger)] uppercase">
            INTERACTIVE OPS LAB · FIELD EMERGENCY
          </span>
          <h2 className="m-0 mt-0.5 text-xl font-extrabold text-[var(--ink)]">
            현장 응급 진단기 &amp; 전원 순서 시뮬레이터
          </h2>
        </div>

        <div className="inline-flex rounded-xl border border-[var(--border)] bg-[var(--surface-subtle)] p-1">
          <button
            type="button"
            onClick={() => setActiveTab('diagnosis')}
            className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-bold transition ${
              activeTab === 'diagnosis'
                ? 'bg-[var(--surface)] text-[var(--danger)] shadow-xs'
                : 'text-[var(--ink-muted)] hover:text-[var(--ink)]'
            }`}
          >
            <ShieldAlert className="h-3.5 w-3.5" />
            증상별 응급 진단 트리
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('power')}
            className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-bold transition ${
              activeTab === 'power'
                ? 'bg-[var(--surface)] text-[var(--accent)] shadow-xs'
                : 'text-[var(--ink-muted)] hover:text-[var(--ink)]'
            }`}
          >
            <Power className="h-3.5 w-3.5" />
            전원 ON/OFF 시뮬레이터
          </button>
        </div>
      </div>

      {/* 탭 1: 증상별 인터랙티브 응급 진단 트리 */}
      {activeTab === 'diagnosis' && (
        <div className="space-y-5">
          {/* 5대 증상 선택 버튼 */}
          <div>
            <p className="m-0 mb-2.5 text-xs font-bold text-[var(--ink-muted)]">
              지금 예배당·방송실에서 발생한 증상을 선택하세요 (5대 현장 사고)
            </p>
            <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-5">
              {SYMPTOM_FLOWS.map((flow) => {
                const isSelected = flow.id === selectedSymptomId;
                const Icon =
                  flow.id === 'howling'
                    ? Volume2
                    : flow.id === 'no-sound'
                      ? VolumeX
                      : flow.id === 'hum-noise'
                        ? Zap
                        : flow.id === 'wireless-drop'
                          ? Wifi
                          : AlertTriangle;

                return (
                  <button
                    key={flow.id}
                    type="button"
                    onClick={() => handleSelectSymptom(flow.id)}
                    className={`flex flex-col items-start gap-1 rounded-xl border p-3 text-left transition ${
                      isSelected
                        ? 'border-[var(--danger)] bg-[var(--danger-soft)] ring-1 ring-[var(--danger)]/30'
                        : 'border-[var(--border)] bg-[var(--bg)]/60 hover:border-[var(--danger)]/50'
                    }`}
                  >
                    <div className="flex w-full items-center justify-between gap-1">
                      <Icon
                        className={`h-4 w-4 ${
                          isSelected ? 'text-[var(--danger)]' : 'text-[var(--ink-muted)]'
                        }`}
                      />
                      <span
                        className={`rounded px-1.5 py-0.5 text-[10px] font-bold ${
                          isSelected
                            ? 'bg-[var(--danger)] text-white'
                            : 'bg-[var(--surface-subtle)] text-[var(--ink-muted)]'
                        }`}
                      >
                        {flow.badge}
                      </span>
                    </div>
                    <span className="mt-1 text-xs font-extrabold leading-snug text-[var(--ink)]">
                      {flow.label}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* 최상단 3초 응급처치 배너 */}
          <div className="rounded-xl border-2 border-[var(--danger)]/50 bg-[var(--danger-soft)] p-4">
            <div className="flex items-start gap-3">
              <span className="mt-0.5 inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-[var(--danger)] text-white">
                <Zap className="h-4 w-4" />
              </span>
              <div>
                <span className="font-mono-num block text-[11px] font-extrabold tracking-wide text-[var(--danger)]">
                  ⚡ 3초 최우선 응급처치 ({activeFlow.label})
                </span>
                <p className="m-0 mt-1 text-sm font-bold leading-relaxed text-[var(--ink)]">
                  {activeFlow.threeSecondBanner}
                </p>
              </div>
            </div>
          </div>

          {/* 진행 이력 & 뒤로가기 바 */}
          {history.length > 0 && (
            <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[var(--border)] bg-[var(--surface-subtle)]/70 px-3.5 py-2.5">
              <div className="flex flex-wrap items-center gap-1.5 text-xs text-[var(--ink-muted)]">
                <span className="font-bold text-[var(--ink)]">선택 경로:</span>
                {history.map((h, idx) => (
                  <span key={idx} className="inline-flex items-center gap-1">
                    {idx > 0 && <span>→</span>}
                    <span className="rounded-md bg-[var(--surface)] px-2 py-0.5 font-medium text-[var(--ink)] border border-[var(--border)]">
                      {h.pickedLabel.replace(/\s*\(.*?\)\s*/g, '')}
                    </span>
                  </span>
                ))}
              </div>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={handleStepBack}
                  className="inline-flex items-center gap-1 rounded-lg border border-[var(--border)] bg-[var(--surface)] px-2.5 py-1 text-xs font-medium text-[var(--ink)] hover:bg-[var(--surface-subtle)]"
                >
                  <ArrowLeft className="h-3 w-3" />
                  이전
                </button>
                <button
                  type="button"
                  onClick={handleResetTree}
                  className="inline-flex items-center gap-1 rounded-lg border border-[var(--border)] bg-[var(--surface)] px-2.5 py-1 text-xs font-medium text-[var(--ink-muted)] hover:text-[var(--ink)]"
                >
                  <RotateCcw className="h-3 w-3" />
                  처음으로
                </button>
              </div>
            </div>
          )}

          {/* 질문 단계 또는 최종 진단 카드 */}
          {!finalResult && currentNode && (
            <div className="rounded-xl border border-[var(--border)] bg-[var(--bg)]/50 p-4 sm:p-5">
              <h3 className="m-0 text-base font-extrabold text-[var(--ink)]">
                {currentNode.question}
              </h3>
              {currentNode.hint && (
                <p className="m-0 mt-1 text-xs text-[var(--ink-muted)]">{currentNode.hint}</p>
              )}

              <div className="mt-4 grid gap-2.5 sm:grid-cols-2">
                {currentNode.options.map((opt, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => handlePickOption(opt)}
                    className="group flex flex-col items-start justify-between rounded-xl border border-[var(--border)] bg-[var(--surface)] p-4 text-left transition hover:border-[var(--accent)] hover:bg-[var(--accent-soft)]/35"
                  >
                    <span className="text-sm font-bold text-[var(--ink)] group-hover:text-[var(--accent)]">
                      {opt.label}
                    </span>
                    {opt.sub && (
                      <span className="mt-1 text-xs text-[var(--ink-muted)]">{opt.sub}</span>
                    )}
                    <span className="mt-2.5 text-[11px] font-semibold text-[var(--accent)]">
                      이 상황 선택 →
                    </span>
                  </button>
                ))}
              </div>
            </div>
          )}

          {finalResult && (
            <div className="space-y-4 rounded-2xl border border-[var(--accent)]/40 bg-[var(--surface)] p-5 shadow-xs">
              <div className="flex flex-wrap items-start justify-between gap-2 border-b border-[var(--border)] pb-3">
                <div>
                  <span className="inline-flex items-center gap-1 rounded-full bg-[var(--accent-soft)] px-2.5 py-0.5 text-[11px] font-bold text-[var(--accent)]">
                    <CheckCircle2 className="h-3 w-3" />
                    원인 진단 완료
                  </span>
                  <h3 className="m-0 mt-1.5 text-lg font-extrabold text-[var(--ink)]">
                    {finalResult.title}
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={handleResetTree}
                  className="inline-flex items-center gap-1 rounded-lg border border-[var(--border)] px-2.5 py-1.5 text-xs font-medium text-[var(--ink-muted)] hover:bg-[var(--surface-subtle)] hover:text-[var(--ink)]"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  다시 진단하기
                </button>
              </div>

              <div className="rounded-xl bg-[var(--surface-subtle)]/75 p-3.5 text-sm leading-relaxed text-[var(--ink)]">
                <strong className="block mb-1 text-xs text-[var(--ink-muted)]">📌 발생 원인</strong>
                {finalResult.cause}
              </div>

              <div className="rounded-xl border border-[var(--amber)]/35 bg-[var(--amber-soft)]/60 p-4">
                <strong className="mb-2 block text-xs font-extrabold text-[var(--amber)]">
                  🎛️ 베링거 X32/M32 구체적 조작 순서
                </strong>
                <ol className="m-0 space-y-2 pl-4 text-sm leading-relaxed text-[var(--ink)]">
                  {finalResult.x32Steps.map((step, i) => (
                    <li key={i}>{step}</li>
                  ))}
                </ol>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                <a
                  href={finalResult.lessonHref}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3.5 py-2 text-xs font-semibold text-[var(--ink)] transition hover:border-[var(--accent)] hover:text-[var(--accent)]"
                >
                  <BookOpen className="h-3.5 w-3.5 text-[var(--accent)]" />
                  관련 강의: {finalResult.lessonTitle}
                </a>

                <button
                  type="button"
                  onClick={() => handleAskAi(finalResult.aiPrompt)}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-[var(--danger)] px-4 py-2 text-xs font-bold text-white shadow-xs transition hover:opacity-90"
                >
                  <Sparkles className="h-3.5 w-3.5" />
                  AI 응급실에 지금 상황 이어서 물어보기
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      {/* 탭 2: 전원 ON/OFF 절대 순서 시뮬레이터 */}
      {activeTab === 'power' && (
        <div className="space-y-5">
          {/* 모드 선택 및 안내 */}
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[var(--border)] bg-[var(--bg)]/60 p-4">
            <div>
              <h3 className="m-0 text-sm font-extrabold text-[var(--ink)]">
                {powerMode === 'on'
                  ? '실습 1: 예배 전 장비 켜기 (Power ON — 입력 → 믹서 → 앰프)'
                  : '실습 2: 예배 후 장비 끄기 (Power OFF — 스피커·앰프 먼저 → 믹서 → 입력)'}
              </h3>
              <p className="m-0 mt-1 text-xs text-[var(--ink-muted)]">
                아래 5개 장비 카드를 올바른 순서대로 직접 클릭해 보세요. 실수 시 스피커에 어떤 충격이 가는지 바로 확인됩니다.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <div className="inline-flex rounded-lg border border-[var(--border)] bg-[var(--surface)] p-0.5">
                <button
                  type="button"
                  onClick={() => switchPowerMode('on')}
                  className={`rounded-md px-3 py-1.5 text-xs font-bold transition ${
                    powerMode === 'on'
                      ? 'bg-[var(--accent)] text-white'
                      : 'text-[var(--ink-muted)] hover:text-[var(--ink)]'
                  }`}
                >
                  켜기 (ON)
                </button>
                <button
                  type="button"
                  onClick={() => switchPowerMode('off')}
                  className={`rounded-md px-3 py-1.5 text-xs font-bold transition ${
                    powerMode === 'off'
                      ? 'bg-[var(--danger)] text-white'
                      : 'text-[var(--ink-muted)] hover:text-[var(--ink)]'
                  }`}
                >
                  끄기 (OFF)
                </button>
              </div>

              <button
                type="button"
                onClick={() => switchPowerMode(powerMode)}
                className="inline-flex items-center gap-1 rounded-lg border border-[var(--border)] bg-[var(--surface)] px-2.5 py-1.5 text-xs font-medium text-[var(--ink-muted)] hover:text-[var(--ink)]"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                초기화
              </button>
            </div>
          </div>

          {/* 진행 상태 */}
          <div className="flex items-center justify-between text-xs text-[var(--ink-muted)]">
            <span>
              전원 켜진 장비:{' '}
              <strong className="font-mono-num text-[var(--ink)]">{onCount} / 5</strong>
            </span>
            <span>
              실수 횟수:{' '}
              <strong
                className={`font-mono-num ${
                  mistakes > 0 ? 'text-[var(--danger)]' : 'text-emerald-600 dark:text-emerald-400'
                }`}
              >
                {mistakes}회
              </strong>
            </span>
          </div>

          {/* 5개 장비 카드 */}
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
            {POWER_DEVICES.map((device) => {
              const isOn = deviceStates[device.id];
              const isDone = completedBadge === powerMode;

              return (
                <button
                  key={device.id}
                  type="button"
                  onClick={() => handleToggleDevice(device)}
                  disabled={isDone || (powerMode === 'on' ? isOn : !isOn)}
                  className={`relative flex flex-col justify-between rounded-xl border-2 p-4 text-left transition ${
                    isOn
                      ? 'border-emerald-500/70 bg-emerald-50/70 dark:bg-emerald-950/30'
                      : 'border-[var(--border)] bg-[var(--surface)] hover:border-[var(--accent)]'
                  } disabled:cursor-default`}
                >
                  <div className="mb-3 flex items-center justify-between">
                    <span className="font-mono-num rounded bg-[var(--surface-subtle)] px-1.5 py-0.5 text-[10px] font-bold text-[var(--ink-muted)]">
                      {device.role}
                    </span>
                    <span
                      className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 font-mono-num text-[10px] font-extrabold ${
                        isOn
                          ? 'bg-emerald-600 text-white'
                          : 'bg-slate-200 text-slate-600 dark:bg-slate-700 dark:text-slate-300'
                      }`}
                    >
                      <span
                        className={`h-1.5 w-1.5 rounded-full ${
                          isOn ? 'bg-emerald-200 animate-pulse' : 'bg-slate-400'
                        }`}
                      />
                      {isOn ? 'ON' : 'OFF'}
                    </span>
                  </div>

                  <div>
                    <div className="text-sm font-extrabold text-[var(--ink)]">{device.name}</div>
                    <p className="m-0 mt-1 text-[11px] leading-relaxed text-[var(--ink-muted)]">
                      {device.detail}
                    </p>
                  </div>

                  <div className="mt-4 pt-2 border-t border-[var(--border)]/60 text-center text-xs font-bold">
                    {powerMode === 'on' ? (
                      isOn ? (
                        <span className="text-emerald-700 dark:text-emerald-400">전원 켜짐 ✓</span>
                      ) : (
                        <span className="text-[var(--accent)]">클릭해서 켜기 (ON)</span>
                      )
                    ) : !isOn ? (
                      <span className="text-[var(--ink-muted)]">안전 차단됨 ✓</span>
                    ) : (
                      <span className="text-[var(--danger)]">클릭해서 끄기 (OFF)</span>
                    )}
                  </div>
                </button>
              );
            })}
          </div>

          {/* 경고 또는 합격 배지 알림 */}
          {powerAlert && (
            <div
              role="alert"
              className={`rounded-xl border-2 p-4 ${
                powerAlert.type === 'danger'
                  ? 'border-[var(--danger)] bg-[var(--danger-soft)]'
                  : powerAlert.type === 'warn'
                    ? 'border-[var(--amber)] bg-[var(--amber-soft)]'
                    : 'border-emerald-600/60 bg-emerald-50/80 dark:bg-emerald-950/35'
              }`}
            >
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="flex-1">
                  <div className="flex items-center gap-2">
                    {powerAlert.type === 'success' && (
                      <Award className="h-5 w-5 text-emerald-600 dark:text-emerald-400 shrink-0" />
                    )}
                    <h4
                      className={`m-0 text-sm font-extrabold ${
                        powerAlert.type === 'danger'
                          ? 'text-[var(--danger)]'
                          : powerAlert.type === 'warn'
                            ? 'text-[var(--amber)]'
                            : 'text-emerald-800 dark:text-emerald-200'
                      }`}
                    >
                      {powerAlert.headline}
                    </h4>
                  </div>
                  <p className="m-0 mt-1.5 text-xs leading-relaxed text-[var(--ink)]">
                    {powerAlert.message}
                  </p>
                </div>

                {powerAlert.type === 'success' && (
                  <div className="flex items-center gap-2">
                    <span className="inline-flex items-center gap-1 rounded-full bg-emerald-600 px-3 py-1 text-xs font-extrabold text-white shadow-xs">
                      <Award className="h-3.5 w-3.5" />
                      {mistakes === 0 ? '무결점 합격 배지' : '순서 완료 배지'}
                    </span>
                    <button
                      type="button"
                      onClick={() => switchPowerMode(powerMode === 'on' ? 'off' : 'on')}
                      className="rounded-lg border border-[var(--border)] bg-[var(--surface)] px-3 py-1.5 text-xs font-bold text-[var(--ink)] hover:border-[var(--accent)]"
                    >
                      {powerMode === 'on' ? 'OFF 역순도 연습하기 →' : 'ON 순서 다시 연습 →'}
                    </button>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* 암기 요약 바 */}
          <div className="grid gap-3 sm:grid-cols-2">
            <div className="rounded-xl border border-[var(--accent)]/30 bg-[var(--accent-soft)]/50 p-3.5 text-xs">
              <strong className="block text-[var(--accent)] mb-1">
                ▶ 켤 때 (Power ON) — 물줄기 따라 정순
              </strong>
              <span className="text-[var(--ink)]">
                무선 수신기/악기 → X32 콘솔 → 외부 DSP → 파워앰프 → 메인 스피커 (앰프는 항상 마지막!)
              </span>
            </div>
            <div className="rounded-xl border border-[var(--danger)]/30 bg-[var(--danger-soft)]/50 p-3.5 text-xs">
              <strong className="block text-[var(--danger)] mb-1">
                ◀ 끌 때 (Power OFF) — 정확히 역순
              </strong>
              <span className="text-[var(--ink)]">
                메인 스피커 → 파워앰프 (가장 먼저!) → 외부 DSP → X32 콘솔(Shutdown) → 무선 수신기/악기
              </span>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
