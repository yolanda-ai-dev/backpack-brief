// Free tests for Task 26: the database file, the plain steps of the
// server route, the route file, the setup command, and the known-fields
// rule (lib/database.ts, lib/savedCopyRoute.ts, app/api/saved-copy/route.ts,
// scripts/setup-database.mjs, lib/savedCopy.ts).
//
// The tests use stand-ins only:
//   - a made-up user id handed in where the sign-in service's answer goes,
//   - a pretend database kept in memory, which gets the query text and
//     the values the way the real one would, and which honours the
//     "WHERE user_id" condition when the text has one and touches every
//     row when the text has none,
//   - made-up requests built in the test,
//   - the two made-up user ids user_test_lily_parent and user_test_ava_parent.
//
// The route file and the setup command are read as text only. The setup
// command is never run and never loaded here, and Clerk is never asked.
//
// Only made-up data is used: Lily, Ava, Maple Grove Elementary,
// Ridgeview Middle School, Cedar Valley.
//
// These tests sign nobody in, reach no database, call no AI, use no
// network, and open no .env file. No database address is written here.

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const read = (name) => readFileSync(path.join(root, name), 'utf8');

// The tests run with no database address set, whatever the terminal holds.
delete process.env.DATABASE_URL;

// Block the real network. Any real request is counted and refused.
let realFetchCalls = 0;
globalThis.fetch = async () => {
  realFetchCalls += 1;
  throw new Error('the real network is blocked in tests');
};

const {
  MAX_REQUEST_BYTES,
  STATUS_FOR,
  MESSAGE_FOR,
  signedInUserId,
  isFromAnotherWebsite,
  refuse,
  refusalBeforeTheStore,
  readBodyUpTo,
  answerSave,
  answerLoad,
  answerDelete,
} = await import('../lib/savedCopyRoute.ts');
const { SAVE_QUERY, LOAD_QUERY, DELETE_QUERY, makeStore, databaseStore } = await import(
  '../lib/database.ts'
);
const { saveCopy, loadCopy } = await import('../lib/savedCopy.ts');

// ---------- Reading code as text ----------

// The code without its notes, so a note that names something does not count.
const withoutNotes = (text) =>
  text.replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\/\/.*$/gm, '');
// A line break is read as one space.
const oneLine = (text) => text.replace(/\s+/g, ' ').trim();

const routeFile = 'app/api/saved-copy/route.ts';
const routeCode = oneLine(withoutNotes(read(routeFile)));
const stepsText = read('lib/savedCopyRoute.ts');
const stepsCode = oneLine(withoutNotes(stepsText));
const databaseText = read('lib/database.ts');
const databaseCode = oneLine(withoutNotes(databaseText));
const rulesCode = oneLine(withoutNotes(read('lib/savedCopy.ts')));
const setupText = read('scripts/setup-database.mjs');
const setupCode = oneLine(withoutNotes(setupText));

// Every code file in the folders that hold the app's code.
function codeFiles() {
  const found = [];
  for (const folder of ['app', 'lib', 'scripts']) {
    for (const name of readdirSync(path.join(root, folder), { recursive: true })) {
      if (/\.(ts|tsx|mjs|js|cjs|json|css)$/.test(name)) found.push(path.join(folder, name));
    }
  }
  found.push('proxy.ts', 'next.config.ts', 'eslint.config.mjs', 'tsconfig.json', 'package.json');
  return found.sort();
}

// ---------- The stand-ins ----------

const LILY_PARENT = 'user_test_lily_parent';
const AVA_PARENT = 'user_test_ava_parent';
const USER_IDS = [LILY_PARENT, AVA_PARENT];

// A pretend database kept in memory: one text per user id. It gets the
// query text and the values, as the real one would. It acts on the
// condition the text really holds: a text with "WHERE user_id = $n"
// touches that person's row only, and a text without it touches every row.
function pretendDatabase() {
  const rows = new Map();
  const calls = [];
  const runQuery = async (text, values) => {
    calls.push({ text, values: [...values] });
    const value = (n) => values[n - 1];
    const where = text.match(/WHERE (?:saved_copies\.)?user_id = \$(\d)/);
    const mine = (id) => !where || id === value(Number(where[1]));

    if (text.startsWith('INSERT INTO saved_copies (user_id, data, saved_at) VALUES ($1, $2::jsonb, now())')) {
      JSON.parse(value(2)); // a jsonb column refuses text that is not JSON
      rows.set(value(1), value(2));
      return [];
    }
    if (text.startsWith('SELECT data::text AS data FROM saved_copies')) {
      return [...rows].filter(([id]) => mine(id)).map(([, data]) => ({ data }));
    }
    if (text.startsWith('DELETE FROM saved_copies')) {
      const gone = [...rows.keys()].filter(mine);
      for (const id of gone) rows.delete(id);
      return text.includes('RETURNING user_id') ? gone.map((id) => ({ user_id: id })) : [];
    }
    throw new Error('the pretend database does not understand this query');
  };
  return { rows, calls, runQuery, store: makeStore(runQuery) };
}

// What the pretend database holds for one person, or null.
const heldFor = (db, userId) => (db.rows.has(userId) ? JSON.parse(db.rows.get(userId)) : null);

// The words a failing database shouts. No answer and no log may hold them.
const ERROR_TEXT =
  'MADE-UP-ERROR-TEXT-7731 could not reach made-up-host.invalid with secret word made-up-9942';
const ERROR_WORDS = ['MADE-UP', '7731', 'made-up-host', '9942', 'could not reach', 'secret'];

// A pretend database that fails on every query.
function failingDatabase() {
  const calls = [];
  const runQuery = async (text) => {
    calls.push(text);
    throw new Error(ERROR_TEXT);
  };
  return { calls, store: makeStore(runQuery) };
}

// Everything the code writes to the log while a piece of work runs.
async function logLinesDuring(work) {
  const names = ['log', 'error', 'warn', 'info', 'debug', 'trace'];
  const before = {};
  const lines = [];
  for (const name of names) {
    before[name] = console[name];
    console[name] = (...parts) => lines.push(parts.map(String).join(' '));
  }
  try {
    await work();
  } finally {
    for (const name of names) console[name] = before[name];
  }
  return lines;
}

// ---------- Made-up requests ----------

const ADDRESS = 'http://localhost:3000/api/saved-copy';
const HOST = 'localhost:3000';
const ORIGIN = 'http://localhost:3000';
const OWN_PAGE = { host: HOST, origin: ORIGIN, 'sec-fetch-site': 'same-origin' };

// A request as the app's own page would send it.
function ownRequest(method, body, more = {}) {
  const headers = { ...OWN_PAGE, ...more.headers };
  const init = { method, headers };
  if (body !== undefined) {
    init.body = typeof body === 'string' ? body : JSON.stringify(body);
    headers['content-type'] = 'application/json';
  }
  return new Request(more.address ?? ADDRESS, init);
}

// A request whose body arrives in pieces, with no stated size unless one
// is given. It counts the pieces that were asked for.
function streamedRequest(pieces, headers = {}) {
  const asked = { pieces: 0 };
  let next = 0;
  const body = new ReadableStream(
    {
      pull(controller) {
        if (next >= pieces.length) return controller.close();
        asked.pieces += 1;
        controller.enqueue(pieces[next]);
        next += 1;
      },
    },
    { highWaterMark: 0 },
  );
  const request = new Request(ADDRESS, {
    method: 'POST',
    headers: { ...OWN_PAGE, ...headers },
    body,
    duplex: 'half',
  });
  return { request, asked };
}

// The status and the body of an answer.
async function seen(response) {
  const text = await response.text();
  return { status: response.status, text, body: JSON.parse(text), response };
}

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

function lilyCopy() {
  return {
    children: [{ name: 'Lily', grade: '2', school: 'Maple Grove Elementary', color: '#0F766E' }],
    districtSources: ['Cedar Valley'],
    items: [
      madeUpItem('maple-01', { startTime: '17:00', endTime: '18:00' }),
      madeUpItem('maple-02', { kind: 'deadline', actionNeeded: true, date: '2031-03-07' }),
    ],
    checkedIds: ['maple-02'],
  };
}

function avaCopy() {
  return {
    children: [{ name: 'Ava', grade: '7', school: 'Ridgeview Middle School', color: '#7C3AED' }],
    districtSources: ['Cedar Valley'],
    items: [madeUpItem('ridge-01', { source: 'Ridgeview Middle School', childNames: ['Ava'] })],
    checkedIds: [],
  };
}

// A pretend database in which both people already have their copy.
async function bothSaved() {
  const db = pretendDatabase();
  assert.equal((await answerSave(ownRequest('POST', lilyCopy()), LILY_PARENT, db.store)).status, 200);
  assert.equal((await answerSave(ownRequest('POST', avaCopy()), AVA_PARENT, db.store)).status, 200);
  db.calls.length = 0;
  return db;
}

// A copy made from the saved samples: the family, the district names and
// the 27 items of samples/sample-results.json, and one checkmark.
function sampleCopy() {
  const samples = JSON.parse(read('samples/sample-results.json'));
  return {
    children: samples.children,
    districtSources: samples.districtSources,
    items: samples.items,
    checkedIds: [samples.items[0].id],
  };
}

