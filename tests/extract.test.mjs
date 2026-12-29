// Free tests for Task 3 (the extraction code, without a live call).
// Every "network call" here is a stand-in function written in this file.
// The key is a made-up word. The real network is blocked for the whole file.
// These tests call no AI and never open any .env file.

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const read = (name) => readFileSync(path.join(root, name), 'utf8');

// Block the real network. Any real request made by the code under test
// is counted and refused.
let realFetchCalls = 0;
globalThis.fetch = async () => {
  realFetchCalls += 1;
  throw new Error('the real network is blocked in tests');
};

const { extractItems, readReply, INSTRUCTIONS } = await import('../lib/extract.ts');

const MADE_UP_KEY = 'made-up-key-for-tests';
const goodEnv = { ANTHROPIC_API_KEY: MADE_UP_KEY, EXTRACTION_MODEL: 'made-up-model-one' };

const FIELDS = [
  'id', 'title', 'date', 'endDate', 'startTime', 'endTime', 'kind',
  'actionNeeded', 'source', 'forWhom', 'onlyIf', 'onlyIfCondition', 'originalSentence',
];

// A stand-in for the network. It remembers every request it was given and
// answers with the status and body it was built with.
function standIn(body, status = 200) {
  const calls = [];
  const fn = async (url, init) => {
    calls.push({ url, init });
    const text = typeof body === 'string' ? body : JSON.stringify(body);
    return { status, ok: status >= 200 && status < 300, text: async () => text };
  };
  return { fn, calls };
}

// Wraps a list (or any text) the way the AI service wraps its reply.
function wrap(written, stopReason = 'end_turn') {
  const text = typeof written === 'string' ? written : JSON.stringify(written);
  return { type: 'message', role: 'assistant', content: [{ type: 'text', text }], stop_reason: stopReason };
}

// A made-up newsletter result that is in no saved sample.
const madeUpList = [
  {
    title: 'Kite Festival',
    date: '2031-04-09',
    endDate: '2031-04-10',
    startTime: '09:05',
    endTime: '11:45',
    kind: 'event',
    actionNeeded: false,
    forWhom: ['K', '2', '11'],
    onlyIf: true,
    onlyIfCondition: 'the wind is strong enough',
    originalSentence: 'The Kite Festival is April 9 and 10 if the wind is strong enough.',
  },
  {
    title: 'Return the library form',
    date: null,
    kind: 'reminder',
    actionNeeded: true,
    forWhom: 'all',
    onlyIf: false,
    originalSentence: 'Please return the library form.',
  },
];

const savedReply = JSON.parse(read('samples/example-ai-reply.json'));

// ---------------------------------------------------------------------
// Done means 1: a saved example reply (no network) gives items in the Task 2 shape
// ---------------------------------------------------------------------

test('the saved example reply comes back as items through extractItems, with a stand-in for the network', async () => {
  const net = standIn(savedReply);
  const result = await extractItems('Some newsletter text.', 'Maple Grove Elementary', { env: goodEnv, fetchFn: net.fn, today: '2027-01-04' });
  assert.equal(result.ok, true);
  assert.equal(net.calls.length, 1);
  const inside = JSON.parse(savedReply.content[0].text);
  assert.equal(result.items.length, inside.length);
  assert.deepEqual(result.items.map((i) => i.title), inside.map((i) => i.title));
});

test('every item from the saved example reply has exactly the thirteen fields of the Task 2 shape', () => {
  const result = readReply(savedReply, 'Maple Grove Elementary');
  assert.equal(result.ok, true);
  for (const item of result.items) {
    assert.deepEqual(Object.keys(item).sort(), [...FIELDS].sort());
  }
});

test('items from the saved example reply have the same field names as samples/expected-raw-items.json', () => {
  const expected = JSON.parse(read('samples/expected-raw-items.json'));
  const result = readReply(savedReply, 'Maple Grove Elementary');
  assert.deepEqual(Object.keys(result.items[0]).sort(), Object.keys(expected[0]).sort());
});

