// Free tests for Task 8: the saved file samples/sample-results.json.
//
// The task's Done means and the owner's rulings (work/status.md,
// "Approved by the owner"):
// - the file holds Lily (3rd grade, Maple Grove Elementary) and Ava
//   (7th grade, Ridgeview Middle School) with two different colors;
// - the colors are teal #0F766E for Lily and purple #7C3AED for Ava;
// - a child has the shape of lib/child.ts, including how a grade is
//   written. No new shape;
// - the district's name is kept in its own list next to the family;
// - the items come from a saved live run where "Regular full day" is an
//   event.
//
// These tests only read saved files. They call no AI, use no network, and
// open no .env file.

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const read = (name) => readFileSync(path.join(root, name), 'utf8');

// Block the real network. Any real request is counted and refused.
let realFetchCalls = 0;
globalThis.fetch = async () => {
  realFetchCalls += 1;
  throw new Error('the real network is blocked in tests');
};

const { joinSteps } = await import('../lib/joinSteps.ts');

const sample = () => JSON.parse(read('samples/sample-results.json'));
const childNamed = (name) => sample().children.find((child) => child.name === name);

const GRADES = ['K', '1', '2', '3', '4', '5', '6', '7', '8', '9', '10', '11', '12'];

// ---------- The four parts ----------

test('samples/sample-results.json has exactly four parts: madeFrom, children, districtSources, items', () => {
  assert.deepEqual(Object.keys(sample()).sort(), ['children', 'districtSources', 'items', 'madeFrom']);
});

// ---------- The family ----------

test('the sample family is two children, Lily then Ava', () => {
  assert.deepEqual(sample().children.map((child) => child.name), ['Lily', 'Ava']);
});

test('Lily is in 3rd grade at Maple Grove Elementary', () => {
  assert.equal(childNamed('Lily').grade, '3');
  assert.equal(childNamed('Lily').school, 'Maple Grove Elementary');
});

test('Ava is in 7th grade at Ridgeview Middle School', () => {
  assert.equal(childNamed('Ava').grade, '7');
  assert.equal(childNamed('Ava').school, 'Ridgeview Middle School');
});

test("Lily's color is teal #0F766E and Ava's color is purple #7C3AED, two different colors", () => {
  assert.equal(childNamed('Lily').color, '#0F766E');
  assert.equal(childNamed('Ava').color, '#7C3AED');
  assert.notEqual(childNamed('Lily').color, childNamed('Ava').color);
});

test('each child has only the four fields of lib/child.ts: name, grade, school, color, each as text', () => {
  for (const child of sample().children) {
    assert.deepEqual(Object.keys(child).sort(), ['color', 'grade', 'name', 'school']);
    for (const field of ['name', 'grade', 'school', 'color']) {
      assert.equal(typeof child[field], 'string', `${child.name}.${field}`);
    }
  }
});

test('lib/child.ts still describes a child with exactly those four fields', () => {
  const code = read('lib/child.ts')
    .split('\n')
    .map((line) => line.replace(/\/\/.*$/, ''))
    .join('\n');
  const fields = [...code.matchAll(/^\s+(\w+)\??:/gm)].map((match) => match[1]);
  assert.deepEqual(fields.sort(), ['color', 'grade', 'name', 'school']);
});

test('each grade is written the way lib/item.ts writes a grade: the text "K" or "1" to "12"', () => {
  for (const child of sample().children) {
    assert.ok(GRADES.includes(child.grade), `${child.name}: ${JSON.stringify(child.grade)}`);
  }
});

test("each child's school is written the same way as the source of that school's items", () => {
  const sources = new Set(sample().items.map((item) => item.source));
  for (const child of sample().children) {
    assert.ok(sources.has(child.school), child.school);
  }
});

// ---------- The district list ----------

test("the district's name is in its own list, next to the family: one name, Cedar Valley School District", () => {
  assert.deepEqual(sample().districtSources, ['Cedar Valley School District']);
});

test('the district is not listed as a school of any child', () => {
  for (const child of sample().children) {
    assert.equal(sample().districtSources.includes(child.school), false, child.name);
  }
});

// ---------- Which run the items come from ----------

test('madeFrom names a saved run in samples/live-runs that exists and finished cleanly', () => {
  const madeFrom = sample().madeFrom;
  assert.match(madeFrom, /^samples\/live-runs\/run-[0-9TZ-]+\.json$/);
  assert.ok(existsSync(path.join(root, madeFrom)));
  const run = JSON.parse(read(madeFrom));
  assert.equal(run.finished, true);
  assert.equal(run.newsletters.length, 3);
  for (const part of run.newsletters) assert.equal(part.ok, true, part.source);
});

