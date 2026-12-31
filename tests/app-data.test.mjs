// Free tests for Task 11: what the page does with the saved data when
// the samples are loaded and when the family changes (lib/appData.ts),
// and a search of the code behind the "Load sample newsletters" button.
//
// The task's Done means these tests help with:
// 1. The page has a button with the exact words "Load sample newsletters".
// 5. The January 13 early release appears once.
// 6. The family list shows Lily and Ava after the click.
// 7. The click works with no ANTHROPIC_API_KEY set, and sends no request
//    to the paste route.
// 8. Clicking twice gives the same items as clicking once.
//
// The owner's rulings for this task (work/status.md, "Approved by the
// owner", December 28, 2026):
// - Choice (a): tags, "Not applicable" marks and conflicts are worked out
//   again from the items and the family whenever the family changes, by
//   the plain code that already exists. Never typed in, never from the AI.
// - samples/sample-results.json does not change. If its stored tags and
//   conflicts are no longer needed, the page ignores them.
// - Removing a child never deletes an item. The item stays, its tag goes.
// - "Load sample newsletters" replaces the family and the items with the
//   samples. If something is already saved, it asks first.
//
// What is on screen is checked in a real browser by
// tests/browser_check.py.
//
// Most tests use a made-up family (Juno, Milo) at made-up schools, so an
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

// The free tests run with no AI key at all.
delete process.env.ANTHROPIC_API_KEY;

const { dataFromSamples, withFamily, workOutAgain, hasSomethingSaved } = await import(
  '../lib/appData.ts'
);
const { joinSteps } = await import('../lib/joinSteps.ts');
const { saveData, loadData, emptyData } = await import('../lib/storage.ts');

// ---------- Helpers ----------

const sampleFile = () => JSON.parse(read('samples/sample-results.json'));

