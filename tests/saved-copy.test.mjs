// Free tests for Task 25: the server's rules for a saved copy, in plain
// code (lib/savedCopy.ts).
//
// The tests use stand-ins only:
//   - a made-up "who is signed in" function in place of the sign-in service,
//   - a made-up store kept in memory in place of the database,
//   - a made-up store that throws, for "the database does not answer",
//   - the two made-up user ids user_test_lily_parent and user_test_ava_parent.
//
// Only made-up data is used: Lily, Ava, Maple Grove Elementary,
// Ridgeview Middle School, Cedar Valley.
//
// These tests sign nobody in, reach no database, call no AI, use no
// network, and open no .env file.

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const read = (name) => readFileSync(path.join(root, name), 'utf8');
const source = read('lib/savedCopy.ts');

// Block the real network. Any real request is counted and refused.
let realFetchCalls = 0;
globalThis.fetch = async () => {
  realFetchCalls += 1;
  throw new Error('the real network is blocked in tests');
};

const { saveCopy, loadCopy, deleteCopy, MAX_SAVED_COPY_CHARS } = await import(
  '../lib/savedCopy.ts'
);
const { loadData, emptyData, STORAGE_KEY } = await import('../lib/storage.ts');

// ---------- The stand-ins ----------

const LILY_PARENT = 'user_test_lily_parent';
const AVA_PARENT = 'user_test_ava_parent';

// A made-up "who is signed in" function. It counts how often it is asked
// and writes 'who' into the list of events, so a test can see the order.
function signedInAs(userId, events = []) {
  const who = () => {
    who.asked += 1;
    events.push('who');
    return userId;
  };
  who.asked = 0;
  return who;
}

// A made-up store kept in memory: one text per user id. It remembers
// every call it gets.
function memoryStore(events = []) {
  const kept = new Map();
  const calls = [];
  return {
    kept,
    calls,
    async save(userId, data) {
      calls.push(['save', userId]);
      events.push('store.save');
      kept.set(userId, JSON.stringify(data));
    },
    async load(userId) {
      calls.push(['load', userId]);
      events.push('store.load');
      return kept.has(userId) ? JSON.parse(kept.get(userId)) : null;
    },
    async remove(userId) {
      calls.push(['remove', userId]);
      events.push('store.remove');
      const wasThere = kept.has(userId);
      kept.delete(userId); // this person's copy only
      return wasThere;
    },
  };
}

// What the memory store holds for one person, read back from its text.
const heldFor = (store, userId) =>
  store.kept.has(userId) ? JSON.parse(store.kept.get(userId)) : null;

// The words a failing store shouts. No answer may hold any of them.
const ERROR_TEXT =
  'MADE-UP-ERROR-TEXT-7731 could not reach made-up-host.invalid with secret word made-up-9942';
const ERROR_WORDS = ['MADE-UP', '7731', 'made-up-host', '9942', 'could not reach', 'secret'];

// Three made-up stores that fail, each in its own way.
const failingStores = {
  'throws at once': () => {
    const calls = [];
    const fail = (name) => () => {
      calls.push(name);
      throw new Error(ERROR_TEXT);
    };
    return { calls, save: fail('save'), load: fail('load'), remove: fail('remove') };
  },
  'fails a moment later': () => {
    const calls = [];
    const fail = (name) => async () => {
      calls.push(name);
      await null;
      throw new Error(ERROR_TEXT);
    };
    return { calls, save: fail('save'), load: fail('load'), remove: fail('remove') };
  },
  'throws plain text, not an Error': () => {
    const calls = [];
    const fail = (name) => async () => {
      calls.push(name);
      throw ERROR_TEXT;
    };
    return { calls, save: fail('save'), load: fail('load'), remove: fail('remove') };
  },
};

// ---------- Made-up data ----------

function madeUpItem(id, more = {}) {
  return {
    id,
    title: `Made-up thing ${id}`,
    date: '2031-03-04',
    endDate: null,
    startTime: null,
    endTime: null,
    kind: 'event',
    actionNeeded: false,
    source: 'Maple Grove Elementary',
    forWhom: 'all',
    onlyIf: false,
    onlyIfCondition: null,
    originalSentence: `The made-up sentence for ${id}.`,
    childNames: ['Lily'],
    notApplicable: false,
    conflictsWith: [],
    ...more,
  };
}

// The copy of Lily's parent: one child, three items, one checkmark.
function lilyCopy() {
  return {
    children: [
      { name: 'Lily', grade: '2', school: 'Maple Grove Elementary', color: '#0F766E' },
    ],
    districtSources: ['Cedar Valley'],
    items: [
      madeUpItem('maple-01', { startTime: '17:00', endTime: '18:00' }),
      madeUpItem('maple-02', { kind: 'deadline', actionNeeded: true, date: '2031-03-07' }),
      madeUpItem('cedar-01', { source: 'Cedar Valley', kind: 'reminder' }),
    ],
    checkedIds: ['maple-02'],
  };
}

