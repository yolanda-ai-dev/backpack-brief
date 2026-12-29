// Free tests for Task 14: show the conflict flag.
//
// The task's Done means these tests help with (after loading the samples):
// 1. Family Math Night shows a "Conflict" flag that names the Winter
//    Band Concert.
// 2. The Winter Band Concert shows a "Conflict" flag that names Family
//    Math Night.
// 3. The flag can be seen in the week of January 11 without clicking
//    anything.
// 4. No other item in any week shows a conflict flag.
// 5. The flag uses a word or a symbol, not color alone.
//
// The owner's rulings these tests follow (work/status.md, "Approved by
// the owner"): Question 2, Option A (what a conflict is); only items from
// two different schools can conflict; a district item, a "Not applicable"
// item and an "only if" item are never part of one; Task 11 choice (a),
// conflicts are worked out again by the plain code whenever the family
// changes, never typed in.
//
// What is on screen is checked in a real browser by
// tests/browser_check.py. These tests check the plain code behind it:
// the page gives conflictTitles one item and the items of the same day,
// and writes one flag for each item that comes back.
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

const { conflictTitles } = await import('../lib/itemDisplay.ts');
const { itemsOnDay, addDays } = await import('../lib/week.ts');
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

const MATH_NIGHT = 'Family Math Night in the cafeteria';
const CONCERT = 'Winter Band Concert in the gym';

const sampleFile = () => JSON.parse(read('samples/sample-results.json'));

// The samples the way the button loads them: family, district list, items.
const loaded = () => dataFromSamples(sampleFile());

// The flags one day shows, worked out the way the page does it: for each
// item of the day, conflictTitles(item, the items of that day). One line
// for each flag: the day, the item's title, and the title the flag names.
function flagsOnDay(items, day) {
  const dayItems = itemsOnDay(items, day);
  const flags = [];
  for (const item of dayItems) {
    for (const other of conflictTitles(item, dayItems)) {
      flags.push({ day, item: item.title, names: other.title });
    }
  }
  return flags;
}

// The flags of every day from one day to another, both included.
function flagsBetween(items, first, last) {
  const flags = [];
  for (let day = first; day <= last; day = addDays(day, 1)) {
    flags.push(...flagsOnDay(items, day));
  }
  return flags;
}

// The two flags the samples must show, and nothing else.
const TWO_SAMPLE_FLAGS = [
  { day: '2027-01-14', item: MATH_NIGHT, names: CONCERT },
  { day: '2027-01-14', item: CONCERT, names: MATH_NIGHT },
];

// A made-up family and a made-up district. None of these names is in the
// samples.
const juno = { name: 'Juno', grade: '2', school: 'Birch Lane School', color: '#BE185D' };
const milo = { name: 'Milo', grade: '5', school: 'Stone Bridge School', color: '#1D4ED8' };
const DISTRICT = 'Area Q Schools';

