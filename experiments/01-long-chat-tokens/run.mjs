// Asks the same questions two ways and records how many tokens are sent each time.
//   long:  every question goes into one chat
//   fresh: every question gets its own new chat
// Needs Node 20+ and the Claude Code CLI, already signed in. Set CLAUDE_BIN if `claude` is not on your PATH.
//   node run.mjs            runs everything (3 runs)
//   node run.mjs effort     runs only the long chat, 3 times each at low, medium and high effort (how much the model thinks).
//                           Name a level to run only that one: node run.mjs effort high
//   node run.mjs summary    rebuilds results/summary.json from the saved runs
import { spawn } from 'node:child_process';
import { randomUUID } from 'node:crypto';
import { existsSync, mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const MODEL = 'claude-haiku-5-5';
const SYSTEM = 'You are a helpful assistant. Answer in two short paragraphs.';
const RUNS = 3;
const EFFORTS = ['low', 'medium', 'high']; // the main test sets none of these, so the tool decides
const here = import.meta.dirname;
const questions = JSON.parse(readFileSync(join(here, 'questions.json'), 'utf8'));
const emptyFolder = mkdtempSync(join(tmpdir(), 'long-chat-')); // so no project files are picked up

// Lets this run from inside another Claude Code session.
const env = Object.fromEntries(Object.entries(process.env).filter(([k]) => !/^(CLAUDECODE$|CLAUDE_PID$|CLAUDE_EFFORT$|CLAUDE_CODE_(SESSION|CHILD|MESSAGING))/.test(k)));

function call(question, extra) {
  const args = ['-p', question, '--model', MODEL, '--system-prompt', SYSTEM, '--output-format', 'json',
    '--tools', '', '--setting-sources', '', '--strict-mcp-config', '--disable-slash-commands', ...extra];
  return new Promise((resolve, reject) => {
    const p = spawn(process.env.CLAUDE_BIN || 'claude', args, { cwd: emptyFolder, env, stdio: ['ignore', 'pipe', 'pipe'], timeout: 240_000 });
    let out = '', err = '';
    p.stdout.on('data', (d) => (out += d));
    p.stderr.on('data', (d) => (err += d));
    p.on('error', reject);
    p.on('close', (code) => {
      try {
        const r = JSON.parse(out);
        if (r.is_error) throw new Error(r.result);
        const u = r.usage;
        resolve({
          sent: u.input_tokens + u.cache_creation_input_tokens + u.cache_read_input_tokens,
          uncached: u.input_tokens, cacheWrite: u.cache_creation_input_tokens, cacheRead: u.cache_read_input_tokens,
          output: u.output_tokens, model: Object.keys(r.modelUsage).join(','), answer: r.result,
        });
      } catch (e) { reject(new Error(`exit ${code}: ${e.message} ${err.slice(0, 300)}`)); }
    });
  });
}

async function ask(run, mode, effort) {
  const calls = [];
  const id = randomUUID();
  for (const [i, question] of questions.entries()) {
    const extra = mode === 'fresh' ? ['--no-session-persistence'] : i === 0 ? ['--session-id', id] : ['--resume', id];
    if (effort) extra.push('--effort', effort);
    calls.push({ n: i + 1, question, ...(await call(question, extra)) });
  }
  const file = join(here, 'results', `run-${run}-${mode}${effort ? `-${effort}` : ''}.json`);
  writeFileSync(file, JSON.stringify({ run, mode, ...(effort && { effort }), date: new Date().toISOString().slice(0, 10), system: SYSTEM, calls }, null, 2) + '\n');
  console.log(`run ${run} ${mode}${effort ? ` ${effort}` : ''}: ${calls.reduce((t, c) => t + c.sent, 0)} tokens sent`);
}

function summary() {
  const load = (mode) => Array.from({ length: RUNS }, (_, i) => JSON.parse(readFileSync(join(here, 'results', `run-${i + 1}-${mode}.json`), 'utf8')).calls);
  const efforts = EFFORTS.filter((e) => existsSync(join(here, 'results', `run-${RUNS}-long-${e}.json`)));
  const total = (calls, key) => calls.reduce((t, c) => t + c[key], 0);
  const mean = (list) => Math.round(list.reduce((a, b) => a + b, 0) / list.length);
  const side = (runs) => ({
    totalSentPerRun: runs.map((r) => total(r, 'sent')),
    meanTotalSent: mean(runs.map((r) => total(r, 'sent'))),
    meanTotalOutput: mean(runs.map((r) => total(r, 'output'))),
    meanCacheRead: mean(runs.map((r) => total(r, 'cacheRead'))),
    meanCacheWrite: mean(runs.map((r) => total(r, 'cacheWrite'))),
    lastQuestionPerRun: runs.map((r) => r.at(-1).sent),
    meanSentByQuestion: questions.map((_, i) => mean(runs.map((r) => r[i].sent))),
  });
  const long = side(load('long')), fresh = side(load('fresh'));
  const s = { model: MODEL, runs: RUNS, questions: questions.length, long, fresh,
    timesMoreInTotal: +(long.meanTotalSent / fresh.meanTotalSent).toFixed(2),
    timesMoreOnLastQuestion: +(long.meanSentByQuestion.at(-1) / fresh.meanSentByQuestion.at(-1)).toFixed(2) };
  // Compared with the same fresh runs: a fresh question never sends back what the model wrote, so effort barely changes it.
  if (efforts.length) s.longByEffort = Object.fromEntries(efforts.map((e) => {
    const { totalSentPerRun, meanTotalSent, meanTotalOutput, lastQuestionPerRun, meanSentByQuestion } = side(load(`long-${e}`));
    return [e, { totalSentPerRun, meanTotalSent, meanTotalOutput, lastQuestionPerRun, timesMoreInTotal: +(meanTotalSent / fresh.meanTotalSent).toFixed(2), timesMoreOnLastQuestion: +(meanSentByQuestion.at(-1) / fresh.meanSentByQuestion.at(-1)).toFixed(2) }];
  }));
  writeFileSync(join(here, 'results', 'summary.json'), JSON.stringify(s, null, 2) + '\n');
  console.log(JSON.stringify(s, null, 1));
}

const all = Array.from({ length: RUNS }, (_, i) => i + 1);
if (process.argv[2] === 'effort') {
  for (const e of process.argv[3] ? [process.argv[3]] : EFFORTS) await Promise.all(all.map((r) => ask(r, 'long', e)));
} else if (process.argv[2] !== 'summary') {
  await Promise.all(all.map((r) => ask(r, 'long')));
  await Promise.all(all.map((r) => ask(r, 'fresh')));
}
summary();
