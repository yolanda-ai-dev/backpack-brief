// Free tests for the extra check the owner added to Task 6 on
// December 28, 2026: two items from two different schools are never
// merged as duplicates. A merge happens only inside one source, or
// between a school and the district.
// These tests also check that everything Task 5 required still holds
// when the function is told which source is the district.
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

const { removeDuplicates, isSameThing } = await import('../lib/duplicates.ts');

const loadSample = () => JSON.parse(read('samples/expected-raw-items.json'));
const copy = (value) => JSON.parse(JSON.stringify(value));
const DISTRICT = ['Cedar Valley School District'];

const earlyReleases = (items) =>
  items.filter((item) => item.date === '2027-01-13' && /early release/i.test(item.title));

// One made-up item. Nothing here is in any saved file.
function make(overrides) {
  return {
    id: 'made-up',
    title: 'Photo Day',
    date: '2031-05-06',
    endDate: null,
    startTime: null,
    endTime: null,
    kind: 'event',
    actionNeeded: false,
    source: 'Oak Hollow School',
    forWhom: 'all',
    onlyIf: false,
    onlyIfCondition: null,
    originalSentence: 'A made-up sentence.',
    ...overrides,
  };
}

const AREA = ['Pine County Schools'];
const oak = (more = {}) => make({ id: 'oak', source: 'Oak Hollow School', ...more });
const birch = (more = {}) => make({ id: 'birch', source: 'Birch Lane Middle', ...more });
const area = (more = {}) => make({ id: 'area', source: 'Pine County Schools', ...more });
const ids = (items) => items.map((item) => item.id);

// Every order of a short list.
function everyOrder(list) {
  if (list.length <= 1) return [list];
  return list.flatMap((item, index) =>
    everyOrder([...list.slice(0, index), ...list.slice(index + 1)]).map((rest) => [item, ...rest]),
  );
}

// ---------- The owner's rule ----------

test('the same title on the same day at two different schools stays as two items', () => {
  assert.deepEqual(ids(removeDuplicates([oak(), birch()], AREA)), ['oak', 'birch']);
  assert.deepEqual(ids(removeDuplicates([birch(), oak()], AREA)), ['birch', 'oak']);
});

test('isSameThing says no for the same title on the same day at two different schools', () => {
  assert.equal(isSameThing(oak(), birch(), AREA), false);
  assert.equal(isSameThing(birch(), oak(), AREA), false);
});

test('two schools and the district with the same title: both schools stay, in every order of the three', () => {
  const wrong = [];
  for (const order of everyOrder([oak(), birch(), area()])) {
    const out = ids(removeDuplicates(order, AREA)).sort();
    if (JSON.stringify(out) !== '["birch","oak"]') wrong.push(`${ids(order).join(',')} -> ${out.join(',')}`);
  }
  assert.deepEqual(wrong, []);
});

test('two schools with different times and the district with no time: both schools stay with their own time, in every order', () => {
  const wrong = [];
  for (const order of everyOrder([oak({ startTime: '09:00' }), birch({ startTime: '13:00' }), area()])) {
    const out = removeDuplicates(order, AREA).map((item) => `${item.id}@${item.startTime}`).sort();
    if (JSON.stringify(out) !== '["birch@13:00","oak@09:00"]') wrong.push(`${ids(order).join(',')} -> ${out.join(',')}`);
  }
  assert.deepEqual(wrong, []);
});

test('three schools and the district with the same title: all three schools stay, in every order of the four', () => {
  const elm = make({ id: 'elm', source: 'Elm Street School' });
  const wrong = [];
  for (const order of everyOrder([oak(), birch(), elm, area()])) {
    const out = ids(removeDuplicates(order, AREA)).sort();
    if (JSON.stringify(out) !== '["birch","elm","oak"]') wrong.push(`${ids(order).join(',')} -> ${out.join(',')}`);
  }
  assert.deepEqual(wrong, []);
});

test('a school and the district still merge into one, in both orders, and the school\'s item is the one kept', () => {
  for (const order of [[oak(), area()], [area(), oak()]]) {
    const out = removeDuplicates(order, AREA);
    assert.equal(out.length, 1);
    assert.equal(out[0].id, 'oak');
    assert.equal(out[0].source, 'Oak Hollow School');
  }
});

test('when the district gives a time and the school does not, the one item kept has the time', () => {
  const out = removeDuplicates([area({ startTime: '09:00', endTime: '11:00' }), oak()], AREA);
  assert.equal(out.length, 1);
  assert.deepEqual([out[0].id, out[0].startTime, out[0].endTime], ['oak', '09:00', '11:00']);
});

test('the same item twice from one school still comes out once', () => {
  const out = removeDuplicates([oak(), copy(oak())], AREA);
  assert.equal(out.length, 1);
});

