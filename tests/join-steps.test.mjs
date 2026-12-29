// Free tests for Task 8: the joining function, joinSteps.
//
// The owner's extra checks for Task 8 (work/status.md, "Approved by the
// owner"):
// - the joining function always passes the district list to the
//   duplicates and tagging functions;
// - a district item is never part of a conflict; only items from two
//   different schools can conflict;
// - the district's name is given to the function as an input; nothing
//   about the sample district is typed into app code.
//
// Most tests here use a small made-up family and made-up items written in
// this file, so an answer typed into the code would be noticed. They call
// no AI, use no network, and open no .env file.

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

const { joinSteps } = await import('../lib/joinSteps.ts');
const { removeDuplicates } = await import('../lib/duplicates.ts');
const { tagItems } = await import('../lib/childTags.ts');
const { findConflicts } = await import('../lib/conflicts.ts');

// A made-up family: two schools and one district. None of these names is
// in the sample newsletters.
const AREA = ['Area R'];
const PIP = { name: 'Pip', grade: '2', school: 'School P', color: '#111111' };
const QUIN = { name: 'Quin', grade: '6', school: 'School Q', color: '#222222' };
const FAMILY = [PIP, QUIN];

const item = (id, title, source, extra = {}) => ({
  id,
  title,
  date: '2030-03-05',
  endDate: null,
  startTime: null,
  endTime: null,
  kind: 'event',
  actionNeeded: false,
  source,
  forWhom: 'all',
  onlyIf: false,
  onlyIfCondition: null,
  originalSentence: `Sentence of ${id}.`,
  ...extra,
});

const byId = (items, id) => {
  const found = items.filter((one) => one.id === id);
  assert.equal(found.length, 1, `expected one item with id ${id}, found ${found.length}`);
  return found[0];
};

// The code of a file with its comments taken out.
const codeLinesOf = (name) =>
  read(name)
    .split('\n')
    .map((line) => line.replace(/\/\/.*$/, ''))
    .filter((line) => line.trim() !== '');

// A made-up list where every step has something to do.
const madeUpList = () => [
  item('p1', 'Kite Evening', 'School P', { startTime: '18:00', endTime: '19:30' }),
  item('q1', 'Drum Show', 'School Q', { startTime: '18:30' }),
  item('r1', 'Town Hall Talk', 'Area R', { startTime: '18:15' }),
  item('p2', 'Garden Day', 'School P', { date: '2030-03-06', startTime: '09:00' }),
  item('r2', 'Garden Day for lower grades', 'Area R', { date: '2030-03-06', forWhom: ['1', '2'] }),
  item('q2', 'Garden Day', 'School Q', { date: '2030-03-06' }),
  item('q3', 'Grade 8 Open House', 'School Q', { date: '2030-03-07', forWhom: ['8'] }),
];

// ---------- The three steps, in order ----------

test('joinSteps gives the same list as running duplicates, then child tags, then conflicts by hand, each with the district list', () => {
  const raw = madeUpList();
  const byHand = findConflicts(tagItems(removeDuplicates(raw, AREA), FAMILY, AREA), FAMILY, AREA);
  assert.deepEqual(joinSteps(raw, FAMILY, AREA), byHand);
});

test('joinSteps on a made-up list: the school and the district item merge, the two schools stay apart, and only the two schools clash', () => {
  const out = joinSteps(madeUpList(), FAMILY, AREA);
  assert.deepEqual(out.map((one) => one.id), ['p1', 'q1', 'r1', 'p2', 'q2', 'q3']);

  // The district's Garden Day merged into School P's, which keeps its time.
  assert.equal(byId(out, 'p2').startTime, '09:00');
  assert.deepEqual(byId(out, 'p2').childNames, ['Pip']);
  assert.deepEqual(byId(out, 'q2').childNames, ['Quin']);

  // The district item is for every child.
  assert.deepEqual(byId(out, 'r1').childNames, ['Pip', 'Quin']);

  // A grade no child is in.
  assert.equal(byId(out, 'q3').notApplicable, true);
  assert.deepEqual(byId(out, 'q3').childNames, []);

  // Conflicts: the two schools only.
  assert.deepEqual(byId(out, 'p1').conflictsWith, ['q1']);
  assert.deepEqual(byId(out, 'q1').conflictsWith, ['p1']);
  assert.deepEqual(byId(out, 'r1').conflictsWith, []);
});

test('every joined item has the item fields plus childNames, notApplicable and conflictsWith, and nothing else', () => {
  const expected = [
    'id', 'title', 'date', 'endDate', 'startTime', 'endTime', 'kind', 'actionNeeded', 'source',
    'forWhom', 'onlyIf', 'onlyIfCondition', 'originalSentence', 'childNames', 'notApplicable', 'conflictsWith',
  ].sort();
  for (const one of joinSteps(madeUpList(), FAMILY, AREA)) {
    assert.deepEqual(Object.keys(one).sort(), expected, one.id);
  }
});

// ---------- Owner's check: the district list always reaches the duplicates step ----------

