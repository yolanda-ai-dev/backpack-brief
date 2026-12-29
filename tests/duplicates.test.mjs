// Free tests for Task 5 (remove duplicates).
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

const { removeDuplicates } = await import('../lib/duplicates.ts');

const loadSample = () => JSON.parse(read('samples/expected-raw-items.json'));
const copy = (value) => JSON.parse(JSON.stringify(value));

const NEWSLETTER_OF = {
  'Maple Grove Elementary': 'data/maple-grove-elementary.txt',
  'Ridgeview Middle School': 'data/ridgeview-middle-school.txt',
  'Cedar Valley School District': 'data/cedar-valley-district.txt',
};

const earlyReleases = (items) =>
  items.filter((item) => item.date === '2027-01-13' && /early release/i.test(item.title));

// One made-up item. Nothing here is in any saved file.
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

// The code of lib/duplicates.ts with its comments taken out.
const codeLines = read('lib/duplicates.ts')
  .split('\n')
  .map((line) => line.replace(/\/\/.*$/, ''))
  .filter((line) => line.trim() !== '');
const code = codeLines.join('\n');

// ---------- Done means 1 ----------

test('before the function runs, the January 13 early release is in the saved file twice', () => {
  assert.equal(earlyReleases(loadSample()).length, 2);
});

test('after the function runs, the January 13 early release appears once', () => {
  const out = removeDuplicates(loadSample());
  assert.equal(earlyReleases(out).length, 1);
});

test('the saved list goes from 27 items to 26, and only one item is gone', () => {
  const raw = loadSample();
  const out = removeDuplicates(raw);
  assert.equal(raw.length, 27);
  assert.equal(out.length, 26);
  const outIds = out.map((item) => item.id);
  const gone = raw.map((item) => item.id).filter((id) => !outIds.includes(id));
  assert.equal(gone.length, 1);
  assert.ok(['maple-04', 'district-02'].includes(gone[0]), `the item gone is ${gone[0]}`);
});

// ---------- Done means 2 ----------

test('the one early release kept still has the 12:15 dismissal time', () => {
  const [kept] = earlyReleases(removeDuplicates(loadSample()));
  assert.equal(kept.startTime, '12:15');
});

test('the one early release kept has an original sentence found word for word in the newsletter of its source', () => {
  const [kept] = earlyReleases(removeDuplicates(loadSample()));
  assert.equal(typeof kept.originalSentence, 'string');
  assert.ok(kept.originalSentence.trim().length > 0, 'the sentence is empty');
  const file = NEWSLETTER_OF[kept.source];
  assert.ok(file, `no newsletter is known for the source "${kept.source}"`);
  assert.ok(read(file).includes(kept.originalSentence), 'the sentence is not in that newsletter');
});

test('the one early release kept still has all thirteen fields of an item', () => {
  const [kept] = earlyReleases(removeDuplicates(loadSample()));
  assert.deepEqual(Object.keys(kept).sort(), Object.keys(loadSample()[0]).sort());
});

// ---------- Done means 3 ----------

test('Family Math Night is still in the list, on 2027-01-14 from 18:00 to 19:30', () => {
  const found = removeDuplicates(loadSample()).filter((item) => item.title === 'Family Math Night');
  assert.equal(found.length, 1);
  assert.deepEqual([found[0].date, found[0].startTime, found[0].endTime], ['2027-01-14', '18:00', '19:30']);
});

test('the Winter Band Concert is still in the list, on 2027-01-14 starting 18:30', () => {
  const found = removeDuplicates(loadSample()).filter((item) => item.title === 'Winter Band Concert');
  assert.equal(found.length, 1);
  assert.deepEqual([found[0].date, found[0].startTime], ['2027-01-14', '18:30']);
});

// ---------- Done means 4 ----------

test('the field trip is still in the list, dated 2027-01-22', () => {
  const found = removeDuplicates(loadSample()).filter((item) => /field trip/i.test(item.title));
  assert.equal(found.length, 1);
  assert.equal(found[0].date, '2027-01-22');
});

test('the permission slip is still in the list, dated 2027-01-15, with action needed', () => {
  const found = removeDuplicates(loadSample()).filter((item) => /permission slip/i.test(item.title));
  assert.equal(found.length, 1);
  assert.equal(found[0].date, '2027-01-15');
  assert.equal(found[0].actionNeeded, true);
});

