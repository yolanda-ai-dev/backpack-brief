// Free tests for the Task 4 command, scripts/live-run.mjs.
//
// The network is a stand-in function written in this file. The key is a
// made-up word. Each run writes into a new empty temporary folder outside
// the project, which is removed at the end. Nothing is written to
// samples/live-runs/. No paid call, no real network call, no .env file.

import { test, after } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, readFileSync, readdirSync, rmSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import os from 'node:os';
import path from 'node:path';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

// Block the real network. Any real request is counted and refused.
let realFetchCalls = 0;
globalThis.fetch = async () => {
  realFetchCalls += 1;
  throw new Error('the real network is blocked in tests');
};

const { liveRun, NEWSLETTERS } = await import('../scripts/live-run.mjs');

const MADE_UP_KEY = 'made-up-key-for-tests-0123456789';
const env = { ANTHROPIC_API_KEY: MADE_UP_KEY, EXTRACTION_MODEL: 'made-up-model-nine' };

const tempFolders = [];
function newFolder() {
  const folder = mkdtempSync(path.join(os.tmpdir(), 'backpack-brief-live-run-test-'));
  tempFolders.push(folder);
  return folder;
}
after(() => {
  for (const folder of tempFolders) rmSync(folder, { recursive: true, force: true });
});

// A made-up item that is in no newsletter and no saved sample.
function madeUpItem(n) {
  return {
    title: `Kite Festival ${n}`,
    date: '2031-04-09',
    endDate: null,
    startTime: '09:05',
    endTime: null,
    kind: 'event',
    actionNeeded: false,
    forWhom: 'all',
    onlyIf: false,
    onlyIfCondition: null,
    originalSentence: `The Kite Festival number ${n} is on April 9.`,
  };
}

function goodReply(n) {
  return {
    status: 200,
    body: JSON.stringify({
      id: `made-up-reply-${n}`,
      type: 'message',
      role: 'assistant',
      model: 'made-up-model-nine',
      content: [{ type: 'text', text: JSON.stringify([madeUpItem(n)]) }],
      stop_reason: 'end_turn',
    }),
  };
}

// A stand-in for the network. answers[i] is what call number i+1 gets:
// { status, body } or { fail: true } for a network failure.
function standIn(answers) {
  const calls = [];
  const fn = async (url, init) => {
    calls.push({ url, init });
    const answer = answers[calls.length - 1] ?? { status: 500, body: '{"type":"error","error":{"type":"too_many_calls"}}' };
    if (answer.fail) {
      const error = new Error(`could not connect with ${MADE_UP_KEY}`);
      error.name = 'TimeoutError';
      throw error;
    }
    return { status: answer.status, ok: answer.status >= 200 && answer.status < 300, text: async () => answer.body };
  };
  return { fn, calls };
}

async function run(answers, extra = {}) {
  const outDir = extra.outDir ?? newFolder();
  const net = standIn(answers);
  const printed = [];
  const outcome = await liveRun({
    env: extra.env ?? env,
    fetchFn: net.fn,
    outDir,
    now: extra.now ?? new Date('2031-04-01T10:00:00.000Z'),
    print: (line) => printed.push(String(line)),
  });
  const files = readdirSync(outDir);
  const fileText = files.length === 1 ? readFileSync(path.join(outDir, files[0]), 'utf8') : null;
  return { outcome, calls: net.calls, printed: printed.join('\n'), files, fileText, outDir };
}

test('there are three newsletters, so one run is three calls', () => {
  assert.equal(NEWSLETTERS.length, 3);
});

test('three good answers: exactly 3 calls are made, one for each newsletter', async () => {
  const r = await run([goodReply(1), goodReply(2), goodReply(3)]);
  assert.equal(r.outcome.ok, true);
  assert.equal(r.outcome.callsMade, 3);
  assert.equal(r.calls.length, 3);
});

test('three good answers: each call carries a different newsletter, in the order of the list', async () => {
  const r = await run([goodReply(1), goodReply(2), goodReply(3)]);
  r.calls.forEach((call, i) => {
    const sent = JSON.parse(call.init.body).messages[0].content;
    const newsletter = readFileSync(path.join(root, NEWSLETTERS[i].file), 'utf8');
    assert.ok(sent.includes(newsletter), `call ${i + 1} holds ${NEWSLETTERS[i].file}`);
    assert.ok(sent.includes(NEWSLETTERS[i].source), `call ${i + 1} names ${NEWSLETTERS[i].source}`);
  });
});

