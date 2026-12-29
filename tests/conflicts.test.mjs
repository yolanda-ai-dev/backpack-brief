// Free tests for Task 7 (find conflicts).
// The owner's rule (Question 2, Option A): two items conflict when they
// are on the same date, belong to different children at different
// schools, both have a start time, and their times overlap. An item with
// no end time counts as lasting one hour.
// These tests use the saved hand-written results and small made-up lists
// written in this file. They call no AI, use no network, and open no
// .env file.

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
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

const { findConflicts, isConflict } = await import('../lib/conflicts.ts');
const { tagItems } = await import('../lib/childTags.ts');
const { removeDuplicates } = await import('../lib/duplicates.ts');

const loadSample = () => JSON.parse(read('samples/expected-raw-items.json'));
const copy = (value) => JSON.parse(JSON.stringify(value));

// The sample family and the district, from data/README.md. They are typed
// here, in the test, and must not be in the app code.
const DISTRICT = ['Cedar Valley School District'];
const LILY = { name: 'Lily', grade: '3', school: 'Maple Grove Elementary', color: '#aa0000' };
const AVA = { name: 'Ava', grade: '7', school: 'Ridgeview Middle School', color: '#0000aa' };
const FAMILY = [LILY, AVA];

// The saved items after Tasks 5 and 6, then the conflicts step.
const sampleWithConflicts = (family = FAMILY, raw = loadSample()) =>
  findConflicts(tagItems(removeDuplicates(raw, DISTRICT), family, DISTRICT), family);

const flagged = (items) => items.filter((item) => item.conflictsWith.length > 0);

const byTitle = (items, title) => {
  const found = items.filter((item) => item.title === title);
  assert.equal(found.length, 1, `expected one item titled ${title}, found ${found.length}`);
  return found[0];
};

// The code of a file with its comments taken out.
const codeLinesOf = (name) =>
  read(name)
    .split('\n')
    .map((line) => line.replace(/\/\/.*$/, ''))
    .filter((line) => line.trim() !== '');

// ---------- Done means 1 ----------

test('Family Math Night on 2027-01-14 is marked as in conflict with the Winter Band Concert', () => {
  const out = sampleWithConflicts();
  const math = byTitle(out, 'Family Math Night');
  const band = byTitle(out, 'Winter Band Concert');
  assert.equal(math.date, '2027-01-14');
  assert.deepEqual(math.conflictsWith, [band.id]);
});

test('the Winter Band Concert on 2027-01-14 is marked as in conflict with Family Math Night', () => {
  const out = sampleWithConflicts();
  const math = byTitle(out, 'Family Math Night');
  const band = byTitle(out, 'Winter Band Concert');
  assert.equal(band.date, '2027-01-14');
  assert.deepEqual(band.conflictsWith, [math.id]);
});

// ---------- Done means 2 ----------

test('no item on any date other than 2027-01-14 is marked as a conflict', () => {
  const other = flagged(sampleWithConflicts()).filter((item) => item.date !== '2027-01-14');
  assert.deepEqual(other.map((item) => item.id), []);
});

test('exactly two items in the whole sample are marked as a conflict', () => {
  const titles = flagged(sampleWithConflicts()).map((item) => item.title).sort();
  assert.deepEqual(titles, ['Family Math Night', 'Winter Band Concert']);
});

test('the band arrival item on January 14, which has no start time, is not part of a conflict', () => {
  const arrive = sampleWithConflicts().filter((item) => item.date === '2027-01-14' && /arrive by/i.test(item.title));
  assert.equal(arrive.length, 1);
  assert.equal(arrive[0].startTime, null);
  assert.deepEqual(arrive[0].conflictsWith, []);
});

test('on January 13 the 12:15 early release and the 15:15 basketball tryouts are not a conflict', () => {
  const out = sampleWithConflicts();
  const early = out.filter((item) => item.date === '2027-01-13' && /early release/i.test(item.title));
  const tryouts = byTitle(out, 'Basketball tryouts');
  assert.equal(early.length, 1);
  assert.deepEqual(early[0].conflictsWith, []);
  assert.deepEqual(tryouts.conflictsWith, []);
});

