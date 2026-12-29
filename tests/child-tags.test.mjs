// Free tests for Task 6 (match grades to children).
// They use the saved hand-written results and small made-up lists written
// in this file. They call no AI, use no network, and open no .env file.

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

const { tagItems, isForChild } = await import('../lib/childTags.ts');
const { removeDuplicates } = await import('../lib/duplicates.ts');

const loadSample = () => JSON.parse(read('samples/expected-raw-items.json'));
const copy = (value) => JSON.parse(JSON.stringify(value));

// The sample family and the district, from data/README.md. They are typed
// here, in the test, and must not be in the app code.
const DISTRICT = ['Cedar Valley School District'];
const LILY = { name: 'Lily', grade: '3', school: 'Maple Grove Elementary', color: '#aa0000' };
const AVA = { name: 'Ava', grade: '7', school: 'Ridgeview Middle School', color: '#0000aa' };
const FAMILY = [LILY, AVA];

// The saved items, after the duplicates step, with their tags.
const taggedSample = (family = FAMILY) =>
  tagItems(removeDuplicates(loadSample(), DISTRICT), family, DISTRICT);

const byId = (items, id) => {
  const found = items.filter((item) => item.id === id);
  assert.equal(found.length, 1, `expected one item with id ${id}, found ${found.length}`);
  return found[0];
};

const onJan13 = (items) => items.filter((item) => item.date === '2027-01-13');

// The code of a file with its comments taken out.
const codeLinesOf = (name) =>
  read(name)
    .split('\n')
    .map((line) => line.replace(/\/\/.*$/, ''))
    .filter((line) => line.trim() !== '');

// ---------- Done means 1 ----------

test('the January 13 early release is tagged Lily and not Ava', () => {
  const early = onJan13(taggedSample()).filter((item) => /early release/i.test(item.title));
  assert.equal(early.length, 1);
  assert.deepEqual(early[0].childNames, ['Lily']);
  assert.equal(early[0].notApplicable, false);
});

test('the January 13 early release tagged Lily still has the 12:15 dismissal time', () => {
  const [early] = onJan13(taggedSample()).filter((item) => /early release/i.test(item.title));
  assert.equal(early.startTime, '12:15');
});

test('without the duplicates step, neither of the two early release items is tagged Ava', () => {
  const early = onJan13(tagItems(loadSample(), FAMILY, DISTRICT)).filter((item) => /early release/i.test(item.title));
  assert.equal(early.length, 2);
  assert.deepEqual(early.map((item) => item.childNames), [['Lily'], ['Lily']]);
});

// ---------- Done means 2 ----------

test('the January 13 "regular full day" item is tagged Ava and not Lily', () => {
  const full = onJan13(taggedSample()).filter((item) => /regular full day/i.test(item.title + ' ' + item.originalSentence));
  assert.equal(full.length, 1);
  assert.deepEqual(full[0].childNames, ['Ava']);
  assert.equal(full[0].notApplicable, false);
});

// ---------- Done means 3 ----------

test('the 3rd grade field trip is tagged Lily only', () => {
  const trip = taggedSample().filter((item) => /field trip/i.test(item.title));
  assert.equal(trip.length, 1);
  assert.equal(trip[0].date, '2027-01-22');
  assert.deepEqual(trip[0].childNames, ['Lily']);
});

test('the 7th grade immunization records item is tagged Ava only', () => {
  const records = taggedSample().filter((item) => /immunization/i.test(item.title));
  assert.equal(records.length, 1);
  assert.deepEqual(records[0].childNames, ['Ava']);
});

// ---------- Done means 4 ----------

test('High School Information Night is marked not applicable and has no child tag', () => {
  const night = taggedSample().filter((item) => /high school information night/i.test(item.title));
  assert.equal(night.length, 1);
  assert.deepEqual(night[0].childNames, []);
  assert.equal(night[0].notApplicable, true);
});

// ---------- Done means 5 ----------

test('kindergarten registration is marked not applicable and has no child tag', () => {
  const reg = taggedSample().filter((item) => /kindergarten registration/i.test(item.title));
  assert.equal(reg.length, 1);
  assert.deepEqual(reg[0].childNames, []);
  assert.equal(reg[0].notApplicable, true);
});

test('with the sample family, those two are the only items marked not applicable', () => {
  const notFor = taggedSample().filter((item) => item.notApplicable).map((item) => item.id);
  assert.deepEqual(notFor.sort(), ['district-07', 'ridgeview-11']);
});

// ---------- Done means 6 ----------

test('"No school" on January 18 from the district is tagged both Lily and Ava', () => {
  const noSchool = taggedSample().filter((item) => item.date === '2027-01-18');
  assert.equal(noSchool.length, 1);
  assert.equal(noSchool[0].source, 'Cedar Valley School District');
  assert.deepEqual(noSchool[0].childNames, ['Lily', 'Ava']);
  assert.equal(noSchool[0].notApplicable, false);
});