test('three good answers: one file is saved, named after the start of the run, marked finished', async () => {
  const r = await run([goodReply(1), goodReply(2), goodReply(3)]);
  assert.deepEqual(r.files, ['run-2031-04-01T10-00-00-000Z.json']);
  const saved = JSON.parse(r.fileText);
  assert.equal(saved.finished, true);
  assert.equal(saved.callsMade, 3);
  assert.equal(saved.stoppedBecause, null);
  assert.equal(saved.modelAsked, 'made-up-model-nine');
});

test('the saved file holds what came back, not answers typed into the command', async () => {
  const r = await run([goodReply(1), goodReply(2), goodReply(3)]);
  const saved = JSON.parse(r.fileText);
  assert.deepEqual(saved.newsletters.map((n) => n.items.map((i) => i.title)), [
    ['Kite Festival 1'], ['Kite Festival 2'], ['Kite Festival 3'],
  ]);
  assert.deepEqual(saved.newsletters.map((n) => n.rawReply.id), [
    'made-up-reply-1', 'made-up-reply-2', 'made-up-reply-3',
  ]);
});

test('the key is sent in the request header, and is never printed and never saved', async () => {
  const r = await run([goodReply(1), goodReply(2), goodReply(3)]);
  assert.equal(r.calls[0].init.headers['x-api-key'], MADE_UP_KEY);
  assert.equal(r.printed.includes(MADE_UP_KEY), false);
  assert.equal(r.fileText.includes(MADE_UP_KEY), false);
  assert.equal(/x-api-key/i.test(r.fileText), false);
});

test('the request is never saved: the file holds no instructions and no message sent to the AI', async () => {
  const r = await run([goodReply(1), goodReply(2), goodReply(3)]);
  assert.equal(r.fileText.includes('<newsletter>'), false);
  assert.equal(r.fileText.includes('anthropic-version'), false);
  assert.equal(r.fileText.includes('You read one school'), false);
});

test('an error on the first call: the command stops after 1 call and makes no retry', async () => {
  const r = await run([
    { status: 500, body: '{"type":"error","error":{"type":"api_error","message":"boom"}}' },
    goodReply(2), goodReply(3),
  ]);
  assert.equal(r.outcome.ok, false);
  assert.equal(r.outcome.callsMade, 1);
  assert.equal(r.calls.length, 1);
  assert.match(r.printed, /STOPPED\. No further call was made\. Calls made in this run: 1/);
});

test('an "overloaded" error (529) on the second call: the command stops after 2 calls, no retry, no third call', async () => {
  const r = await run([
    goodReply(1),
    { status: 529, body: '{"type":"error","error":{"type":"overloaded_error","message":"busy"}}' },
    goodReply(3),
  ]);
  assert.equal(r.outcome.ok, false);
  assert.equal(r.calls.length, 2);
  const saved = JSON.parse(r.fileText);
  assert.equal(saved.finished, false);
  assert.equal(saved.callsMade, 2);
  assert.equal(saved.newsletters.length, 2);
  assert.match(saved.stoppedBecause, /ai-error/);
});

test('a "too many requests" error (429) on the third call: 3 calls, no fourth', async () => {
  const r = await run([
    goodReply(1), goodReply(2),
    { status: 429, body: '{"type":"error","error":{"type":"rate_limit_error","message":"slow down"}}' },
    goodReply(4),
  ]);
  assert.equal(r.outcome.ok, false);
  assert.equal(r.calls.length, 3);
});

test('a network failure on the first call: the command stops after 1 call and makes no retry', async () => {
  const r = await run([{ fail: true }, goodReply(2), goodReply(3)]);
  assert.equal(r.outcome.ok, false);
  assert.equal(r.calls.length, 1);
  assert.equal(JSON.parse(r.fileText).finished, false);
});

test('a network failure whose message holds the key: the key is not printed and not saved', async () => {
  const r = await run([{ fail: true }]);
  assert.equal(r.printed.includes(MADE_UP_KEY), false);
  assert.equal(r.fileText.includes(MADE_UP_KEY), false);
});

test('owner rule: a reply that cannot be read stops the command with no further call, like a service error', async () => {
  const notAList = {
    status: 200,
    body: JSON.stringify({ content: [{ type: 'text', text: 'Sorry, here are some words.' }], stop_reason: 'end_turn' }),
  };
  const r = await run([goodReply(1), notAList, goodReply(3)]);
  assert.equal(r.outcome.ok, false);
  assert.equal(r.calls.length, 2);
  assert.match(JSON.parse(r.fileText).stoppedBecause, /bad-reply/);
});

