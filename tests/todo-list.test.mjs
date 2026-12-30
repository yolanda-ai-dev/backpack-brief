// Free tests for Task 16: the to-do list with checkboxes.
//
// The task's Done means these tests help with (after loading the samples):
// 1. The to-do list shows "Permission slip and $8" with the due date
//    January 15 and Lily's tag.
// 2. The to-do list shows the 7th grade immunization records with the due
//    date January 29 and Ava's tag.
// 3. The field trip itself (January 22) is in the weekly view, and the
//    permission slip (January 15) is a separate line.
// 4. Each to-do has a checkbox. Checking it shows the item as done.
//    Unchecking it works too.
// 5. I check "Permission slip and $8", close the browser tab, open the
//    page again, and it is still checked.
// 6. No item marked "Not applicable" is in the to-do list.
//
// The owner's rulings these tests follow (work/status.md, "Approved by
// the owner"): the to-do list shows the action items of every week,
// soonest first; an action item with no date stays in Reminders only; a
// "Not applicable" item is never in the to-do list, also after a family
// change (Task 11 choice (a)); the saved titles count as a yes ("3rd
// grade field trip permission slips and $8 due", "Updated immunization
// records due to the nurse"); loading the samples empties the
// checkmarks; samples/sample-results.json does not change.
//
// What is on screen, and the closed tab, are checked in a real browser by
// tests/browser_check.py. These tests check the plain code behind it
// (lib/todo.ts, with lib/appData.ts and lib/storage.ts) and read the text
// of the page's code.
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

const { todoItems, dueWords, isChecked, toggleChecked } = await import('../lib/todo.ts');
const { dataFromSamples, withFamily } = await import('../lib/appData.ts');
const { saveData, loadData, STORAGE_KEY } = await import('../lib/storage.ts');
const { itemsOnDay, itemsWithNoDate } = await import('../lib/week.ts');
const { tagsOfItem } = await import('../lib/itemDisplay.ts');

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

// A stand-in for the browser storage: it keeps text under a name.
function standInStore() {
  const kept = new Map();
  return {
    getItem: (name) => (kept.has(name) ? kept.get(name) : null),
    setItem: (name, text) => {
      kept.set(name, String(text));
    },
    removeItem: (name) => {
      kept.delete(name);
    },
    kept,
  };
}

const PERMISSION_SLIP = '3rd grade field trip permission slips and $8 due';
const IMMUNIZATION = 'Updated immunization records due to the nurse';
const FIELD_TRIP = '3rd grade field trip to the Science Discovery Museum';

const byTitle = (items, title) => items.filter((item) => item.title === title);

// A made-up family and a made-up district. None of these names is in the
// samples.
const juno = { name: 'Juno', grade: '2', school: 'Birch Lane School', color: '#BE185D' };
const milo = { name: 'Milo', grade: '5', school: 'Stone Bridge School', color: '#1D4ED8' };
const DISTRICT = 'Area Q Schools';

// One made-up item as the AI would return it: no tag and no mark.
function madeUp(id, date, more = {}) {
  return {
    id,
    title: `Made-up ${id}`,
    date,
    endDate: null,
    startTime: null,
    endTime: null,
    kind: 'deadline',
    actionNeeded: true,
    source: juno.school,
    forWhom: 'all',
    onlyIf: false,
    onlyIfCondition: null,
    originalSentence: `Made-up ${id} is written for this test only.`,
    ...more,
  };
}

// Made-up items, given out of date order on purpose.
const madeUpItems = () => [
  madeUp('late', '2032-01-05'),
  madeUp('no-date', null),
  madeUp('same-day-a', '2031-05-08'),
  madeUp('no-action', '2031-05-07', { actionNeeded: false }),
  madeUp('other-school', '2031-05-07', { source: 'Far Hill School' }),
  madeUp('same-day-b', '2031-05-08', { source: milo.school }),
  madeUp('grade-9', '2031-05-06', { forWhom: ['9'] }),
  madeUp('early', '2031-05-06'),
  madeUp('district', '2031-05-09', { source: DISTRICT }),
  madeUp('no-such-day', '2031-02-31'),
  madeUp('reminder-kind', '2031-05-10', { kind: 'reminder' }),
  madeUp('event-kind', '2031-05-11', { kind: 'event' }),
];