test('the values in the items are the values in the saved reply, not typed into the code', () => {
  const inside = JSON.parse(savedReply.content[0].text);
  const result = readReply(savedReply, 'Maple Grove Elementary');
  result.items.forEach((item, n) => {
    for (const field of ['title', 'date', 'endDate', 'startTime', 'endTime', 'kind', 'actionNeeded', 'forWhom', 'onlyIf', 'onlyIfCondition', 'originalSentence']) {
      assert.deepEqual(item[field], inside[n][field], `item ${n + 1}, field ${field}`);
    }
  });
});

test('a made-up reply written in this test comes back with its own values', async () => {
  const net = standIn(wrap(madeUpList));
  const result = await extractItems('Made-up text.', 'Pine Hollow Academy', { env: goodEnv, fetchFn: net.fn, today: '2031-04-01' });
  assert.equal(result.ok, true);
  assert.equal(result.items.length, 2);
  const [kite, form] = result.items;
  assert.deepEqual(
    [kite.title, kite.date, kite.endDate, kite.startTime, kite.endTime, kite.kind, kite.actionNeeded, kite.onlyIf, kite.onlyIfCondition],
    ['Kite Festival', '2031-04-09', '2031-04-10', '09:05', '11:45', 'event', false, true, 'the wind is strong enough'],
  );
  assert.deepEqual(kite.forWhom, ['K', '2', '11']);
  assert.equal(kite.originalSentence, 'The Kite Festival is April 9 and 10 if the wind is strong enough.');
  assert.equal(form.title, 'Return the library form');
  assert.equal(form.kind, 'reminder');
  assert.equal(form.actionNeeded, true);
  assert.equal(form.forWhom, 'all');
});

test('fields the AI left out (dates, times, condition) come back as null, so all thirteen fields are there', () => {
  const result = readReply(wrap(madeUpList), 'Pine Hollow Academy');
  const form = result.items[1];
  assert.deepEqual(Object.keys(form).sort(), [...FIELDS].sort());
  assert.deepEqual([form.date, form.endDate, form.startTime, form.endTime, form.onlyIfCondition], [null, null, null, null, null]);
});

test('the source on every item is the source name that was passed in', () => {
  const result = readReply(wrap(madeUpList), 'Pine Hollow Academy');
  assert.deepEqual(result.items.map((i) => i.source), ['Pine Hollow Academy', 'Pine Hollow Academy']);
});

test('every item gets an id, and no two ids in one reply are the same', () => {
  const result = readReply(wrap(madeUpList), 'Pine Hollow Academy');
  const ids = result.items.map((i) => i.id);
  assert.ok(ids.every((id) => typeof id === 'string' && id.length > 0));
  assert.equal(new Set(ids).size, ids.length);
});

test('an id or a source written by the AI is not used', () => {
  const list = [{ ...madeUpList[1], id: 'ai-made-id', source: 'Some Other School' }];
  const result = readReply(wrap(list), 'Pine Hollow Academy');
  assert.equal(result.ok, true);
  assert.notEqual(result.items[0].id, 'ai-made-id');
  assert.equal(result.items[0].source, 'Pine Hollow Academy');
});

test('readReply reads a saved reply with no network call at all', () => {
  const before = realFetchCalls;
  const result = readReply(savedReply, 'Maple Grove Elementary');
  assert.equal(result.ok, true);
  assert.equal(realFetchCalls, before);
});

test('the newsletter text and the source name are inside the request that is sent', async () => {
  const net = standIn(wrap([]));
  await extractItems('A very unusual sentence about zebras.', 'Pine Hollow Academy', { env: goodEnv, fetchFn: net.fn, today: '2031-04-01' });
  const body = JSON.parse(net.calls[0].init.body);
  const message = JSON.stringify(body.messages);
  assert.match(message, /A very unusual sentence about zebras\./);
  assert.match(message, /Pine Hollow Academy/);
  assert.equal(net.calls[0].init.method, 'POST');
});

test('an empty list from the AI is a good reply with no items', () => {
  const result = readReply(wrap([]), 'Pine Hollow Academy');
  assert.deepEqual(result, { ok: true, items: [] });
});

// ---------------------------------------------------------------------
// Done means 2: a broken reply gives a clear error and does not crash
// ---------------------------------------------------------------------

