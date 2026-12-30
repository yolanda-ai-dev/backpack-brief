// Free tests for Task 10: family setup (lib/family.ts, and a search of
// app/FamilySection.tsx and app/page.tsx).
//
// The task's Done means:
// 1. I can add a child with a name, a grade, a school, and a color, and
//    the child shows in the list.
// 2. I can add a second child with a different color.
// 3. I can change a child's grade and I can remove a child.
// 4. After I reload the page, the children are still there.
// 5. Kindergarten can be chosen as a grade.
//
// These tests check the plain code behind the page. What is on screen is
// checked in a real browser by tests/browser_check.py.
//
// The children and schools here are made up (Juno, Milo, Birch Lane
// School, Stone Bridge School). They are not the sample family, so an
// answer typed into the code would show.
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

const family = await import('../lib/family.ts');
const {
  GRADES,
  COLOR_CHOICES,
  gradeLabel,
  isGrade,
  isColor,
  colorName,
  firstFreeColor,
  emptyForm,
  formFromChild,
  checkForm,
  addChild,
  changeChild,
  removeChild,
} = family;
const { saveData, loadData } = await import('../lib/storage.ts');

// ---------- Helpers ----------

const junoForm = () => ({
  name: 'Juno',
  grade: 'K',
  school: 'Birch Lane School',
  color: '#15803D',
});
const miloForm = () => ({
  name: 'Milo',
  grade: '5',
  school: 'Stone Bridge School',
  color: '#1D4ED8',
});

// A stand-in for the browser's storage.
function fakeStore() {
  const kept = new Map();
  return {
    getItem: (key) => (kept.has(key) ? kept.get(key) : null),
    setItem: (key, value) => {
      kept.set(key, String(value));
    },
  };
}