test('every district item that is for all students is tagged both Lily and Ava', () => {
  const forAll = taggedSample().filter((item) => item.source === DISTRICT[0] && item.forWhom === 'all');
  assert.ok(forAll.length >= 4, `only ${forAll.length} such items`);
  const wrong = forAll.filter((item) => JSON.stringify(item.childNames) !== '["Lily","Ava"]').map((item) => item.id);
  assert.deepEqual(wrong, []);
});

// ---------- Done means 7 ----------

test('with a family of Ava only, no Maple Grove item has a tag for Ava', () => {
  const maple = taggedSample([AVA]).filter((item) => item.source === 'Maple Grove Elementary');
  assert.equal(maple.length, 9);
  const withAva = maple.filter((item) => item.childNames.includes('Ava')).map((item) => item.id);
  assert.deepEqual(withAva, []);
});

test('with a family of Ava only, Ava still has her own school items and the district items', () => {
  const out = taggedSample([AVA]);
  assert.deepEqual(byId(out, 'ridgeview-04').childNames, ['Ava']);
  assert.deepEqual(byId(out, 'district-01').childNames, ['Ava']);
});

test('with a family of Lily only, no Ridgeview item has a tag for Lily', () => {
  const ridge = taggedSample([LILY]).filter((item) => item.source === 'Ridgeview Middle School');
  assert.equal(ridge.length, 11);
  assert.deepEqual(ridge.filter((item) => item.childNames.length > 0).map((item) => item.id), []);
});

// ---------- Done means 8 ----------

test('the only imports in lib/childTags.ts and lib/child.ts are types, so no network code can be loaded', () => {
  for (const name of ['lib/childTags.ts', 'lib/child.ts']) {
    const imports = codeLinesOf(name).filter((line) => /\bimport\b|\brequire\s*\(/.test(line));
    const notTypes = imports.filter((line) => !/^\s*import type \{[^}]*\} from "\.\/(item|child)";\s*$/.test(line));
    assert.deepEqual(notTypes, [], name);
  }
});

test('the code of lib/childTags.ts and lib/child.ts holds no word that reaches the network or the settings', () => {
  const words = /\bfetch\b|XMLHttpRequest|WebSocket|\bhttps?\b|\bnavigator\b|sendBeacon|process\.env|\beval\b|new Function/;
  for (const name of ['lib/childTags.ts', 'lib/child.ts']) {
    assert.deepEqual(codeLinesOf(name).filter((line) => words.test(line)), [], name);
  }
});

// ---------- The whole list ----------

test('every item keeps its thirteen fields unchanged and gains only the child names and the not applicable mark', () => {
  const before = removeDuplicates(loadSample(), DISTRICT);
  const after = taggedSample();
  assert.equal(after.length, before.length);
  after.forEach((item, index) => {
    const { childNames, notApplicable, ...rest } = item;
    assert.deepEqual(rest, before[index]);
    assert.ok(Array.isArray(childNames));
    assert.equal(typeof notApplicable, 'boolean');
  });
});

test('an item is marked not applicable exactly when it has no child name', () => {
  const wrong = taggedSample().filter((item) => item.notApplicable !== (item.childNames.length === 0));
  assert.deepEqual(wrong.map((item) => item.id), []);
});

test('with the sample family, every Maple Grove item for the whole school is tagged Lily only and every such Ridgeview item Ava only', () => {
  const out = taggedSample().filter((item) => item.forWhom === 'all');
  const wrong = out.filter((item) => {
    const names = JSON.stringify(item.childNames);
    if (item.source === 'Maple Grove Elementary') return names !== '["Lily"]';
    if (item.source === 'Ridgeview Middle School') return names !== '["Ava"]';
    return false;
  });
  assert.deepEqual(wrong.map((item) => item.id), []);
});