test('whatever order the saved items come in, the same two items are flagged and no other', () => {
  const raw = loadSample();
  const orders = [copy(raw).reverse()];
  for (let shift = 1; shift < raw.length; shift += 1) {
    orders.push([...raw.slice(shift), ...raw.slice(0, shift)]);
  }
  const wrong = [];
  orders.forEach((order, index) => {
    const titles = flagged(sampleWithConflicts(FAMILY, order)).map((item) => item.title).sort();
    if (JSON.stringify(titles) !== '["Family Math Night","Winter Band Concert"]') wrong.push(`order ${index}: ${titles}`);
  });
  assert.deepEqual(wrong, []);
});

// ---------- Done means 3 ----------

test('the two items marked not applicable in the sample have no conflict and are named by no other item', () => {
  const out = sampleWithConflicts();
  const notFor = out.filter((item) => item.notApplicable);
  assert.equal(notFor.length, 2);
  for (const item of notFor) {
    assert.deepEqual(item.conflictsWith, [], item.id);
    assert.equal(out.some((other) => other.conflictsWith.includes(item.id)), false, item.id);
  }
});

test('a not applicable item moved to 18:15 on January 14 is still never part of a conflict', () => {
  const raw = loadSample().map((item) =>
    item.title === 'High School Information Night' || /kindergarten registration/i.test(item.title)
      ? { ...item, date: '2027-01-14', startTime: '18:15', endTime: null }
      : item,
  );
  const out = sampleWithConflicts(FAMILY, raw);
  const notFor = out.filter((item) => item.notApplicable);
  assert.equal(notFor.length, 2);
  assert.ok(notFor.every((item) => item.date === '2027-01-14' && item.startTime === '18:15'));
  for (const item of notFor) {
    assert.deepEqual(item.conflictsWith, [], item.id);
    assert.equal(out.some((other) => other.conflictsWith.includes(item.id)), false, item.id);
  }
  assert.equal(flagged(out).length, 2);
});

// ---------- Done means 4 ----------

test('the only-if item on February 12 has no conflict and is named by no other item', () => {
  const out = sampleWithConflicts();
  const onlyIf = out.filter((item) => item.onlyIf);
  assert.equal(onlyIf.length, 1);
  assert.equal(onlyIf[0].date, '2027-02-12');
  assert.deepEqual(onlyIf[0].conflictsWith, []);
  assert.equal(out.some((other) => other.conflictsWith.includes(onlyIf[0].id)), false);
});

test('the only-if item moved to 18:15 on January 14 is still never part of a conflict', () => {
  const raw = loadSample().map((item) =>
    item.onlyIf ? { ...item, date: '2027-01-14', startTime: '18:15', endTime: null } : item,
  );
  const out = sampleWithConflicts(FAMILY, raw);
  const onlyIf = out.filter((item) => item.onlyIf);
  assert.equal(onlyIf.length, 1);
  assert.deepEqual(onlyIf[0].childNames, ['Lily', 'Ava']);
  assert.deepEqual(onlyIf[0].conflictsWith, []);
  assert.equal(out.some((other) => other.conflictsWith.includes(onlyIf[0].id)), false);
});

// ---------- Done means 5 ----------

test('with a family of Ava only, no conflict is marked at all', () => {
  assert.deepEqual(flagged(sampleWithConflicts([AVA])).map((item) => item.id), []);
});

test('with a family of Lily only, no conflict is marked at all', () => {
  assert.deepEqual(flagged(sampleWithConflicts([LILY])).map((item) => item.id), []);
});

test('with an empty family, no conflict is marked at all, and an empty list gives an empty list', () => {
  assert.deepEqual(flagged(sampleWithConflicts([])).map((item) => item.id), []);
  assert.deepEqual(findConflicts([], FAMILY), []);
});

// ---------- Done means 6 ----------

test('the only imports in lib/conflicts.ts are types, so no network code can be loaded', () => {
  const imports = codeLinesOf('lib/conflicts.ts').filter((line) => /\bimport\b|\brequire\s*\(/.test(line));
  assert.ok(imports.length > 0);
  const notTypes = imports.filter((line) => !/^\s*import type \{[^}]*\} from "\.\/(item|child|childTags)";\s*$/.test(line));
  assert.deepEqual(notTypes, []);
});

