// 강의 MDX 및 기타 한국어 글을 Claude Fable로 새로 쓴다.
//
//   node scripts/rewrite/rewrite.mjs m1-01 m3-01          지정한 강의
//   node scripts/rewrite/rewrite.mjs --all --skip m1-01,m3-01
//   node scripts/rewrite/rewrite.mjs --file src/data/glossary.ts   용어 사전·페이지·시뮬레이터 문구
//   node scripts/rewrite/rewrite.mjs --count --all        입력 토큰만 센다(무료)
//   node scripts/rewrite/rewrite.mjs --check --all        현재 파일 검사만 한다(API 호출 없음)
//
// 옵션: --effort low|medium|high  --concurrency N
// 원본은 git의 BASE 커밋에서 읽으므로 다시 돌려도 새 글을 원본으로 삼지 않는다.
// 강의별 검토 메모가 notes/<id>.md 에 있으면 프롬프트에 덧붙인다.
import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { generate, countTokens, PRICE } from './api.mjs';

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(here, '../..');
const BASE = process.env.REWRITE_BASE ?? '8b7c38b';
const usageLog = path.join(here, 'usage.jsonl');
const STYLE = readFileSync(path.join(here, 'style.md'), 'utf8');

const args = process.argv.slice(2);
const opt = (name, fallback) => {
  const i = args.indexOf(name);
  return i === -1 ? fallback : args.splice(i, 2)[1];
};
const flag = (name) => {
  const i = args.indexOf(name);
  if (i === -1) return false;
  args.splice(i, 1);
  return true;
};
const effort = opt('--effort', 'high');
const concurrency = Number(opt('--concurrency', '3'));
const skip = new Set((opt('--skip', '') || '').split(',').filter(Boolean));
const fileTarget = opt('--file', null);
const countOnly = flag('--count');
const checkOnly = flag('--check');
const all = flag('--all');

const read = (rel) => readFileSync(path.join(root, rel), 'utf8').replace(/\r\n/g, '\n');
const readBase = (rel) =>
  execFileSync('git', ['show', `${BASE}:${rel}`], { cwd: root, encoding: 'utf8', maxBuffer: 1 << 25 })
    .replace(/\r\n/g, '\n');

const { LESSONS, MODULES } = await import('../../src/data/curriculum.ts');

const glossary = readdirSync(path.join(root, 'src/data'))
  .filter((f) => /^glossary.*\.ts$/.test(f))
  .flatMap((f) =>
    [...read(`src/data/${f}`).matchAll(/id:\s*'([^']+)',\s*\n?\s*term:\s*'([^']+)'/g)].map((m) => ({
      id: m[1],
      term: m[2],
    })),
  );
const glossaryIds = new Set(glossary.map((g) => g.id));

const lessonPath = (id) => `src/content/lessons/${id.split('-')[0]}/${id}.mdx`;