// The code of a file with its comments taken out.
function codeOnly(name) {
  return read(name)
    .replace(/\/\*[\s\S]*?\*\//g, '')
    .replace(/^\s*\/\/.*$/gm, '');
}

// ---------- Done means 1: add a child ----------

test('adding a child to an empty family gives a list with that one child', () => {
  const list = addChild([], junoForm());
  assert.deepEqual(list, [
    { name: 'Juno', grade: 'K', school: 'Birch Lane School', color: '#15803D' },
  ]);
});

test('an added child has exactly the four fields: name, grade, school, color', () => {
  const list = addChild([], miloForm());
  assert.deepEqual(Object.keys(list[0]).sort(), ['color', 'grade', 'name', 'school']);
});

test('a different made-up child gives a different result, so nothing is typed in', () => {
  const list = addChild([], {
    name: 'Zed',
    grade: '11',
    school: 'Far Meadow High',
    color: '#78350F',
  });
  assert.deepEqual(list, [
    { name: 'Zed', grade: '11', school: 'Far Meadow High', color: '#78350F' },
  ]);
});

test('spaces around the name and the school are dropped', () => {
  const list = addChild([], { ...junoForm(), name: '  Juno ', school: ' Birch Lane School  ' });
  assert.equal(list[0].name, 'Juno');
  assert.equal(list[0].school, 'Birch Lane School');
});

test('a form with no name is refused with a plain message', () => {
  const form = { ...junoForm(), name: '   ' };
  assert.equal(checkForm(form, []), "Type the child's name.");
  assert.equal(addChild([], form), null);
});

test('a form with no grade is refused with a plain message', () => {
  const form = { ...junoForm(), grade: '' };
  assert.equal(checkForm(form, []), 'Choose a grade.');
  assert.equal(addChild([], form), null);
});

test('a form with a grade that does not exist is refused', () => {
  for (const grade of ['13', '0', 'k', 'PreK', '7th']) {
    assert.equal(addChild([], { ...junoForm(), grade }), null, `grade "${grade}"`);
  }
});

test('a form with no school is refused with a plain message', () => {
  const form = { ...junoForm(), school: '' };
  assert.equal(checkForm(form, []), "Type the name of the child's school.");
  assert.equal(addChild([], form), null);
});

test('a form with no color, or with words in place of a color, is refused', () => {
  for (const color of ['', 'teal', '#12', '#GGGGGG']) {
    const form = { ...junoForm(), color };
    assert.equal(checkForm(form, []), 'Choose a color.', `color "${color}"`);
    assert.equal(addChild([], form), null, `color "${color}"`);
  }
});

test('a good form passes the check with no message', () => {
  assert.equal(checkForm(junoForm(), []), null);
});

test('adding a child does not change the list that was given', () => {
  const before = addChild([], junoForm());
  const copy = JSON.parse(JSON.stringify(before));
  addChild(before, miloForm());
  assert.deepEqual(before, copy);
});

// ---------- Done means 2: a second child with a different color ----------

test('a second child is added after the first, and both are in the list', () => {
  const list = addChild(addChild([], junoForm()), miloForm());
  assert.equal(list.length, 2);
  assert.deepEqual(
    list.map((child) => child.name),
    ['Juno', 'Milo'],
  );
});

test('the second child keeps its own color, different from the first', () => {
  const list = addChild(addChild([], junoForm()), miloForm());
  assert.equal(list[0].color, '#15803D');
  assert.equal(list[1].color, '#1D4ED8');
  assert.notEqual(list[0].color, list[1].color);
});

test('the empty form for a second child starts on a color the first child does not have', () => {
  for (const choice of COLOR_CHOICES) {
    const list = addChild([], { ...junoForm(), color: choice.value });
    const next = emptyForm(list);
    assert.notEqual(next.color.toLowerCase(), choice.value.toLowerCase(), choice.name);
  }
});

test('the free color is worked out whether the saved color is in big or small letters', () => {
  const first = COLOR_CHOICES[0].value;
  const list = [{ name: 'Juno', grade: 'K', school: 'Birch Lane School', color: first.toLowerCase() }];
  assert.notEqual(firstFreeColor(list).toLowerCase(), first.toLowerCase());
});

test('when every color is taken, the form still starts on a real color', () => {
  const list = COLOR_CHOICES.map((choice, place) => ({
    name: `Child ${place}`,
    grade: '1',
    school: 'Birch Lane School',
    color: choice.value,
  }));
  assert.ok(isColor(firstFreeColor(list)));
});

test('there are at least two colors to choose from, and no two are the same', () => {
  assert.ok(COLOR_CHOICES.length >= 2);
  const values = COLOR_CHOICES.map((choice) => choice.value.toLowerCase());
  assert.equal(new Set(values).size, values.length);
  const names = COLOR_CHOICES.map((choice) => choice.name);
  assert.equal(new Set(names).size, names.length);
});

test('every color to choose from is a real color and has a name in words', () => {
  for (const choice of COLOR_CHOICES) {
    assert.ok(isColor(choice.value), choice.value);
    assert.ok(choice.name.trim().length > 0);
    assert.equal(colorName(choice.value), choice.name);
  }
});

test("the owner's two sample colors, teal #0F766E and purple #7C3AED, can be chosen", () => {
  const values = COLOR_CHOICES.map((choice) => choice.value.toUpperCase());
  assert.ok(values.includes('#0F766E'));
  assert.ok(values.includes('#7C3AED'));
});

// ---------- Done means 3: change a grade, remove a child ----------

test("changing a child's grade gives the new grade for that child only", () => {
  const list = addChild(addChild([], junoForm()), miloForm());
  const changed = changeChild(list, 1, { ...formFromChild(list[1]), grade: '6' });
  assert.deepEqual(changed, [
    { name: 'Juno', grade: 'K', school: 'Birch Lane School', color: '#15803D' },
    { name: 'Milo', grade: '6', school: 'Stone Bridge School', color: '#1D4ED8' },
  ]);
});

test('changing a child does not change the list that was given', () => {
  const list = addChild(addChild([], junoForm()), miloForm());
  const copy = JSON.parse(JSON.stringify(list));
  changeChild(list, 0, { ...formFromChild(list[0]), grade: '1' });
  assert.deepEqual(list, copy);
});

test('a child can be saved again under its own name (it is not its own double)', () => {
  const list = addChild(addChild([], junoForm()), miloForm());
  const changed = changeChild(list, 0, { ...formFromChild(list[0]), grade: '2' });
  assert.notEqual(changed, null);
  assert.equal(changed[0].grade, '2');
});

test('changing a child to a grade that does not exist is refused', () => {
  const list = addChild([], junoForm());
  assert.equal(changeChild(list, 0, { ...formFromChild(list[0]), grade: '' }), null);
});

test('changing a child at a place that is not in the list is refused', () => {
  const list = addChild([], junoForm());
  assert.equal(changeChild(list, 1, miloForm()), null);
  assert.equal(changeChild(list, -1, miloForm()), null);
});

test('the form filled in from a child holds that child, in every field', () => {
  assert.deepEqual(
    formFromChild({ name: 'Milo', grade: '5', school: 'Stone Bridge School', color: '#1D4ED8' }),
    miloForm(),
  );
});

test('removing the first child leaves only the second', () => {
  const list = addChild(addChild([], junoForm()), miloForm());
  assert.deepEqual(removeChild(list, 0), [
    { name: 'Milo', grade: '5', school: 'Stone Bridge School', color: '#1D4ED8' },
  ]);
});

test('removing the second child leaves only the first', () => {
  const list = addChild(addChild([], junoForm()), miloForm());
  assert.deepEqual(
    removeChild(list, 1).map((child) => child.name),
    ['Juno'],
  );
});

test('removing the only child gives an empty family', () => {
  assert.deepEqual(removeChild(addChild([], junoForm()), 0), []);
});

test('removing a child does not change the list that was given', () => {
  const list = addChild(addChild([], junoForm()), miloForm());
  removeChild(list, 0);
  assert.equal(list.length, 2);
});

// ---------- Done means 4: still there after a reload (the plain-code part) ----------

test('a family built with this code is saved and loads back the same', () => {
  const store = fakeStore();
  const list = addChild(addChild([], junoForm()), miloForm());
  assert.equal(saveData({ ...loadData(store), children: list }, store), true);
  assert.deepEqual(loadData(store).children, list);
});

test('a changed grade and a removed child are what loads back', () => {
  const store = fakeStore();
  let list = addChild(addChild([], junoForm()), miloForm());
  saveData({ ...loadData(store), children: list }, store);
  list = changeChild(list, 1, { ...formFromChild(list[1]), grade: '6' });
  list = removeChild(list, 0);
  saveData({ ...loadData(store), children: list }, store);
  assert.deepEqual(loadData(store).children, [
    { name: 'Milo', grade: '6', school: 'Stone Bridge School', color: '#1D4ED8' },
  ]);
});

// Changed in Task 11, try 1. Two tests stood here that read the text of
// app/FamilySection.tsx and expected the family section to load and save
// by itself, with the exact text "saveData({ ...loadData(), children:".
// The owner's Task 11 ruling, choice (a), says the tags, the "Not
// applicable" marks and the conflicts of the items are worked out again
// whenever the family changes. So the family is now saved by the part of
// the page that also holds the items (app/BackpackApp.tsx), and a family
// change no longer leaves the items untouched. The five tests below check
// the same two things under that ruling: saving goes through
// lib/storage.ts only, and a family change keeps the other saved parts.

test('the family is saved and loaded with lib/storage.ts, by the page part that holds it', () => {
  const code = codeOnly('app/BackpackApp.tsx');
  assert.match(code, /from\s+["']\.\.\/lib\/storage["']/);
  assert.match(code, /saveData\(/);
  assert.match(code, /loadData\(/);
  assert.match(code, /<FamilySection[^>]*family=\{data\.children\}[^>]*onFamilyChange=\{handleFamilyChange\}/);
});

test('no page file has storage code of its own', () => {
  for (const name of ['app/FamilySection.tsx', 'app/BackpackApp.tsx', 'app/WeekView.tsx', 'app/page.tsx']) {
    assert.doesNotMatch(
      codeOnly(name),
      /localStorage|sessionStorage|document\.cookie|indexedDB/,
      name,
    );
  }
});

test('the family section hands every change to the page, and saves nothing by itself', () => {
  const code = codeOnly('app/FamilySection.tsx');
  assert.match(code, /const saved = onFamilyChange\(nextChildren\);/);
  assert.doesNotMatch(code, /saveData\(|loadData\(/);
  // One place only calls onFamilyChange: keep().
  assert.equal((code.match(/onFamilyChange\(/g) ?? []).length, 1);
});

test('the page saves a family change together with the other saved parts', () => {
  const code = codeOnly('app/BackpackApp.tsx');
  assert.match(code, /return keep\(withFamily\(data, children\)\);/);
  assert.match(code, /return saveData\(next\);/);
});

test('when the family is saved, the other saved parts are kept: every item, the district list, the checkmarks', async () => {
  const { withFamily } = await import('../lib/appData.ts');
  const { joinSteps } = await import('../lib/joinSteps.ts');
  const store = fakeStore();
  const list = addChild(addChild([], junoForm()), miloForm());
  const raw = [
    {
      id: 'made-up-1',
      title: 'Made-up kite day',
      date: '2031-05-08',
      endDate: null,
      startTime: null,
      endTime: null,
      kind: 'event',
      actionNeeded: false,
      source: 'Birch Lane School',
      forWhom: 'all',
      onlyIf: false,
      onlyIfCondition: null,
      originalSentence: 'Kite day is a made-up event.',
    },
  ];
  saveData(
    {
      children: list,
      districtSources: ['Area Q Schools'],
      items: joinSteps(raw, list, ['Area Q Schools']),
      checkedIds: ['made-up-1'],
    },
    store,
  );
  assert.deepEqual(loadData(store).items[0].childNames, ['Juno']);

  // Juno is removed. What the page does: withFamily, then saveData.
  assert.equal(saveData(withFamily(loadData(store), removeChild(list, 0)), store), true);

  const back = loadData(store);
  assert.deepEqual(back.children.map((child) => child.name), ['Milo']);
  assert.deepEqual(back.districtSources, ['Area Q Schools']);
  assert.deepEqual(back.checkedIds, ['made-up-1']);
  // The item stays, every field it was read with unchanged. Its tag goes.
  assert.equal(back.items.length, 1);
  for (const field of Object.keys(raw[0])) {
    assert.deepEqual(back.items[0][field], raw[0][field], field);
  }
  assert.deepEqual(back.items[0].childNames, []);
});

// ---------- Done means 5: kindergarten ----------

test('kindergarten is a grade that can be chosen, and it is the first one', () => {
  assert.equal(GRADES[0], 'K');
  assert.equal(isGrade('K'), true);
  assert.equal(gradeLabel('K'), 'Kindergarten');
});

test('a child can be added in kindergarten', () => {
  const list = addChild([], { ...miloForm(), grade: 'K' });
  assert.equal(list[0].grade, 'K');
});

test('the grades are kindergarten and 1st to 12th, in school order', () => {
  assert.deepEqual(GRADES, ['K', '1', '2', '3', '4', '5', '6', '7', '8', '9', '10', '11', '12']);
});

test('each grade is shown in plain words', () => {
  assert.deepEqual(GRADES.map(gradeLabel), [
    'Kindergarten',
    '1st grade',
    '2nd grade',
    '3rd grade',
    '4th grade',
    '5th grade',
    '6th grade',
    '7th grade',
    '8th grade',
    '9th grade',
    '10th grade',
    '11th grade',
    '12th grade',
  ]);
});

test('the family section offers every grade from the list, not a list of its own', () => {
  const code = codeOnly('app/FamilySection.tsx');
  assert.match(code, /GRADES\.map\(/);
});

// ---------- What the Builder added: the same name twice ----------
// The task does not ask for this. It is a question for the owner (build
// notes, question 4). If the owner says take it out, these two tests go.

test('as built: a second child with the same name is refused, big or small letters', () => {
  const list = addChild([], junoForm());
  assert.equal(addChild(list, { ...miloForm(), name: 'juno' }), null);
  assert.equal(
    checkForm({ ...miloForm(), name: 'JUNO ' }, list),
    'There is already a child named JUNO. Use a different name.',
  );
});

test('as built: a child cannot be renamed to the name of another child', () => {
  const list = addChild(addChild([], junoForm()), miloForm());
  assert.equal(changeChild(list, 1, { ...formFromChild(list[1]), name: 'Juno' }), null);
});

// ---------- Try 2: the owner's three changes (December 28, 2026) ----------
// 1. Two children cannot have the same color. The form refuses it with a
//    plain message.
// 2. The color list is six colors: Teal, Purple, Blue, Green, Pink, Brown.
//    Red and Orange are taken out.
// 3. "Remove" asks first. Saying no removes nothing. (On screen this is
//    checked in tests/browser_check.py. Here only the code is searched.)

const pipChild = () => ({ name: 'Pip', grade: '2', school: 'Hollow Oak School', color: '#BE185D' });

test('owner change 2: the color list holds exactly six names, in this order', () => {
  assert.deepEqual(
    COLOR_CHOICES.map((choice) => choice.name),
    ['Teal', 'Purple', 'Blue', 'Green', 'Pink', 'Brown'],
  );
});

test('owner change 2: Red and Orange are not in the color list, by name or by their old values', () => {
  const names = COLOR_CHOICES.map((choice) => choice.name.toLowerCase());
  assert.equal(names.includes('red'), false);
  assert.equal(names.includes('orange'), false);
  const code = codeOnly('lib/family.ts');
  assert.doesNotMatch(code, /["']Red["']|["']Orange["']/);
});

test('owner change 2: teal is still #0F766E and purple is still #7C3AED', () => {
  assert.equal(COLOR_CHOICES[0].value.toUpperCase(), '#0F766E');
  assert.equal(COLOR_CHOICES[1].value.toUpperCase(), '#7C3AED');
});

test('owner change 2: the family section offers the colors from the list, not a list of its own', () => {
  const code = codeOnly('app/FamilySection.tsx');
  assert.match(code, /COLOR_CHOICES\.map\(/);
  assert.doesNotMatch(code, />\s*(Red|Orange)\s*</);
});

test('owner change 1: a second child with the first child\'s color is refused, for every one of the six colors', () => {
  for (const choice of COLOR_CHOICES) {
    const list = [{ ...pipChild(), color: choice.value }];
    const form = { ...miloForm(), color: choice.value };
    assert.equal(addChild(list, form), null, choice.name);
    assert.equal(typeof checkForm(form, list), 'string', choice.name);
  }
});

test('owner change 1: the message is in plain words and names the other child and the color', () => {
  const list = [pipChild()];
  assert.equal(
    checkForm({ ...miloForm(), color: '#BE185D' }, list),
    'Pip already has Pink. Choose a different color.',
  );
});

test('owner change 1: the same color written in small letters is refused too', () => {
  const list = [pipChild()];
  assert.equal(addChild(list, { ...miloForm(), color: '#be185d' }), null);
  const small = [{ ...pipChild(), color: '#be185d' }];
  assert.equal(addChild(small, { ...miloForm(), color: '#BE185D' }), null);
});

test('owner change 1: a refused add leaves the family as it was', () => {
  const list = [pipChild()];
  const copy = JSON.parse(JSON.stringify(list));
  addChild(list, { ...miloForm(), color: '#BE185D' });
  assert.deepEqual(list, copy);
});

test('owner change 1: a child with a different color is still added', () => {
  const list = addChild([pipChild()], miloForm());
  assert.deepEqual(list.map((child) => child.color), ['#BE185D', '#1D4ED8']);
});

test('owner change 1: a child cannot be changed to the color of another child', () => {
  const list = [pipChild(), { name: 'Milo', grade: '5', school: 'Stone Bridge School', color: '#1D4ED8' }];
  const form = { ...formFromChild(list[1]), color: '#BE185D' };
  assert.equal(changeChild(list, 1, form), null);
  assert.equal(
    checkForm(form, removeChild(list, 1)),
    'Pip already has Pink. Choose a different color.',
  );
});

test('owner change 1: a child keeps their own color when something else is changed', () => {
  const list = [pipChild(), { name: 'Milo', grade: '5', school: 'Stone Bridge School', color: '#1D4ED8' }];
  for (const place of [0, 1]) {
    const changed = changeChild(list, place, { ...formFromChild(list[place]), grade: '9' });
    assert.notEqual(changed, null, `place ${place}`);
    assert.equal(changed[place].grade, '9');
    assert.equal(changed[place].color, list[place].color);
  }
});

test('owner change 1: a child can be changed to a color nobody has', () => {
  const list = [pipChild(), { name: 'Milo', grade: '5', school: 'Stone Bridge School', color: '#1D4ED8' }];
  const changed = changeChild(list, 1, { ...formFromChild(list[1]), color: '#78350F' });
  assert.equal(changed[1].color, '#78350F');
  assert.equal(changed[0].color, '#BE185D');
});

test('owner change 1: two children can swap out of a color once it is free', () => {
  let list = [pipChild(), { name: 'Milo', grade: '5', school: 'Stone Bridge School', color: '#1D4ED8' }];
  list = changeChild(list, 0, { ...formFromChild(list[0]), color: '#15803D' });
  list = changeChild(list, 1, { ...formFromChild(list[1]), color: '#BE185D' });
  assert.deepEqual(list.map((child) => child.color), ['#15803D', '#BE185D']);
});

test('owner change 1: built up one by one, no family ever holds the same color twice', () => {
  // Try to add a child in every color, three times over. Only the first
  // child in each color may get in.
  let list = [];
  let number = 0;
  for (let round = 0; round < 3; round += 1) {
    for (const choice of COLOR_CHOICES) {
      number += 1;
      const next = addChild(list, {
        name: `Kid ${number}`,
        grade: '4',
        school: 'Hollow Oak School',
        color: choice.value,
      });
      if (next !== null) list = next;
    }
  }
  assert.equal(list.length, COLOR_CHOICES.length);
  const colors = list.map((child) => child.color.toLowerCase());
  assert.equal(new Set(colors).size, colors.length);
});

test('owner change 1: with a color taken, the same name is still refused first (the owner kept that rule)', () => {
  const list = [pipChild()];
  assert.equal(
    checkForm({ ...miloForm(), name: 'pip', color: '#BE185D' }, list),
    'There is already a child named pip. Use a different name.',
  );
});

test('as built: when six children hold all six colors, a seventh is refused with a plain message', () => {
  const list = COLOR_CHOICES.map((choice, place) => ({
    name: `Kid ${place}`,
    grade: '1',
    school: 'Hollow Oak School',
    color: choice.value,
  }));
  for (const choice of COLOR_CHOICES) {
    const form = { ...miloForm(), color: choice.value };
    assert.equal(addChild(list, form), null, choice.name);
    // Brought up to date in Task 23: the owner approved new words for this
    // message on December 29, 2026. Before, this line expected
    // "Every color is already taken by another child." Nothing else in
    // this test changed.
    assert.equal(
      checkForm(form, list),
      'All six colors are in use, and each child needs their own. A color becomes free when the child who has it is removed.',
    );
  }
  // One of the six can still be changed and keep their own color.
  assert.notEqual(changeChild(list, 3, { ...formFromChild(list[3]), grade: '2' }), null);
});

test('as built: a child saved earlier with a color that is no longer in the list keeps it when the grade is changed', () => {
  const list = [pipChild(), { name: 'Sol', grade: '2', school: 'Hollow Oak School', color: '#B91C1C' }];
  const changed = changeChild(list, 1, { ...formFromChild(list[1]), grade: '3' });
  assert.equal(changed[1].color, '#B91C1C');
  assert.equal(changed[1].grade, '3');
});

test('owner change 3: the family section asks on the page, and uses no browser pop-up', () => {
  const code = codeOnly('app/FamilySection.tsx');
  assert.match(code, /Remove \{child\.name\}\?/);
  assert.match(code, /Yes, remove/);
  assert.match(code, /No, keep/);
  assert.doesNotMatch(code, /\bconfirm\s*\(|\balert\s*\(|\bprompt\s*\(/);
});

test('owner change 3: removeChild is called in one place only, the one that follows a yes', () => {
  const code = codeOnly('app/FamilySection.tsx');
  // "keep(removeChild(" is the only line that saves a family with a child
  // taken out. (handleChange also calls removeChild, to list "the others",
  // but it does not save that list.)
  const saves = code.match(/keep\(removeChild\(/g) ?? [];
  assert.equal(saves.length, 1);
  const yes = code.slice(code.indexOf('function sayYesToRemove'));
  assert.ok(yes.indexOf('keep(removeChild(') > 0);
  const ask = code.slice(code.indexOf('function askRemove'), code.indexOf('function sayNoToRemove'));
  assert.equal(ask.includes('keep('), false);
  const no = code.slice(code.indexOf('function sayNoToRemove'), code.indexOf('function sayYesToRemove'));
  assert.equal(no.includes('keep('), false);
});

// ---------- Safety: what the code must not hold or do ----------

test('lib/family.ts holds no name from the sample family or the sample schools', () => {
  const code = read('lib/family.ts');
  for (const word of ['Lily', 'Ava', 'Maple Grove', 'Ridgeview', 'Cedar Valley']) {
    assert.equal(code.includes(word), false, word);
  }
});

test('app/FamilySection.tsx holds no name from the sample family or the sample schools', () => {
  const code = read('app/FamilySection.tsx');
  for (const word of ['Lily', 'Ava', 'Maple Grove', 'Ridgeview', 'Cedar Valley']) {
    assert.equal(code.includes(word), false, word);
  }
});

test('the family code sends nothing to a server and never calls the AI', () => {
  for (const name of ['lib/family.ts', 'app/FamilySection.tsx']) {
    const code = codeOnly(name);
    for (const word of [
      'fetch',
      'XMLHttpRequest',
      'sendBeacon',
      'WebSocket',
      'http://',
      'https://',
      'use server',
      'extract',
      'anthropic',
      'ANTHROPIC',
    ]) {
      assert.equal(code.includes(word), false, `${name} holds "${word}"`);
    }
  }
});

// Changed in Task 24, try 1 (December 29, 2026). Before, this test
// refused the word "password" anywhere in the code of every file it
// names. On the branch clerk-sign-in the owner approved one sentence of
// text the visitor reads on app/page.tsx that holds the word: it says
// what Clerk's sign-up window asks for. That sentence is not code that
// handles a passcode or a key, which is what this guard is for. So, for
// app/page.tsx only, that one exact sentence is taken out (at most
// once) before the search. "password" anywhere else in that file, or
// anywhere in the other files, is still refused, and so are passcode,
// key and environment settings everywhere, the approved sentence
// included.
const APPROVED_PASSWORD_SENTENCE =
  "If you sign up, Clerk's window asks for an email address and a password, and what you type there goes to Clerk.";

function withoutTheApprovedSentence(name, code) {
  if (name !== 'app/page.tsx') return code;
  // A line break inside the sentence is one space; &apos; is an apostrophe.
  const flat = code.replace(/\s+/g, ' ').replaceAll('&apos;', "'");
  const at = flat.indexOf(APPROVED_PASSWORD_SENTENCE);
  if (at === -1) return code;
  return flat.slice(0, at) + flat.slice(at + APPROVED_PASSWORD_SENTENCE.length);
}

test('the family code names no passcode, no key, and no settings from the environment', () => {
  for (const name of ['lib/family.ts', 'app/FamilySection.tsx', 'app/page.tsx']) {
    const code = codeOnly(name).toLowerCase();
    const codeForPassword = withoutTheApprovedSentence(name, codeOnly(name)).toLowerCase();
    for (const word of ['passcode', 'password', 'api_key', 'apikey', 'process.env']) {
      const searched = word === 'password' ? codeForPassword : code;
      assert.equal(searched.includes(word), false, `${name} holds "${word}"`);
    }
  }
});

test('the guard still refuses "password" outside the one approved sentence (made-up page text)', () => {
  const sentence = 'If you sign up, Clerk&apos;s window asks for an email address and a\n          password, and what you type there goes to Clerk.';
  // Only the sentence: nothing left to refuse.
  assert.equal(withoutTheApprovedSentence('app/page.tsx', `<p>${sentence}</p>`).toLowerCase().includes('password'), false);
  // The sentence and a made-up line of code: still refused.
  assert.equal(withoutTheApprovedSentence('app/page.tsx', `<p>${sentence}</p> const password = 1;`).toLowerCase().includes('password'), true);
  // The sentence twice: the second one is still refused.
  assert.equal(withoutTheApprovedSentence('app/page.tsx', `${sentence} ${sentence}`).toLowerCase().includes('password'), true);
  // A changed sentence is not the approved one: still refused.
  assert.equal(withoutTheApprovedSentence('app/page.tsx', sentence.replace('an email address', 'a name')).toLowerCase().includes('password'), true);
  // Any other file gets no exception at all.
  assert.equal(withoutTheApprovedSentence('lib/made-up.ts', sentence).toLowerCase().includes('password'), true);
});

test('lib/family.ts loads no other running code (type-only imports)', () => {
  const imports = codeOnly('lib/family.ts').match(/^import .*$/gm) ?? [];
  assert.ok(imports.length > 0);
  for (const line of imports) assert.match(line, /^import type /);
});

// Changed in Task 11, try 1. This test expected app/page.tsx itself to
// hold "<FamilySection />" with nothing handed to it. The family section
// is now shown by app/BackpackApp.tsx, which hands it the family (see the
// note above the storage tests). The test still checks that the home page
// shows the name and the family section. That the section really is on
// screen is checked in tests/browser_check.py.
test('the home page still shows "Backpack Brief" and shows the family section', () => {
  const page = read('app/page.tsx');
  assert.match(page, /Backpack Brief/);
  assert.match(page, /import BackpackApp from ["']\.\/BackpackApp["']/);
  assert.match(page, /<BackpackApp\s*\/>/);
  const app = codeOnly('app/BackpackApp.tsx');
  assert.match(app, /import FamilySection from ["']\.\/FamilySection["']/);
  assert.match(app, /<FamilySection\s/);
});

test('the family section does not build ahead: no sample button, no paste form, no clear button', () => {
  const code = read('app/FamilySection.tsx') + read('app/page.tsx');
  for (const word of ['Load sample newsletters', 'Clear the app', 'textarea', 'sample-results']) {
    assert.equal(code.includes(word), false, word);
  }
});

test('no test in this file made a network request', () => {
  assert.equal(realFetchCalls, 0);
});
