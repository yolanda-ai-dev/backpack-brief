// Free tests for Task 8: the wider title rule in lib/duplicates.ts.
//
// The owner's ruling (work/status.md, "Approved by the owner", answer on
// trap 2 before Task 8, choice (a)): change the title rule by the smallest
// change that merges the two January 13 early-release items in all four
// saved runs. Family Math Night and the Winter Band Concert must stay
// apart, and so must the field trip and the permission slip. The owner's
// earlier merge rulings still hold.
//
// Try 1 left one thing open, on purpose: whether two items inside ONE
// newsletter whose titles differ by one word may merge. The owner has
// answered it (work/status.md, "Approved by the owner", December 28, 2026,
// "Task 8, the title rule: option B"): one differing word is forgiven only
// between a school's item and a district item. Inside one source the rule
// goes back to what it was before Task 8. And a new ruling: a wrong merge
// is worse than a doubled item; when unsure, keep two items.
// The tests under "Option B" near the end were added in try 2 and pin that
// answer. No test from try 1 was changed or removed.
//
// These tests call no AI, use no network, and open no .env file.

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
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

const { isSameThing, removeDuplicates } = await import('../lib/duplicates.ts');

const MAPLE = 'Maple Grove Elementary';
const DISTRICT = 'Cedar Valley School District';
const RUN_FILES = [
  'run-2026-12-29T01-46-07-194Z.json',
  'run-2026-12-29T01-52-33-464Z.json',
  'run-2026-12-29T01-53-14-297Z.json',
  'run-2026-12-29T01-53-49-781Z.json',
];
const rawOfRun = (file) =>
  JSON.parse(read(`samples/live-runs/${file}`)).newsletters.flatMap((part) => part.items);

const oneWithSentence = (items, words) => {
  const found = items.filter((item) => item.originalSentence.includes(words));
  assert.equal(found.length, 1, `expected one item whose sentence holds "${words}", found ${found.length}`);
  return found[0];
};

// A made-up family of sources. None of these names is in the samples.
const AREA = ['Area R'];
const item = (id, title, extra = {}) => ({
  id,
  title,
  date: '2030-03-05',
  endDate: null,
  startTime: null,
  endTime: null,
  kind: 'event',
  actionNeeded: false,
  source: 'School P',
  forWhom: 'all',
  onlyIf: false,
  onlyIfCondition: null,
  originalSentence: `Sentence of ${id}.`,
  ...extra,
});
const fromArea = (id, title, forWhom) => item(id, title, { source: 'Area R', forWhom });

// ---------- The two early-release items, in each saved run ----------

for (const file of RUN_FILES) {
  test(`${file}: the school's and the district's January 13 early-release items are the same thing`, () => {
    const raw = rawOfRun(file);
    const school = oneWithSentence(raw, 'dismissed at 12:15 PM');
    const district = oneWithSentence(raw, 'Elementary schools release early');
    assert.equal(school.source, MAPLE);
    assert.equal(district.source, DISTRICT);
    assert.equal(isSameThing(school, district, [DISTRICT]), true);
    assert.equal(isSameThing(district, school, [DISTRICT]), true);
  });

  test(`${file}: after the duplicates step one early release is left, the school's, with 12:15 and the school's sentence`, () => {
    const out = removeDuplicates(rawOfRun(file), [DISTRICT]);
    const left = out.filter((one) => one.date === '2027-01-13' && /early/i.test(one.title));
    assert.equal(left.length, 1);
    assert.equal(left[0].source, MAPLE);
    assert.equal(left[0].startTime, '12:15');
    assert.match(left[0].originalSentence, /dismissed at 12:15 PM/);
  });

  test(`${file}: the duplicates step removes one item and no more`, () => {
    const raw = rawOfRun(file);
    assert.equal(removeDuplicates(raw, [DISTRICT]).length, raw.length - 1);
  });

  // ---------- The two pairs that must stay apart ----------

  test(`${file}: Family Math Night and the Winter Band Concert are not the same thing, even when put in one source with no times`, () => {
    const raw = rawOfRun(file);
    const math = oneWithSentence(raw, 'Family Math Night is Thursday, January 14');
    const band = oneWithSentence(raw, 'Winter Band Concert: Thursday, January 14');
    assert.equal(isSameThing(math, band, [DISTRICT]), false);
    const noTimes = { startTime: null, endTime: null, source: MAPLE };
    assert.equal(isSameThing({ ...math, ...noTimes }, { ...band, ...noTimes }, [DISTRICT]), false);
    assert.equal(isSameThing({ ...math, ...noTimes }, { ...band, ...noTimes }), false);
  });

  test(`${file}: the field trip and the permission slip are not the same thing, even when put on one day with one kind`, () => {
    const raw = rawOfRun(file);
    const trip = oneWithSentence(raw, 'visit the Science Discovery Museum');
    const slip = oneWithSentence(raw, 'Permission slips and $8 are due');
    assert.equal(isSameThing(trip, slip, [DISTRICT]), false);
    const forced = { date: trip.date, kind: trip.kind };
    assert.equal(isSameThing(trip, { ...slip, ...forced }, [DISTRICT]), false);
    assert.equal(isSameThing(trip, { ...slip, ...forced }), false);
  });
}