// 시뮬레이터 소스 전체 대신, 화면에 보이는 글과 조작 범위가 담긴 줄만 보낸다.
function simulatorFacts(mdx) {
  const files = [...mdx.matchAll(/from '\.\.\/\.\.\/\.\.\/components\/simulators\/(\w+)\.tsx'/g)];
  return files
    .map(([, name]) => {
      const lines = read(`src/components/simulators/${name}.tsx`)
        .split('\n')
        .filter((l) => /[가-힣]|MIN_|MAX_|\b(freq|hpfFreq|gain|name)\s*:|min=\{|max=\{/.test(l))
        .filter((l) => !/^\s*(\/\/|\{\/\*)/.test(l))
        .map((l) => l.trim());
      return `### ${name} (화면 문구와 설정값 발췌)\n${lines.join('\n')}`;
    })
    .join('\n\n');
}

function lessonPrompt(id) {
  const meta = LESSONS.find((l) => l.id === id);
  if (!meta) throw new Error(`커리큘럼에 없는 강의: ${id}`);
  const mod = MODULES.find((m) => m.id === meta.moduleId);
  const original = readBase(lessonPath(id));
  const notesFile = path.join(here, 'notes', `${id}.md`);
  const outline = LESSONS.map((l) => `${l.id} ${l.title}: ${l.summary}`).join('\n');
  const sims = simulatorFacts(original);

  return `강의 ${id} 하나를 새로 써라.

## 커리큘럼 정보
모듈: ${mod.code} ${mod.title} — ${mod.description}
제목: ${meta.title}
부제: ${meta.subtitle}
학습 범위(요약): ${meta.summary}
베링거 초점: ${meta.behringerFocus}

## 전체 강의 목록 (다른 강의가 맡는 내용은 깊게 반복하지 않는다)
${outline}

## 파일 형식 규칙 (지키지 않으면 사이트 빌드가 깨진다)
- 출력은 완성된 MDX 파일 전체다. 설명, 머리말, 코드 펜스 없이 첫 줄 \`---\`부터 낸다.
- frontmatter의 키 구성은 그대로 둔다. id, moduleId, order, duration, simulatorIds 값은 바꾸지 않는다. title은 담백하면 그대로 두고, subtitle, summary, behringerFocus, learningGoals는 새 본문에 맞게 다시 써도 된다. 값은 작은따옴표 문자열이며 값 안에 작은따옴표를 넣지 않는다.
- import 줄은 글자 하나 바꾸지 않고 모두 유지한다.
- 시뮬레이터 컴포넌트 임베드 줄(예: \`<WaveSimulator client:load />\`)은 props까지 그대로 두고, 위치는 흐름에 맞게 옮겨도 된다.
- PrincipleCard, PracticeBox, BehringerTip, QuizBlock 컴포넌트를 기존과 같은 종류와 개수로 쓴다. props 이름과 \`mode="solo" | "leader"\`, \`client:visible\` 같은 지시어를 유지한다. 제목과 내용은 새로 쓴다.
- QuizBlock의 questions 데이터 구조(question, options 4개, answerIndex, explanation)를 유지한다. 문항은 새로 써도 되며 answerIndex(0부터)는 새 보기에 맞춘다. 정답 위치가 한 번호에 몰리지 않게 한다. 문항은 본문을 이해했는지 가리는 것이어야 하고, 보기만 읽어도 답이 보이는 우스꽝스러운 오답은 쓰지 않는다.
- 용어 링크는 \`<Term client:visible id="...">글</Term>\` 형식이며 아래 목록에 있는 id만 쓴다. 한 용어는 처음 나오는 곳에서 한 번만 건다.
- 컴포넌트와 HTML 태그 안에서는 마크다운 표기 대신 HTML 태그(<p>, <ul>, <ol>, <li>, <code>, <strong>)를 쓴다.
- 본문에 날것의 \`<\`, \`>\`, \`{\`, \`}\` 문자를 쓰지 않는다("미만", "이상"처럼 말로 쓴다).
- SVG 도해(<figure>)가 있으면 좌표와 구조는 그대로 두고 안의 한국어만 다듬는다. 속성 이름은 kebab-case(stroke-width, text-anchor, font-size) 그대로 둔다. 글자를 늘리면 도해에서 넘치므로 기존 글자 수를 넘기지 않는다. 도해의 위치와 그림 번호 언급은 새 본문에 맞춘다.
- 절 제목은 \`## 1. 제목\` 형식이다.

## 용어 id 목록
${glossary.map((g) => `${g.id}=${g.term}`).join('; ')}
${sims ? `\n## 시뮬레이터 자료\n${sims}\n` : ''}${
    existsSync(notesFile) ? `\n## 이 강의의 검토 메모 (반드시 반영)\n${readFileSync(notesFile, 'utf8')}\n` : ''
  }
## 기존 원고 (사실 자료. 문장과 구성을 따라 쓰지 않는다)
${original}`;
}

function filePrompt(rel) {
  return `아래 파일(${rel})에서 사용자 화면에 보이는 한국어 글을 위 지침에 따라 새로 써라.

규칙:
- 코드 구조, 식별자, id, 키 이름, 숫자 설정값, import, 클래스 이름, 배열의 항목 수와 순서는 바꾸지 않는다. 바꾸는 것은 사람이 읽는 한국어 문자열과 JSX 텍스트뿐이다.
- 버튼 라벨과 프리셋 이름처럼 강의 본문이 인용하는 짧은 이름은 바꾸지 않는다.
- 용어 사전의 term은 유지하고 설명만 다시 쓴다.
- 출력은 파일 전체이며 설명이나 코드 펜스를 붙이지 않는다.

## 파일 내용
${readBase(rel)}`;
}

const tags = (s, name) => (s.match(new RegExp(`<${name}[\\s/>]`, 'g')) ?? []).length;
const lines = (s, re) => s.split('\n').filter((l) => re.test(l)).map((l) => l.trim());
const field = (s, key) => s.match(new RegExp(`^${key}:\\s*(.*)$`, 'm'))?.[1];

export function checkLesson(id, text) {
  const original = readBase(lessonPath(id));
  const errors = [];
  const warnings = [];
  if (!text.startsWith('---\n')) errors.push('frontmatter 없음');
  const fm = (s) => s.split(/^---$/m)[1] ?? '';
  const keys = (s) => [...fm(s).matchAll(/^(\w+):/gm)].map((m) => m[1]).join();
  if (keys(text) !== keys(original)) errors.push(`frontmatter 키 다름: ${keys(text)}`);
  for (const k of ['id', 'moduleId', 'order', 'duration', 'simulatorIds']) {
    if (field(text, k) !== field(original, k)) errors.push(`frontmatter ${k} 값 변경`);
  }
  if (lines(text, /^import /).join('\n') !== lines(original, /^import /).join('\n')) errors.push('import 줄 변경');
  const embeds = /^\s*<\w+Simulator\b/;
  if (lines(text, embeds).join() !== lines(original, embeds).join()) errors.push('시뮬레이터 임베드 변경');
  for (const name of ['PrincipleCard', 'PracticeBox', 'BehringerTip', 'QuizBlock', 'figure', 'svg', 'rect', 'path', 'line']) {
    if (tags(text, name) !== tags(original, name)) {
      errors.push(`<${name}> 개수 ${tags(original, name)} → ${tags(text, name)}`);
    }
  }
  for (const [, termId] of text.matchAll(/<Term\b[^>]*\bid="([^"]+)"/g)) {
    if (!glossaryIds.has(termId)) errors.push(`없는 용어 id: ${termId}`);
  }
  if (/\b(strokeWidth|textAnchor|fontSize|fillOpacity|fontWeight|strokeDasharray)=/.test(text)) errors.push('SVG camelCase 속성');
  const questions = (text.match(/\bquestion:/g) ?? []).length;
  const answers = [...text.matchAll(/\banswerIndex:\s*(\d+)/g)].map((m) => Number(m[1]));
  if (!questions || answers.length !== questions || answers.some((a) => a > 3)) errors.push('퀴즈 구조 이상');

  const body = text.split(/^---$/m).slice(2).join('---');
  if (/\*\*/.test(body)) warnings.push('마크다운 굵게 사용');
  if (/\p{Extended_Pictographic}/u.test(body)) warnings.push('이모지 사용');
  const translated = body.match(/이를 [^.\n]{1,40}(이라|라) 한다|예로 든다|요소가 [^.\n]{1,30}이다/g);
  if (translated) warnings.push(`번역투: ${translated.join(' / ')}`);
  const prose = body.split(/<QuizBlock/)[0];
  if (/[가-힣]\?(\s|<|$)/m.test(prose)) warnings.push('본문에 의문문');
  return { errors, warnings, answers };
}

// 목록 페이지가 curriculum.ts를 읽으므로 새 부제·요약을 같은 값으로 맞춘다.
function syncCurriculum(id, text) {
  const file = path.join(root, 'src/data/curriculum.ts');
  const src = readFileSync(file, 'utf8');
  const start = src.indexOf(`id: '${id}',`);
  const end = src.indexOf('\n  },', start);
  let block = src.slice(start, end);
  for (const key of ['title', 'subtitle', 'summary', 'behringerFocus']) {
    const value = field(text, key)?.replace(/^'(.*)'$/, '$1');
    if (value === undefined) continue;
    const literal = `'${value.replace(/\\/g, '\\\\').replace(/'/g, "\\'")}'`;
    block = block.replace(new RegExp(`(\\b${key}:\\s*)'(?:[^'\\\\]|\\\\.)*'`), (_, p) => p + literal);
  }
  writeFileSync(file, src.slice(0, start) + block + src.slice(end));
}