test('owner rule: a reply with one bad item stops the command with no further call', async () => {
  const oneBad = {
    status: 200,
    body: JSON.stringify({
      content: [{ type: 'text', text: JSON.stringify([madeUpItem(1), { ...madeUpItem(2), title: '' }]) }],
      stop_reason: 'end_turn',
    }),
  };
  const r = await run([oneBad, goodReply(2), goodReply(3)]);
  assert.equal(r.outcome.ok, false);
  assert.equal(r.calls.length, 1);
});

test('when the AI service sends the key back in an error, it is taken out of what is printed and saved', async () => {
  const r = await run([
    { status: 401, body: JSON.stringify({ type: 'error', error: { type: 'authentication_error', message: `bad ${MADE_UP_KEY}` } }) },
  ]);
  assert.equal(r.calls.length, 1);
  assert.equal(r.printed.includes(MADE_UP_KEY), false);
  assert.equal(r.fileText.includes(MADE_UP_KEY), false);
  assert.match(r.printed, /\[key removed\]/);
  assert.match(r.fileText, /\[key removed\]/);
});

test('when a good reply holds the key in its text, it is taken out of what is saved', async () => {
  const leaky = goodReply(1);
  leaky.body = leaky.body.replace('made-up-reply-1', `made-up-reply-${MADE_UP_KEY}`);
  const r = await run([leaky, goodReply(2), goodReply(3)]);
  assert.equal(r.fileText.includes(MADE_UP_KEY), false);
  assert.equal(r.printed.includes(MADE_UP_KEY), false);
});

test('with no key set, no call is made at all', async () => {
  const r = await run([goodReply(1)], { env: { EXTRACTION_MODEL: 'made-up-model-nine' } });
  assert.equal(r.outcome.ok, false);
  assert.equal(r.calls.length, 0);
});

test('with no model name set, no call is made at all', async () => {
  const r = await run([goodReply(1)], { env: { ANTHROPIC_API_KEY: MADE_UP_KEY } });
  assert.equal(r.outcome.ok, false);
  assert.equal(r.calls.length, 0);
});

test('the model asked for comes from the setting, not from a name in the command', async () => {
  const r = await run([goodReply(1), goodReply(2), goodReply(3)], {
    env: { ANTHROPIC_API_KEY: MADE_UP_KEY, EXTRACTION_MODEL: 'another-made-up-model' },
  });
  assert.deepEqual(r.calls.map((c) => JSON.parse(c.init.body).model), [
    'another-made-up-model', 'another-made-up-model', 'another-made-up-model',
  ]);
});

test('a second run with the same start time does not write over the first, and makes no call', async () => {
  const first = await run([goodReply(1), goodReply(2), goodReply(3)]);
  const second = await run([goodReply(7), goodReply(8), goodReply(9)], { outDir: first.outDir });
  assert.equal(second.outcome.ok, false);
  assert.equal(second.calls.length, 0);
  assert.equal(second.fileText, first.fileText);
});

test('two runs started at different moments save two different files', async () => {
  const first = await run([goodReply(1), goodReply(2), goodReply(3)]);
  const second = await run([goodReply(4), goodReply(5), goodReply(6)], {
    outDir: first.outDir, now: new Date('2031-04-01T10:00:00.001Z'),
  });
  assert.equal(second.outcome.ok, true);
  assert.equal(second.files.length, 2);
});

test('the command file holds no key, no model name, and never opens a settings file itself', () => {
  const code = readFileSync(path.join(root, 'scripts/live-run.mjs'), 'utf8');
  const codeLines = code.split('\n').filter((line) => !line.trim().startsWith('//')).join('\n');
  assert.doesNotMatch(code, /sk-ant|sk-[A-Za-z0-9_-]{20,}/);
  assert.doesNotMatch(codeLines, /claude|opus|sonnet|haiku/i);
  // A settings file name such as ".env.local" or ".env" in quotes. Reading
  // the settings Node already loaded ("process.env") is not opening a file.
  assert.doesNotMatch(codeLines, /\.env\.[a-z]|\.env["'`]|env-file/);
  assert.doesNotMatch(codeLines, /dotenv|loadEnvFile/);
});

test('npm test can never start a paid run: the command file is not named like a test, and importing it runs nothing', () => {
  assert.doesNotMatch('live-run.mjs', /\.test\.|^test-|[._-]test\./);
  assert.equal(realFetchCalls, 0);
});

test('the real network was never used in this file', () => {
  assert.equal(realFetchCalls, 0);
});