test('every item other than the two early releases comes out exactly as it went in, in the same order', () => {
  const raw = loadSample();
  const out = removeDuplicates(raw);
  const isEarly = (item) => item.id === 'maple-04' || item.id === 'district-02';
  assert.deepEqual(out.filter((item) => !isEarly(item)), raw.filter((item) => !isEarly(item)));
});

// ---------- Done means 5 ----------

test('running the function twice on the same list gives the same result both times', () => {
  const raw = loadSample();
  const first = removeDuplicates(raw);
  const second = removeDuplicates(raw);
  assert.deepEqual(second, first);
  assert.equal(JSON.stringify(second), JSON.stringify(first));
});

test('the function does not change the list it is given', () => {
  const raw = loadSample();
  const before = copy(raw);
  removeDuplicates(raw);
  assert.deepEqual(raw, before);
});

test('running the function on its own result changes nothing', () => {
  const once = removeDuplicates(loadSample());
  assert.deepEqual(removeDuplicates(once), once);
});

test('whatever order the saved items come in, one early release is left and it has 12:15', () => {
  const raw = loadSample();
  const orders = [copy(raw).reverse()];
  for (let shift = 1; shift < raw.length; shift += 1) {
    orders.push([...raw.slice(shift), ...raw.slice(0, shift)]);
  }
  const wrong = [];
  orders.forEach((order, index) => {
    const out = removeDuplicates(order);
    const kept = earlyReleases(out);
    if (out.length !== 26 || kept.length !== 1 || kept[0].startTime !== '12:15') {
      wrong.push(`order ${index}: ${out.length} items, early releases ${JSON.stringify(kept.map((k) => [k.id, k.startTime]))}`);
    }
  });
  assert.deepEqual(wrong, []);
});

// ---------- Done means 6 ----------