// The made-up items the way the page holds them: with tags and marks
// worked out by the plain code for the made-up family.
function madeUpData(children = [juno, milo]) {
  return withFamily(
    { children: [], districtSources: [DISTRICT], items: madeUpItems(), checkedIds: [] },
    children,
  );
}

const ids = (items) => items.map((item) => item.id);

// ---------- Done means 1 and 2: the two to-dos of the samples ----------

test('with the samples, the to-do list holds the permission slip and $8, once, due 2027-01-15, tagged Lily only (Done means 1)', () => {
  const data = loaded();
  const found = byTitle(todoItems(data.items), PERMISSION_SLIP);
  assert.equal(found.length, 1);
  assert.equal(found[0].date, '2027-01-15');
  assert.deepEqual(found[0].childNames, ['Lily']);
  assert.match(found[0].title, /permission slips? and \$8/i);
});

test('the permission slip reads "Friday, January 15, 2027" as its due day, and its tag has Lily\'s saved color (Done means 1)', () => {
  const data = loaded();
  const [slip] = byTitle(todoItems(data.items), PERMISSION_SLIP);
  assert.equal(dueWords(slip), 'Friday, January 15, 2027');
  const lily = data.children.find((child) => child.name === 'Lily');
  assert.deepEqual(tagsOfItem(slip, data.children), [{ name: 'Lily', color: lily.color }]);
});

test('with the samples, the to-do list holds the immunization records, once, due 2027-01-29, tagged Ava only (Done means 2)', () => {
  const data = loaded();
  const found = byTitle(todoItems(data.items), IMMUNIZATION);
  assert.equal(found.length, 1);
  assert.equal(found[0].date, '2027-01-29');
  assert.deepEqual(found[0].childNames, ['Ava']);
  assert.deepEqual(found[0].forWhom, ['7']);
  assert.match(found[0].title, /immunization records/i);
});

test('the immunization records read "Friday, January 29, 2027" as their due day, and the tag has Ava\'s saved color (Done means 2)', () => {
  const data = loaded();
  const [records] = byTitle(todoItems(data.items), IMMUNIZATION);
  assert.equal(dueWords(records), 'Friday, January 29, 2027');
  const ava = data.children.find((child) => child.name === 'Ava');
  assert.deepEqual(tagsOfItem(records, data.children), [{ name: 'Ava', color: ava.color }]);
});

test('Lily\'s color and Ava\'s color in the to-do tags are different', () => {
  const data = loaded();
  const [slip] = byTitle(todoItems(data.items), PERMISSION_SLIP);
  const [records] = byTitle(todoItems(data.items), IMMUNIZATION);
  assert.notEqual(tagsOfItem(slip, data.children)[0].color, tagsOfItem(records, data.children)[0].color);
});

// ---------- Done means 3 and trap 9: the field trip and its deadline ----------

test('the field trip is in the week under 2027-01-22 and is not a to-do (Done means 3, trap 9)', () => {
  const data = loaded();
  assert.equal(byTitle(itemsOnDay(data.items, '2027-01-22'), FIELD_TRIP).length, 1);
  assert.equal(byTitle(todoItems(data.items), FIELD_TRIP).length, 0);
  assert.equal(byTitle(itemsOnDay(data.items, '2027-01-15'), FIELD_TRIP).length, 0);
});

test('the permission slip is its own item, apart from the field trip, due 2027-01-15 and never on 2027-01-22 (Done means 3, trap 9)', () => {
  const data = loaded();
  const [trip] = byTitle(data.items, FIELD_TRIP);
  const [slip] = byTitle(data.items, PERMISSION_SLIP);
  assert.notEqual(trip.id, slip.id);
  assert.equal(trip.date, '2027-01-22');
  assert.equal(slip.date, '2027-01-15');
  assert.equal(byTitle(itemsOnDay(data.items, '2027-01-22'), PERMISSION_SLIP).length, 0);
  assert.equal(byTitle(itemsOnDay(data.items, '2027-01-15'), PERMISSION_SLIP).length, 1);
});