const CHILD_FIELDS = ['name', 'grade', 'school', 'color'];
const ITEM_FIELDS = [
  'id', 'title', 'date', 'endDate', 'startTime', 'endTime', 'kind', 'actionNeeded', 'source',
  'forWhom', 'onlyIf', 'onlyIfCondition', 'originalSentence', 'childNames', 'notApplicable',
  'conflictsWith',
];

const THREE = [
  ['save', (request, userId, store) => answerSave(request, userId, store), 'POST'],
  ['load', (request, userId, store) => answerLoad(request, userId, store), 'GET'],
  ['delete', (request, userId, store) => answerDelete(request, userId, store), 'DELETE'],
];
const requestFor = (method, more) =>
  ownRequest(method, method === 'POST' ? lilyCopy() : undefined, more);

// =====================================================================
// The package
// =====================================================================

test('Task 26: package.json lists @neondatabase/serverless at exactly 1.2.2, with no ^ or ~', () => {
  const pack = JSON.parse(read('package.json'));
  assert.equal(pack.dependencies['@neondatabase/serverless'], '1.2.2');
});

test('Task 26: no other package was added: the lists of packages are the ones from before plus that one', () => {
  const pack = JSON.parse(read('package.json'));
  assert.deepEqual(Object.keys(pack.dependencies).sort(), [
    '@clerk/nextjs',
    '@neondatabase/serverless',
    'next',
    'react',
    'react-dom',
  ]);
  assert.deepEqual(Object.keys(pack.devDependencies).sort(), [
    '@tailwindcss/turbopack',
    '@types/node',
    '@types/react',
    '@types/react-dom',
    'eslint',
    'eslint-config-next',
    'tailwindcss',
    'typescript',
  ]);
  assert.deepEqual(Object.keys(pack).sort(), ['dependencies', 'devDependencies', 'name', 'private', 'scripts', 'version']);
});

test('Task 26: package-lock.json holds that package at 1.2.2, and it brings no package of its own', () => {
  const lock = JSON.parse(read('package-lock.json'));
  const entry = lock.packages['node_modules/@neondatabase/serverless'];
  assert.equal(entry.version, '1.2.2');
  assert.equal(entry.dependencies, undefined);
  assert.equal(lock.packages[''].dependencies['@neondatabase/serverless'], '1.2.2');
});

// =====================================================================
// DATABASE_URL and the address
// =====================================================================

test('Task 26: DATABASE_URL is named in lib/database.ts and scripts/setup-database.mjs and in no other code file', () => {
  const named = codeFiles().filter((name) => read(name).includes('DATABASE_URL'));
  assert.deepEqual(named, ['lib/database.ts', 'scripts/setup-database.mjs']);
});