test('the code of lib/conflicts.ts holds no word that reaches the network or the settings', () => {
  const words = /\bfetch\b|XMLHttpRequest|WebSocket|\bhttps?\b|\bnavigator\b|sendBeacon|process\.env|\beval\b|new Function/;
  assert.deepEqual(codeLinesOf('lib/conflicts.ts').filter((line) => words.test(line)), []);
});

// ---------- The answer is worked out, not typed in ----------

test('the code of lib/conflicts.ts (comments left out) holds no answer from the sample newsletters', () => {
  const answers = /2027|18:00|18:30|19:30|\bmaple\b|\bridgeview\b|\bcedar\b|\blily\b|\bava\b|\bmath\b|\bband\b|\bconcert\b|\bjanuary\b|\bfebruary\b/i;
  assert.deepEqual(codeLinesOf('lib/conflicts.ts').filter((line) => answers.test(line)), []);
});

// Changed by the Tester in Task 8, try 1. Until Task 8 one test stood
// here: "the code of lib/conflicts.ts never looks at an item title or a
// source name, and reads an id only to list it". The owner then ruled
// (December 28, 2026, choice (b)) that a district item is never part of a
// conflict, built in lib/conflicts.ts. The code can only tell a district
// item by its source, so the "never a source name" part of the old test
// contradicts that ruling. The old test is now the four tests below. The
// title, original sentence and id parts are kept as they were. The source
// part is narrowed to the one use the ruling needs, and two tests check
// by running the code that a source name changes nothing else.

test('the code of lib/conflicts.ts never looks at an item title or an original sentence, and reads an id only to list it', () => {
  const code = codeLinesOf('lib/conflicts.ts').join('\n');
  assert.equal(/\.title\b|\.originalSentence\b/.test(code), false);
  const idUses = code.match(/\.id\b/g) ?? [];
  const allowed = code.match(/\.map\(\(other\) => other\.id\)/g) ?? [];
  assert.equal(idUses.length, allowed.length);
});

