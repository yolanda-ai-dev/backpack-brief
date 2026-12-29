// Free tests for Task 8: the nine traps after the joined plain-code steps.
//
// Each trap is checked once for samples/expected-raw-items.json and once
// for each of the four saved runs in samples/live-runs/. That is five
// inputs and nine traps, so 45 trap tests. A trap is never averaged over
// the inputs: every input has its own tests.
//
// The saved runs were paid for and started by the owner in Task 4. These
// tests only READ them. They make no paid call and no network call: the
// real network is blocked for the whole file. They never open any .env
// file.
//
// Items are found by a few words of their original sentence, which is the
// same in every input, and not by a title, which the AI words differently
// from run to run.

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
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

// The sample family and the district, from data/README.md. They are typed
// here, in the test, and must not be in the app code.
const MAPLE = 'Maple Grove Elementary';
const RIDGEVIEW = 'Ridgeview Middle School';
const DISTRICT = 'Cedar Valley School District';
const FAMILY = [
  { name: 'Lily', grade: '3', school: MAPLE, color: '#0F766E' },
  { name: 'Ava', grade: '7', school: RIDGEVIEW, color: '#7C3AED' },
];

const RUN_DIR = 'samples/live-runs';
const RUN_FILES = [
  'run-2026-12-29T01-46-07-194Z.json',
  'run-2026-12-29T01-52-33-464Z.json',
  'run-2026-12-29T01-53-14-297Z.json',
  'run-2026-12-29T01-53-49-781Z.json',
];

const rawOfRun = (file) =>
  JSON.parse(read(path.join(RUN_DIR, file))).newsletters.flatMap((part) => part.items);

const INPUTS = [
  { label: 'samples/expected-raw-items.json', raw: () => JSON.parse(read('samples/expected-raw-items.json')) },
  ...RUN_FILES.map((file) => ({ label: `${RUN_DIR}/${file}`, raw: () => rawOfRun(file) })),
];

// The items whose original sentence holds these words.
const withSentence = (items, words) => items.filter((item) => item.originalSentence.includes(words));

const oneWithSentence = (items, words) => {
  const found = withSentence(items, words);
  assert.equal(found.length, 1, `expected one item whose sentence holds "${words}", found ${found.length}`);
  return found[0];
};

const flagged = (items) => items.filter((item) => item.conflictsWith.length > 0);

test('the four saved runs named in this file are exactly the files in samples/live-runs', () => {
  assert.deepEqual(readdirSync(path.join(root, RUN_DIR)).sort(), RUN_FILES);
});