// The copy of Ava's parent: another child, other items, no checkmark.
function avaCopy() {
  return {
    children: [
      { name: 'Ava', grade: '7', school: 'Ridgeview Middle School', color: '#7C3AED' },
    ],
    districtSources: ['Cedar Valley'],
    items: [
      madeUpItem('ridge-01', {
        source: 'Ridgeview Middle School',
        childNames: ['Ava'],
        startTime: '18:30',
      }),
    ],
    checkedIds: [],
  };
}

// A good copy whose text is exactly this many characters long.
function copyOfLength(length) {
  const copy = lilyCopy();
  copy.checkedIds = [''];
  const pad = length - JSON.stringify(copy).length;
  assert.ok(pad >= 0, 'the wanted length is longer than the small copy');
  copy.checkedIds = ['x'.repeat(pad)];
  assert.equal(JSON.stringify(copy).length, length);
  return copy;
}

const NOT_SIGNED_IN = { ok: false, reason: 'not signed in' };
const NO_SAVED_COPY = { ok: false, reason: 'no saved copy' };
const TOO_LARGE = { ok: false, reason: 'too large' };
const DATABASE_DID_NOT_ANSWER = { ok: false, reason: 'database did not answer' };
const FOUR_PARTS = ['checkedIds', 'children', 'districtSources', 'items'];

// ---------- Done means 1: three functions, each asks first, every time ----------

test('Task 25: lib/savedCopy.ts gives three functions, one each for save, load and delete', () => {
  assert.equal(typeof saveCopy, 'function');
  assert.equal(typeof loadCopy, 'function');
  assert.equal(typeof deleteCopy, 'function');
});

test('Task 25: save asks who is signed in before it reads the body or uses the store', async () => {
  const events = [];
  const good = lilyCopy();
  // A body that writes down each time one of its parts is read.
  const body = {};
  for (const part of Object.keys(good)) {
    Object.defineProperty(body, part, {
      enumerable: true,
      get() {
        events.push('body read');
        return good[part];
      },
    });
  }
  const answer = await saveCopy(body, signedInAs(LILY_PARENT, events), memoryStore(events));
  assert.deepEqual(answer, { ok: true });
  assert.equal(events[0], 'who');
  assert.equal(events.filter((event) => event === 'who').length, 1);
  assert.equal(events.at(-1), 'store.save');
});

test('Task 25: load asks who is signed in before it uses the store', async () => {
  const events = [];
  await loadCopy(signedInAs(LILY_PARENT, events), memoryStore(events));
  assert.deepEqual(events, ['who', 'store.load']);
});

test('Task 25: delete asks who is signed in before it uses the store', async () => {
  const events = [];
  await deleteCopy(signedInAs(LILY_PARENT, events), memoryStore(events));
  assert.deepEqual(events, ['who', 'store.remove']);
});

test('Task 25: who is signed in is asked again on every call, once per call', async () => {
  const who = signedInAs(LILY_PARENT);
  const store = memoryStore();
  await saveCopy(lilyCopy(), who, store);
  assert.equal(who.asked, 1);
  await saveCopy(lilyCopy(), who, store);
  assert.equal(who.asked, 2);
  await loadCopy(who, store);
  assert.equal(who.asked, 3);
  await loadCopy(who, store);
  assert.equal(who.asked, 4);
  await deleteCopy(who, store);
  assert.equal(who.asked, 5);
  await deleteCopy(who, store);
  assert.equal(who.asked, 6);
});

test('Task 25: the answer to "who is signed in" is not remembered from one call to the next', async () => {
  const store = memoryStore();
  await saveCopy(lilyCopy(), signedInAs(LILY_PARENT), store);
  await loadCopy(signedInAs(LILY_PARENT), store);
  await deleteCopy(signedInAs(AVA_PARENT), store);

  // The same function now says: nobody is signed in.
  let current = LILY_PARENT;
  const who = () => current;
  assert.equal((await loadCopy(who, store)).ok, true);
  current = null;
  assert.deepEqual(await loadCopy(who, store), NOT_SIGNED_IN);
  assert.deepEqual(await saveCopy(avaCopy(), who, store), NOT_SIGNED_IN);
  assert.deepEqual(await deleteCopy(who, store), NOT_SIGNED_IN);
  current = AVA_PARENT;
  assert.deepEqual(await loadCopy(who, store), NO_SAVED_COPY);
  assert.deepEqual(heldFor(store, LILY_PARENT), lilyCopy());
});

test('Task 25: a "who is signed in" function that answers later (a promise) works the same', async () => {
  const store = memoryStore();
  const later = async () => LILY_PARENT;
  assert.deepEqual(await saveCopy(lilyCopy(), later, store), { ok: true });
  assert.deepEqual(await loadCopy(later, store), { ok: true, data: lilyCopy() });
  assert.deepEqual(store.calls, [
    ['save', LILY_PARENT],
    ['load', LILY_PARENT],
  ]);
});

// ---------- Done means 2: no user id as an input ----------

test('Task 25: save takes three inputs (body, who, store); load and delete take two (who, store)', () => {
  assert.equal(saveCopy.length, 3);
  assert.equal(loadCopy.length, 2);
  assert.equal(deleteCopy.length, 2);
});