function assertClearError(result, code) {
  assert.equal(result.ok, false);
  assert.equal(result.error, code);
  assert.equal(typeof result.message, 'string');
  assert.ok(result.message.trim().length > 10, 'the message is a real sentence');
  assert.equal('items' in result, false);
}

async function viaNetwork(body, status = 200) {
  const net = standIn(body, status);
  return extractItems('Made-up text.', 'Pine Hollow Academy', { env: goodEnv, fetchFn: net.fn, today: '2031-04-01' });
}

test('a reply that is an object, not a list, gives a clear error', async () => {
  const result = await viaNetwork(wrap({ items: madeUpList }));
  assertClearError(result, 'bad-reply');
  assert.match(result.message, /not a list/i);
});

test('a reply that is plain words, not a list, gives a clear error', async () => {
  assertClearError(await viaNetwork(wrap('Sure! Here are the items you asked for.')), 'bad-reply');
});

test('a reply that is a number or a piece of text in JSON, not a list, gives a clear error', async () => {
  assertClearError(await viaNetwork(wrap('42')), 'bad-reply');
  assertClearError(await viaNetwork(wrap('"hello"')), 'bad-reply');
  assertClearError(await viaNetwork(wrap('null')), 'bad-reply');
});

test('an item with no title gives a clear error that names the item', async () => {
  const noTitle = { ...madeUpList[1] };
  delete noTitle.title;
  const result = await viaNetwork(wrap([madeUpList[0], noTitle]));
  assertClearError(result, 'bad-reply');
  assert.match(result.message, /Item 2/);
  assert.match(result.message, /no title/);
});

test('an item whose title is empty, only spaces, null, or a number gives a clear error', async () => {
  for (const title of ['', '   ', null, 7]) {
    const result = await viaNetwork(wrap([{ ...madeUpList[0], title }]));
    assertClearError(result, 'bad-reply');
    assert.match(result.message, /no title/);
  }
});

test('one bad item means no items come back at all, not a partial list', async () => {
  const result = await viaNetwork(wrap([madeUpList[0], { ...madeUpList[1], title: '' }]));
  assert.equal(result.ok, false);
  assert.equal(result.items, undefined);
});

test('an entry that is null, a word, or a list instead of an item gives a clear error', async () => {
  for (const entry of [null, 'Kite Festival', ['Kite Festival']]) {
    assertClearError(await viaNetwork(wrap([entry])), 'bad-reply');
  }
});

test('a wrong value in any other field gives a clear error', async () => {
  const wrong = [
    { date: '04/09/2031' },
    { date: '2031-02-30' },
    { date: 20310409 },
    { endDate: 'tomorrow' },
    { startTime: '9:05 AM' },
    { startTime: '25:00' },
    { endTime: '11.45' },
    { kind: 'party' },
    { kind: undefined },
    { actionNeeded: 'yes' },
    { forWhom: 'everyone' },
    { forWhom: [] },
    { forWhom: ['13'] },
    { forWhom: [3] },
    { forWhom: undefined },
    { onlyIf: 'true' },
    { onlyIf: true, onlyIfCondition: null },
    { onlyIf: true, onlyIfCondition: '  ' },
    { originalSentence: '' },
    { originalSentence: undefined },
  ];
  for (const change of wrong) {
    const result = await viaNetwork(wrap([{ ...madeUpList[0], ...change }]));
    assertClearError(result, 'bad-reply');
    assert.match(result.message, /Kite Festival/, `the message names the item for ${JSON.stringify(change)}`);
  }
});

test('a reply that was cut off part way gives a clear error', async () => {
  const cut = JSON.stringify(madeUpList).slice(0, 80);
  assertClearError(await viaNetwork(wrap(cut, 'max_tokens')), 'bad-reply');
  assertClearError(await viaNetwork(wrap(cut)), 'bad-reply');
});

test('a reply with no content, empty content, or content that is not text gives a clear error', async () => {
  for (const body of [{}, { content: [] }, { content: 'hello' }, { content: [{ type: 'image' }] }, { content: [null, 5] }, [], null, 12, 'words']) {
    assertClearError(await viaNetwork(JSON.stringify(body)), 'bad-reply');
  }
});