test('the district list reaches the duplicates step: the same title at two schools on one day stays two items', () => {
  const raw = [item('p1', 'Garden Day', 'School P'), item('q1', 'Garden Day', 'School Q')];
  assert.deepEqual(joinSteps(raw, FAMILY, AREA).map((one) => one.id), ['p1', 'q1']);
  // Without the list, the duplicates step alone merges them. So the list
  // is what keeps them apart.
  assert.equal(removeDuplicates(raw).length, 1);
});

test('the district list reaches the duplicates step: a school item is not merged with a district item for all students', () => {
  const raw = [item('p1', 'Garden Day', 'School P'), item('r1', 'Garden Day', 'Area R')];
  const out = joinSteps(raw, FAMILY, AREA);
  assert.deepEqual(out.map((one) => one.id), ['p1', 'r1']);
  assert.deepEqual(byId(out, 'r1').childNames, ['Pip', 'Quin']);
});

test('the district list reaches the duplicates step with an empty list too: two sources are then two schools and never merge', () => {
  const raw = [item('p1', 'Garden Day', 'School P'), item('q1', 'Garden Day', 'School Q')];
  assert.deepEqual(joinSteps(raw, FAMILY, []).map((one) => one.id), ['p1', 'q1']);
});

// ---------- Owner's check: the district list always reaches the tagging step ----------

test('the district list reaches the tagging step: a district item for all students gets every child', () => {
  const out = joinSteps([item('r1', 'Town Hall Talk', 'Area R')], FAMILY, AREA);
  assert.deepEqual(out[0].childNames, ['Pip', 'Quin']);
  assert.equal(out[0].notApplicable, false);
});

test('the district list reaches the tagging step: the same item is not applicable when its source is not in the list', () => {
  const out = joinSteps([item('r1', 'Town Hall Talk', 'Area R')], FAMILY, ['Some Other Area']);
  assert.deepEqual(out[0].childNames, []);
  assert.equal(out[0].notApplicable, true);
});

// ---------- Owner's check: a district item is never part of a conflict ----------

test('a district item that overlaps a school item for another child is not flagged, and neither is the school item', () => {
  const raw = [
    item('p1', 'Kite Evening', 'School P', { startTime: '18:00', endTime: '19:30' }),
    item('r1', 'Middle Grades Talk', 'Area R', { startTime: '18:30', forWhom: ['6'] }),
  ];
  const out = joinSteps(raw, FAMILY, AREA);
  assert.deepEqual(byId(out, 'r1').childNames, ['Quin']);
  assert.deepEqual(out.map((one) => one.conflictsWith), [[], []]);
});

test('the same two items do clash when the second comes from the other school, so the district rule is what stops the flag', () => {
  const raw = [
    item('p1', 'Kite Evening', 'School P', { startTime: '18:00', endTime: '19:30' }),
    item('q1', 'Middle Grades Talk', 'School Q', { startTime: '18:30', forWhom: ['6'] }),
  ];
  const out = joinSteps(raw, FAMILY, AREA);
  assert.deepEqual(byId(out, 'p1').conflictsWith, ['q1']);
  assert.deepEqual(byId(out, 'q1').conflictsWith, ['p1']);
});

test('two district items at the same time for different children are not flagged', () => {
  const raw = [
    item('r1', 'Lower Grades Talk', 'Area R', { startTime: '18:00', forWhom: ['2'] }),
    item('r2', 'Middle Grades Talk', 'Area R', { startTime: '18:00', forWhom: ['6'] }),
  ];
  assert.deepEqual(joinSteps(raw, FAMILY, AREA).map((one) => one.conflictsWith), [[], []]);
});

test('a district name written with other capital letters and spaces is still a district: not flagged', () => {
  const raw = [
    item('p1', 'Kite Evening', 'School P', { startTime: '18:00' }),
    item('r1', 'Middle Grades Talk', '  area r ', { startTime: '18:00', forWhom: ['6'] }),
  ];
  assert.deepEqual(joinSteps(raw, FAMILY, AREA).map((one) => one.conflictsWith), [[], []]);
});

test('with two district names in the list, an item from either one is never flagged', () => {
  const raw = [
    item('p1', 'Kite Evening', 'School P', { startTime: '18:00' }),
    item('r1', 'Middle Grades Talk', 'Area R', { startTime: '18:00', forWhom: ['6'] }),
    item('s1', 'Middle Grades Fair', 'Area S', { startTime: '18:00', forWhom: ['6'] }),
  ];
  assert.deepEqual(joinSteps(raw, FAMILY, ['Area R', 'Area S']).map((one) => one.conflictsWith), [[], [], []]);
});

test('a school item that a district item merged into can still clash with the other school', () => {
  const raw = [
    item('p1', 'Garden Day', 'School P', { startTime: '18:00' }),
    item('r1', 'Garden Day for lower grades', 'Area R', { forWhom: ['2'] }),
    item('q1', 'Drum Show', 'School Q', { startTime: '18:30' }),
  ];
  const out = joinSteps(raw, FAMILY, AREA);
  assert.deepEqual(out.map((one) => one.id), ['p1', 'q1']);
  assert.deepEqual(byId(out, 'p1').conflictsWith, ['q1']);
});