test('Task 25: the code names no input of the three functions like a user id', () => {
  const found = [];
  for (const name of ['saveCopy', 'loadCopy', 'deleteCopy']) {
    const match = source.match(new RegExp(`export async function ${name}\\(([^)]*)\\)`));
    assert.ok(match, `${name} was not found in lib/savedCopy.ts`);
    const inputs = match[1]
      .split(',')
      .map((input) => input.trim().split(':')[0].trim())
      .filter((input) => input !== '');
    found.push(inputs.join(' '));
    for (const input of inputs) {
      assert.doesNotMatch(input, /user|id\b|owner|person|account/i, `${name} has the input ${input}`);
    }
  }
  assert.deepEqual(found, ['body whoIsSignedIn store', 'whoIsSignedIn store', 'whoIsSignedIn store']);
});

test('Task 25: the store only ever gets the user id that "who is signed in" gave', async () => {
  const store = memoryStore();
  await saveCopy(lilyCopy(), signedInAs(LILY_PARENT), store);
  await loadCopy(signedInAs(LILY_PARENT), store);
  await deleteCopy(signedInAs(LILY_PARENT), store);
  await saveCopy(avaCopy(), signedInAs(AVA_PARENT), store);
  await loadCopy(signedInAs(AVA_PARENT), store);
  await deleteCopy(signedInAs(AVA_PARENT), store);
  assert.deepEqual(store.calls, [
    ['save', LILY_PARENT],
    ['load', LILY_PARENT],
    ['remove', LILY_PARENT],
    ['save', AVA_PARENT],
    ['load', AVA_PARENT],
    ['remove', AVA_PARENT],
  ]);
});

test("Task 25: an extra input holding the other person's user id is ignored by load and delete", async () => {
  const store = memoryStore();
  await saveCopy(lilyCopy(), signedInAs(LILY_PARENT), store);
  assert.deepEqual(await loadCopy(signedInAs(AVA_PARENT), store, LILY_PARENT), NO_SAVED_COPY);
  assert.deepEqual(await deleteCopy(signedInAs(AVA_PARENT), store, LILY_PARENT), NO_SAVED_COPY);
  assert.deepEqual(heldFor(store, LILY_PARENT), lilyCopy());
});

test('Task 25: a user id handed in where the "who is signed in" function belongs is refused', async () => {
  const store = memoryStore();
  await saveCopy(lilyCopy(), signedInAs(LILY_PARENT), store);
  const callsBefore = store.calls.length;
  assert.deepEqual(await loadCopy(LILY_PARENT, store), NOT_SIGNED_IN);
  assert.deepEqual(await deleteCopy(LILY_PARENT, store), NOT_SIGNED_IN);
  assert.deepEqual(await saveCopy(avaCopy(), LILY_PARENT, store), NOT_SIGNED_IN);
  assert.equal(store.calls.length, callsBefore);
  assert.deepEqual(heldFor(store, LILY_PARENT), lilyCopy());
});

// ---------- Done means 3: nobody signed in ----------

const nobody = {
  'gives null': () => null,
  'gives null a moment later': async () => null,
  'gives nothing (undefined)': () => undefined,
  'gives empty text': () => '',
  'gives a number': () => 42,
  'gives an object': () => ({ userId: LILY_PARENT }),
  'throws': () => {
    throw new Error(ERROR_TEXT);
  },
  'fails a moment later': async () => {
    throw new Error(ERROR_TEXT);
  },
};

for (const [how, who] of Object.entries(nobody)) {
  test(`Task 25: nobody signed in (the function ${how}): save answers "not signed in" and the store is not called`, async () => {
    const store = memoryStore();
    assert.deepEqual(await saveCopy(lilyCopy(), who, store), NOT_SIGNED_IN);
    assert.deepEqual(store.calls, []);
    assert.equal(store.kept.size, 0);
  });

  test(`Task 25: nobody signed in (the function ${how}): load answers "not signed in" and the store is not called`, async () => {
    const store = memoryStore();
    await saveCopy(lilyCopy(), signedInAs(LILY_PARENT), store);
    store.calls.length = 0;
    assert.deepEqual(await loadCopy(who, store), NOT_SIGNED_IN);
    assert.deepEqual(store.calls, []);
  });

  test(`Task 25: nobody signed in (the function ${how}): delete answers "not signed in", the store is not called, nothing is deleted`, async () => {
    const store = memoryStore();
    await saveCopy(lilyCopy(), signedInAs(LILY_PARENT), store);
    store.calls.length = 0;
    assert.deepEqual(await deleteCopy(who, store), NOT_SIGNED_IN);
    assert.deepEqual(store.calls, []);
    assert.deepEqual(heldFor(store, LILY_PARENT), lilyCopy());
  });
}

test('Task 25: nobody signed in and a bad body: the answer is still "not signed in"', async () => {
  const store = memoryStore();
  assert.deepEqual(await saveCopy('not an object', () => null, store), NOT_SIGNED_IN);
  assert.deepEqual(await saveCopy(copyOfLength(MAX_SAVED_COPY_CHARS + 1), () => null, store), NOT_SIGNED_IN);
  assert.deepEqual(store.calls, []);
});