test('a reply from the service that is not JSON at all gives a clear error', async () => {
  assertClearError(await viaNetwork('<html>Bad gateway</html>'), 'bad-reply');
  assertClearError(await viaNetwork(''), 'bad-reply');
});

test('an error answer from the service gives a clear error and no items', async () => {
  assertClearError(await viaNetwork({ type: 'error', error: { type: 'overloaded_error', message: 'busy' } }, 529), 'ai-error');
  assertClearError(await viaNetwork('<html>oops</html>', 500), 'ai-error');
  assertClearError(await viaNetwork(wrap(madeUpList), 401), 'ai-error');
});

test('a network that fails gives a clear error instead of throwing', async () => {
  const throwing = async () => { throw new Error('connection refused'); };
  const result = await extractItems('Made-up text.', 'Pine Hollow Academy', { env: goodEnv, fetchFn: throwing });
  assertClearError(result, 'network');
  const throwsAtOnce = () => { throw new TypeError('boom'); };
  assertClearError(await extractItems('Made-up text.', 'Pine Hollow Academy', { env: goodEnv, fetchFn: throwsAtOnce }), 'network');
  const badBody = async () => ({ status: 200, text: async () => { throw new Error('stream broke'); } });
  assertClearError(await extractItems('Made-up text.', 'Pine Hollow Academy', { env: goodEnv, fetchFn: badBody }), 'network');
});

test('readReply does not throw for any broken thing it is handed', () => {
  for (const body of [undefined, null, 0, '', 'x', [], {}, { content: null }, { content: [{ type: 'text', text: 5 }] }, wrap('[{]'), wrap('[1, 2]'), wrap('[[]]')]) {
    const result = readReply(body, 'Pine Hollow Academy');
    assertClearError(result, 'bad-reply');
  }
});

test('empty newsletter text or an empty source name gives a clear error and no network call', async () => {
  const net = standIn(wrap(madeUpList));
  assertClearError(await extractItems('   ', 'Pine Hollow Academy', { env: goodEnv, fetchFn: net.fn }), 'empty-input');
  assertClearError(await extractItems('Made-up text.', '', { env: goodEnv, fetchFn: net.fn }), 'empty-input');
  assertClearError(await extractItems(undefined, undefined, { env: goodEnv, fetchFn: net.fn }), 'empty-input');
  assert.equal(net.calls.length, 0);
});

test('the made-up key never shows up in any error message', async () => {
  const results = [
    await viaNetwork({ type: 'error', error: { type: 'authentication_error', message: `bad key ${MADE_UP_KEY}` } }, 401),
    await viaNetwork(`not json ${MADE_UP_KEY}`, 500),
    await extractItems('Made-up text.', 'Pine Hollow Academy', { env: goodEnv, fetchFn: async () => { throw new Error(`failed with ${MADE_UP_KEY}`); } }),
  ];
  for (const result of results) {
    assert.equal(result.ok, false);
    assert.equal(JSON.stringify(result).includes(MADE_UP_KEY), false);
  }
});

// ---------------------------------------------------------------------
// Done means 3: no key means a clear "key is missing" error and no network call
// ---------------------------------------------------------------------

test('with the key not set, the answer is a clear "key is missing" error and the stand-in is never called', async () => {
  const net = standIn(wrap(madeUpList));
  const result = await extractItems('Made-up text.', 'Pine Hollow Academy', { env: { EXTRACTION_MODEL: 'made-up-model-one' }, fetchFn: net.fn });
  assertClearError(result, 'key-missing');
  assert.match(result.message, /key is missing/i);
  assert.match(result.message, /ANTHROPIC_API_KEY/);
  assert.equal(net.calls.length, 0);
});

test('a key that is empty or only spaces counts as missing, and no call is made', async () => {
  for (const key of ['', '   ', undefined]) {
    const net = standIn(wrap(madeUpList));
    const result = await extractItems('Made-up text.', 'Pine Hollow Academy', { env: { ANTHROPIC_API_KEY: key, EXTRACTION_MODEL: 'made-up-model-one' }, fetchFn: net.fn });
    assertClearError(result, 'key-missing');
    assert.equal(net.calls.length, 0);
  }
});

