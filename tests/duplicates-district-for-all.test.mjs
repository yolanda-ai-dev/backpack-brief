// Free tests for Task 7, try 2.
//
// The owner's rule (December 28, 2026): when removing duplicates, a
// school's item is never merged with a district item that is for all
// students. In try 1 one case failed: two district items merged first
// (one for all students, one for a list of grades), the result was no
// longer "for all", and it was then merged into a school's item.
// The fix in try 2: when two district items are merged and either one is
// for all students, the merged item is for all students.
//
// These tests check that fix with made-up items that are in no saved
// file, and check that the fix changed nothing else.
// They call no AI, use no network, and open no .env file.

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const read = (name) => readFileSync(path.join(root, name), 'utf8');

let realFetchCalls = 0;
globalThis.fetch = async () => {
  realFetchCalls += 1;
  throw new Error('the real network is blocked in tests');
};

const { removeDuplicates } = await import('../lib/duplicates.ts');
const { tagItems } = await import('../lib/childTags.ts');
const { findConflicts } = await import('../lib/conflicts.ts');

const copy = (value) => JSON.parse(JSON.stringify(value));
const ids = (items) => items.map((item) => item.id);

// One made-up item. Nothing here is in any saved file.
function make(overrides) {
  return {
    id: 'made-up',
    title: 'Vision Screening',
    date: '2032-10-07',
    endDate: null,
    startTime: null,
    endTime: null,
    kind: 'event',
    actionNeeded: false,
    source: 'Fern Hill Primary',
    forWhom: 'all',
    onlyIf: false,
    onlyIfCondition: null,
    originalSentence: 'A made-up sentence.',
    ...overrides,
  };
}

const COUNTY = ['Lakeshore Unified'];
const fern = (more = {}) => make({ id: 'fern', source: 'Fern Hill Primary', ...more });
const stone = (more = {}) => make({ id: 'stone', source: 'Stonebridge High', ...more });
const countyAll = (more = {}) => make({ id: 'county-all', source: 'Lakeshore Unified', ...more });
const countyGrades = (more = {}) =>
  make({ id: 'county-grades', source: 'Lakeshore Unified', forWhom: ['1', '2'], ...more });

// A made-up family: one child at each school.
const mira = { name: 'Mira', grade: '2', school: 'Fern Hill Primary', color: '#111111' };
const theo = { name: 'Theo', grade: '11', school: 'Stonebridge High', color: '#222222' };
const FAMILY = [mira, theo];

const districtForAll = (items) =>
  items.filter((item) => item.source === 'Lakeshore Unified' && item.forWhom === 'all');

// Every order of a short list.
function everyOrder(list) {
  if (list.length <= 1) return [list];
  return list.flatMap((item, index) =>
    everyOrder([...list.slice(0, index), ...list.slice(index + 1)]).map((rest) => [item, ...rest]),
  );
}

// ---------- The case that failed in try 1 ----------

test('a school, a district item for all, and a district item for some grades: two items come out in every order, the school\'s and one district item for all', () => {
  const wrong = [];
  for (const order of everyOrder([fern(), countyAll(), countyGrades()])) {
    const out = removeDuplicates(order, COUNTY);
    const schools = out.filter((item) => item.source === 'Fern Hill Primary');
    if (out.length !== 2 || schools.length !== 1 || districtForAll(out).length !== 1) {
      wrong.push(`${ids(order).join(',')} -> ${out.map((item) => `${item.id}(${JSON.stringify(item.forWhom)})`).join(',')}`);
    }
  }
  assert.deepEqual(wrong, []);
});

test('in every order of those three, the child at the other school still gets exactly one item, and it is from the district', () => {
  const wrong = [];
  for (const order of everyOrder([fern(), countyAll(), countyGrades()])) {
    const tagged = tagItems(removeDuplicates(order, COUNTY), FAMILY, COUNTY);
    const forTheo = tagged.filter((item) => item.childNames.includes('Theo'));
    if (forTheo.length !== 1 || forTheo[0].source !== 'Lakeshore Unified') {
      wrong.push(`${ids(order).join(',')} -> Theo has ${ids(forTheo).join(',') || 'nothing'}`);
    }
  }
  assert.deepEqual(wrong, []);
});

test('in every order of those three, the school\'s item still belongs to the child at that school only', () => {
  const wrong = [];
  for (const order of everyOrder([fern(), countyAll(), countyGrades()])) {
    const tagged = tagItems(removeDuplicates(order, COUNTY), FAMILY, COUNTY);
    const school = tagged.find((item) => item.source === 'Fern Hill Primary');
    if (JSON.stringify(school.childNames) !== '["Mira"]') {
      wrong.push(`${ids(order).join(',')} -> ${JSON.stringify(school.childNames)}`);
    }
  }
  assert.deepEqual(wrong, []);
});

test('two schools, a district item for all, and a district item for some grades: both schools and one district item for all stay, in every order of the four', () => {
  const wrong = [];
  for (const order of everyOrder([fern(), stone(), countyAll(), countyGrades()])) {
    const out = removeDuplicates(order, COUNTY);
    const sources = out.map((item) => item.source).sort();
    const expected = ['Fern Hill Primary', 'Lakeshore Unified', 'Stonebridge High'];
    if (JSON.stringify(sources) !== JSON.stringify(expected) || districtForAll(out).length !== 1) {
      wrong.push(`${ids(order).join(',')} -> ${out.map((item) => `${item.id}(${JSON.stringify(item.forWhom)})`).join(',')}`);
    }
  }
  assert.deepEqual(wrong, []);
});