test('Task 25: nobody signed in and a body that names a user id: save answers "not signed in" and the store is not called', async () => {
  const store = memoryStore();
  await saveCopy(lilyCopy(), signedInAs(LILY_PARENT), store);
  store.calls.length = 0;
  const body = { ...avaCopy(), userId: LILY_PARENT, user_id: LILY_PARENT, id: LILY_PARENT };
  for (const who of [() => null, () => undefined, () => '']) {
    assert.deepEqual(await saveCopy(body, who, store), NOT_SIGNED_IN);
  }
  assert.deepEqual(store.calls, []);
  assert.deepEqual(heldFor(store, LILY_PARENT), lilyCopy());
});

test('Task 25: nobody signed in and a store that throws: the answer is "not signed in", because the store is never reached', async () => {
  const store = failingStores['throws at once']();
  assert.deepEqual(await saveCopy(lilyCopy(), () => null, store), NOT_SIGNED_IN);
  assert.deepEqual(await loadCopy(() => null, store), NOT_SIGNED_IN);
  assert.deepEqual(await deleteCopy(() => null, store), NOT_SIGNED_IN);
  assert.deepEqual(store.calls, []);
});

// ---------- Done means 4, and the Tester's job 1: two people ----------

test("Task 25: after Lily's parent saves, a load as Ava's parent answers \"no saved copy\"", async () => {
  const store = memoryStore();
  assert.deepEqual(await saveCopy(lilyCopy(), signedInAs(LILY_PARENT), store), { ok: true });
  const answer = await loadCopy(signedInAs(AVA_PARENT), store);
  assert.deepEqual(answer, NO_SAVED_COPY);
  assert.doesNotMatch(JSON.stringify(answer), /Lily|Maple|maple-/);
});

test("Task 25: a delete as Ava's parent leaves Lily's parent's copy in place", async () => {
  const store = memoryStore();
  await saveCopy(lilyCopy(), signedInAs(LILY_PARENT), store);
  assert.deepEqual(await deleteCopy(signedInAs(AVA_PARENT), store), NO_SAVED_COPY);
  assert.deepEqual(heldFor(store, LILY_PARENT), lilyCopy());
  assert.deepEqual(await loadCopy(signedInAs(LILY_PARENT), store), { ok: true, data: lilyCopy() });
});

test("Task 25: when both have a copy, each load gives that person's own copy", async () => {
  const store = memoryStore();
  await saveCopy(lilyCopy(), signedInAs(LILY_PARENT), store);
  await saveCopy(avaCopy(), signedInAs(AVA_PARENT), store);
  assert.deepEqual(await loadCopy(signedInAs(LILY_PARENT), store), { ok: true, data: lilyCopy() });
  assert.deepEqual(await loadCopy(signedInAs(AVA_PARENT), store), { ok: true, data: avaCopy() });
  assert.equal(store.kept.size, 2);
});

test("Task 25: when both have a copy, a delete as Ava's parent deletes only Ava's parent's copy", async () => {
  const store = memoryStore();
  await saveCopy(lilyCopy(), signedInAs(LILY_PARENT), store);
  await saveCopy(avaCopy(), signedInAs(AVA_PARENT), store);
  assert.deepEqual(await deleteCopy(signedInAs(AVA_PARENT), store), { ok: true });
  assert.deepEqual([...store.kept.keys()], [LILY_PARENT]);
  assert.deepEqual(heldFor(store, LILY_PARENT), lilyCopy());
  assert.deepEqual(await loadCopy(signedInAs(AVA_PARENT), store), NO_SAVED_COPY);
});

test("Task 25: a save as Ava's parent does not change Lily's parent's copy", async () => {
  const store = memoryStore();
  await saveCopy(lilyCopy(), signedInAs(LILY_PARENT), store);
  await saveCopy(avaCopy(), signedInAs(AVA_PARENT), store);
  assert.deepEqual(heldFor(store, LILY_PARENT), lilyCopy());
  assert.deepEqual(heldFor(store, AVA_PARENT), avaCopy());
});

for (const field of ['userId', 'user_id', 'userid', 'UserId', 'id', 'user', 'owner', 'sub', 'clerkUserId']) {
  test(`Task 25: a save as Ava's parent whose body names Lily's parent in "${field}" lands under Ava's parent only`, async () => {
    const store = memoryStore();
    await saveCopy(lilyCopy(), signedInAs(LILY_PARENT), store);
    const answer = await saveCopy({ ...avaCopy(), [field]: LILY_PARENT }, signedInAs(AVA_PARENT), store);
    assert.deepEqual(answer, { ok: true });
    assert.deepEqual(heldFor(store, LILY_PARENT), lilyCopy());
    assert.deepEqual(heldFor(store, AVA_PARENT), avaCopy());
    assert.deepEqual(store.calls.at(-1), ['save', AVA_PARENT]);
    assert.equal(store.kept.size, 2);
  });
}

