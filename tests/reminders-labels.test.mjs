// Free tests for Task 15: the Reminders section, "Only if", and
// "Not applicable".
//
// The task's Done means these tests help with (after loading the samples):
// 1. A section headed "Reminders" shows "Sneakers on PE days" with no
//    date beside it.
// 2. "Sneakers on PE days" appears under no day in any week.
// 3. In the week of February 8, the February 12 snow make-up day shows
//    the label "Only if" and its condition.
// 4. The February 12 item looks different from a firm item, by more than
//    color alone.
// 5. High School Information Night (January 26) shows the label "Not
//    applicable" and no child tag.
// 6. Kindergarten registration (February 1) shows the label "Not
//    applicable" and no child tag.
//
// The owner's rulings these tests follow (work/status.md, "Approved by
// the owner"): the "only if" item stays under its day, February 12, and
// is not in Reminders; the condition as saved, "a snow day is used in
// January", counts as a yes; an item for a grade no child is in, or from
// a school no child attends, is "Not applicable", visible on its date,
// with no child tag; an item with no date is in Reminders, under no day;
// Task 11 choice (a), the marks are worked out again by the plain code
// whenever the family changes, never typed in.
//
// What is on screen is checked in a real browser by
// tests/browser_check.py. These tests check the plain code behind it
// (itemsWithNoDate and itemsOnDay in lib/week.ts, and the marks the
// joining code puts on an item) and read the text of the page's code.
//
// Many tests use a made-up family and made-up items, so an answer typed
// into the code would show.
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

const { itemsWithNoDate, itemsOnDay, addDays } = await import('../lib/week.ts');
const { dataFromSamples, withFamily } = await import('../lib/appData.ts');
const { joinSteps } = await import('../lib/joinSteps.ts');

// ---------- Helpers ----------