// ---------- The wider rule, on made-up titles ----------

test('a school item and a district item for some grades whose titles differ by one word and share three words merge', () => {
  const school = item('p1', 'Garden Day for teacher training', { startTime: '12:15' });
  const district = fromArea('r1', 'Garden Day for lower grades (staff training)', ['1', '2']);
  const out = removeDuplicates([school, district], AREA);
  assert.deepEqual(out.map((one) => one.id), ['p1']);
  assert.equal(out[0].startTime, '12:15');
});

test('titles that differ by one word but share only two words stay apart', () => {
  const pair = [item('p1', 'Family Math Night'), item('p2', 'Family Game Night')];
  assert.equal(removeDuplicates(pair, AREA).length, 2);
  const cross = [item('p1', 'Family Math Night'), fromArea('r1', 'Family Game Night', ['1', '2'])];
  assert.equal(removeDuplicates(cross, AREA).length, 2);
});

test('titles that differ by two words stay apart, however many words they share', () => {
  const pair = [
    item('p1', 'Winter Band Concert in the big gym hall'),
    fromArea('r1', 'Spring Choir Concert in the big gym hall', ['1', '2']),
  ];
  assert.equal(removeDuplicates(pair, AREA).length, 2);
});

test('a word said twice in a title is counted once: "Night Night Family Math" and "Night Night Family Game" stay apart', () => {
  const pair = [item('p1', 'Night Night Family Math'), item('p2', 'Night Night Family Game')];
  assert.equal(removeDuplicates(pair, AREA).length, 2);
});

test('small words do not count as shared words: "Day of the Kites" and "Day of the Drums" stay apart', () => {
  const pair = [item('p1', 'Day of the Kites'), item('p2', 'Day of the Drums')];
  assert.equal(removeDuplicates(pair, AREA).length, 2);
});

// ---------- The earlier merge rulings still hold with the wider rule ----------

test('two different schools never merge, even when the titles differ by one word and share three', () => {
  const pair = [
    item('p1', 'Garden Day for teacher training'),
    item('q1', 'Garden Day for staff training', { source: 'School Q' }),
  ];
  assert.equal(removeDuplicates(pair, AREA).length, 2);
});

test('a school item never merges with a district item for all students, even when the titles differ by one word and share three', () => {
  const pair = [
    item('p1', 'Garden Day for teacher training'),
    fromArea('r1', 'Garden Day for staff training', 'all'),
  ];
  assert.equal(removeDuplicates(pair, AREA).length, 2);
});

test('titles one word apart on two different days stay apart', () => {
  const pair = [
    item('p1', 'Garden Day for teacher training'),
    { ...fromArea('r1', 'Garden Day for staff training', ['1', '2']), date: '2030-03-06' },
  ];
  assert.equal(removeDuplicates(pair, AREA).length, 2);
});

test('titles one word apart with two different start times stay apart', () => {
  const pair = [
    item('p1', 'Garden Day for teacher training', { startTime: '09:00' }),
    { ...fromArea('r1', 'Garden Day for staff training', ['1', '2']), startTime: '10:00' },
  ];
  assert.equal(removeDuplicates(pair, AREA).length, 2);
});

test('titles one word apart with two different kinds stay apart', () => {
  const pair = [
    item('p1', 'Garden Day for teacher training'),
    { ...fromArea('r1', 'Garden Day for staff training', ['1', '2']), kind: 'deadline' },
  ];
  assert.equal(removeDuplicates(pair, AREA).length, 2);
});

test('titles one word apart for grades that do not meet stay apart', () => {
  const pair = [
    item('p1', 'Garden Day for teacher training', { forWhom: ['5'] }),
    fromArea('r1', 'Garden Day for staff training', ['1', '2']),
  ];
  assert.equal(removeDuplicates(pair, AREA).length, 2);
});

test('with three items (district for grades, district for all, a school), the school item does not end up merged with the one for all', () => {
  const list = [
    fromArea('r1', 'Garden Day for staff training', ['1', '2']),
    fromArea('r2', 'Garden Day for all training', 'all'),
    item('p1', 'Garden Day for teacher training'),
  ];
  const out = removeDuplicates(list, AREA);
  const school = out.find((one) => one.id === 'p1');
  assert.ok(school, 'the school item is still its own item');
  assert.ok(out.some((one) => one.source === 'Area R' && one.forWhom === 'all'), 'an item for all students is still there');
});

// ---------- Option B (added in try 2): inside one source no word is forgiven ----------

const ONE_WORD_APART = [
  ['Boys basketball home game', 'Girls basketball home game'],
  ['Winter Band Concert in the gym', 'Winter Choir Concert in the gym'],
  ['Family Math Night in the cafeteria', 'Family Game Night in the cafeteria'],
  ['Spring book fair opens', 'Spring book fair closes'],
  ['6th grade band concert', '7th grade band concert'],
  ['Garden Day for teacher training', 'Garden Day for staff training'],
];