test("Task 25: a save as Ava's parent after Lily's parent's delete does not bring Lily's parent's copy back", async () => {
  const store = memoryStore();
  await saveCopy(lilyCopy(), signedInAs(LILY_PARENT), store);
  assert.deepEqual(await deleteCopy(signedInAs(LILY_PARENT), store), { ok: true });
  await saveCopy({ ...avaCopy(), userId: LILY_PARENT, user_id: LILY_PARENT }, signedInAs(AVA_PARENT), store);
  assert.deepEqual(await loadCopy(signedInAs(LILY_PARENT), store), NO_SAVED_COPY);
  assert.deepEqual([...store.kept.keys()], [AVA_PARENT]);
});

test("Task 25: a save as Lily's parent after Ava's parent's delete still lands under Lily's parent, and Ava's parent still has none", async () => {
  const store = memoryStore();
  await saveCopy(avaCopy(), signedInAs(AVA_PARENT), store);
  await deleteCopy(signedInAs(AVA_PARENT), store);
  await saveCopy(lilyCopy(), signedInAs(LILY_PARENT), store);
  assert.deepEqual(await loadCopy(signedInAs(AVA_PARENT), store), NO_SAVED_COPY);
  assert.deepEqual(await deleteCopy(signedInAs(AVA_PARENT), store), NO_SAVED_COPY);
  assert.deepEqual(await loadCopy(signedInAs(LILY_PARENT), store), { ok: true, data: lilyCopy() });
});

test("Task 25: Ava's parent cannot reach Lily's parent's copy by sending it as their own body with a user id on each part", async () => {
  const store = memoryStore();
  await saveCopy(lilyCopy(), signedInAs(LILY_PARENT), store);
  const body = avaCopy();
  body.children[0].userId = LILY_PARENT;
  body.items[0].user_id = LILY_PARENT;
  body.checkedIds.push(LILY_PARENT);
  body.districtSources.push(LILY_PARENT);
  await saveCopy(body, signedInAs(AVA_PARENT), store);
  assert.deepEqual(heldFor(store, LILY_PARENT), lilyCopy());
  assert.deepEqual(store.calls.at(-1), ['save', AVA_PARENT]);
});

// ---------- Done means 5 and 6: user id fields and other extras are left out ----------

test('Task 25: a body with userId and user_id is saved under the signed-in person, and neither field is saved', async () => {
  const store = memoryStore();
  const body = { userId: AVA_PARENT, user_id: AVA_PARENT, ...lilyCopy() };
  assert.deepEqual(await saveCopy(body, signedInAs(LILY_PARENT), store), { ok: true });
  assert.deepEqual([...store.kept.keys()], [LILY_PARENT]);
  assert.doesNotMatch(store.kept.get(LILY_PARENT), /userId|user_id|user_test_ava_parent/);
  assert.deepEqual(heldFor(store, LILY_PARENT), lilyCopy());
});

test('Task 25: save keeps exactly the four parts, picked by name', async () => {
  const store = memoryStore();
  const body = {
    passcode: 'made-up-passcode-5521',
    week: '2031-03-03',
    savedAt: 'made-up-time',
    extra: { deep: ['made-up-extra-8830'] },
    ...lilyCopy(),
  };
  assert.deepEqual(await saveCopy(body, signedInAs(LILY_PARENT), store), { ok: true });
  assert.deepEqual(Object.keys(heldFor(store, LILY_PARENT)).sort(), FOUR_PARTS);
  assert.deepEqual(heldFor(store, LILY_PARENT), lilyCopy());
});

test('Task 25: a passcode in the body is not saved', async () => {
  const store = memoryStore();
  await saveCopy({ ...lilyCopy(), passcode: 'made-up-passcode-5521' }, signedInAs(LILY_PARENT), store);
  assert.doesNotMatch(store.kept.get(LILY_PARENT), /passcode|5521/);
});

test('Task 25: the four parts come back from a load exactly as they were saved', async () => {
  const store = memoryStore();
  await saveCopy(lilyCopy(), signedInAs(LILY_PARENT), store);
  assert.deepEqual(await loadCopy(signedInAs(LILY_PARENT), store), { ok: true, data: lilyCopy() });
});

test('Task 25: an empty start (four empty lists) is a saved copy and is saved', async () => {
  const store = memoryStore();
  assert.deepEqual(await saveCopy(emptyData(), signedInAs(LILY_PARENT), store), { ok: true });
  assert.deepEqual(await loadCopy(signedInAs(LILY_PARENT), store), { ok: true, data: emptyData() });
});

// ---------- Done means 7: save refuses a body that is not a saved copy ----------

const without = (part) => {
  const copy = lilyCopy();
  delete copy[part];
  return copy;
};
const withPart = (part, value) => ({ ...lilyCopy(), [part]: value });
const childWithout = (field) => {
  const child = { ...lilyCopy().children[0] };
  delete child[field];
  return child;
};
const itemWithout = (field) => {
  const item = madeUpItem('maple-09');
  delete item[field];
  return item;
};