test('the only import in lib/duplicates.ts is a type, so no network code can be loaded', () => {
  const imports = codeLines.filter((line) => /\bimport\b|\brequire\s*\(/.test(line));
  assert.deepEqual(imports.map((line) => line.trim()), ['import type { Item } from "./item";']);
});

test('the code of lib/duplicates.ts holds no word that reaches the network or the settings', () => {
  const words = /\bfetch\b|XMLHttpRequest|WebSocket|\bhttps?\b|\bnavigator\b|sendBeacon|process\.env|\beval\b|new Function/;
  const hits = codeLines.filter((line) => words.test(line));
  assert.deepEqual(hits, []);
});

// ---------- Something different: made-up lists ----------

test('a made-up school item and a made-up district item for the same thing on the same day become one, and the time is kept', () => {
  const list = [
    make({
      id: 'd-1',
      title: 'Garden Day for lower grades',
      source: 'Pine County Schools',
      forWhom: ['1', '2'],
      originalSentence: 'Lower grades hold Garden Day on May 6.',
    }),
    make({
      id: 's-1',
      title: 'Garden Day',
      startTime: '09:30',
      originalSentence: 'Garden Day starts at 9:30 AM on May 6.',
    }),
  ];
  const out = removeDuplicates(list);
  assert.equal(out.length, 1);
  assert.equal(out[0].startTime, '09:30');
  assert.equal(out[0].date, '2031-05-06');
  assert.ok(out[0].originalSentence.trim().length > 0);
});

test('the very same made-up item given twice comes out once', () => {
  const item = make({ id: 'x-1', title: 'Kite Festival', startTime: '10:00' });
  const out = removeDuplicates([item, copy(item)]);
  assert.equal(out.length, 1);
  assert.equal(out[0].title, 'Kite Festival');
});

test('the same made-up title on two different dates stays as two items', () => {
  const out = removeDuplicates([
    make({ id: 'a', title: 'Book Fair', date: '2031-05-06' }),
    make({ id: 'b', title: 'Book Fair', date: '2031-05-13' }),
  ]);
  assert.deepEqual(out.map((item) => item.id), ['a', 'b']);
});

test('two different made-up events on the same date, from different schools, stay as two items', () => {
  const out = removeDuplicates([
    make({ id: 'a', title: 'Spring Choir Recital', startTime: '18:00', endTime: '19:00' }),
    make({ id: 'b', title: 'Robotics Showcase', startTime: '18:30', source: 'Birch Lane Middle' }),
  ]);
  assert.deepEqual(out.map((item) => item.id), ['a', 'b']);
});

test('a made-up event and the made-up deadline that goes with it, on different dates, stay as two items', () => {
  const out = removeDuplicates([
    make({ id: 'a', title: 'Zoo trip', date: '2031-05-20', forWhom: ['4'] }),
    make({ id: 'b', title: 'Zoo trip form and $5', date: '2031-05-13', kind: 'deadline', actionNeeded: true, forWhom: ['4'] }),
  ]);
  assert.deepEqual(out.map((item) => item.id), ['a', 'b']);
});

test('two different made-up reminders with no date stay as two items', () => {
  const out = removeDuplicates([
    make({ id: 'a', title: 'Bring a water bottle', date: null, kind: 'reminder' }),
    make({ id: 'b', title: 'Label coats and hats', date: null, kind: 'reminder' }),
  ]);
  assert.deepEqual(out.map((item) => item.id), ['a', 'b']);
});

test('an empty list comes back as an empty list', () => {
  assert.deepEqual(removeDuplicates([]), []);
});

test('a made-up list gives the same result on a second run and is left unchanged', () => {
  const list = [
    make({ id: 'a', title: 'Garden Day', startTime: '09:30' }),
    make({ id: 'b', title: 'Garden Day for lower grades', forWhom: ['1', '2'] }),
    make({ id: 'c', title: 'Robotics Showcase', startTime: '18:30' }),
  ];
  const before = copy(list);
  const first = removeDuplicates(list);
  const second = removeDuplicates(list);
  assert.deepEqual(second, first);
  assert.deepEqual(list, before);
});

// ---------- The answer is worked out, not typed in ----------

test('the code of lib/duplicates.ts (comments left out) holds no answer from the sample newsletters', () => {
  const answers = /2027|12:15|\bmaple\b|\bridgeview\b|\bcedar\b|\bdistrict\b|\bearly\b|\brelease\b|\bdismiss|\blily\b|\bava\b|\bmath\b|\bconcert\b|\btrip\b|\bpermission\b/i;
  const hits = codeLines.filter((line) => answers.test(line));
  assert.deepEqual(hits, []);
});

// Changed by the Tester in Task 6, try 1 (December 28, 2026).
// Before, this was one test: "the code of lib/duplicates.ts never looks at
// an item id or a source name". It searched the code for `.id` or `.source`.
// On December 28, 2026 the owner decided (work/status.md, "Approved by the
// owner") that two items from two different schools are never merged, and
// that the Builder may change lib/duplicates.ts for this rule. That rule
// cannot be built without reading each item's source, so the old test
// contradicted the owner's written decision.
// What the old test was for is kept, in three tests: the code still never
// reads an id; it reads a source only to compare it with another item's
// source or with the list of district names it is given; and it holds no
// name typed in quotes that a source could be compared with.

test('the code of lib/duplicates.ts never looks at an item id', () => {
  assert.equal(/\.id\b/.test(code), false);
});

test('the code of lib/duplicates.ts reads a source name only to compare it with another item\'s source or with the list of district names it is given', () => {
  const allowed = /isInList\(\w+\.source, (districtSources|\[\w+\.source\])\)/g;
  assert.ok(/\.source\b/.test(code), 'the code does not read a source at all');
  const rest = code.replace(allowed, '');
  const hits = rest.split('\n').filter((line) => /\.source\b|\bsource\b/.test(line));
  assert.deepEqual(hits, []);
});

test('the code of lib/duplicates.ts holds no name typed in quotes: only the small words, an empty text, and its import path', () => {
  const quoted = code.match(/"[^"\n]*"|'[^'\n]*'|`[^`]*`/g) ?? [];
  const other = quoted.filter((text) => text !== '""' && text !== '"./item"' && !/^"[a-z]{1,3}"$/.test(text));
  assert.deepEqual(other, []);
});

// Keep this test last.
test('the real network was never used by any test in this file', () => {
  assert.equal(realFetchCalls, 0);
});
