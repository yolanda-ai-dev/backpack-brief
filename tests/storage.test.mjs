// Free tests for Task 9: save and load in the browser (lib/storage.ts).
//
// The task's Done means:
// 1. Save a family, items, and one checkmark, then load: all three come
//    back the same.
// 2. Loading when nothing was ever saved gives an empty family and an
//    empty list, with no error.
// 3. Loading when the saved text is damaged gives an empty start, with
//    no crash.
// 4. A search of the code finds no call to a database or to a server
//    for saving.
// 5. The passcode is never written to browser storage.
//
// Most tests use a small made-up family and made-up items written here,
// not the saved samples, so an answer typed into the code would show.
//
// These tests use a stand-in for the browser's storage. They call no AI,
// use no network, and open no .env file.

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

const storage = await import('../lib/storage.ts');
const { saveData, loadData, emptyData, STORAGE_KEY } = storage;

// ---------- Helpers ----------

// A stand-in for the browser's storage. It keeps text under names, as the
// real one does, and remembers every write.
function standInStore() {
  const kept = new Map();
  const writes = [];
  return {
    kept,
    writes,
    getItem: (key) => (kept.has(key) ? kept.get(key) : null),
    setItem: (key, value) => {
      writes.push([key, value]);
      kept.set(key, String(value));
    },
  };
}

// One made-up item in the joined shape (lib/item.ts, plus child tags and
// conflicts).
function madeUpItem(id, more = {}) {
  return {
    id,
    title: `Thing ${id}`,
    date: '2031-03-04',
    endDate: null,
    startTime: null,
    endTime: null,
    kind: 'event',
    actionNeeded: false,
    source: 'Birch Hill School',
    forWhom: 'all',
    onlyIf: false,
    onlyIfCondition: null,
    originalSentence: `The sentence for ${id}.`,
    childNames: ['Noor'],
    notApplicable: false,
    conflictsWith: [],
    ...more,
  };
}

// A made-up family, district list, items and one checkmark.
function madeUpData() {
  return {
    children: [
      { name: 'Noor', grade: 'K', school: 'Birch Hill School', color: '#112233' },
      { name: 'Tomas', grade: '11', school: 'Lakeside High', color: '#445566' },
    ],
    districtSources: ['Area Q Schools'],
    items: [
      madeUpItem('birch-01', {
        startTime: '17:00',
        endTime: '18:15',
        conflictsWith: ['lake-01'],
      }),
      madeUpItem('lake-01', {
        source: 'Lakeside High',
        startTime: '17:30',
        childNames: ['Tomas'],
        conflictsWith: ['birch-01'],
      }),
      madeUpItem('birch-02', {
        kind: 'deadline',
        actionNeeded: true,
        date: '2031-03-07',
        forWhom: ['K', '1'],
        title: 'Form and $5 "due" — bring it',
      }),
      madeUpItem('area-01', {
        source: 'Area Q Schools',
        kind: 'reminder',
        date: null,
        onlyIf: true,
        onlyIfCondition: 'it rains',
        childNames: [],
        notApplicable: true,
      }),
      madeUpItem('lake-02', {
        source: 'Lakeside High',
        endDate: '2031-03-06',
        childNames: ['Tomas'],
      }),
    ],
    checkedIds: ['birch-02'],
  };
}

const EMPTY = { children: [], districtSources: [], items: [], checkedIds: [] };

// The code of lib/storage.ts with its comments taken out, so a word in a
// comment does not count as code.
function codeWithoutComments() {
  return read('lib/storage.ts')
    .split('\n')
    .map((line) => line.replace(/\/\/.*$/, ''))
    .join('\n');
}

// Run a function with a made-up "window" in place, then put things back.
function withWindow(fakeWindow, run) {
  const had = Object.prototype.hasOwnProperty.call(globalThis, 'window');
  const before = globalThis.window;
  globalThis.window = fakeWindow;
  try {
    return run();
  } finally {
    if (had) globalThis.window = before;
    else delete globalThis.window;
  }
}

// ---------- Done means 1: save, then load, all the same ----------

test('saving a made-up family, items and one checkmark says it worked', () => {
  const store = standInStore();
  assert.equal(saveData(madeUpData(), store), true);
});

test('the made-up family comes back the same', () => {
  const store = standInStore();
  saveData(madeUpData(), store);
  assert.deepEqual(loadData(store).children, madeUpData().children);
});

test('the made-up items come back the same, field by field', () => {
  const store = standInStore();
  saveData(madeUpData(), store);
  assert.deepEqual(loadData(store).items, madeUpData().items);
});