const refusedBodies = {
  'the body is null': null,
  'the body is nothing (undefined)': undefined,
  'the body is text': 'Lily',
  'the body is a good copy written as text': JSON.stringify(lilyCopy()),
  'the body is a number': 42,
  'the body is true': true,
  'the body is an empty list': [],
  'the body is a list holding a good copy': [lilyCopy()],
  'the body is an empty object': {},
  'the family list is missing': without('children'),
  'the district names are missing': without('districtSources'),
  'the items are missing': without('items'),
  'the checkmarks are missing': without('checkedIds'),
  'the family list is null': withPart('children', null),
  'the family list is an object, not a list': withPart('children', { 0: lilyCopy().children[0] }),
  'the family list is text': withPart('children', 'Lily'),
  'the family list holds text': withPart('children', ['Lily']),
  'the family list holds null': withPart('children', [null]),
  'a child has no name': withPart('children', [childWithout('name')]),
  'a child has no grade': withPart('children', [childWithout('grade')]),
  'a child has no school': withPart('children', [childWithout('school')]),
  'a child has no color': withPart('children', [childWithout('color')]),
  'a child has a number as grade': withPart('children', [{ ...lilyCopy().children[0], grade: 2 }]),
  'the district names are text': withPart('districtSources', 'Cedar Valley'),
  'the district names are null': withPart('districtSources', null),
  'the district names hold a number': withPart('districtSources', ['Cedar Valley', 7]),
  'the district names hold a list': withPart('districtSources', [['Cedar Valley']]),
  'the items are an object, not a list': withPart('items', { 0: madeUpItem('maple-09') }),
  'the items are null': withPart('items', null),
  'the items hold null': withPart('items', [madeUpItem('maple-09'), null]),
  'the items hold text': withPart('items', ['maple-09']),
  'an item has no id': withPart('items', [itemWithout('id')]),
  'an item has no title': withPart('items', [itemWithout('title')]),
  'an item has no source': withPart('items', [itemWithout('source')]),
  'an item has no original sentence': withPart('items', [itemWithout('originalSentence')]),
  'an item has a number as id': withPart('items', [madeUpItem('maple-09', { id: 9 })]),
  'the checkmarks are text': withPart('checkedIds', 'maple-02'),
  'the checkmarks are null': withPart('checkedIds', null),
  'the checkmarks are an object': withPart('checkedIds', { 'maple-02': true }),
  'the checkmarks hold a number': withPart('checkedIds', ['maple-02', 2]),
};

for (const [what, body] of Object.entries(refusedBodies)) {
  test(`Task 25: save refuses and the store is not called when ${what}`, async () => {
    const store = memoryStore();
    await saveCopy(lilyCopy(), signedInAs(LILY_PARENT), store);
    store.calls.length = 0;

    const answer = await saveCopy(body, signedInAs(LILY_PARENT), store);
    assert.equal(answer.ok, false);
    assert.deepEqual(Object.keys(answer).sort(), ['ok', 'reason']);
    assert.notEqual(answer.reason, 'not signed in');
    assert.notEqual(answer.reason, 'too large');
    assert.notEqual(answer.reason, 'database did not answer');
    assert.deepEqual(store.calls, []);
    // The copy saved before is untouched.
    assert.deepEqual(heldFor(store, LILY_PARENT), lilyCopy());
  });
}

// The same shape checks as loading in the browser: whatever loadData in
// lib/storage.ts turns into an empty start, save refuses, and the other
// way round.
for (const [what, body] of Object.entries(refusedBodies)) {
  if (body === undefined) continue;
  test(`Task 25: save and the browser's load agree: both refuse when ${what}`, () => {
    const text = JSON.stringify(body);
    const browser = { getItem: (key) => (key === STORAGE_KEY ? text : null), setItem() {} };
    assert.deepEqual(loadData(browser), emptyData());
  });
}

test("Task 25: save and the browser's load agree: both take the good copy", async () => {
  const text = JSON.stringify(lilyCopy());
  const browser = { getItem: (key) => (key === STORAGE_KEY ? text : null), setItem() {} };
  assert.deepEqual(loadData(browser), lilyCopy());
  assert.deepEqual(await saveCopy(lilyCopy(), signedInAs(LILY_PARENT), memoryStore()), { ok: true });
});

test('Task 25: the shape checks in lib/savedCopy.ts are the ones lib/storage.ts exports, not a second set', () => {
  assert.match(
    source,
    /import \{ isListOfChildren, isListOfItems, isListOfText \} from "\.\/storage\.ts";/,
  );
  for (const name of ['isListOfChildren', 'isListOfItems', 'isListOfText']) {
    assert.doesNotMatch(source, new RegExp(`function ${name}\\b`));
    assert.match(read('lib/storage.ts'), new RegExp(`export function ${name}\\(`));
  }
});

// ---------- Done means 8: the size limit ----------

test('Task 25: the size limit is 200,000 characters', () => {
  assert.equal(MAX_SAVED_COPY_CHARS, 200000);
});

