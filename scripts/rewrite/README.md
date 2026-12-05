# 글 재작성 스크립트 (Claude Fable)

강의와 안내 글을 `claude-fable-5-2`로 새로 쓴다. 기존 글은 사실 자료로만 넘긴다.

## 준비

```bash
npm install                              # 저장소 루트
npm install --prefix scripts/rewrite     # Claude SDK
```

API 키는 `~/.orca/bots/bot/tools/claude-api/get-key.ps1`의 출력을 메모리로만 받는다.
다른 위치면 `CLAUDE_KEY_HELPER`로 지정한다. 키를 파일이나 환경 파일에 적지 않는다.

## 2차 작업 순서

```bash
# 1) 시범 2강을 뺀 31강. 현재 파일이 아니라 BASE 커밋(8b7c38b)의 원고를 자료로 읽는다.
node scripts/rewrite/rewrite.mjs --all --skip m1-01,m3-01

# 2) 용어 사전, 페이지 안내 글, 시뮬레이터 문구는 파일 하나씩
node scripts/rewrite/rewrite.mjs --file src/data/glossary.ts

# 3) 검사
node scripts/rewrite/rewrite.mjs --check --all
npm run build
```

- 검사에서 떨어진 강의는 `rejected/`에 남고 원고를 덮어쓰지 않는다. 해당 id만 다시 돌린다.
- 자동 검사는 구조(import, 컴포넌트, 용어 id, 퀴즈, SVG 속성)와 몇 가지 문체만 본다. 사실 확인은 읽어서 한다.
- 강의별로 바로잡을 사실이 있으면 `notes/<id>.md`에 적는다. 프롬프트에 자동으로 붙는다.
- 공통 문체·정확성 규칙은 `style.md`에 있다.
- `--file` 방식은 아직 API로 돌려 보지 않았다. 첫 파일(특히 시뮬레이터 컴포넌트)은 `git diff`로
  문자열 외의 코드가 바뀌지 않았는지 확인한다. 한 파일의 출력은 64,000 토큰(추론 포함)을 넘을 수 없다.
- 시뮬레이터의 버튼·프리셋 이름을 바꾸면 그것을 인용한 강의 본문도 함께 고쳐야 한다.
- 호출마다 토큰과 비용이 `usage.jsonl`에 쌓인다. `--count`는 입력 토큰만 무료로 센다.