test('the one checkmark comes back the same', () => {
  const store = standInStore();
  saveData(madeUpData(), store);
  assert.deepEqual(loadData(store).checkedIds, ['birch-02']);
});

test('the district list comes back the same', () => {
  const store = standInStore();
  saveData(madeUpData(), store);
  assert.deepEqual(loadData(store).districtSources, ['Area Q Schools']);
});

test('everything that was saved comes back, and nothing more', () => {
  const store = standInStore();
  saveData(madeUpData(), store);
  assert.deepEqual(loadData(store), madeUpData());
});

test('an item with no date still has no date after loading', () => {
  const store = standInStore();
  saveData(madeUpData(), store);
  const back = loadData(store).items.find((item) => item.id === 'area-01');
  assert.equal(back.date, null);
  assert.equal(back.onlyIf, true);
  assert.equal(back.onlyIfCondition, 'it rains');
});

test('the order of the items and of the children is kept', () => {
  const store = standInStore();
  saveData(madeUpData(), store);
  const back = loadData(store);
  assert.deepEqual(
    back.items.map((item) => item.id),
    ['birch-01', 'lake-01', 'birch-02', 'area-01', 'lake-02'],
  );
  assert.deepEqual(back.children.map((child) => child.name), ['Noor', 'Tomas']);
});

test('a different family gives a different result (nothing is typed in)', () => {
  const store = standInStore();
  const other = madeUpData();
  other.children = [{ name: 'Ines', grade: '5', school: 'Oak Lane', color: '#000000' }];
  other.items = [madeUpItem('oak-09', { source: 'Oak Lane', childNames: ['Ines'] })];
  other.checkedIds = [];
  other.districtSources = [];
  saveData(other, store);
  assert.deepEqual(loadData(store), other);
});

test('saving twice keeps only the second save', () => {
  const store = standInStore();
  saveData(madeUpData(), store);
  const second = madeUpData();
  second.checkedIds = ['birch-02', 'birch-01'];
  second.items = second.items.slice(0, 2);
  saveData(second, store);
  assert.deepEqual(loadData(store), second);
});

test('unchecking the item and saving again gives no checkmark', () => {
  const store = standInStore();
  saveData(madeUpData(), store);
  saveData({ ...madeUpData(), checkedIds: [] }, store);
  assert.deepEqual(loadData(store).checkedIds, []);
});

test('loading twice gives the same result both times', () => {
  const store = standInStore();
  saveData(madeUpData(), store);
  assert.deepEqual(loadData(store), loadData(store));
});

test('loading does not write anything', () => {
  const store = standInStore();
  saveData(madeUpData(), store);
  const writesBefore = store.writes.length;
  loadData(store);
  assert.equal(store.writes.length, writesBefore);
});

test('saving does not change the data it was given', () => {
  const store = standInStore();
  const data = madeUpData();
  saveData(data, store);
  assert.deepEqual(data, madeUpData());
});

test('the saved sample family, items and one checkmark also come back the same', () => {
  const sample = JSON.parse(read('samples/sample-results.json'));
  const data = {
    children: sample.children,
    districtSources: sample.districtSources,
    items: sample.items,
    checkedIds: [sample.items[3].id],
  };
  const store = standInStore();
  assert.equal(saveData(data, store), true);
  assert.deepEqual(loadData(store), data);
});

test('with a made-up browser window, save and load use its storage', () => {
  const store = standInStore();
  withWindow({ localStorage: store }, () => {
    assert.equal(saveData(madeUpData()), true);
    assert.deepEqual(loadData(), madeUpData());
  });
  assert.equal(store.writes.length, 1);
  assert.equal(store.writes[0][0], STORAGE_KEY);
});

// ---------- Done means 2: nothing was ever saved ----------

test('loading when nothing was ever saved gives an empty family and an empty list', () => {
  const store = standInStore();
  const back = loadData(store);
  assert.deepEqual(back.children, []);
  assert.deepEqual(back.items, []);
  assert.deepEqual(back.checkedIds, []);
  assert.deepEqual(back, EMPTY);
});

test('loading when nothing was ever saved does not throw', () => {
  assert.doesNotThrow(() => loadData(standInStore()));
});

test('with no browser at all, loading gives an empty start and does not throw', () => {
  assert.equal(typeof globalThis.window, 'undefined');
  assert.deepEqual(loadData(), EMPTY);
});

test('with no browser at all, saving says it did not work and does not throw', () => {
  assert.equal(saveData(madeUpData()), false);
});

test('with a store given as null, loading is empty and saving says no', () => {
  assert.deepEqual(loadData(null), EMPTY);
  assert.equal(saveData(madeUpData(), null), false);
});