test('Task 25: the number 200,000 is written in one place in lib/savedCopy.ts, as one named number', () => {
  const written = source.match(/200[_,]?000|2e5|2_?0{5}/g) ?? [];
  assert.deepEqual(written, ['200_000']);
  assert.match(source, /export const MAX_SAVED_COPY_CHARS = 200_000;/);
  // No other long number that could be a second limit.
  const otherNumbers = (source.match(/\b\d[\d_]{3,}\b/g) ?? []).filter((n) => n !== '200_000');
  assert.deepEqual(otherNumbers, []);
});

test('Task 25: a copy of exactly 200,000 characters is saved', async () => {
  const store = memoryStore();
  const copy = copyOfLength(200000);
  assert.deepEqual(await saveCopy(copy, signedInAs(LILY_PARENT), store), { ok: true });
  assert.equal(store.kept.get(LILY_PARENT).length, 200000);
});

test('Task 25: a copy of 200,001 characters is refused with "too large" and the store is not called', async () => {
  const store = memoryStore();
  await saveCopy(lilyCopy(), signedInAs(LILY_PARENT), store);
  store.calls.length = 0;
  assert.deepEqual(await saveCopy(copyOfLength(200001), signedInAs(LILY_PARENT), store), TOO_LARGE);
  assert.deepEqual(store.calls, []);
  assert.deepEqual(heldFor(store, LILY_PARENT), lilyCopy());
});

test('Task 25: a much larger copy (many items) is refused with "too large" and the store is not called', async () => {
  const store = memoryStore();
  const copy = lilyCopy();
  copy.items = Array.from({ length: 3000 }, (_, n) => madeUpItem(`maple-${n}`));
  assert.ok(JSON.stringify(copy).length > 200000);
  assert.deepEqual(await saveCopy(copy, signedInAs(LILY_PARENT), store), TOO_LARGE);
  assert.deepEqual(store.calls, []);
  assert.equal(store.kept.size, 0);
});

// ---------- Done means 9: a second save replaces the first ----------

test('Task 25: a second save by the same person replaces their first copy', async () => {
  const store = memoryStore();
  const who = signedInAs(LILY_PARENT);
  await saveCopy(lilyCopy(), who, store);
  const second = lilyCopy();
  second.items = [madeUpItem('maple-77', { title: 'Made-up second save' })];
  second.checkedIds = ['maple-77'];
  assert.deepEqual(await saveCopy(second, who, store), { ok: true });
  assert.deepEqual(await loadCopy(who, store), { ok: true, data: second });
  assert.doesNotMatch(store.kept.get(LILY_PARENT), /maple-01|maple-02|cedar-01/);
});

test('Task 25: after five saves by one person the store holds one copy for that person', async () => {
  const store = memoryStore();
  const who = signedInAs(LILY_PARENT);
  for (let n = 0; n < 5; n += 1) await saveCopy(lilyCopy(), who, store);
  assert.equal(store.kept.size, 1);
  assert.deepEqual([...store.kept.keys()], [LILY_PARENT]);
  // Every save went to the same one place.
  assert.deepEqual(new Set(store.calls.map((call) => call.join(' '))), new Set([`save ${LILY_PARENT}`]));
});

// ---------- Done means 10: "no saved copy" ----------

test('Task 25: load answers "no saved copy" for a person who never saved', async () => {
  assert.deepEqual(await loadCopy(signedInAs(LILY_PARENT), memoryStore()), NO_SAVED_COPY);
});

test('Task 25: load answers "no saved copy" after that person\'s delete', async () => {
  const store = memoryStore();
  const who = signedInAs(LILY_PARENT);
  await saveCopy(lilyCopy(), who, store);
  assert.deepEqual(await deleteCopy(who, store), { ok: true });
  assert.deepEqual(await loadCopy(who, store), NO_SAVED_COPY);
  assert.equal(store.kept.size, 0);
});

test('Task 25: a save after a delete works, and the load gives the new copy', async () => {
  const store = memoryStore();
  const who = signedInAs(LILY_PARENT);
  await saveCopy(lilyCopy(), who, store);
  await deleteCopy(who, store);
  const next = lilyCopy();
  next.checkedIds = [];
  await saveCopy(next, who, store);
  assert.deepEqual(await loadCopy(who, store), { ok: true, data: next });
});

// The Builder's open note 4. Task 27 has its own words for this answer.
test('Task 25: a delete when there is no copy answers "no saved copy", the first time and after a delete', async () => {
  const store = memoryStore();
  const who = signedInAs(LILY_PARENT);
  assert.deepEqual(await deleteCopy(who, store), NO_SAVED_COPY);
  await saveCopy(lilyCopy(), who, store);
  assert.deepEqual(await deleteCopy(who, store), { ok: true });
  assert.deepEqual(await deleteCopy(who, store), NO_SAVED_COPY);
});

// ---------- Done means 11, and the Tester's job 4: the store fails ----------