test('the field trip and the permission slip were not merged: both are still among the loaded items, once each', () => {
  const data = loaded();
  assert.equal(byTitle(data.items, FIELD_TRIP).length, 1);
  assert.equal(byTitle(data.items, PERMISSION_SLIP).length, 1);
});

// ---------- The owner's ruling: every week, soonest first ----------

test('with the samples, the to-do list is exactly the action items with a date that are not "not applicable", soonest first', () => {
  const data = loaded();
  const expected = data.items
    .map((item, place) => ({ item, place }))
    .filter(({ item }) => item.actionNeeded === true && item.date !== null && item.notApplicable !== true)
    .sort((a, b) => (a.item.date < b.item.date ? -1 : a.item.date > b.item.date ? 1 : a.place - b.place))
    .map(({ item }) => item.id);
  assert.deepEqual(ids(todoItems(data.items)), expected);
  assert.equal(expected.length > 0, true);
});

test('with the samples, the to-dos come from more than one week (owner ruling: every week)', () => {
  const dates = todoItems(loaded().items).map((item) => item.date);
  assert.equal(dates.some((date) => date <= '2027-01-17'), true);
  assert.equal(dates.some((date) => date >= '2027-01-25'), true);
});

test('with the samples, the dates in the to-do list never go backwards', () => {
  const dates = todoItems(loaded().items).map((item) => item.date);
  assert.deepEqual(dates, [...dates].sort());
});

test('made-up items given out of order come back soonest first, across two years', () => {
  assert.deepEqual(ids(todoItems(madeUpData().items)), [
    'early', 'same-day-a', 'same-day-b', 'district', 'reminder-kind', 'event-kind', 'late',
  ]);
});

test('two made-up to-dos on the same day keep the order they were given', () => {
  const data = madeUpData();
  const sameDay = ids(todoItems(data.items)).filter((id) => id.startsWith('same-day'));
  assert.deepEqual(sameDay, ['same-day-a', 'same-day-b']);
  const turned = ids(todoItems([...data.items].reverse())).filter((id) => id.startsWith('same-day'));
  assert.deepEqual(turned, ['same-day-b', 'same-day-a']);
});

test('the to-do list takes no week and no day as an input, so it cannot change with the week on screen', () => {
  assert.equal(todoItems.length, 1);
  const code = codeOnly('lib/todo.ts');
  assert.doesNotMatch(code, /new Date|Date\.now|monday|savedWeek/i);
  const page = codeOnly('app/BackpackApp.tsx');
  const call = page.slice(page.indexOf('<TodoSection'), page.indexOf('/>', page.indexOf('<TodoSection')));
  assert.notEqual(page.indexOf('<TodoSection'), -1);
  assert.doesNotMatch(call, /monday|savedWeek|weekToShow/);
  assert.match(call, /items=\{data\.items\}/);
});

test('an item is a to-do because action is needed, whatever its kind (made-up deadline, reminder and event)', () => {
  const list = ids(todoItems(madeUpData().items));
  for (const id of ['early', 'reminder-kind', 'event-kind']) assert.equal(list.includes(id), true, id);
});

test('a made-up item that needs no action is not a to-do', () => {
  assert.equal(ids(todoItems(madeUpData().items)).includes('no-action'), false);
});

test('with the samples, no to-do has action needed set to no', () => {
  assert.equal(todoItems(loaded().items).every((item) => item.actionNeeded === true), true);
});

test('with no item at all the to-do list is empty, with no error', () => {
  assert.deepEqual(todoItems([]), []);
});

test('the list given to todoItems is not changed, and a new list comes back', () => {
  const items = madeUpData().items;
  const before = JSON.stringify(items);
  const list = todoItems(items);
  assert.equal(JSON.stringify(items), before);
  assert.notEqual(list, items);
});

test('running todoItems twice on the same items gives the same list', () => {
  const items = loaded().items;
  assert.deepEqual(ids(todoItems(items)), ids(todoItems(items)));
});

// ---------- The owner's ruling: no date means Reminders only ----------