test('Task 26: lib/database.ts reads DATABASE_URL in one place, inside the function that sends a query', () => {
  assert.equal(databaseCode.split('DATABASE_URL').length - 1, 1);
  assert.equal(databaseCode.split('process.env').length - 1, 1);
  assert.match(
    databaseCode,
    /async function sendToDatabase\(text: string, values: string\[\]\): Promise<unknown> \{ const address = \(process\.env\.DATABASE_URL \?\? ""\)\.trim\(\);/,
  );
});

test('Task 26: no other file in app/ or lib/ can read the settings some other way than by name', () => {
  // lib/extract.ts takes the settings as a whole for the AI key; it is from an earlier task.
  const users = codeFiles()
    .filter((name) => /^(app|lib)\//.test(name) || name === 'proxy.ts' || name === 'next.config.ts')
    .filter((name) => /process\.env|import\.meta\.env/.test(withoutNotes(read(name))));
  assert.deepEqual(users, ['lib/database.ts', 'lib/extract.ts']);
  assert.equal(read('lib/extract.ts').includes('DATABASE'), false);
});

test('Task 26: no code file, test file or package file holds a database address', () => {
  const tests = readdirSync(path.join(root, 'tests')).map((name) => path.join('tests', name));
  const address = /postgres(ql)?:\/\/[A-Za-z0-9]|neon\.tech/i;
  const found = [...codeFiles(), ...tests].filter((name) => address.test(read(name)));
  assert.deepEqual(found, []);
});

// =====================================================================
// The route file, read as text
// =====================================================================

const methodBody = (name) => {
  const found = routeCode.match(
    new RegExp(`export async function ${name}\\(request: Request\\): Promise<Response> \\{ (.*?) \\}(?= export|$)`),
  );
  assert.ok(found, `the route has a method ${name}`);
  return found[1];
};

test('Task 26: the route file has exactly three methods: POST, GET and DELETE', () => {
  const names = [...routeCode.matchAll(/export (?:async )?(?:function|const|let|var) (\w+)/g)].map((m) => m[1]);
  assert.deepEqual(names, ['POST', 'GET', 'DELETE']);
});

for (const [method, answer] of [['POST', 'answerSave'], ['GET', 'answerLoad'], ['DELETE', 'answerDelete']]) {
  test(`Task 26: ${method} calls Clerk's auth() as its first line, before anything else`, () => {
    assert.ok(methodBody(method).startsWith('const { userId } = await auth();'));
  });

  test(`Task 26: ${method} is two lines and nothing more: ask auth(), then hand its answer to ${answer}`, () => {
    assert.equal(
      methodBody(method),
      `const { userId } = await auth(); return ${answer}(request, signedInUserId(userId), databaseStore());`,
    );
  });
}

test('Task 26: auth() is called three times in the route file, once in each method, and comes from Clerk', () => {
  assert.equal(routeCode.split('await auth()').length - 1, 3);
  assert.equal(routeCode.split('auth(').length - 1, 3);
  assert.match(routeCode, /import \{ auth \} from "@clerk\/nextjs\/server";/);
});

test('Task 26: nothing is handed to Clerk by the route: auth() is always called with empty brackets', () => {
  assert.equal(routeCode.split('auth()').length - 1, 3);
  assert.equal(routeCode.split(/clerk/i).length - 1, 1, 'Clerk is named once, in the import');
});

test('Task 26: the route file reads nothing from the request itself: no body, no address, no header, no cookie', () => {
  assert.doesNotMatch(routeCode, /request\./);
  assert.doesNotMatch(routeCode, /\.json\(|\.text\(|formData|searchParams|nextUrl|\.url\b|headers|cookies|params\b/);
  assert.equal(routeCode.split('request').length - 1, 6, 'request: three inputs, three hand-overs');
});

test('Task 26: the only user id in the route file is the one auth() gave', () => {
  assert.equal(routeCode.split('userId').length - 1, 6, 'userId: three from auth(), three hand-overs');
  assert.doesNotMatch(routeCode, /user_id|x-user/i);
  assert.equal(routeCode.split(/userid/i).length - 1, 10, 'the six above, and the name signedInUserId four times: one import, three uses');
  assert.equal(routeCode.split('signedInUserId(userId)').length - 1, 3);
});

test('Task 26: the route file imports three things only: Clerk\'s auth, the database store, and the plain steps', () => {
  const froms = [...routeCode.matchAll(/from "([^"]+)"/g)].map((m) => m[1]);
  assert.deepEqual(froms, ['@clerk/nextjs/server', '../../../lib/database', '../../../lib/savedCopyRoute']);
});

test('Task 26: the route file has no dynamic, revalidate, runtime or fetchCache export', () => {
  assert.doesNotMatch(routeCode, /\b(dynamic|revalidate|runtime|fetchCache|maxDuration|preferredRegion|dynamicParams)\b/);
});

test('Task 26: no "use cache" in the route file, lib/database.ts, lib/savedCopyRoute.ts or lib/savedCopy.ts', () => {
  for (const name of [routeFile, 'lib/database.ts', 'lib/savedCopyRoute.ts', 'lib/savedCopy.ts']) {
    assert.doesNotMatch(withoutNotes(read(name)), /use cache|unstable_cache|cacheLife|cacheTag/, name);
  }
});

test('Task 26: the route file writes nothing to the log and catches nothing', () => {
  assert.doesNotMatch(routeCode, /console\.|catch/);
});

// =====================================================================
// The plain steps, read as text
// =====================================================================

test('Task 26: the plain steps read four headers by name and no other: sec-fetch-site, origin, host, content-length', () => {
  const names = [...stepsCode.matchAll(/headers\.get\("([^"]+)"\)/g)].map((m) => m[1]);
  assert.deepEqual(names, ['sec-fetch-site', 'origin', 'host', 'content-length']);
  assert.equal(stepsCode.split('.get(').length - 1, 4);
});

test('Task 26: the plain steps use the request for its headers and its body only, never its address or a cookie', () => {
  const uses = [...stepsCode.matchAll(/request\.(\w+)/g)].map((m) => m[1]);
  assert.deepEqual([...new Set(uses)].sort(), ['body', 'headers']);
  assert.doesNotMatch(stepsCode, /searchParams|nextUrl|\.url\b|cookie|formData|\.json\(\)/i);
});

test('Task 26: in the plain steps the user id is only ever the input the route handed in', () => {
  assert.doesNotMatch(stepsCode, /userId\s*=[^=>]/, 'userId is never given another value');
  assert.doesNotMatch(stepsCode, /user_id|x-user|\.userId|\["userId"\]/i);
  assert.equal(stepsCode.split('() => userId').length - 1, 3, 'save, load and delete each get the same id');
});

test('Task 26: the plain steps import nothing but ./savedCopy.ts and read no settings', () => {
  const froms = [...stepsCode.matchAll(/from "([^"]+)"/g)].map((m) => m[1]);
  assert.deepEqual([...new Set(froms)], ['./savedCopy.ts']);
  assert.doesNotMatch(stepsCode, /process\.env|import\.meta/);
});

test('Task 26: no code of the saved copy writes to the log, and no catch keeps the error it caught', () => {
  for (const [name, code] of [
    ['lib/savedCopyRoute.ts', stepsCode],
    ['lib/database.ts', databaseCode],
    ['lib/savedCopy.ts', rulesCode],
  ]) {
    assert.doesNotMatch(code, /console\.|process\.stdout|process\.stderr/, `${name} writes to the log`);
    const catches = [...code.matchAll(/catch\s*(\([^)]*\))?\s*\{/g)];
    assert.ok(catches.length > 0, `${name} has a catch`);
    for (const found of catches) assert.equal(found[1], undefined, `${name} keeps a caught error`);
    assert.doesNotMatch(code, /\.message\b|\.stack\b|\.cause\b|String\((e|err|error)\)/, `${name} reads an error's text`);
  }
});

// =====================================================================
// The queries, read as text
// =====================================================================

const queryTexts = () =>
  [...databaseCode.matchAll(/export const (\w+) = "([^"]*)";/g)]
    .filter((m) => m[1].endsWith('_QUERY'))
    .map((m) => [m[1], m[2]]);

test('Task 26: lib/database.ts holds three queries, each one fixed line of text between quotation marks', () => {
  assert.deepEqual(queryTexts(), [
    ['SAVE_QUERY', SAVE_QUERY],
    ['LOAD_QUERY', LOAD_QUERY],
    ['DELETE_QUERY', DELETE_QUERY],
  ]);
});

test('Task 26: no query text is built by joining: no template text, no +, no concat, no replace', () => {
  assert.doesNotMatch(databaseCode, /`/);
  assert.doesNotMatch(databaseCode, /"\s*\+|\+\s*"|\.concat\(|\.replace(All)?\(|\.join\(|\+=/);
});

test('Task 26: the only SQL words in lib/database.ts are inside the three fixed queries', () => {
  let rest = databaseCode;
  for (const [, text] of queryTexts()) rest = rest.replace(`"${text}"`, '""');
  assert.doesNotMatch(rest, /\b(SELECT|INSERT|UPDATE|DELETE|DROP|TRUNCATE|ALTER|WHERE|FROM|INTO)\b/);
});

for (const [name, text] of [['save', SAVE_QUERY], ['load', LOAD_QUERY], ['delete', DELETE_QUERY]]) {
  test(`Task 26: the ${name} query holds no value of its own: only the placeholders $1 and $2, no quotation mark, no number`, () => {
    assert.doesNotMatch(text, /['"`]/);
    assert.doesNotMatch(text.replace(/\$[12]\b/g, ''), /[0-9$]/);
    assert.doesNotMatch(text, /;|--|\/\*/, 'one statement, no note');
  });

  test(`Task 26: the ${name} query touches the table saved_copies only`, () => {
    // "DO UPDATE SET" in the save query names no table: it is the row that was in the way.
    const tables = [...text.matchAll(/\b(?:FROM|INTO|JOIN|TABLE)\s+(\w+)/g)].map((m) => m[1]);
    assert.deepEqual([...new Set(tables)], ['saved_copies']);
    assert.doesNotMatch(text.replace('DO UPDATE SET', ''), /\bUPDATE\b|\bUSING\b|\bJOIN\b/);
  });
}

test('Task 26: the load query names the signed-in person\'s user_id as its condition', () => {
  assert.equal(LOAD_QUERY, 'SELECT data::text AS data FROM saved_copies WHERE user_id = $1');
});

test('Task 26: the delete query names the signed-in person\'s user_id as its condition, and gives the deleted row back', () => {
  assert.equal(DELETE_QUERY, 'DELETE FROM saved_copies WHERE user_id = $1 RETURNING user_id');
});

test('Task 26: the save query adds the row under $1, and its replace part names user_id = $1 as its condition', () => {
  assert.ok(SAVE_QUERY.startsWith('INSERT INTO saved_copies (user_id, data, saved_at) VALUES ($1, $2::jsonb, now()) '));
  assert.match(SAVE_QUERY, / ON CONFLICT \(user_id\) DO UPDATE SET data = EXCLUDED\.data, saved_at = EXCLUDED\.saved_at WHERE saved_copies\.user_id = \$1$/);
});

test('Task 26: every condition in the three queries is "user_id = $1", and each query has exactly one', () => {
  for (const text of [SAVE_QUERY, LOAD_QUERY, DELETE_QUERY]) {
    const conditions = text.split(' WHERE ').slice(1).map((part) => part.replace(/ RETURNING user_id$/, ''));
    assert.equal(conditions.length, 1, text);
    assert.match(conditions[0], /^(saved_copies\.)?user_id = \$1$/);
    assert.doesNotMatch(text, /\bOR\b|\bIS NULL\b|\bTRUE\b|\bLIKE\b|!=|<>/i);
  }
});

test('Task 26: the store sends each query as its fixed name, with the values in a list beside it', () => {
  const sends = [...databaseCode.matchAll(/runQuery\(([^;]*)\);/g)].map((m) => m[1]);
  assert.deepEqual(sends, [
    'SAVE_QUERY, [userId, JSON.stringify(data)]',
    'LOAD_QUERY, [userId]',
    'DELETE_QUERY, [userId]',
  ]);
});

test('Task 26: the one place that talks to the database sends the text and the values apart', () => {
  assert.equal(databaseCode.split('sql.query(').length - 1, 1);
  assert.match(databaseCode, /return await sql\.query\(text, values, \{/);
  assert.doesNotMatch(databaseCode, /sql\(|\.unsafe\(|\.transaction\(|new Pool|new Client/);
});

// =====================================================================
// The store with the pretend database
// =====================================================================

test('Task 26: every query the store sends is one of the three fixed texts, letter for letter', async () => {
  const db = pretendDatabase();
  await db.store.save(LILY_PARENT, lilyCopy());
  await db.store.load(LILY_PARENT);
  await db.store.remove(LILY_PARENT);
  assert.deepEqual(db.calls.map((call) => call.text), [SAVE_QUERY, LOAD_QUERY, DELETE_QUERY]);
});

test('Task 26: the user id and the copy go as values, never inside the text', async () => {
  const db = pretendDatabase();
  const copy = lilyCopy();
  await db.store.save(LILY_PARENT, copy);
  await db.store.load(LILY_PARENT);
  await db.store.remove(LILY_PARENT);
  assert.deepEqual(db.calls.map((call) => call.values), [
    [LILY_PARENT, JSON.stringify(copy)],
    [LILY_PARENT],
    [LILY_PARENT],
  ]);
  for (const call of db.calls) {
    assert.equal(call.text.includes(LILY_PARENT), false);
    assert.equal(call.text.includes('Lily'), false);
  }
});

test('Task 26: a user id made of query words is sent as a value like any other, and the text stays the same', async () => {
  const db = pretendDatabase();
  const odd = "x' OR '1'='1'; DROP TABLE saved_copies; --";
  await db.store.save(AVA_PARENT, avaCopy());
  await db.store.save(odd, lilyCopy());
  assert.equal(await db.store.remove(odd), true);
  assert.deepEqual(db.calls.map((call) => call.text), [SAVE_QUERY, SAVE_QUERY, DELETE_QUERY]);
  assert.deepEqual(heldFor(db, AVA_PARENT), avaCopy());
});

test('Task 26: the real store\'s delete says true when a row was deleted and false when there was none', async () => {
  const db = pretendDatabase();
  assert.equal(await db.store.remove(LILY_PARENT), false);
  await db.store.save(LILY_PARENT, lilyCopy());
  assert.equal(await db.store.remove(LILY_PARENT), true);
  assert.equal(await db.store.remove(LILY_PARENT), false);
});

test('Task 26: the store\'s load gives null when there is no row, and the copy when there is one', async () => {
  const db = pretendDatabase();
  assert.equal(await db.store.load(LILY_PARENT), null);
  await db.store.save(LILY_PARENT, lilyCopy());
  assert.deepEqual(await db.store.load(LILY_PARENT), lilyCopy());
});

test('Task 26: two saves by one person leave one row for that person', async () => {
  const db = pretendDatabase();
  await db.store.save(LILY_PARENT, avaCopy());
  await db.store.save(LILY_PARENT, lilyCopy());
  assert.deepEqual([...db.rows.keys()], [LILY_PARENT]);
  assert.deepEqual(heldFor(db, LILY_PARENT), lilyCopy());
});

test('Task 26: when the database gives back something that is not a list of rows, load and delete fail and do not guess', async () => {
  for (const odd of [undefined, null, 'rows', { rows: [] }, 3]) {
    const store = makeStore(async () => odd);
    await assert.rejects(store.load(LILY_PARENT));
    await assert.rejects(store.remove(LILY_PARENT));
  }
  for (const row of [null, {}, { data: 7 }, { data: 'not JSON at all' }]) {
    const store = makeStore(async () => [row]);
    await assert.rejects(store.load(LILY_PARENT));
    const answer = await seen(await answerLoad(ownRequest('GET'), LILY_PARENT, store));
    assert.equal(answer.status, 503);
  }
});

// =====================================================================
// Who is signed in
// =====================================================================

test('Task 26: only text that is not blank counts as a user id', () => {
  assert.equal(signedInUserId(LILY_PARENT), LILY_PARENT);
  for (const nobody of [null, undefined, '', ' ', '   ', '\t\n', 0, 7, true, {}, [], [LILY_PARENT], { userId: LILY_PARENT }]) {
    assert.equal(signedInUserId(nobody), null, `${JSON.stringify(nobody)} is nobody`);
  }
});

for (const [name, answer, method] of THREE) {
  test(`Task 26: nobody signed in: ${name} answers "not signed in" with status 401, and no query is sent`, async () => {
    const db = await bothSaved();
    const got = await seen(await answer(requestFor(method), null, db.store));
    assert.equal(got.status, 401);
    assert.deepEqual(got.body, { ok: false, reason: 'not signed in', message: MESSAGE_FOR['not signed in'] });
    assert.equal(db.calls.length, 0);
    assert.deepEqual(heldFor(db, LILY_PARENT), lilyCopy());
    assert.deepEqual(heldFor(db, AVA_PARENT), avaCopy());
  });

  test(`Task 26: nobody signed in, with whatever the sign-in service might give in place of an id: ${name} answers 401 and no query is sent`, async () => {
    for (const nobody of [undefined, '', '   ', 7, { userId: LILY_PARENT }]) {
      const db = await bothSaved();
      const got = await answer(requestFor(method), signedInUserId(nobody), db.store);
      assert.equal(got.status, 401);
      assert.equal(db.calls.length, 0);
    }
  });

  test(`Task 26: nobody signed in and a database that fails: ${name} still answers 401, because the database is never reached`, async () => {
    const db = failingDatabase();
    const got = await answer(requestFor(method), null, db.store);
    assert.equal(got.status, 401);
    assert.equal(db.calls.length, 0);
  });

  test(`Task 26: nobody signed in and a request that names Lily's parent everywhere: ${name} answers 401 and no query is sent`, async () => {
    const db = await bothSaved();
    const request = ownRequest(method, method === 'POST' ? { ...lilyCopy(), userId: LILY_PARENT, user_id: LILY_PARENT } : undefined, {
      address: `${ADDRESS}?userId=${LILY_PARENT}&user_id=${LILY_PARENT}`,
      headers: { 'x-user-id': LILY_PARENT, 'x-clerk-user-id': LILY_PARENT, authorization: `Bearer ${LILY_PARENT}`, cookie: `userId=${LILY_PARENT}` },
    });
    const got = await answer(request, null, db.store);
    assert.equal(got.status, 401);
    assert.equal(db.calls.length, 0);
  });
}

test('Task 26: nobody signed in and a body far over the limit: save answers 401 and the body is not read', async () => {
  const db = pretendDatabase();
  const { request, asked } = streamedRequest([new Uint8Array(600_000), new Uint8Array(600_000)]);
  const got = await answerSave(request, null, db.store);
  assert.equal(got.status, 401);
  assert.equal(asked.pieces, 0);
  assert.equal(db.calls.length, 0);
});

// =====================================================================
// The user id never comes from the request
// =====================================================================

// A request from Ava's parent that names Lily's parent in every place a
// request can: the address, headers, a cookie and the body.
function requestNamingLily(method) {
  const body = method === 'POST'
    ? { ...avaCopy(), userId: LILY_PARENT, user_id: LILY_PARENT, id: LILY_PARENT, sub: LILY_PARENT }
    : undefined;
  return ownRequest(method, body, {
    address: `${ADDRESS}?userId=${LILY_PARENT}&user_id=${LILY_PARENT}&id=${LILY_PARENT}`,
    headers: {
      'x-user-id': LILY_PARENT,
      'x-userid': LILY_PARENT,
      'x-clerk-user-id': LILY_PARENT,
      'x-clerk-auth-status': 'signed-in',
      'user-id': LILY_PARENT,
      authorization: `Bearer ${LILY_PARENT}`,
      cookie: `userId=${LILY_PARENT}; user_id=${LILY_PARENT}; __session=${LILY_PARENT}`,
    },
  });
}

test("Task 26: a save as Ava's parent that names Lily's parent in the address, in headers, in a cookie and in the body lands under Ava's parent only", async () => {
  const db = pretendDatabase();
  await answerSave(ownRequest('POST', lilyCopy()), LILY_PARENT, db.store);
  db.calls.length = 0;
  const got = await answerSave(requestNamingLily('POST'), AVA_PARENT, db.store);
  assert.equal(got.status, 200);
  assert.deepEqual(db.calls.map((call) => call.values[0]), [AVA_PARENT]);
  assert.deepEqual(heldFor(db, LILY_PARENT), lilyCopy());
  assert.deepEqual(heldFor(db, AVA_PARENT), avaCopy());
  assert.equal(db.rows.get(AVA_PARENT).includes(LILY_PARENT), false);
});

test("Task 26: a load as Ava's parent that names Lily's parent in the address, in headers and in a cookie gives Ava's parent's copy", async () => {
  const db = await bothSaved();
  const got = await seen(await answerLoad(requestNamingLily('GET'), AVA_PARENT, db.store));
  assert.equal(got.status, 200);
  assert.deepEqual(got.body.data, avaCopy());
  assert.deepEqual(db.calls.map((call) => call.values), [[AVA_PARENT]]);
});

test("Task 26: a load as Ava's parent, who has no copy, that names Lily's parent everywhere answers \"no saved copy\"", async () => {
  const db = pretendDatabase();
  await answerSave(ownRequest('POST', lilyCopy()), LILY_PARENT, db.store);
  const got = await seen(await answerLoad(requestNamingLily('GET'), AVA_PARENT, db.store));
  assert.equal(got.status, 404);
  assert.equal(got.text.includes('Lily'), false);
});

test("Task 26: a delete as Ava's parent that names Lily's parent in the address, in headers and in a cookie leaves Lily's parent's copy in place", async () => {
  const db = await bothSaved();
  const got = await answerDelete(requestNamingLily('DELETE'), AVA_PARENT, db.store);
  assert.equal(got.status, 200);
  assert.deepEqual(db.calls.map((call) => call.values), [[AVA_PARENT]]);
  assert.deepEqual(heldFor(db, LILY_PARENT), lilyCopy());
  assert.equal(heldFor(db, AVA_PARENT), null);
});

test("Task 26: a delete as Ava's parent with a body that names Lily's parent leaves Lily's parent's copy in place", async () => {
  const db = await bothSaved();
  const request = ownRequest('DELETE', { userId: LILY_PARENT, user_id: LILY_PARENT });
  assert.equal((await answerDelete(request, AVA_PARENT, db.store)).status, 200);
  assert.deepEqual(heldFor(db, LILY_PARENT), lilyCopy());
});

// =====================================================================
// Two people, through the route's steps and the pretend database
// =====================================================================

test("Task 26, two people: after Lily's parent saves, a load as Ava's parent answers \"no saved copy\" (404)", async () => {
  const db = pretendDatabase();
  await answerSave(ownRequest('POST', lilyCopy()), LILY_PARENT, db.store);
  const got = await seen(await answerLoad(ownRequest('GET'), AVA_PARENT, db.store));
  assert.equal(got.status, 404);
  assert.deepEqual(got.body, { ok: false, reason: 'no saved copy', message: MESSAGE_FOR['no saved copy'] });
});

test("Task 26, two people: a delete as Ava's parent, who has no copy, answers \"no saved copy\" and leaves Lily's parent's copy in place", async () => {
  const db = pretendDatabase();
  await answerSave(ownRequest('POST', lilyCopy()), LILY_PARENT, db.store);
  const got = await seen(await answerDelete(ownRequest('DELETE'), AVA_PARENT, db.store));
  assert.equal(got.status, 404);
  assert.deepEqual(heldFor(db, LILY_PARENT), lilyCopy());
});

test('Task 26, two people: when both have a copy, each load gives that person\'s own copy', async () => {
  const db = await bothSaved();
  assert.deepEqual((await seen(await answerLoad(ownRequest('GET'), LILY_PARENT, db.store))).body.data, lilyCopy());
  assert.deepEqual((await seen(await answerLoad(ownRequest('GET'), AVA_PARENT, db.store))).body.data, avaCopy());
});

test("Task 26, two people: when both have a copy, a delete as Ava's parent deletes Ava's parent's copy only", async () => {
  const db = await bothSaved();
  assert.equal((await answerDelete(ownRequest('DELETE'), AVA_PARENT, db.store)).status, 200);
  assert.deepEqual([...db.rows.keys()], [LILY_PARENT]);
  assert.deepEqual(heldFor(db, LILY_PARENT), lilyCopy());
});

test("Task 26, two people: a save as Ava's parent does not change Lily's parent's copy", async () => {
  const db = pretendDatabase();
  await answerSave(ownRequest('POST', lilyCopy()), LILY_PARENT, db.store);
  await answerSave(ownRequest('POST', avaCopy()), AVA_PARENT, db.store);
  await answerSave(ownRequest('POST', { ...avaCopy(), checkedIds: ['ridge-01'] }), AVA_PARENT, db.store);
  assert.deepEqual(heldFor(db, LILY_PARENT), lilyCopy());
  assert.equal(db.rows.size, 2);
});

test("Task 26, two people: a save as Ava's parent after Lily's parent's delete does not bring Lily's parent's copy back", async () => {
  const db = await bothSaved();
  await answerDelete(ownRequest('DELETE'), LILY_PARENT, db.store);
  await answerSave(ownRequest('POST', { ...avaCopy(), userId: LILY_PARENT }), AVA_PARENT, db.store);
  assert.deepEqual([...db.rows.keys()], [AVA_PARENT]);
  assert.equal((await answerLoad(ownRequest('GET'), LILY_PARENT, db.store)).status, 404);
});

test('Task 26, two people: every query in a run of saves, loads and deletes by both carries the id of the person who asked, as its first value', async () => {
  const db = pretendDatabase();
  const asked = [];
  for (const who of [LILY_PARENT, AVA_PARENT, LILY_PARENT, AVA_PARENT]) {
    await answerSave(ownRequest('POST', who === LILY_PARENT ? lilyCopy() : avaCopy()), who, db.store);
    await answerLoad(ownRequest('GET'), who, db.store);
    await answerDelete(ownRequest('DELETE'), who, db.store);
    asked.push(who, who, who);
  }
  assert.deepEqual(db.calls.map((call) => call.values[0]), asked);
  for (const call of db.calls) assert.ok([SAVE_QUERY, LOAD_QUERY, DELETE_QUERY].includes(call.text));
});

// =====================================================================
// A request from another website
// =====================================================================

const SAME_SITE_CASES = [
  ['the app\'s own page (Origin names this host, Sec-Fetch-Site says same-origin)', OWN_PAGE, false],
  ['Origin names this host and there is no Sec-Fetch-Site', { host: HOST, origin: ORIGIN }, false],
  ['Origin names this host in other letter case', { host: HOST, origin: 'http://LOCALHOST:3000' }, false],
  ['no Origin, and Sec-Fetch-Site says same-origin', { host: HOST, 'sec-fetch-site': 'same-origin' }, false],
  ['no Origin, and Sec-Fetch-Site says none (the address was typed)', { host: HOST, 'sec-fetch-site': 'none' }, false],
  ['Origin names another website', { host: HOST, origin: 'https://another-site.example' }, true],
  ['Origin names another website and Sec-Fetch-Site says cross-site', { host: HOST, origin: 'https://another-site.example', 'sec-fetch-site': 'cross-site' }, true],
  ['Origin names this computer on another port', { host: HOST, origin: 'http://localhost:4000' }, true],
  ['Origin names a host that only starts like this one', { host: HOST, origin: 'http://localhost:3000.another-site.example' }, true],
  ['Origin holds this host only as a name before an @', { host: HOST, origin: 'http://localhost:3000@another-site.example' }, true],
  ['Origin names a part of another website under this one\'s name', { host: 'backpack.example', origin: 'https://other.backpack.example' }, true],
  ['Origin is the word null', { host: HOST, origin: 'null' }, true],
  ['Origin is not an address', { host: HOST, origin: 'not an address' }, true],
  ['Origin is empty', { host: HOST, origin: '' }, true],
  ['Origin is there and Host is not', { origin: ORIGIN }, true],
  ['no Origin, and Sec-Fetch-Site says cross-site', { host: HOST, 'sec-fetch-site': 'cross-site' }, true],
  ['no Origin, and Sec-Fetch-Site says same-site', { host: HOST, 'sec-fetch-site': 'same-site' }, true],
  ['Origin names this host, but Sec-Fetch-Site says cross-site', { host: HOST, origin: ORIGIN, 'sec-fetch-site': 'cross-site' }, true],
  ['Sec-Fetch-Site says same-origin, but Origin names another website', { host: HOST, origin: 'https://another-site.example', 'sec-fetch-site': 'same-origin' }, true],
];

for (const [name, headers, expected] of SAME_SITE_CASES) {
  test(`Task 26, another website: ${name}: ${expected ? 'refused' : 'not refused'}`, () => {
    assert.equal(isFromAnotherWebsite(new Headers(headers)), expected);
  });
}

// As built, and written down for the owner: see the report.
test('Task 26, another website: a request with no Origin and no Sec-Fetch-Site is not refused as another website (as built)', () => {
  assert.equal(isFromAnotherWebsite(new Headers({ host: HOST })), false);
  assert.equal(isFromAnotherWebsite(new Headers()), false);
});

test('Task 26, another website: the check comes after the sign-in check and before the store', () => {
  const other = new Headers({ host: HOST, origin: 'https://another-site.example' });
  assert.equal(refusalBeforeTheStore(null, other), 'not signed in');
  assert.equal(refusalBeforeTheStore(LILY_PARENT, other), 'another website');
  assert.equal(refusalBeforeTheStore(LILY_PARENT, new Headers(OWN_PAGE)), null);
});

for (const [name, answer, method] of THREE) {
  for (const [how, headers] of [
    ['Origin names another website', { origin: 'https://another-site.example', 'sec-fetch-site': 'cross-site' }],
    ['Origin names another website and there is no Sec-Fetch-Site', { origin: 'https://another-site.example', 'sec-fetch-site': undefined }],
    ['Origin is the word null', { origin: 'null', 'sec-fetch-site': undefined }],
  ]) {
    test(`Task 26, another website: a ${name} by a signed-in person whose ${how} is refused (403), and no query is sent`, async () => {
      const db = await bothSaved();
      const all = { ...OWN_PAGE, ...headers };
      for (const key of Object.keys(all)) if (all[key] === undefined) delete all[key];
      const init = { method, headers: all };
      if (method === 'POST') init.body = JSON.stringify(avaCopy());
      const got = await seen(await answer(new Request(ADDRESS, init), LILY_PARENT, db.store));
      assert.equal(got.status, 403);
      assert.deepEqual(got.body, { ok: false, reason: 'another website', message: MESSAGE_FOR['another website'] });
      assert.equal(db.calls.length, 0);
      assert.deepEqual(heldFor(db, LILY_PARENT), lilyCopy());
    });
  }
}

test('Task 26, another website: a save from another website with a body over the limit is refused as another website, and the body is not read', async () => {
  const db = pretendDatabase();
  const { request, asked } = streamedRequest([new Uint8Array(600_000), new Uint8Array(600_000)], {
    origin: 'https://another-site.example',
  });
  const got = await answerSave(request, LILY_PARENT, db.store);
  assert.equal(got.status, 403);
  assert.equal(asked.pieces, 0);
});

// =====================================================================
// The limit on the size of a request
// =====================================================================

test('Task 26: the limit on a request is 1,000,000 bytes', () => {
  assert.equal(MAX_REQUEST_BYTES, 1_000_000);
});

test('Task 26: the number 1,000,000 is written in one place, as one named number, and save uses that name', () => {
  const found = [...stepsText.matchAll(/1[_,]?000[_,]?000/g)];
  assert.equal(withoutNotes(stepsText).match(/1[_,]?000[_,]?000/g).length, 1);
  assert.ok(found.length >= 1);
  assert.match(stepsCode, /export const MAX_REQUEST_BYTES = 1_000_000;/);
  assert.match(stepsCode, /const body = await readBodyUpTo\(request, MAX_REQUEST_BYTES\);/);
  for (const name of [routeFile, 'lib/database.ts', 'lib/savedCopy.ts']) {
    assert.doesNotMatch(withoutNotes(read(name)), /1[_,]?000[_,]?000\b/, name);
  }
});

test('Task 26: in save, the size is checked before the body is read as data', () => {
  const save = stepsCode.slice(stepsCode.indexOf('export async function answerSave'), stepsCode.indexOf('export async function answerLoad'));
  const order = ['refusalBeforeTheStore(', 'readBodyUpTo(', 'JSON.parse(', 'saveCopy('].map((word) => save.indexOf(word));
  assert.ok(order.every((at) => at >= 0), 'all four steps are there');
  assert.deepEqual([...order].sort((a, b) => a - b), order);
});

// A body of exactly this many bytes that is a good saved copy. The
// padding sits in an extra field, which save leaves out.
function bodyOfBytes(bytes) {
  const start = JSON.stringify({ ...lilyCopy(), padding: '' });
  const body = JSON.stringify({ ...lilyCopy(), padding: 'x'.repeat(bytes - start.length) });
  assert.equal(new TextEncoder().encode(body).byteLength, bytes);
  return body;
}

test('Task 26: a body of exactly 1,000,000 bytes is read, and the copy in it is saved', async () => {
  const db = pretendDatabase();
  const got = await answerSave(ownRequest('POST', bodyOfBytes(1_000_000)), LILY_PARENT, db.store);
  assert.equal(got.status, 200);
  assert.deepEqual(heldFor(db, LILY_PARENT), lilyCopy());
});

test('Task 26: a body of 1,000,001 bytes is refused with "too large" (413), and no query is sent', async () => {
  const db = pretendDatabase();
  const got = await seen(await answerSave(ownRequest('POST', bodyOfBytes(1_000_001)), LILY_PARENT, db.store));
  assert.equal(got.status, 413);
  assert.deepEqual(got.body, { ok: false, reason: 'too large', message: MESSAGE_FOR['too large'] });
  assert.equal(db.calls.length, 0);
});

test('Task 26: a request that states a size over the limit is refused before any of its body is read', async () => {
  const db = pretendDatabase();
  const { request, asked } = streamedRequest([new TextEncoder().encode(JSON.stringify(lilyCopy()))], {
    'content-length': '1000001',
  });
  const got = await answerSave(request, LILY_PARENT, db.store);
  assert.equal(got.status, 413);
  assert.equal(asked.pieces, 0);
  assert.equal(request.bodyUsed, false);
  assert.equal(db.calls.length, 0);
});

test('Task 26: a body over the limit that states no size is refused, and the reading stops when the limit is passed', async () => {
  const db = pretendDatabase();
  const pieces = Array.from({ length: 50 }, () => new Uint8Array(100_000).fill(120));
  const { request, asked } = streamedRequest(pieces);
  const got = await answerSave(request, LILY_PARENT, db.store);
  assert.equal(got.status, 413);
  assert.equal(asked.pieces, 11, 'eleven pieces of 100,000 bytes pass the limit; the other 39 are never asked for');
  assert.equal(db.calls.length, 0);
});

test('Task 26: a body over the limit that states a small size is refused all the same', async () => {
  const db = pretendDatabase();
  const pieces = Array.from({ length: 12 }, () => new Uint8Array(100_000).fill(120));
  const { request } = streamedRequest(pieces, { 'content-length': '10' });
  const got = await answerSave(request, LILY_PARENT, db.store);
  assert.equal(got.status, 413);
  assert.equal(db.calls.length, 0);
});

test('Task 26: a stated size that is not a number does not switch the limit off', async () => {
  const pieces = Array.from({ length: 12 }, () => new Uint8Array(100_000).fill(120));
  for (const stated of ['many', '-5', '1e3', '']) {
    const { request } = streamedRequest(pieces, { 'content-length': stated });
    const got = await readBodyUpTo(request, MAX_REQUEST_BYTES);
    assert.deepEqual(got, { ok: false, reason: 'too large' }, `stated size "${stated}"`);
  }
});

test('Task 26: the limit counts bytes, not letters: 500,001 two-byte letters are refused and 400,000 are read', async () => {
  const over = await readBodyUpTo(ownRequest('POST', 'é'.repeat(500_001)), MAX_REQUEST_BYTES);
  assert.deepEqual(over, { ok: false, reason: 'too large' });
  const under = await readBodyUpTo(ownRequest('POST', 'é'.repeat(400_000)), MAX_REQUEST_BYTES);
  assert.equal(under.ok, true);
  assert.equal(under.text, 'é'.repeat(400_000));
});

test('Task 26: a body that arrives in pieces, with a letter cut in two between pieces, is read back whole', async () => {
  const bytes = new TextEncoder().encode(JSON.stringify({ ...lilyCopy(), checkedIds: ['é-01'] }));
  const cut = bytes.indexOf(0xc3) + 1;
  const { request } = streamedRequest([bytes.slice(0, cut), bytes.slice(cut)]);
  const db = pretendDatabase();
  assert.equal((await answerSave(request, LILY_PARENT, db.store)).status, 200);
  assert.deepEqual(heldFor(db, LILY_PARENT).checkedIds, ['é-01']);
});

test('Task 26: a body that breaks off while it is read answers "not a saved copy", and no query is sent', async () => {
  const body = new ReadableStream({
    pull(controller) {
      controller.error(new Error(ERROR_TEXT));
    },
  });
  const request = new Request(ADDRESS, { method: 'POST', headers: OWN_PAGE, body, duplex: 'half' });
  const db = pretendDatabase();
  const got = await seen(await answerSave(request, LILY_PARENT, db.store));
  assert.equal(got.status, 400);
  for (const word of ERROR_WORDS) assert.equal(got.text.includes(word), false);
  assert.equal(db.calls.length, 0);
});

test('Task 26: a copy over 200,000 characters inside a request under 1,000,000 bytes is refused with "too large" (413), and no query is sent', async () => {
  const db = pretendDatabase();
  const copy = { ...lilyCopy(), checkedIds: ['x'.repeat(200_000)] };
  const got = await seen(await answerSave(ownRequest('POST', copy), LILY_PARENT, db.store));
  assert.equal(got.status, 413);
  assert.equal(got.body.reason, 'too large');
  assert.equal(db.calls.length, 0);
});

// =====================================================================
// Each answer: its status code and its fixed message
// =====================================================================

test('Task 26: the six reasons for a no have these status codes: 401, 403, 413, 400, 404, 503', () => {
  assert.deepEqual(STATUS_FOR, {
    'not signed in': 401,
    'another website': 403,
    'too large': 413,
    'not a saved copy': 400,
    'no saved copy': 404,
    'database did not answer': 503,
  });
});

test('Task 26: each reason has one short fixed message: plain words, one line, no number, no address', () => {
  assert.deepEqual(Object.keys(MESSAGE_FOR).sort(), Object.keys(STATUS_FOR).sort());
  for (const [reason, message] of Object.entries(MESSAGE_FOR)) {
    assert.equal(typeof message, 'string', reason);
    assert.ok(message.length > 0 && message.length <= 60, `${reason}: "${message}" is short`);
    assert.match(message, /^[A-Za-z ]+\.$/, `${reason}: "${message}" is plain words and a full stop`);
  }
});

for (const reason of ['not signed in', 'another website', 'too large', 'not a saved copy', 'no saved copy', 'database did not answer']) {
  test(`Task 26: the answer for "${reason}" holds its status code, the reason, its fixed message, and nothing else`, async () => {
    const got = await seen(refuse(reason));
    assert.equal(got.status, STATUS_FOR[reason]);
    assert.deepEqual(got.body, { ok: false, reason, message: MESSAGE_FOR[reason] });
    assert.equal(got.response.headers.get('cache-control'), 'no-store');
    assert.deepEqual([...got.response.headers.keys()].sort(), ['cache-control', 'content-type']);
  });
}

test('Task 26: a save that worked answers 200 with { ok: true } and nothing else', async () => {
  const db = pretendDatabase();
  const got = await seen(await answerSave(ownRequest('POST', lilyCopy()), LILY_PARENT, db.store));
  assert.equal(got.status, 200);
  assert.deepEqual(got.body, { ok: true });
  assert.equal(got.response.headers.get('cache-control'), 'no-store');
});

test('Task 26: a load that worked answers 200 with the four parts of the copy and nothing else', async () => {
  const db = await bothSaved();
  const got = await seen(await answerLoad(ownRequest('GET'), LILY_PARENT, db.store));
  assert.equal(got.status, 200);
  assert.deepEqual(got.body, { ok: true, data: lilyCopy() });
  assert.equal(got.response.headers.get('cache-control'), 'no-store');
});

test('Task 26: a delete that worked answers 200 with { ok: true }; the same delete again answers "no saved copy" (404)', async () => {
  const db = await bothSaved();
  const first = await seen(await answerDelete(ownRequest('DELETE'), LILY_PARENT, db.store));
  assert.equal(first.status, 200);
  assert.deepEqual(first.body, { ok: true });
  const second = await seen(await answerDelete(ownRequest('DELETE'), LILY_PARENT, db.store));
  assert.equal(second.status, 404);
  assert.deepEqual(second.body, { ok: false, reason: 'no saved copy', message: MESSAGE_FOR['no saved copy'] });
});

test('Task 26: a load when there is no saved copy answers "no saved copy" (404)', async () => {
  const got = await seen(await answerLoad(ownRequest('GET'), LILY_PARENT, pretendDatabase().store));
  assert.equal(got.status, 404);
  assert.equal(got.body.reason, 'no saved copy');
});

const BAD_BODIES = [
  ['no body at all', undefined],
  ['an empty body', ''],
  ['text that is not JSON', 'MADE-UP-BODY-WORDS-4410 { not JSON'],
  ['an empty object', '{}'],
  ['a list', '[]'],
  ['the word null', 'null'],
  ['a copy with a part missing', JSON.stringify({ children: [], districtSources: [], items: [] })],
  ['a copy whose items are text', JSON.stringify({ ...lilyCopy(), items: 'MADE-UP-BODY-WORDS-4410' })],
];

for (const [name, body] of BAD_BODIES) {
  test(`Task 26: a save with ${name} answers "not a saved copy" (400), repeats none of the body, and sends no query`, async () => {
    const db = pretendDatabase();
    const got = await seen(await answerSave(ownRequest('POST', body), LILY_PARENT, db.store));
    assert.equal(got.status, 400);
    assert.deepEqual(got.body, { ok: false, reason: 'not a saved copy', message: MESSAGE_FOR['not a saved copy'] });
    assert.equal(got.text.includes('4410'), false);
    assert.equal(db.calls.length, 0);
  });
}

test('Task 26: no answer, of any kind, holds the user id of the person who asked', async () => {
  const db = pretendDatabase();
  const answers = [
    await answerSave(ownRequest('POST', lilyCopy()), LILY_PARENT, db.store),
    await answerLoad(ownRequest('GET'), LILY_PARENT, db.store),
    await answerDelete(ownRequest('DELETE'), LILY_PARENT, db.store),
    await answerLoad(ownRequest('GET'), LILY_PARENT, db.store),
    await answerDelete(ownRequest('DELETE'), LILY_PARENT, db.store),
    await answerSave(ownRequest('POST', '{}'), LILY_PARENT, db.store),
    await answerSave(ownRequest('POST', lilyCopy()), LILY_PARENT, failingDatabase().store),
  ];
  assert.deepEqual(answers.map((answer) => answer.status), [200, 200, 200, 404, 404, 400, 503]);
  for (const answer of answers) {
    const text = await answer.text();
    assert.equal(text.includes(LILY_PARENT), false);
    assert.equal(text.includes('user_test'), false);
    for (const [, value] of answer.headers) assert.equal(value.includes('user_test'), false);
  }
});

// =====================================================================
// The database does not answer
// =====================================================================

for (const [name, answer, method] of THREE) {
  test(`Task 26: the database fails: ${name} answers "database did not answer" (503) with its fixed message, and does not throw`, async () => {
    const db = failingDatabase();
    const got = await seen(await answer(requestFor(method), LILY_PARENT, db.store));
    assert.equal(got.status, 503);
    assert.deepEqual(got.body, {
      ok: false,
      reason: 'database did not answer',
      message: MESSAGE_FOR['database did not answer'],
    });
    assert.equal(db.calls.length, 1, 'the database was asked once, not again and again');
  });

  test(`Task 26: the database fails: the answer of ${name} and the log hold none of the error's own text`, async () => {
    const db = failingDatabase();
    let got;
    const lines = await logLinesDuring(async () => {
      got = await seen(await answer(requestFor(method), LILY_PARENT, db.store));
    });
    assert.deepEqual(lines, [], 'nothing was written to the log');
    const everything = got.text + JSON.stringify([...got.response.headers]) + got.response.statusText;
    for (const word of ERROR_WORDS) assert.equal(everything.includes(word), false, `the answer holds "${word}"`);
  });

  test(`Task 26: DATABASE_URL is not set: ${name} with the real store answers 503 with the fixed message, writes nothing to the log and uses no network`, async () => {
    delete process.env.DATABASE_URL;
    const before = realFetchCalls;
    let got;
    const lines = await logLinesDuring(async () => {
      got = await seen(await answer(requestFor(method), LILY_PARENT, databaseStore()));
    });
    assert.equal(got.status, 503);
    assert.deepEqual(got.body, {
      ok: false,
      reason: 'database did not answer',
      message: MESSAGE_FOR['database did not answer'],
    });
    assert.deepEqual(lines, []);
    assert.equal(realFetchCalls, before);
  });

  test(`Task 26: DATABASE_URL is only blanks: ${name} with the real store answers 503 and uses no network`, async () => {
    process.env.DATABASE_URL = '   ';
    const before = realFetchCalls;
    try {
      const got = await answer(requestFor(method), LILY_PARENT, databaseStore());
      assert.equal(got.status, 503);
      assert.equal(realFetchCalls, before);
    } finally {
      delete process.env.DATABASE_URL;
    }
  });
}

// The setting here is a made-up word, not an address. The database
// package refuses it, and its own error text repeats the setting.
const NOT_AN_ADDRESS = 'MADE-UP-NOT-AN-ADDRESS-5521';

test('Task 26: when the database package itself fails, the real store throws a short fixed text that repeats nothing of the setting', async () => {
  process.env.DATABASE_URL = NOT_AN_ADDRESS;
  try {
    const store = databaseStore();
    for (const work of [() => store.load(LILY_PARENT), () => store.remove(LILY_PARENT), () => store.save(LILY_PARENT, lilyCopy())]) {
      let caught;
      const lines = await logLinesDuring(async () => {
        try {
          await work();
        } catch (error) {
          caught = error;
        }
      });
      assert.ok(caught instanceof Error, 'the store failed');
      assert.equal(caught.message, 'the database did not answer');
      assert.equal(caught.cause, undefined, 'the first error is not kept');
      assert.equal(String(caught.stack).includes('5521'), false);
      assert.deepEqual(lines, []);
    }
  } finally {
    delete process.env.DATABASE_URL;
  }
});

for (const [name, answer, method] of THREE) {
  test(`Task 26: when the database package itself fails, ${name} answers 503, and the answer and the log repeat nothing of the setting`, async () => {
    process.env.DATABASE_URL = NOT_AN_ADDRESS;
    try {
      let got;
      const lines = await logLinesDuring(async () => {
        got = await seen(await answer(requestFor(method), LILY_PARENT, databaseStore()));
      });
      assert.equal(got.status, 503);
      assert.equal(got.text.includes('5521'), false);
      assert.equal(got.text.includes('MADE-UP'), false);
      assert.deepEqual(lines, []);
    } finally {
      delete process.env.DATABASE_URL;
    }
  });
}

test('Task 26: making the real store reads no setting and uses no network', () => {
  const before = realFetchCalls;
  const seenReads = [];
  const real = process.env;
  process.env = new Proxy(real, {
    get(target, key) {
      seenReads.push(String(key));
      return target[key];
    },
  });
  try {
    databaseStore();
  } finally {
    process.env = real;
  }
  assert.deepEqual(seenReads, []);
  assert.equal(realFetchCalls, before);
});

// =====================================================================
// Known fields only
// =====================================================================

const EXTRA = {
  passcode: 'made-up-passcode-6612',
  userId: LILY_PARENT,
  user_id: LILY_PARENT,
  anything: { deep: ['made-up-6612'] },
  Name: 'made-up-6612',
};

test('Task 26: extra fields inside an item are not saved: the saved item holds its 16 known fields only', async () => {
  const db = pretendDatabase();
  const copy = lilyCopy();
  copy.items = copy.items.map((item) => ({ ...EXTRA, ...item, ...EXTRA }));
  const got = await answerSave(ownRequest('POST', copy), AVA_PARENT, db.store);
  assert.equal(got.status, 200);
  for (const item of heldFor(db, AVA_PARENT).items) assert.deepEqual(Object.keys(item).sort(), [...ITEM_FIELDS].sort());
  assert.deepEqual(heldFor(db, AVA_PARENT), lilyCopy());
  for (const word of ['6612', 'passcode', LILY_PARENT, 'anything']) {
    assert.equal(db.rows.get(AVA_PARENT).includes(word), false, `the saved text holds "${word}"`);
  }
});

test('Task 26: extra fields inside a child are not saved: the saved child holds name, grade, school and color only', async () => {
  const db = pretendDatabase();
  const copy = lilyCopy();
  copy.children = copy.children.map((child) => ({ ...EXTRA, ...child }));
  const got = await answerSave(ownRequest('POST', copy), AVA_PARENT, db.store);
  assert.equal(got.status, 200);
  for (const child of heldFor(db, AVA_PARENT).children) assert.deepEqual(Object.keys(child).sort(), [...CHILD_FIELDS].sort());
  assert.deepEqual(heldFor(db, AVA_PARENT), lilyCopy());
  for (const word of ['6612', 'passcode', LILY_PARENT]) {
    assert.equal(db.rows.get(AVA_PARENT).includes(word), false, `the saved text holds "${word}"`);
  }
});

for (const field of ['passcode', 'userId', 'user_id', 'clerkUserId', 'owner', 'DATABASE_URL', 'week', 'savedAt', 'toString']) {
  test(`Task 26: a field named "${field}" inside an item and inside a child is not saved`, async () => {
    const db = pretendDatabase();
    const copy = lilyCopy();
    copy.items[0][field] = 'made-up-6612';
    copy.children[0][field] = 'made-up-6612';
    assert.equal((await answerSave(ownRequest('POST', copy), LILY_PARENT, db.store)).status, 200);
    assert.equal(db.rows.get(LILY_PARENT).includes('6612'), false);
    assert.deepEqual(heldFor(db, LILY_PARENT), lilyCopy());
  });
}

test('Task 26: the known fields of an item are exactly the 16 fields the saved samples give an item', () => {
  const names = new Set();
  for (const item of sampleCopy().items) for (const name of Object.keys(item)) names.add(name);
  assert.deepEqual([...names].sort(), [...ITEM_FIELDS].sort());
  const children = new Set();
  for (const child of sampleCopy().children) for (const name of Object.keys(child)) children.add(name);
  assert.deepEqual([...children].sort(), [...CHILD_FIELDS].sort());
});

test('Task 26: a known field that an item does not have is not added', async () => {
  const db = pretendDatabase();
  const copy = lilyCopy();
  copy.items = [{ id: 'maple-09', title: 'Made-up thing', source: 'Maple Grove Elementary', originalSentence: 'A made-up sentence.', passcode: 'made-up-6612' }];
  copy.checkedIds = [];
  assert.equal((await answerSave(ownRequest('POST', copy), LILY_PARENT, db.store)).status, 200);
  assert.deepEqual(Object.keys(heldFor(db, LILY_PARENT).items[0]).sort(), ['id', 'originalSentence', 'source', 'title']);
});

test('Task 26: a copy made from samples/sample-results.json saves and loads back with nothing missing', async () => {
  const db = pretendDatabase();
  const copy = sampleCopy();
  assert.equal(copy.items.length, 27);
  assert.equal(copy.children.length, 2);
  const saved = await answerSave(ownRequest('POST', copy), LILY_PARENT, db.store);
  assert.equal(saved.status, 200);
  assert.deepEqual(heldFor(db, LILY_PARENT), sampleCopy());
  const loaded = await seen(await answerLoad(ownRequest('GET'), LILY_PARENT, db.store));
  assert.equal(loaded.status, 200);
  assert.deepEqual(loaded.body, { ok: true, data: sampleCopy() });
  assert.equal(JSON.stringify(loaded.body.data), JSON.stringify(sampleCopy()), 'the same text, in the same order');
});

test('Task 26: the sample copy with extra fields planted in every item and child saves as the sample copy itself', async () => {
  const db = pretendDatabase();
  const copy = sampleCopy();
  copy.items = copy.items.map((item) => ({ ...item, ...EXTRA }));
  copy.children = copy.children.map((child) => ({ ...child, ...EXTRA }));
  assert.equal((await answerSave(ownRequest('POST', copy), LILY_PARENT, db.store)).status, 200);
  assert.deepEqual(heldFor(db, LILY_PARENT), sampleCopy());
});

test('Task 26: a row that holds extra fields inside an item or a child comes back from a load without them', async () => {
  const db = pretendDatabase();
  const row = lilyCopy();
  row.items[0].passcode = 'made-up-6612';
  row.children[0].userId = AVA_PARENT;
  row.extra = 'made-up-6612';
  db.rows.set(LILY_PARENT, JSON.stringify(row));
  const got = await seen(await answerLoad(ownRequest('GET'), LILY_PARENT, db.store));
  assert.equal(got.status, 200);
  assert.deepEqual(got.body.data, lilyCopy());
  assert.equal(got.text.includes('6612'), false);
});

test('Task 26: the known-fields rule holds in the plain functions too, with a store kept in memory', async () => {
  let kept = null;
  const store = {
    async save(userId, data) {
      kept = JSON.stringify(data);
    },
    async load() {
      return JSON.parse(kept);
    },
    async remove() {
      return true;
    },
  };
  const copy = lilyCopy();
  copy.items[0].passcode = 'made-up-6612';
  copy.children[0].passcode = 'made-up-6612';
  assert.deepEqual(await saveCopy(copy, () => LILY_PARENT, store), { ok: true });
  assert.equal(kept.includes('6612'), false);
  assert.deepEqual(await loadCopy(() => LILY_PARENT, store), { ok: true, data: lilyCopy() });
});

// =====================================================================
// The setup command, read as text. It is never run or loaded here.
// =====================================================================

const setupConstant = (name) => {
  const found = setupCode.match(new RegExp(`export const ${name} = "([^"]*)";`));
  assert.ok(found, `the setup command holds ${name} as one fixed line`);
  return found[1];
};

test('Task 26: the setup command creates the table saved_copies only if it is not there yet', () => {
  const query = setupConstant('CREATE_TABLE_QUERY');
  assert.ok(query.startsWith('CREATE TABLE IF NOT EXISTS saved_copies ('));
  assert.equal(query.split('IF NOT EXISTS').length - 1, 1);
});

test('Task 26: the table has three columns: user_id (text, the key), data, saved_at', () => {
  const query = setupConstant('CREATE_TABLE_QUERY');
  const inside = query.slice(query.indexOf('(') + 1, query.lastIndexOf(')'));
  const columns = inside.split(', ').map((column) => column.split(' ')[0]);
  assert.deepEqual(columns, ['user_id', 'data', 'saved_at']);
  assert.match(inside, /^user_id text PRIMARY KEY, /);
});

test('Task 26: the setup command holds no command that removes or empties a table, a row or a column', () => {
  assert.doesNotMatch(setupCode, /\b(drop|truncate|delete|alter|update|insert|replace|rename|grant|revoke)\b/i);
  assert.doesNotMatch(setupConstant('CREATE_TABLE_QUERY'), /;|--|\bOR REPLACE\b/i);
});

test('Task 26: the setup command sends one query, the create-table text, and holds no other query text', () => {
  assert.equal(setupCode.split('.query(').length - 1, 1);
  assert.match(setupCode, /await sql\.query\(CREATE_TABLE_QUERY\);/);
  assert.doesNotMatch(setupCode, /`|sql\(|\.unsafe\(|\.transaction\(/);
  assert.equal(setupCode.split(/\bCREATE\b/).length - 1, 1);
});

test('Task 26: the setup command prints one of two fixed plain lines, and nothing else', () => {
  const prints = [...setupCode.matchAll(/\bprint\(([^)]*)\)/g)].map((m) => m[1]);
  assert.deepEqual(prints, ['FAILED_LINE', 'READY_LINE']);
  assert.equal(setupCode.split('console').length - 1, 1, 'console is named once');
  assert.match(setupCode, /const print = options\.print \?\? console\.log;/);
  assert.doesNotMatch(setupCode, /process\.stdout|process\.stderr|\bthrow\b(?! new Error\("the database address is not set"\))/);
  assert.match(setupCode, /\} catch \{ print\(FAILED_LINE\); return false; \} print\(READY_LINE\); return true; \}/);
});

test('Task 26: the two lines the setup command prints are plain sentences that hold no address', () => {
  const ready = setupConstant('READY_LINE');
  const failed = setupConstant('FAILED_LINE');
  assert.equal(ready, 'The table saved_copies is ready. Nothing was deleted.');
  assert.ok(failed.startsWith('The table could not be set up.'));
  for (const line of [ready, failed]) {
    assert.doesNotMatch(line, /:\/\/|@|\$\{|\\n/);
  }
});

test('Task 26: the setup command never prints the address: the address is used once, to connect', () => {
  const uses = [...setupCode.matchAll(/[^;{}]*\baddress\b[^;{}]*[;{]/g)].map((m) => m[0].trim());
  assert.deepEqual(uses, [
    'const address = (env.DATABASE_URL ?? "").trim();',
    'if (address === "") throw new Error("the database address is not set");',
    'const sql = connect(address);',
  ]);
  assert.equal(setupCode.split('DATABASE_URL').length - 1, 2, 'once read, once named in the "did not work" line');
});

test('Task 26: the setup command never prints an error\'s own text: its one catch does not keep the error', () => {
  const catches = [...setupCode.matchAll(/catch\s*(\([^)]*\))?\s*\{/g)];
  assert.equal(catches.length, 1);
  assert.equal(catches[0][1], undefined);
  assert.doesNotMatch(setupCode, /\.message\b|\.stack\b|\.catch\(|process\.on\(/);
});

test('Task 26: the setup command does its work only when started as a command, and opens no settings file itself', () => {
  assert.match(setupCode, /if \(process\.argv\[1\] && import\.meta\.url === pathToFileURL\(process\.argv\[1\]\)\.href\) \{ const worked = await setupDatabase\(\); process\.exitCode = worked \? 0 : 1; \}$/);
  assert.doesNotMatch(setupCode, /readFile|node:fs|dotenv|loadEnvFile/);
  const froms = [...setupCode.matchAll(/from "([^"]+)"/g)].map((m) => m[1]);
  assert.deepEqual(froms, ['node:url', '@neondatabase/serverless']);
});

test('Task 26: the build notes give the owner the exact setup command and the two lines it can print', () => {
  const notes = read('work/build-notes.md');
  const entry = notes.slice(notes.lastIndexOf('## Task 26, try'));
  assert.ok(entry.includes('node --env-file=.env.local scripts/setup-database.mjs'));
  assert.ok(entry.includes(setupConstant('READY_LINE')));
  assert.ok(entry.includes(setupConstant('FAILED_LINE')));
  assert.ok(setupText.includes('node --env-file=.env.local scripts/setup-database.mjs'));
});

// ---------- No network ----------

test('Task 26: none of these tests used the network', () => {
  assert.equal(realFetchCalls, 0);
});

test('Task 26: these tests leave no database setting behind', () => {
  assert.equal(process.env.DATABASE_URL, undefined);
});

test('Task 26: the two made-up user ids are the only ones these tests use', () => {
  assert.deepEqual(USER_IDS, ['user_test_lily_parent', 'user_test_ava_parent']);
});
