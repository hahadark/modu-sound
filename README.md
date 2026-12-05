# 모두의 음향교실 (`modu-sound`)

한국 교회 음향 봉사자를 위한 원리 중심 음향 학습 포털 (베링거 X32/M32/XR18/WING 기준).

- **라이브 URL:** https://modu-sound.pages.dev
- **스택:** Astro 5 (`output: 'static'`) · React 19 · MDX · Tailwind CSS v4 · TypeScript · Cloudflare Pages Functions

## 폴더 구조 (2~4단계 병렬 확장 구조)

```text
functions/
  api/chat.ts                # Cloudflare Pages Function (DeepSeek + KV 일일 한도)
  api/sync/                  # 동기화 코드 생성·조회·병합 (KV: PROGRESS_KV)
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

## 믹싱 실습 음원 (R2)

- 버킷 `modu-sound-media`의 `stems/jeoncheong-2026/s1…s6/<채널>.{webm,m4a}`. `functions/media/[[path]].ts`가 `/media/…`로 내보낸다(Range, CORS, 1년 immutable 캐시).
- 298초를 6구간으로 나눈 것은 디코드 메모리 때문이다(전곡 12트랙은 약 915MB, 한 구간은 약 153MB).
- 음원은 저장소에 넣지 않는다. 다시 만들 때는 `python scripts/stems/split.py <원본 폴더> <출력 폴더>`(ffmpeg, numpy) 후 `wrangler r2 object put … --remote`. 캐시가 길어서 내용을 바꾸면 경로의 판본 이름도 바꾼다.
- 로컬 확인: 같은 키로 `--local`에 올린 뒤 `npm run build && npm run cf:dev`.

## 학습자와 동기화

- 진도·퀴즈 결과는 학습자별로 localStorage에 저장한다. 교회 장비 프로필은 기기 공용이다.
- 6자리 동기화 코드를 만든 학습자만 서버(KV `modu-sound-progress`)에 저장한다. 마지막 쓰기 후 1년이 지나면 삭제된다.
- 병합 규칙은 `src/lib/sync-shared.ts`에 있다. 로컬에서 API까지 확인하려면 `npm run build` 후 `npm run cf:dev`를 쓴다.

## 개발 및 배포 명령어

```bash
npm install
npm run dev       # 로컬 정적 개발 서버
npm run build     # TypeScript/Astro 체크 + 프로덕션 빌드 (dist/)
npm run cf:deploy # Cloudflare Pages 프로덕션 배포 (main)
```