test('with the samples, the sneakers item and the sports physical need action, have no date, and are not to-dos (owner ruling)', () => {
  const data = loaded();
  const undated = data.items.filter((item) => item.actionNeeded === true && item.date === null);
  assert.deepEqual(
    undated.map((item) => item.title).sort(),
    ['Current sports physical on file before basketball tryouts', 'Wear sneakers on PE days'],
  );
  const list = ids(todoItems(data.items));
  for (const item of undated) assert.equal(list.includes(item.id), false, item.title);
});

test('with the samples, no item is both in Reminders and in the to-do list, and every to-do has a date', () => {
  const data = loaded();
  const inReminders = new Set(ids(itemsWithNoDate(data.items)));
  const list = todoItems(data.items);
  assert.equal(list.some((item) => inReminders.has(item.id)), false);
  assert.equal(list.every((item) => typeof item.date === 'string'), true);
});

test('a made-up action item with no date is in Reminders and not in the to-do list', () => {
  const data = madeUpData();
  assert.equal(ids(todoItems(data.items)).includes('no-date'), false);
  assert.equal(ids(itemsWithNoDate(data.items)).includes('no-date'), true);
});

test('a made-up action item with a date that does not exist is in Reminders and not in the to-do list (owner ruling of December 29)', () => {
  const data = madeUpData();
  assert.equal(ids(todoItems(data.items)).includes('no-such-day'), false);
  assert.equal(ids(itemsWithNoDate(data.items)).includes('no-such-day'), true);
});

// ---------- Done means 6: no "Not applicable" item ----------

test('with the samples, no to-do is marked "not applicable" (Done means 6)', () => {
  assert.equal(todoItems(loaded().items).some((item) => item.notApplicable === true), false);
});

test('with the samples, kindergarten registration needs action, is "not applicable", and is not a to-do (Done means 6)', () => {
  const data = loaded();
  const found = data.items.filter((item) => /kindergarten registration/i.test(item.title));
  assert.equal(found.length, 1);
  assert.equal(found[0].actionNeeded, true);
  assert.equal(found[0].notApplicable, true);
  assert.equal(ids(todoItems(data.items)).includes(found[0].id), false);
});

test('with the samples, every action item with a date that is left out of the to-do list is "not applicable"', () => {
  const data = loaded();
  const list = new Set(ids(todoItems(data.items)));
  const leftOut = data.items.filter((item) => item.actionNeeded === true && item.date !== null && !list.has(item.id));
  assert.equal(leftOut.length > 0, true);
  assert.equal(leftOut.every((item) => item.notApplicable === true), true);
});

test('a made-up action item from a school no child attends, and one for a grade no child is in, are not to-dos', () => {
  const data = madeUpData();
  const list = ids(todoItems(data.items));
  for (const id of ['other-school', 'grade-9']) {
    assert.equal(data.items.find((item) => item.id === id).notApplicable, true, id);
    assert.equal(list.includes(id), false, id);
  }
});

test('after a family change the list follows: with Lily removed, her to-dos leave the list and Ava\'s stay (owner ruling, choice (a))', () => {
  const data = loaded();
  const ava = data.children.filter((child) => child.name === 'Ava');
  const after = withFamily(data, ava);
  const list = todoItems(after.items);
  assert.equal(byTitle(list, PERMISSION_SLIP).length, 0);
  assert.equal(byTitle(list, IMMUNIZATION).length, 1);
  assert.equal(list.some((item) => item.notApplicable === true), false);
  assert.equal(list.every((item) => item.childNames.includes('Ava')), true);
  // No item is deleted by a family change.
  assert.equal(after.items.length, data.items.length);
});

test('after a family change the list follows: with Ava moved to 8th grade, the 7th grade immunization records leave the list', () => {
  const data = loaded();
  const moved = data.children.map((child) => (child.name === 'Ava' ? { ...child, grade: '8' } : child));
  const list = todoItems(withFamily(data, moved).items);
  assert.equal(byTitle(list, IMMUNIZATION).length, 0);
  assert.equal(byTitle(list, PERMISSION_SLIP).length, 1);
});