test('the same item twice from the district still comes out once', () => {
  const out = removeDuplicates([area(), copy(area())], AREA);
  assert.equal(out.length, 1);
});

test('with an empty list of districts, two schools stay apart and two different sources never merge', () => {
  assert.equal(removeDuplicates([oak(), birch()], []).length, 2);
  assert.equal(removeDuplicates([oak(), area()], []).length, 2);
  assert.equal(removeDuplicates([oak(), copy(oak())], []).length, 1);
});

test('the district name is matched whatever its capital letters or spaces at the ends', () => {
  const out = removeDuplicates([oak(), area()], ['  pine county SCHOOLS ']);
  assert.equal(out.length, 1);
  assert.equal(removeDuplicates([oak(), birch()], ['  pine county SCHOOLS ']).length, 2);
});

test('two schools kept apart: a second run gives the same result and the lists given are not changed', () => {
  const list = [oak(), area(), birch()];
  const before = copy(list);
  const district = copy(AREA);
  const first = removeDuplicates(list, district);
  const second = removeDuplicates(list, district);
  assert.deepEqual(second, first);
  assert.deepEqual(removeDuplicates(first, district), first);
  assert.deepEqual(list, before);
  assert.deepEqual(district, AREA);
});

// ---------- Task 5 still holds when the district is told ----------

test('with the district told, the January 13 early release appears once and has 12:15', () => {
  const out = removeDuplicates(loadSample(), DISTRICT);
  assert.equal(out.length, 26);
  const kept = earlyReleases(out);
  assert.equal(kept.length, 1);
  assert.equal(kept[0].startTime, '12:15');
  assert.equal(kept[0].source, 'Maple Grove Elementary');
  assert.ok(read('data/maple-grove-elementary.txt').includes(kept[0].originalSentence));
});

test('with the district told, whatever order the saved items come in, one early release is left and it has 12:15', () => {
  const raw = loadSample();
  const orders = [copy(raw).reverse()];
  for (let shift = 1; shift < raw.length; shift += 1) {
    orders.push([...raw.slice(shift), ...raw.slice(0, shift)]);
  }
  const wrong = [];
  orders.forEach((order, index) => {
    const out = removeDuplicates(order, DISTRICT);
    const kept = earlyReleases(out);
    if (out.length !== 26 || kept.length !== 1 || kept[0].startTime !== '12:15') {
      wrong.push(`order ${index}: ${out.length} items, ${JSON.stringify(kept.map((k) => [k.id, k.startTime]))}`);
    }
  });
  assert.deepEqual(wrong, []);
});

test('with the district told, Family Math Night and the Winter Band Concert are both still in the list', () => {
  const out = removeDuplicates(loadSample(), DISTRICT);
  assert.equal(out.filter((item) => item.title === 'Family Math Night' && item.date === '2027-01-14').length, 1);
  assert.equal(out.filter((item) => item.title === 'Winter Band Concert' && item.date === '2027-01-14').length, 1);
});

test('with the district told, the field trip (2027-01-22) and the permission slip (2027-01-15) are both still in the list', () => {
  const out = removeDuplicates(loadSample(), DISTRICT);
  assert.deepEqual(out.filter((item) => /field trip/i.test(item.title)).map((item) => item.date), ['2027-01-22']);
  assert.deepEqual(out.filter((item) => /permission slip/i.test(item.title)).map((item) => item.date), ['2027-01-15']);
});

test('with the district told, every item other than the two early releases comes out exactly as it went in', () => {
  const raw = loadSample();
  const out = removeDuplicates(raw, DISTRICT);
  const isEarly = (item) => item.id === 'maple-04' || item.id === 'district-02';
  assert.deepEqual(out.filter((item) => !isEarly(item)), raw.filter((item) => !isEarly(item)));
});

test('with the district told, running twice gives the same result and the saved list is not changed', () => {
  const raw = loadSample();
  const before = copy(raw);
  const first = removeDuplicates(raw, DISTRICT);
  assert.deepEqual(removeDuplicates(raw, DISTRICT), first);
  assert.deepEqual(removeDuplicates(first, DISTRICT), first);
  assert.deepEqual(raw, before);
});

// ---------- The source names are compared, not typed in ----------

test('giving the three sources other names changes nothing in the result except the names', () => {
  const rename = {
    'Maple Grove Elementary': 'School P',
    'Ridgeview Middle School': 'School Q',
    'Cedar Valley School District': 'Area R',
  };
  const renamed = loadSample().map((item) => ({ ...item, source: rename[item.source] }));
  const out = removeDuplicates(renamed, ['Area R']);
  const expected = removeDuplicates(loadSample(), DISTRICT).map((item) => ({ ...item, source: rename[item.source] }));
  assert.deepEqual(out, expected);
});

// Keep this test last.
test('the real network was never used by any test in this file', () => {
  assert.equal(realFetchCalls, 0);
});