test('text saved under another name is not read as the app\'s data', () => {
  const store = standInStore();
  store.kept.set('some-other-name', JSON.stringify(madeUpData()));
  assert.deepEqual(loadData(store), EMPTY);
});

test('an empty start is a new object each time', () => {
  const first = emptyData();
  first.children.push({ name: 'X', grade: '1', school: 'Y', color: '#fff' });
  first.items.push(madeUpItem('x-1'));
  assert.deepEqual(emptyData(), EMPTY);
  assert.deepEqual(loadData(standInStore()), EMPTY);
});

// ---------- Done means 3: the saved text is damaged ----------

const good = () => JSON.stringify(madeUpData());

const damagedTexts = [
  ['cut off in the middle', good().slice(0, 120)],
  ['cut off one letter before the end', good().slice(0, -1)],
  ['plain words', 'this is not saved data'],
  ['empty text', ''],
  ['only spaces', '   '],
  ['the word null', 'null'],
  ['the word undefined', 'undefined'],
  ['a number', '42'],
  ['the word true', 'true'],
  ['a bare list', '[]'],
  ['a bare text', '"hello"'],
  ['an empty object', '{}'],
  ['a web page', '<html><body>oops</body></html>'],
  ['the family is not a list', JSON.stringify({ ...madeUpData(), children: 'Noor' })],
  ['the family is missing', JSON.stringify({ ...madeUpData(), children: undefined })],
  ['the family is null', JSON.stringify({ ...madeUpData(), children: null })],
  ['a child is a number', JSON.stringify({ ...madeUpData(), children: [7] })],
  ['a child is null', JSON.stringify({ ...madeUpData(), children: [null] })],
  ['a child has no name', JSON.stringify({ ...madeUpData(), children: [{ grade: '2', school: 'S', color: '#000' }] })],
  ['a child has a number for a color', JSON.stringify({ ...madeUpData(), children: [{ name: 'N', grade: '2', school: 'S', color: 5 }] })],
  ['the items are not a list', JSON.stringify({ ...madeUpData(), items: { a: 1 } })],
  ['the items are missing', JSON.stringify({ ...madeUpData(), items: undefined })],
  ['an item is null', JSON.stringify({ ...madeUpData(), items: [null] })],
  ['an item is a text', JSON.stringify({ ...madeUpData(), items: ['birch-01'] })],
  ['an item has no id', JSON.stringify({ ...madeUpData(), items: [{ ...madeUpItem('z'), id: undefined }] })],
  ['an item has no original sentence', JSON.stringify({ ...madeUpData(), items: [{ ...madeUpItem('z'), originalSentence: undefined }] })],
  ['the checkmarks are not a list', JSON.stringify({ ...madeUpData(), checkedIds: 'birch-02' })],
  ['the checkmarks are missing', JSON.stringify({ ...madeUpData(), checkedIds: undefined })],
  ['a checkmark is a number', JSON.stringify({ ...madeUpData(), checkedIds: [3] })],
  ['the district list is a text', JSON.stringify({ ...madeUpData(), districtSources: 'Area Q Schools' })],
  ['a very long run of brackets', '['.repeat(5000)],
];

for (const [what, text] of damagedTexts) {
  test(`damaged saved text (${what}) gives an empty start and does not crash`, () => {
    const store = standInStore();
    store.kept.set(STORAGE_KEY, text);
    let back;
    assert.doesNotThrow(() => {
      back = loadData(store);
    });
    assert.deepEqual(back, EMPTY);
  });
}

test('a storage that refuses to be read gives an empty start and does not crash', () => {
  const store = {
    getItem: () => {
      throw new Error('the browser refused the read');
    },
    setItem: () => {},
  };
  let back;
  assert.doesNotThrow(() => {
    back = loadData(store);
  });
  assert.deepEqual(back, EMPTY);
});

test('a storage that is full makes saving say no, and does not crash', () => {
  const store = {
    getItem: () => null,
    setItem: () => {
      throw new Error('the storage is full');
    },
  };
  let answer;
  assert.doesNotThrow(() => {
    answer = saveData(madeUpData(), store);
  });
  assert.equal(answer, false);
});

test('a browser window that refuses its storage gives an empty start and does not crash', () => {
  const fakeWindow = {
    get localStorage() {
      throw new Error('storage is switched off');
    },
  };
  withWindow(fakeWindow, () => {
    assert.deepEqual(loadData(), EMPTY);
    assert.equal(saveData(madeUpData()), false);
  });
});

test('after damaged text, a new save works and loads again', () => {
  const store = standInStore();
  store.kept.set(STORAGE_KEY, '{damaged');
  assert.deepEqual(loadData(store), EMPTY);
  assert.equal(saveData(madeUpData(), store), true);
  assert.deepEqual(loadData(store), madeUpData());
});