test('after a family change the list follows: with a kindergarten child added, kindergarten registration joins the list', () => {
  const data = loaded();
  const more = [...data.children, { name: 'Pip', grade: 'K', school: 'Maple Grove Elementary', color: '#1D4ED8' }];
  const list = todoItems(withFamily(data, more).items);
  assert.equal(list.filter((item) => /kindergarten registration/i.test(item.title)).length, 1);
});

test('with the first family back, the to-do list is the same as at the start', () => {
  const data = loaded();
  const there = withFamily(data, data.children.filter((child) => child.name === 'Ava'));
  const back = withFamily(there, data.children);
  assert.deepEqual(ids(todoItems(back.items)), ids(todoItems(data.items)));
});

test('with no child in the family, nothing is a to-do (made-up items and the samples)', () => {
  assert.deepEqual(todoItems(madeUpData([]).items), []);
  assert.deepEqual(todoItems(withFamily(loaded(), []).items), []);
});

test('with one made-up child, only that child\'s school and the district give to-dos', () => {
  const list = todoItems(madeUpData([milo]).items);
  assert.deepEqual(ids(list), ['same-day-b', 'district']);
});

// ---------- The due day in words ----------

test('dueWords writes the weekday, the month, the day and the year of a made-up day', () => {
  assert.equal(dueWords({ date: '2031-05-06' }), 'Tuesday, May 6, 2031');
  assert.equal(dueWords({ date: '2032-01-05' }), 'Monday, January 5, 2032');
  assert.equal(dueWords({ date: '2028-02-29' }), 'Tuesday, February 29, 2028');
});

test('dueWords gives nothing for an item with no date', () => {
  assert.equal(dueWords({ date: null }), null);
});

// ---------- Done means 4: checking and unchecking ----------

test('toggleChecked checks an item that was not checked', () => {
  assert.deepEqual(toggleChecked([], 'a'), ['a']);
  assert.deepEqual(toggleChecked(['a'], 'b'), ['a', 'b']);
});

test('toggleChecked unchecks an item that was checked, and leaves the others', () => {
  assert.deepEqual(toggleChecked(['a', 'b', 'c'], 'b'), ['a', 'c']);
  assert.deepEqual(toggleChecked(['a'], 'a'), []);
});

test('checking and then unchecking gives back the first checkmarks', () => {
  const start = ['x', 'y'];
  assert.deepEqual(toggleChecked(toggleChecked(start, 'z'), 'z'), start);
});

test('toggleChecked does not change the list it was given', () => {
  const start = ['x', 'y'];
  toggleChecked(start, 'x');
  toggleChecked(start, 'z');
  assert.deepEqual(start, ['x', 'y']);
});

test('isChecked says yes only for an id in the checkmarks', () => {
  assert.equal(isChecked(['a', 'b'], 'b'), true);
  assert.equal(isChecked(['a', 'b'], 'c'), false);
  assert.equal(isChecked([], 'a'), false);
  assert.equal(isChecked(['ab'], 'a'), false);
});

test('every to-do of the samples has its own id, so one checkbox never checks another', () => {
  const list = ids(todoItems(loaded().items));
  assert.equal(new Set(list).size, list.length);
});

