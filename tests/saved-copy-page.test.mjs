// Free tests for Task 27: the three buttons on the page
// (lib/savedCopyPage.ts, app/SavedCopySection.tsx, app/BackpackApp.tsx,
// app/AccountButtons.tsx).
//
// Three kinds of test are in this file:
//   1. The plain code in lib/savedCopyPage.ts is loaded and run.
//   2. The code of the page is read as text.
//   3. The two page files are run without a browser. The test turns
//      their code into plain JavaScript with the TypeScript tool that
//      is already installed, and hands them stand-ins:
//        - a small stand-in for React (state, and a tree of what would
//          be on screen), so a test can "click" a button by calling
//          the function the button holds;
//        - a stand-in for the network (fetch) that writes down every
//          request and answers with the route's own plain steps, a
//          made-up user id and a store kept in memory;
//        - a stand-in for the browser's storage.
//      This is not a real browser and not a real signed-in person. It
//      shows what the code does when a button's function is called.
//
// Only made-up data is used: Lily, Ava, Maple Grove Elementary,
// Ridgeview Middle School, Cedar Valley.
//
// These tests sign nobody in, reach no database, call no AI, use no
// network, and open no settings file. No database address is written here.

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';
import path from 'node:path';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const read = (name) => readFileSync(path.join(root, name), 'utf8');

// The tests run with no database address set, whatever the terminal holds.
delete process.env.DATABASE_URL;

// ---------- The stand-in for the network ----------

// Every request the code under test sends lands here. A test puts its
// own answer function in "answerWith". With none, the request fails.
const network = { calls: [], answerWith: null };
globalThis.fetch = async (address, init = {}) => {
  network.calls.push({ address, init });
  if (network.answerWith === null) throw new Error('the real network is blocked in tests');
  return network.answerWith(address, init);
};
function freshNetwork(answerWith = null) {
  network.calls = [];
  network.answerWith = answerWith;
}

// ---------- The stand-in for the browser's storage ----------

const device = { texts: new Map(), refuseSaves: false };
globalThis.window = {
  localStorage: {
    getItem: (key) => (device.texts.has(key) ? device.texts.get(key) : null),
    setItem: (key, value) => {
      if (device.refuseSaves) throw new Error('MADE-UP storage is full');
      device.texts.set(key, String(value));
    },
  },
};
function freshDevice() {
  device.texts = new Map();
  device.refuseSaves = false;
}

// ---------- The plain code ----------

const pageCode = await import('../lib/savedCopyPage.ts');
const {
  LOAD_QUESTION,
  DELETE_QUESTION,
  SAVED_WORDS,
  LOADED_WORDS,
  DELETED_WORDS,
  NOTHING_TO_LOAD_WORDS,
  NOTHING_TO_DELETE_WORDS,
  NOT_REACHED_WORDS,
  NOT_REACHED_UNSURE_WORDS,
  TOO_LARGE_WORDS,
  NOT_A_COPY_WORDS,
  SIGNED_OUT_WORDS,
  DEVICE_SAVE_FAILED_WORDS,
  outcomeOf,
  messageFor,
  messageForAnswer,
  partsToSave,
  copyFromAnswer,
} = pageCode;
const routeSteps = await import('../lib/savedCopyRoute.ts');
const { refuse, STATUS_FOR, answerSave, answerLoad, answerDelete } = routeSteps;
const storage = await import('../lib/storage.ts');
const appData = await import('../lib/appData.ts');
const sampleSettings = await import('../lib/sampleSettings.ts');
const todo = await import('../lib/todo.ts');
const week = await import('../lib/week.ts');
const sampleFile = JSON.parse(read('samples/sample-results.json'));

// ---------- The approved words, typed here from Task 27 ----------

const APPROVED = {
  heading: 'Your saved copy',
  saveButton: 'Save to my account',
  loadButton: 'Load my saved copy',
  deleteButton: 'Delete my saved copy',
  note: 'Use made-up names only. Do not save a real child or school.',
  saved: 'Saved to your account.',
  loadQuestion:
    'Load your saved copy? It replaces the family list, the items and the checkmarks on this device.',
  loaded: 'Your saved copy is loaded on this device.',
  nothingToLoad: 'You have no saved copy.',
  deleteQuestion:
    'Delete your saved copy? It is removed from your account. What is on this device stays.',
  deleted: 'Your saved copy is deleted from your account.',
  nothingToDelete: 'You have no saved copy to delete.',
  notReached:
    'The saved copy could not be reached. Nothing was changed. Please try again in a minute.',
  notReachedUnsure:
    'The saved copy could not be reached. It may or may not have been changed. Please try again in a minute.',
  yesLoad: 'Yes, load',
  noLoad: 'No, keep mine',
  yesDelete: 'Yes, delete',
  noDelete: 'No, keep it',
  tooLarge: 'This is too much to save to your account. Nothing was saved.',
  notACopy: 'This could not be saved to your account. Nothing was saved.',
  signedOut: 'You are signed out. Sign in again to use your saved copy.',
  deviceSaveFailed:
    "Your saved copy is on screen, but it could not be saved on this device. It may be gone when you reload the page. This can happen when the browser's storage is full or turned off.",
};

// The only words that may ever show as a message under the buttons.
const EVERY_MESSAGE = [
  APPROVED.saved,
  APPROVED.loaded,
  APPROVED.nothingToLoad,
  APPROVED.deleted,
  APPROVED.nothingToDelete,
  APPROVED.notReached,
  APPROVED.notReachedUnsure,
  APPROVED.tooLarge,
  APPROVED.notACopy,
  APPROVED.signedOut,
  APPROVED.deviceSaveFailed,
];

// The two old texts that must be gone.
const OLD_YET = 'You have no saved copy yet';
const OLD_STAND_IN = 'The saved copy could not be reached. Please try again in a minute.';

// ---------- Reading code as text ----------

