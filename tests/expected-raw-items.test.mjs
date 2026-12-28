// Free tests for Task 2 (item shape and the hand-written expected results).
// They read lib/item.ts, samples/expected-raw-items.json, and the three
// made-up newsletters in data/, and ask Git whether data/ changed.
// They use no network, call no AI, and never open any .env file.

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const read = (name) => readFileSync(path.join(root, name), 'utf8');

const MAPLE = 'Maple Grove Elementary';
const RIDGE = 'Ridgeview Middle School';
const DISTRICT = 'Cedar Valley School District';

// Which newsletter each source name points to.
const newsletterOf = {
  [MAPLE]: 'data/maple-grove-elementary.txt',
  [RIDGE]: 'data/ridgeview-middle-school.txt',
  [DISTRICT]: 'data/cedar-valley-district.txt',
};

const FIELDS = [
  'id', 'title', 'date', 'endDate', 'startTime', 'endTime', 'kind',
  'actionNeeded', 'source', 'forWhom', 'onlyIf', 'onlyIfCondition',
  'originalSentence',
];
const GRADES = ['K', '1', '2', '3', '4', '5', '6', '7', '8', '9', '10', '11', '12'];

const items = JSON.parse(read('samples/expected-raw-items.json'));
const shapeText = read('lib/item.ts');
// The shape file with its comments taken out, so only the code is left.
const shapeCode = shapeText.replace(/\/\/.*$/gm, '').replace(/\/\*[\s\S]*?\*\//g, '');

// Small helpers to find items.
const titled = (pattern) => items.filter((item) => pattern.test(item.title));
const one = (pattern) => {
  const found = titled(pattern);
  assert.equal(found.length, 1, `expected one item with a title like ${pattern}, found ${found.length}`);
  return found[0];
};
const isDate = (value) => /^\d{4}-\d{2}-\d{2}$/.test(value) && !Number.isNaN(Date.parse(value));
const isTime = (value) => /^([01]\d|2[0-3]):[0-5]\d$/.test(value);

// ---------- Line 1: the shape file ----------

test('lib/item.ts names every field an item has', () => {
  const body = shapeCode.match(/export type Item = \{([\s\S]*?)\};/);
  assert.ok(body, 'no "export type Item = { ... }" found');
  const named = [...body[1].matchAll(/^\s*(\w+)\??:/gm)].map((m) => m[1]);
  assert.deepEqual([...named].sort(), [...FIELDS].sort());
});

test('lib/item.ts allows the three kinds: event, deadline, reminder', () => {
  const kinds = shapeCode.match(/export type ItemKind =([^;]*);/);
  assert.ok(kinds, 'no ItemKind found');
  const listed = [...kinds[1].matchAll(/"([^"]+)"/g)].map((m) => m[1]).sort();
  assert.deepEqual(listed, ['deadline', 'event', 'reminder']);
});

test('lib/item.ts lets date, end date, start time, end time be none', () => {
  for (const field of ['date', 'endDate', 'startTime', 'endTime', 'onlyIfCondition']) {
    assert.match(shapeCode, new RegExp(`${field}: string \\| null;`), `${field} cannot be null`);
  }
});

test('lib/item.ts loads in a test and holds no values, only the shape', async () => {
  // Node loads this file the old "CommonJS" way, because package.json does
  // not say otherwise. Then everything the file gives out sits under
  // "default". A file that only describes a shape gives out nothing.
  const loaded = await import('../lib/item.ts');
  const given = loaded.default ?? {};
  const names = [...Object.keys(loaded).filter((n) => n !== 'default' && n !== 'module.exports'), ...Object.keys(given)];
  assert.deepEqual(names, []);
});

test('the code in lib/item.ts (comments left out) holds no date, time, or school name', () => {
  assert.doesNotMatch(shapeCode, /\d{4}-\d{2}-\d{2}/, 'a date is typed into the code');
  assert.doesNotMatch(shapeCode, /\d{1,2}:\d{2}/, 'a time is typed into the code');
  assert.doesNotMatch(shapeCode, /Maple|Ridgeview|Cedar|January|February|Science|Math|Band|Sneakers/i);
});

// ---------- The data file follows the shape ----------

test('the expected results file is a list with at least one item', () => {
  assert.ok(Array.isArray(items));
  assert.ok(items.length > 0);
});

test('every item has exactly the fields of the shape, no more and no fewer', () => {
  for (const item of items) {
    assert.deepEqual(Object.keys(item).sort(), [...FIELDS].sort(), `item ${item.id}`);
  }
});

test('every item has values of the right kind for each field', () => {
  for (const item of items) {
    const where = `item ${item.id}`;
    assert.ok(typeof item.id === 'string' && item.id.length > 0, where);
    assert.ok(typeof item.title === 'string' && item.title.length > 0, where);
    assert.ok(item.date === null || isDate(item.date), `${where} date`);
    assert.ok(item.endDate === null || isDate(item.endDate), `${where} endDate`);
    assert.ok(item.startTime === null || isTime(item.startTime), `${where} startTime`);
    assert.ok(item.endTime === null || isTime(item.endTime), `${where} endTime`);
    assert.ok(['event', 'deadline', 'reminder'].includes(item.kind), `${where} kind`);
    assert.equal(typeof item.actionNeeded, 'boolean', where);
    assert.equal(typeof item.onlyIf, 'boolean', where);
    assert.ok(
      item.forWhom === 'all' ||
        (Array.isArray(item.forWhom) && item.forWhom.length > 0 && item.forWhom.every((g) => GRADES.includes(g))),
      `${where} forWhom`,
    );
    assert.ok(typeof item.originalSentence === 'string' && item.originalSentence.length > 0, where);
  }
});

test('every item id is different', () => {
  const ids = items.map((item) => item.id);
  assert.equal(new Set(ids).size, ids.length);
});

test('an end date never comes without a date, and never before it', () => {
  for (const item of items) {
    if (item.endDate !== null) {
      assert.ok(item.date !== null && item.endDate >= item.date, `item ${item.id}`);
    }
    if (item.endTime !== null) {
      assert.ok(item.startTime !== null && item.endTime > item.startTime, `item ${item.id}`);
    }
  }
});

test('only-if items have a condition, and firm items have none', () => {
  for (const item of items) {
    if (item.onlyIf) {
      assert.ok(typeof item.onlyIfCondition === 'string' && item.onlyIfCondition.length > 0, `item ${item.id}`);
    } else {
      assert.equal(item.onlyIfCondition, null, `item ${item.id}`);
    }
  }
});

// ---------- Line 2: three sources ----------

test('the file holds items from all three sources and from no other', () => {
  const sources = [...new Set(items.map((item) => item.source))].sort();
  assert.deepEqual(sources, [DISTRICT, MAPLE, RIDGE].sort());
});

// ---------- Line 3: the duplicate, on purpose ----------

test('the January 13 early release is in the file twice: once from Maple Grove, once from the district', () => {
  const early = items.filter((item) => item.date === '2027-01-13' && /early release/i.test(item.title));
  assert.equal(early.length, 2);
  assert.deepEqual(early.map((item) => item.source).sort(), [DISTRICT, MAPLE].sort());
});

test('the Maple Grove early release carries the 12:15 dismissal time', () => {
  const early = items.find((item) => item.source === MAPLE && /early release/i.test(item.title));
  assert.equal(early.startTime, '12:15');
});

test('Ridgeview has a January 13 item saying it is a regular full day', () => {
  const full = items.filter((item) => item.source === RIDGE && item.date === '2027-01-13' && /full day/i.test(item.title));
  assert.equal(full.length, 1);
});

// ---------- Line 4: relative dates ----------

test('Spirit Day is dated 2027-01-08', () => {
  assert.equal(one(/spirit day/i).date, '2027-01-08');
});

test('Report cards are dated 2027-01-22', () => {
  assert.equal(one(/report cards/i).date, '2027-01-22');
});

// ---------- Line 5: the correction ----------

test('the Science Fair is dated 2027-01-21', () => {
  assert.equal(one(/^science fair$/i).date, '2027-01-21');
});

test('no item is dated 2027-01-20, as a date or as an end date', () => {
  const wrong = items.filter((item) => item.date === '2027-01-20' || item.endDate === '2027-01-20');
  assert.deepEqual(wrong.map((item) => item.id), []);
});

// ---------- Line 6: the conditional ----------

test('the February 12 snow make-up day has only-if set to yes', () => {
  const snow = one(/snow/i);
  assert.equal(snow.date, '2027-02-12');
  assert.equal(snow.onlyIf, true);
});

test('the snow make-up day is the only only-if item', () => {
  assert.deepEqual(items.filter((item) => item.onlyIf).map((item) => item.title), [one(/snow/i).title]);
});

// ---------- Line 7: no date ----------

test('"Sneakers on PE days" has no date and kind "reminder"', () => {
  const sneakers = one(/^sneakers on pe days$/i);
  assert.equal(sneakers.date, null);
  assert.equal(sneakers.endDate, null);
  assert.equal(sneakers.kind, 'reminder');
});

// ---------- Line 8: deadline apart from event ----------

test('the field trip is one item dated 2027-01-22', () => {
  assert.equal(one(/field trip/i).date, '2027-01-22');
});

test('the permission slip and $8 is a separate item dated 2027-01-15 with action needed', () => {
  const slip = one(/permission slip/i);
  assert.notEqual(slip.id, one(/field trip/i).id);
  assert.match(slip.title, /\$8/);
  assert.equal(slip.date, '2027-01-15');
  assert.equal(slip.actionNeeded, true);
});

// ---------- Line 9: the two halves of the conflict ----------

test('Family Math Night is 2027-01-14 from 18:00 to 19:30', () => {
  const math = one(/family math night/i);
  assert.deepEqual([math.date, math.startTime, math.endTime], ['2027-01-14', '18:00', '19:30']);
  assert.equal(math.source, MAPLE);
});

test('the Winter Band Concert is 2027-01-14 starting 18:30', () => {
  const concert = one(/^winter band concert$/i);
  assert.deepEqual([concert.date, concert.startTime], ['2027-01-14', '18:30']);
  assert.equal(concert.source, RIDGE);
});

// ---------- Line 10: not for these children ----------

test('High School Information Night is for grade 8 only', () => {
  assert.deepEqual(one(/high school information night/i).forWhom, ['8']);
});

test('Kindergarten registration is for kindergarten only', () => {
  assert.deepEqual(one(/kindergarten registration/i).forWhom, ['K']);
});

// ---------- Line 11: word for word ----------

test('every original sentence is found word for word in the newsletter its source names', () => {
  const notFound = [];
  for (const item of items) {
    const file = newsletterOf[item.source];
    assert.ok(file, `item ${item.id} has an unknown source`);
    if (!read(file).includes(item.originalSentence)) notFound.push(item.id);
  }
  assert.deepEqual(notFound, []);
});

test('every original sentence is a whole sentence, not a piece of one', () => {
  for (const item of items) {
    assert.match(item.originalSentence, /^[A-Z0-9].*\.$/, `item ${item.id}`);
    assert.equal(item.originalSentence, item.originalSentence.trim(), `item ${item.id}`);
  }
});

// ---------- A different check: worked out from the newsletter text, not from the Done means ----------

const WEEKDAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
const weekdayOf = (date) => WEEKDAYS[new Date(`${date}T00:00:00Z`).getUTCDay()];

test('the weekday code works on a made-up date (2027-01-04 is a Monday)', () => {
  assert.equal(weekdayOf('2027-01-04'), 'Monday');
});

test('when a sentence names a weekday, the item date falls on that weekday', () => {
  for (const item of items) {
    const named = WEEKDAYS.filter((day) => item.originalSentence.includes(day));
    if (named.length === 0 || item.date === null) continue;
    assert.ok(named.includes(weekdayOf(item.date)), `item ${item.id}: ${item.date} is a ${weekdayOf(item.date)}, sentence says ${named}`);
  }
});

test('when a sentence names a day of the month, the item date is one of the days named', () => {
  const monthNumber = { January: '01', February: '02' };
  for (const item of items) {
    const named = [...item.originalSentence.matchAll(/(January|February) (\d{1,2})/g)].map(
      (m) => `2027-${monthNumber[m[1]]}-${m[2].padStart(2, '0')}`,
    );
    if (named.length === 0) continue;
    assert.ok(named.includes(item.date), `item ${item.id}: date ${item.date}, sentence names ${named}`);
  }
});

test('when a sentence gives a clock time, the item has a start time or shows the time in its title', () => {
  for (const item of items) {
    if (!/\d{1,2}:\d{2}/.test(item.originalSentence)) continue;
    assert.ok(item.startTime !== null || /\d{1,2}:\d{2}/.test(item.title), `item ${item.id}`);
  }
});

// ---------- Line 12: data/ untouched ----------

test('Git shows no change, no new file, and no removed file in data/', () => {
  const status = execFileSync('git', ['status', '--porcelain', '--ignored', '--', 'data'], { cwd: root, encoding: 'utf8' });
  assert.equal(status, '');
});

test('the four data/ files are the same as in the last commit', () => {
  // "git diff --quiet" ends with an error when a file differs, which fails this test.
  execFileSync('git', ['diff', '--quiet', 'HEAD', '--', 'data'], { cwd: root });
  const tracked = execFileSync('git', ['ls-files', '--', 'data'], { cwd: root, encoding: 'utf8' }).trim().split('\n').sort();
  assert.deepEqual(tracked, [
    'data/README.md',
    'data/cedar-valley-district.txt',
    'data/maple-grove-elementary.txt',
    'data/ridgeview-middle-school.txt',
  ]);
});
