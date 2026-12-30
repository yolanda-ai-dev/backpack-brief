// Free tests for Task 12: the previous and next week arrows.
//
// The task's Done means these tests help with (after loading the samples):
// 1. One click on the next arrow shows January 18 to January 24, with
//    "No school" under Monday, January 18, the Science Fair under
//    Thursday, January 21, and the field trip under Friday, January 22.
// 2. Nothing is shown under Wednesday, January 20 for the Science Fair.
// 3. From January 11, one click on the previous arrow shows January 4
//    to January 10, with Spirit Day under Friday, January 8.
// 4. Report cards show under Friday, January 22.
// 5. The page always shows which week is on screen, with its first and
//    last date.
//
// And the owner's two extra checks for Task 12:
// A. The "Load sample newsletters" button opens the week of January 11,
//    2027, because the button names that week (choice (b)).
// B. The week on screen is remembered after a reload.
//
// What is on screen is checked in a real browser by
// tests/browser_check.py. These tests check the plain code behind it.
//
// Most tests use made-up items and made-up days in other years, so an
// answer typed into the code would show.
//
// These tests call no AI, use no network, and open no settings file.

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

const week = await import('../lib/week.ts');
const { previousWeek, nextWeek, weekToShow, mondayOf, daysOfWeek, weekLabel, itemsOnDay, openingWeek } = week;
const storage = await import('../lib/storage.ts');
const { saveWeek, loadWeek, saveData, loadData, emptyData, WEEK_KEY, STORAGE_KEY } = storage;
const sampleSettings = await import('../lib/sampleSettings.ts');
const { SAMPLE_OPENING_DAY } = sampleSettings;
const { dataFromSamples } = await import('../lib/appData.ts');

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

const sampleFile = () => JSON.parse(read('samples/sample-results.json'));

// The sample items the way the button loads them.
const loadedItems = () => dataFromSamples(sampleFile()).items;

// The titles under one day of the loaded samples.
const titlesOn = (day) => itemsOnDay(loadedItems(), day).map((i) => i.title);