const unfence = (s) => s.trim().replace(/^```\w*\n/, '').replace(/\n```$/, '') + '\n';

async function rewriteLesson(id) {
  const prompt = lessonPrompt(id);
  if (countOnly) return { id, input: await countTokens(STYLE, prompt), chars: readBase(lessonPath(id)).length };
  const { text, record } = await generate({ system: STYLE, prompt, effort, label: id, usageLog });
  const mdx = unfence(text);
  const { errors, warnings, answers } = checkLesson(id, mdx);
  if (errors.length) {
    // 검사를 통과하지 못한 출력은 원고를 덮어쓰지 않고 따로 남긴다.
    mkdirSync(path.join(here, 'rejected'), { recursive: true });
    writeFileSync(path.join(here, 'rejected', `${id}.mdx`), mdx);
  } else {
    writeFileSync(path.join(root, lessonPath(id)), mdx);
    syncCurriculum(id, mdx);
  }
  console.log(`${id}: ${errors.length ? 'FAIL' : 'ok'} in=${record.input_tokens + record.cache_creation_input_tokens + record.cache_read_input_tokens} out=${record.output_tokens} $${record.usd} 정답=${answers.join('')}`);
  for (const e of errors) console.log(`  오류: ${e}`);
  for (const w of warnings) console.log(`  주의: ${w}`);
  return { id, errors };
}