test('with the key missing from the real settings of this test, and no stand-in passed, the real network is not touched', async () => {
  const kept = process.env.ANTHROPIC_API_KEY;
  delete process.env.ANTHROPIC_API_KEY;
  const before = realFetchCalls;
  try {
    const result = await extractItems('Made-up text.', 'Pine Hollow Academy');
    assertClearError(result, 'key-missing');
    assert.equal(realFetchCalls, before);
  } finally {
    if (kept !== undefined) process.env.ANTHROPIC_API_KEY = kept;
  }
});

// ---------------------------------------------------------------------
// Done means 4: the model name comes from EXTRACTION_MODEL
// ---------------------------------------------------------------------

test('the model in the request is whatever EXTRACTION_MODEL says', async () => {
  for (const model of ['made-up-model-one', 'quite-another-model-xyz-9']) {
    const net = standIn(wrap([]));
    await extractItems('Made-up text.', 'Pine Hollow Academy', { env: { ANTHROPIC_API_KEY: MADE_UP_KEY, EXTRACTION_MODEL: model }, fetchFn: net.fn });
    assert.equal(JSON.parse(net.calls[0].init.body).model, model);
  }
});

test('with EXTRACTION_MODEL not set there is no fallback model: a clear error and no call', async () => {
  for (const model of [undefined, '', '  ']) {
    const net = standIn(wrap([]));
    const result = await extractItems('Made-up text.', 'Pine Hollow Academy', { env: { ANTHROPIC_API_KEY: MADE_UP_KEY, EXTRACTION_MODEL: model }, fetchFn: net.fn });
    assertClearError(result, 'model-missing');
    assert.match(result.message, /EXTRACTION_MODEL/);
    assert.equal(net.calls.length, 0);
  }
});

// Every code file in app/ and lib/.
function codeFiles() {
  const found = [];
  const walk = (dir) => {
    for (const name of readdirSync(path.join(root, dir))) {
      const rel = `${dir}/${name}`;
      if (statSync(path.join(root, rel)).isDirectory()) walk(rel);
      else if (/\.(ts|tsx|js|jsx|mjs|cjs)$/.test(name)) found.push(rel);
    }
  };
  walk('app');
  walk('lib');
  return found;
}

test('no model name is typed into the code in app/ or lib/', () => {
  const hits = [];
  for (const file of codeFiles()) {
    read(file).split('\n').forEach((line, n) => {
      if (/claude-|sonnet|opus|haiku|gpt-|gemini/i.test(line)) hits.push(`${file}:${n + 1}`);
    });
  }
  assert.deepEqual(hits, []);
});

test('lib/extract.ts reads the model from the EXTRACTION_MODEL setting', () => {
  assert.match(read('lib/extract.ts'), /env\.EXTRACTION_MODEL/);
});

// ---------------------------------------------------------------------
// Done means 5: the code holds no API key and no passcode
// ---------------------------------------------------------------------

// Every file Git tracks or would track. Files Git ignores (such as
// .env.local) are not in this list, so they are never opened.
function projectFiles() {
  const out = execFileSync('git', ['ls-files', '--cached', '--others', '--exclude-standard'], { cwd: root, encoding: 'utf8' });
  return out.split('\n').filter((f) => f && !/\.env/.test(f) && !/\.(ico|png|jpg)$/.test(f) && f !== 'package-lock.json');
}