// The code of a file with its comments taken out.
function codeOnly(name) {
  return read(name)
    .replace(/\/\*[\s\S]*?\*\//g, '')
    .replace(/^\s*\/\/.*$/gm, '');
}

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

// A made-up family.
const juno = () => ({ name: 'Juno', grade: 'K', school: 'Birch Lane School', color: '#0F766E' });
const milo = () => ({ name: 'Milo', grade: '5', school: 'Stone Bridge School', color: '#1D4ED8' });
const DISTRICT = 'Area Q Schools';

// A made-up item as the AI would return it: no tags, no marks.
function rawItem(fields) {
  return {
    id: 'made-up',
    title: 'Made-up item',
    date: null,
    endDate: null,
    startTime: null,
    endTime: null,
    kind: 'event',
    actionNeeded: false,
    source: 'Birch Lane School',
    forWhom: 'all',
    onlyIf: false,
    onlyIfCondition: null,
    originalSentence: 'A made-up sentence.',
    ...fields,
  };
}

// Six made-up items:
//   a  Juno's school, evening          -> Juno, clashes with b
//   b  Milo's school, same evening     -> Milo, clashes with a
//   c  the district, for everyone      -> Juno and Milo
//   d  Milo's school, 6th grade only   -> for no child
//   e  Juno's school, kindergarten     -> Juno, no date
//   f  a school no child attends       -> for no child
const madeUpItems = () => [
  rawItem({ id: 'a', title: 'Kite evening in the yard', date: '2031-05-08', startTime: '18:00',
            source: 'Birch Lane School', originalSentence: 'Kite evening is at 6 PM.' }),
  rawItem({ id: 'b', title: 'Robot show in the hall', date: '2031-05-08', startTime: '18:30',
            source: 'Stone Bridge School', originalSentence: 'The robot show starts at 6:30 PM.' }),
  rawItem({ id: 'c', title: 'Area book swap', date: '2031-05-09', source: DISTRICT,
            originalSentence: 'The book swap is for every school.' }),
  rawItem({ id: 'd', title: 'Sixth grade camp meeting', date: '2031-05-10', forWhom: ['6'],
            source: 'Stone Bridge School', originalSentence: 'Sixth grade families meet about camp.' }),
  rawItem({ id: 'e', title: 'Bring a water bottle', forWhom: ['K'], kind: 'reminder',
            source: 'Birch Lane School', originalSentence: 'Kindergarten: bring a water bottle.' }),
  rawItem({ id: 'f', title: 'Far Meadow bake sale', date: '2031-05-07',
            source: 'Far Meadow School', originalSentence: 'The bake sale is on Wednesday.' }),
];

// What is saved for the made-up family, worked out by the plain code.
function madeUpData(children = [juno(), milo()]) {
  return {
    children,
    districtSources: [DISTRICT],
    items: joinSteps(madeUpItems(), children, [DISTRICT]),
    checkedIds: ['a'],
  };
}

const byId = (data, id) => data.items.find((item) => item.id === id);

// One line per item: who it is for, the mark, and what it clashes with.
const worked = (data) =>
  data.items.map((item) => ({
    id: item.id,
    childNames: item.childNames,
    notApplicable: item.notApplicable,
    conflictsWith: item.conflictsWith,
  }));

// An item without the three parts that are worked out.
function withoutWorkedParts(item) {
  const copy = { ...item };
  delete copy.childNames;
  delete copy.notApplicable;
  delete copy.conflictsWith;
  return copy;
}

// ---------- Loading the samples ----------

test('loading the samples gives the four saved parts and nothing else', () => {
  const data = dataFromSamples(sampleFile());
  assert.deepEqual(Object.keys(data).sort(), ['checkedIds', 'children', 'districtSources', 'items']);
});

test('after loading the samples the family is Lily and Ava, as in the sample file (Done means 6)', () => {
  const data = dataFromSamples(sampleFile());
  assert.deepEqual(data.children, sampleFile().children);
  assert.deepEqual(data.children.map((child) => child.name), ['Lily', 'Ava']);
});

test('after loading the samples the district list is the one in the sample file', () => {
  assert.deepEqual(dataFromSamples(sampleFile()).districtSources, sampleFile().districtSources);
});

test('after loading the samples there are 27 items, each id once', () => {
  const data = dataFromSamples(sampleFile());
  assert.equal(data.items.length, 27);
  assert.equal(new Set(data.items.map((item) => item.id)).size, 27);
});

test('loading the samples keeps every item of the file, in the same order, with every field it was read with', () => {
  const file = sampleFile();
  const data = dataFromSamples(file);
  assert.deepEqual(data.items.map(withoutWorkedParts), file.items.map(withoutWorkedParts));
});

test('as built: loading the samples starts with no checkmarks', () => {
  assert.deepEqual(dataFromSamples(sampleFile()).checkedIds, []);
});

test('loading the samples twice gives exactly the same data (Done means 8)', () => {
  const once = dataFromSamples(sampleFile());
  const file = sampleFile();
  dataFromSamples(file);
  const twice = dataFromSamples(file);
  assert.deepEqual(twice, once);
  assert.equal(JSON.stringify(twice), JSON.stringify(once));
});

test('loading the samples over the loaded samples changes nothing and doubles nothing (Done means 8)', () => {
  const store = fakeStore();
  saveData(dataFromSamples(sampleFile()), store);
  const afterOne = store.getItem('backpack-brief-data');
  // The second click replaces what is saved. It never adds to it.
  saveData(dataFromSamples(sampleFile()), store);
  assert.equal(store.getItem('backpack-brief-data'), afterOne);
  assert.equal(loadData(store).items.length, 27);
  assert.equal(loadData(store).children.length, 2);
});

test('loading the samples does not change the sample file object it was given', () => {
  const file = sampleFile();
  const before = JSON.stringify(file);
  const data = dataFromSamples(file);
  data.children[0].name = 'Changed';
  data.districtSources.push('Changed');
  assert.equal(JSON.stringify(file), before);
});

test('the loaded samples save and load back the same (Done means 9, the plain-code part)', () => {
  const store = fakeStore();
  const data = dataFromSamples(sampleFile());
  assert.equal(saveData(data, store), true);
  assert.deepEqual(loadData(store), data);
});

test('trap 2: after loading the samples one early release is on January 13, with the 12:15 time (Done means 5)', () => {
  const early = dataFromSamples(sampleFile()).items.filter(
    (item) => item.date === '2027-01-13' && /early release/i.test(item.title),
  );
  assert.equal(early.length, 1);
  assert.equal(early[0].startTime, '12:15');
  assert.equal(early[0].source, 'Maple Grove Elementary');
});

test('after loading the samples, Family Math Night and the Winter Band Concert clash with each other and nothing else does', () => {
  const data = dataFromSamples(sampleFile());
  const inConflict = data.items.filter((item) => item.conflictsWith.length > 0);
  assert.deepEqual(inConflict.map((item) => item.title).sort(), [
    'Family Math Night in the cafeteria',
    'Winter Band Concert in the gym',
  ]);
});

test('after loading the samples, the two items for no child are marked not applicable (trap 6)', () => {
  const data = dataFromSamples(sampleFile());
  assert.deepEqual(
    data.items.filter((item) => item.notApplicable).map((item) => item.title).sort(),
    ['High School Information Night', 'Kindergarten registration for next fall opens'],
  );
});

// ---------- The stored tags in the sample file are not trusted ----------

test('the tags, marks and conflicts are worked out by the plain code: the result equals joinSteps on the sample items', () => {
  const file = sampleFile();
  assert.deepEqual(
    dataFromSamples(file).items,
    joinSteps(file.items, file.children, file.districtSources),
  );
});

test('with every stored tag, mark and conflict in a copy of the sample file spoiled, the result is the same', () => {
  const spoiled = sampleFile();
  for (const item of spoiled.items) {
    item.childNames = ['Somebody Else'];
    item.notApplicable = !item.notApplicable;
    item.conflictsWith = ['not-a-real-id'];
  }
  assert.deepEqual(dataFromSamples(spoiled), dataFromSamples(sampleFile()));
});

test('with every stored tag, mark and conflict in a copy of the sample file taken out, the result is the same', () => {
  const bare = sampleFile();
  bare.items = bare.items.map(withoutWorkedParts);
  assert.deepEqual(dataFromSamples(bare), dataFromSamples(sampleFile()));
});

test('a made-up sample file with another family gets that family\'s tags, so nothing is typed in', () => {
  const data = dataFromSamples({
    children: [juno(), milo()],
    districtSources: [DISTRICT],
    items: madeUpItems(),
  });
  assert.deepEqual(worked(data), [
    { id: 'a', childNames: ['Juno'], notApplicable: false, conflictsWith: ['b'] },
    { id: 'b', childNames: ['Milo'], notApplicable: false, conflictsWith: ['a'] },
    { id: 'c', childNames: ['Juno', 'Milo'], notApplicable: false, conflictsWith: [] },
    { id: 'd', childNames: [], notApplicable: true, conflictsWith: [] },
    { id: 'e', childNames: ['Juno'], notApplicable: false, conflictsWith: [] },
    { id: 'f', childNames: [], notApplicable: true, conflictsWith: [] },
  ]);
});

// ---------- The family changes: choice (a) ----------

test('removing a child deletes no item: the same ids come back in the same order', () => {
  const data = madeUpData();
  const after = withFamily(data, [juno()]);
  assert.deepEqual(after.items.map((item) => item.id), ['a', 'b', 'c', 'd', 'e', 'f']);
});

test('removing a child: the item stays and its tag goes', () => {
  const after = withFamily(madeUpData(), [juno()]);
  assert.deepEqual(byId(after, 'b').childNames, []);
  assert.equal(byId(after, 'b').notApplicable, true);
  assert.equal(byId(after, 'b').title, 'Robot show in the hall');
});

test('removing a child takes that child\'s name off an item both children had', () => {
  const after = withFamily(madeUpData(), [juno()]);
  assert.deepEqual(byId(after, 'c').childNames, ['Juno']);
  assert.equal(byId(after, 'c').notApplicable, false);
});

test('removing a child takes the conflict away from both items (a family with one child has no conflicts)', () => {
  const before = madeUpData();
  assert.deepEqual(byId(before, 'a').conflictsWith, ['b']);
  const after = withFamily(before, [juno()]);
  for (const item of after.items) assert.deepEqual(item.conflictsWith, [], item.id);
});

test('removing every child deletes no item: all six stay, all marked not applicable, none tagged', () => {
  const after = withFamily(madeUpData(), []);
  assert.equal(after.items.length, 6);
  for (const item of after.items) {
    assert.deepEqual(item.childNames, [], item.id);
    assert.equal(item.notApplicable, true, item.id);
    assert.deepEqual(item.conflictsWith, [], item.id);
  }
});

test('adding the removed child back gives the first result again', () => {
  const first = madeUpData();
  const back = withFamily(withFamily(first, [juno()]), [juno(), milo()]);
  assert.deepEqual(back, first);
});

test('changing a child\'s grade moves the tag and the mark', () => {
  const sixth = { ...milo(), grade: '6' };
  const after = withFamily(madeUpData(), [juno(), sixth]);
  assert.deepEqual(byId(after, 'd').childNames, ['Milo']);
  assert.equal(byId(after, 'd').notApplicable, false);
  // Kindergarten only: still Juno's alone.
  assert.deepEqual(byId(after, 'e').childNames, ['Juno']);
});

test('changing a child\'s school moves the tags and takes the conflict away', () => {
  const moved = { ...milo(), school: 'Far Meadow School' };
  const after = withFamily(madeUpData(), [juno(), moved]);
  assert.deepEqual(byId(after, 'f').childNames, ['Milo']);
  assert.equal(byId(after, 'f').notApplicable, false);
  assert.deepEqual(byId(after, 'b').childNames, []);
  assert.equal(byId(after, 'b').notApplicable, true);
  assert.deepEqual(byId(after, 'a').conflictsWith, []);
});

test('adding a child at a school that had no child gives that school\'s item a tag', () => {
  const zed = { name: 'Zed', grade: '3', school: 'Far Meadow School', color: '#15803D' };
  const after = withFamily(madeUpData(), [juno(), milo(), zed]);
  assert.deepEqual(byId(after, 'f').childNames, ['Zed']);
  assert.deepEqual(byId(after, 'c').childNames, ['Juno', 'Milo', 'Zed']);
});

test('a family change leaves every other field of every item exactly as it was', () => {
  const before = madeUpData();
  const after = withFamily(before, [juno()]);
  assert.deepEqual(after.items.map(withoutWorkedParts), before.items.map(withoutWorkedParts));
});

test('a family change keeps the district list and the checkmarks, and saves the new family', () => {
  const before = madeUpData();
  const after = withFamily(before, [juno()]);
  assert.deepEqual(after.districtSources, [DISTRICT]);
  assert.deepEqual(after.checkedIds, ['a']);
  assert.deepEqual(after.children, [juno()]);
  assert.deepEqual(Object.keys(after).sort(), ['checkedIds', 'children', 'districtSources', 'items']);
});

test('a family change does not change the data it was given', () => {
  const before = madeUpData();
  const text = JSON.stringify(before);
  withFamily(before, [juno()]);
  assert.equal(JSON.stringify(before), text);
});

test('tags are never carried over: wrong tags already on the saved items are replaced by worked-out ones', () => {
  const stale = madeUpData();
  for (const item of stale.items) {
    item.childNames = ['Somebody Else'];
    item.notApplicable = !item.notApplicable;
    item.conflictsWith = ['not-a-real-id'];
  }
  assert.deepEqual(withFamily(stale, [juno(), milo()]), madeUpData());
});

test('the same family and the same items always give the same result', () => {
  assert.deepEqual(withFamily(madeUpData(), [milo()]), withFamily(madeUpData(), [milo()]));
});

test('a family change that is saved loads back with the new tags and all the items', () => {
  const store = fakeStore();
  saveData(madeUpData(), store);
  saveData(withFamily(loadData(store), [juno()]), store);
  const back = loadData(store);
  assert.equal(back.items.length, 6);
  assert.deepEqual(byId(back, 'b').childNames, []);
  assert.deepEqual(back.checkedIds, ['a']);
});

// ---------- The family changes, with the sample items ----------

test('samples: removing Ava keeps all 27 items; the Winter Band Concert stays, with no tag and no conflict', () => {
  const data = dataFromSamples(sampleFile());
  const after = withFamily(data, data.children.filter((child) => child.name !== 'Ava'));
  assert.equal(after.items.length, 27);
  assert.deepEqual(after.items.map((item) => item.id), data.items.map((item) => item.id));
  const concert = after.items.find((item) => item.title === 'Winter Band Concert in the gym');
  assert.deepEqual(concert.childNames, []);
  assert.equal(concert.notApplicable, true);
  assert.deepEqual(concert.conflictsWith, []);
  const mathNight = after.items.find((item) => item.title === 'Family Math Night in the cafeteria');
  assert.deepEqual(mathNight.childNames, ['Lily']);
  assert.deepEqual(mathNight.conflictsWith, []);
});

test('samples: removing Ava leaves no item tagged Ava', () => {
  const data = dataFromSamples(sampleFile());
  const after = withFamily(data, data.children.filter((child) => child.name !== 'Ava'));
  for (const item of after.items) assert.equal(item.childNames.includes('Ava'), false, item.id);
});

test('samples: moving Ava to 8th grade tags High School Information Night and un-tags the 7th grade item', () => {
  const data = dataFromSamples(sampleFile());
  const children = data.children.map((child) => (child.name === 'Ava' ? { ...child, grade: '8' } : child));
  const after = withFamily(data, children);
  const night = after.items.find((item) => item.title === 'High School Information Night');
  assert.deepEqual(night.childNames, ['Ava']);
  assert.equal(night.notApplicable, false);
  const records = after.items.find((item) => /immunization/i.test(item.title));
  assert.deepEqual(records.childNames, []);
  assert.equal(records.notApplicable, true);
});

test('samples: removing Ava and adding her back gives the loaded samples again', () => {
  const data = dataFromSamples(sampleFile());
  const without = withFamily(data, [data.children[0]]);
  assert.deepEqual(withFamily(without, data.children), data);
});

// ---------- A damaged saved item (the Builder's safety net) ----------

// The app never saves such an item. lib/storage.ts lets it through on
// load, because it checks four text fields only.
const damagedItem = () => ({
  id: 'damaged',
  title: 'Made-up kite day',
  source: 'Stone Bridge School',
  originalSentence: 'Kite day is a made-up event.',
});

test('as built: with a damaged saved item, a family change does not stop, and no item is lost', () => {
  const before = { ...madeUpData(), items: [...madeUpData().items, damagedItem()] };
  // Milo stays. He is at the damaged item's school, so the tagging code
  // reaches the missing field. (With only Juno left it never does.)
  let after;
  assert.doesNotThrow(() => {
    after = withFamily(before, [milo()]);
  });
  assert.deepEqual(after.children, [milo()]);
  assert.equal(after.items.length, 7);
  assert.deepEqual(after.items.map((item) => item.id), before.items.map((item) => item.id));
});

test('workOutAgain on undamaged data gives the same as withFamily with the same family', () => {
  const data = madeUpData();
  assert.deepEqual(workOutAgain(data), withFamily(data, data.children));
});

// ---------- Does the button have to ask first? ----------

test('nothing saved: the button does not have to ask', () => {
  assert.equal(hasSomethingSaved(emptyData()), false);
});

test('one child saved, no items: the button asks first', () => {
  assert.equal(hasSomethingSaved({ ...emptyData(), children: [juno()] }), true);
});

test('one item saved, no child: the button asks first', () => {
  assert.equal(hasSomethingSaved({ ...emptyData(), items: madeUpData().items.slice(0, 1) }), true);
});

test('one checkmark or one district name saved: the button asks first', () => {
  assert.equal(hasSomethingSaved({ ...emptyData(), checkedIds: ['a'] }), true);
  assert.equal(hasSomethingSaved({ ...emptyData(), districtSources: [DISTRICT] }), true);
});

test('the loaded samples count as something saved, so a second click asks first', () => {
  assert.equal(hasSomethingSaved(dataFromSamples(sampleFile())), true);
});

// ---------- The code behind the button ----------

const CLICK_PATH = ['app/BackpackApp.tsx', 'app/WeekView.tsx', 'app/page.tsx', 'lib/appData.ts', 'lib/week.ts'];

test('the page code holds the exact words "Load sample newsletters" once, on a button (Done means 1)', () => {
  const code = codeOnly('app/BackpackApp.tsx');
  assert.equal(code.split('Load sample newsletters').length - 1, 1);
  assert.match(code, /<button[^>]*onClick=\{handleLoadClick\}[^>]*>\s*Load sample newsletters\s*<\/button>/);
});

test('the button reads the results saved ahead of time, samples/sample-results.json', () => {
  const code = codeOnly('app/BackpackApp.tsx');
  assert.match(code, /import sampleResults from ["']\.\.\/samples\/sample-results\.json["']/);
  assert.match(code, /dataFromSamples\(sampleResults/);
});

test('the code behind the button sends nothing to a server and never calls the AI (Done means 7)', () => {
  for (const name of CLICK_PATH) {
    const code = codeOnly(name);
    for (const word of [
      'fetch(',
      'XMLHttpRequest',
      'sendBeacon',
      'WebSocket',
      'EventSource',
      'http://',
      'https://',
      'use server',
      '/api/',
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

test('the code behind the button names no passcode, no key, and no settings from the environment (Done means 7)', () => {
  for (const name of CLICK_PATH) {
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

test('loading the samples works with no ANTHROPIC_API_KEY set and makes no network request (Done means 7)', () => {
  assert.equal(process.env.ANTHROPIC_API_KEY, undefined);
  const before = realFetchCalls;
  assert.equal(dataFromSamples(sampleFile()).items.length, 27);
  assert.equal(realFetchCalls, before);
});

test('lib/appData.ts loads only the plain-code steps that already exist', () => {
  const imports = (codeOnly('lib/appData.ts').match(/^import .*$/gm) ?? []).filter(
    (line) => !line.startsWith('import type '),
  );
  assert.deepEqual(imports.sort(), [
    'import { findConflicts } from "./conflicts.ts";',
    'import { joinSteps } from "./joinSteps.ts";',
    'import { tagItems } from "./childTags.ts";',
  ]);
});

test('lib/appData.ts holds no date and no name from the samples', () => {
  const code = codeOnly('lib/appData.ts');
  assert.doesNotMatch(code, /20\d\d/);
  for (const word of ['Lily', 'Ava', 'Maple Grove', 'Ridgeview', 'Cedar Valley', 'Math Night', 'Band Concert']) {
    assert.equal(code.includes(word), false, word);
  }
});

test('the page code holds no name from the sample family or the sample schools, and no date', () => {
  const code = codeOnly('app/BackpackApp.tsx');
  assert.doesNotMatch(code, /20\d\d/);
  for (const word of ['Lily', 'Ava', 'Maple Grove', 'Ridgeview', 'Cedar Valley', 'January']) {
    assert.equal(code.includes(word), false, word);
  }
});

test('the page uses withFamily for every family change, so tags are worked out again each time', () => {
  const code = codeOnly('app/BackpackApp.tsx');
  assert.match(code, /withFamily\(data, children\)/);
  assert.match(code, /onFamilyChange=\{handleFamilyChange\}/);
});

test('the question before replacing is on the page, with no browser pop-up', () => {
  const code = codeOnly('app/BackpackApp.tsx');
  assert.doesNotMatch(code, /confirm\(|alert\(|prompt\(/);
  assert.match(code, /Replace what is saved with the samples\?/);
  assert.match(code, /hasSomethingSaved\(data\)/);
});

// Changed in Task 12, try 1. Before, this was one test, "this task does
// not build ahead: no paste box, no clear button, no week arrows". It
// forbade five things in the page code: 'textarea', 'Clear the app',
// 'Previous week', 'Next week' and 'type="checkbox"'. Task 12 is the
// week arrows, so the two arrow words are now meant to be there. The
// one test became two: the first still forbids the three things that
// are not built yet, in the same files; the second says where the two
// arrow words may be, and that they are nowhere else.
//
// Renamed by the Tester in Task 16, try 1. Before, the first test was
// named "nothing is built ahead: no paste box, no clear button, no
// checkbox". Task 16 builds the checkbox, in the new file
// app/TodoSection.tsx, so "no checkbox is built" is no longer true of
// the page. What the test checks is unchanged: the same three texts are
// still forbidden in the same five files. Only its name now says what
// that means: the files behind the sample button and the week hold no
// checkbox. Where the checkbox is meant to be is checked in
// tests/todo-list.test.mjs.

test('nothing is built ahead: no paste box and no clear button; and the sample button and the week hold no checkbox', () => {
  const code = CLICK_PATH.map(codeOnly).join('\n');
  for (const word of ['textarea', 'Clear the app', 'type="checkbox"']) {
    assert.equal(code.includes(word), false, word);
  }
});

test('the week arrows of Task 12 are in the week view only, once each, and in no other page file', () => {
  const weekView = codeOnly('app/WeekView.tsx');
  assert.equal(weekView.split('Previous week').length - 1, 1);
  assert.equal(weekView.split('Next week').length - 1, 1);
  for (const name of [...CLICK_PATH.filter((file) => file !== 'app/WeekView.tsx'), 'app/FamilySection.tsx', 'lib/sampleSettings.ts', 'lib/storage.ts']) {
    const code = codeOnly(name);
    for (const word of ['Previous week', 'Next week']) {
      assert.equal(code.includes(word), false, `${name} holds "${word}"`);
    }
  }
});

test('no test in this file made a network request', () => {
  assert.equal(realFetchCalls, 0);
});
