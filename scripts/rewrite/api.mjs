// Claude API 호출 공통부. 키는 get-key.ps1 의 출력을 메모리로만 받아 SDK에 넘긴다.
// 키를 파일, 로그, 명령 인수, 환경 변수에 남기지 않는다.
import Anthropic from '@anthropic-ai/sdk';
import { execFileSync } from 'node:child_process';
import { appendFileSync } from 'node:fs';
import { homedir } from 'node:os';
import path from 'node:path';

export const MODEL = 'claude-fable-5-2';
// USD / 1M tokens
export const PRICE = { input: 8, output: 40, cacheWrite: 10, cacheRead: 0.2 };

const KEY_HELPER =
  process.env.CLAUDE_KEY_HELPER ??
  path.join(homedir(), '.orca/bots/bot/tools/claude-api/get-key.ps1');

let client;
export function getClient() {
  if (client) return client;
  let apiKey;
  try {
    apiKey = execFileSync(
      'powershell',
      ['-NoProfile', '-ExecutionPolicy', 'Bypass', '-File', KEY_HELPER],
      { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] },
    ).trim();
  } catch {
    throw new Error(`API 키를 읽지 못했다: ${KEY_HELPER}`);
  }
  if (!apiKey) throw new Error('키 도우미가 빈 값을 돌려주었다.');
  client = new Anthropic({ apiKey, maxRetries: 3 });
  return client;
}

export function cost(u) {
  return (
    ((u.input_tokens ?? 0) * PRICE.input +
      (u.output_tokens ?? 0) * PRICE.output +
      (u.cache_creation_input_tokens ?? 0) * PRICE.cacheWrite +
      (u.cache_read_input_tokens ?? 0) * PRICE.cacheRead) /
    1e6
  );
}

export async function generate({ system, prompt, effort = 'high', label, usageLog }) {
  const stream = getClient().messages.stream({
    model: MODEL,
    max_tokens: 64000,
    output_config: { effort },
    system: [{ type: 'text', text: system, cache_control: { type: 'ephemeral' } }],
    messages: [{ role: 'user', content: prompt }],
  });
  const msg = await stream.finalMessage();
  const u = msg.usage;
  const record = {
    at: new Date().toISOString(),
    label,
    model: msg.model,
    effort,
    stop_reason: msg.stop_reason,
    input_tokens: u.input_tokens,
    output_tokens: u.output_tokens,
    cache_creation_input_tokens: u.cache_creation_input_tokens ?? 0,
    cache_read_input_tokens: u.cache_read_input_tokens ?? 0,
    usd: Number(cost(u).toFixed(4)),
  };
  if (usageLog) appendFileSync(usageLog, JSON.stringify(record) + '\n');
  // 거절이나 잘림은 다른 모델로 대체하지 않고 실패로 처리한다.
  if (msg.stop_reason !== 'end_turn') {
    throw new Error(`${label}: stop_reason=${msg.stop_reason}`);
  }
  const text = msg.content
    .filter((b) => b.type === 'text')
    .map((b) => b.text)
    .join('');
  return { text, record };
}

export async function countTokens(system, prompt) {
  const r = await getClient().messages.countTokens({
    model: MODEL,
    system,
    messages: [{ role: 'user', content: prompt }],
  });
  return r.input_tokens;
}