// One made-up item the way the AI would return it: no tags, no conflicts.
function raw(id, title, source, date, start, end, more = {}) {
  return {
    id,
    title,
    date,
    endDate: null,
    startTime: start,
    endTime: end,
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

// Made-up items in May 2031. Tuesday, May 6 is the day that matters.
// The camp (Juno's school) runs Monday to Wednesday at 16:00 to 17:00.
const madeUpRaw = () => [
  raw('q-camp', 'Made-up camp', 'Birch Lane School', '2031-05-05', '16:00', '17:00', { endDate: '2031-05-07' }),
  // Milo's school, same Tuesday, no end time: counts as one hour.
  raw('q-play', 'Made-up play', 'Stone Bridge School', '2031-05-06', '16:30', null),
  raw('q-quiz', 'Made-up quiz evening', 'Stone Bridge School', '2031-05-06', '16:45', '17:15'),
  // In the morning: no overlap.
  raw('q-walk', 'Made-up walk', 'Stone Bridge School', '2031-05-06', '09:00', '10:00'),
  // From the district, at the same time as everything.
  raw('q-fair', 'Made-up district fair', DISTRICT, '2031-05-06', '16:00', '18:00'),
  // Only if.
  raw('q-maybe', 'Made-up make-up lesson', 'Stone Bridge School', '2031-05-06', '16:00', '17:00',
    { onlyIf: true, onlyIfCondition: 'a made-up storm closes the school' }),
  // For a grade no child is in: not applicable.
  raw('q-upper', 'Made-up upper grades evening', 'Stone Bridge School', '2031-05-06', '16:00', '17:00',
    { forWhom: ['8'] }),
  // An "arrive by" item: no start time, the time is in the title.
  raw('q-arrive', 'Made-up players arrive by 4:15 PM', 'Stone Bridge School', '2031-05-06', null, null),
  // No date at all.
  raw('q-shoes', 'Made-up shoes reminder', 'Stone Bridge School', null, null, null, { kind: 'reminder' }),
];

const madeUpItems = (family = [juno, milo]) => joinSteps(madeUpRaw(), family, [DISTRICT]);

// ---------- Done means 1 and 2: each names the other ----------

test('samples: Family Math Night on January 14 shows one flag, and it names the Winter Band Concert', () => {
  const flags = flagsOnDay(loaded().items, '2027-01-14').filter((f) => f.item === MATH_NIGHT);
  assert.deepEqual(flags, [{ day: '2027-01-14', item: MATH_NIGHT, names: CONCERT }]);
});

test('samples: the Winter Band Concert on January 14 shows one flag, and it names Family Math Night', () => {
  const flags = flagsOnDay(loaded().items, '2027-01-14').filter((f) => f.item === CONCERT);
  assert.deepEqual(flags, [{ day: '2027-01-14', item: CONCERT, names: MATH_NIGHT }]);
});

test('samples: the flag carries the other item\'s own id and its whole title, word for word', () => {
  const data = loaded();
  const day = itemsOnDay(data.items, '2027-01-14');
  const math = day.find((i) => i.title === MATH_NIGHT);
  const concert = day.find((i) => i.title === CONCERT);
  assert.deepEqual(conflictTitles(math, day), [{ id: concert.id, title: concert.title }]);
  assert.deepEqual(conflictTitles(concert, day), [{ id: math.id, title: math.title }]);
});

// ---------- Done means 4: no other item in any week ----------

test('samples: every dated item is between August 2026 and July 2027, so the next test looks at all of them', () => {
  const dated = loaded().items.filter((i) => i.date !== null);
  assert.equal(dated.length, 25);
  for (const item of dated) {
    assert.ok(item.date >= '2026-08-01' && (item.endDate ?? item.date) <= '2027-07-31', item.title);
  }
});

test('samples: on every day from August 2026 to July 2027 the only flags are the two on January 14', () => {
  assert.deepEqual(flagsBetween(loaded().items, '2026-08-01', '2027-07-31'), TWO_SAMPLE_FLAGS);
});

test('samples: an item with no date is under no day and is in no conflict', () => {
  const undated = loaded().items.filter((i) => i.date === null);
  assert.equal(undated.length, 2);
  for (const item of undated) assert.deepEqual(item.conflictsWith, [], item.title);
});

test('samples: the band "arrive by 5:45 PM" item shows no flag and is named by none (the example on the item-rules card)', () => {
  const data = loaded();
  const band = data.items.filter((i) => i.title.includes('arrive by 5:45 PM'));
  assert.equal(band.length, 1);
  assert.equal(band[0].startTime, null);
  const flags = flagsOnDay(data.items, '2027-01-14');
  assert.equal(flags.filter((f) => f.item === band[0].title || f.names === band[0].title).length, 0);
});

test('samples: no district item, no "not applicable" item and no "only if" item shows a flag or is named by one', () => {
  const data = loaded();
  const flags = flagsBetween(data.items, '2026-08-01', '2027-07-31');
  const inAFlag = new Set(flags.flatMap((f) => [f.item, f.names]));
  const never = data.items.filter(
    (i) => data.districtSources.includes(i.source) || i.notApplicable || i.onlyIf,
  );
  assert.ok(never.some((i) => data.districtSources.includes(i.source)));
  assert.ok(never.some((i) => i.notApplicable));
  assert.ok(never.some((i) => i.onlyIf));
  for (const item of never) assert.equal(inAFlag.has(item.title), false, item.title);
});

// ---------- Never typed in: worked out again by the plain code ----------

test('samples: with every stored conflict in a copy of the sample file spoiled, the flags are the same two', () => {
  const file = sampleFile();
  const firstId = file.items[0].id;
  for (const item of file.items) item.conflictsWith = item.id === firstId ? [] : [firstId];
  assert.deepEqual(flagsBetween(dataFromSamples(file).items, '2026-08-01', '2027-07-31'), TWO_SAMPLE_FLAGS);
});

test('samples: with every stored conflict in a copy of the sample file taken out, the flags are the same two', () => {
  const file = sampleFile();
  for (const item of file.items) delete item.conflictsWith;
  assert.deepEqual(flagsBetween(dataFromSamples(file).items, '2026-08-01', '2027-07-31'), TWO_SAMPLE_FLAGS);
});

test('samples: when Ava is removed both flags go and no item is lost; when she is added back both flags return', () => {
  const data = loaded();
  const [lily, ava] = data.children;
  const without = withFamily(data, [lily]);
  assert.equal(without.items.length, 27);
  assert.deepEqual(flagsBetween(without.items, '2026-08-01', '2027-07-31'), []);
  assert.equal(itemsOnDay(without.items, '2027-01-14').filter((i) => i.title === CONCERT).length, 1);
  const back = withFamily(without, [lily, ava]);
  assert.deepEqual(flagsBetween(back.items, '2026-08-01', '2027-07-31'), TWO_SAMPLE_FLAGS);
});

test('samples: when Ava moves to Lily\'s school there is no flag (only two different schools can clash)', () => {
  const data = loaded();
  const [lily, ava] = data.children;
  const moved = withFamily(data, [lily, { ...ava, school: lily.school }]);
  assert.deepEqual(flagsBetween(moved.items, '2026-08-01', '2027-07-31'), []);
});

test('samples: a family of one child shows no flag at all', () => {
  const data = loaded();
  for (const child of data.children) {
    assert.deepEqual(flagsBetween(withFamily(data, [child]).items, '2026-08-01', '2027-07-31'), [], child.name);
  }
});

// ---------- A made-up family and made-up items ----------

test('made-up: on the shared day the camp is flagged against the play and the quiz, and each of those against the camp', () => {
  assert.deepEqual(flagsOnDay(madeUpItems(), '2031-05-06'), [
    { day: '2031-05-06', item: 'Made-up camp', names: 'Made-up play' },
    { day: '2031-05-06', item: 'Made-up camp', names: 'Made-up quiz evening' },
    { day: '2031-05-06', item: 'Made-up play', names: 'Made-up camp' },
    { day: '2031-05-06', item: 'Made-up quiz evening', names: 'Made-up camp' },
  ]);
});

test('made-up: two items of the same school at the same time are not flagged against each other', () => {
  const flags = flagsOnDay(madeUpItems(), '2031-05-06');
  assert.equal(flags.some((f) => f.item === 'Made-up play' && f.names === 'Made-up quiz evening'), false);
  assert.equal(flags.some((f) => f.item === 'Made-up quiz evening' && f.names === 'Made-up play'), false);
});

test('made-up: the district item, the "only if" item, the "not applicable" item, the "arrive by" item and the morning item show no flag and are named by none', () => {
  const flags = flagsBetween(madeUpItems(), '2031-04-01', '2031-06-30');
  const inAFlag = new Set(flags.flatMap((f) => [f.item, f.names]));
  for (const title of ['Made-up district fair', 'Made-up make-up lesson', 'Made-up upper grades evening',
    'Made-up players arrive by 4:15 PM', 'Made-up walk', 'Made-up shoes reminder']) {
    assert.equal(inAFlag.has(title), false, title);
  }
  // They are all still there, on their day.
  assert.equal(itemsOnDay(madeUpItems(), '2031-05-06').length, 8);
});

test('made-up: every clash the plain code marks is shown as a flag on some day (none is lost on the way to the screen)', () => {
  const items = madeUpItems();
  const flags = flagsBetween(items, '2031-04-01', '2031-06-30');
  for (const item of items) {
    for (const id of item.conflictsWith) {
      const other = items.find((i) => i.id === id);
      assert.ok(flags.some((f) => f.item === item.title && f.names === other.title), `${item.title} against ${other.title}`);
    }
  }
  const marked = items.reduce((sum, i) => sum + i.conflictsWith.length, 0);
  assert.equal(marked, 4);
});

test('made-up, as built (the owner is asked about it): an item over several days is flagged under the day the other item is on, not under its other days', () => {
  const items = madeUpItems();
  assert.equal(itemsOnDay(items, '2031-05-05').map((i) => i.title).join(), 'Made-up camp');
  assert.deepEqual(flagsOnDay(items, '2031-05-05'), []);
  assert.deepEqual(flagsOnDay(items, '2031-05-07'), []);
  assert.equal(flagsOnDay(items, '2031-05-06').filter((f) => f.item === 'Made-up camp').length, 2);
});

test('made-up: with one child only, or with both children at one school, there is no flag', () => {
  assert.deepEqual(flagsBetween(madeUpItems([juno]), '2031-04-01', '2031-06-30'), []);
  assert.deepEqual(flagsBetween(madeUpItems([milo]), '2031-04-01', '2031-06-30'), []);
  const oneSchool = joinSteps(madeUpRaw(), [juno, { ...milo, school: juno.school }], [DISTRICT]);
  assert.deepEqual(flagsBetween(oneSchool, '2031-04-01', '2031-06-30'), []);
});

test('made-up: when the camp moves to the morning by a change of the items, the flags follow the plain code', () => {
  const moved = madeUpRaw().map((i) => (i.id === 'q-camp' ? { ...i, startTime: '09:30', endTime: '10:30' } : i));
  const items = joinSteps(moved, [juno, milo], [DISTRICT]);
  assert.deepEqual(flagsOnDay(items, '2031-05-06'), [
    { day: '2031-05-06', item: 'Made-up camp', names: 'Made-up walk' },
    { day: '2031-05-06', item: 'Made-up walk', names: 'Made-up camp' },
  ]);
});

// ---------- conflictTitles on its own ----------

test('conflictTitles: an item with no clash gives an empty list', () => {
  const day = [{ id: 'a', title: 'A' }, { id: 'b', title: 'B' }];
  assert.deepEqual(conflictTitles({ conflictsWith: [] }, day), []);
});

test('conflictTitles: a missing or unreadable list of clashes gives an empty list and does not crash', () => {
  const day = [{ id: 'a', title: 'A' }];
  for (const bad of [undefined, null, 'a', 7, { a: 1 }]) {
    assert.deepEqual(conflictTitles({ conflictsWith: bad }, day), [], String(bad));
  }
  assert.deepEqual(conflictTitles({}, day), []);
});

test('conflictTitles: an id that is not among the items of the day names nothing', () => {
  assert.deepEqual(conflictTitles({ conflictsWith: ['gone'] }, [{ id: 'a', title: 'A' }]), []);
  assert.deepEqual(conflictTitles({ conflictsWith: ['a'] }, []), []);
});

test('conflictTitles: the others come back in the order of the day, each with its id and title', () => {
  const day = [{ id: 'z', title: 'Zebra walk' }, { id: 'm', title: 'Moth talk' }, { id: 'a', title: 'Ant show' }];
  assert.deepEqual(conflictTitles({ conflictsWith: ['a', 'z'] }, day), [
    { id: 'z', title: 'Zebra walk' },
    { id: 'a', title: 'Ant show' },
  ]);
});

test('conflictTitles: two different items with the same title are both named', () => {
  const day = [{ id: 'one', title: 'Same words' }, { id: 'two', title: 'Same words' }];
  assert.deepEqual(conflictTitles({ conflictsWith: ['one', 'two'] }, day), [
    { id: 'one', title: 'Same words' },
    { id: 'two', title: 'Same words' },
  ]);
});

test('conflictTitles: it changes neither the item nor the list it is given', () => {
  const item = { conflictsWith: ['b'] };
  const day = [{ id: 'a', title: 'A' }, { id: 'b', title: 'B' }];
  const before = JSON.stringify([item, day]);
  conflictTitles(item, day);
  assert.equal(JSON.stringify([item, day]), before);
});

test('conflictTitles: the same input gives the same result every time', () => {
  const items = madeUpItems();
  const day = itemsOnDay(items, '2031-05-06');
  const first = JSON.stringify(day.map((i) => conflictTitles(i, day)));
  for (let n = 0; n < 5; n += 1) {
    assert.equal(JSON.stringify(day.map((i) => conflictTitles(i, day))), first);
  }
});

// ---------- What the code says ----------

// The text of the function conflictTitles, comments taken out.
function conflictTitlesCode() {
  const code = codeOnly('lib/itemDisplay.ts');
  const from = code.indexOf('export function conflictTitles');
  assert.notEqual(from, -1);
  const to = code.indexOf('\n}\n', from);
  assert.notEqual(to, -1);
  return code.slice(from, to);
}

test('the flag code decides nothing about what a conflict is: it reads no time, date, source, school, grade or child', () => {
  const code = conflictTitlesCode();
  for (const word of ['startTime', 'endTime', 'date', 'endDate', 'source', 'school', 'grade', 'childNames',
    'notApplicable', 'onlyIf']) {
    assert.equal(code.includes(word), false, word);
  }
  assert.ok(code.includes('conflictsWith'));
});

test('the week view works out no conflict itself: it does not call the conflict rule and compares no times', () => {
  const code = codeOnly('app/WeekView.tsx');
  for (const word of ['findConflicts', 'isConflict', 'startTime', 'endTime', 'joinSteps']) {
    assert.equal(code.includes(word), false, word);
  }
  // It only imports the type of an item from the conflict code.
  assert.match(code, /import type \{ ConflictItem \} from "\.\.\/lib\/conflicts"/);
});

test('the week view gives conflictTitles the item and the items of the same day', () => {
  const code = codeOnly('app/WeekView.tsx');
  assert.match(code, /const dayItems = itemsOnDay\(items, day\)/);
  assert.match(code, /conflictTitles\(item, dayItems\)/);
});

test('the flag is written with the word "Conflict" as text on the page, followed by the other item\'s title (Done means 5)', () => {
  const code = codeOnly('app/WeekView.tsx');
  const from = code.indexOf('data-conflict-flag');
  assert.notEqual(from, -1);
  const flag = code.slice(from, from + 500);
  assert.match(flag, />\s*Conflict\s*</);
  assert.match(flag, /\{other\.title\}/);
  // The word is not hidden from a screen reader, and is not only a tooltip.
  assert.equal(flag.includes('aria-hidden'), false);
  assert.equal(flag.includes('sr-only'), false);
  assert.equal(flag.includes('hidden'), false);
});

test('the flag needs no click: the week view holds nothing that opens or closes, and only the two arrows are clickable (Done means 3)', () => {
  const code = codeOnly('app/WeekView.tsx');
  for (const word of ['<details', '<summary', 'useState', 'onMouse', 'onFocus', 'hover:']) {
    assert.equal(code.includes(word), false, word);
  }
  assert.equal(code.split('onClick').length - 1, 2);
});

test('no sample title, name, date or time is typed into the flag code or the week view', () => {
  for (const name of ['lib/itemDisplay.ts', 'app/WeekView.tsx', 'app/BackpackApp.tsx']) {
    const code = codeOnly(name);
    for (const word of ['Math Night', 'Band Concert', 'Winter', 'cafeteria', 'gym', 'Lily', 'Ava',
      'Maple Grove', 'Ridgeview', 'Cedar Valley', '2027', '01-14', '18:00', '18:30', '19:30']) {
      assert.equal(code.includes(word), false, `${name} holds "${word}"`);
    }
  }
});

test('the flag code and the week view send nothing to a server and never call the AI', () => {
  for (const name of ['lib/itemDisplay.ts', 'app/WeekView.tsx']) {
    const code = codeOnly(name);
    for (const word of ['fetch(', 'XMLHttpRequest', 'sendBeacon', 'WebSocket', 'EventSource', 'http://', 'https://',
      'use server', '/api/', 'anthropic', 'ANTHROPIC', 'process.env']) {
      assert.equal(code.includes(word), false, `${name} holds "${word}"`);
    }
  }
});

test('the sample file was not changed by this task: it still holds 27 items and the one stored conflict', () => {
  const file = sampleFile();
  assert.equal(file.items.length, 27);
  const stored = file.items.filter((i) => Array.isArray(i.conflictsWith) && i.conflictsWith.length > 0);
  assert.deepEqual(stored.map((i) => i.title).sort(), [MATH_NIGHT, CONCERT].sort());
});

test('no test in this file made a network request', () => {
  assert.equal(realFetchCalls, 0);
});
