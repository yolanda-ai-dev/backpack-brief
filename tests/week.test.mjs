// Free tests for Task 11: the plain code of the weekly view (lib/week.ts).
//
// The task's Done means these tests help with:
// 2. After a click, the page shows the week of Monday, January 11 to
//    Sunday, January 17, 2027.
// 3. Each item is under its day.
// 5. The January 13 early release appears once.
//
// What is on screen is checked in a real browser by
// tests/browser_check.py. These tests check the plain code behind it.
//
// Most tests use made-up items from made-up schools in other years, so
// an answer typed into the code would show.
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

const { addDays, mondayOf, daysOfWeek, dayLabel, weekLabel, itemsOnDay, openingWeek } =
  await import('../lib/week.ts');

// ---------- Helpers ----------

// A made-up item. Only the fields a test names differ from this.
function item(fields) {
  return {
    id: 'made-up',
    title: 'Made-up kite day',
    date: null,
    endDate: null,
    startTime: null,
    endTime: null,
    kind: 'event',
    actionNeeded: false,
    source: 'Stone Bridge School',
    forWhom: 'all',
    onlyIf: false,
    onlyIfCondition: null,
    originalSentence: 'Kite day is a made-up event.',
    ...fields,
  };
}

const sampleItems = () => JSON.parse(read('samples/sample-results.json')).items;

