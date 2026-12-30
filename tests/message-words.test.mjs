// Free tests for Task 23: better words for eight messages.
//
// The task's Done means that plain code can check:
// - Each of the eight messages (3, 4, 5, 8, 11, 12, 14 and 22 of the
//   first Judge report) shows exactly the new words the owner approved.
// - The old words of every changed message are nowhere in app/ or lib/.
// - Each message still shows in the same cases as before.
// - No message mentions a private window.
//
// The new words below are copied from Task 23 in work/tasks.md. The old
// words are copied from the last commit before the task.
//
// What is on screen is checked in a real browser by
// tests/browser_check.py. The comparison with the last commit (that
// nothing but these words changed) was made once by hand with git and
// is written in work/test-report.md; it cannot be a saved test, because
// it stops being true once the task is committed.
//
// The children, schools and items here are made up. They are not the
// sample family, so an answer typed into the code would show.
//
// These tests call no AI, use no network, and open no .env file.

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

// Block the real network. Any real request is refused.
globalThis.fetch = async () => {
  throw new Error('the real network is blocked in tests');
};

const { COLOR_CHOICES, checkForm, addChild, removeChild } = await import('../lib/family.ts');
const { todoItems } = await import('../lib/todo.ts');
const { itemsWithNoDate, weekToShow } = await import('../lib/week.ts');

// ---------- The words ----------

const STORAGE_SENTENCE = "This can happen when the browser's storage is full or turned off.";

const NEW = {
  3:
    'The samples could not be saved on this device. You can still look at them now, ' +
    'but they may be gone when you reload the page. ' + STORAGE_SENTENCE,
  4: 'No to-dos with a date yet. Things with no date are under Reminders.',
  5:
    'The checkmark could not be saved on this device. Your last change may be lost ' +
    'when you reload the page. ' + STORAGE_SENTENCE,
  8: 'None of your items has a date, so there is no week to show. You can find them under Reminders.',
  11: 'This child could not be added. Check the name, grade, school and color, then try again.',
  12: 'This child could not be changed. Check the name, grade, school and color, then try again.',
  14:
    'Your change to the family could not be saved on this device. It may be lost ' +
    'when you reload the page. ' + STORAGE_SENTENCE,
  22:
    'All six colors are in use, and each child needs their own. ' +
    'A color becomes free when the child who has it is removed.',
};

// The old words, whole, and the parts of them that are in no new message.
const OLD = {
  3: [
    'The samples could not be saved on this device. They will be gone when you reload the page.',
    'They will be gone',
  ],
  4: ['Nothing to do.'],
  5: [
    'The checkmark could not be saved on this device. It will be gone when you reload the page.',
    'It will be gone',
  ],
  8: ['None of the items has a date.', 'None of the items'],
  14: [
    'The family could not be saved on this device. It will be gone when you reload the page.',
    'The family could not be saved',
  ],
  22: ['Every color is already taken by another child.', 'Every color is already taken'],
};

// ---------- Helpers ----------

// Every code file in app/ and lib/, as { name, text }.
function codeFiles() {
  const found = [];
  const walk = (folder) => {
    for (const entry of readdirSync(path.join(root, folder), { withFileTypes: true })) {
      const name = `${folder}/${entry.name}`;
      if (entry.isDirectory()) walk(name);
      else if (/\.(ts|tsx|js|jsx|mjs|css)$/.test(entry.name)) {
        found.push({ name, text: readFileSync(path.join(root, name), 'utf8') });
      }
    }
  };
  walk('app');
  walk('lib');
  return found;
}

// The text of a file the way it reads on screen: a line break inside a
// sentence becomes one space, and the page's way of writing an
// apostrophe (&apos;) becomes an apostrophe.
function asRead(text) {
  return text.replace(/&apos;/g, "'").replace(/\s+/g, ' ');
}

const readFile = (name) => asRead(readFileSync(path.join(root, name), 'utf8'));