// The code of a file with its comments taken out.
function codeOnly(name) {
  return read(name)
    .replace(/\/\*[\s\S]*?\*\//g, '')
    .replace(/^\s*\/\/.*$/gm, '');
}

// A stand-in for the browser's storage. It also shows every name used.
function fakeStore() {
  const kept = new Map();
  return {
    getItem: (key) => (kept.has(key) ? kept.get(key) : null),
    setItem: (key, value) => {
      kept.set(key, String(value));
    },
    names: () => [...kept.keys()].sort(),
  };
}

// A storage that refuses everything, as a full or private browser can.
const refusingStore = () => ({
  getItem: () => {
    throw new Error('refused');
  },
  setItem: () => {
    throw new Error('refused');
  },
});

// ---------- One week forward, one week back (made-up days) ----------

test('the next week starts seven days later', () => {
  assert.equal(nextWeek('2031-05-05'), '2031-05-12');
});

test('the previous week starts seven days earlier', () => {
  assert.equal(previousWeek('2031-05-12'), '2031-05-05');
});

test('next and then previous gives the same week again, and the other way round', () => {
  for (const monday of ['2031-05-05', '2019-12-30', '2028-02-28', '2027-01-11']) {
    assert.equal(previousWeek(nextWeek(monday)), monday);
    assert.equal(nextWeek(previousWeek(monday)), monday);
  }
});

test('the next week can be in the next month, and the previous week in the month before', () => {
  assert.equal(nextWeek('2031-05-26'), '2031-06-02');
  assert.equal(previousWeek('2031-06-02'), '2031-05-26');
});

test('the next week can be in the next year, and the previous week in the year before', () => {
  assert.equal(nextWeek('2031-12-29'), '2032-01-05');
  assert.equal(previousWeek('2032-01-05'), '2031-12-29');
});

test('a week over February 29 in a leap year is still seven days', () => {
  assert.equal(nextWeek('2028-02-28'), '2028-03-06');
  assert.equal(nextWeek('2027-02-22'), '2027-03-01');
});

test('weeks in March and November are still seven days apart (clock changes)', () => {
  assert.equal(nextWeek('2031-03-03'), '2031-03-10');
  assert.equal(nextWeek('2031-03-10'), '2031-03-17');
  assert.equal(previousWeek('2031-11-03'), '2031-10-27');
  assert.equal(nextWeek('2031-10-27'), '2031-11-03');
});

test('60 clicks on next give 60 different Mondays, each seven days after the one before', () => {
  let monday = '2030-09-02';
  const seen = new Set([monday]);
  for (let click = 0; click < 60; click += 1) {
    const next = nextWeek(monday);
    assert.equal(mondayOf(next), next, `${next} is not a Monday`);
    assert.equal(daysOfWeek(monday)[6] < next, true);
    assert.equal(week.addDays(monday, 7), next);
    seen.add(next);
    monday = next;
  }
  assert.equal(seen.size, 61);
});

test('60 clicks on previous and 60 clicks on next end on the starting week', () => {
  const start = '2030-09-02';
  let monday = start;
  for (let click = 0; click < 60; click += 1) monday = previousWeek(monday);
  assert.notEqual(monday, start);
  for (let click = 0; click < 60; click += 1) monday = nextWeek(monday);
  assert.equal(monday, start);
});

test('every week the arrows reach is written with its first day, its last day and a year (Done means 5)', () => {
  let monday = '2031-04-28';
  for (let click = 0; click < 12; click += 1) {
    const days = daysOfWeek(monday);
    const label = weekLabel(monday);
    assert.match(label, /^Monday, [A-Z][a-z]+ \d{1,2} to Sunday, [A-Z][a-z]+ \d{1,2}, \d{4}$/, label);
    assert.equal(label.startsWith(week.dayLabel(days[0])), true, label);
    assert.equal(label.includes(`to ${week.dayLabel(days[6])},`), true, label);
    monday = nextWeek(monday);
  }
});

test('a made-up item moves out of view and back: it is under its day in its own week only', () => {
  const items = [item({ id: 'kite', date: '2031-05-08' })];
  const own = '2031-05-05';
  const under = (monday) => daysOfWeek(monday).flatMap((day) => itemsOnDay(items, day).map(() => day));
  assert.deepEqual(under(own), ['2031-05-08']);
  assert.deepEqual(under(nextWeek(own)), []);
  assert.deepEqual(under(previousWeek(own)), []);
  assert.deepEqual(under(previousWeek(nextWeek(own))), ['2031-05-08']);
});

test('a made-up item over two weeks shows in both weeks, on its own days only', () => {
  const items = [item({ id: 'camp', date: '2031-05-10', endDate: '2031-05-13' })];
  const under = (monday) => daysOfWeek(monday).filter((day) => itemsOnDay(items, day).length === 1);
  assert.deepEqual(under('2031-05-05'), ['2031-05-10', '2031-05-11']);
  assert.deepEqual(under(nextWeek('2031-05-05')), ['2031-05-12', '2031-05-13']);
  assert.deepEqual(under(nextWeek(nextWeek('2031-05-05'))), []);
});

test('an item with no date is under no day in any week the arrows reach', () => {
  const items = [item({ id: 'no-date' }), item({ id: 'dated', date: '2031-05-08' })];
  let monday = '2031-04-07';
  for (let click = 0; click < 10; click += 1) {
    for (const day of daysOfWeek(monday)) {
      assert.equal(itemsOnDay(items, day).some((i) => i.id === 'no-date'), false, day);
    }
    monday = nextWeek(monday);
  }
});

// ---------- Which week to show (made-up days) ----------

test('a remembered week is shown, not the week the items would pick', () => {
  const items = [item({ id: 'a', date: '2031-05-08' }), item({ id: 'b', date: '2031-05-09' })];
  assert.equal(openingWeek(items), '2031-05-05');
  assert.equal(weekToShow('2031-07-14', items), '2031-07-14');
});

test('a remembered week with no item in it is still shown (an empty week stays on screen)', () => {
  assert.equal(weekToShow('2019-03-04', [item({ id: 'a', date: '2031-05-08' })]), '2019-03-04');
});

test('with no week remembered, the page opens on the week the items pick, as before Task 12', () => {
  const items = [item({ id: 'a', date: '2031-05-08' })];
  assert.equal(weekToShow(null, items), '2031-05-05');
  assert.equal(weekToShow(null, items), openingWeek(items));
});

test('with no week remembered and no item with a date, there is no week to show', () => {
  assert.equal(weekToShow(null, []), null);
  assert.equal(weekToShow(null, [item({ id: 'no-date' })]), null);
});

test('a remembered day that is not a Monday is shown as the Monday of its week', () => {
  assert.equal(weekToShow('2031-05-08', []), '2031-05-05');
  assert.equal(weekToShow('2031-05-11', []), '2031-05-05');
});

test('a remembered week that is damaged is not used: the items pick the week', () => {
  const items = [item({ id: 'a', date: '2031-05-08' })];
  for (const damaged of ['', 'next week', '2031-02-31', '2031-13-01', '31-05-05', '2031-5-5', '{"week":1}']) {
    assert.equal(weekToShow(damaged, items), '2031-05-05', damaged);
    assert.equal(weekToShow(damaged, []), null, damaged);
  }
});

test('working out the week to show changes neither the items nor their order', () => {
  const items = [item({ id: 'b', date: '2031-05-20' }), item({ id: 'a', date: '2031-05-08' })];
  const before = JSON.stringify(items);
  weekToShow('2031-07-14', items);
  weekToShow(null, items);
  assert.equal(JSON.stringify(items), before);
});

test('the same remembered week and the same items always give the same week', () => {
  const items = [item({ id: 'a', date: '2031-05-08' })];
  assert.equal(weekToShow('2031-06-02', items), weekToShow('2031-06-02', items));
  assert.equal(weekToShow(null, items), weekToShow(null, items));
});

// ---------- Remembering the week (owner check B, the plain-code part) ----------

test('a saved week loads back the same', () => {
  const store = fakeStore();
  assert.equal(saveWeek('2031-05-12', store), true);
  assert.equal(loadWeek(store), '2031-05-12');
});

test('saving another week replaces the one before', () => {
  const store = fakeStore();
  saveWeek('2031-05-12', store);
  saveWeek('2031-05-19', store);
  assert.equal(loadWeek(store), '2031-05-19');
  assert.deepEqual(store.names(), [WEEK_KEY]);
});

test('when no week was ever saved, loading gives none, with no error', () => {
  assert.equal(loadWeek(fakeStore()), null);
});

test('a saved week that is not written like a day loads as none', () => {
  for (const damaged of ['', 'garbage', '2031-5-5', '2031-05-12T00:00', ' 2031-05-12', '{"week":"2031-05-12"}', 'null']) {
    const store = fakeStore();
    store.setItem(WEEK_KEY, damaged);
    assert.equal(loadWeek(store), null, damaged);
  }
});

test('with no storage at all, saving a week says no and loading gives none', () => {
  assert.equal(saveWeek('2031-05-12', null), false);
  assert.equal(loadWeek(null), null);
});

test('a storage that refuses does not crash: saving says no, loading gives none', () => {
  assert.equal(saveWeek('2031-05-12', refusingStore()), false);
  assert.equal(loadWeek(refusingStore()), null);
});

test('the week is kept under its own name, not the name of the saved data', () => {
  assert.equal(typeof WEEK_KEY, 'string');
  assert.notEqual(WEEK_KEY, STORAGE_KEY);
  assert.equal(WEEK_KEY, 'backpack-brief-week');
});

test('saving the week leaves the saved family, items and checkmarks exactly as they were', () => {
  const store = fakeStore();
  const data = {
    children: [{ name: 'Juno', grade: 'K', school: 'Birch Lane School', color: '#0F766E' }],
    districtSources: ['Area Q Schools'],
    items: [{ ...item({ id: 'a', date: '2031-05-08' }), childNames: ['Juno'], notApplicable: false, conflictsWith: [] }],
    checkedIds: ['a'],
  };
  saveData(data, store);
  const before = store.getItem(STORAGE_KEY);
  saveWeek('2031-05-12', store);
  assert.equal(store.getItem(STORAGE_KEY), before);
  assert.deepEqual(loadData(store), data);
});

test('saving the data leaves the remembered week as it was, and the data still holds exactly its four parts', () => {
  const store = fakeStore();
  saveWeek('2031-05-12', store);
  saveData(emptyData(), store);
  assert.equal(loadWeek(store), '2031-05-12');
  assert.deepEqual(Object.keys(JSON.parse(store.getItem(STORAGE_KEY))).sort(), [
    'checkedIds',
    'children',
    'districtSources',
    'items',
  ]);
  assert.deepEqual(store.names(), [STORAGE_KEY, WEEK_KEY].sort());
});

test('what is saved for the week is the day and nothing else', () => {
  const store = fakeStore();
  saveWeek('2031-05-12', store);
  assert.equal(store.getItem(WEEK_KEY), '2031-05-12');
});

test('a "reload": save a week, load it, and the page shows that week whatever the items pick', () => {
  const store = fakeStore();
  const items = [item({ id: 'a', date: '2031-05-08' })];
  // First visit: nothing remembered.
  assert.equal(weekToShow(loadWeek(store), items), '2031-05-05');
  // One click on the next arrow, the way the page does it.
  saveWeek(nextWeek('2031-05-05'), store);
  // After the reload.
  assert.equal(weekToShow(loadWeek(store), items), '2031-05-12');
});

// ---------- The sample button's opening week (owner check A) ----------

test('the sample button names a day in the week of Monday, January 11, 2027', () => {
  assert.equal(mondayOf(SAMPLE_OPENING_DAY), '2027-01-11');
  assert.equal(weekLabel(mondayOf(SAMPLE_OPENING_DAY)), 'Monday, January 11 to Sunday, January 17, 2027');
});

test('the sample settings file holds that one setting and nothing else', () => {
  assert.deepEqual(Object.keys(sampleSettings), ['SAMPLE_OPENING_DAY']);
  const code = codeOnly('lib/sampleSettings.ts').trim();
  assert.equal(code, 'export const SAMPLE_OPENING_DAY = "2027-01-11";');
});

test('the page sets the sample week when the samples are loaded, and nowhere else', () => {
  const code = codeOnly('app/BackpackApp.tsx');
  // Used twice in the page: once loaded, once inside loadSamples.
  assert.equal(code.split('SAMPLE_OPENING_DAY').length - 1, 2);
  assert.match(code, /import \{ SAMPLE_OPENING_DAY \} from "\.\.\/lib\/sampleSettings"/);
  const loadSamples = code.slice(code.indexOf('function loadSamples()'), code.indexOf('function handleLoadClick()'));
  assert.match(loadSamples, /const sampleWeek = mondayOf\(SAMPLE_OPENING_DAY\);/);
  assert.match(loadSamples, /showWeek\(sampleWeek\)/);
});

test('no other app file reads the sample button\'s setting', () => {
  for (const name of ['app/WeekView.tsx', 'app/FamilySection.tsx', 'app/page.tsx', 'app/layout.tsx',
    'lib/week.ts', 'lib/storage.ts', 'lib/appData.ts', 'lib/family.ts', 'lib/joinSteps.ts']) {
    const code = codeOnly(name);
    assert.equal(code.includes('SAMPLE_OPENING_DAY'), false, name);
    assert.equal(code.includes('sampleSettings'), false, name);
  }
});

test('the typed day is in the sample settings file only: the week code, the storage code and the page hold no date', () => {
  for (const name of ['lib/week.ts', 'lib/storage.ts', 'app/WeekView.tsx', 'app/BackpackApp.tsx', 'app/page.tsx']) {
    const code = codeOnly(name);
    assert.doesNotMatch(code, /\d{4}-\d{2}-\d{2}/, name);
    assert.doesNotMatch(code, /20\d\d/, name);
    assert.equal(code.includes('January'), name === 'lib/week.ts', name);
  }
});

test('the sample week is named by the button, not picked by the items: a made-up family with a fuller week elsewhere still opens where the page was told', () => {
  // The rule the page uses: after the samples are loaded the remembered
  // week is the button's own. Items with a fuller week do not move it.
  const fuller = [
    item({ id: 'a', date: '2031-05-08' }),
    item({ id: 'b', date: '2031-05-09' }),
    item({ id: 'c', date: '2031-05-10' }),
  ];
  assert.equal(openingWeek(fuller), '2031-05-05');
  assert.equal(weekToShow(mondayOf(SAMPLE_OPENING_DAY), fuller), '2027-01-11');
});

test('items that are not the samples never use the typed day: with nothing remembered they open on their own week', () => {
  const items = [item({ id: 'a', date: '2031-05-08' })];
  assert.equal(weekToShow(null, items), '2031-05-05');
  assert.notEqual(weekToShow(null, items), mondayOf(SAMPLE_OPENING_DAY));
});

// ---------- The samples, one week forward (Done means 1, 2 and 4) ----------

const SAMPLE_WEEK = mondayOf(SAMPLE_OPENING_DAY);

test('one click on next from the sample week shows Monday, January 18 to Sunday, January 24, 2027 (Done means 1)', () => {
  const monday = nextWeek(SAMPLE_WEEK);
  assert.equal(monday, '2027-01-18');
  assert.equal(weekLabel(monday), 'Monday, January 18 to Sunday, January 24, 2027');
  assert.deepEqual(daysOfWeek(monday), [
    '2027-01-18', '2027-01-19', '2027-01-20', '2027-01-21', '2027-01-22', '2027-01-23', '2027-01-24',
  ]);
});

test('"No school" is under Monday, January 18, from the district (Done means 1)', () => {
  const monday = itemsOnDay(loadedItems(), '2027-01-18');
  assert.equal(monday.length, 1);
  assert.match(monday[0].title, /^No school/);
  assert.equal(monday[0].source, 'Cedar Valley School District');
});

test('the Science Fair is under Thursday, January 21 (Done means 1, trap 5)', () => {
  assert.deepEqual(titlesOn('2027-01-21'), ['Science Fair']);
});

test('the field trip is under Friday, January 22 (Done means 1)', () => {
  const friday = itemsOnDay(loadedItems(), '2027-01-22');
  const trips = friday.filter((i) => /field trip/i.test(i.title));
  assert.equal(trips.length, 1);
  assert.equal(trips[0].source, 'Maple Grove Elementary');
  assert.doesNotMatch(trips[0].title, /permission/i);
});

test('nothing is under Wednesday, January 20, so nothing for the Science Fair (Done means 2, trap 5)', () => {
  assert.deepEqual(titlesOn('2027-01-20'), []);
});

test('the item titled "Science Fair" is under one day only in every week from December to March (trap 5)', () => {
  const days = [];
  let monday = '2026-11-30';
  while (monday <= '2027-03-29') {
    for (const day of daysOfWeek(monday)) {
      if (titlesOn(day).includes('Science Fair')) days.push(day);
    }
    monday = nextWeek(monday);
  }
  assert.deepEqual(days, ['2027-01-21']);
});

test('report cards are under Friday, January 22, from Ridgeview (Done means 4, trap 4)', () => {
  const friday = itemsOnDay(loadedItems(), '2027-01-22');
  const cards = friday.filter((i) => /report cards/i.test(i.title));
  assert.equal(cards.length, 1);
  assert.equal(cards[0].source, 'Ridgeview Middle School');
});

test('report cards are under no other day in the weeks around it (trap 4)', () => {
  for (const monday of ['2027-01-04', '2027-01-11', '2027-01-18', '2027-01-25']) {
    for (const day of daysOfWeek(monday)) {
      if (day === '2027-01-22') continue;
      assert.equal(titlesOn(day).some((t) => /report cards/i.test(t)), false, day);
    }
  }
});

// ---------- The samples, one week back (Done means 3) ----------

test('one click on previous from the sample week shows Monday, January 4 to Sunday, January 10, 2027 (Done means 3)', () => {
  const monday = previousWeek(SAMPLE_WEEK);
  assert.equal(monday, '2027-01-04');
  assert.equal(weekLabel(monday), 'Monday, January 4 to Sunday, January 10, 2027');
});

test('Spirit Day is under Friday, January 8, and it is the only item of that week (Done means 3, trap 4)', () => {
  const monday = previousWeek(SAMPLE_WEEK);
  const perDay = daysOfWeek(monday).map((day) => titlesOn(day));
  assert.equal(perDay[4].length, 1);
  assert.match(perDay[4][0], /^Spirit Day/);
  assert.equal(daysOfWeek(monday)[4], '2027-01-08');
  assert.equal(perDay.flat().length, 1);
});

test('every sample item with a date is reached by the arrows, under its own days and no others', () => {
  const items = loadedItems();
  const seen = new Map();
  let monday = '2026-12-28';
  while (monday <= '2027-02-22') {
    for (const day of daysOfWeek(monday)) {
      for (const found of itemsOnDay(items, day)) {
        seen.set(found.id, [...(seen.get(found.id) ?? []), day]);
      }
    }
    monday = nextWeek(monday);
  }
  for (const one of items) {
    if (one.date === null) {
      assert.equal(seen.has(one.id), false, one.title);
      continue;
    }
    const days = seen.get(one.id) ?? [];
    assert.equal(days[0], one.date, one.title);
    assert.equal(days[days.length - 1], one.endDate ?? one.date, one.title);
  }
});

// ---------- The code of the page ----------

test('the week view has two arrows, "Previous week" and "Next week", once each, as buttons', () => {
  const code = codeOnly('app/WeekView.tsx');
  assert.equal(code.split('Previous week').length - 1, 1);
  assert.equal(code.split('Next week').length - 1, 1);
  assert.equal((code.match(/<button/g) ?? []).length, 2);
  assert.match(code, /onClick=\{\(\) => onWeekChange\(previousWeek\(monday\)\)\}/);
  assert.match(code, /onClick=\{\(\) => onWeekChange\(nextWeek\(monday\)\)\}/);
});

test('each arrow moves one week: the week view uses previousWeek and nextWeek from lib/week.ts, with no arithmetic of its own', () => {
  const code = codeOnly('app/WeekView.tsx');
  assert.match(code, /import \{[^}]*\bnextWeek\b[^}]*\} from "\.\.\/lib\/week"/);
  assert.match(code, /import \{[^}]*\bpreviousWeek\b[^}]*\} from "\.\.\/lib\/week"/);
  assert.doesNotMatch(code, /addDays|\b7\b|\b14\b|Date/);
});

