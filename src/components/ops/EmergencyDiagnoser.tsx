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
    shortDesc: '스피커에서 높은 “삐—” 소리나 낮은 “웅—” 소리가 생겨 점점 커질 때',
    threeSecondBanner:
      '울리는 마이크의 채널 페이더(또는 설교·보컬 DCA)를 바로 3~6dB 내리고, 쓰지 않는 마이크 채널을 뮤트한다. 무대 모니터에서 나는 하울링이면 그 모니터로 가는 전송을 내린다.',
    startNodeId: 'h-q1',
    nodes: {
      'h-q1': {
        id: 'h-q1',
        question: '1단계: 하울링 소리의 높이 확인',
        hint: '소리의 높이에 따라 원인이 되는 대역과 손볼 곳이 달라진다.',
        options: [
          {
            label: '날카로운 고음 “삐—” 소리 (대략 1kHz 이상)',
            sub: '맑고 높은 음으로 울린다',
            nextNodeId: 'h-q2-high',
          },
          {
            label: '낮고 무거운 “웅—” 소리 (대략 100~300Hz)',
            sub: '예배당 바닥이나 벽이 울리듯 묵직하게 웅웅거린다',
            nextNodeId: 'h-q2-low',
          },
        ],
      },
      'h-q2-high': {
        id: 'h-q2-high',
        question: '2단계: 주로 울리는 마이크와 위치 확인',
        options: [
          {
            label: '강대상 설교·기도·사회 마이크',
            sub: '구즈넥 콘덴서 마이크나 핀·이어셋 마이크를 쓰는 중',
            nextNodeId: 'h-q3-pulpit',
          },
          {
            label: '찬양팀 보컬 마이크 또는 무대 웨지 모니터',
            sub: '싱어가 무대에서 노래할 때 “삐—” 소리가 난다',
            result: {
              title: '보컬 마이크와 웨지 모니터 사이의 피드백',
              cause:
                '보컬 마이크가 웨지 모니터나 메인 스피커 쪽을 향해 있거나 모니터 버스로 보내는 양이 지나치게 많아서, 모니터에서 나온 소리가 다시 마이크로 들어가 특정 대역(보컬 마이크에서는 대개 2~4kHz 부근)이 되먹임되고 있다. 모니터 전송은 보통 프리 페이더이므로 채널 페이더를 내려도 모니터에서 나는 하울링은 줄지 않는다.',
              x32Steps: [
                '해당 모니터 버스를 SELECT 하고 Sends on Fader를 켠 뒤, 울리는 보컬 채널의 전송을 3~4dB 줄인다. 급하면 그 모니터 버스의 마스터 페이더를 먼저 내린다.',
                '작업이 끝나면 Sends on Fader를 끈다. 켜 둔 채로 두면 다음 페이더 조작이 메인 믹스가 아니라 모니터 전송을 바꾼다.',
                '모니터 버스에 그래픽 EQ(GEQ)를 인서트해 두었다면 RTA에서 가장 솟은 주파수(대개 2~4kHz 부근)의 밴드를 3~5dB 내린다.',
                '찬양팀에게 마이크 그릴을 손으로 감싸 쥐지 말고(컵핑), 마이크 뒤쪽이 모니터를 향하도록 잡도록 안내한다.',
              ],
              lessonHref: '/lessons/m5-04',
              lessonTitle: 'm5-04. 하울링(피드백)의 원인과 링잉아웃',
              aiPrompt:
                '찬양팀 보컬 마이크와 웨지 모니터 사이에서 날카로운 고음(삐~) 하울링이 발생합니다. X32에서 모니터 GEQ와 Sends on Fader로 즉시 잡는 법을 알려주세요.',
            },
          },
        ],
      },
      'h-q3-pulpit': {
        id: 'h-q3-pulpit',
        question: '3단계: 다른 마이크가 함께 열려 있는지, 핀·이어셋 마이크인지 확인',
        options: [
          {
            label: '강대상 구즈넥 2개 이상 또는 사회·성가대 마이크가 함께 켜져 있다',
            result: {
              title: '여러 마이크가 동시에 열려 하울링 여유가 줄어든 상태',
              cause:
                '같은 공간에서 열린 마이크 수가 2배가 될 때마다 하울링이 나기 전까지 올릴 수 있는 이득이 대략 3dB씩 줄어든다. 두 마이크가 같은 소리를 받아 섞이면 콤 필터링으로 특정 대역이 솟기도 해서 고음 하울링이 쉽게 난다.',
              x32Steps: [
                '지금 쓰지 않는 예비 구즈넥, 사회, 성가대 마이크 채널의 MUTE를 누른다.',
                '설교 채널을 SELECT 하고 EQ 화면에서 RTA를 켠 뒤 솟아오른 주파수(대개 2~5kHz 부근)를 찾아, 그 대역의 밴드를 Q 6~8로 좁혀 4dB 안팎 깎는다.',
                '강대상 마이크 여러 개를 열어 두어야 한다면 X32의 Automix(입력 채널 1~8에서 동작)로 말하는 마이크 쪽에 이득이 모이게 하는 방법을 검토한다.',
              ],
              lessonHref: '/lessons/m5-04',
              lessonTitle: 'm5-04. 하울링(피드백)의 원인과 링잉아웃',
              aiPrompt:
                '강대상 마이크 여러 개가 열린 상태에서 고음 하울링이 납니다. X32 RTA 컷과 Automixer 활용법을 알려주세요.',
            },
          },
          {
            label: '설교자 핀·이어셋 마이크 하나만 쓰는데 본당 앞쪽에서 울린다',
            result: {
              title: '핀·이어셋 마이크가 메인 스피커 소리를 다시 받는 피드백',
              cause:
                '핀 마이크는 입에서 떨어진 가슴께에 달리고 무지향성 제품이 많아 메인 스피커 소리를 쉽게 다시 받으며, 이어셋도 무지향성이면 같은 문제가 생긴다. 여기에 컴프레서의 메이크업 게인을 크게 올려 두면 말을 쉬는 동안 채널 이득이 그만큼 높아져 하울링 여유가 더 줄어든다.',
              x32Steps: [
                '설교 채널 페이더를 3dB 내리고, 다이내믹스(컴프레서)의 메이크업 게인이 크게 올라가 있으면 낮춘다.',
                '채널을 SELECT 하고 EQ 화면에서 RTA를 켠 뒤 가장 높이 솟는 고음 피크 1~2개만 Q 7 안팎으로 좁혀 4~6dB 깎는다.',
                '예배 후 설교자의 동선이 메인 스피커 앞을 지나지 않는지 확인하고, 스피커의 방향과 마이크 위치를 점검한다.',
              ],
              lessonHref: '/lessons/m5-01',
              lessonTitle: 'm5-01. 설교·기도·사회 마이크 설정',
              aiPrompt:
                '목사님 핀/이어셋 마이크에서 고음 하울링이 계속 발생합니다. 컴프레서 설정과 X32 PEQ 컷 기준을 알려주세요.',
            },
          },
        ],
      },
      'h-q2-low': {
        id: 'h-q2-low',
        question: '2단계: 낮은 “웅—” 소리를 내는 소스 확인',
        options: [
          {
            label: '설교·보컬 마이크 (입 가까이 댈 때 웅웅거린다)',
            result: {
              title: '근접 효과로 부푼 저역과 꺼진 Low Cut',
              cause:
                '지향성 마이크에 입을 가까이 대면 근접 효과로 저역이 크게 부푼다. Low Cut(HPF)이 꺼져 있으면 이 저역이 그대로 스피커로 나가고, 예배당에서 잘 울리는 저음 대역과 겹치면 낮은 하울링으로 번진다.',
              x32Steps: [
                '해당 마이크 채널을 SELECT 하고 Config/Preamp 구역의 LOW CUT을 켠다.',
                'Low Cut 주파수를 설교·보컬 기준으로 대략 100~120Hz까지 올린다. 낮은 남성 목소리가 얇아지면 조금 내린다.',
                '그래도 웅웅거리면 EQ 화면에서 가장 낮은 밴드를 160~250Hz 부근에 두고 Q 2.5~4 정도로 3~5dB 줄인다.',
              ],
              lessonHref: '/lessons/m3-01',
              lessonTitle: 'm3-01. 하이패스 필터(HPF)와 감산 EQ',
              aiPrompt:
                '마이크에서 웅— 하는 저음 공진 하울링이 납니다. X32에서 Low Cut(HPF)과 저중역 EQ를 어떻게 잡아야 하나요?',
            },
          },
          {
            label: '어쿠스틱 기타 또는 강대상 나무 울림',
            result: {
              title: '어쿠스틱 기타 몸통 공진에 의한 저역 피드백',
              cause:
                '어쿠스틱 기타의 울림통은 대략 100~200Hz 부근에서 크게 공진한다. 모니터 스피커나 서브우퍼에서 나온 이 대역의 소리가 다시 몸통을 울리고, 그 진동이 픽업이나 마이크로 들어가 되먹임된다.',
              x32Steps: [
                '어쿠스틱 기타 채널의 Low Cut을 대략 90~110Hz에 둔다.',
                'EQ 화면에서 RTA를 보며 길게 울리는 120~200Hz 부근의 봉우리를 찾아 Q 5~8의 좁은 노치로 5~8dB 깎는다.',
                '기타가 들어가는 모니터 버스에서는 기타 전송을 줄이고, 가능하면 사운드홀 커버(피드백 버스터)를 끼운다.',
              ],
              lessonHref: '/lessons/m5-04',
              lessonTitle: 'm5-04. 하울링(피드백)의 원인과 링잉아웃',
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
    shortDesc: '마이크에 말하거나 악기를 연주하는데 예배당에 아무 소리도 나오지 않을 때',
    threeSecondBanner:
      '채널 MUTE, 뮤트 그룹, 채널이 속한 DCA의 페이더와 뮤트, Sends on Fader가 켜져 있는지를 먼저 확인한다.',
    startNodeId: 'ns-q1',
    nodes: {
      'ns-q1': {
        id: 'ns-q1',
        question: '1단계: 해당 채널의 입력 미터가 움직이는지 확인',
        hint: '신호가 믹서까지 들어오는지, 무대 쪽에서 끊겼는지를 가르는 질문이다.',
        options: [
          {
            label: '움직인다. 채널 미터는 뜨는데 스피커에서 소리가 안 난다',
            sub: '신호는 믹서까지 들어온다',
            nextNodeId: 'ns-q2-in-ok',
          },
          {
            label: '움직이지 않는다. 채널 입력 미터가 전혀 반응하지 않는다',
            sub: '마이크나 악기 신호가 믹서에 들어오지 않는다',
            nextNodeId: 'ns-q2-no-in',
          },
        ],
      },
      'ns-q2-in-ok': {
        id: 'ns-q2-in-ok',
        question: '2단계: 메인 LR 출력 미터가 움직이는지 확인',
        options: [
          {
            label: '움직이지 않는다. 채널 미터만 뜨고 메인 LR 미터는 조용하다',
            result: {
              title: '믹서 안의 뮤트·DCA·메인 버스 할당·Sends on Fader 문제',
              cause:
                '신호는 프리앰프까지 정상으로 들어왔지만 채널 뮤트, 뮤트 그룹, DCA의 뮤트나 내려간 페이더, 또는 꺼진 메인 LR 버스 할당 때문에 메인 출력으로 나가지 못하고 있다.',
              x32Steps: [
                '채널의 MUTE 버튼과 뮤트 그룹 버튼(1~6) 가운데 켜진 것이 있는지 확인해 해제한다.',
                '이 채널이 속한 DCA의 페이더가 내려가 있거나 뮤트되어 있지 않은지 확인한다.',
                '채널을 SELECT 하고 채널의 메인 스테레오 버스 할당이 켜져 있는지 확인한다. 꺼져 있으면 예배당으로 나가지 않는다.',
                'Sends on Fader가 켜져 있으면 끄고, 메인 믹스에서 해당 채널 페이더가 올라가 있는지 확인한다.',
              ],
              lessonHref: '/lessons/m5-05',
              lessonTitle: 'm5-05. 주일 돌발 사고 대응 시뮬레이션',
              aiPrompt:
                'X32 채널 입력 미터는 움직이는데 Main LR 출력 미터가 안 뜨고 소리가 안 나옵니다. 체크해야 할 라우팅/뮤트 항목을 순서대로 알려주세요.',
            },
          },
          {
            label: '움직인다. 메인 LR 미터도 뜨는데 예배당 스피커만 조용하다',
            result: {
              title: '믹서 출력 이후의 단절 (출력 라우팅·매트릭스·앰프·스피커)',
              cause:
                '믹서 안의 믹스는 정상으로 나가고 있다. 믹서 출력 이후의 매트릭스 뮤트, 출력 라우팅, 파워앰프 전원이나 차단기, 스피커 보호 동작, 순차 전원기 가운데 어딘가에서 끊겨 있다.',
              x32Steps: [
                '예배당 스피커가 매트릭스를 거쳐 나가는 구성이라면 해당 매트릭스의 페이더가 올라가 있고 뮤트가 풀려 있는지 확인한다.',
                '라우팅 설정의 출력 항목에서 예배당 스피커로 가는 출력 단자에 메인 LR(또는 해당 매트릭스)이 지정되어 있는지 확인한다.',
                '앰프 랙에서 순차 전원기와 파워앰프의 전원 표시를 보고, 보호(Protect)나 고장(Fault) 표시가 켜져 있지 않은지 확인한다.',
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
        question: '2단계: 소리가 들어오지 않는 장비 확인',
        options: [
          {
            label: '강대상 구즈넥, 성가대 마이크 등 유선 콘덴서 마이크',
            result: {
              title: '48V 팬텀 전원 꺼짐 또는 스테이지박스·케이블 문제',
              cause:
                '콘덴서 마이크는 48V 팬텀 전원이 공급되어야 동작한다. 팬텀 전원이 꺼져 있거나, 스테이지박스 연결이 끊겼거나, 케이블이 다른 입력 단자에 꽂혀 있거나 단선된 경우가 많다.',
              x32Steps: [
                '해당 채널을 먼저 뮤트하고 채널을 SELECT 한 뒤 +48V가 켜져 있는지 확인한다. 꺼져 있으면 켜고 몇 초 기다렸다가 뮤트를 푼다.',
                '스테이지박스를 쓰면 AES50 연결 상태를 확인한다. 연결이 끊겨 있으면 무대 쪽 스테이지박스의 전원과 케이블을 점검한다.',
                '그래도 미터가 뜨지 않으면 마이크 자체 스위치, 케이블 단선, 다른 단자에 꽂힘 가운데 하나다. 팬텀 전원을 켠 채로 케이블을 뽑거나 꽂지 말고, 채널을 뮤트하고 48V를 끈 뒤 예비 케이블이나 옆 입력으로 바꾼다.',
              ],
              lessonHref: '/lessons/m0-02',
              lessonTitle: 'm0-02. 포털 활용법과 방송실 기본 안전 수칙',
              aiPrompt:
                '강대상 콘덴서 마이크 신호가 X32 입력 미터에 아예 들어오지 않습니다. 48V와 스테이지박스 점검법을 알려주세요.',
            },
          },
          {
            label: '무선 마이크 또는 건반·노트북 (모든 채널이 반응하지 않는 경우 포함)',
            result: {
              title: '송신기 전원·뮤트, 수신기 연결, 입력 라우팅 문제',
              cause:
                '무선 송신기의 배터리가 다 되었거나 송신기 자체의 뮤트 스위치가 켜져 있거나 수신기 출력 케이블이 빠진 경우가 많다. 모든 채널이 한꺼번에 반응하지 않는다면 버추얼 사운드체크 등에 쓰려고 입력 소스를 카드(USB) 재생으로 바꿔 둔 설정이 남아 있는지 의심한다.',
              x32Steps: [
                '무선 마이크는 수신기의 RF(전파)와 AF(오디오) 표시가 움직이는지 보고, 송신기의 전원, 배터리, 뮤트 스위치를 점검한다.',
                '모든 입력이 들어오지 않으면 라우팅 설정의 입력(Home) 항목에서 입력 소스가 카드(Card)로 바뀌어 있지 않은지 확인하고 Local이나 AES50으로 되돌린다.',
                '건반과 노트북은 기기 자체의 볼륨과 DI 박스 연결(패드 스위치, 능동형 DI의 전원)을 확인한다.',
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
    shortDesc: '스피커에서 “웅—” 하는 전기 험이나 “지직, 타닥” 하는 잡음이 계속 날 때',
    threeSecondBanner:
      '의심되는 채널(노트북·영상 PC·건반·기타)을 하나씩 잠깐 뮤트하며 잡음이 들어오는 입력을 찾는다.',
    startNodeId: 'hm-q1',
    nodes: {
      'hm-q1': {
        id: 'hm-q1',
        question: '1단계: 잡음의 종류 확인',
        options: [
          {
            label: '낮고 일정하게 깔리는 “웅—” 소리 (60Hz 전기 험)',
            sub: '변압기 소리처럼 일정하게 이어지는 낮은 소리',
            nextNodeId: 'hm-q2-60hz',
          },
          {
            label: '“지직, 타닥” 하고 찢어지거나 간헐적으로 튀는 잡음',
            sub: '말할 때 찢어지거나 불규칙하게 틱틱 튄다',
            nextNodeId: 'hm-q2-crackle',
          },
        ],
      },
      'hm-q2-60hz': {
        id: 'hm-q2-60hz',
        question: '2단계: 노트북·건반·기타 채널을 뮤트하면 잡음이 멈추는지 확인',
        options: [
          {
            label: '멈춘다. 노트북(영상·자막 PC)이나 무대 악기 채널을 끄면 사라진다',
            result: {
              title: '접지 루프(Ground Loop)에 의한 험',
              cause:
                '노트북 전원 어댑터나 무대 악기 앰프가 믹서와 다른 콘센트로 접지되면서 접지 사이에 전류가 도는 고리가 생겼고, 그 전류가 오디오 신호에 60Hz와 그 배수의 험으로 섞여 든다. 전원 플러그의 접지 단자를 테이프 따위로 막는 방법은 감전 위험이 있으므로 쓰지 않는다.',
              x32Steps: [
                '예배 중이라면 노트북 전원 어댑터를 잠시 빼고 배터리로 동작시켜 험이 사라지는지 확인한다. 이것은 임시 조치다.',
                '해당 PC나 건반에 연결된 DI 박스에 GND LIFT(그라운드 리프트) 스위치가 있으면 전환해 접지 루프를 끊는다.',
                '노트북의 3.5mm 출력을 믹서 입력에 바로 꽂았다면 그 채널에 +48V가 켜져 있지 않은지 확인하고 끈다.',
                '예배 후에는 3.5mm 직결 대신 USB 오디오 인터페이스나 절연 트랜스가 든 스테레오 DI(오디오 아이솔레이터)로 연결을 바꾼다.',
              ],
              lessonHref: '/lessons/m6-03',
              lessonTitle: 'm6-03. 영상·자막(PC) 오디오 연동과 립싱크 맞추기',
              aiPrompt:
                '노트북/영상 PC를 연결하면 60Hz 웅~ 험 노이즈가 납니다. 안전하게 접지 루프를 해결하는 DI/오디오 인터페이스 구성법을 알려주세요.',
            },
          },
          {
            label: '멈추지 않는다. 입력 채널을 모두 뮤트해도 예배당 스피커가 웅웅거린다',
            result: {
              title: '믹서 이후 출력 배선의 간섭 또는 전원 계통 문제',
              cause:
                '입력 채널과는 관계없이 믹서 출력에서 파워앰프 사이의 배선이나 장비에서 험이 생기고 있다. 언밸런스드로 길게 끌었거나 불량인 출력 케이블, 조명 전원선과 나란히 지나가는 오디오 선, 다른 계통의 전원에 물린 앰프가 흔한 원인이다.',
              x32Steps: [
                '메인 LR 페이더를 끝까지 내려 본다. 그래도 험이 들리면 믹서 출력 이후의 케이블이나 앰프 쪽 문제다.',
                '예배 후 음향 장비와 조명(디머) 장비가 같은 멀티탭이나 같은 분전 회로에 물려 있는지 확인하고, 가능하면 전원 계통을 나눈다.',
                '믹서와 파워앰프 사이의 XLR 케이블을 예비 케이블로 바꿔 본다. 차폐선이 연결되는 1번 핀이 끊어진 케이블은 험을 일으킨다.',
              ],
              lessonHref: '/lessons/m0-02',
              lessonTitle: 'm0-02. 포털 활용법과 방송실 기본 안전 수칙',
              aiPrompt:
                '모든 입력 채널을 Mute 해도 스피커에서 웅~ 60Hz 험 소리가 납니다. 출력단과 전원 계통 점검 방법을 알려주세요.',
            },
          },
        ],
      },
      'hm-q2-crackle': {
        id: 'hm-q2-crackle',
        question: '2단계: “지직, 타닥” 잡음이 나는 때 확인',
        options: [
          {
            label: '크게 말하거나 연주할 때만 찢어지고 빨간 클립 표시가 뜬다',
            result: {
              title: '입력 클리핑 (프리앰프 게인 또는 무선 송신기 과입력)',
              cause:
                '입력 신호가 디지털로 바뀔 때 나타낼 수 있는 최댓값인 0dBFS를 넘어 파형의 꼭대기가 잘리고 있다. 원인은 대개 프리앰프 게인이나 무선 송신기의 감도가 지나치게 높은 것이며 페이더와는 관계가 없다.',
              x32Steps: [
                '클립 표시가 뜨는 채널을 SELECT 하고 Config/Preamp 구역의 GAIN 노브를 돌려 3~6dB 줄인다.',
                '채널 미터가 평소에는 대략 -18dBFS, 큰 소리의 피크도 -6dBFS 안팎에서 멈추도록 맞춘다. 게인을 줄이면 프리 페이더 모니터 전송도 작아지므로 무대 모니터를 확인한다.',
                '믹서 게인을 줄였는데도 찢어지면 무선 송신기나 수신기 자체의 게인(감도)을 한두 단계 낮춘다.',
              ],
              lessonHref: '/lessons/m1-05',
              lessonTitle: 'm1-05. 아날로그와 디지털 오디오',
              aiPrompt:
                '크게 설교하거나 노래할 때 소리가 찌지직 찢어집니다. X32 HA Gain과 무선 송신기 게인 조절법을 알려주세요.',
            },
          },
          {
            label: '말하지 않을 때도 불규칙하게 “타닥, 틱” 튀거나 지직거린다',
            result: {
              title: 'AES50 연결·클럭 문제 또는 커넥터 접촉 불량',
              cause:
                '믹서와 스테이지박스(S16, DL32 등)를 잇는 AES50 연결이 불안정하면 디지털 신호가 순간적으로 끊기며 큰 “타닥” 소리가 난다. 베링거는 AES50에 차폐된 CAT5e 케이블을 쓰도록 권장하며, 차폐되지 않았거나 손상된 케이블은 이런 끊김의 원인이 된다. 납땜이 떨어지기 직전인 마이크 케이블이나 헐거운 커넥터도 비슷한 잡음을 낸다.',
              x32Steps: [
                '믹서에서 AES50 연결 상태 표시가 잠깐씩 끊기거나 오류로 바뀌는지 확인한다.',
                '설정(Setup)의 클럭(동기화) 항목에서 믹서가 의도한 클럭 소스로 동작하는지 확인한다. 스테이지박스를 연결하는 일반적인 구성에서는 믹서가 내부 클럭으로 기준이 된다.',
                'AES50 케이블은 차폐된 CAT5e 케이블(이더콘 커넥터 권장)로 바꾸고, 흔들 때 지직거리는 마이크 케이블은 채널을 뮤트한 뒤 교체한다.',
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
    shortDesc: '예배당은 괜찮은데 유튜브 방송 소리가 너무 작거나, 두 번 겹쳐 들리거나, 입 모양과 맞지 않을 때',
    threeSecondBanner:
      '송출 PC(OBS 등)의 오디오 미터가 -30dB 아래에 머무는지(너무 작음), 끝까지 차는지(클리핑)를 먼저 보고 방송용 버스의 레벨을 조정한다.',
    startNodeId: 'yt-q1',
    nodes: {
      'yt-q1': {
        id: 'yt-q1',
        question: '1단계: 방송 소리의 증상 확인',
        options: [
          {
            label: '소리가 너무 작거나, 설교·보컬이 반주에 묻혀 잘 들리지 않는다',
            nextNodeId: 'yt-q2-balance',
          },
          {
            label: '소리가 두 번 겹쳐 들리거나(메아리), 찌그러지거나, 화면의 입 모양과 맞지 않는다',
            nextNodeId: 'yt-q2-sync',
          },
        ],
      },
      'yt-q2-balance': {
        id: 'yt-q2-balance',
        question: '2단계: 방송으로 가는 오디오를 믹서에서 만드는 방식 확인',
        options: [
          {
            label: '예배당 메인 LR을 그대로 매트릭스나 AUX로 복사해 내보낸다',
            result: {
              title: '예배당 믹스와 방송 믹스의 차이 (생소리 누락)',
              cause:
                '예배당에서는 드럼과 기타 앰프의 생소리가 크게 들리므로 믹서에서는 그 악기들을 조금만 연다. 방송에는 마이크와 라인 신호만 들어가므로 같은 믹스를 그대로 보내면 악기가 비거나 특정 소리만 두드러지는 식으로 균형이 달라진다.',
              x32Steps: [
                '믹스 버스 두 개(예: 11·12)를 스테레오로 묶고 채널 전송을 포스트 페이더로 설정해 방송 전용 버스로 쓴다.',
                'Sends on Fader로 모든 채널을 방송 버스에 보내되, 예배당에서 생소리가 큰 드럼, 기타, 분위기(앰비언스) 마이크는 출발점으로 3~6dB 더 보낸다.',
                '설교와 인도자 보컬은 방송에서 잘 들리도록 예배당 믹스보다 2~3dB 앞세운다.',
              ],
              lessonHref: '/lessons/m6-01',
              lessonTitle: 'm6-01. 온라인 유튜브 송출 믹스 설계',
              aiPrompt:
                '본당 Main LR을 그대로 유튜브로 보냈더니 소리가 너무 이상합니다. X32에서 Post-Fader 전용 Broadcast Bus 세팅하는 법을 단계별로 알려주세요.',
            },
          },
          {
            label: '방송 전용 버스를 쓰는데 전체 음량이 작고 기복이 크다',
            result: {
              title: '방송 음량 부족과 리미터 미사용',
              cause:
                '설교는 찬양보다 평균 음량이 작고 기복도 커서 그대로 보내면 방송 전체가 작게 들린다. 유튜브는 큰 음원의 재생 음량을 대략 -14 LUFS 부근으로 낮추지만 작은 음원을 그만큼 키우지는 않으므로, 송출 단계에서 컴프레서와 리미터로 평균 음량을 올려 둔다. 시청자 상당수가 스마트폰의 작은 스피커로 듣는다는 점도 고려한다.',
              x32Steps: [
                '방송 버스를 SELECT 하고 다이내믹스(컴프레서)를 켠다. Ratio 2.5:1~3:1을 출발점으로 두고 찬양과 설교에서 게인 리덕션이 3~5dB 걸리도록 Threshold를 맞춘다.',
                '이펙트 랙에 리미터(예: Precision Limiter)를 불러와 방송 버스에 인서트하고, 피크가 0dBFS에 닿지 않게 묶어 둔 채 평균 음량을 올린다.',
                '송출 PC의 오디오 미터에서 평균이 대략 -18~-12dB에 오고 피크가 0dB에 닿지 않도록 버스 마스터와 인터페이스 게인을 맞춘다.',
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
        question: '2단계: 구체적인 증상 확인',
        options: [
          {
            label: '목소리가 두 번 겹쳐 들리거나(메아리) 찌그러진다',
            result: {
              title: '송출 PC의 오디오 중복 입력 또는 과입력',
              cause:
                '송출 PC(OBS)에서 오디오 인터페이스 입력 말고도 웹캠 마이크, 캡처보드의 HDMI 오디오, 데스크톱 오디오가 함께 켜져 있으면 시간 차가 있는 두 소리가 겹쳐 메아리처럼 들린다. 소리가 찌그러지는 것은 대개 입력 단계의 과입력 때문이다.',
              x32Steps: [
                'OBS 오디오 믹서에서 믹서로부터 오는 입력(오디오 인터페이스나 X-USB) 하나만 남기고, 캡처보드 HDMI 오디오, 웹캠 마이크, 영상 재생에 쓰지 않는 데스크톱 오디오는 음소거한다.',
                '소리가 찌그러지면 오디오 인터페이스의 입력 게인이 지나치게 높거나, 믹서의 라인 레벨(+4dBu) 출력이 PC의 마이크 입력에 꽂혀 있는 경우가 많다.',
                '방송 소리가 한쪽에서만 나오면 방송 버스가 스테레오로 묶여 있는지와 L·R 두 채널이 모두 연결되어 있는지 확인한다.',
              ],
              lessonHref: '/lessons/m6-03',
              lessonTitle: 'm6-03. 영상·자막(PC) 오디오 연동과 립싱크 맞추기',
              aiPrompt:
                '유튜브 방송 소리가 두 번 겹쳐 에코처럼 울리거나 한쪽만 나오고 찢어집니다. OBS와 X32 점검 순서를 알려주세요.',
            },
          },
          {
            label: '소리는 깨끗한데 설교자의 입 모양과 소리가 맞지 않는다 (립싱크 어긋남)',
            result: {
              title: '영상 처리 지연으로 소리가 화면보다 먼저 도착함',
              cause:
                '카메라, 비디오 스위처, 캡처보드는 영상을 처리하는 데 몇 프레임이 걸려, 영상이 대략 수십에서 100ms 남짓 늦게 도착하는 경우가 많다. 디지털 믹서를 지나는 오디오의 지연은 1ms 안팎이므로 소리가 입 모양보다 먼저 들린다.',
              x32Steps: [
                '손뼉 치는 장면을 송출 화면이나 녹화 파일로 확인해 소리가 화면보다 얼마나 먼저 나오는지 가늠한다.',
                '방송으로 가는 오디오에만 그만큼 지연을 준다. OBS에서는 오디오 고급 속성의 싱크 오프셋(ms)에 값을 넣고, 믹서에서 줄 때에는 방송용 출력의 딜레이 설정을 쓴다.',
                '예배당 메인 LR에는 딜레이를 걸지 않는다. 방송으로 가는 경로에만 걸어야 예배당의 소리가 늦어지지 않는다.',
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
    shortDesc: '예배 중 무선 마이크가 뚝뚝 끊기거나 지직거리고 다른 마이크와 섞일 때',
    threeSecondBanner:
      '예비 유선 마이크(또는 다른 무선 마이크)를 바로 준비하고, 수신기의 RF 표시와 송신기의 배터리 잔량을 확인한다.',
    startNodeId: 'wl-q1',
    nodes: {
      'wl-q1': {
        id: 'wl-q1',
        question: '1단계: 무선 마이크의 증상 확인',
        options: [
          {
            label: '소리가 뚝뚝 끊기거나 “칙—” 하는 잡음이 섞인다 (드롭아웃)',
            nextNodeId: 'wl-q2-drop',
          },
          {
            label: '다른 마이크 소리가 섞이거나, 켜면 엉뚱한 잡음이 난다',
            result: {
              title: '주파수 혼선 또는 2.4GHz 대역 간섭',
              cause:
                '무선 마이크 두 대 이상이 같은 주파수나 서로 간섭하는 주파수 조합(상호변조)에 맞춰져 있거나, 2.4GHz 대역 무선 마이크가 예배당의 Wi-Fi 공유기 등과 같은 대역을 쓰며 간섭을 받고 있다.',
              x32Steps: [
                '쓰지 않는 무선 송신기 가운데 같은 주파수를 쓰는 것이 켜져 있는지 확인해 끈다.',
                '수신기에 빈 주파수 검색(스캔) 기능이 있으면 실행해 빈 채널을 찾고, 기종에 맞는 방법(적외선 동기화 등)으로 송신기를 같은 주파수에 맞춘다.',
                '예배 중이라면 혼선되는 마이크를 뮤트하고 예비 유선 마이크나 정상 동작하는 다른 무선 마이크로 바꾼다.',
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
        question: '2단계: 수신기의 RF(전파) 표시 상태 확인',
        options: [
          {
            label: 'RF 표시가 1~2칸으로 낮거나, 설교자가 움직일 때 뚝 떨어진다',
            result: {
              title: '안테나 시야 차단 또는 거리 초과',
              cause:
                '수신기가 철제 랙 안쪽이나 벽 뒤에 있으면 전파가 랙, 벽, 사람의 몸에 가려 약해지고 소리가 끊긴다. 주파수가 높은 2.4GHz 대역은 사람의 몸과 벽에 더 쉽게 가린다.',
              x32Steps: [
                '급하면 수신기 안테나 두 개를 V자 모양으로 벌려 세우고, 수신기를 랙 바깥의 높은 곳으로 옮겨 무대가 직접 보이게 한다.',
                '송신기의 안테나 부위(핸드 마이크 아래쪽)를 손으로 감싸 쥐거나 바디팩 안테나를 구부리지 않도록 안내한다.',
                '예배 후 안테나 연장 케이블이나 지향성 안테나로 안테나를 무대 쪽에 따로 두는 방법을 검토한다.',
              ],
              lessonHref: '/lessons/m5-05',
              lessonTitle: 'm5-05. 주일 돌발 사고 대응 시뮬레이션',
              aiPrompt:
                '설교자 무선 마이크 RF 신호가 자꾸 떨어지며 뚝뚝 끊깁니다. 수신기 안테나 배치와 긴급 대처법을 알려주세요.',
            },
          },
          {
            label: 'RF는 충분한데 소리가 끊기고 송신기 표시가 깜빡인다',
            result: {
              title: '배터리 전압 저하 또는 마이크 커넥터·케이블 단선',
              cause:
                '송신기의 잔량 표시는 알카라인 전지를 기준으로 맞춰진 경우가 많아, 니켈수소 충전지(1.2V)를 쓰면 잔량이 남은 것처럼 보이다가 갑자기 꺼질 수 있다. 오래된 충전지는 용량이 줄어 예배 도중에 방전되기도 한다.',
              x32Steps: [
                '예비 마이크를 먼저 올리고, 해당 송신기의 배터리를 새 알카라인 전지나 완충한 충전지로 바꾼다.',
                '바디팩(핀·이어셋) 송신기라면 마이크 커넥터를 살짝 움직였을 때 소리가 끊기는지 확인한다. 끊기면 커넥터나 케이블 단선을 의심한다.',
                '해당 채널에 게이트가 걸려 있으면 작은 말끝이 잘려 끊기는 것처럼 들릴 수 있으므로 게이트 설정도 확인하고 필요하면 끈다.',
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
    detail: '무선 마이크 수신기, 스테이지박스, 건반·영상 PC',
  },
  {
    id: 'mixer',
    stepOrderOn: 2,
    name: '2. 믹싱 콘솔 X32',
    role: '믹서 (Console)',
    detail: '부팅이 끝나면 주일 예배용 씬(Scene)을 불러온다',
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
    role: '증폭',
    detail: '본당·모니터 앰프. 켜기 전에 앰프 볼륨과 메인 페이더를 내려 둔다',
  },
  {
    id: 'speaker',
    stepOrderOn: 5,
    name: '5. 메인 스피커',
    role: '최종 출력 확인',
    detail: '작은 음량의 음원으로 소리가 나는지 확인한 뒤 레벨을 올린다',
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
            ? '경고: 스피커 손상 위험'
            : '순서 오류: 신호가 흐르는 순서대로 켠다.',
          message: isAmpOrSpeaker
            ? `${device.name}를 ${expectedNext.name}보다 먼저 켜면, 그 뒤에 앞단 장비를 켤 때 생기는 순간적인 잡음(“퍽” 하는 과도 신호)이 앰프에서 증폭되어 스피커로 나간다. 이 충격은 스피커, 특히 고음 유닛을 손상시킬 수 있다.`
            : `켤 때에는 신호가 시작되는 쪽부터 차례로 켠다. 지금은 [${expectedNext.name}]의 전원을 먼저 켠다.`,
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
          headline: '켜는 순서 완료',
          message:
            '입력 소스 → 믹싱 콘솔 X32 → 외부 DSP → 파워앰프 → 메인 스피커 순서로 켰다. 다음에는 끄는 순서를 연습한다.',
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
            ? '경고: 스피커 손상 위험'
            : '끄는 순서 오류: 켤 때의 역순으로 끈다.',
          message: isUpstreamOffEarly
            ? `파워앰프와 스피커가 켜져 있는 상태에서 [${device.name}]의 전원을 먼저 끄면, 꺼질 때 생기는 “퍽” 하는 잡음이 앰프에서 증폭되어 스피커로 나가고 스피커 유닛을 손상시킬 수 있다.`
            : `끌 때에는 켤 때의 역순으로 끈다. 지금은 [${expectedNext.name}]의 전원을 먼저 내린다.`,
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
          headline: '끄는 순서 완료',
          message:
            '스피커와 파워앰프를 먼저 끄고 외부 DSP, 믹서, 입력 소스 순서로 껐다.',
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
              예배당이나 방송실에서 생긴 증상을 고른다.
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
                  3초 최우선 응급처치 ({activeFlow.label})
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
                <strong className="block mb-1 text-xs text-[var(--ink-muted)]">원인</strong>
                {finalResult.cause}
              </div>

              <div className="rounded-xl border border-[var(--amber)]/35 bg-[var(--amber-soft)]/60 p-4">
                <strong className="mb-2 block text-xs font-extrabold text-[var(--amber)]">
                  조치 순서 (베링거 X32/M32 기준)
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
                  AI 응급실에 이 상황 이어서 묻기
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
                  : '실습 2: 예배 후 장비 끄기 (Power OFF — 앰프·스피커 먼저 → 믹서 → 입력)'}
              </h3>
              <p className="m-0 mt-1 text-xs text-[var(--ink-muted)]">
                아래 다섯 장비 카드를 올바른 순서로 누른다. 순서가 틀리면 그 순서가 스피커에 어떤 문제를 일으키는지 바로 표시된다.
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
                      <span className="text-[var(--ink-muted)]">전원 꺼짐 ✓</span>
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
                      {mistakes === 0 ? '실수 없이 완료' : '순서 완료'}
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
                ▶ 켤 때 (Power ON) — 신호 흐름 순서
              </strong>
              <span className="text-[var(--ink)]">
                무선 수신기/악기 → X32 콘솔 → 외부 DSP → 파워앰프 → 메인 스피커 (앰프와 스피커는 마지막에 켠다)
              </span>
            </div>
            <div className="rounded-xl border border-[var(--danger)]/30 bg-[var(--danger-soft)]/50 p-3.5 text-xs">
              <strong className="block text-[var(--danger)] mb-1">
                ◀ 끌 때 (Power OFF) — 켤 때의 역순
              </strong>
              <span className="text-[var(--ink)]">
                메인 스피커 → 파워앰프 → 외부 DSP → X32 콘솔 → 무선 수신기/악기 (앰프와 스피커를 가장 먼저 끈다)
              </span>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
