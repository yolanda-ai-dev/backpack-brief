// Free tests for the extra check the owner added to Task 6 on
// December 28, 2026: two items from two different schools are never
// merged as duplicates. A merge happens only inside one source, or
// between a school and the district.
// These tests also check that everything Task 5 required still holds
// when the function is told which source is the district.
//
// Changed in Task 7, on December 28, 2026. The owner added one more rule
// that day: a school's item is never merged with a district item that is
// for all students. Six tests in this file used a made-up district item
// that was for all students and expected it to merge into a school's
// item. The new rule forbids exactly that. In each of the six, the
// made-up district item is now for a list of grades (areaGrades), which
// may still merge, and what the test expects is word for word what it
// expected before. Each of the six also got a partner test, marked
// "district for all", that checks the owner's new rule on the old input.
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
const { tagItems } = await import('../lib/childTags.ts');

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
// A district item for all students. By the owner's Task 7 rule it never
// merges with a school's item.
const area = (more = {}) => make({ id: 'area', source: 'Pine County Schools', ...more });
// A district item for a list of grades. It may still merge with a
// school's item.
const areaGrades = (more = {}) => area({ forWhom: ['2', '3'], ...more });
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

// Changed in Task 7: the district item was for all, now for a list of grades.
test('two schools and the district with the same title: both schools stay, in every order of the three', () => {
  const wrong = [];
  for (const order of everyOrder([oak(), birch(), areaGrades()])) {
    const out = ids(removeDuplicates(order, AREA)).sort();
    if (JSON.stringify(out) !== '["birch","oak"]') wrong.push(`${ids(order).join(',')} -> ${out.join(',')}`);
  }
  assert.deepEqual(wrong, []);
});

// New in Task 7: the partner of the test above.
test('district for all: two schools and the district with the same title all stay, three items, in every order of the three', () => {
  const wrong = [];
  for (const order of everyOrder([oak(), birch(), area()])) {
    const out = ids(removeDuplicates(order, AREA)).sort();
    if (JSON.stringify(out) !== '["area","birch","oak"]') wrong.push(`${ids(order).join(',')} -> ${out.join(',')}`);
  }
  assert.deepEqual(wrong, []);
});

// Changed in Task 7: the district item was for all, now for a list of grades.
test('two schools with different times and the district with no time: both schools stay with their own time, in every order', () => {
  const wrong = [];
  for (const order of everyOrder([oak({ startTime: '09:00' }), birch({ startTime: '13:00' }), areaGrades()])) {
    const out = removeDuplicates(order, AREA).map((item) => `${item.id}@${item.startTime}`).sort();
    if (JSON.stringify(out) !== '["birch@13:00","oak@09:00"]') wrong.push(`${ids(order).join(',')} -> ${out.join(',')}`);
  }
  assert.deepEqual(wrong, []);
});

// New in Task 7: the partner of the test above.
test('district for all: two schools with different times and the district with no time all stay, and the district takes no school\'s time, in every order', () => {
  const wrong = [];
  for (const order of everyOrder([oak({ startTime: '09:00' }), birch({ startTime: '13:00' }), area()])) {
    const out = removeDuplicates(order, AREA).map((item) => `${item.id}@${item.startTime}`).sort();
    if (JSON.stringify(out) !== '["area@null","birch@13:00","oak@09:00"]') wrong.push(`${ids(order).join(',')} -> ${out.join(',')}`);
  }
  assert.deepEqual(wrong, []);
});

// Changed in Task 7: the district item was for all, now for a list of grades.
test('three schools and the district with the same title: all three schools stay, in every order of the four', () => {
  const elm = make({ id: 'elm', source: 'Elm Street School' });
  const wrong = [];
  for (const order of everyOrder([oak(), birch(), elm, areaGrades()])) {
    const out = ids(removeDuplicates(order, AREA)).sort();
    if (JSON.stringify(out) !== '["birch","elm","oak"]') wrong.push(`${ids(order).join(',')} -> ${out.join(',')}`);
  }
  assert.deepEqual(wrong, []);
});

// New in Task 7: the partner of the test above.
test('district for all: three schools and the district with the same title all stay, four items, in every order of the four', () => {
  const elm = make({ id: 'elm', source: 'Elm Street School' });
  const wrong = [];
  for (const order of everyOrder([oak(), birch(), elm, area()])) {
    const out = ids(removeDuplicates(order, AREA)).sort();
    if (JSON.stringify(out) !== '["area","birch","elm","oak"]') wrong.push(`${ids(order).join(',')} -> ${out.join(',')}`);
  }
  assert.deepEqual(wrong, []);
});

// Changed in Task 7: the district item was for all, now for a list of grades.
test('a school and the district still merge into one, in both orders, and the school\'s item is the one kept', () => {
  for (const order of [[oak(), areaGrades()], [areaGrades(), oak()]]) {
    const out = removeDuplicates(order, AREA);
    assert.equal(out.length, 1);
    assert.equal(out[0].id, 'oak');
    assert.equal(out[0].source, 'Oak Hollow School');
  }
});

// New in Task 7: the partner of the test above.
test('district for all: a school\'s item and a district item for all students stay as two items, in both orders', () => {
  assert.deepEqual(ids(removeDuplicates([oak(), area()], AREA)), ['oak', 'area']);
  assert.deepEqual(ids(removeDuplicates([area(), oak()], AREA)), ['area', 'oak']);
  assert.equal(isSameThing(oak(), area(), AREA), false);
  assert.equal(isSameThing(area(), oak(), AREA), false);
});

// New in Task 7.
test('district for all: both items come out exactly as they went in', () => {
  const list = [oak({ startTime: '09:00' }), area({ endTime: '11:00' })];
  assert.deepEqual(removeDuplicates(list, AREA), list);
});