test('the week view always writes which week is on screen when it shows a week (Done means 5)', () => {
  const code = codeOnly('app/WeekView.tsx');
  assert.equal(code.split('{weekLabel(monday)}').length - 1, 1);
  // The week line comes before the arrows and the days.
  assert.equal(code.indexOf('{weekLabel(monday)}') < code.indexOf('Previous week'), true);
  assert.equal(code.indexOf('{weekLabel(monday)}') < code.indexOf('daysOfWeek(monday).map'), true);
});

test('the page shows the remembered week, and each arrow click is remembered on the device', () => {
  const code = codeOnly('app/BackpackApp.tsx');
  assert.match(code, /useState<string \| null>\(\(\) => loadWeek\(\)\)/);
  assert.match(code, /monday=\{weekToShow\(savedWeek, data\.items\)\}/);
  assert.match(code, /onWeekChange=\{showWeek\}/);
  const showWeek = code.slice(code.indexOf('function showWeek('), code.indexOf('function handleFamilyChange('));
  assert.match(showWeek, /setSavedWeek\(monday\);/);
  assert.match(showWeek, /saveWeek\(monday\);/);
});

test('no page file has storage code of its own for the week', () => {
  for (const name of ['app/BackpackApp.tsx', 'app/WeekView.tsx', 'app/page.tsx', 'lib/week.ts', 'lib/sampleSettings.ts']) {
    const code = codeOnly(name);
    for (const word of ['localStorage', 'sessionStorage', 'indexedDB', 'document.cookie']) {
      assert.equal(code.includes(word), false, `${name} holds "${word}"`);
    }
  }
});