for (const [how, makeStore] of Object.entries(failingStores)) {
  test(`Task 25: the store ${how}: save answers "database did not answer" and does not throw`, async () => {
    const store = makeStore();
    const answer = await saveCopy(lilyCopy(), signedInAs(LILY_PARENT), store);
    assert.deepEqual(answer, DATABASE_DID_NOT_ANSWER);
    assert.deepEqual(store.calls, ['save']);
  });

  test(`Task 25: the store ${how}: load answers "database did not answer" and does not throw`, async () => {
    const store = makeStore();
    const answer = await loadCopy(signedInAs(LILY_PARENT), store);
    assert.deepEqual(answer, DATABASE_DID_NOT_ANSWER);
    assert.deepEqual(store.calls, ['load']);
  });

  test(`Task 25: the store ${how}: delete answers "database did not answer" and does not throw`, async () => {
    const store = makeStore();
    const answer = await deleteCopy(signedInAs(LILY_PARENT), store);
    assert.deepEqual(answer, DATABASE_DID_NOT_ANSWER);
    assert.deepEqual(store.calls, ['remove']);
  });

  test(`Task 25: the store ${how}: no answer holds any of the error's own text`, async () => {
    const who = signedInAs(LILY_PARENT);
    const answers = [
      await saveCopy(lilyCopy(), who, makeStore()),
      await loadCopy(who, makeStore()),
      await deleteCopy(who, makeStore()),
    ];
    for (const answer of answers) {
      assert.deepEqual(Object.keys(answer).sort(), ['ok', 'reason']);
      const text = JSON.stringify(answer) + String(answer.reason);
      for (const word of ERROR_WORDS) {
        assert.ok(!text.includes(word), `the answer holds "${word}": ${text}`);
      }
    }
  });
}

test('Task 25: when "who is signed in" throws, the answer holds none of that error\'s text either', async () => {
  const who = () => {
    throw new Error(ERROR_TEXT);
  };
  const store = memoryStore();
  for (const answer of [
    await saveCopy(lilyCopy(), who, store),
    await loadCopy(who, store),
    await deleteCopy(who, store),
  ]) {
    assert.deepEqual(answer, NOT_SIGNED_IN);
  }
});

// The Builder's open note 3.
test('Task 25: when the store gives back something that is not a saved copy, load answers "database did not answer" and hands none of it on', async () => {
  for (const broken of ['made-up text 6614', 7, [], { children: 'made-up 6614' }, { ...lilyCopy(), items: [{ id: 6614 }] }]) {
    const store = { save: async () => {}, load: async () => broken, remove: async () => true };
    const answer = await loadCopy(signedInAs(LILY_PARENT), store);
    assert.deepEqual(answer, DATABASE_DID_NOT_ANSWER);
  }
});

test('Task 25: load hands back the four parts only, whatever else the store gave', async () => {
  const store = {
    save: async () => {},
    load: async () => ({ ...lilyCopy(), user_id: LILY_PARENT, saved_at: 'made-up-time', passcode: 'made-up-passcode-5521' }),
    remove: async () => true,
  };
  const answer = await loadCopy(signedInAs(LILY_PARENT), store);
  assert.deepEqual(answer, { ok: true, data: lilyCopy() });
  assert.deepEqual(Object.keys(answer.data).sort(), FOUR_PARTS);
});

// ---------- Done means 12: what the file holds ----------

test('Task 25: lib/savedCopy.ts imports nothing but ./storage.ts', () => {
  const froms = [...source.matchAll(/^\s*import\b[^;]*?from\s+["']([^"']+)["']/gm)].map((m) => m[1]);
  assert.deepEqual(froms, ['./storage.ts', './storage.ts']);
  assert.doesNotMatch(source, /\brequire\s*\(|\bimport\s*\(/);
});

test('Task 25: lib/savedCopy.ts holds no sign-in package and no database package', () => {
  assert.doesNotMatch(source, /@clerk|clerk\/|@neondatabase|neon\(|\bpg\b|postgres|drizzle|prisma|supabase/i);
});

test('Task 25: lib/savedCopy.ts holds no database address, no key and no settings read', () => {
  assert.doesNotMatch(source, /DATABASE_URL|process\.env|\.env\b|:\/\/|\bsk-[A-Za-z0-9]|sk_(test|live)_|pk_(test|live)_|api[_-]?key|passcode\s*[:=]/i);
  assert.doesNotMatch(source, /\bfetch\s*\(|XMLHttpRequest|WebSocket|localStorage|console\./);
});

test('Task 25: lib/savedCopy.ts holds no name of a person or a school, and no made-up user id', () => {
  assert.doesNotMatch(source, /Lily|Ava\b|Maple Grove|Ridgeview|Cedar Valley|user_test_|user_[0-9a-zA-Z]{8,}/);
});

test('Task 25: the only change in lib/storage.ts that this task needs is there: the three shape checks are exported', async () => {
  const storage = await import('../lib/storage.ts');
  for (const name of ['isListOfText', 'isListOfChildren', 'isListOfItems']) {
    assert.equal(typeof storage[name], 'function', `${name} is not exported`);
  }
});

// ---------- No network ----------

test('Task 25: none of these tests used the network', () => {
  assert.equal(realFetchCalls, 0);
});