// ---------- Done means 4: no database and no server ----------

const SERVER_AND_DATABASE_WORDS = [
  'fetch',
  'XMLHttpRequest',
  'axios',
  'sendBeacon',
  'WebSocket',
  'EventSource',
  'http://',
  'https://',
  'indexedDB',
  'openDatabase',
  'DATABASE_URL',
  'supabase',
  'postgres',
  'mongo',
  'sqlite',
  'prisma',
  'use server',
  'process.env',
  'node:http',
  'node:net',
  'node:fs',
  'child_process',
  'require(',
];

for (const word of SERVER_AND_DATABASE_WORDS) {
  test(`lib/storage.ts has no "${word}" in its code`, () => {
    assert.equal(codeWithoutComments().toLowerCase().includes(word.toLowerCase()), false);
  });
}

test('lib/storage.ts imports types only, so it loads no other running code', () => {
  const importLines = codeWithoutComments()
    .split('\n')
    .filter((line) => /^\s*import\b/.test(line) || /\bimport\s*\(/.test(line));
  assert.ok(importLines.length > 0);
  for (const line of importLines) {
    assert.match(line, /^\s*import type \{/);
  }
});

test('the only storage lib/storage.ts names is the browser\'s localStorage', () => {
  const code = codeWithoutComments();
  assert.match(code, /window\.localStorage/);
  assert.equal(/sessionStorage|document\.cookie|caches\b/.test(code), false);
});

test('saving talks to the storage once, with one write and no read', () => {
  let reads = 0;
  const store = standInStore();
  const counted = {
    getItem: (key) => {
      reads += 1;
      return store.getItem(key);
    },
    setItem: store.setItem,
  };
  saveData(madeUpData(), counted);
  assert.equal(store.writes.length, 1);
  assert.equal(reads, 0);
});

test('saving and loading return at once, not a promise', () => {
  const store = standInStore();
  assert.equal(saveData(madeUpData(), store), true);
  assert.equal(typeof loadData(store).then, 'undefined');
});

// ---------- Done means 5: the passcode is never written ----------

test('a passcode handed to saveData by mistake is not written', () => {
  const store = standInStore();
  const madeUpPasscode = 'made-up-word-7391';
  saveData({ ...madeUpData(), passcode: madeUpPasscode, PASTE_PASSCODE: madeUpPasscode }, store);
  const everythingWritten = JSON.stringify(store.writes);
  assert.equal(everythingWritten.includes(madeUpPasscode), false);
  assert.equal(everythingWritten.toLowerCase().includes('passcode'), false);
});

test('the saved text holds exactly the four parts and no other', () => {
  const store = standInStore();
  saveData({ ...madeUpData(), anythingElse: 'x' }, store);
  const saved = JSON.parse(store.kept.get(STORAGE_KEY));
  assert.deepEqual(Object.keys(saved).sort(), ['checkedIds', 'children', 'districtSources', 'items']);
});

test('saving writes under one name only, the one the code exports', () => {
  const store = standInStore();
  saveData(madeUpData(), store);
  saveData(madeUpData(), store);
  assert.deepEqual([...store.kept.keys()], [STORAGE_KEY]);
  assert.equal(typeof STORAGE_KEY, 'string');
  assert.ok(STORAGE_KEY.length > 0);
});

test('the name the data is saved under does not mention a passcode or a key', () => {
  assert.equal(/pass|code|secret|key|token/i.test(STORAGE_KEY), false);
});

test('the code of lib/storage.ts never mentions a passcode or a key setting', () => {
  const code = codeWithoutComments();
  assert.equal(/passcode|password|PASTE_PASSCODE|ANTHROPIC|api[_-]?key/i.test(code), false);
});

test('a passcode already in the saved text is not handed back by loadData', () => {
  const store = standInStore();
  store.kept.set(STORAGE_KEY, JSON.stringify({ ...madeUpData(), passcode: 'made-up-word-7391' }));
  const back = loadData(store);
  assert.deepEqual(Object.keys(back).sort(), ['checkedIds', 'children', 'districtSources', 'items']);
});

test('no page or other app file writes to browser storage on its own yet', () => {
  // Task 9 adds lib/storage.ts only. No file under app/ should name the
  // browser's storage at this point; later tasks go through lib/storage.ts.
  for (const name of ['app/page.tsx', 'app/layout.tsx']) {
    const text = read(name);
    assert.equal(/localStorage|sessionStorage|document\.cookie/.test(text), false, name);
  }
});

// ---------- No network in any of the above ----------

test('no test in this file made a network request', () => {
  assert.equal(realFetchCalls, 0);
});