const oneLine = (text) => text.replace(/\s+/g, ' ').trim();
// The code without its notes, so a note that names something does not count.
const withoutNotes = (text) =>
  text
    .replace(/\{\/\*[\s\S]*?\*\/\}/g, '')
    .replace(/\/\*[\s\S]*?\*\//g, '')
    .replace(/^\s*\/\/.*$/gm, '');

// Every code file in app/ and lib/.
function appAndLibFiles() {
  const found = [];
  for (const folder of ['app', 'lib']) {
    for (const name of readdirSync(path.join(root, folder), { recursive: true })) {
      if (/\.(ts|tsx|mjs|js|cjs|json|css)$/.test(name)) found.push(path.join(folder, name));
    }
  }
  return found.sort();
}

const sectionFile = 'app/SavedCopySection.tsx';
const sectionText = read(sectionFile);
const sectionCode = oneLine(withoutNotes(sectionText));
const appFileText = read('app/BackpackApp.tsx');
const appFileCode = oneLine(withoutNotes(appFileText));
const accountCode = oneLine(withoutNotes(read('app/AccountButtons.tsx')));
const pageLibText = read('lib/savedCopyPage.ts');
const pageLibCode = oneLine(withoutNotes(pageLibText));

// The code of one function in the section file, from its first line to
// the start of the next function or of the screen part.
function functionCode(name) {
  const start = sectionCode.search(new RegExp(`(async )?function ${name}\\(`));
  assert.notEqual(start, -1, `the function ${name} is in ${sectionFile}`);
  const rest = sectionCode.slice(start + 10);
  const end = rest.search(/ (async )?function \w+\(| return \( </);
  return sectionCode.slice(start, end === -1 ? undefined : start + 10 + end);
}

// ---------- The stand-in for React ----------

const Suspense = Symbol('Suspense');
const Fragment = Symbol('Fragment');
let mounted = null;
const hookOf = (make) => {
  const place = mounted;
  const index = place.index++;
  if (!(index in place.hooks)) place.hooks[index] = make();
  return [place, index];
};
const reactStandIn = {
  Suspense,
  Fragment,
  useState(first) {
    const [place, index] = hookOf(() => (typeof first === 'function' ? first() : first));
    const set = (next) => {
      place.hooks[index] = typeof next === 'function' ? next(place.hooks[index]) : next;
    };
    return [place.hooks[index], set];
  },
  useRef(first) {
    const [place, index] = hookOf(() => ({ current: first }));
    return place.hooks[index];
  },
  useSyncExternalStore: (listen, inBrowser) => inBrowser(),
  // Code that runs by itself when a part is first shown runs here at once.
  useEffect(work) {
    const [place, index] = hookOf(() => ({ ran: false }));
    if (!place.hooks[index].ran) {
      place.hooks[index].ran = true;
      work();
    }
  },
  useLayoutEffect(work) {
    reactStandIn.useEffect(work);
  },
  useCallback: (work) => work,
  useMemo: (work) => work(),
};
const element = (type, props, key) => ({ type, props: props ?? {}, key });
const jsxStandIn = { jsx: element, jsxs: element, Fragment };

// Put one part of the page "on screen". draw() gives what it shows now.
function mount(part, props) {
  const place = { hooks: [], index: 0 };
  return {
    draw(nextProps = props) {
      props = nextProps;
      place.index = 0;
      mounted = place;
      try {
        return part(props);
      } finally {
        mounted = null;
      }
    },
  };
}

// Every element in a tree, each with the elements it sits inside.
function everyElement(node, inside = [], found = []) {
  if (Array.isArray(node)) {
    for (const entry of node) everyElement(entry, inside, found);
  } else if (node !== null && typeof node === 'object' && 'type' in node && 'props' in node) {
    found.push({ node, inside });
    everyElement(node.props.children, [...inside, node], found);
  }
  return found;
}

// The words of a tree, the way a person would read them.
function wordsOf(node) {
  if (typeof node === 'string' || typeof node === 'number') return String(node);
  if (Array.isArray(node)) return node.map(wordsOf).join(' ');
  if (node !== null && typeof node === 'object' && 'props' in node) return wordsOf(node.props.children);
  return '';
}

// The pieces of text in a tree, one for each element that holds text itself.
function textPieces(tree) {
  const found = [];
  for (const { node } of everyElement(tree)) {
    const own = [node.props.children].flat().filter((c) => typeof c === 'string');
    if (own.length > 0) found.push(oneLine(own.join(' ')));
  }
  return found;
}

const buttonsOf = (tree) =>
  everyElement(tree)
    .filter(({ node }) => node.type === 'button')
    .map(({ node }) => ({ label: oneLine(wordsOf(node)), props: node.props }));
const buttonNamed = (tree, label) => {
  const found = buttonsOf(tree).filter((b) => b.label === label);
  assert.equal(found.length, 1, `one button named "${label}" is on screen`);
  return found[0];
};
const messageOf = (tree) => {
  const found = everyElement(tree).filter(({ node }) => node.props.role === 'status');
  assert.ok(found.length <= 1, 'at most one message is on screen');
  return found.length === 1 ? oneLine(wordsOf(found[0].node)) : null;
};
const questionOf = (tree) => {
  const found = everyElement(tree).filter(({ node }) => node.props.role === 'group');
  return found.length === 0 ? null : oneLine(wordsOf(found[0].node.props.children[0]));
};

// ---------- Turning the page files into code that runs ----------

const ts = createRequire(import.meta.url)('typescript');

function loadPageFile(file, standIns) {
  const out = ts.transpileModule(read(file), {
    fileName: file,
    compilerOptions: {
      module: ts.ModuleKind.CommonJS,
      target: ts.ScriptTarget.ES2022,
      jsx: ts.JsxEmit.ReactJSX,
      esModuleInterop: true,
    },
  });
  const holder = { exports: {} };
  const need = (name) => {
    assert.ok(Object.hasOwn(standIns, name), `${file} imports "${name}", which this test knows`);
    return standIns[name];
  };
  new Function('require', 'module', 'exports', out.outputText)(need, holder, holder.exports);
  return holder.exports;
}

// A part of the page that is not under test: it shows nothing.
const blankPart = (name) => {
  const part = () => null;
  Object.defineProperty(part, 'name', { value: name });
  return { __esModule: true, default: part };
};

const clerkStandIn = {
  Show: 'Clerk-Show',
  SignInButton: 'Clerk-SignInButton',
  SignUpButton: 'Clerk-SignUpButton',
  UserButton: 'Clerk-UserButton',
};
const accountButtons = loadPageFile('app/AccountButtons.tsx', {
  react: reactStandIn,
  'react/jsx-runtime': jsxStandIn,
  '@clerk/nextjs': clerkStandIn,
});
const savedCopySection = loadPageFile(sectionFile, {
  react: reactStandIn,
  'react/jsx-runtime': jsxStandIn,
  '../lib/savedCopyPage': pageCode,
});
const SavedCopySection = savedCopySection.default;
const otherParts = {
  './FamilySection': blankPart('FamilySection'),
  './RemindersSection': blankPart('RemindersSection'),
  './TodoSection': blankPart('TodoSection'),
  './WeekView': blankPart('WeekView'),
};
const backpackApp = loadPageFile('app/BackpackApp.tsx', {
  react: reactStandIn,
  'react/jsx-runtime': jsxStandIn,
  '../lib/appData': appData,
  '../lib/sampleSettings': sampleSettings,
  '../lib/storage': storage,
  '../lib/todo': todo,
  '../lib/week': week,
  '../samples/sample-results.json': sampleFile,
  './AccountButtons': accountButtons,
  './SavedCopySection': savedCopySection,
  ...otherParts,
});

// The app part of the page, on screen, as it is after the page opened.
function openApp() {
  const outer = mount(backpackApp.default, {}).draw();
  assert.equal(typeof outer.type, 'function', 'BackpackApp shows the loaded app in the browser');
  const app = mount(outer.type, outer.props);
  const partNamed = (name) => {
    const found = everyElement(app.draw()).filter(({ node }) => node.type === otherParts[`./${name}`].default);
    assert.equal(found.length, 1, `${name} is on the page once`);
    return found[0].node;
  };
  const savedCopyPart = () => {
    const found = everyElement(app.draw()).filter(({ node }) => node.type === SavedCopySection);
    assert.equal(found.length, 1, 'the saved-copy section is in the app once');
    return found[0];
  };
  return { app, partNamed, savedCopyPart };
}

// ---------- Made-up data ----------

const LILY_PARENT = 'user_test_lily_parent';
const AVA_PARENT = 'user_test_ava_parent';

const FAMILY = [
  { name: 'Lily', grade: '3', school: 'Maple Grove Elementary', color: '#0F766E' },
  { name: 'Ava', grade: '7', school: 'Ridgeview Middle School', color: '#7C3AED' },
];
const DISTRICT = ['Cedar Valley School District'];

const madeUpItem = (id, title, source, more = {}) => ({
  id,
  title,
  date: '2027-02-04',
  endDate: null,
  startTime: null,
  endTime: null,
  kind: 'event',
  actionNeeded: false,
  source,
  forWhom: 'all',
  onlyIf: false,
  onlyIfCondition: null,
  originalSentence: `Made-up sentence for ${title}.`,
  childNames: [],
  notApplicable: false,
  conflictsWith: [],
  ...more,
});

// Three made-up items with the tags, marks and conflicts left out.
// By the app's rules: the reading night is Lily's, the band rehearsal
// is Ava's, the two clash on the same evening, and the 8th grade night
// is for neither child.
const bareItems = () => [
  madeUpItem('made-up-reading', 'Made-up reading night', 'Maple Grove Elementary', {
    startTime: '18:00',
    endTime: '19:00',
  }),
  madeUpItem('made-up-band', 'Made-up band rehearsal', 'Ridgeview Middle School', {
    startTime: '18:30',
    endTime: '19:30',
    actionNeeded: true,
  }),
  madeUpItem('made-up-eighth', 'Made-up 8th grade night', 'Ridgeview Middle School', {
    date: '2027-02-09',
    forWhom: ['8'],
  }),
];
// What the plain code must work out for them, written by hand.
const WORKED_OUT = {
  'made-up-reading': { childNames: ['Lily'], notApplicable: false, conflictsWith: ['made-up-band'] },
  'made-up-band': { childNames: ['Ava'], notApplicable: false, conflictsWith: ['made-up-reading'] },
  'made-up-eighth': { childNames: [], notApplicable: true, conflictsWith: [] },
};
const workedOutOf = (items) =>
  Object.fromEntries(
    items.map((i) => [
      i.id,
      { childNames: i.childNames, notApplicable: i.notApplicable, conflictsWith: i.conflictsWith },
    ]),
  );
// The same items with wrong tags, marks and conflicts planted in them.
const wrongItems = () =>
  bareItems().map((item) => ({
    ...item,
    childNames: ['Ava', 'Lily'],
    notApplicable: item.id !== 'made-up-eighth',
    conflictsWith: ['made-up-eighth'],
  }));

const madeUpCopy = (items = bareItems()) => ({
  children: FAMILY.map((child) => ({ ...child })),
  districtSources: [...DISTRICT],
  items,
  checkedIds: ['made-up-band'],
});

// What the samples give, with one checkmark.
const sampleCopy = () => ({
  ...appData.dataFromSamples(sampleFile),
  checkedIds: [sampleFile.items[0].id],
});

// ---------- The pretend server ----------

// A store kept in memory: one copy per user id.
function memoryStore() {
  const copies = new Map();
  return {
    copies,
    save: async (userId, data) => void copies.set(userId, structuredClone(data)),
    load: async (userId) => (copies.has(userId) ? structuredClone(copies.get(userId)) : null),
    remove: async (userId) => copies.delete(userId),
  };
}

// The words a failing database shouts. Nothing on screen may hold them.
const ERROR_TEXT =
  'MADE-UP-ERROR-TEXT-7731 could not reach made-up-host.invalid with secret word made-up-9942';
const ERROR_WORDS = ['MADE-UP', '7731', 'made-up-host', '9942', 'secret', LILY_PARENT, AVA_PARENT, 'user_'];

// A store that fails every time.
const failingStore = () => ({
  save: async () => {
    throw new Error(ERROR_TEXT);
  },
  load: async () => {
    throw new Error(ERROR_TEXT);
  },
  remove: async () => {
    throw new Error(ERROR_TEXT);
  },
});

// Answers a request the way the route does: the route's own plain
// steps, with a made-up user id in place of the sign-in service.
function pretendServer(store, userId = LILY_PARENT, moreHeaders = {}) {
  return async (address, init) => {
    const headers = {
      host: 'localhost:3000',
      origin: 'http://localhost:3000',
      'sec-fetch-site': 'same-origin',
      ...(init.headers ?? {}),
      ...moreHeaders,
    };
    const request = new Request(`http://localhost:3000${address}`, {
      method: init.method ?? 'GET',
      headers,
      body: init.body,
    });
    const answer = { POST: answerSave, GET: answerLoad, DELETE: answerDelete }[request.method];
    return answer(request, userId, store);
  };
}

// The status and the data of an answer, as the page reads them.
async function statusAndBody(response) {
  return [response.status, await response.json()];
}

// The section on screen, with stand-ins for what BackpackApp hands in.
function openSection(data = madeUpCopy(), deviceSaveWorks = true) {
  const handed = [];
  const props = {
    data,
    onLoaded: (copy) => {
      handed.push(copy);
      return deviceSaveWorks;
    },
  };
  const section = mount(SavedCopySection, props);
  const click = (label) => buttonNamed(section.draw(), label).props.onClick();
  return { section, handed, click };
}

// =====================================================================
// 1. The words on screen, character for character
// =====================================================================

const task27 = (() => {
  const tasks = read('work/tasks.md');
  return tasks.slice(tasks.indexOf('### Task 27:'), tasks.indexOf('### Task 28:'));
})();

for (const [name, words] of Object.entries(APPROVED)) {
  test(`the words typed in this test for "${name}" are in Task 27 of work/tasks.md, between quotation marks`, () => {
    assert.ok(task27.includes(`"${words}"`), `Task 27 holds "${words}"`);
  });
}

const NAMED_TEXTS = [
  ['LOAD_QUESTION', LOAD_QUESTION, APPROVED.loadQuestion],
  ['DELETE_QUESTION', DELETE_QUESTION, APPROVED.deleteQuestion],
  ['SAVED_WORDS', SAVED_WORDS, APPROVED.saved],
  ['LOADED_WORDS', LOADED_WORDS, APPROVED.loaded],
  ['DELETED_WORDS', DELETED_WORDS, APPROVED.deleted],
  ['NOTHING_TO_LOAD_WORDS', NOTHING_TO_LOAD_WORDS, APPROVED.nothingToLoad],
  ['NOTHING_TO_DELETE_WORDS', NOTHING_TO_DELETE_WORDS, APPROVED.nothingToDelete],
  ['NOT_REACHED_WORDS', NOT_REACHED_WORDS, APPROVED.notReached],
  ['NOT_REACHED_UNSURE_WORDS', NOT_REACHED_UNSURE_WORDS, APPROVED.notReachedUnsure],
  ['TOO_LARGE_WORDS', TOO_LARGE_WORDS, APPROVED.tooLarge],
  ['NOT_A_COPY_WORDS', NOT_A_COPY_WORDS, APPROVED.notACopy],
  ['SIGNED_OUT_WORDS', SIGNED_OUT_WORDS, APPROVED.signedOut],
  ['DEVICE_SAVE_FAILED_WORDS', DEVICE_SAVE_FAILED_WORDS, APPROVED.deviceSaveFailed],
];
for (const [name, built, approved] of NAMED_TEXTS) {
  test(`the text ${name} is exactly the approved words: "${approved.slice(0, 50)}"`, () => {
    assert.equal(built, approved);
  });
}

test('lib/savedCopyPage.ts holds thirteen named texts and no other sentence between quotation marks', () => {
  const texts = [...pageLibCode.matchAll(/export const (\w+) = "([^"]*)";/g)].map((m) => m[1]);
  assert.deepEqual(texts.sort(), NAMED_TEXTS.map(([name]) => name).sort());
  // Any other text between quotation marks is a short code word, not a sentence.
  const others = [...pageLibCode.matchAll(/"([^"]*)"/g)]
    .map((m) => m[1])
    .filter((text) => !NAMED_TEXTS.some(([, built]) => built === text));
  for (const text of others) {
    assert.ok(!/[.?!]$/.test(text) || text.startsWith('./'), `"${text}" is not a sentence`);
  }
});

test('the section, as first shown, holds exactly: the heading, "Save to my account", the note, "Load my saved copy", "Delete my saved copy"', () => {
  freshNetwork();
  const { section } = openSection();
  assert.deepEqual(textPieces(section.draw()), [
    APPROVED.heading,
    APPROVED.saveButton,
    APPROVED.note,
    APPROVED.loadButton,
    APPROVED.deleteButton,
  ]);
});

test('the heading "Your saved copy" is a second-level heading, and the section is named by it', () => {
  const { section } = openSection();
  const tree = section.draw();
  const headings = everyElement(tree).filter(({ node }) => /^h[1-6]$/.test(node.type));
  assert.equal(headings.length, 1);
  assert.equal(headings[0].node.type, 'h2');
  assert.equal(oneLine(wordsOf(headings[0].node)), APPROVED.heading);
  assert.equal(tree.type, 'section');
  assert.equal(tree.props['aria-labelledby'], headings[0].node.props.id);
});

test('the three buttons are named exactly "Save to my account", "Load my saved copy" and "Delete my saved copy", in that order', () => {
  const { section } = openSection();
  assert.deepEqual(
    buttonsOf(section.draw()).map((b) => b.label),
    [APPROVED.saveButton, APPROVED.loadButton, APPROVED.deleteButton],
  );
});

test('the note "Use made-up names only. Do not save a real child or school." comes right after the Save button', () => {
  const { section } = openSection();
  const pieces = textPieces(section.draw());
  assert.equal(pieces[pieces.indexOf(APPROVED.saveButton) + 1], APPROVED.note);
});

test('a click on "Load my saved copy" shows exactly the load question and the labels "Yes, load" and "No, keep mine"', () => {
  freshNetwork();
  const { section, click } = openSection();
  click(APPROVED.loadButton);
  const tree = section.draw();
  assert.equal(questionOf(tree), APPROVED.loadQuestion);
  assert.deepEqual(textPieces(tree).slice(5), [APPROVED.loadQuestion, APPROVED.yesLoad, APPROVED.noLoad]);
});

test('a click on "Delete my saved copy" shows exactly the delete question and the labels "Yes, delete" and "No, keep it"', () => {
  freshNetwork();
  const { section, click } = openSection();
  click(APPROVED.deleteButton);
  const tree = section.draw();
  assert.equal(questionOf(tree), APPROVED.deleteQuestion);
  assert.deepEqual(textPieces(tree).slice(5), [APPROVED.deleteQuestion, APPROVED.yesDelete, APPROVED.noDelete]);
});

test('the text between the tags of the section file is exactly the nine approved pieces, and nothing else', () => {
  const screenPart = sectionCode.slice(sectionCode.indexOf('return ( <section'));
  const pieces = [...screenPart.matchAll(/>([^<>{}]+)</g)].map((m) => m[1].trim()).filter(Boolean);
  assert.deepEqual(pieces, [
    APPROVED.heading,
    APPROVED.saveButton,
    APPROVED.note,
    APPROVED.loadButton,
    APPROVED.deleteButton,
    APPROVED.yesLoad,
    APPROVED.noLoad,
    APPROVED.yesDelete,
    APPROVED.noDelete,
  ]);
});

test('the old sentence "You have no saved copy yet." is nowhere in app/ or lib/, notes included', () => {
  for (const file of appAndLibFiles()) {
    assert.ok(!oneLine(read(file)).includes(OLD_YET), `${file} does not hold it`);
  }
});

test('the stand-in of try 1, "The saved copy could not be reached. Please try again in a minute.", is nowhere in app/ or lib/, notes included', () => {
  for (const file of appAndLibFiles()) {
    assert.ok(!oneLine(read(file)).includes(OLD_STAND_IN), `${file} does not hold it`);
  }
});

test('no message of the saved copy says "yet"', () => {
  for (const words of [...EVERY_MESSAGE, LOAD_QUESTION, DELETE_QUESTION]) {
    assert.ok(!/\byet\b/i.test(words), words);
  }
});

// =====================================================================
// 2. The plain function that turns the route's answer into a message
// =====================================================================

// What each button must show for each answer the route gives, from the
// list in Task 27.
const MUST_SHOW = {
  save: {
    done: APPROVED.saved,
    'not signed in': APPROVED.signedOut,
    'another website': APPROVED.notReached,
    'too large': APPROVED.tooLarge,
    'not a saved copy': APPROVED.notACopy,
    'database did not answer': APPROVED.notReachedUnsure,
  },
  load: {
    done: APPROVED.loaded,
    'not signed in': APPROVED.signedOut,
    'another website': APPROVED.notReached,
    'no saved copy': APPROVED.nothingToLoad,
    'database did not answer': APPROVED.notReached,
  },
  delete: {
    done: APPROVED.deleted,
    'not signed in': APPROVED.signedOut,
    'another website': APPROVED.notReached,
    'no saved copy': APPROVED.nothingToDelete,
    'database did not answer': APPROVED.notReachedUnsure,
  },
};
// With no answer, or one that cannot be read: a load changed nothing;
// a save or a delete may or may not have changed something.
const WHEN_NOT_REACHED = {
  save: APPROVED.notReachedUnsure,
  load: APPROVED.notReached,
  delete: APPROVED.notReachedUnsure,
};
const ACTIONS = ['save', 'load', 'delete'];
const REASONS = Object.keys(STATUS_FOR);

test('the route can give six reasons, and this test knows all six', () => {
  assert.deepEqual([...REASONS].sort(), [
    'another website',
    'database did not answer',
    'no saved copy',
    'not a saved copy',
    'not signed in',
    'too large',
  ]);
});

for (const action of ACTIONS) {
  for (const [outcome, words] of Object.entries(MUST_SHOW[action])) {
    if (outcome === 'done') {
      test(`${action}: the route's yes (status 200) shows "${words}"`, () => {
        const body = action === 'load' ? { ok: true, data: madeUpCopy() } : { ok: true };
        assert.equal(messageForAnswer(action, 200, body), words);
        assert.equal(messageFor(action, 'done'), words);
      });
    } else {
      test(`${action}: the route's own answer "${outcome}" (status ${STATUS_FOR[outcome]}) shows "${words}"`, async () => {
        const [status, body] = await statusAndBody(refuse(outcome));
        assert.equal(status, STATUS_FOR[outcome]);
        assert.equal(messageForAnswer(action, status, body), words);
        assert.equal(messageFor(action, outcome), words);
      });
    }
  }
}

for (const action of ACTIONS) {
  test(`${action}: no answer at all (status 0, no data) shows "${WHEN_NOT_REACHED[action].slice(37, 75)}"`, () => {
    assert.equal(messageForAnswer(action, 0, null), WHEN_NOT_REACHED[action]);
    assert.equal(messageFor(action, 'not reached'), WHEN_NOT_REACHED[action]);
  });
}

// Answers that cannot be read as one of the route's own.
const UNREADABLE = [
  ['a page of text with status 500', 500, '<html>MADE-UP error page</html>'],
  ['a missing page: status 404 with no data', 404, null],
  ['status 404 with a page of text', 404, 'Not Found'],
  ['a list', 200, [{ ok: true }]],
  ['nothing', 200, undefined],
  ['a number', 200, 7],
  ['status 200 with empty data', 200, {}],
  ['status 200 where ok is the word "true"', 200, { ok: 'true' }],
  ['status 200 that says ok is false', 200, { ok: false, reason: 'no saved copy' }],
  ['status 500 that says ok is true', 500, { ok: true }],
  ['a reason this code does not know', 400, { ok: false, reason: 'MADE-UP reason' }],
  ['a known reason without ok', 404, { reason: 'no saved copy' }],
  ['a reason that is not text', 404, { ok: false, reason: ['no saved copy'] }],
  ['a reason named like a built-in word', 400, { ok: false, reason: 'toString' }],
];
for (const [name, status, body] of UNREADABLE) {
  test(`an answer that cannot be read (${name}) counts as "not reached" for all three buttons`, () => {
    assert.equal(outcomeOf(status, body), 'not reached');
    for (const action of ACTIONS) {
      assert.equal(messageForAnswer(action, status, body), WHEN_NOT_REACHED[action]);
    }
  });
}

test('a status code alone never decides: 404 without the route\'s own data is not "You have no saved copy."', () => {
  assert.notEqual(messageForAnswer('load', 404, null), APPROVED.nothingToLoad);
  assert.notEqual(messageForAnswer('delete', 404, 'Not Found'), APPROVED.nothingToDelete);
  assert.notEqual(messageForAnswer('save', 200, null), APPROVED.saved);
  assert.notEqual(messageForAnswer('load', 200, 'ok'), APPROVED.loaded);
  assert.notEqual(messageForAnswer('delete', 200, {}), APPROVED.deleted);
});

// Pairs the route's own code cannot give. Written down as built.
const AS_BUILT = [
  ['save', 'no saved copy', APPROVED.notReachedUnsure],
  ['load', 'too large', APPROVED.notReached],
  ['load', 'not a saved copy', APPROVED.notReached],
  ['delete', 'too large', APPROVED.notReachedUnsure],
  ['delete', 'not a saved copy', APPROVED.notReachedUnsure],
];
for (const [action, reason, words] of AS_BUILT) {
  test(`as built, for a pair the route cannot give: ${action} answered "${reason}" shows the "could not be reached" words`, async () => {
    const [status, body] = await statusAndBody(refuse(reason));
    assert.equal(messageForAnswer(action, status, body), words);
  });
}

test('every pair of button and outcome gives one of the eleven approved messages, and never the load question or an empty text', () => {
  for (const action of ACTIONS) {
    for (const outcome of ['done', 'not reached', ...REASONS]) {
      const words = messageFor(action, outcome);
      assert.ok(EVERY_MESSAGE.includes(words), `${action} / ${outcome}: "${words}"`);
    }
  }
});

test('"Nothing was changed." is never said for a save or a delete that the database did not answer or that got no answer', () => {
  for (const action of ['save', 'delete']) {
    for (const outcome of ['database did not answer', 'not reached']) {
      assert.ok(!messageFor(action, outcome).includes('Nothing was changed'), `${action} / ${outcome}`);
      assert.ok(messageFor(action, outcome).includes('It may or may not have been changed.'));
    }
  }
});

test('the message holds nothing from the answer itself: no message the server wrote, no error text, no user id', async () => {
  const [, real] = await statusAndBody(refuse('database did not answer'));
  const loaded = {
    ...real,
    message: ERROR_TEXT,
    error: ERROR_TEXT,
    userId: LILY_PARENT,
    user_id: AVA_PARENT,
    stack: ERROR_TEXT,
  };
  for (const action of ACTIONS) {
    for (const [status, body] of [
      [503, loaded],
      [200, { ok: true, message: ERROR_TEXT, userId: LILY_PARENT, data: madeUpCopy() }],
      [500, ERROR_TEXT],
      [401, { ok: false, reason: 'not signed in', message: `Nobody is signed in, ${LILY_PARENT}` }],
      [400, { ok: false, reason: ERROR_TEXT }],
    ]) {
      const words = messageForAnswer(action, status, body);
      assert.ok(EVERY_MESSAGE.includes(words), words);
      for (const word of ERROR_WORDS) assert.ok(!words.includes(word), `"${words}" holds ${word}`);
    }
  }
});

test('the route\'s own short messages ("Nobody is signed in." and the other five) are never what the page shows', async () => {
  for (const reason of REASONS) {
    const [status, body] = await statusAndBody(refuse(reason));
    for (const action of ACTIONS) {
      assert.notEqual(messageForAnswer(action, status, body), body.message);
    }
  }
});

test('none of the approved messages holds an address, a user id, or a word of the settings', () => {
  for (const words of [...EVERY_MESSAGE, LOAD_QUESTION, DELETE_QUESTION]) {
    assert.ok(!/:\/\/|@|DATABASE|user_|neon|postgres|sql|clerk/i.test(words), words);
  }
});

// ----- Extra job 4: the database does not answer -----

test('the store throws on a save: the route answers "database did not answer" (503), and the page shows the "may or may not have been changed" words', async () => {
  freshNetwork(pretendServer(failingStore()));
  const response = await fetch('/api/saved-copy', { method: 'POST', body: JSON.stringify(madeUpCopy()) });
  const [status, body] = await statusAndBody(response);
  assert.deepEqual([status, body.reason], [503, 'database did not answer']);
  assert.equal(messageForAnswer('save', status, body), APPROVED.notReachedUnsure);
  assert.ok(!JSON.stringify(body).includes('MADE-UP'));
});

test('the store throws on a load: the route answers "database did not answer" (503), and the page shows the "Nothing was changed" words', async () => {
  freshNetwork(pretendServer(failingStore()));
  const [status, body] = await statusAndBody(await fetch('/api/saved-copy', { method: 'GET' }));
  assert.deepEqual([status, body.reason], [503, 'database did not answer']);
  assert.equal(messageForAnswer('load', status, body), APPROVED.notReached);
  assert.ok(!JSON.stringify(body).includes('MADE-UP'));
});

test('the store throws on a delete: the route answers "database did not answer" (503), and the page shows the "may or may not have been changed" words', async () => {
  freshNetwork(pretendServer(failingStore()));
  const [status, body] = await statusAndBody(await fetch('/api/saved-copy', { method: 'DELETE' }));
  assert.deepEqual([status, body.reason], [503, 'database did not answer']);
  assert.equal(messageForAnswer('delete', status, body), APPROVED.notReachedUnsure);
  assert.ok(!JSON.stringify(body).includes('MADE-UP'));
});

for (const [label, wanted] of [
  [APPROVED.saveButton, APPROVED.notReachedUnsure],
  [APPROVED.yesLoad, APPROVED.notReached],
  [APPROVED.yesDelete, APPROVED.notReachedUnsure],
]) {
  test(`the store throws: after a click on "${label}" the section shows the approved words and nothing of the error`, async () => {
    freshNetwork(pretendServer(failingStore()));
    const { section, handed, click } = openSection();
    if (label === APPROVED.yesLoad) click(APPROVED.loadButton);
    if (label === APPROVED.yesDelete) click(APPROVED.deleteButton);
    await click(label);
    const tree = section.draw();
    assert.equal(messageOf(tree), wanted);
    for (const word of ERROR_WORDS) assert.ok(!wordsOf(tree).includes(word), word);
    assert.equal(handed.length, 0, 'nothing on the device is replaced');
  });
}

// =====================================================================
// 3. What a save sends
// =====================================================================

const WITH_EXTRAS = () => ({
  ...madeUpCopy(),
  passcode: 'made-up-passcode',
  week: '2027-02-01',
  savedWeek: '2027-02-01',
  userId: LILY_PARENT,
  user_id: AVA_PARENT,
  message: 'made-up message',
});

test('partsToSave gives the four parts only: children, districtSources, items, checkedIds', () => {
  const sent = partsToSave(WITH_EXTRAS());
  assert.deepEqual(Object.keys(sent).sort(), ['checkedIds', 'children', 'districtSources', 'items']);
});

test('partsToSave leaves out a passcode, a week and a user id that sit on what it is given', () => {
  const text = JSON.stringify(partsToSave(WITH_EXTRAS()));
  for (const word of ['passcode', 'week', 'Week', 'userId', 'user_id', 'user_test', 'made-up message', '2027-02-01']) {
    assert.ok(!text.includes(word), `the text to send holds "${word}"`);
  }
});

test('partsToSave hands on the four parts as they are, nothing dropped and nothing changed', () => {
  const data = madeUpCopy(wrongItems());
  assert.deepEqual(partsToSave(data), data);
  const samples = sampleCopy();
  assert.deepEqual(partsToSave(samples), samples);
  assert.equal(partsToSave(samples).items.length, 27);
});

test('a click on "Save to my account" sends one POST to /api/saved-copy, with the four parts and nothing else', async () => {
  const store = memoryStore();
  freshNetwork(pretendServer(store));
  const { section, click } = openSection(WITH_EXTRAS());
  await click(APPROVED.saveButton);

  assert.equal(network.calls.length, 1);
  const { address, init } = network.calls[0];
  assert.equal(address, '/api/saved-copy');
  assert.equal(init.method, 'POST');
  assert.deepEqual(Object.keys(init).sort(), ['body', 'headers', 'method']);
  assert.deepEqual(init.headers, { 'Content-Type': 'application/json' });
  assert.equal(typeof init.body, 'string');
  const sent = JSON.parse(init.body);
  assert.deepEqual(Object.keys(sent).sort(), ['checkedIds', 'children', 'districtSources', 'items']);
  assert.deepEqual(sent, madeUpCopy());
  for (const word of ['passcode', 'week', 'userId', 'user_id', 'user_test']) {
    assert.ok(!init.body.includes(word), `the body holds "${word}"`);
  }
  assert.equal(messageOf(section.draw()), APPROVED.saved);
  assert.deepEqual(store.copies.get(LILY_PARENT), madeUpCopy());
});

test('the address a save is sent to carries no question mark, no week and no user id', async () => {
  freshNetwork(pretendServer(memoryStore()));
  const { click } = openSection(WITH_EXTRAS());
  await click(APPROVED.saveButton);
  assert.ok(!/[?#&=]/.test(network.calls[0].address));
});

test('a save of the samples with one checkmark sends all 27 items, both children, the district name and the checkmark', async () => {
  const store = memoryStore();
  freshNetwork(pretendServer(store));
  const samples = sampleCopy();
  const { section, click } = openSection(samples);
  await click(APPROVED.saveButton);
  const sent = JSON.parse(network.calls[0].init.body);
  assert.deepEqual(sent, samples);
  assert.equal(sent.items.length, 27);
  assert.equal(messageOf(section.draw()), APPROVED.saved);
});

test('the code of the save handler builds its body from partsToSave(data), and from nothing else', () => {
  const code = functionCode('handleSave');
  assert.ok(code.includes('body: JSON.stringify(partsToSave(data))'));
  assert.equal(code.match(/JSON\.stringify\(/g).length, 1);
  assert.ok(!/passcode|week|userId|user_id|localStorage|loadWeek|document\.|window\./i.test(code));
});

// =====================================================================
// 4. What a load gives: the shape check and the working out
// =====================================================================

const NOT_A_COPY = [
  ['no data at all', null],
  ['text', 'made-up text'],
  ['a list', [madeUpCopy()]],
  ['an answer with no data part', { ok: true }],
  ['data that is nothing', { ok: true, data: null }],
  ['data that is a list', { ok: true, data: [] }],
  ['data that is text', { ok: true, data: JSON.stringify(madeUpCopy()) }],
  ['the four parts at the top, not under data', { ok: true, ...madeUpCopy() }],
  ['no family list', { ok: true, data: { ...madeUpCopy(), children: undefined } }],
  ['no district names', { ok: true, data: { ...madeUpCopy(), districtSources: undefined } }],
  ['no items', { ok: true, data: { ...madeUpCopy(), items: undefined } }],
  ['no checkmarks', { ok: true, data: { ...madeUpCopy(), checkedIds: undefined } }],
  ['a family list that is not a list', { ok: true, data: { ...madeUpCopy(), children: {} } }],
  ['a child with no color', { ok: true, data: { ...madeUpCopy(), children: [{ name: 'Lily', grade: '3', school: 'Maple Grove Elementary' }] } }],
  ['a child whose grade is a number', { ok: true, data: { ...madeUpCopy(), children: [{ ...FAMILY[0], grade: 3 }] } }],
  ['a district name that is a number', { ok: true, data: { ...madeUpCopy(), districtSources: [7] } }],
  ['district names that are text, not a list', { ok: true, data: { ...madeUpCopy(), districtSources: 'Cedar Valley School District' } }],
  ['an item with no original sentence', { ok: true, data: { ...madeUpCopy(), items: [{ id: 'a', title: 'b', source: 'c' }] } }],
  ['an item with no id', { ok: true, data: { ...madeUpCopy(), items: [{ title: 'b', source: 'c', originalSentence: 'd' }] } }],
  ['an item that is text', { ok: true, data: { ...madeUpCopy(), items: ['made-up'] } }],
  ['a checkmark that is a number', { ok: true, data: { ...madeUpCopy(), checkedIds: [1] } }],
  ['checkmarks that are an object', { ok: true, data: { ...madeUpCopy(), checkedIds: {} } }],
];
for (const [name, body] of NOT_A_COPY) {
  test(`copyFromAnswer refuses a wrong shape: ${name}`, () => {
    assert.equal(copyFromAnswer(body), null);
  });
}

test('copyFromAnswer gives the four parts of a good copy, and nothing else that came with the answer', () => {
  const copy = copyFromAnswer({
    ok: true,
    userId: LILY_PARENT,
    data: { ...madeUpCopy(), passcode: 'made-up-passcode', week: '2027-02-01', userId: LILY_PARENT },
  });
  assert.deepEqual(Object.keys(copy).sort(), ['checkedIds', 'children', 'districtSources', 'items']);
  assert.deepEqual(copy.children, FAMILY);
  assert.deepEqual(copy.districtSources, DISTRICT);
  assert.deepEqual(copy.checkedIds, ['made-up-band']);
  assert.deepEqual(copy.items.map((i) => i.id), ['made-up-reading', 'made-up-band', 'made-up-eighth']);
});

test('copyFromAnswer works the child tags, the "not applicable" marks and the conflicts out for made-up items that came with none', () => {
  const copy = copyFromAnswer({ ok: true, data: madeUpCopy(bareItems()) });
  assert.deepEqual(workedOutOf(copy.items), WORKED_OUT);
});

test('copyFromAnswer does not trust wrong tags, marks and conflicts in a copy: it replaces them with the worked-out ones', () => {
  const copy = copyFromAnswer({ ok: true, data: madeUpCopy(wrongItems()) });
  assert.deepEqual(workedOutOf(copy.items), WORKED_OUT);
});

test('copyFromAnswer works the tags out for the family in the copy: with Ava in 8th grade the 8th grade night is hers', () => {
  const data = madeUpCopy(wrongItems());
  data.children[1].grade = '8';
  const copy = copyFromAnswer({ ok: true, data });
  assert.deepEqual(workedOutOf(copy.items)['made-up-eighth'], {
    childNames: ['Ava'],
    notApplicable: false,
    conflictsWith: [],
  });
});

test('copyFromAnswer changes nothing else in an item: title, date, times, source and original sentence stay word for word', () => {
  const copy = copyFromAnswer({ ok: true, data: madeUpCopy(wrongItems()) });
  const strip = (item) => {
    const rest = { ...item };
    for (const name of ['childNames', 'notApplicable', 'conflictsWith']) delete rest[name];
    return rest;
  };
  assert.deepEqual(copy.items.map(strip), bareItems().map(strip));
});

// Written down as built, for the owner: workOutAgain has a safety net
// from before this task (ruling of December 28, 2026, "a damaged saved
// item: keep as built"). When one item in a loaded copy passes the
// shape check but lacks a field the plain code needs, nothing is worked
// out, and every item keeps the tags that came with the copy. The app's
// own Save cannot make such a copy.
test('as built: a loaded copy with one item that has only the four checked fields is accepted, and then no tag is worked out again', () => {
  const damaged = {
    id: 'made-up-damaged',
    title: 'Made-up damaged item',
    source: 'Maple Grove Elementary',
    originalSentence: 'Made-up sentence.',
  };
  const copy = copyFromAnswer({ ok: true, data: madeUpCopy([...wrongItems(), damaged]) });
  assert.notEqual(copy, null);
  assert.deepEqual(copy.items[0].childNames, ['Ava', 'Lily']);
  assert.deepEqual(copy.items[0].conflictsWith, ['made-up-eighth']);
});

test('copyFromAnswer does not change the answer it was given', () => {
  const body = { ok: true, data: madeUpCopy(wrongItems()) };
  const before = JSON.stringify(body);
  copyFromAnswer(body);
  assert.equal(JSON.stringify(body), before);
});

test('the samples with one checkmark: saved through the route\'s steps and loaded back, copyFromAnswer gives them whole', async () => {
  const store = memoryStore();
  freshNetwork(pretendServer(store));
  const samples = sampleCopy();
  const saved = await fetch('/api/saved-copy', { method: 'POST', body: JSON.stringify(partsToSave(samples)) });
  assert.equal(saved.status, 200);
  const [status, body] = await statusAndBody(await fetch('/api/saved-copy', { method: 'GET' }));
  assert.equal(status, 200);
  assert.deepEqual(copyFromAnswer(body), samples);
});

test('the code of copyFromAnswer uses the three shape checks of lib/storage.ts and ends in workOutAgain', () => {
  const code = pageLibCode.slice(pageLibCode.indexOf('export function copyFromAnswer'));
  for (const check of [
    '!isListOfChildren(parts.children)',
    '!isListOfText(parts.districtSources)',
    '!isListOfItems(parts.items)',
    '!isListOfText(parts.checkedIds)',
  ]) {
    assert.ok(code.includes(check), check);
  }
  assert.ok(code.includes('return workOutAgain({'));
  assert.ok(/import \{ isListOfChildren, isListOfItems, isListOfText \} from "\.\/storage\.ts";/.test(pageLibCode));
  assert.ok(/import \{ workOutAgain \} from "\.\/appData\.ts";/.test(pageLibCode));
});

// =====================================================================
// 5. Where the route is called from
// =====================================================================

test('the address "/api/saved-copy" is written once in the code of app/ and lib/: as the name ROUTE in the section file', () => {
  const holding = [];
  for (const file of appAndLibFiles()) {
    const code = withoutNotes(read(file));
    // "saved-copy-heading" is the name of the heading on the page, not an address.
    const times = (code.match(/saved-copy(?!-heading)/g) ?? []).length;
    if (times > 0) holding.push([file, times]);
  }
  assert.deepEqual(holding, [[sectionFile, 1]]);
  assert.equal(sectionCode.match(/saved-copy-heading/g).length, 2);
  assert.ok(sectionCode.includes('const ROUTE = "/api/saved-copy";'));
});

test('no code in app/ or lib/ builds the address from pieces: "api/" is written once, in that one name', () => {
  for (const file of appAndLibFiles()) {
    const code = withoutNotes(read(file));
    const times = (code.match(/["'`/]api\//g) ?? []).length;
    assert.equal(times, file === sectionFile ? 1 : 0, file);
  }
});

test('the name ROUTE is used three times, each time as the address of a fetch', () => {
  assert.equal(sectionCode.match(/\bROUTE\b/g).length, 4);
  assert.equal(sectionCode.match(/await fetch\(ROUTE, /g).length, 3);
  assert.equal(sectionCode.match(/\bfetch\b/g).length, 3);
});

for (const [name, method] of [
  ['handleSave', 'POST'],
  ['handleYesLoad', 'GET'],
  ['handleYesDelete', 'DELETE'],
]) {
  test(`the handler ${name} holds one fetch, to ROUTE, with the method ${method}`, () => {
    const code = functionCode(name);
    assert.equal(code.match(/\bfetch\(/g).length, 1);
    assert.ok(code.includes(`fetch(ROUTE, { method: "${method}"`));
  });
}

test('no other function in the section file holds a fetch: not ask, sayNo, start, finish or readAnswer, and not the part that draws', () => {
  for (const name of ['ask', 'sayNo', 'start', 'finish', 'readAnswer']) {
    assert.ok(!/\bfetch\b|ROUTE/.test(functionCode(name)), name);
  }
  const screenPart = sectionCode.slice(sectionCode.indexOf('return ( <section'));
  assert.ok(!/\bfetch\b|ROUTE/.test(screenPart));
  const beforeTheSection = sectionCode.slice(0, sectionCode.indexOf('export default function SavedCopySection'));
  assert.ok(!/\bfetch\b/.test(beforeTheSection));
});

test('fetch is written in three places in app/ and lib/ besides the AI code of lib/extract.ts, all three in the section file', () => {
  const holding = [];
  for (const file of appAndLibFiles()) {
    const times = (withoutNotes(read(file)).match(/\bfetch\(/g) ?? []).length;
    if (times > 0) holding.push([file, times]);
  }
  assert.deepEqual(holding, [[sectionFile, 3]]);
  // lib/extract.ts sends through a function handed to it, to the AI's address only.
  const extract = withoutNotes(read('lib/extract.ts'));
  assert.ok(!extract.includes('saved'));
});

test('no code in app/ or lib/ sends in another way: no XMLHttpRequest, sendBeacon, WebSocket, EventSource, form address or server action', () => {
  for (const file of appAndLibFiles()) {
    const code = withoutNotes(read(file));
    assert.ok(
      !/XMLHttpRequest|sendBeacon|WebSocket|EventSource|\baxios\b|action=|formAction|"use server"|navigator\.|window\.location|location\.href|\.submit\(/.test(code),
      file,
    );
  }
});

test('the section file runs nothing by itself when it is shown: no useEffect, and no code outside its functions that sends', () => {
  assert.ok(!/useEffect|useLayoutEffect|useInsertionEffect|setTimeout|setInterval|addEventListener/.test(sectionCode));
  assert.ok(sectionCode.includes('import { useRef, useState } from "react";'));
});

test('the section is used in one place in app/ and lib/: BackpackApp. The route file is imported nowhere', () => {
  for (const file of appAndLibFiles()) {
    const code = withoutNotes(read(file));
    if (file !== 'app/BackpackApp.tsx') assert.ok(!code.includes('SavedCopySection') || file === sectionFile, file);
    assert.ok(!/from ["'][^"']*api\/saved-copy/.test(code) && !/route["']/.test(code), file);
  }
  assert.equal(appFileCode.match(/<SavedCopySection\b/g).length, 1);
});

test('lib/savedCopyPage.ts sends nothing and reads no settings: no fetch, no address, no process.env, no sign-in or database package', () => {
  assert.ok(!/\bfetch\b|https?:|process\.env|@clerk|neondatabase|localStorage|console\./.test(pageLibCode));
  const imports = [...pageLibCode.matchAll(/from "([^"]+)"/g)].map((m) => m[1]).sort();
  assert.deepEqual(imports, ['./appData.ts', './savedCopyRoute.ts', './storage.ts', './storage.ts']);
  assert.ok(pageLibCode.includes('import type { Refusal } from "./savedCopyRoute.ts";'));
});

// ----- The same thing, by running the page's code -----

test('showing the section sends nothing', () => {
  freshNetwork();
  const { section } = openSection();
  section.draw();
  section.draw();
  assert.equal(network.calls.length, 0);
});

test('of the seven buttons the section can show, only "Save to my account", "Yes, load" and "Yes, delete" send a request', async () => {
  const sends = {};
  for (const [label, opener] of [
    [APPROVED.saveButton, null],
    [APPROVED.loadButton, null],
    [APPROVED.deleteButton, null],
    [APPROVED.yesLoad, APPROVED.loadButton],
    [APPROVED.noLoad, APPROVED.loadButton],
    [APPROVED.yesDelete, APPROVED.deleteButton],
    [APPROVED.noDelete, APPROVED.deleteButton],
  ]) {
    freshNetwork(pretendServer(memoryStore()));
    const { click } = openSection();
    if (opener !== null) click(opener);
    assert.equal(network.calls.length, 0, `nothing is sent before the click on "${label}"`);
    await click(label);
    sends[label] = network.calls.map((call) => `${call.init.method} ${call.address}`);
  }
  assert.deepEqual(sends, {
    [APPROVED.saveButton]: ['POST /api/saved-copy'],
    [APPROVED.loadButton]: [],
    [APPROVED.deleteButton]: [],
    [APPROVED.yesLoad]: ['GET /api/saved-copy'],
    [APPROVED.noLoad]: [],
    [APPROVED.yesDelete]: ['DELETE /api/saved-copy'],
    [APPROVED.noDelete]: [],
  });
});

test('a load and a delete send no body and no data of the device', async () => {
  for (const [opener, yes] of [
    [APPROVED.loadButton, APPROVED.yesLoad],
    [APPROVED.deleteButton, APPROVED.yesDelete],
  ]) {
    freshNetwork(pretendServer(memoryStore()));
    const { click } = openSection(WITH_EXTRAS());
    click(opener);
    await click(yes);
    const { address, init } = network.calls[0];
    assert.equal(address, '/api/saved-copy');
    assert.ok(!('body' in init) && !('headers' in init), yes);
    assert.ok(!JSON.stringify(init).includes('Lily'));
  }
});

test('opening the app part of the page sends nothing', () => {
  freshDevice();
  freshNetwork();
  const { app } = openApp();
  app.draw();
  assert.equal(network.calls.length, 0);
});

test('loading the samples, changing the family, checking a box and changing the week send nothing', () => {
  freshDevice();
  freshNetwork();
  const { app, partNamed } = openApp();

  // "Load sample newsletters", on an empty device.
  buttonNamed(app.draw(), 'Load sample newsletters').props.onClick();
  assert.equal(partNamed('WeekView').props.items.length, 27);
  assert.equal(network.calls.length, 0, 'after the sample button');

  // The family section hands in a changed family: Ava moves to 8th grade.
  const family = partNamed('FamilySection').props.family.map((c) => (c.name === 'Ava' ? { ...c, grade: '8' } : c));
  assert.equal(partNamed('FamilySection').props.onFamilyChange(family), true);
  assert.equal(partNamed('FamilySection').props.family[1].grade, '8');
  assert.equal(network.calls.length, 0, 'after the family change');

  // The to-do list hands in a click on a checkbox.
  const id = partNamed('TodoSection').props.items.find((i) => i.actionNeeded).id;
  assert.equal(partNamed('TodoSection').props.onToggle(id), true);
  assert.deepEqual(partNamed('TodoSection').props.checkedIds, [id]);
  assert.equal(network.calls.length, 0, 'after the checkbox');

  // The week view hands in another week.
  partNamed('WeekView').props.onWeekChange('2027-01-18');
  assert.equal(partNamed('WeekView').props.monday, '2027-01-18');
  assert.equal(network.calls.length, 0, 'after the week change');

  // The sample button again: it asks, and both answers send nothing.
  buttonNamed(app.draw(), 'Load sample newsletters').props.onClick();
  buttonNamed(app.draw(), 'No, keep mine').props.onClick();
  buttonNamed(app.draw(), 'Load sample newsletters').props.onClick();
  buttonNamed(app.draw(), 'Yes, replace').props.onClick();
  assert.equal(network.calls.length, 0, 'after the sample question');

  // All of it was saved on the device, as before this task.
  assert.equal(storage.loadData().items.length, 27);
});

// =====================================================================
// 6. Only for a signed-in person, and inside Suspense
// =====================================================================

test('SignedInOnly is Clerk\'s <Show when="signed-in"> around what is put inside it, and nothing more', () => {
  const inside = { made: 'up' };
  const shown = accountButtons.SignedInOnly({ children: inside });
  assert.equal(shown.type, clerkStandIn.Show);
  assert.deepEqual(Object.keys(shown.props).sort(), ['children', 'when']);
  assert.equal(shown.props.when, 'signed-in');
  assert.equal(shown.props.children, inside);
});

test('the code of SignedInOnly is one line: Clerk\'s <Show when="signed-in"> around its children', () => {
  assert.ok(accountCode.includes('return <Show when="signed-in">{children}</Show>;'));
  assert.ok(accountCode.includes('import { Show, SignInButton, SignUpButton, UserButton } from "@clerk/nextjs";'));
});

test('in the app, the saved-copy section sits inside SignedInOnly, and SignedInOnly sits inside Suspense', () => {
  freshDevice();
  freshNetwork();
  const { savedCopyPart } = openApp();
  const { inside } = savedCopyPart();
  const wrappers = inside.map((e) => e.type);
  const signedIn = wrappers.lastIndexOf(accountButtons.SignedInOnly);
  const suspense = wrappers.lastIndexOf(Suspense);
  assert.equal(signedIn, wrappers.length - 1, 'SignedInOnly is the part right around the section');
  assert.equal(suspense, wrappers.length - 2, 'Suspense is the part right around SignedInOnly');
});

test('SignedInOnly holds the saved-copy section and nothing else, and Suspense holds SignedInOnly and nothing else', () => {
  freshDevice();
  const { savedCopyPart } = openApp();
  const { node, inside } = savedCopyPart();
  const signedIn = inside.at(-1);
  const suspense = inside.at(-2);
  assert.equal(signedIn.props.children, node);
  assert.equal(suspense.props.children, signedIn);
  assert.deepEqual(Object.keys(suspense.props).sort(), ['children', 'fallback']);
  assert.equal(suspense.props.fallback, null);
});

// Added in Task 28, try 2. The privacy text the owner approved for Task
// 28 names the saved copy and its three buttons, as words to read. This
// gives app/page.tsx with those words taken out: a paragraph is taken
// out only when it is exactly the first or the second approved
// paragraph of Task 28 (read from work/tasks.md, not typed again), in
// that order. A paragraph with any other words stays in, and so does
// everything else in the file, so it is still searched.
function pageWithoutThePrivacyWords(pageText) {
  const tasks = read('work/tasks.md');
  const start = tasks.indexOf('### Task 28:');
  const task = tasks.slice(start, tasks.indexOf('\n### ', start + 1));
  const approvedParagraphs = ['First', 'Second'].map((which) => {
    const found = task.match(new RegExp(`^ {2}- ${which} paragraph: "(.*)"$`, 'm'));
    assert.ok(found, `Task 28 holds the ${which.toLowerCase()} paragraph between quotation marks`);
    return found[1];
  });
  let taken = 0;
  const left = pageText.replace(/<p className="mt-2 text-sm">([\s\S]*?)<\/p>/g, (whole, words) => {
    const asRead = oneLine(words).replaceAll('&apos;', "'").replaceAll('&quot;', '"');
    if (taken < 2 && asRead === approvedParagraphs[taken]) {
      taken += 1;
      return '';
    }
    return whole;
  });
  return { left, taken };
}

// Changed in Task 28, try 2. Before, every file but the section file was
// searched whole, and the name ended "... so they are on the page only
// through that one place". The approved privacy text in app/page.tsx
// names the three buttons in its words. Now, for app/page.tsx only, the
// two approved paragraphs are taken out first (see the helper above);
// the rest of that file and every other file are searched as before.
// Two lines are new at the end: app/page.tsx holds no button and no
// click handler at all, so the names in its text cannot be buttons.
test('the three buttons, the heading and the note are written in the section file only, and as words to read in the approved privacy text of app/page.tsx, so they are buttons on the page only through that one place', () => {
  for (const file of appAndLibFiles()) {
    if (file === sectionFile) continue;
    const whole = file === 'app/page.tsx' ? pageWithoutThePrivacyWords(read(file)).left : read(file);
    const text = oneLine(whole.replace(/^\s*\/\/.*$/gm, '').replace(/\{\/\*[\s\S]*?\*\/\}/g, ''));
    for (const words of [APPROVED.saveButton, APPROVED.loadButton, APPROVED.deleteButton, APPROVED.note]) {
      assert.ok(!text.includes(words), `${file} holds "${words}"`);
    }
    assert.ok(!text.includes(`>${APPROVED.heading}<`) && !text.includes(`> ${APPROVED.heading} <`), file);
  }
  const pageText = read('app/page.tsx');
  assert.ok(!/<button|onClick|onSubmit|<form|<input/.test(pageText), 'app/page.tsx holds no button, no form and no click handler');
  assert.ok(!/fetch\s*\(|XMLHttpRequest|sendBeacon/.test(pageText), 'app/page.tsx sends nothing');
});

test('the app part of the page itself draws no saved-copy button: outside the section its buttons are the sample button only', () => {
  freshDevice();
  const { app } = openApp();
  assert.deepEqual(buttonsOf(app.draw()).map((b) => b.label), ['Load sample newsletters']);
});

test('the code of BackpackApp writes Suspense, SignedInOnly and the section in that order, once', () => {
  assert.ok(
    appFileCode.includes(
      '<Suspense fallback={null}> <SignedInOnly> <SavedCopySection data={data} onLoaded={handleCopyLoaded} /> </SignedInOnly> </Suspense>',
    ),
  );
  assert.equal(appFileCode.match(/<SignedInOnly>/g).length, 1);
  assert.equal(appFileCode.match(/<Suspense\b/g).length, 1);
  assert.ok(appFileCode.includes('import { Suspense, useState, useSyncExternalStore } from "react";'));
  assert.ok(appFileCode.includes('import { SignedInOnly } from "./AccountButtons";'));
});

test('the section is handed two things only: what the page holds now, and the function for a loaded copy', () => {
  freshDevice();
  const { savedCopyPart } = openApp();
  assert.deepEqual(Object.keys(savedCopyPart().node.props).sort(), ['data', 'onLoaded']);
});

test('the sign-in service is not named in the section file, in BackpackApp or in lib/savedCopyPage.ts', () => {
  for (const code of [sectionCode, appFileCode, pageLibCode]) {
    assert.ok(!/@clerk|useAuth|useUser|\bauth\(|userId|user_id/.test(code));
  }
});

// =====================================================================
// 7. Load: the question first, then the device is replaced
// =====================================================================

test('load: a click on "Load my saved copy" sends nothing and changes nothing; it only opens the question', () => {
  freshNetwork(pretendServer(memoryStore()));
  const { section, handed, click } = openSection();
  click(APPROVED.loadButton);
  assert.equal(network.calls.length, 0);
  assert.equal(handed.length, 0);
  assert.equal(questionOf(section.draw()), APPROVED.loadQuestion);
  assert.equal(messageOf(section.draw()), null);
});

test('load: saying "No, keep mine" sends nothing, changes nothing, and closes the question', async () => {
  const store = memoryStore();
  store.copies.set(LILY_PARENT, madeUpCopy());
  freshNetwork(pretendServer(store));
  const { section, handed, click } = openSection(sampleCopy());
  click(APPROVED.loadButton);
  await click(APPROVED.noLoad);
  const tree = section.draw();
  assert.equal(network.calls.length, 0);
  assert.equal(handed.length, 0);
  assert.equal(questionOf(tree), null);
  assert.equal(messageOf(tree), null);
  assert.deepEqual(buttonsOf(tree).map((b) => b.label), [APPROVED.saveButton, APPROVED.loadButton, APPROVED.deleteButton]);
});

test('load: the request is sent only by "Yes, load", which is on screen only after the question was opened', () => {
  const { section } = openSection();
  assert.ok(!buttonsOf(section.draw()).some((b) => b.label === APPROVED.yesLoad));
});

test('the code of the section shows "Yes, load" only while the load question is open, and only that button holds the load handler', () => {
  assert.ok(sectionCode.includes('{question === "load" && ( <div'));
  assert.equal(sectionCode.match(/handleYesLoad\b/g).length, 2);
  assert.ok(sectionCode.includes('onClick={handleYesLoad}> Yes, load </button>'));
});

test('load: after a yes, the function for a loaded copy gets the saved copy once, with the tags and conflicts worked out again', async () => {
  const store = memoryStore();
  store.copies.set(LILY_PARENT, madeUpCopy(wrongItems()));
  freshNetwork(pretendServer(store));
  const { section, handed, click } = openSection(sampleCopy());
  click(APPROVED.loadButton);
  await click(APPROVED.yesLoad);
  assert.equal(network.calls.length, 1);
  assert.equal(handed.length, 1);
  assert.deepEqual(Object.keys(handed[0]).sort(), ['checkedIds', 'children', 'districtSources', 'items']);
  assert.deepEqual(workedOutOf(handed[0].items), WORKED_OUT);
  assert.deepEqual(handed[0].children, FAMILY);
  assert.deepEqual(handed[0].districtSources, DISTRICT);
  assert.deepEqual(handed[0].checkedIds, ['made-up-band']);
  assert.equal(messageOf(section.draw()), APPROVED.loaded);
  assert.equal(questionOf(section.draw()), null);
});

test('load: a copy of one person is never shown to the other: Ava\'s parent gets "You have no saved copy."', async () => {
  const store = memoryStore();
  store.copies.set(LILY_PARENT, madeUpCopy());
  freshNetwork(pretendServer(store, AVA_PARENT));
  const { section, handed, click } = openSection();
  click(APPROVED.loadButton);
  await click(APPROVED.yesLoad);
  assert.equal(handed.length, 0);
  assert.equal(messageOf(section.draw()), APPROVED.nothingToLoad);
});

// What the route could answer to a load without a good copy in it.
const BAD_LOADS = [
  ['a yes with a copy whose items have the wrong shape', () => Response.json({ ok: true, data: { ...madeUpCopy(), items: [{ id: 'a' }] } })],
  ['a yes with a copy that has no checkmarks', () => Response.json({ ok: true, data: { ...madeUpCopy(), checkedIds: undefined } })],
  ['a yes with no copy at all', () => Response.json({ ok: true })],
  ['a yes whose copy is text', () => Response.json({ ok: true, data: 'made-up' })],
];
for (const [name, answer] of BAD_LOADS) {
  test(`load: ${name} is not used: nothing on the device is replaced, and the "Nothing was changed" words show`, async () => {
    freshNetwork(async () => answer());
    const { section, handed, click } = openSection(sampleCopy());
    click(APPROVED.loadButton);
    await click(APPROVED.yesLoad);
    assert.equal(handed.length, 0);
    assert.equal(messageOf(section.draw()), APPROVED.notReached);
  });
}

for (const reason of ['not signed in', 'another website', 'no saved copy', 'database did not answer']) {
  test(`load: when the route answers "${reason}", nothing on the device is replaced`, async () => {
    freshNetwork(async () => refuse(reason));
    const { section, handed, click } = openSection(sampleCopy());
    click(APPROVED.loadButton);
    await click(APPROVED.yesLoad);
    assert.equal(handed.length, 0);
    assert.equal(messageOf(section.draw()), MUST_SHOW.load[reason]);
  });
}

test('load: when the device could not keep the loaded copy, the section shows the "could not be saved on this device" words', async () => {
  const store = memoryStore();
  store.copies.set(LILY_PARENT, madeUpCopy());
  freshNetwork(pretendServer(store));
  const { section, handed, click } = openSection(sampleCopy(), false);
  click(APPROVED.loadButton);
  await click(APPROVED.yesLoad);
  assert.equal(handed.length, 1);
  assert.equal(messageOf(section.draw()), APPROVED.deviceSaveFailed);
});

test('load: the function BackpackApp hands in replaces the family list, the district names, the items and the checkmarks, on screen and on the device', () => {
  freshDevice();
  freshNetwork();
  const { app, partNamed, savedCopyPart } = openApp();
  buttonNamed(app.draw(), 'Load sample newsletters').props.onClick();
  const id = partNamed('TodoSection').props.items.find((i) => i.actionNeeded).id;
  partNamed('TodoSection').props.onToggle(id);
  assert.equal(storage.loadData().items.length, 27);

  const copy = copyFromAnswer({ ok: true, data: madeUpCopy() });
  assert.equal(savedCopyPart().node.props.onLoaded(copy), true);

  // On the device: the copy, whole, and nothing of the samples.
  assert.deepEqual(storage.loadData(), copy);
  assert.deepEqual(storage.loadData().districtSources, DISTRICT);
  assert.deepEqual(storage.loadData().checkedIds, ['made-up-band']);
  // On screen: every part of the page now gets the copy.
  assert.equal(partNamed('WeekView').props.items, copy.items);
  assert.equal(partNamed('WeekView').props.family, copy.children);
  assert.equal(partNamed('TodoSection').props.items, copy.items);
  assert.equal(partNamed('TodoSection').props.checkedIds, copy.checkedIds);
  assert.equal(partNamed('RemindersSection').props.items, copy.items);
  assert.equal(partNamed('FamilySection').props.family, copy.children);
  assert.equal(savedCopyPart().node.props.data, copy);
  assert.equal(network.calls.length, 0);
});

test('load: the week on screen and the saved week are not changed by a loaded copy', () => {
  freshDevice();
  const { app, partNamed, savedCopyPart } = openApp();
  buttonNamed(app.draw(), 'Load sample newsletters').props.onClick();
  partNamed('WeekView').props.onWeekChange('2027-01-18');
  const weekBefore = storage.loadWeek();
  savedCopyPart().node.props.onLoaded(copyFromAnswer({ ok: true, data: madeUpCopy() }));
  assert.equal(storage.loadWeek(), weekBefore);
  assert.equal(weekBefore, '2027-01-18');
  assert.equal(partNamed('WeekView').props.monday, '2027-01-18');
});

test('load: the family section starts fresh after a loaded copy, as it does after the sample button', () => {
  freshDevice();
  const { partNamed, savedCopyPart } = openApp();
  const keyBefore = partNamed('FamilySection').key;
  savedCopyPart().node.props.onLoaded(copyFromAnswer({ ok: true, data: madeUpCopy() }));
  assert.notEqual(partNamed('FamilySection').key, keyBefore);
});

test('load: when the browser refuses the save, the copy is on screen, the function says false, and the device keeps what it had', () => {
  freshDevice();
  const { app, partNamed, savedCopyPart } = openApp();
  buttonNamed(app.draw(), 'Load sample newsletters').props.onClick();
  device.refuseSaves = true;
  const copy = copyFromAnswer({ ok: true, data: madeUpCopy() });
  assert.equal(savedCopyPart().node.props.onLoaded(copy), false);
  assert.equal(partNamed('WeekView').props.items, copy.items);
  assert.equal(storage.loadData().items.length, 27);
  device.refuseSaves = false;
});

test('load, from the click to the device: with the samples on the device, "Yes, load" puts the saved copy there, worked out again', async () => {
  freshDevice();
  const store = memoryStore();
  store.copies.set(LILY_PARENT, madeUpCopy(wrongItems()));
  freshNetwork(pretendServer(store));
  const { app, partNamed, savedCopyPart } = openApp();
  buttonNamed(app.draw(), 'Load sample newsletters').props.onClick();

  const part = savedCopyPart().node;
  const section = mount(SavedCopySection, part.props);
  buttonNamed(section.draw(), APPROVED.loadButton).props.onClick();
  await buttonNamed(section.draw(), APPROVED.yesLoad).props.onClick();

  assert.equal(messageOf(section.draw()), APPROVED.loaded);
  const onDevice = storage.loadData();
  assert.deepEqual(onDevice.children, FAMILY);
  assert.deepEqual(onDevice.districtSources, DISTRICT);
  assert.deepEqual(onDevice.checkedIds, ['made-up-band']);
  assert.deepEqual(workedOutOf(onDevice.items), WORKED_OUT);
  assert.deepEqual(workedOutOf(partNamed('WeekView').props.items), WORKED_OUT);
  // The copy in the account is as it was.
  assert.deepEqual(store.copies.get(LILY_PARENT), madeUpCopy(wrongItems()));
});

test('the code of the load handler checks the copy with copyFromAnswer before the function for a loaded copy is called', () => {
  const code = functionCode('handleYesLoad');
  const check = code.indexOf('const copy = copyFromAnswer(answer.body);');
  const refuseIt = code.indexOf('if (copy === null) {');
  const use = code.indexOf('onLoaded(copy)');
  assert.ok(check !== -1 && refuseIt > check && use > refuseIt);
  assert.equal(code.match(/onLoaded\(/g).length, 1);
});

// =====================================================================
// 8. Delete: the question first, and the device is not touched
// =====================================================================

test('delete: a click on "Delete my saved copy" sends nothing and deletes nothing; it only opens the question', () => {
  const store = memoryStore();
  store.copies.set(LILY_PARENT, madeUpCopy());
  freshNetwork(pretendServer(store));
  const { section, click } = openSection();
  click(APPROVED.deleteButton);
  assert.equal(network.calls.length, 0);
  assert.ok(store.copies.has(LILY_PARENT));
  assert.equal(questionOf(section.draw()), APPROVED.deleteQuestion);
});

test('delete: saying "No, keep it" sends nothing, deletes nothing, and closes the question', async () => {
  const store = memoryStore();
  store.copies.set(LILY_PARENT, madeUpCopy());
  freshNetwork(pretendServer(store));
  const { section, handed, click } = openSection();
  click(APPROVED.deleteButton);
  await click(APPROVED.noDelete);
  const tree = section.draw();
  assert.equal(network.calls.length, 0);
  assert.deepEqual(store.copies.get(LILY_PARENT), madeUpCopy());
  assert.equal(handed.length, 0);
  assert.equal(questionOf(tree), null);
  assert.equal(messageOf(tree), null);
});

test('delete: the request is sent only by "Yes, delete", which is on screen only after the question was opened', () => {
  const { section } = openSection();
  assert.ok(!buttonsOf(section.draw()).some((b) => b.label === APPROVED.yesDelete));
});

test('the code of the section shows "Yes, delete" only while the delete question is open, and only that button holds the delete handler', () => {
  assert.ok(sectionCode.includes('{question === "delete" && ( <div'));
  assert.equal(sectionCode.match(/handleYesDelete\b/g).length, 2);
  assert.ok(sectionCode.includes('onClick={handleYesDelete} > Yes, delete </button>'));
});

test('delete: after a yes the copy is gone from the account, and the function that changes the device is never called', async () => {
  const store = memoryStore();
  store.copies.set(LILY_PARENT, madeUpCopy());
  store.copies.set(AVA_PARENT, sampleCopy());
  freshNetwork(pretendServer(store));
  const { section, handed, click } = openSection();
  click(APPROVED.deleteButton);
  await click(APPROVED.yesDelete);
  assert.equal(network.calls.length, 1);
  assert.ok(!store.copies.has(LILY_PARENT));
  assert.ok(store.copies.has(AVA_PARENT), "the other person's copy is still there");
  assert.equal(handed.length, 0);
  assert.equal(messageOf(section.draw()), APPROVED.deleted);
});

test('delete, from the click to the device: with the samples and a checkmark on the device, "Yes, delete" leaves the device and the screen as they were', async () => {
  freshDevice();
  const store = memoryStore();
  store.copies.set(LILY_PARENT, madeUpCopy());
  freshNetwork(pretendServer(store));
  const { app, partNamed, savedCopyPart } = openApp();
  buttonNamed(app.draw(), 'Load sample newsletters').props.onClick();
  const id = partNamed('TodoSection').props.items.find((i) => i.actionNeeded).id;
  partNamed('TodoSection').props.onToggle(id);
  const deviceBefore = new Map(device.texts);
  const screenBefore = partNamed('WeekView').props.items;

  const section = mount(SavedCopySection, savedCopyPart().node.props);
  buttonNamed(section.draw(), APPROVED.deleteButton).props.onClick();
  await buttonNamed(section.draw(), APPROVED.yesDelete).props.onClick();

  assert.equal(messageOf(section.draw()), APPROVED.deleted);
  assert.ok(!store.copies.has(LILY_PARENT));
  assert.deepEqual([...device.texts], [...deviceBefore]);
  assert.equal(partNamed('WeekView').props.items, screenBefore);
  assert.deepEqual(storage.loadData().checkedIds, [id]);
  assert.equal(storage.loadData().items.length, 27);
});

test('delete: after a delete, a load says "You have no saved copy." and a second delete says "You have no saved copy to delete."', async () => {
  const store = memoryStore();
  store.copies.set(LILY_PARENT, madeUpCopy());
  freshNetwork(pretendServer(store));
  const { section, handed, click } = openSection();
  click(APPROVED.deleteButton);
  await click(APPROVED.yesDelete);
  click(APPROVED.loadButton);
  await click(APPROVED.yesLoad);
  assert.equal(messageOf(section.draw()), APPROVED.nothingToLoad);
  click(APPROVED.deleteButton);
  await click(APPROVED.yesDelete);
  assert.equal(messageOf(section.draw()), APPROVED.nothingToDelete);
  assert.equal(handed.length, 0);
});

test('the code of the delete handler touches nothing of the device: no function for a loaded copy, no storage, no data', () => {
  const code = functionCode('handleYesDelete');
  assert.ok(!/onLoaded|localStorage|saveData|loadData|setData|\bdata\b|window\.|document\./.test(code));
  assert.ok(!/localStorage|saveData|loadData|saveWeek|window\.|document\.|sessionStorage|indexedDB/.test(sectionCode));
  assert.equal(sectionCode.match(/onLoaded\(/g).length, 1);
});

// =====================================================================
// 9. Each answer of the route shows its own message under the buttons
// =====================================================================

for (const action of ACTIONS) {
  for (const reason of REASONS) {
    test(`on the section: ${action} answered "${reason}" shows one of the approved messages, the one the plain function gives`, async () => {
      freshNetwork(async () => refuse(reason));
      const { section, click } = openSection();
      if (action === 'save') await click(APPROVED.saveButton);
      if (action === 'load') {
        click(APPROVED.loadButton);
        await click(APPROVED.yesLoad);
      }
      if (action === 'delete') {
        click(APPROVED.deleteButton);
        await click(APPROVED.yesDelete);
      }
      const shown = messageOf(section.draw());
      assert.equal(shown, messageFor(action, reason));
      assert.ok(EVERY_MESSAGE.includes(shown));
      if (reason in MUST_SHOW[action]) assert.equal(shown, MUST_SHOW[action][reason]);
    });
  }
}

test('the message is shown as a status line, so a screen reader says it', async () => {
  freshNetwork(pretendServer(memoryStore()));
  const { section, click } = openSection();
  await click(APPROVED.saveButton);
  const found = everyElement(section.draw()).filter(({ node }) => node.props.role === 'status');
  assert.equal(found.length, 1);
  assert.equal(found[0].node.type, 'p');
});

test('a click on any of the three buttons takes the last message away', async () => {
  freshNetwork(pretendServer(memoryStore()));
  const { section, click } = openSection();
  await click(APPROVED.saveButton);
  assert.equal(messageOf(section.draw()), APPROVED.saved);
  click(APPROVED.loadButton);
  assert.equal(messageOf(section.draw()), null);
});

// =====================================================================
// 10. No message shows an address, an error's own text or a user id
// =====================================================================

// Ways a request can end badly, each loaded with the made-up error words.
const BAD_ENDINGS = [
  ['the request itself fails', async () => { throw new Error(ERROR_TEXT); }],
  ['the request fails with text, not an error', async () => { throw ERROR_TEXT; }],
  ['the answer is a page of text', async () => new Response(`<html>${ERROR_TEXT}</html>`, { status: 500 })],
  ['the answer cannot be read at all', async () => ({ status: 200, json: async () => { throw new Error(ERROR_TEXT); } })],
  ['the answer carries the error text and a user id in every field', async () =>
    Response.json({ ok: false, reason: 'database did not answer', message: ERROR_TEXT, error: ERROR_TEXT, userId: LILY_PARENT }, { status: 503 })],
  ['the reason itself is the error text', async () => Response.json({ ok: false, reason: ERROR_TEXT }, { status: 503 })],
  ['a yes that carries the error text and a user id', async () =>
    Response.json({ ok: true, message: ERROR_TEXT, userId: LILY_PARENT, data: { ...madeUpCopy(), userId: LILY_PARENT } })],
];
for (const [name, answer] of BAD_ENDINGS) {
  test(`nothing of an error is shown when ${name}: all three buttons show one of the approved messages only`, async () => {
    for (const [opener, label] of [
      [null, APPROVED.saveButton],
      [APPROVED.loadButton, APPROVED.yesLoad],
      [APPROVED.deleteButton, APPROVED.yesDelete],
    ]) {
      freshNetwork(answer);
      const { section, click } = openSection();
      if (opener !== null) click(opener);
      await click(label);
      const tree = section.draw();
      const shown = messageOf(tree);
      assert.ok(EVERY_MESSAGE.includes(shown), `${label}: "${shown}"`);
      for (const word of ERROR_WORDS) assert.ok(!wordsOf(tree).includes(word), `${label}: ${word} is on screen`);
    }
  });
}

test('a request that fails gives the "not reached" words: "may or may not have been changed" for a save and a delete, "Nothing was changed" for a load', async () => {
  const shown = {};
  for (const [opener, label] of [
    [null, APPROVED.saveButton],
    [APPROVED.loadButton, APPROVED.yesLoad],
    [APPROVED.deleteButton, APPROVED.yesDelete],
  ]) {
    freshNetwork(null);
    const { section, click } = openSection();
    if (opener !== null) click(opener);
    await click(label);
    shown[label] = messageOf(section.draw());
  }
  assert.deepEqual(shown, {
    [APPROVED.saveButton]: APPROVED.notReachedUnsure,
    [APPROVED.yesLoad]: APPROVED.notReached,
    [APPROVED.yesDelete]: APPROVED.notReachedUnsure,
  });
});

test('the section file keeps no error it catches, and writes nothing to the log', () => {
  assert.equal(sectionCode.match(/\bcatch\b/g).length, 4);
  assert.equal(sectionCode.match(/\bcatch \{/g).length, 4);
  assert.ok(!/console\.|\.message\b|\.stack\b|String\(|toString\(|\balert\(/.test(sectionCode));
});

test('the words of a message come from the plain function or from one named text, never from the answer', () => {
  const finishes = [...sectionCode.matchAll(/\bfinish\(([^;]*)\);/g)].map((m) => m[1]);
  assert.deepEqual(finishes, [
    'messageFor("save", answer.outcome)',
    'messageFor("load", answer.outcome)',
    'messageFor("load", "not reached")',
    'savedOnDevice ? messageFor("load", "done") : DEVICE_SAVE_FAILED_WORDS',
    'messageFor("delete", answer.outcome)',
  ]);
  const sets = [...sectionCode.matchAll(/\bsetMessage\(([^)]*)\)/g)].map((m) => m[1]);
  assert.deepEqual(sets, ['null', 'words', 'null']);
  // answer.body is read in one place only: the shape check of a loaded copy.
  assert.deepEqual(
    [...sectionCode.matchAll(/answer\.body\b[^;]*;/g)].map((m) => m[0]),
    ['answer.body);'],
  );
});

test('the section file, BackpackApp and lib/savedCopyPage.ts name no setting, no database and no user id', () => {
  for (const code of [sectionCode, appFileCode, pageLibCode]) {
    assert.ok(!/DATABASE_URL|process\.env|neon|postgres|userId|user_id/i.test(code));
  }
});

// =====================================================================
// 11. While a button is working, none can be clicked
// =====================================================================

// An answer that waits until the test lets it go.
function heldAnswer() {
  let release;
  const waiting = new Promise((resolve) => {
    release = resolve;
  });
  return { answer: () => waiting, release: (response) => release(response) };
}

for (const [opener, label, method] of [
  [null, APPROVED.saveButton, 'POST'],
  [APPROVED.loadButton, APPROVED.yesLoad, 'GET'],
  [APPROVED.deleteButton, APPROVED.yesDelete, 'DELETE'],
]) {
  test(`while "${label}" is working, every button on the section is turned off; when the answer is there, all are on again`, async () => {
    const held = heldAnswer();
    freshNetwork(held.answer);
    const { section, click } = openSection();
    assert.ok(buttonsOf(section.draw()).every((b) => b.props.disabled === false), 'on before the click');
    if (opener !== null) click(opener);
    const work = click(label);

    const during = buttonsOf(section.draw());
    assert.deepEqual(during.map((b) => b.label), [APPROVED.saveButton, APPROVED.loadButton, APPROVED.deleteButton]);
    assert.ok(during.every((b) => b.props.disabled === true), 'all off while working');
    assert.equal(network.calls.length, 1);
    assert.equal(network.calls[0].init.method, method);

    held.release(Response.json({ ok: true, data: madeUpCopy() }));
    await work;
    const after = buttonsOf(section.draw());
    assert.ok(after.every((b) => b.props.disabled === false), 'all on again');
    assert.notEqual(messageOf(section.draw()), null);
  });

  test(`while "${label}" is working, a second click on it, even before the screen is drawn again, sends nothing`, async () => {
    const held = heldAnswer();
    freshNetwork(held.answer);
    const { section, click } = openSection();
    if (opener !== null) click(opener);
    // Both clicks use the buttons as drawn before the first click.
    const drawn = buttonNamed(section.draw(), label);
    const first = drawn.props.onClick();
    const second = drawn.props.onClick();
    assert.equal(network.calls.length, 1);
    held.release(Response.json({ ok: true, data: madeUpCopy() }));
    await Promise.all([first, second]);
    assert.equal(network.calls.length, 1);
  });
}

test('while a save is working, a click on "Load my saved copy" or "Delete my saved copy" opens no question and sends nothing', async () => {
  const held = heldAnswer();
  freshNetwork(held.answer);
  const { section } = openSection();
  const before = section.draw();
  const work = buttonNamed(before, APPROVED.saveButton).props.onClick();
  buttonNamed(before, APPROVED.loadButton).props.onClick();
  buttonNamed(before, APPROVED.deleteButton).props.onClick();
  assert.equal(questionOf(section.draw()), null);
  assert.equal(network.calls.length, 1);
  held.release(Response.json({ ok: true }));
  await work;
  assert.equal(messageOf(section.draw()), APPROVED.saved);
});

test('while a load is working, a click on "Save to my account" sends nothing', async () => {
  const held = heldAnswer();
  freshNetwork(held.answer);
  const { section, click } = openSection();
  click(APPROVED.loadButton);
  const before = section.draw();
  const work = buttonNamed(before, APPROVED.yesLoad).props.onClick();
  const extra = buttonNamed(before, APPROVED.saveButton).props.onClick();
  assert.deepEqual(network.calls.map((c) => c.init.method), ['GET']);
  held.release(refuse('no saved copy'));
  await Promise.all([work, extra]);
  assert.deepEqual(network.calls.map((c) => c.init.method), ['GET']);
});

test('a question that was open is closed when a button starts working, so its yes cannot be clicked during the work', async () => {
  const held = heldAnswer();
  freshNetwork(held.answer);
  const { section, click } = openSection();
  click(APPROVED.deleteButton);
  const work = click(APPROVED.saveButton);
  assert.equal(questionOf(section.draw()), null);
  held.release(Response.json({ ok: true }));
  await work;
});

test('after a request that failed, the buttons are on again and the next click works', async () => {
  freshNetwork(null);
  const { section, click } = openSection();
  await click(APPROVED.saveButton);
  assert.ok(buttonsOf(section.draw()).every((b) => b.props.disabled === false));
  freshNetwork(pretendServer(memoryStore()));
  await click(APPROVED.saveButton);
  assert.equal(network.calls.length, 1);
  assert.equal(messageOf(section.draw()), APPROVED.saved);
});

test('every button in the section file carries disabled={working}: seven buttons, seven times', () => {
  assert.equal(sectionCode.match(/<button\b/g).length, 7);
  assert.equal(sectionCode.match(/disabled=\{working\}/g).length, 7);
});

// =====================================================================
// 12. Nothing else of the app changed
// =====================================================================

// Changed in Task 28, try 2. Before, the name was "app/page.tsx does
// not name the saved copy: its privacy text is for Task 28", and the
// test was these two lines:
//   const pageText = read('app/page.tsx');
//   assert.ok(!/SavedCopy|saved copy|SignedInOnly/.test(pageText));
// Task 28 is that privacy text, and it names the saved copy. Now the
// two approved paragraphs must both be there, and outside them the
// file still does not name the saved copy. The code names SavedCopy and
// SignedInOnly are still refused anywhere in the file, the text included.
test('app/page.tsx names the saved copy only in the two approved paragraphs of its privacy text (Task 28), nowhere else', () => {
  const pageText = read('app/page.tsx');
  assert.ok(!/SavedCopy|SignedInOnly/.test(pageText));
  const { left, taken } = pageWithoutThePrivacyWords(pageText);
  assert.equal(taken, 2, 'both approved paragraphs of Task 28 are on the page, in order');
  assert.ok(!/SavedCopy|saved copy|SignedInOnly/i.test(left));
});

test('the account buttons at the top are as they were: "Sign in" and "Sign up" signed out, the profile button signed in', () => {
  assert.ok(accountCode.includes('<Show when="signed-out"> <SignInButton mode="modal">'));
  assert.ok(accountCode.includes('<Show when="signed-in"> <UserButton /> </Show>'));
});

test('no test in this file made a real network request: every request went to the stand-in', () => {
  assert.equal(typeof globalThis.fetch, 'function');
  assert.ok(network.calls.every((call) => call.address === '/api/saved-copy'));
});