test('the week on screen does not depend on today\'s date', () => {
  for (const name of ['app/BackpackApp.tsx', 'app/WeekView.tsx', 'lib/week.ts', 'lib/storage.ts', 'lib/sampleSettings.ts']) {
    assert.doesNotMatch(codeOnly(name), /Date\.now|new Date\(\s*\)/, name);
  }
});

test('the arrows and the remembered week send nothing to a server and never call the AI', () => {
  for (const name of ['app/BackpackApp.tsx', 'app/WeekView.tsx', 'lib/week.ts', 'lib/storage.ts', 'lib/sampleSettings.ts']) {
    const code = codeOnly(name);
    for (const word of ['fetch(', 'XMLHttpRequest', 'sendBeacon', 'WebSocket', 'EventSource', 'http://', 'https://',
      'use server', '/api/', 'anthropic', 'ANTHROPIC', 'process.env']) {
      assert.equal(code.includes(word), false, `${name} holds "${word}"`);
    }
  }
});

test('the week code that is saved never names a passcode or a key', () => {
  const from = read('lib/storage.ts').indexOf('The week on screen ----------');
  assert.notEqual(from, -1);
  const code = read('lib/storage.ts').slice(from).toLowerCase();
  for (const word of ['passcode', 'password', 'api_key', 'apikey']) {
    assert.equal(code.includes(word), false, word);
  }
});