for (const input of INPUTS) {
  const joined = () => joinSteps(input.raw(), FAMILY, [DISTRICT]);

  // ---------- Trap 1 ----------
  test(`${input.label}, trap 1: Family Math Night and the Winter Band Concert are flagged against each other on January 14, and nothing else is flagged`, () => {
    const out = joined();
    const math = oneWithSentence(out, 'Family Math Night is Thursday, January 14');
    const band = oneWithSentence(out, 'Winter Band Concert: Thursday, January 14');
    assert.equal(math.date, '2027-01-14');
    assert.equal(band.date, '2027-01-14');
    assert.deepEqual(math.conflictsWith, [band.id]);
    assert.deepEqual(band.conflictsWith, [math.id]);
    assert.deepEqual(flagged(out).map((item) => item.id).sort(), [math.id, band.id].sort());
  });

  // ---------- Trap 2 ----------
  test(`${input.label}, trap 2: the January 13 early release appears once, from Maple Grove, with the 12:15 time`, () => {
    const out = joined();
    const early = out.filter(
      (item) => item.date === '2027-01-13' && /early|dismiss/i.test(`${item.title} ${item.originalSentence}`),
    );
    assert.equal(early.length, 1, `early-release items left: ${early.map((item) => item.id).join(', ')}`);
    assert.equal(early[0].source, MAPLE);
    assert.equal(early[0].startTime, '12:15');
    assert.equal(
      early[0].originalSentence,
      'Early release: Students will be dismissed at 12:15 PM on Wednesday, January 13 for teacher training.',
    );
    // The district's own early-release sentence is on no item any more.
    assert.equal(withSentence(out, 'Elementary schools release early').length, 0);
  });

  // ---------- Trap 3 ----------
  test(`${input.label}, trap 3: on January 13 Lily is dismissed at 12:15 and Ava has a full day`, () => {
    const out = joined();
    const early = oneWithSentence(out, 'dismissed at 12:15 PM');
    assert.equal(early.date, '2027-01-13');
    assert.equal(early.startTime, '12:15');
    assert.deepEqual(early.childNames, ['Lily']);

    const fullDay = oneWithSentence(out, 'is a regular full day at Ridgeview');
    assert.equal(fullDay.date, '2027-01-13');
    assert.deepEqual(fullDay.childNames, ['Ava']);
    assert.equal(fullDay.notApplicable, false);
    assert.equal(fullDay.startTime, null);

    // No January 13 item for Ava is an early release, and no January 13
    // item for Lily says "regular".
    const onThe13th = out.filter((item) => item.date === '2027-01-13' && item.endDate === null);
    for (const item of onThe13th) {
      const text = `${item.title} ${item.originalSentence}`;
      if (item.childNames.includes('Ava')) assert.equal(/early|dismiss/i.test(text), false, item.id);
      if (item.childNames.includes('Lily')) assert.equal(/regular/i.test(text), false, item.id);
    }
  });

  // ---------- Trap 4 ----------
  test(`${input.label}, trap 4: "this Friday" is January 8 and "the following Friday" is January 22`, () => {
    const out = joined();
    assert.equal(oneWithSentence(out, 'Spirit Day is this Friday').date, '2027-01-08');
    assert.equal(oneWithSentence(out, 'Report cards go home the following Friday').date, '2027-01-22');
  });

  // ---------- Trap 5 ----------
  test(`${input.label}, trap 5: the Science Fair is on January 21 only, never January 20`, () => {
    const out = joined();
    const fair = oneWithSentence(out, 'The Science Fair has moved');
    assert.equal(fair.date, '2027-01-21');
    assert.equal(fair.endDate, null);
    assert.deepEqual(out.filter((item) => item.date === '2027-01-20' || item.endDate === '2027-01-20'), []);
  });

  // ---------- Trap 6 ----------
  test(`${input.label}, trap 6: High School Information Night and kindergarten registration are not applicable, with no child tag`, () => {
    const out = joined();
    for (const words of ['High School Information Night', 'Kindergarten registration']) {
      const item = oneWithSentence(out, words);
      assert.equal(item.notApplicable, true, words);
      assert.deepEqual(item.childNames, [], words);
      assert.deepEqual(item.conflictsWith, [], words);
    }
    // They are the only two items marked not applicable.
    assert.equal(out.filter((item) => item.notApplicable).length, 2);
  });

  // ---------- Trap 7 ----------
  test(`${input.label}, trap 7: the February 12 snow make-up day is marked only-if, with its condition`, () => {
    const out = joined();
    const snow = oneWithSentence(out, 'Snow make-up day');
    assert.equal(snow.date, '2027-02-12');
    assert.equal(snow.onlyIf, true);
    assert.equal(typeof snow.onlyIfCondition, 'string');
    assert.match(snow.onlyIfCondition, /snow day/i);
    // It is the only only-if item.
    assert.equal(out.filter((item) => item.onlyIf).length, 1);
  });

  // ---------- Trap 8 ----------
  test(`${input.label}, trap 8: "Sneakers on PE days" is a reminder with no date`, () => {
    const out = joined();
    const sneakers = oneWithSentence(out, 'sneakers on PE days');
    assert.equal(sneakers.kind, 'reminder');
    assert.equal(sneakers.date, null);
    assert.equal(sneakers.endDate, null);
  });

  // ---------- Trap 9 ----------
  test(`${input.label}, trap 9: the field trip is January 22, and the permission slip and $8 are a separate item due January 15`, () => {
    const out = joined();
    const trip = oneWithSentence(out, 'visit the Science Discovery Museum');
    const slip = oneWithSentence(out, 'Permission slips and $8 are due');
    assert.notEqual(trip.id, slip.id);
    assert.equal(trip.date, '2027-01-22');
    assert.equal(trip.kind, 'event');
    assert.equal(slip.date, '2027-01-15');
    assert.equal(slip.kind, 'deadline');
    assert.match(slip.title, /\$8/);
  });

  // ---------- Around the traps ----------
  test(`${input.label}: the only item merged away is the district's January 13 early release`, () => {
    const raw = input.raw();
    const keptIds = new Set(joined().map((item) => item.id));
    const gone = raw.filter((item) => !keptIds.has(item.id));
    assert.equal(gone.length, 1);
    assert.equal(gone[0].source, DISTRICT);
    assert.equal(gone[0].date, '2027-01-13');
    assert.match(gone[0].originalSentence, /Elementary schools release early/);
  });

  test(`${input.label}: no district item is part of a conflict`, () => {
    const out = joined();
    const fromDistrict = out.filter((item) => item.source === DISTRICT);
    assert.ok(fromDistrict.length > 0);
    assert.deepEqual(fromDistrict.filter((item) => item.conflictsWith.length > 0), []);
    const districtIds = fromDistrict.map((item) => item.id);
    for (const item of out) {
      assert.deepEqual(item.conflictsWith.filter((id) => districtIds.includes(id)), [], item.id);
    }
  });

  test(`${input.label}: the band "arrive by 5:45 PM" item has no start time and is not flagged`, () => {
    const arrive = oneWithSentence(joined(), 'Band students arrive by 5:45 PM');
    assert.equal(arrive.startTime, null);
    assert.deepEqual(arrive.conflictsWith, []);
  });

  test(`${input.label}: every joined item has a child tag or is marked not applicable, never both`, () => {
    for (const item of joined()) {
      assert.equal(item.notApplicable, item.childNames.length === 0, item.id);
      for (const name of item.childNames) assert.ok(['Lily', 'Ava'].includes(name), item.id);
    }
  });

  test(`${input.label}: every joined item keeps its original sentence word for word from its newsletter`, () => {
    const newsletter = {
      [MAPLE]: read('data/maple-grove-elementary.txt'),
      [RIDGEVIEW]: read('data/ridgeview-middle-school.txt'),
      [DISTRICT]: read('data/cedar-valley-district.txt'),
    };
    for (const item of joined()) {
      assert.ok(item.originalSentence.length > 0, item.id);
      assert.ok(newsletter[item.source].includes(item.originalSentence), `${item.id}: ${item.originalSentence}`);
    }
  });

  test(`${input.label}: joining the same list twice gives the same result, and the list given is not changed`, () => {
    const raw = input.raw();
    const before = JSON.stringify(raw);
    const first = joinSteps(raw, FAMILY, [DISTRICT]);
    const second = joinSteps(raw, FAMILY, [DISTRICT]);
    assert.deepEqual(first, second);
    assert.equal(JSON.stringify(raw), before);
  });
}

test('no real network request was made by the trap tests', () => {
  assert.equal(realFetchCalls, 0);
});