test('tagging twice gives the same result, and the lists given are not changed', () => {
  const items = removeDuplicates(loadSample(), DISTRICT);
  const itemsBefore = copy(items);
  const family = copy(FAMILY);
  const district = copy(DISTRICT);
  const first = tagItems(items, family, district);
  const second = tagItems(items, family, district);
  assert.deepEqual(second, first);
  assert.deepEqual(items, itemsBefore);
  assert.deepEqual(family, FAMILY);
  assert.deepEqual(district, DISTRICT);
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

test('a made-up family of three gets the right tags on ten made-up items', () => {
  const items = [
    make({ id: 'a' }),
    make({ id: 'b', forWhom: ['K'] }),
    make({ id: 'c', forWhom: ['4', '5'] }),
    make({ id: 'd', forWhom: ['10'] }),
    make({ id: 'e', source: 'Birch Lane High' }),
    make({ id: 'f', source: 'Pine County Schools' }),
    make({ id: 'g', source: 'Pine County Schools', forWhom: ['9', '10', '11', '12'] }),
    make({ id: 'h', source: 'Pine County Schools', forWhom: ['2'] }),
    make({ id: 'i', source: 'Elm Street School' }),
    make({ id: 'j', source: 'Pine County Schools', forWhom: ['10', 'K'] }),
  ];
  const out = tagItems(items, [NOOR, SAM, KAI], AREA);
  assert.deepEqual(
    out.map((item) => [item.id, item.childNames, item.notApplicable]),
    [
      ['a', ['Noor', 'Sam'], false],
      ['b', ['Noor'], false],
      ['c', ['Sam'], false],
      ['d', [], true],
      ['e', ['Kai'], false],
      ['f', ['Noor', 'Sam', 'Kai'], false],
      ['g', ['Kai'], false],
      ['h', [], true],
      ['i', [], true],
      ['j', ['Noor', 'Kai'], false],
    ],
  );
});

test('child names come out in the order of the family list', () => {
  const [out] = tagItems([make({ source: 'Pine County Schools' })], [KAI, NOOR, SAM], AREA);
  assert.deepEqual(out.childNames, ['Kai', 'Noor', 'Sam']);
});

test('the "1" in a grade list does not match a child in 10th or 11th grade', () => {
  const eleventh = { name: 'Remy', grade: '11', school: 'Birch Lane High', color: '#444444' };
  const [out] = tagItems([make({ source: 'Birch Lane High', forWhom: ['1'] })], [KAI, eleventh], AREA);
  assert.deepEqual(out.childNames, []);
  assert.equal(out.notApplicable, true);
});

test('with an 8th grader at Ridgeview in the family, High School Information Night gets that child\'s tag', () => {
  const eighth = { name: 'Juno', grade: '8', school: 'Ridgeview Middle School', color: '#555555' };
  const night = byId(taggedSample([LILY, AVA, eighth]), 'ridgeview-11');
  assert.deepEqual(night.childNames, ['Juno']);
  assert.equal(night.notApplicable, false);
});

test('with a kindergartner at Maple Grove in the family, kindergarten registration gets that child\'s tag', () => {
  const kinder = { name: 'Pip', grade: 'K', school: 'Maple Grove Elementary', color: '#666666' };
  const reg = byId(taggedSample([LILY, AVA, kinder]), 'district-07');
  assert.deepEqual(reg.childNames, ['Pip']);
  assert.equal(reg.notApplicable, false);
});

test('an 8th grader at a different school does not get Ridgeview\'s High School Information Night', () => {
  const eighth = { name: 'Juno', grade: '8', school: 'Birch Lane Middle', color: '#555555' };
  const night = byId(taggedSample([LILY, AVA, eighth]), 'ridgeview-11');
  assert.deepEqual(night.childNames, []);
  assert.equal(night.notApplicable, true);
});

test('when no source is named as a district, a district item reaches no child', () => {
  const [out] = tagItems([make({ source: 'Pine County Schools' })], [NOOR, SAM, KAI], []);
  assert.deepEqual(out.childNames, []);
  assert.equal(out.notApplicable, true);
});

test('an empty family gives every item no tag, and an empty item list gives an empty list', () => {
  const out = tagItems([make({ id: 'a' }), make({ id: 'b', source: 'Pine County Schools' })], [], AREA);
  assert.deepEqual(out.map((item) => [item.childNames, item.notApplicable]), [[[], true], [[], true]]);
  assert.deepEqual(tagItems([], [NOOR], AREA), []);
});

test('isForChild says yes and no for single made-up pairs', () => {
  assert.equal(isForChild(make({}), NOOR, AREA), true);
  assert.equal(isForChild(make({}), KAI, AREA), false);
  assert.equal(isForChild(make({ forWhom: ['5'] }), NOOR, AREA), false);
  assert.equal(isForChild(make({ forWhom: ['5'] }), SAM, AREA), true);
  assert.equal(isForChild(make({ source: 'Pine County Schools', forWhom: ['10'] }), KAI, AREA), true);
});

// ---------- The answer is worked out, not typed in ----------

test('the code of lib/childTags.ts and lib/child.ts (comments left out) holds no answer from the sample newsletters', () => {
  const answers = /2027|12:15|\bmaple\b|\bridgeview\b|\bcedar\b|\bvalley\b|\bearly\b|\brelease\b|\blily\b|\bava\b|\bmath\b|\bconcert\b|\btrip\b|\bkindergarten\b|\bimmuni|\binformation\b|\bregistration\b/i;
  for (const name of ['lib/childTags.ts', 'lib/child.ts']) {
    assert.deepEqual(codeLinesOf(name).filter((line) => answers.test(line)), [], name);
  }
});

test('the code of lib/childTags.ts never looks at an item id or an item title', () => {
  const code = codeLinesOf('lib/childTags.ts').join('\n');
  assert.equal(/\.id\b|\.title\b|\.date\b|\.originalSentence\b/.test(code), false);
});

test('the code of lib/childTags.ts holds no text typed in quotes other than "all" and its two import paths', () => {
  const code = codeLinesOf('lib/childTags.ts').join('\n');
  const quoted = code.match(/"[^"\n]*"|'[^'\n]*'|`[^`]*`/g) ?? [];
  const other = quoted.filter((text) => !['"all"', '"./item"', '"./child"'].includes(text));
  assert.deepEqual(other, []);
});

// Keep this test last.
test('the real network was never used by any test in this file', () => {
  assert.equal(realFetchCalls, 0);
});