// New in Task 7.
test('district for all: a school\'s item for one grade only and a district item for all students stay as two items', () => {
  assert.deepEqual(ids(removeDuplicates([oak({ forWhom: ['5'] }), area()], AREA)), ['oak', 'area']);
  assert.deepEqual(ids(removeDuplicates([area(), oak({ forWhom: ['5'] })], AREA)), ['area', 'oak']);
});

// New in Task 7. A district item for grades and a school's item for
// grades that share a grade still merge. For grades that share none,
// they stay two, as in Task 5.
test('a school\'s item for a list of grades and a district item for a list of grades merge only when they share a grade', () => {
  assert.deepEqual(ids(removeDuplicates([oak({ forWhom: ['3'] }), areaGrades()], AREA)), ['oak']);
  assert.deepEqual(ids(removeDuplicates([oak({ forWhom: ['7'] }), areaGrades()], AREA)), ['oak', 'area']);
});

// Changed in Task 7: the district item was for all, now for a list of grades.
test('when the district gives a time and the school does not, the one item kept has the time', () => {
  const out = removeDuplicates([areaGrades({ startTime: '09:00', endTime: '11:00' }), oak()], AREA);
  assert.equal(out.length, 1);
  assert.deepEqual([out[0].id, out[0].startTime, out[0].endTime], ['oak', '09:00', '11:00']);
});

// New in Task 7: the partner of the test above.
test('district for all: when the district gives a time and the school does not, both stay and the school\'s item gets no time', () => {
  const out = removeDuplicates([area({ startTime: '09:00', endTime: '11:00' }), oak()], AREA);
  assert.deepEqual(out.map((item) => [item.id, item.startTime, item.endTime]), [
    ['area', '09:00', '11:00'],
    ['oak', null, null],
  ]);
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

// Changed in Task 7: the district item was for all, now for a list of grades.
test('the district name is matched whatever its capital letters or spaces at the ends', () => {
  const out = removeDuplicates([oak(), areaGrades()], ['  pine county SCHOOLS ']);
  assert.equal(out.length, 1);
  assert.equal(removeDuplicates([oak(), birch()], ['  pine county SCHOOLS ']).length, 2);
});

// New in Task 7: the partner of the test above.
test('district for all: stays apart from a school\'s item also when the district name is written with other capital letters and spaces', () => {
  assert.equal(removeDuplicates([oak(), area()], ['  pine county SCHOOLS ']).length, 2);
  assert.equal(removeDuplicates([area(), oak()], ['  pine county SCHOOLS ']).length, 2);
});

// New in Task 7. Why the owner chose this rule: the child at the other
// school must still get the district's item.
test('district for all: after the duplicates step, a child at another school still has the district\'s item', () => {
  const noor = { name: 'Noor', grade: 'K', school: 'Oak Hollow School', color: '#111111' };
  const kai = { name: 'Kai', grade: '10', school: 'Birch Lane Middle', color: '#333333' };
  for (const order of [[oak(), area()], [area(), oak()]]) {
    const tagged = tagItems(removeDuplicates(order, AREA), [noor, kai], AREA);
    const forKai = tagged.filter((item) => item.childNames.includes('Kai'));
    assert.deepEqual(ids(forKai), ['area']);
    assert.deepEqual(tagged.find((item) => item.id === 'oak').childNames, ['Noor']);
  }
});

// New in Task 7. The district says the same thing twice, once for all
// students and once for a list of grades, and a school says it too. The
// item for all students must not end up inside the school's item by
// going through the district's other item.
test('district for all: with a second district item for a list of grades and a school\'s item, a district item for all students is still there, in every order of the three', () => {
  const wrong = [];
  for (const order of everyOrder([oak(), area(), areaGrades({ id: 'area-grades' })])) {
    const out = removeDuplicates(order, AREA);
    const districtForAll = out.filter((item) => item.source === 'Pine County Schools' && item.forWhom === 'all');
    if (districtForAll.length !== 1) wrong.push(`${ids(order).join(',')} -> ${ids(out).join(',')}`);
  }
  assert.deepEqual(wrong, []);
});

// New in Task 7.
test('district for all: a second run gives the same result and the lists given are not changed', () => {
  const list = [oak(), area(), birch()];
  const before = copy(list);
  const first = removeDuplicates(list, AREA);
  assert.deepEqual(ids(first), ['oak', 'area', 'birch']);
  assert.deepEqual(removeDuplicates(list, AREA), first);
  assert.deepEqual(removeDuplicates(first, AREA), first);
  assert.deepEqual(list, before);
});

// New in Task 7. The owner said the district list stays optional for now.
// With the list left out, the function cannot tell a school from a
// district, so it merges as in Task 5.
test('with the list of districts left out, a school\'s item and a district item for all students merge as in Task 5', () => {
  assert.equal(removeDuplicates([oak(), area()]).length, 1);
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

// New in Task 7. Trap 2 still works because the district's early release
// is for a list of grades, not for all students.
test('with the district told, no district item for all students in the saved list is merged away', () => {
  const raw = loadSample();
  const out = removeDuplicates(raw, DISTRICT);
  const forAll = (items) => items.filter((item) => item.source === DISTRICT[0] && item.forWhom === 'all');
  assert.ok(forAll(raw).length > 0);
  assert.deepEqual(forAll(out), forAll(raw));
  const districtEarly = earlyReleases(raw).filter((item) => item.source === DISTRICT[0]);
  assert.equal(districtEarly.length, 1);
  assert.notEqual(districtEarly[0].forWhom, 'all');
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