if (fileTarget) {
  const prompt = filePrompt(fileTarget);
  if (countOnly) {
    console.log(`${fileTarget}: 입력 ${await countTokens(STYLE, prompt)} 토큰`);
  } else {
    const { text, record } = await generate({ system: STYLE, prompt, effort, label: fileTarget, usageLog });
    writeFileSync(path.join(root, fileTarget), unfence(text));
    console.log(`${fileTarget}: out=${record.output_tokens} $${record.usd}. git diff 확인 후 npm run build 로 검사한다.`);
  }
} else {
  const ids = (all ? LESSONS.map((l) => l.id) : args).filter((id) => !skip.has(id));
  if (!ids.length) {
    console.log('강의 id 또는 --all 이 필요하다.');
    process.exit(1);
  }
  if (checkOnly) {
    for (const id of ids) {
      const { errors, warnings } = checkLesson(id, read(lessonPath(id)));
      console.log(`${id}: ${errors.length ? 'FAIL' : 'ok'} ${[...errors, ...warnings].join(' | ')}`);
      if (errors.length) process.exitCode = 1;
    }
  } else {
    const queue = [...ids];
    const results = [];
    await Promise.all(
      Array.from({ length: Math.min(concurrency, ids.length) }, async () => {
        for (let id; (id = queue.shift()); ) {
          try {
            results.push(await rewriteLesson(id));
          } catch (e) {
            console.log(`${id}: FAIL ${e.message}`);
            results.push({ id, errors: [e.message] });
          }
        }
      }),
    );
    if (countOnly) {
      const input = results.reduce((a, r) => a + (r.input ?? 0), 0);
      const chars = results.reduce((a, r) => a + (r.chars ?? 0), 0);
      console.log(`강의 ${results.length}편: 입력 ${input} 토큰($${((input * PRICE.input) / 1e6).toFixed(2)}), 원문 ${chars}자`);
    }
    if (results.some((r) => r.errors?.length)) process.exitCode = 1;
  }
}