test('findConflicts called with the district list never flags a district item, and without the list works as it did in Task 7', () => {
  const tagged = tagItems(
    [
      item('p1', 'Kite Evening', 'School P', { startTime: '18:00' }),
      item('r1', 'Middle Grades Talk', 'Area R', { startTime: '18:00', forWhom: ['6'] }),
    ],
    FAMILY,
    AREA,
  );
  assert.deepEqual(findConflicts(tagged, FAMILY, AREA).map((one) => one.conflictsWith), [[], []]);
  assert.deepEqual(findConflicts(tagged, FAMILY).map((one) => one.conflictsWith), [['r1'], ['p1']]);
});

// ---------- The district list must be given ----------

test('joinSteps stops with a plain message when the district list is left out', () => {
  assert.throws(() => joinSteps(madeUpList(), FAMILY), /district/i);
});

test('joinSteps stops with a plain message when the district list is null or a single name instead of a list', () => {
  assert.throws(() => joinSteps(madeUpList(), FAMILY, null), /district/i);
  assert.throws(() => joinSteps(madeUpList(), FAMILY, 'Area R'), /district/i);
});

// ---------- Small cases ----------

test('joinSteps on an empty list of items gives an empty list', () => {
  assert.deepEqual(joinSteps([], FAMILY, AREA), []);
});

test('joinSteps with a family of one child flags nothing', () => {
  const out = joinSteps(madeUpList(), [PIP], AREA);
  assert.deepEqual(out.filter((one) => one.conflictsWith.length > 0), []);
});

test('joinSteps does not change the three lists it is given', () => {
  const raw = madeUpList();
  const family = JSON.parse(JSON.stringify(FAMILY));
  const area = ['Area R'];
  const before = JSON.stringify([raw, family, area]);
  joinSteps(raw, family, area);
  assert.equal(JSON.stringify([raw, family, area]), before);
});

test('joining already-joined items again gives the same list', () => {
  const once = joinSteps(madeUpList(), FAMILY, AREA);
  assert.deepEqual(joinSteps(once, FAMILY, AREA), once);
});

// ---------- The code: the district list is always handed on, and nothing is typed in ----------

test('the code of lib/joinSteps.ts hands districtSources to all three steps, in the order duplicates, tags, conflicts', () => {
  const code = codeLinesOf('lib/joinSteps.ts').join('\n');
  const dup = code.indexOf('removeDuplicates(items, districtSources)');
  const tag = code.indexOf('tagItems(merged, children, districtSources)');
  const con = code.indexOf('findConflicts(tagged, children, districtSources)');
  assert.ok(dup !== -1, 'removeDuplicates is called with districtSources');
  assert.ok(tag !== -1, 'tagItems is called with districtSources');
  assert.ok(con !== -1, 'findConflicts is called with districtSources');
  assert.ok(dup < tag && tag < con);
  // Each step is called once only, so there is no second call without the list.
  for (const name of ['removeDuplicates(', 'tagItems(', 'findConflicts(']) {
    assert.equal(code.split(name).length - 1, 1, name);
  }
});

test('the code of the four plain-code files (comments left out) holds nothing about the sample district, schools, children, colors or dates', () => {
  const answers = /cedar|valley|maple|ridgeview|\blily\b|\bava\b|0F766E|7C3AED|2027|12:15|18:00|18:30|january|february/i;
  for (const name of ['lib/joinSteps.ts', 'lib/duplicates.ts', 'lib/childTags.ts', 'lib/conflicts.ts']) {
    assert.deepEqual(codeLinesOf(name).filter((line) => answers.test(line)), [], name);
  }
});

test('no file in lib/ or app/ holds the words "Cedar Valley", not even in a comment', () => {
  for (const name of [
    'lib/joinSteps.ts', 'lib/duplicates.ts', 'lib/childTags.ts', 'lib/conflicts.ts',
    'lib/child.ts', 'lib/item.ts', 'lib/extract.ts', 'app/page.tsx', 'app/layout.tsx',
  ]) {
    assert.equal(/cedar|valley/i.test(read(name)), false, name);
  }
});

test('lib/joinSteps.ts loads only the three plain-code steps and two types, and holds no word that reaches the network or the settings', () => {
  const lines = codeLinesOf('lib/joinSteps.ts');
  const imports = lines.filter((line) => /\bimport\b|\brequire\s*\(/.test(line));
  const allowed = /^\s*import (type )?\{[^}]*\} from "\.\/(item|child|conflicts\.ts|duplicates\.ts|childTags\.ts)";\s*$/;
  assert.deepEqual(imports.filter((line) => !allowed.test(line)), []);
  const words = /\bfetch\b|XMLHttpRequest|WebSocket|\bhttps?\b|\bnavigator\b|sendBeacon|process\.env|\beval\b|new Function/;
  assert.deepEqual(lines.filter((line) => words.test(line)), []);
});

test('no real network request was made by the joinSteps tests', () => {
  assert.equal(realFetchCalls, 0);
});