test('no file in the project holds something that looks like an API key', () => {
  const hits = [];
  for (const file of projectFiles()) {
    let text;
    try { text = read(file); } catch { continue; }
    text.split('\n').forEach((line, n) => {
      if (/sk-ant-[A-Za-z0-9]|sk-[A-Za-z0-9_-]{20,}/.test(line)) hits.push(`${file}:${n + 1}`);
      if (/ANTHROPIC_API_KEY\s*[=:]\s*["']?[A-Za-z0-9_-]{12,}/.test(line)) hits.push(`${file}:${n + 1}`);
      if (/["']?x-api-key["']?\s*:\s*["'`][^"'`]+["'`]/.test(line)) hits.push(`${file}:${n + 1}`);
    });
  }
  // This test file names its own made-up key; that is not a real key.
  assert.deepEqual(hits.filter((h) => !h.startsWith('tests/')), []);
});

test('no code file in app/ or lib/ sets a passcode', () => {
  const hits = [];
  for (const file of codeFiles()) {
    read(file).split('\n').forEach((line, n) => {
      if (/pass(code|word)\s*[=:]\s*["'`]/i.test(line) || /PASTE_PASSCODE\s*[=:]\s*["'`]?\w/.test(line)) hits.push(`${file}:${n + 1}`);
    });
  }
  assert.deepEqual(hits, []);
});

test('the key in the request is the one from the settings, sent only in the x-api-key header', async () => {
  const net = standIn(wrap([]));
  await extractItems('Made-up text.', 'Pine Hollow Academy', { env: { ANTHROPIC_API_KEY: 'another-made-up-key', EXTRACTION_MODEL: 'm' }, fetchFn: net.fn });
  const { url, init } = net.calls[0];
  assert.equal(init.headers['x-api-key'], 'another-made-up-key');
  assert.equal(String(url).includes('another-made-up-key'), false);
  assert.equal(init.body.includes('another-made-up-key'), false);
});

// ---------------------------------------------------------------------
// Done means 6: server only, and no browser code imports it
// ---------------------------------------------------------------------

test('where a browser window exists, the function refuses and sends nothing', async () => {
  const net = standIn(wrap(madeUpList));
  globalThis.window = {};
  let result;
  try {
    result = await extractItems('Made-up text.', 'Pine Hollow Academy', { env: goodEnv, fetchFn: net.fn });
  } finally {
    delete globalThis.window;
  }
  assertClearError(result, 'server-only');
  assert.equal(net.calls.length, 0);
});

test('no code file in app/ or lib/ imports the extraction code', () => {
  const importers = codeFiles().filter((file) => file !== 'lib/extract.ts' && /(from|import|require)\s*\(?\s*["'`][^"'`]*extract["'`]/.test(read(file)));
  assert.deepEqual(importers, []);
});

test('lib/extract.ts is not marked as browser code', () => {
  assert.doesNotMatch(read('lib/extract.ts'), /^\s*["']use client["']/m);
});

test('the key setting has no NEXT_PUBLIC_ name anywhere in app/ or lib/, so Next.js never hands it to the browser', () => {
  const hits = codeFiles().filter((file) => /NEXT_PUBLIC_\w*(KEY|PASSCODE|ANTHROPIC)/i.test(read(file)));
  assert.deepEqual(hits, []);
});

// ---------------------------------------------------------------------
// The owner's written rules for Task 3, and no answers typed into the code
// ---------------------------------------------------------------------

test('the instructions to the AI say an "arrive by" or "due by" time is not a start time and stays in the title', () => {
  assert.match(INSTRUCTIONS, /arrive by/i);
  assert.match(INSTRUCTIONS, /due by/i);
  assert.match(INSTRUCTIONS, /not a start time/i);
  assert.match(INSTRUCTIONS, /keep the time in the title/i);
});

test('lib/extract.ts holds no answer from the sample newsletters', () => {
  const code = read('lib/extract.ts');
  const hits = ['2027', 'Maple Grove', 'Ridgeview', 'Cedar Valley', 'Lily', 'Ava', 'Math Night', 'Band Concert', 'Science Fair', 'Spirit Day', 'Sneakers', 'January', 'February']
    .filter((word) => new RegExp(`\\b${word}\\b`).test(code));
  assert.deepEqual(hits, []);
});

test('the instructions sent to the AI are the INSTRUCTIONS text, and the system part holds no key', async () => {
  const net = standIn(wrap([]));
  await extractItems('Made-up text.', 'Pine Hollow Academy', { env: goodEnv, fetchFn: net.fn });
  const body = JSON.parse(net.calls[0].init.body);
  assert.equal(body.system, INSTRUCTIONS);
  assert.equal(net.calls[0].init.body.includes(MADE_UP_KEY), false);
});

test('the real network was never used by any test in this file', () => {
  assert.equal(realFetchCalls, 0);
});