// Changed by the Tester in Task 13, try 1.
// Before, this was one test, "Task 12 does not build ahead: the week view
// shows no tag, no original sentence, no conflict flag, no label and no
// checkbox yet". It forbade twelve texts in app/WeekView.tsx and
// app/BackpackApp.tsx: childNames, originalSentence, conflictsWith,
// notApplicable, onlyIf, Conflict, Not applicable, Only if, Reminders,
// type="checkbox", textarea, Clear the app.
// Task 13 is the child tag and the original sentence, so the first two
// are no longer forbidden. The other ten are still not built and are
// still forbidden, now also in the new file lib/itemDisplay.ts. What
// Task 13 added is checked in tests/item-display.test.mjs.
//
// Changed again by the Tester in Task 14, try 1.
// Before, this test was named "nothing is built ahead of Task 13: the
// week view shows no conflict flag, no label and no checkbox yet" and
// forbade ten texts in the same three files: conflictsWith,
// notApplicable, onlyIf, Conflict, Not applicable, Only if, Reminders,
// type="checkbox", textarea, Clear the app.
// Task 14 is the conflict flag, so conflictsWith and Conflict are no
// longer forbidden. The other eight are still not built (Task 15: the
// labels and Reminders; Task 16: checkboxes; Task 17: Clear the app;
// Task 19: the paste box) and are still forbidden in the same three
// files. What Task 14 added is checked in tests/conflict-flag.test.mjs.
//
// Changed again by the Tester in Task 15, try 1.
// Before, this test was named "nothing is built ahead of Task 14: the
// week view shows no label, no Reminders and no checkbox yet" and
// forbade eight texts in three files (app/WeekView.tsx,
// app/BackpackApp.tsx, lib/itemDisplay.ts): notApplicable, onlyIf,
// Not applicable, Only if, Reminders, type="checkbox", textarea,
// Clear the app.
// Task 15 is the two labels and the Reminders section, so the first
// five are no longer forbidden. The other three are still not built
// (Task 16: checkboxes; Task 17: Clear the app; Task 19: the paste box)
// and are still forbidden, in the same three files and now also in the
// new file app/RemindersSection.tsx. What Task 15 added is checked in
// tests/reminders-labels.test.mjs.
//
// Renamed by the Tester in Task 16, try 1.
// Before, this test was named "nothing is built ahead of Task 15: the
// page shows no checkbox, no paste box and no "Clear the app" yet".
// Task 16 builds the checkbox, in the new file app/TodoSection.tsx, so
// "the page shows no checkbox" is no longer true. What the test checks
// is unchanged: the same three texts are still forbidden in the same
// four files. Only its name now says what that means: the week view,
// the Reminders section and the page file hold no checkbox, and no
// paste box or "Clear the app" is built yet (Task 17: Clear the app;
// Task 19: the paste box). Where the checkbox is meant to be, and that
// the two new files of Task 16 hold nothing of a later task, is checked
// in tests/todo-list.test.mjs.
test('nothing is built ahead of Task 16: no paste box and no "Clear the app" yet; and the week, the Reminders and the page file hold no checkbox', () => {
  const code = ['app/WeekView.tsx', 'app/BackpackApp.tsx', 'lib/itemDisplay.ts', 'app/RemindersSection.tsx']
    .map(codeOnly).join('\n');
  for (const word of ['type="checkbox"', 'textarea', 'Clear the app']) {
    assert.equal(code.includes(word), false, word);
  }
});

test('no test in this file made a network request', () => {
  assert.equal(realFetchCalls, 0);
});