test('the code of lib/conflicts.ts reads a source name in one place only: to compare it with the district list it is given', () => {
  const lines = codeLinesOf('lib/conflicts.ts');
  const sourceLines = lines.filter((line) => /\.source\b|\[\s*["']source["']\s*\]/.test(line));
  assert.deepEqual(
    sourceLines.map((line) => line.trim()),
    ['return districtSources.some((name) => sameSchool(name, item.source));'],
  );
});

test('with no district list given, the source names of the items change nothing in findConflicts', () => {
  const tagged = tagItems(removeDuplicates(loadSample(), DISTRICT), FAMILY, DISTRICT);
  const renamed = tagged.map((item, place) => ({ ...item, source: `Some Other Place ${place}` }));
  assert.deepEqual(
    findConflicts(renamed, FAMILY).map((item) => item.conflictsWith),
    findConflicts(tagged, FAMILY).map((item) => item.conflictsWith),
  );
});

test('with a district list given, the source names of items that are not in that list change nothing in findConflicts', () => {
  const tagged = tagItems(removeDuplicates(loadSample(), DISTRICT), FAMILY, DISTRICT);
  const renamed = tagged.map((item, place) =>
    DISTRICT.includes(item.source) ? item : { ...item, source: `Some Other Place ${place}` },
  );
  assert.deepEqual(
    findConflicts(renamed, FAMILY, DISTRICT).map((item) => item.conflictsWith),
    findConflicts(tagged, FAMILY, DISTRICT).map((item) => item.conflictsWith),
  );
  assert.deepEqual(
    flagged(findConflicts(renamed, FAMILY, DISTRICT)).map((item) => item.title).sort(),
    ['Family Math Night', 'Winter Band Concert'],
  );
});

test('moving the Winter Band Concert to 19:30, when Family Math Night ends, removes the conflict', () => {
  const raw = loadSample().map((item) => (item.title === 'Winter Band Concert' ? { ...item, startTime: '19:30' } : item));
  assert.deepEqual(flagged(sampleWithConflicts(FAMILY, raw)).map((item) => item.id), []);
});

test('moving the Winter Band Concert to another day removes the conflict', () => {
  const raw = loadSample().map((item) => (item.title === 'Winter Band Concert' ? { ...item, date: '2027-01-15' } : item));
  assert.deepEqual(flagged(sampleWithConflicts(FAMILY, raw)).map((item) => item.id), []);
});

test('giving the schools, the district and the children other names flags the same two items', () => {
  const rename = {
    'Maple Grove Elementary': 'School P',
    'Ridgeview Middle School': 'School Q',
    'Cedar Valley School District': 'Area R',
  };
  const raw = loadSample().map((item) => ({ ...item, source: rename[item.source] }));
  const family = [
    { name: 'Child One', grade: '3', school: 'School P', color: '#111111' },
    { name: 'Child Two', grade: '7', school: 'School Q', color: '#222222' },
  ];
  const out = findConflicts(tagItems(removeDuplicates(raw, ['Area R']), family, ['Area R']), family);
  assert.deepEqual(flagged(out).map((item) => item.title).sort(), ['Family Math Night', 'Winter Band Concert']);
});

// ---------- The whole list ----------

test('every item keeps all its fields unchanged and gains only the list of conflicts', () => {
  const before = tagItems(removeDuplicates(loadSample(), DISTRICT), FAMILY, DISTRICT);
  const after = findConflicts(before, FAMILY);
  assert.equal(after.length, before.length);
  after.forEach((item, index) => {
    const { conflictsWith, ...rest } = item;
    assert.deepEqual(rest, before[index]);
    assert.ok(Array.isArray(conflictsWith));
  });
});

test('finding conflicts twice gives the same result, and the lists given are not changed', () => {
  const items = tagItems(removeDuplicates(loadSample(), DISTRICT), FAMILY, DISTRICT);
  const itemsBefore = copy(items);
  const family = copy(FAMILY);
  const first = findConflicts(items, family);
  const second = findConflicts(items, family);
  assert.deepEqual(second, first);
  assert.deepEqual(items, itemsBefore);
  assert.deepEqual(family, FAMILY);
});

test('every conflict in the sample goes both ways: if A names B, B names A', () => {
  const out = sampleWithConflicts();
  const oneWay = [];
  for (const item of out) {
    for (const otherId of item.conflictsWith) {
      const other = out.find((candidate) => candidate.id === otherId);
      if (!other || !other.conflictsWith.includes(item.id)) oneWay.push(`${item.id} -> ${otherId}`);
    }
  }
  assert.deepEqual(oneWay, []);
});

// ---------- Something different: a made-up family and made-up items ----------

function make(overrides) {
  return {
    id: 'made-up',
    title: 'Made-up item',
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
const NOOR = { name: 'Noor', grade: 'K', school: 'Oak Hollow School', color: '#111111' };
const SAM = { name: 'Sam', grade: '5', school: 'Oak Hollow School', color: '#222222' };
const KAI = { name: 'Kai', grade: '10', school: 'Birch Lane High', color: '#333333' };
const TRIO = [NOOR, SAM, KAI];

const oak = (more = {}) => make({ id: 'oak', source: 'Oak Hollow School', ...more });
const birch = (more = {}) => make({ id: 'birch', source: 'Birch Lane High', ...more });

// Tag the two made-up items, then ask the rule about them, in both orders.
function clash(itemA, itemB, family = TRIO) {
  const [a, b] = tagItems([itemA, itemB], family, AREA);
  const oneWay = isConflict(a, b, family);
  const otherWay = isConflict(b, a, family);
  assert.equal(oneWay, otherWay, 'the answer must not depend on the order of the two items');
  return oneWay;
}

test('two schools, 09:00 to 10:00 and 09:30 to 10:30 on the same day: a conflict', () => {
  assert.equal(clash(oak({ startTime: '09:00', endTime: '10:00' }), birch({ startTime: '09:30', endTime: '10:30' })), true);
});

test('two schools, one ends at 10:00 and the other starts at 10:00: not a conflict', () => {
  assert.equal(clash(oak({ startTime: '09:00', endTime: '10:00' }), birch({ startTime: '10:00', endTime: '11:00' })), false);
});

test('an item with no end time counts as one hour: 09:00 and 09:59 clash, 09:00 and 10:00 do not', () => {
  assert.equal(clash(oak({ startTime: '09:00' }), birch({ startTime: '09:59' })), true);
  assert.equal(clash(oak({ startTime: '09:00' }), birch({ startTime: '10:00' })), false);
});

test('an item with no end time lasts one hour and no longer: 09:00 with no end and 10:30 do not clash', () => {
  assert.equal(clash(oak({ startTime: '09:00' }), birch({ startTime: '10:30', endTime: '11:00' })), false);
});

test('a long item around a short one at the other school: a conflict', () => {
  assert.equal(clash(oak({ startTime: '08:00', endTime: '12:00' }), birch({ startTime: '09:00', endTime: '09:30' })), true);
});

test('two schools at the same time on different dates: not a conflict', () => {
  assert.equal(clash(oak({ startTime: '09:00' }), birch({ startTime: '09:00', date: '2031-05-07' })), false);
});

test('two schools on the same day when one item has no start time: not a conflict', () => {
  assert.equal(clash(oak({ startTime: '09:00' }), birch()), false);
});

test('two schools on the same day when neither item has a start time: not a conflict', () => {
  assert.equal(clash(oak(), birch()), false);
});

test('two schools when one item has no date: not a conflict', () => {
  assert.equal(clash(oak({ startTime: '09:00' }), birch({ startTime: '09:00', date: null })), false);
});

test('two different children at the same school at the same time: not a conflict', () => {
  const forNoor = oak({ id: 'k', forWhom: ['K'], startTime: '09:00' });
  const forSam = oak({ id: 'five', forWhom: ['5'], startTime: '09:00' });
  assert.equal(clash(forNoor, forSam), false);
});

test('two items for the same child at the same time: not a conflict', () => {
  assert.equal(clash(birch({ id: 'one', startTime: '09:00' }), birch({ id: 'two', startTime: '09:00' })), false);
});

test('two schools at the same time when one item is only-if: not a conflict', () => {
  const onlyIf = birch({ startTime: '09:00', onlyIf: true, onlyIfCondition: 'it rains' });
  assert.equal(clash(oak({ startTime: '09:00' }), onlyIf), false);
});

test('two schools at the same time when one item is for a grade no child is in: not a conflict', () => {
  assert.equal(clash(oak({ startTime: '09:00', forWhom: ['2'] }), birch({ startTime: '09:00' })), false);
});

test('two schools at the same time when the family has a child at only one of them: not a conflict', () => {
  assert.equal(clash(oak({ startTime: '09:00' }), birch({ startTime: '09:00' }), [KAI]), false);
  assert.equal(clash(oak({ startTime: '09:00' }), birch({ startTime: '09:00' }), [NOOR, SAM]), false);
});

test('an item that runs over several days clashes on its last day and not on the day after', () => {
  const tryouts = oak({ date: '2031-05-04', endDate: '2031-05-06', startTime: '15:00', endTime: '16:00' });
  assert.equal(clash(tryouts, birch({ date: '2031-05-06', startTime: '15:30' })), true);
  assert.equal(clash(tryouts, birch({ date: '2031-05-07', startTime: '15:30' })), false);
  assert.equal(clash(tryouts, birch({ date: '2031-05-03', startTime: '15:30' })), false);
});

test('school names are matched whatever their capital letters or spaces at the ends', () => {
  const noor = { ...NOOR, school: '  oak hollow SCHOOL ' };
  const sam = { ...SAM, school: 'Oak Hollow School' };
  const forNoor = oak({ id: 'k', forWhom: ['K'], startTime: '09:00' });
  const forSam = oak({ id: 'five', forWhom: ['5'], startTime: '09:00' });
  assert.equal(clash(forNoor, forSam, [noor, sam]), false);
});

test('one item that clashes with two others names both, in list order, and each names it back', () => {
  const items = [
    oak({ id: 'a', startTime: '09:00', endTime: '11:00' }),
    birch({ id: 'b', startTime: '09:00', endTime: '09:30' }),
    birch({ id: 'c', startTime: '10:00', endTime: '10:30' }),
    birch({ id: 'd', startTime: '12:00' }),
  ];
  const out = findConflicts(tagItems(items, TRIO, AREA), TRIO);
  assert.deepEqual(out.map((item) => [item.id, item.conflictsWith]), [
    ['a', ['b', 'c']],
    ['b', ['a']],
    ['c', ['a']],
    ['d', []],
  ]);
});

test('an item is never in conflict with itself', () => {
  const out = findConflicts(tagItems([oak({ startTime: '09:00' })], TRIO, AREA), TRIO);
  assert.deepEqual(out[0].conflictsWith, []);
});

// Keep this test last.
test('the real network was never used by any test in this file', () => {
  assert.equal(realFetchCalls, 0);
});