test('the to-do section draws one checkbox for each to-do, tied to that to-do\'s checkmark and click', () => {
  const code = codeOnly('app/TodoSection.tsx');
  assert.equal(code.split('type="checkbox"').length - 1, 1);
  assert.match(code, /todos\.map\(/);
  assert.match(code, /checked=\{done\}/);
  assert.match(code, /const done = isChecked\(checkedIds, item\.id\)/);
  assert.match(code, /onToggle\(item\.id\)/);
  assert.match(code, /const todos = todoItems\(items\)/);
});

test('a done to-do is shown with the written word "Done", not by its look alone', () => {
  const code = codeOnly('app/TodoSection.tsx');
  assert.match(code, /\{done && \(/);
  assert.match(code, /data-done-label/);
  assert.match(code, />\s*Done\s*</);
  assert.match(code, /done \? "line-through" : ""/);
});

test('the title of a to-do is the label of its checkbox, so a tap on the title also checks it', () => {
  const code = codeOnly('app/TodoSection.tsx');
  assert.match(code, /const boxId = `todo-\$\{item\.id\}`/);
  assert.match(code, /id=\{boxId\}/);
  assert.match(code, /<label htmlFor=\{boxId\}/);
});

test('the to-do section shows the due day, the source and the child tags of each to-do', () => {
  const code = codeOnly('app/TodoSection.tsx');
  assert.match(code, /Due \{due\}/);
  assert.match(code, /\{item\.source\}/);
  assert.match(code, /tagsOfItem\(item, family\)/);
  assert.match(code, /data-child-tag=\{tag\.name\}/);
  assert.match(code, /backgroundColor: tag\.color/);
});

test('the to-do section has the heading "To-do list"', () => {
  assert.match(codeOnly('app/TodoSection.tsx'), /<h2[^>]*>\s*To-do list\s*<\/h2>/);
});

// ---------- Done means 5: the checkmark is saved on the device ----------

test('the page saves a click on a checkbox with the storage code of Task 9', () => {
  const code = codeOnly('app/BackpackApp.tsx');
  assert.match(code, /function handleToggle\(id: string\): boolean \{\s*return keep\(\{ \.\.\.data, checkedIds: toggleChecked\(data\.checkedIds, id\) \}\);\s*\}/);
  assert.match(code, /function keep\(next: SavedData\): boolean \{\s*setData\(next\);\s*return saveData\(next\);\s*\}/);
  assert.match(code, /onToggle=\{handleToggle\}/);
  assert.match(code, /checkedIds=\{data\.checkedIds\}/);
  assert.match(code, /useState<SavedData>\(\(\) => loadData\(\)\)/);
});

test('a checked permission slip is still checked after it is saved and loaded again (Done means 5, with a stand-in for the browser storage)', () => {
  const store = standInStore();
  const data = loaded();
  const [slip] = byTitle(todoItems(data.items), PERMISSION_SLIP);
  const checked = { ...data, checkedIds: toggleChecked(data.checkedIds, slip.id) };
  assert.equal(saveData(checked, store), true);
  const again = loadData(store);
  assert.deepEqual(again.checkedIds, [slip.id]);
  const [slipAgain] = byTitle(todoItems(again.items), PERMISSION_SLIP);
  assert.equal(isChecked(again.checkedIds, slipAgain.id), true);
  // Nothing else is checked.
  const others = todoItems(again.items).filter((item) => item.id !== slip.id);
  assert.equal(others.some((item) => isChecked(again.checkedIds, item.id)), false);
});

test('an unchecked to-do is still unchecked after it is saved and loaded again', () => {
  const store = standInStore();
  const data = loaded();
  const [slip] = byTitle(todoItems(data.items), PERMISSION_SLIP);
  const checked = { ...data, checkedIds: toggleChecked(data.checkedIds, slip.id) };
  saveData(checked, store);
  const unchecked = { ...checked, checkedIds: toggleChecked(checked.checkedIds, slip.id) };
  assert.equal(saveData(unchecked, store), true);
  assert.deepEqual(loadData(store).checkedIds, []);
});

test('a made-up checkmark is saved and loaded again, and the to-do list after loading is the same', () => {
  const store = standInStore();
  const data = madeUpData();
  const checked = { ...data, checkedIds: toggleChecked(toggleChecked([], 'late'), 'early') };
  assert.equal(saveData(checked, store), true);
  const again = loadData(store);
  assert.deepEqual(again.checkedIds, ['late', 'early']);
  assert.deepEqual(ids(todoItems(again.items)), ids(todoItems(data.items)));
});

test('the checkmarks are saved under the app\'s one saved name, and nothing else is written', () => {
  const store = standInStore();
  saveData({ ...loaded(), checkedIds: ['made-up-id'] }, store);
  assert.deepEqual([...store.kept.keys()], [STORAGE_KEY]);
  assert.deepEqual(JSON.parse(store.kept.get(STORAGE_KEY)).checkedIds, ['made-up-id']);
});

test('a family change keeps the checkmarks', () => {
  const data = { ...loaded(), checkedIds: ['maple-grove-elementary-07'] };
  const after = withFamily(data, data.children.filter((child) => child.name === 'Ava'));
  assert.deepEqual(after.checkedIds, ['maple-grove-elementary-07']);
});

test('loading the samples starts with no checkmark (owner ruling of December 28)', () => {
  assert.deepEqual(loaded().checkedIds, []);
});

// ---------- Plain code, nothing typed in, nothing sent ----------

test('lib/todo.ts holds no sample name, no sample title and no sample date', () => {
  const code = read('lib/todo.ts');
  for (const word of [
    'Lily', 'Ava', 'Maple Grove', 'Ridgeview', 'Cedar Valley', 'permission', 'Permission',
    'immunization', 'Immunization', 'field trip', 'Kindergarten', 'kindergarten', 'sneakers',
  ]) {
    assert.equal(code.includes(word), false, word);
  }
  // The only date in the file is the format example in a comment.
  assert.deepEqual(codeOnly('lib/todo.ts').match(/\d{4}-\d{2}-\d{2}/g), null);
});

test('app/TodoSection.tsx holds no sample name, no sample title and no date', () => {
  const code = read('app/TodoSection.tsx');
  for (const word of [
    'Lily', 'Ava', 'Maple Grove', 'Ridgeview', 'Cedar Valley', 'permission', 'Permission',
    'immunization', 'Immunization', 'field trip', 'indergarten', 'sneakers', 'January', '2027',
  ]) {
    assert.equal(code.includes(word), false, word);
  }
});

test('the to-do code makes no network call, asks no AI and names no key or passcode', () => {
  for (const name of ['lib/todo.ts', 'app/TodoSection.tsx']) {
    const code = codeOnly(name).toLowerCase();
    for (const word of ['fetch(', 'xmlhttprequest', 'websocket', 'sendbeacon', '/api/', 'anthropic', 'passcode', 'password', 'api_key', 'apikey', 'process.env']) {
      assert.equal(code.includes(word), false, `${name} holds "${word}"`);
    }
  }
});

test('the to-do code decides nothing about who an item is for: it reads the mark the plain code made', () => {
  const code = codeOnly('lib/todo.ts');
  assert.match(code, /item\.notApplicable !== true/);
  for (const word of ['forWhom', 'grade', 'school', 'childNames']) {
    assert.equal(code.includes(word), false, word);
  }
});

test('the to-do section uses no red and no orange, which are kept for the conflict flag', () => {
  const code = codeOnly('app/TodoSection.tsx');
  assert.doesNotMatch(code, /red-|orange-|amber-|#[a-fA-F0-9]{3,6}/);
});

// ---------- Where the checkbox may be, and nothing of a later task ----------
//
// Added in Task 16, try 1, next to two older tests that the Tester
// renamed (tests/app-data.test.mjs and tests/week-arrows.test.mjs). Those
// two still say that their files hold no checkbox. This test says where
// the one checkbox is meant to be, and that it is in no other page file.

test('the checkbox of Task 16 is in the to-do section only, and in no other page file', () => {
  assert.equal(codeOnly('app/TodoSection.tsx').split('type="checkbox"').length - 1, 1);
  for (const name of [
    'app/BackpackApp.tsx', 'app/WeekView.tsx', 'app/RemindersSection.tsx', 'app/FamilySection.tsx',
    'app/page.tsx', 'lib/todo.ts', 'lib/itemDisplay.ts', 'lib/week.ts', 'lib/appData.ts',
  ]) {
    const code = codeOnly(name);
    assert.equal(code.includes('checkbox'), false, `${name} holds "checkbox"`);
  }
});

test('nothing is built ahead of Task 16: the new files hold no paste box, no passcode box and no "Clear the app"', () => {
  for (const name of ['app/TodoSection.tsx', 'lib/todo.ts', 'app/BackpackApp.tsx']) {
    const code = codeOnly(name);
    for (const word of ['textarea', 'Clear the app', 'type="password"', 'removeItem', 'localStorage.clear']) {
      assert.equal(code.includes(word), false, `${name} holds "${word}"`);
    }
  }
});

test('the sample file still holds no checkmark of its own', () => {
  const file = sampleFile();
  assert.equal('checkedIds' in file, false);
});

test('no test in this file made a network request', () => {
  assert.equal(realFetchCalls, 0);
});