for (const [titleA, titleB] of ONE_WORD_APART) {
  test(`inside one school's newsletter, "${titleA}" and "${titleB}" stay two items`, () => {
    const pair = [item('p1', titleA), item('p2', titleB)];
    assert.equal(isSameThing(pair[0], pair[1], AREA), false);
    assert.equal(isSameThing(pair[1], pair[0], AREA), false);
    assert.deepEqual(removeDuplicates(pair, AREA).map((one) => one.id), ['p1', 'p2']);
    assert.deepEqual(removeDuplicates(pair, []).map((one) => one.id), ['p1', 'p2']);
  });

  test(`inside the district's newsletter, "${titleA}" and "${titleB}" stay two items, for all students and for a list of grades`, () => {
    for (const forWhom of ['all', ['1', '2']]) {
      const pair = [fromArea('r1', titleA, forWhom), fromArea('r2', titleB, forWhom)];
      assert.equal(isSameThing(pair[0], pair[1], AREA), false);
      assert.deepEqual(removeDuplicates(pair, AREA).map((one) => one.id), ['r1', 'r2']);
    }
  });

  test(`with no district list given, "${titleA}" and "${titleB}" stay two items, whatever their sources`, () => {
    const oneSource = [item('p1', titleA), item('p2', titleB)];
    assert.equal(removeDuplicates(oneSource).length, 2);
    const twoSources = [item('p1', titleA), fromArea('r1', titleB, ['1', '2'])];
    assert.equal(isSameThing(twoSources[0], twoSources[1]), false);
    assert.equal(removeDuplicates(twoSources).length, 2);
  });
}

test('inside one source, one of the two having a time does not make titles one word apart merge', () => {
  const pair = [item('p1', 'Winter Band Concert in the gym', { startTime: '18:00' }), item('p2', 'Winter Choir Concert in the gym')];
  assert.equal(removeDuplicates(pair, AREA).length, 2);
});

test('inside one source, the rule from before Task 8 still merges: every word of the shorter title is in the longer one', () => {
  const school = [item('p1', 'Winter Band Concert in the gym', { startTime: '18:30' }), item('p2', 'Winter Band Concert')];
  assert.deepEqual(removeDuplicates(school, AREA).map((one) => one.id), ['p1']);
  const district = [fromArea('r1', 'Winter Band Concert', 'all'), fromArea('r2', 'Winter Band Concert in the gym', 'all')];
  assert.equal(removeDuplicates(district, AREA).length, 1);
  assert.equal(removeDuplicates([item('p1', 'Winter Band Concert in the gym'), item('p2', 'Winter Band Concert')]).length, 1);
});

test('one word is forgiven between a school and the district for some grades, whichever comes first in the list, and the school item is kept', () => {
  const school = item('p1', 'Garden Day for teacher training', { startTime: '12:15' });
  const district = fromArea('r1', 'Garden Day for lower grades (staff training)', ['1', '2']);
  assert.equal(isSameThing(school, district, AREA), true);
  assert.equal(isSameThing(district, school, AREA), true);
  for (const list of [[school, district], [district, school]]) {
    const out = removeDuplicates(list, AREA);
    assert.deepEqual(out.map((one) => one.id), ['p1']);
    assert.equal(out[0].startTime, '12:15');
    assert.equal(out[0].originalSentence, 'Sentence of p1.');
  }
});

test('the district name may be written with other capital letters and spaces: one word is still forgiven between the school and that district', () => {
  const school = item('p1', 'Garden Day for teacher training');
  const district = fromArea('r1', 'Garden Day for lower grades (staff training)', ['1', '2']);
  assert.equal(removeDuplicates([school, district], ['  area r ']).length, 1);
});

test('a source that is not in the district list is a school: with an empty list nothing one word apart merges', () => {
  const school = item('p1', 'Garden Day for teacher training');
  const other = fromArea('r1', 'Garden Day for lower grades (staff training)', ['1', '2']);
  assert.equal(removeDuplicates([school, other], []).length, 2);
});

test('two district sources in the list: titles one word apart from the two of them stay two items', () => {
  const pair = [
    fromArea('r1', 'Garden Day for teacher training', ['1', '2']),
    { ...fromArea('s1', 'Garden Day for staff training', ['1', '2']), source: 'Area S' },
  ];
  assert.equal(removeDuplicates(pair, ['Area R', 'Area S']).length, 2);
});

// ---------- The code ----------

test('the code of lib/duplicates.ts (comments left out) holds no word from the early-release titles and no sample answer', () => {
  const lines = read('lib/duplicates.ts')
    .split('\n')
    .map((line) => line.replace(/\/\/.*$/, ''))
    .filter((line) => line.trim() !== '');
  const answers = /early|release|teacher|staff|training|elementary|schools|dismiss|cedar|valley|maple|ridgeview|2027|12:15/i;
  assert.deepEqual(lines.filter((line) => answers.test(line)), []);
});

test('no real network request was made by the title-rule tests', () => {
  assert.equal(realFetchCalls, 0);
});