test('when the district item for some grades has a time and the others have none, a district item for all is still there in every order', () => {
  const wrong = [];
  for (const order of everyOrder([fern(), countyAll(), countyGrades({ startTime: '08:30', endTime: '10:00' })])) {
    const out = removeDuplicates(order, COUNTY);
    if (districtForAll(out).length !== 1 || out.length !== 2) {
      wrong.push(`${ids(order).join(',')} -> ${out.map((item) => `${item.id}(${JSON.stringify(item.forWhom)})`).join(',')}`);
    }
  }
  assert.deepEqual(wrong, []);
});

// ---------- Two district items on their own ----------

test('a district item for all and a district item for some grades merge into one item that is for all, in both orders', () => {
  for (const order of [[countyAll(), countyGrades()], [countyGrades(), countyAll()]]) {
    const out = removeDuplicates(order, COUNTY);
    assert.equal(out.length, 1);
    assert.equal(out[0].forWhom, 'all');
    assert.equal(out[0].source, 'Lakeshore Unified');
  }
});

test('when those two district items merge, a time only one of them gives is kept, in both orders', () => {
  for (const order of [
    [countyAll(), countyGrades({ startTime: '08:30', endTime: '10:00' })],
    [countyGrades({ startTime: '08:30', endTime: '10:00' }), countyAll()],
  ]) {
    const out = removeDuplicates(order, COUNTY);
    assert.equal(out.length, 1);
    assert.deepEqual([out[0].forWhom, out[0].startTime, out[0].endTime], ['all', '08:30', '10:00']);
  }
});

test('two district items that are both for a list of grades merge and stay for a list of grades, not for all', () => {
  const out = removeDuplicates([countyGrades(), countyGrades({ id: 'county-grades-2', forWhom: ['2', '3'] })], COUNTY);
  assert.equal(out.length, 1);
  assert.deepEqual(out[0].forWhom, ['1', '2']);
});

// ---------- The fix reaches district items only ----------

test('two items from one school, one for all and one for some grades, come out as before: the first one is kept with its own "who it is for"', () => {
  const allFirst = removeDuplicates([fern(), fern({ id: 'fern-2', forWhom: ['1', '2'] })], COUNTY);
  assert.equal(allFirst.length, 1);
  assert.equal(allFirst[0].forWhom, 'all');

  const gradesFirst = removeDuplicates([fern({ id: 'fern-2', forWhom: ['1', '2'] }), fern()], COUNTY);
  assert.equal(gradesFirst.length, 1);
  assert.deepEqual(gradesFirst[0].forWhom, ['1', '2']);
});

test('a school\'s item and a district item for some grades still merge, and the item kept is the school\'s with its own "who it is for"', () => {
  for (const order of [[fern({ forWhom: ['2'] }), countyGrades()], [countyGrades(), fern({ forWhom: ['2'] })]]) {
    const out = removeDuplicates(order, COUNTY);
    assert.equal(out.length, 1);
    assert.equal(out[0].source, 'Fern Hill Primary');
    assert.deepEqual(out[0].forWhom, ['2']);
  }
});

test('with the list of districts left out, the result is the Task 5 one: the first item is kept with its own "who it is for"', () => {
  const out = removeDuplicates([countyGrades(), countyAll()]);
  assert.equal(out.length, 1);
  assert.deepEqual(out[0].forWhom, ['1', '2']);
});

// ---------- Same result every run, nothing given is changed ----------

test('for those three items, a second run gives the same result, a run on the result changes nothing, and the list given is not changed, in every order', () => {
  for (const order of everyOrder([fern(), countyAll(), countyGrades()])) {
    const before = copy(order);
    const first = removeDuplicates(order, COUNTY);
    assert.deepEqual(removeDuplicates(order, COUNTY), first);
    assert.deepEqual(removeDuplicates(first, COUNTY), first);
    assert.deepEqual(order, before);
  }
});

// ---------- The saved sample is not touched by the fix ----------

test('on the saved sample, with the district told, no item that comes out has a different "who it is for" than it went in with', () => {
  const raw = JSON.parse(read('samples/expected-raw-items.json'));
  const out = removeDuplicates(raw, ['Cedar Valley School District']);
  assert.equal(out.length, 26);
  for (const item of out) {
    const original = raw.find((rawItem) => rawItem.id === item.id);
    assert.deepEqual(item.forWhom, original.forWhom, item.id);
  }
});

test('on the saved sample, after all three steps, the only two items marked as a conflict are the two on 2027-01-14, each naming the other', () => {
  const raw = JSON.parse(read('samples/expected-raw-items.json'));
  const district = ['Cedar Valley School District'];
  const family = [
    { name: 'Lily', grade: '3', school: 'Maple Grove Elementary', color: '#111111' },
    { name: 'Ava', grade: '7', school: 'Ridgeview Middle School', color: '#222222' },
  ];
  const done = findConflicts(tagItems(removeDuplicates(raw, district), family, district), family);
  const flagged = done.filter((item) => item.conflictsWith.length > 0);
  assert.deepEqual(
    flagged.map((item) => [item.title, item.date, item.conflictsWith.length]).sort(),
    [
      ['Family Math Night', '2027-01-14', 1],
      ['Winter Band Concert', '2027-01-14', 1],
    ],
  );
  const [first, second] = flagged;
  assert.deepEqual(first.conflictsWith, [second.id]);
  assert.deepEqual(second.conflictsWith, [first.id]);
});

// Keep this test last.
test('the real network was never used by any test in this file', () => {
  assert.equal(realFetchCalls, 0);
});
