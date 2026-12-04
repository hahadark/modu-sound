# 모두의 음향교실 (`modu-sound`)

한국 교회 음향 봉사자를 위한 원리 중심 음향 학습 포털 (베링거 X32/M32/XR18/WING 기준).

- **라이브 URL:** https://modu-sound.pages.dev
- **스택:** Astro 5 (`output: 'static'`) · React 19 · MDX · Tailwind CSS v4 · TypeScript · Cloudflare Pages Functions

## 폴더 구조 (2~4단계 병렬 확장 구조)

```text
functions/
  api/chat.ts                # Cloudflare Pages Function (DeepSeek + KV 일일 한도)
src/
  content.config.ts          # Astro Content Layer (lessons 컬렉션)
  content/lessons/
    m0/, m1/                 # 1단계 공개 7강 (추후 m2/~m6/ 폴더에 병렬 추가)
  data/
    curriculum.ts            # 7개 모듈 33강 전체 목차 및 ready 플래그
    glossary.ts              # 음향·베링거 핵심 용어 66선
    ai-knowledge.ts          # AI 챗봇 지식 베이스 (프론트/백엔드 공용 순수 TS)
    emergency.ts             # 방송실 응급실 6대 증상
    checklist.ts             # 주일 예배 A4 체크리스트
  components/
    edu/                     # PrincipleCard, PracticeBox, BehringerTip, Term, QuizBlock, LessonComplete
    simulators/              # registry, SimulatorBridge, WaveSimulator, DbDistanceSimulator
    ai/                      # AiSoundTutor, ChurchProfileModal, SelectionAskTooltip
    layout/                  # HeaderControls, SearchModal
  pages/                     # /, /curriculum, /lessons/[slug], /lab, /behringer, /emergency, /glossary, /checklist
```

## 개발 및 배포 명령어

```bash
npm install
npm run dev       # 로컬 정적 개발 서버
npm run build     # TypeScript/Astro 체크 + 프로덕션 빌드 (dist/)
npm run cf:deploy # Cloudflare Pages 프로덕션 배포 (main)
```