test('in the run named by madeFrom, "Regular full day" is an event', () => {
  const run = JSON.parse(read(sample().madeFrom));
  const found = run.newsletters
    .flatMap((part) => part.items)
    .filter((item) => item.title === 'Regular full day');
  assert.equal(found.length, 1);
  assert.equal(found[0].kind, 'event');
});

test('in the saved sample items, "Regular full day" is an event for Ava on 2027-01-13', () => {
  const found = sample().items.filter((item) => item.title === 'Regular full day');
  assert.equal(found.length, 1);
  assert.equal(found[0].kind, 'event');
  assert.equal(found[0].date, '2027-01-13');
  assert.deepEqual(found[0].childNames, ['Ava']);
});

test("the build notes for Task 8 name the same run file as the sample file's madeFrom", () => {
  const notes = read('work/build-notes.md');
  const entry = notes.slice(notes.lastIndexOf('## Task 8, try'));
  assert.ok(entry.includes(sample().madeFrom));
});

test('the saved items are exactly what joinSteps gives for that run, with the family and the district list from the same file', () => {
  const file = sample();
  const raw = JSON.parse(read(file.madeFrom)).newsletters.flatMap((part) => part.items);
  assert.deepEqual(file.items, joinSteps(raw, file.children, file.districtSources));
});

test('every saved item comes from the run: same id and same original sentence as a raw item', () => {
  const file = sample();
  const raw = JSON.parse(read(file.madeFrom)).newsletters.flatMap((part) => part.items);
  for (const item of file.items) {
    const rawItem = raw.find((one) => one.id === item.id);
    assert.ok(rawItem, item.id);
    assert.equal(item.originalSentence, rawItem.originalSentence, item.id);
    assert.equal(item.title, rawItem.title, item.id);
    assert.equal(item.date, rawItem.date, item.id);
  }
});

// ---------- What the saved items hold ----------

test('the saved items come from all three sources: both schools and the district', () => {
  assert.deepEqual([...new Set(sample().items.map((item) => item.source))].sort(), [
    'Cedar Valley School District',
    'Maple Grove Elementary',
    'Ridgeview Middle School',
  ]);
});

test('every saved item has a child tag from the family or is marked not applicable, and has an original sentence', () => {
  for (const item of sample().items) {
    assert.equal(item.notApplicable, item.childNames.length === 0, item.id);
    for (const name of item.childNames) assert.ok(['Lily', 'Ava'].includes(name), item.id);
    assert.ok(item.originalSentence.length > 0, item.id);
  }
});

test('the saved items flag exactly two items, on 2027-01-14, one for Lily and one for Ava, each naming the other', () => {
  const flagged = sample().items.filter((item) => item.conflictsWith.length > 0);
  assert.equal(flagged.length, 2);
  const [first, second] = flagged;
  assert.equal(first.date, '2027-01-14');
  assert.equal(second.date, '2027-01-14');
  assert.deepEqual(first.conflictsWith, [second.id]);
  assert.deepEqual(second.conflictsWith, [first.id]);
  assert.deepEqual([first.childNames, second.childNames], [['Lily'], ['Ava']]);
  assert.match(first.title, /Family Math Night/);
  assert.match(second.title, /Winter Band Concert/);
});

test('the saved items have ids that are all different', () => {
  const ids = sample().items.map((item) => item.id);
  assert.equal(new Set(ids).size, ids.length);
});

test('the saved file holds no key, passcode or settings name', () => {
  assert.equal(/sk-ant|api[_-]?key|passcode|ANTHROPIC|PASTE_PASSCODE|rawReply/i.test(read('samples/sample-results.json')), false);
});

// ---------- The command that makes the file ----------

test('scripts/make-sample-results.mjs (comments left out) holds no sample name, color or date, and no word that reaches the network or the settings', () => {
  const lines = read('scripts/make-sample-results.mjs')
    .split('\n')
    .map((line) => line.replace(/\/\/.*$/, ''))
    .filter((line) => line.trim() !== '');
  const answers = /cedar|valley|maple|ridgeview|\blily\b|\bava\b|0F766E|7C3AED|2027/i;
  assert.deepEqual(lines.filter((line) => answers.test(line)), []);
  const words = /\bfetch\b|XMLHttpRequest|WebSocket|\bhttps?\b|process\.env|env\.local|child_process|\beval\b/;
  assert.deepEqual(lines.filter((line) => words.test(line)), []);
});

test('no real network request was made by the sample-results tests', () => {
  assert.equal(realFetchCalls, 0);
});