// The words of every <p role="alert"> in a file that holds plain words
// (not a value in curly brackets).
function alertWords(name) {
  const found = [];
  const pattern = /<p role="alert"[^>]*>([^<{]*)<\/p>/g;
  let match;
  while ((match = pattern.exec(readFile(name))) !== null) found.push(match[1].trim());
  return found;
}

const madeUpChild = (place, color) => ({
  name: `Kid ${place}`,
  grade: '2',
  school: 'Hollow Oak School',
  color,
});

const madeUpItem = (id, more = {}) => ({
  id,
  title: `Made-up thing ${id}`,
  date: null,
  endDate: null,
  startTime: null,
  endTime: null,
  kind: 'reminder',
  actionNeeded: true,
  source: 'Hollow Oak School',
  forWhom: 'all',
  onlyIf: false,
  onlyIfCondition: null,
  originalSentence: `Made-up thing ${id} is written for this test only.`,
  ...more,
});

// ---------- The files were found ----------

test('the search of app/ and lib/ reads the five files that hold the eight messages', () => {
  const names = codeFiles().map((file) => file.name);
  for (const name of [
    'app/BackpackApp.tsx',
    'app/TodoSection.tsx',
    'app/WeekView.tsx',
    'app/FamilySection.tsx',
    'lib/family.ts',
  ]) {
    assert.ok(names.includes(name), `${name} was not read`);
  }
});

// ---------- Each message holds exactly the new words ----------

test('message 3: the alert under the sample button holds exactly the new words', () => {
  assert.deepEqual(alertWords('app/BackpackApp.tsx'), [NEW[3]]);
});

test('message 4: the empty to-do list says exactly the new words', () => {
  const text = readFile('app/TodoSection.tsx');
  assert.ok(text.includes(`<p className="mt-2">${NEW[4]}</p>`));
});

test('message 5: the alert under the to-do list holds exactly the new words', () => {
  assert.deepEqual(alertWords('app/TodoSection.tsx'), [NEW[5]]);
});

test('message 8: the week with no dated item says exactly the new words', () => {
  const text = readFile('app/WeekView.tsx');
  assert.ok(text.includes(`: "${NEW[8]}"}`));
});

test('message 11: the backup message of the add form is exactly the new words', () => {
  const text = readFile('app/FamilySection.tsx');
  assert.ok(text.includes(`setNewMessage( message ?? "${NEW[11]}", );`));
});

test('message 12: the backup message of the change form is exactly the new words', () => {
  const text = readFile('app/FamilySection.tsx');
  assert.ok(text.includes(`setChangeMessage( message ?? "${NEW[12]}", );`));
});

test('message 14: the alert at the top of the family section holds exactly the new words', () => {
  assert.deepEqual(alertWords('app/FamilySection.tsx'), [NEW[14]]);
});

test('message 22: the code returns exactly the new words, in quote marks, when no color is free', () => {
  const text = readFile('lib/family.ts');
  assert.ok(text.includes(`if (!oneIsFree) return "${NEW[22]}";`));
});

test('each new message is written once in app/ and lib/, and in its own file', () => {
  const where = {
    3: 'app/BackpackApp.tsx',
    4: 'app/TodoSection.tsx',
    5: 'app/TodoSection.tsx',
    8: 'app/WeekView.tsx',
    11: 'app/FamilySection.tsx',
    12: 'app/FamilySection.tsx',
    14: 'app/FamilySection.tsx',
    22: 'lib/family.ts',
  };
  for (const [number, words] of Object.entries(NEW)) {
    const hits = [];
    for (const file of codeFiles()) {
      const count = asRead(file.text).split(words).length - 1;
      for (let i = 0; i < count; i += 1) hits.push(file.name);
    }
    assert.deepEqual(hits, [where[number]], `message ${number}`);
  }
});

// ---------- The old words are gone ----------

for (const [number, pieces] of Object.entries(OLD)) {
  test(`message ${number}: its old words are nowhere in app/ or lib/`, () => {
    for (const file of codeFiles()) {
      const text = asRead(file.text);
      for (const piece of pieces) {
        assert.ok(!text.includes(piece), `"${piece}" is still in ${file.name}`);
      }
    }
  });
}

// For messages 11 and 12 the old words are the first sentence of the
// new words. So the check is that the old sentence never stands without
// the new second sentence right after it.
test('message 11: "This child could not be added." never stands without its new second sentence', () => {
  for (const file of codeFiles()) {
    const alone = /This child could not be added\.(?! Check the name, grade, school and color, then try again\.)/;
    assert.ok(!alone.test(asRead(file.text)), file.name);
  }
});

test('message 12: "This child could not be changed." never stands without its new second sentence', () => {
  for (const file of codeFiles()) {
    const alone = /This child could not be changed\.(?! Check the name, grade, school and color, then try again\.)/;
    assert.ok(!alone.test(asRead(file.text)), file.name);
  }
});

// ---------- No private window ----------

test('nothing in app/ or lib/ says "private window"', () => {
  for (const file of codeFiles()) {
    assert.ok(!/private\s+window/i.test(file.text), file.name);
  }
});

test('none of the eight new messages holds the word "private"', () => {
  for (const [number, words] of Object.entries(NEW)) {
    assert.ok(!/private/i.test(words), `message ${number}`);
  }
});

test('messages 3, 5 and 14 end with the same sentence about the storage, as the owner asked', () => {
  for (const name of ['app/BackpackApp.tsx', 'app/TodoSection.tsx', 'app/FamilySection.tsx']) {
    const [words] = alertWords(name);
    assert.ok(words.endsWith(STORAGE_SENTENCE), name);
  }
});

// ---------- Each message shows in the same cases as before ----------
// These pin the line of code that decides when a message shows. They
// are the same lines as in the last commit; only the words differ.

test('messages 3, 5 and 14 are each still shown only while saveFailed is true', () => {
  for (const [name, number] of [
    ['app/BackpackApp.tsx', 3],
    ['app/TodoSection.tsx', 5],
    ['app/FamilySection.tsx', 14],
  ]) {
    const text = readFile(name);
    const start = text.indexOf(NEW[number]);
    const before = text.slice(0, start);
    assert.match(before, /\{saveFailed && \( <p role="alert" className="[^"]*"> $/, name);
    assert.ok(text.slice(start + NEW[number].length).startsWith(' </p> )}'), name);
  }
});

test('message 3: saveFailed in the main part is still set in one place, by loading the samples', () => {
  const text = readFile('app/BackpackApp.tsx');
  assert.equal(text.split('setSaveFailed(').length - 1, 1);
  assert.ok(text.includes('const saved = keep(dataFromSamples(sampleResults as unknown as SampleFile)); setSaveFailed(!saved);'));
});

test('message 5: saveFailed in the to-do list is still set in one place, by a click on a checkbox', () => {
  const text = readFile('app/TodoSection.tsx');
  assert.equal(text.split('setSaveFailed(').length - 1, 1);
  assert.ok(text.includes('onChange={() => setSaveFailed(!onToggle(item.id))}'));
});

test('message 14: saveFailed in the family section is still set in one place, by keeping a family change', () => {
  const text = readFile('app/FamilySection.tsx');
  assert.equal(text.split('setSaveFailed(').length - 1, 1);
  assert.ok(
    text.includes(
      'function keep(nextChildren: Child[]) { const saved = onFamilyChange(nextChildren); setSaveFailed(!saved); }',
    ),
  );
});

test('message 4 is still shown only when the to-do list is empty', () => {
  const text = readFile('app/TodoSection.tsx');
  assert.ok(text.includes(`{todos.length === 0 ? ( <p className="mt-2">${NEW[4]}</p> ) : (`));
});

test('message 8 is still shown only when there are items and no week to show', () => {
  const text = readFile('app/WeekView.tsx');
  assert.ok(
    text.includes(
      '{monday === null || items.length === 0 ? ( <p className="mt-2"> {items.length === 0 ' +
        '? "No items yet. Use the button above to load the samples." ' +
        `: "${NEW[8]}"} </p> ) : (`,
    ),
  );
});

test('messages 11 and 12 are still shown only when the form check gave no message of its own', () => {
  const text = readFile('app/FamilySection.tsx');
  assert.ok(
    text.includes(
      'if (message !== null || nextChildren === null) { setNewMessage( message ?? ' +
        `"${NEW[11]}", ); return; }`,
    ),
  );
  assert.ok(
    text.includes(
      'if (message !== null || nextChildren === null) { setChangeMessage( message ?? ' +
        `"${NEW[12]}", ); return; }`,
    ),
  );
});

// ---------- The plain code, with made-up input ----------

test('message 22: six made-up children hold the six colors, and a seventh gets exactly the new words', () => {
  let list = [];
  COLOR_CHOICES.forEach((choice, place) => {
    list = addChild(list, { name: `Kid ${place}`, grade: '2', school: 'Hollow Oak School', color: choice.value });
    assert.notEqual(list, null, choice.name);
  });
  assert.equal(list.length, 6);
  for (const choice of COLOR_CHOICES) {
    const form = { name: 'Wren', grade: '4', school: 'Hollow Oak School', color: choice.value };
    assert.equal(checkForm(form, list), NEW[22], choice.name);
    assert.equal(addChild(list, form), null, choice.name);
  }
});

test('message 22 is not shown while a color is free: with five children the taken color is named, as before', () => {
  const list = COLOR_CHOICES.slice(0, 5).map((choice, place) => madeUpChild(place, choice.value));
  const form = { name: 'Wren', grade: '4', school: 'Hollow Oak School', color: COLOR_CHOICES[0].value };
  assert.equal(checkForm(form, list), 'Kid 0 already has Teal. Choose a different color.');
  // And the free color is accepted.
  assert.equal(checkForm({ ...form, color: COLOR_CHOICES[5].value }, list), null);
});

test('message 22, last sentence: for each of six children, removing the child who has a color frees that color', () => {
  const list = COLOR_CHOICES.map((choice, place) => madeUpChild(place, choice.value));
  COLOR_CHOICES.forEach((choice, place) => {
    const fewer = removeChild(list, place);
    const form = { name: 'Wren', grade: '4', school: 'Hollow Oak School', color: choice.value };
    assert.equal(checkForm(form, fewer), null, choice.name);
    assert.equal(addChild(fewer, form).length, 6, choice.name);
  });
});

test('message 22, first half: the color list holds six colors', () => {
  assert.equal(COLOR_CHOICES.length, 6);
});

test('message 4: with nothing saved the to-do list is empty, so the message shows', () => {
  assert.deepEqual(todoItems([]), []);
});

test('message 4: made-up action items with no date are not to-dos and are all in Reminders, as the message says', () => {
  const items = [
    madeUpItem('a'),
    madeUpItem('b', { notApplicable: true }),
    madeUpItem('c', { date: '2031-02-31' }),
  ];
  assert.deepEqual(todoItems(items), []);
  assert.deepEqual(itemsWithNoDate(items).map((item) => item.id), ['a', 'b', 'c']);
});

test('message 4 is not the answer when a made-up action item has a date: the list then holds it', () => {
  const items = [madeUpItem('a'), madeUpItem('d', { date: '2031-05-08' })];
  assert.deepEqual(todoItems(items).map((item) => item.id), ['d']);
});

test('message 8: made-up items with no date and no saved week give no week, and all of them are in Reminders', () => {
  const items = [madeUpItem('a'), madeUpItem('b', { actionNeeded: false }), madeUpItem('c', { date: 'soon' })];
  assert.equal(weekToShow(null, items), null);
  assert.equal(itemsWithNoDate(items).length, items.length);
});

test('message 8 is not the answer when one made-up item has a date: there is then a week to show', () => {
  const items = [madeUpItem('a'), madeUpItem('d', { date: '2031-05-08' })];
  assert.equal(weekToShow(null, items), '2031-05-05');
});