// The code of a file with its comments taken out.
function codeOnly(name) {
  return read(name)
    .replace(/\/\*[\s\S]*?\*\//g, '')
    .replace(/^\s*\/\/.*$/gm, '');
}

// ---------- The Monday of a day ----------

test('the Monday of a Thursday is three days earlier', () => {
  assert.equal(mondayOf('2031-05-08'), '2031-05-05');
});

test('the Monday of a Monday is the same day', () => {
  assert.equal(mondayOf('2031-05-05'), '2031-05-05');
});

test('a Sunday belongs to the week that started six days earlier', () => {
  assert.equal(mondayOf('2031-05-11'), '2031-05-05');
});

test('the Monday of a day early in a month can be in the month before', () => {
  assert.equal(mondayOf('2031-05-04'), '2031-04-28');
});

test('the Monday of a day early in January can be in the year before', () => {
  assert.equal(mondayOf('2032-01-02'), '2031-12-29');
});

test('February 29 in a leap year is read as a real day', () => {
  assert.equal(mondayOf('2032-02-29'), '2032-02-23');
});

test('a day that does not exist has no Monday', () => {
  assert.equal(mondayOf('2031-02-31'), null);
  assert.equal(mondayOf('2031-13-01'), null);
});

test('text that is not a day, and no day at all, have no Monday', () => {
  assert.equal(mondayOf('next Friday'), null);
  assert.equal(mondayOf(''), null);
  assert.equal(mondayOf(null), null);
});

// ---------- The seven days ----------

test('a week is seven days in a row, Monday first, Sunday last', () => {
  assert.deepEqual(daysOfWeek('2031-05-05'), [
    '2031-05-05',
    '2031-05-06',
    '2031-05-07',
    '2031-05-08',
    '2031-05-09',
    '2031-05-10',
    '2031-05-11',
  ]);
});

test('a week can run over the end of a month', () => {
  assert.deepEqual(daysOfWeek('2031-04-28').slice(2, 5), ['2031-04-30', '2031-05-01', '2031-05-02']);
});

test('a week in March and in November still has seven different days (clock changes)', () => {
  for (const monday of ['2031-03-03', '2031-03-10', '2031-10-27', '2031-11-03']) {
    const days = daysOfWeek(monday);
    assert.equal(new Set(days).size, 7, monday);
    assert.equal(days[6], addDays(monday, 6), monday);
    assert.equal(mondayOf(days[6]), monday, monday);
  }
});

test('adding days can go back as well as forward', () => {
  assert.equal(addDays('2031-05-05', -7), '2031-04-28');
  assert.equal(addDays('2031-12-29', 7), '2032-01-05');
});

// ---------- The words ----------

test('a day is written as weekday, month, day of the month', () => {
  assert.equal(dayLabel('2031-05-08'), 'Thursday, May 8');
  assert.equal(dayLabel('2031-05-11'), 'Sunday, May 11');
});

test('a week is written with its first day, its last day, and the year', () => {
  assert.equal(weekLabel('2031-05-05'), 'Monday, May 5 to Sunday, May 11, 2031');
});

test('the sample week is written the way the task says', () => {
  assert.equal(weekLabel('2027-01-11'), 'Monday, January 11 to Sunday, January 17, 2027');
  assert.equal(dayLabel('2027-01-14'), 'Thursday, January 14');
  assert.equal(dayLabel('2027-01-12'), 'Tuesday, January 12');
});

// ---------- Which items are on a day ----------

test('an item is on its own day and on no other day', () => {
  const items = [item({ id: 'a', date: '2031-05-08' })];
  assert.deepEqual(itemsOnDay(items, '2031-05-08').map((i) => i.id), ['a']);
  assert.deepEqual(itemsOnDay(items, '2031-05-07'), []);
  assert.deepEqual(itemsOnDay(items, '2031-05-09'), []);
});

test('an item with no date is on no day', () => {
  const items = [item({ id: 'a', date: null })];
  for (const day of daysOfWeek('2031-05-05')) assert.deepEqual(itemsOnDay(items, day), []);
});

test('an item over several days is on each of its days, and not the day before or after', () => {
  const items = [item({ id: 'a', date: '2031-05-06', endDate: '2031-05-08' })];
  const on = daysOfWeek('2031-05-05').filter((day) => itemsOnDay(items, day).length === 1);
  assert.deepEqual(on, ['2031-05-06', '2031-05-07', '2031-05-08']);
});

test('items on the same day keep the order they were given in', () => {
  const items = [
    item({ id: 'c', date: '2031-05-08' }),
    item({ id: 'a', date: '2031-05-08' }),
    item({ id: 'b', date: '2031-05-07' }),
  ];
  assert.deepEqual(itemsOnDay(items, '2031-05-08').map((i) => i.id), ['c', 'a']);
});

test('an item whose last day is before its first day counts on its first day only', () => {
  const items = [item({ id: 'a', date: '2031-05-08', endDate: '2031-05-06' })];
  const on = daysOfWeek('2031-05-05').filter((day) => itemsOnDay(items, day).length === 1);
  assert.deepEqual(on, ['2031-05-08']);
});

test('finding the items of a day does not change the list given', () => {
  const items = [item({ id: 'a', date: '2031-05-08' })];
  const before = JSON.stringify(items);
  itemsOnDay(items, '2031-05-08');
  assert.equal(JSON.stringify(items), before);
});

// ---------- The week the page opens on ----------

test('with no items there is no opening week', () => {
  assert.equal(openingWeek([]), null);
});

test('with only items that have no date there is no opening week', () => {
  assert.equal(openingWeek([item({ id: 'a' }), item({ id: 'b' })]), null);
});

test('with one item the page opens on that item\'s week', () => {
  assert.equal(openingWeek([item({ id: 'a', date: '2031-05-10' })]), '2031-05-05');
});

test('as built: the page opens on the week that holds the most items', () => {
  const items = [
    item({ id: 'a', date: '2031-05-01' }),
    item({ id: 'b', date: '2031-05-06' }),
    item({ id: 'c', date: '2031-05-11' }),
    item({ id: 'd', date: '2031-05-13' }),
  ];
  assert.equal(openingWeek(items), '2031-05-05');
});

test('as built: when two weeks hold the same number, the earlier week wins, in any order', () => {
  const early = item({ id: 'a', date: '2031-05-06' });
  const late = item({ id: 'b', date: '2031-05-13' });
  assert.equal(openingWeek([early, late]), '2031-05-05');
  assert.equal(openingWeek([late, early]), '2031-05-05');
});

test('as built: an item over two weeks counts once in each week', () => {
  const items = [
    item({ id: 'a', date: '2031-05-09', endDate: '2031-05-13' }),
    item({ id: 'b', date: '2031-05-14' }),
  ];
  assert.equal(openingWeek(items), '2031-05-12');
});

test('the opening week comes from the items given, not from a date typed into the code', () => {
  const inOtherYear = [item({ id: 'a', date: '2019-09-18' }), item({ id: 'b', date: '2019-09-20' })];
  assert.equal(openingWeek(inOtherYear), '2019-09-16');
});

test('the sample items open on the week of Monday, January 11, 2027 (Done means 2)', () => {
  assert.equal(openingWeek(sampleItems()), '2027-01-11');
});

test('the sample week is not a near tie: January 11 holds 12 items and the next fullest week holds 7', () => {
  const items = sampleItems();
  const countIn = (monday) =>
    items.filter((i) => daysOfWeek(monday).some((day) => itemsOnDay([i], day).length === 1)).length;
  assert.equal(countIn('2027-01-11'), 12);
  assert.equal(countIn('2027-01-18'), 7);
  assert.equal(countIn('2027-01-04'), 1);
});

test('the order of the sample items does not change the opening week', () => {
  assert.equal(openingWeek(sampleItems().reverse()), '2027-01-11');
});

// ---------- The sample week, day by day (Done means 3 and 5) ----------

const titlesOn = (day) => itemsOnDay(sampleItems(), day).map((i) => `${i.title} | ${i.source}`);

test('Family Math Night and the Winter Band Concert are on Thursday, January 14, each with its school', () => {
  const thursday = titlesOn('2027-01-14');
  assert.ok(thursday.includes('Family Math Night in the cafeteria | Maple Grove Elementary'));
  assert.ok(thursday.includes('Winter Band Concert in the gym | Ridgeview Middle School'));
});

test('the Board meeting is on Tuesday, January 12, from the district', () => {
  const tuesday = titlesOn('2027-01-12');
  assert.ok(
    tuesday.includes('School Board meeting on proposed boundary changes | Cedar Valley School District'),
  );
});

test('trap 2: one early release on Wednesday, January 13, and it keeps the 12:15 time', () => {
  const early = itemsOnDay(sampleItems(), '2027-01-13').filter((i) => /early release/i.test(i.title));
  assert.equal(early.length, 1);
  assert.equal(early[0].startTime, '12:15');
});

test('no early release is on any other day of the sample week', () => {
  for (const day of daysOfWeek('2027-01-11')) {
    if (day === '2027-01-13') continue;
    const early = itemsOnDay(sampleItems(), day).filter((i) => /early release/i.test(i.title));
    assert.equal(early.length, 0, day);
  }
});

test('the sample week has 14 item lines, and Saturday and Sunday are empty', () => {
  const perDay = daysOfWeek('2027-01-11').map((day) => itemsOnDay(sampleItems(), day).length);
  assert.deepEqual(perDay, [1, 4, 4, 3, 2, 0, 0]);
});

// ---------- The code itself ----------

test('lib/week.ts holds no date, no name from the samples, and does not look at today\'s date', () => {
  const code = codeOnly('lib/week.ts');
  assert.doesNotMatch(code, /20\d\d-\d\d-\d\d/);
  assert.doesNotMatch(code, /2027/);
  assert.doesNotMatch(code, /Date\.now|new Date\(\s*\)/);
  for (const word of ['Lily', 'Ava', 'Maple Grove', 'Ridgeview', 'Cedar Valley', 'Math Night', 'Band Concert']) {
    assert.equal(code.includes(word), false, word);
  }
});

test('the week on screen holds no date and no name from the samples', () => {
  const code = codeOnly('app/WeekView.tsx');
  assert.doesNotMatch(code, /20\d\d/);
  for (const word of ['Lily', 'Ava', 'Maple Grove', 'Ridgeview', 'Cedar Valley', 'Math Night', 'Band Concert', 'January']) {
    assert.equal(code.includes(word), false, word);
  }
});

test('the week on screen shows each item\'s title and its source name (Done means 4)', () => {
  const code = codeOnly('app/WeekView.tsx');
  assert.match(code, /\{item\.title\}/);
  assert.match(code, /\{item\.source\}/);
});

test('lib/week.ts loads no other running code (type-only imports)', () => {
  const imports = codeOnly('lib/week.ts').match(/^import .*$/gm) ?? [];
  for (const line of imports) assert.match(line, /^import type /);
});

test('no test in this file made a network request', () => {
  assert.equal(realFetchCalls, 0);
});