// The code of a file with its comments taken out.
function codeOnly(name) {
  return read(name)
    .replace(/\{\/\*[\s\S]*?\*\/\}/g, '')
    .replace(/\/\*[\s\S]*?\*\//g, '')
    .replace(/^\s*\/\/.*$/gm, '');
}

const sampleFile = () => JSON.parse(read('samples/sample-results.json'));

// The samples the way the button loads them: family, district list, items.
const loaded = () => dataFromSamples(sampleFile());

// Every day from one day to another, both included.
function daysBetween(first, last) {
  const days = [];
  for (let day = first; day <= last; day = addDays(day, 1)) days.push(day);
  return days;
}

// A whole school year around the samples.
const SCHOOL_YEAR = daysBetween('2026-08-01', '2027-07-31');

const SNEAKERS = /sneakers on pe days/i;
const INFO_NIGHT = 'High School Information Night';
const KINDERGARTEN = /kindergarten registration/i;

// A made-up family and a made-up district. None of these names is in the
// samples.
const juno = { name: 'Juno', grade: '2', school: 'Birch Lane School', color: '#BE185D' };
const milo = { name: 'Milo', grade: '5', school: 'Stone Bridge School', color: '#1D4ED8' };
const DISTRICT = 'Area Q Schools';

// One made-up item the way the AI would return it: no tags, no marks.
function raw(id, title, source, date, more = {}) {
  return {
    id,
    title,
    date,
    endDate: null,
    startTime: null,
    endTime: null,
    kind: 'event',
    actionNeeded: false,
    source,
    forWhom: 'all',
    onlyIf: false,
    onlyIfCondition: null,
    originalSentence: `${title} is a made-up event, written for this test only.`,
    ...more,
  };
}

const madeUpRaw = () => [
  raw('q-shoes', 'Made-up indoor shoes', 'Birch Lane School', null, { kind: 'reminder' }),
  raw('q-walk', 'Made-up walk', 'Birch Lane School', '2031-05-06'),
  raw('q-bad', 'Made-up day that does not exist', 'Birch Lane School', '2031-02-31'),
  raw('q-words', 'Made-up date in words', 'Stone Bridge School', 'next Tuesday'),
  raw('q-other', 'Made-up evening at another school', 'Far Hill School', '2031-05-07'),
  raw('q-nine', 'Made-up 9th grade evening', 'Stone Bridge School', '2031-05-07', { forWhom: ['9'] }),
  raw('q-storm', 'Made-up make-up lesson', 'Stone Bridge School', '2031-05-08', {
    onlyIf: true,
    onlyIfCondition: 'a made-up storm closes the school',
  }),
  raw('q-fair', 'Made-up district fair', DISTRICT, '2031-05-09'),
  raw('q-nine-note', 'Made-up 9th grade note', 'Stone Bridge School', null, {
    kind: 'reminder',
    forWhom: ['9'],
  }),
];

const madeUp = () => joinSteps(madeUpRaw(), [juno, milo], [DISTRICT]);
const titles = (items) => items.map((item) => item.title);

// ---------- The samples: Reminders (Done means 1 and 2, trap 8) ----------

test('samples: the items with no date are exactly two, and one of them is the sneakers on PE days item', () => {
  const reminders = itemsWithNoDate(loaded().items);
  assert.equal(reminders.length, 2, titles(reminders).join(' | '));
  assert.equal(reminders.filter((item) => SNEAKERS.test(item.title)).length, 1);
});

test('samples, trap 8: the sneakers item is a reminder with no date and no end date', () => {
  const [sneakers] = itemsWithNoDate(loaded().items).filter((item) => SNEAKERS.test(item.title));
  assert.equal(sneakers.date, null);
  assert.equal(sneakers.endDate, null);
  assert.equal(sneakers.kind, 'reminder');
});

test('samples: the sneakers item keeps Lily\'s tag and its original sentence in Reminders', () => {
  const [sneakers] = itemsWithNoDate(loaded().items).filter((item) => SNEAKERS.test(item.title));
  assert.deepEqual(sneakers.childNames, ['Lily']);
  assert.equal(sneakers.notApplicable, false);
  assert.match(sneakers.originalSentence, SNEAKERS);
});

test('samples: no item of Reminders is under any day from August 2026 to July 2027 (Done means 2)', () => {
  const { items } = loaded();
  const ids = new Set(itemsWithNoDate(items).map((item) => item.id));
  for (const day of SCHOOL_YEAR) {
    const under = itemsOnDay(items, day).filter((item) => ids.has(item.id));
    assert.deepEqual(titles(under), [], day);
  }
});

test('samples: every item is under a day or in Reminders, never both and never neither (25 and 2 make 27)', () => {
  const { items } = loaded();
  const underADay = new Set();
  for (const day of SCHOOL_YEAR) for (const item of itemsOnDay(items, day)) underADay.add(item.id);
  const inReminders = new Set(itemsWithNoDate(items).map((item) => item.id));
  assert.equal(items.length, 27);
  assert.equal(underADay.size, 25);
  assert.equal(inReminders.size, 2);
  for (const item of items) {
    assert.notEqual(underADay.has(item.id), inReminders.has(item.id), item.title);
  }
});

// ---------- The samples: "Only if" (Done means 3 and 4, trap 7) ----------

test('samples, trap 7: exactly one item is "only if", the snow make-up day on Friday, February 12', () => {
  const onlyIf = loaded().items.filter((item) => item.onlyIf === true);
  assert.equal(onlyIf.length, 1, titles(onlyIf).join(' | '));
  assert.equal(onlyIf[0].date, '2027-02-12');
  assert.match(onlyIf[0].title, /snow make-up day/i);
  assert.equal(new Date('2027-02-12T00:00:00Z').getUTCDay(), 5);
});

test('samples: the condition is the saved one, "a snow day is used in January" (owner ruling of December 29, 2026)', () => {
  const [snow] = loaded().items.filter((item) => item.onlyIf === true);
  assert.equal(snow.onlyIfCondition, 'a snow day is used in January');
  assert.match(snow.originalSentence, /If a snow day is used this month/);
});

test('samples: the "only if" item is under February 12 and not in Reminders (owner ruling)', () => {
  const { items } = loaded();
  const [snow] = items.filter((item) => item.onlyIf === true);
  assert.equal(itemsOnDay(items, '2027-02-12').some((item) => item.id === snow.id), true);
  assert.equal(itemsWithNoDate(items).some((item) => item.id === snow.id), false);
  const days = SCHOOL_YEAR.filter((day) => itemsOnDay(items, day).some((item) => item.id === snow.id));
  assert.deepEqual(days, ['2027-02-12']);
});

test('samples: the "only if" item is for both children and is not "not applicable"', () => {
  const [snow] = loaded().items.filter((item) => item.onlyIf === true);
  assert.deepEqual(snow.childNames, ['Lily', 'Ava']);
  assert.equal(snow.notApplicable, false);
  assert.deepEqual(snow.conflictsWith, []);
});

test('samples: no firm item carries a condition', () => {
  for (const item of loaded().items.filter((one) => one.onlyIf !== true)) {
    assert.equal(item.onlyIfCondition ?? null, null, item.title);
  }
});

// ---------- The samples: "Not applicable" (Done means 5 and 6, trap 6) ----------

test('samples, trap 6: exactly two items are "not applicable": High School Information Night and kindergarten registration', () => {
  const marked = loaded().items.filter((item) => item.notApplicable === true);
  assert.equal(marked.length, 2, titles(marked).join(' | '));
  assert.equal(marked.filter((item) => item.title === INFO_NIGHT).length, 1);
  assert.equal(marked.filter((item) => KINDERGARTEN.test(item.title)).length, 1);
});

test('samples: High School Information Night is on Tuesday, January 26, with no child tag (Done means 5)', () => {
  const { items } = loaded();
  const [night] = items.filter((item) => item.title === INFO_NIGHT);
  assert.equal(night.date, '2027-01-26');
  assert.deepEqual(night.childNames, []);
  assert.equal(itemsOnDay(items, '2027-01-26').some((item) => item.id === night.id), true);
  assert.equal(new Date('2027-01-26T00:00:00Z').getUTCDay(), 2);
});

test('samples: kindergarten registration is on Monday, February 1, with no child tag (Done means 6)', () => {
  const { items } = loaded();
  const [registration] = items.filter((item) => KINDERGARTEN.test(item.title));
  assert.equal(registration.date, '2027-02-01');
  assert.deepEqual(registration.childNames, []);
  assert.equal(itemsOnDay(items, '2027-02-01').some((item) => item.id === registration.id), true);
  assert.equal(new Date('2027-02-01T00:00:00Z').getUTCDay(), 1);
});

test('samples: a "not applicable" item stays visible on its date: neither is in Reminders', () => {
  const { items } = loaded();
  const reminders = itemsWithNoDate(items);
  for (const item of items.filter((one) => one.notApplicable === true)) {
    assert.equal(reminders.some((one) => one.id === item.id), false, item.title);
  }
});

test('samples: every item that is not "not applicable" has at least one child tag, and every one that is has none', () => {
  for (const item of loaded().items) {
    assert.equal(item.childNames.length === 0, item.notApplicable === true, item.title);
  }
});

test('samples: the marks are worked out, not read from the file: with every stored mark spoiled the result is the same', () => {
  const spoiled = sampleFile();
  for (const item of spoiled.items) {
    item.notApplicable = !item.notApplicable;
    item.childNames = ['Nobody'];
  }
  const marks = (data) => data.items.map((item) => [item.id, item.notApplicable, item.childNames]);
  assert.deepEqual(marks(dataFromSamples(spoiled)), marks(loaded()));
});

// ---------- The samples: the family changes (owner ruling, choice (a)) ----------

test('samples: with Lily removed, the sneakers item stays in Reminders, turns "not applicable" and loses its tag', () => {
  const data = loaded();
  const after = withFamily(data, data.children.filter((child) => child.name !== 'Lily'));
  const reminders = itemsWithNoDate(after.items);
  assert.equal(after.items.length, 27);
  assert.equal(reminders.length, 2);
  const [sneakers] = reminders.filter((item) => SNEAKERS.test(item.title));
  assert.equal(sneakers.notApplicable, true);
  assert.deepEqual(sneakers.childNames, []);
});

test('samples: with Ava in 8th grade, High School Information Night is no longer "not applicable" and gets her tag', () => {
  const data = loaded();
  const family = data.children.map((child) => (child.name === 'Ava' ? { ...child, grade: '8' } : child));
  const [night] = withFamily(data, family).items.filter((item) => item.title === INFO_NIGHT);
  assert.equal(night.notApplicable, false);
  assert.deepEqual(night.childNames, ['Ava']);
});

test('samples: with a kindergarten child added, kindergarten registration is no longer "not applicable"', () => {
  const data = loaded();
  const pip = { name: 'Pip', grade: 'K', school: 'Maple Grove Elementary', color: '#1D4ED8' };
  const [registration] = withFamily(data, [...data.children, pip]).items
    .filter((item) => KINDERGARTEN.test(item.title));
  assert.equal(registration.notApplicable, false);
  assert.deepEqual(registration.childNames, ['Pip']);
});

test('samples: a family change never moves an item between a day and Reminders', () => {
  const data = loaded();
  const before = titles(itemsWithNoDate(data.items));
  for (const family of [[], [data.children[0]], [data.children[1]]]) {
    assert.deepEqual(titles(itemsWithNoDate(withFamily(data, family).items)), before);
  }
});

// ---------- Made-up items ----------

test('made-up: an item with no date is in Reminders, and an item with a date is not', () => {
  const reminders = titles(itemsWithNoDate(madeUp()));
  assert.equal(reminders.includes('Made-up indoor shoes'), true);
  assert.equal(reminders.includes('Made-up walk'), false);
});

test('made-up: the items of Reminders come back in the order given', () => {
  assert.deepEqual(titles(itemsWithNoDate(madeUp())), [
    'Made-up indoor shoes',
    'Made-up day that does not exist',
    'Made-up date in words',
    'Made-up 9th grade note',
  ]);
});

test('made-up, as built (the owner is asked about it): an item whose date cannot be read is shown in Reminders, so it is not lost', () => {
  const reminders = titles(itemsWithNoDate(madeUp()));
  assert.equal(reminders.includes('Made-up day that does not exist'), true);
  assert.equal(reminders.includes('Made-up date in words'), true);
});

test('made-up: every item is under a day or in Reminders, never both and never neither', () => {
  const items = madeUp();
  const inReminders = new Set(itemsWithNoDate(items).map((item) => item.id));
  const underADay = new Set();
  for (const day of daysBetween('2031-01-01', '2031-12-31')) {
    for (const item of itemsOnDay(items, day)) underADay.add(item.id);
  }
  for (const item of items) {
    assert.notEqual(underADay.has(item.id), inReminders.has(item.id), item.title);
  }
});

test('made-up: an "only if" item with a date stays under its day, with its condition, and is not in Reminders', () => {
  const items = madeUp();
  const [storm] = items.filter((item) => item.id === 'q-storm');
  assert.equal(storm.onlyIf, true);
  assert.equal(storm.onlyIfCondition, 'a made-up storm closes the school');
  assert.deepEqual(titles(itemsOnDay(items, '2031-05-08')), ['Made-up make-up lesson']);
  assert.equal(itemsWithNoDate(items).some((item) => item.id === 'q-storm'), false);
});

test('made-up: an item from a school no child attends is "not applicable" with no tag (owner ruling)', () => {
  const [other] = madeUp().filter((item) => item.id === 'q-other');
  assert.equal(other.notApplicable, true);
  assert.deepEqual(other.childNames, []);
});

test('made-up: an item for a grade no child is in is "not applicable" with no tag', () => {
  const [nine] = madeUp().filter((item) => item.id === 'q-nine');
  assert.equal(nine.notApplicable, true);
  assert.deepEqual(nine.childNames, []);
});

test('made-up: only the three items that fit no child are "not applicable"', () => {
  const marked = madeUp().filter((item) => item.notApplicable === true).map((item) => item.id);
  assert.deepEqual(marked, ['q-other', 'q-nine', 'q-nine-note']);
});

test('made-up: a reminder can be "not applicable" too, and it stays in Reminders', () => {
  const items = madeUp();
  const [note] = itemsWithNoDate(items).filter((item) => item.id === 'q-nine-note');
  assert.equal(note.notApplicable, true);
});

test('made-up: when a 9th grade child joins the school, the 9th grade items are no longer "not applicable"', () => {
  const zara = { name: 'Zara', grade: '9', school: 'Stone Bridge School', color: '#15803D' };
  const items = joinSteps(madeUpRaw(), [juno, milo, zara], [DISTRICT]);
  for (const id of ['q-nine', 'q-nine-note']) {
    const [item] = items.filter((one) => one.id === id);
    assert.equal(item.notApplicable, false, id);
    assert.deepEqual(item.childNames, ['Zara'], id);
  }
});

// ---------- itemsWithNoDate on its own ----------

test('itemsWithNoDate: an empty list gives an empty list', () => {
  assert.deepEqual(itemsWithNoDate([]), []);
});

test('itemsWithNoDate: a list where every item has a date gives an empty list', () => {
  const items = [raw('a', 'Made-up one', 'Birch Lane School', '2031-05-06'),
    raw('b', 'Made-up two', 'Birch Lane School', '2031-05-07')];
  assert.deepEqual(itemsWithNoDate(items), []);
});

test('itemsWithNoDate: an item with an end date but no date is on no day and is returned', () => {
  const item = raw('a', 'Made-up end only', 'Birch Lane School', null, { endDate: '2031-05-07' });
  assert.deepEqual(itemsWithNoDate([item]), [item]);
  assert.deepEqual(itemsOnDay([item], '2031-05-07'), []);
});

test('itemsWithNoDate: an item over several days is not returned', () => {
  const item = raw('a', 'Made-up camp', 'Birch Lane School', '2031-05-05', { endDate: '2031-05-07' });
  assert.deepEqual(itemsWithNoDate([item]), []);
});

test('itemsWithNoDate: it does not look at the kind, the title or "action needed": an event with no date is returned, a reminder with a date is not', () => {
  const event = raw('a', 'Made-up event with no date', 'Birch Lane School', null, { kind: 'event', actionNeeded: true });
  const reminder = raw('b', 'Made-up reminder with a date', 'Birch Lane School', '2031-05-06', { kind: 'reminder' });
  assert.deepEqual(titles(itemsWithNoDate([event, reminder])), ['Made-up event with no date']);
});

test('itemsWithNoDate: it gives back the same item objects and changes neither them nor the list', () => {
  const items = madeUp();
  const before = JSON.stringify(items);
  const reminders = itemsWithNoDate(items);
  assert.equal(JSON.stringify(items), before);
  for (const item of reminders) assert.equal(items.includes(item), true);
});

test('itemsWithNoDate: the same input gives the same result every time', () => {
  const items = madeUp();
  assert.deepEqual(itemsWithNoDate(items), itemsWithNoDate(items));
});

// ---------- The text of the page's code ----------

test('the Reminders section is headed with the word "Reminders" and is on the page', () => {
  assert.match(codeOnly('app/RemindersSection.tsx'), /<h2[^>]*>\s*Reminders\s*<\/h2>/);
  assert.match(codeOnly('app/BackpackApp.tsx'), /<RemindersSection\s+items=\{data\.items\}\s+family=\{data\.children\}\s*\/>/);
});

test('the Reminders section decides nothing about an item: it takes its items from itemsWithNoDate and reads no date, kind or grade', () => {
  const code = codeOnly('app/RemindersSection.tsx');
  assert.match(code, /itemsWithNoDate\(items\)/);
  for (const word of ['.date', '.endDate', '.kind', '.actionNeeded', '.grade', '.school', '.forWhom', '.source']) {
    assert.equal(code.includes(word), false, word);
  }
});

test('the Reminders section writes no date beside an item: it uses no day or week words (Done means 1)', () => {
  const code = codeOnly('app/RemindersSection.tsx');
  // "new Date" and "Date." are looked for, not the bare word, because the
  // name itemsWithNoDate ends in "Date".
  for (const word of ['dayLabel', 'weekLabel', 'daysOfWeek', 'itemsOnDay', 'new Date', 'Date.']) {
    assert.equal(code.includes(word), false, word);
  }
});

test('the week view takes its items from itemsOnDay only, so an item with no date is under no day (Done means 2)', () => {
  const code = codeOnly('app/WeekView.tsx');
  assert.match(code, /itemsOnDay\(items, day\)/);
  assert.equal(code.includes('itemsWithNoDate'), false);
});

test('the label "Only if" is written as text on the page, followed by the item\'s own condition (Done means 3)', () => {
  const code = codeOnly('app/WeekView.tsx');
  assert.match(code, /item\.onlyIf === true &&/);
  assert.match(code, />Only if<\/strong>/);
  assert.match(code, /\{item\.onlyIfCondition\}/);
});

test('the "Only if" label has a dashed edge, so it differs from a firm item by more than color (Done means 4)', () => {
  const code = codeOnly('app/WeekView.tsx');
  const label = code.slice(code.indexOf('data-only-if-label'), code.indexOf('>Only if</strong>'));
  assert.match(label, /border-dashed/);
  assert.equal(code.split('border-dashed').length - 1, 1);
});

test('the label "Not applicable" is written as text on the page, and the item then shows no child tag (Done means 5 and 6)', () => {
  const code = codeOnly('app/WeekView.tsx');
  assert.match(code, /const forNobody = item\.notApplicable === true;/);
  assert.match(code, /\{forNobody && \(/);
  assert.match(code, /data-not-applicable-label[^>]*>\s*Not applicable\s*<\/strong>/);
  assert.match(code, /\{!forNobody && tags\.length > 0 && \(/);
});

test('the page works out no "not applicable" mark itself: the week view and Reminders read no grade, school or "for whom"', () => {
  for (const name of ['app/WeekView.tsx', 'app/RemindersSection.tsx']) {
    const code = codeOnly(name);
    for (const word of ['.grade', '.school', '.forWhom', 'districtSources', 'tagItems']) {
      assert.equal(code.includes(word), false, `${name} holds "${word}"`);
    }
  }
});

test('the two labels are real text, not hidden from a screen reader and not a tooltip', () => {
  const code = codeOnly('app/WeekView.tsx');
  const from = code.indexOf('export function ItemCard');
  const card = code.slice(from);
  assert.notEqual(from, -1);
  for (const word of ['aria-hidden', 'title=', 'sr-only', 'hidden']) {
    assert.equal(card.includes(word), false, word);
  }
});

test('the two labels do not use red or orange, which stay free for the conflict flag (owner ruling)', () => {
  const code = codeOnly('app/WeekView.tsx');
  const onlyIf = code.slice(code.indexOf('{item.onlyIf === true'), code.indexOf('{time !== null'));
  const notApplicable = code.slice(code.indexOf('{forNobody && ('), code.indexOf('{clashes.map'));
  for (const part of [onlyIf, notApplicable, codeOnly('app/RemindersSection.tsx')]) {
    assert.notEqual(part.length, 0);
    assert.doesNotMatch(part, /red-|orange-|amber-/);
  }
});

test('no sample title, name, date or condition is typed into the page\'s code or the week code', () => {
  for (const name of ['app/RemindersSection.tsx', 'app/WeekView.tsx', 'app/BackpackApp.tsx', 'lib/week.ts', 'lib/itemDisplay.ts']) {
    const code = codeOnly(name).toLowerCase();
    for (const word of ['sneakers', 'pe days', 'physical', 'snow', 'make-up', 'kindergarten', 'high school',
      'information night', 'lily', 'ava', 'maple', 'ridgeview', 'cedar', '2027', '-02-12', '-01-26', '-02-01']) {
      assert.equal(code.includes(word), false, `${name} holds "${word}"`);
    }
  }
});

test('the Reminders section sends nothing to a server and never calls the AI', () => {
  const code = codeOnly('app/RemindersSection.tsx');
  for (const word of ['fetch(', 'XMLHttpRequest', 'sendBeacon', 'WebSocket', 'EventSource', 'http://', 'https://',
    'use server', '/api/', 'anthropic', 'ANTHROPIC', 'process.env', 'localStorage']) {
    assert.equal(code.includes(word), false, word);
  }
});

test('the Reminders section holds nothing to click or type into', () => {
  const code = codeOnly('app/RemindersSection.tsx');
  for (const word of ['<button', '<a ', '<input', '<details', '<summary', 'onClick', 'role="button"']) {
    assert.equal(code.includes(word), false, word);
  }
});

test('the sample file still holds 27 items, one "only if" item and the saved condition (it must not change in this task)', () => {
  const file = sampleFile();
  assert.equal(file.items.length, 27);
  const onlyIf = file.items.filter((item) => item.onlyIf === true);
  assert.equal(onlyIf.length, 1);
  assert.equal(onlyIf[0].onlyIfCondition, 'a snow day is used in January');
});

test('no test in this file made a network request', () => {
  assert.equal(realFetchCalls, 0);
});
