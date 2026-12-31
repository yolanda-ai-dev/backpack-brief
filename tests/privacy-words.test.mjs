// Free tests for Task 28: the privacy text and README.md.
//
// The owner approved two paragraphs under the heading "Signing in and
// your privacy" (December 30, 2026, with three sentences changed after
// try 1 and one of them changed again after try 2). These tests read the approved words from Task 28 in
// work/tasks.md, so they are not typed a second time here, and compare
// them with app/page.tsx and with README.md, character for character.
//
// These tests read files as text. What a real browser shows is checked
// in tests/browser_check.py.
//
// They call no AI, use no network, reach no database, sign nobody in,
// and open no settings file. No database address is written here.

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const read = (name) => readFileSync(path.join(root, name), 'utf8');

// Block the real network. Any real request is refused.
globalThis.fetch = async () => {
  throw new Error('the real network is blocked in tests');
};

// A line break inside a sentence in the code is read as one space.
const oneLine = (text) => text.replace(/\s+/g, ' ').trim();

// The words as a visitor reads them: the two ways the page's code
// writes an apostrophe and a quotation mark are read as the marks.
const asRead = (text) => oneLine(text).replaceAll('&apos;', "'").replaceAll('&quot;', '"');

// ---------- The approved words, from Task 28 in work/tasks.md ----------

function task28() {
  const tasks = read('work/tasks.md');
  const start = tasks.indexOf('### Task 28:');
  assert.ok(start !== -1, 'work/tasks.md holds Task 28');
  const end = tasks.indexOf('\n### ', start + 1);
  return tasks.slice(start, end === -1 ? undefined : end);
}

// Each paragraph is one line of the task: - First paragraph: "..."
// The words hold quotation marks of their own, so the line is read from
// its first quotation mark to its last.
function approved(which) {
  const found = task28().match(new RegExp(`^ {2}- ${which} paragraph: "(.*)"$`, 'm'));
  assert.ok(found, `Task 28 holds the ${which.toLowerCase()} paragraph between quotation marks`);
  return found[1];
}

const FIRST = approved('First');
const SECOND = approved('Second');

// ---------- The page ----------

const page = read('app/page.tsx');

function privacySection() {
  const found = page.match(/<section aria-labelledby="privacy-heading"[\s\S]*?<\/section>/);
  assert.ok(found, 'the page has the privacy section');
  return found[0];
}

// Every paragraph in the privacy section: its look and its words.
function paragraphs() {
  return [...privacySection().matchAll(/<p className="([^"]*)">([\s\S]*?)<\/p>/g)].map((m) => ({
    look: m[1],
    words: asRead(m[2]),
  }));
}

// Every code file in app/ and lib/, notes included.
function appAndLibFiles() {
  const found = [];
  for (const folder of ['app', 'lib']) {
    for (const name of readdirSync(path.join(root, folder), { recursive: true })) {
      if (/\.(ts|tsx|mjs|js|css)$/.test(name)) found.push(path.join(folder, name));
    }
  }
  return found.sort();
}

// ---------- The approved words themselves ----------

test('Task 28: the first approved paragraph is ten sentences that start and end as the owner wrote them', () => {
  assert.ok(FIRST.startsWith('Signing in is optional. Everything except the saved copy works without an account. A service called Clerk runs the sign-in.'));
  assert.ok(FIRST.endsWith("If you sign up, Clerk's window asks for an email address and a password, and what you type there goes to Clerk."));
  assert.equal(FIRST.split(/(?<=\.) /).length, 10);
});

test('Task 28: the second approved paragraph is eleven sentences that start and end as the owner wrote them', () => {
  assert.ok(SECOND.startsWith('If you do not sign in, your children, your items and your checkmarks stay on this device. If you sign in, three buttons appear under "Your saved copy".'));
  assert.ok(SECOND.endsWith('This app never hands your children, your items or your checkmarks to Clerk. Use made-up names only.'));
  assert.equal(SECOND.split(/(?<=\.) /).length, 11);
});

// The owner's second ruling on the words (after the escalate of try 2):
// one sentence of the try 1 ruling was changed once more. It is read
// from work/status.md, so the sentence is not typed here.
function rulingAfterTry2() {
  const status = read('work/status.md');
  const ruling = status.match(/\*\*December 30, 2026\. Task 28, after the escalate of try 2: one more sentence changes[^\n]*/);
  assert.ok(ruling, 'the ruling after try 2 is in work/status.md');
  const found = ruling[0].match(/\*\* "(.*?[.])" becomes "(.*?[.])" The Builder changes/);
  assert.ok(found, 'the ruling after try 2 names one old sentence and one new sentence');
  return { old: found[1], now: found[2] };
}

// Changed in Task 28, try 3. Before, this test was named "... hold the
// three sentences the owner changed after try 1 ..." and wanted the
// second of the three exactly as the try 1 ruling wrote it. The owner
// then changed one sentence inside it (the ruling after try 2). The
// test now wants the first and the third as before, and the second with
// that one sentence replaced by the owner's newer one, and nothing else.
test('Task 28: the approved words hold the three sentences the owner changed after try 1, with the one sentence the owner changed again after try 2, as written under "Approved by the owner"', () => {
  const status = read('work/status.md');
  const ruling = status.match(/\*\*December 30, 2026\. Task 28, after the Builder's `BLOCKED`: three sentences change[^\n]*/);
  assert.ok(ruling, 'the ruling is in work/status.md');
  const becomes = [...ruling[0].matchAll(/ becomes "(.*?[.])"(?= \(\d\)| Limit:)/g)].map((m) => m[1]);
  assert.equal(becomes.length, 3, 'three new sentences are in the ruling');
  const { old, now } = rulingAfterTry2();
  assert.ok(becomes[1].startsWith(`${old} `), 'the sentence changed after try 2 is the start of the second one of try 1');
  const second = becomes[1].replace(old, now);
  assert.notEqual(second, becomes[1]);
  assert.ok(FIRST.includes(becomes[0]), becomes[0]);
  assert.ok(SECOND.includes(second), second);
  assert.equal(SECOND.includes(old), false, 'the try 2 sentence is no longer in the approved words');
  assert.ok(SECOND.includes(becomes[2]), becomes[2]);
});

test('Task 28: the sentence the owner approved after try 2 is the one written in Task 28, and it is in the approved words once', () => {
  const { old, now } = rulingAfterTry2();
  assert.equal(now, 'This app does not send your family list, your district names, your items or your checkmarks anywhere until you click "Save to my account".');
  assert.equal(old, 'Your family list, your district names, your items and your checkmarks are not sent anywhere until you click "Save to my account".');
  assert.equal(SECOND.split(now).length - 1, 1);
  assert.ok(task28().includes(`"${old}" became "${now}"`), 'Task 28 names the same change');
});

// ---------- Done means 1: the words in app/page.tsx ----------

test('Task 28: under "Signing in and your privacy" the page holds exactly two paragraphs', () => {
  assert.equal(paragraphs().length, 2);
});

test('Task 28: the first paragraph in app/page.tsx is exactly the first approved paragraph, character for character', () => {
  assert.equal(paragraphs()[0].words, FIRST);
});

test('Task 28: the second paragraph in app/page.tsx is exactly the second approved paragraph, character for character', () => {
  assert.equal(paragraphs()[1].words, SECOND);
});

test('Task 28: the two paragraphs are two, not one: the first ends where the first approved paragraph ends', () => {
  const [first, second] = paragraphs();
  assert.ok(first.words.endsWith('and what you type there goes to Clerk.'));
  assert.ok(second.words.startsWith('If you do not sign in,'));
  assert.equal(first.words.includes('If you do not sign in'), false);
});

test('Task 28: the second paragraph looks like the first (the same look, "mt-2 text-sm")', () => {
  assert.deepEqual(paragraphs().map((p) => p.look), ['mt-2 text-sm', 'mt-2 text-sm']);
});

test('Task 28: the privacy section holds the heading and the two paragraphs, and nothing else', () => {
  const left = oneLine(
    privacySection()
      .replace(/<h2[\s\S]*?<\/h2>/, '')
      .replace(/<p className="[^"]*">[\s\S]*?<\/p>/g, ''),
  );
  assert.equal(left, '<section aria-labelledby="privacy-heading" className="mt-6 w-full max-w-2xl"> </section>');
});

test('Task 28: the two paragraphs hold plain words only: no tag, no code in curly brackets, and no special mark but the apostrophe and the quotation mark', () => {
  for (const m of privacySection().matchAll(/<p className="[^"]*">([\s\S]*?)<\/p>/g)) {
    assert.doesNotMatch(m[1], /[<>{}]/);
    const marks = (m[1].match(/&[#a-zA-Z0-9]+;/g) ?? []).filter((mark) => mark !== '&apos;' && mark !== '&quot;');
    assert.deepEqual(marks, []);
  }
});

// ---------- Done means 3: the old sentences are gone ----------

const OLD_SENTENCES = [
  'for now it changes nothing in the app',
  'Nothing is sent until you click',
  // Added in Task 28, try 3: the try 2 sentence the owner replaced.
  'are not sent anywhere until you click',
  'never go to Clerk',
  'Every part of the app works without an account',
  // The old sentence of its own began with a capital letter. In the
  // approved words the same words follow "If you do not sign in, ".
  'Your children, your items and your checkmarks stay on this device.',
  'They never go to Clerk',
];

test('Task 28: the old sentences are nowhere in app/ or lib/, notes included', () => {
  for (const name of appAndLibFiles()) {
    const text = asRead(read(name));
    for (const sentence of OLD_SENTENCES) {
      assert.equal(text.includes(sentence), false, `${name} holds "${sentence}"`);
    }
  }
});

test('Task 28: "stay on this device." is on the page once, as the end of the sentence that starts "If you do not sign in,"', () => {
  const text = asRead(page);
  assert.equal(text.split('stay on this device.').length - 1, 1);
  assert.ok(text.includes('If you do not sign in, your children, your items and your checkmarks stay on this device.'));
});

// ---------- Done means 4: what the words say ----------

// Changed in Task 28, try 3. Before, this test looked for "Your family
// list, your district names, your items and your checkmarks". In the
// owner's newer sentence the four parts follow "This app does not send",
// so they start with a small letter and end with "or".
test('Task 28: the words say what is saved: the four parts', () => {
  assert.ok(SECOND.includes('your family list, your district names, your items or your checkmarks'));
  assert.equal(SECOND.includes('your items and your checkmarks are not sent'), false);
});

// Changed in Task 28, try 3. Before, this test was named "the words say
// the four parts are not sent anywhere before a click on "Save to my
// account"" and wanted the try 2 sentence in full. It now wants the
// owner's newer sentence in full, once, and the try 2 sentence gone.
test('Task 28: the words say this app does not send the four parts anywhere before a click on "Save to my account"', () => {
  const sentence = 'This app does not send your family list, your district names, your items or your checkmarks anywhere until you click "Save to my account".';
  assert.equal(SECOND.split(sentence).length - 1, 1);
  assert.ok(SECOND.includes(`If you sign in, three buttons appear under "Your saved copy". ${sentence} That click sends them to this app's server,`));
  assert.equal(SECOND.includes('are not sent anywhere'), false);
  assert.equal(asRead(page).split(sentence).length - 1, 1, 'the sentence is on the page once');
});

test('Task 28: the words say where it goes: this app\'s server, a database run by Neon, under the id Clerk gives the account', () => {
  assert.ok(SECOND.includes("That click sends them to this app's server, which keeps one copy for you in a database run by a service called Neon."));
  assert.ok(SECOND.includes('The copy is kept under the id Clerk gives your account, with the time of the save.'));
});

test('Task 28: the words say how to delete it: the button "Delete my saved copy"', () => {
  assert.ok(SECOND.includes('"Delete my saved copy" removes it from the database; what is on this device stays.'));
});

test('Task 28: the three buttons and the heading named in the words are the ones the section file shows', () => {
  const section = oneLine(read('app/SavedCopySection.tsx'));
  for (const name of ['Your saved copy', 'Save to my account', 'Load my saved copy', 'Delete my saved copy']) {
    assert.ok(SECOND.includes(`"${name}"`), `the words name "${name}"`);
    assert.ok(section.includes(`> ${name} <`), `the section file shows "${name}"`);
  }
});

// ---------- Done means 5: what the words do not claim ----------

test('Task 28: the words on the page say nothing about the live site, about how Neon keeps data, or about a sign-in code', () => {
  const words = `${paragraphs()[0].words} ${paragraphs()[1].words}`;
  assert.doesNotMatch(words, /live site|online|Vercel|backpack-brief\.vercel/i);
  assert.doesNotMatch(words, /encrypt|secure|safe\b|safely|protected|backup|private\b|never shared|not shared|sold/i);
  assert.doesNotMatch(words, /\bcode\b(?! also runs)|digit|verif/i);
  // Neon is named once, as the service that runs the database, and no more.
  assert.equal(words.split('Neon').length - 1, 1);
});

// ---------- Done means 7: nothing else in app/page.tsx changed ----------

// The whole file, with the words of the two paragraphs taken out. This
// is the file as it stood before Task 28 (commit "Task 27"), with its
// one paragraph emptied the same way, plus the second paragraph's tags.
// Brought up to date for the black-and-white look of December 30, 2026,
// which changed the layout around the privacy section and none of its words.
const PAGE_WITHOUT_THE_WORDS = `// The home page. It shows the name of the app. Everything under the
// name (the sample button, the weekly view, the family section) is in
// BackpackApp. Later tasks add the to-do list.
import { Suspense } from "react";
import AccountButtons from "./AccountButtons";
import BackpackApp from "./BackpackApp";

export default function Home() {
  return (
    <main className="mx-auto w-full max-w-6xl p-3 sm:p-6 lg:p-8">
      {/* One large white card holds the whole page. */}
      <div className="rounded-3xl border border-line bg-surface p-5 shadow-sm sm:p-8 lg:p-12">
        {/* The top of the page: the mark, the account buttons, the name
            and what the app does. */}
        <header>
          <div className="flex flex-wrap items-center justify-between gap-3">
            {/* The app's mark: a small backpack. It is decoration only. */}
            <span
              aria-hidden="true"
              className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-linear-to-br from-teal-600 to-violet-600 text-white shadow-sm"
            >
              <svg
                viewBox="0 0 24 24"
                className="h-6 w-6"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M9 6V5a3 3 0 0 1 6 0v1" />
                <rect x="5" y="6" width="14" height="15" rx="4" />
                <path d="M9 14h6" />
                <path d="M9 14v2" />
                <path d="M15 14v2" />
              </svg>
            </span>
            {/* The account buttons wait for Clerk, so the rest of the page
                shows straight away. */}
            <Suspense>
              <AccountButtons />
            </Suspense>
          </div>

          <div className="mt-10 lg:mt-14 lg:grid lg:grid-cols-5 lg:items-end lg:gap-12">
            <div className="lg:col-span-3">
              <p className="inline-block rounded-full border border-indigo-200 bg-indigo-50 px-3 py-1 text-sm font-medium text-indigo-800 dark:border-indigo-800 dark:bg-indigo-950 dark:text-indigo-200">
                Version 1.0
              </p>
              <h1 className="mt-5 text-5xl leading-none font-extrabold tracking-tighter sm:text-7xl lg:text-8xl">
                Backpack{" "}
                <span className="bg-linear-to-r from-teal-600 to-violet-600 bg-clip-text text-transparent dark:from-teal-400 dark:to-violet-400">
                  Brief
                </span>
              </h1>
              <p className="mt-5 max-w-xl text-lg text-muted sm:text-xl">
                School newsletters, turned into one clear week for every child.
              </p>
            </div>

            {/* Three short lines on what the app does. */}
            <ul aria-label="What the app does" className="mt-8 space-y-3 lg:col-span-2 lg:mt-0">
              <li className="flex gap-3 rounded-2xl bg-teal-50 dark:bg-teal-950 p-4">
                <span
                  aria-hidden="true"
                  className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-teal-600 text-white"
                >
                  <svg
                    viewBox="0 0 24 24"
                    className="h-5 w-5"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <rect x="3" y="5" width="18" height="16" rx="3" /><path d="M3 10h18" /><path d="M8 3v4" /><path d="M16 3v4" />
                  </svg>
                </span>
                <div className="min-w-0">
                  <p className="font-semibold">One week for every child</p>
                  <p className="mt-1 text-sm text-muted">
                  Items from every newsletter, sorted by day and tagged with the child they are for.
                </p>
                </div>
              </li>
              <li className="flex gap-3 rounded-2xl bg-rose-50 dark:bg-rose-950 p-4">
                <span
                  aria-hidden="true"
                  className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-red-700 text-white"
                >
                  <svg
                    viewBox="0 0 24 24"
                    className="h-5 w-5"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <path d="M5 21V4" /><path d="M5 4h12l-2 4 2 4H5" />
                  </svg>
                </span>
                <div className="min-w-0">
                  <p className="font-semibold">Clashes get a red flag</p>
                  <p className="mt-1 text-sm text-muted">
                  Two schools at the same time on the same day are marked on both items.
                </p>
                </div>
              </li>
              <li className="flex gap-3 rounded-2xl bg-violet-50 dark:bg-violet-950 p-4">
                <span
                  aria-hidden="true"
                  className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-violet-600 text-white"
                >
                  <svg
                    viewBox="0 0 24 24"
                    className="h-5 w-5"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <rect x="4" y="4" width="16" height="16" rx="4" /><path d="m8.5 12 2.5 2.5 4.5-5" />
                  </svg>
                </span>
                <div className="min-w-0">
                  <p className="font-semibold">A to-do list that remembers</p>
                  <p className="mt-1 text-sm text-muted">
                  Check off what is done. The checkmarks are kept on this device.
                </p>
                </div>
              </li>
            </ul>
          </div>
        </header>

        <BackpackApp />

        {/* What signing in does, and what the sign-in service receives.
            It sits in its own gray panel. */}
        <div className="mt-12 rounded-2xl bg-tile px-5 pb-6 sm:px-8 sm:pb-8">
          <section aria-labelledby="privacy-heading" className="mt-6 w-full max-w-2xl">
            <h2
              id="privacy-heading"
              className="border-l-4 border-accent pl-3 text-xl font-semibold tracking-tight"
            >
              Signing in and your privacy
            </h2>
            <p className="mt-2 text-sm"></p>
            <p className="mt-2 text-sm"></p>
          </section>
        </div>

        <footer className="mt-10 border-t border-line pt-6 text-sm text-muted">
          <p>Backpack Brief, version 1.0. Every name, school and newsletter here is made up.</p>
        </footer>
      </div>
    </main>
  );
}
`;

test('Task 28: in app/page.tsx nothing but the words of the two paragraphs is different from before', () => {
  const emptied = page.replace(/(<p className="mt-2 text-sm">)[\s\S]*?(<\/p>)/g, '$1$2');
  assert.equal(emptied, PAGE_WITHOUT_THE_WORDS);
});

test('Task 28: app/page.tsx still sends nothing and holds no button, no form, no link and no field', () => {
  assert.doesNotMatch(page, /fetch\s*\(|XMLHttpRequest|sendBeacon|WebSocket|EventSource|navigator\./);
  assert.doesNotMatch(page, /<button|<form|<input|<a\s|<a>|onClick|onSubmit|href=|action=/);
  assert.doesNotMatch(page, /"use client"|useEffect|useState|localStorage|document\./);
});

test('Task 28: app/page.tsx brings in the same three things as before, and Clerk is not one of them', () => {
  const imports = page.match(/^import .*$/gm);
  assert.deepEqual(imports, [
    'import { Suspense } from "react";',
    'import AccountButtons from "./AccountButtons";',
    'import BackpackApp from "./BackpackApp";',
  ]);
});

test('Task 28: outside its notes and the two approved paragraphs, app/page.tsx does not name Clerk, Neon or the saved copy', () => {
  // The two paragraphs are taken out only when each one is exactly the
  // approved words. A changed paragraph stays in and is searched.
  let code = page
    .replace(/\{\/\*[\s\S]*?\*\/\}/g, '')
    .replace(/^\s*\/\/.*$/gm, '');
  let taken = 0;
  code = code.replace(/<p className="mt-2 text-sm">([\s\S]*?)<\/p>/g, (whole, words) => {
    const read = asRead(words);
    if (taken === 0 && read === FIRST) { taken += 1; return ''; }
    if (taken === 1 && read === SECOND) { taken += 1; return ''; }
    return whole;
  });
  assert.equal(taken, 2, 'both approved paragraphs were found, in order');
  assert.doesNotMatch(code, /clerk|neon|saved copy|SavedCopy|SignedInOnly|my account/i);
});

// ---------- Done means 6: README.md ----------

const readme = read('README.md');

function readmeSection() {
  const start = readme.indexOf('## Saving to an account (on the branch `neon-save`)');
  assert.ok(start !== -1, 'README.md holds the section "Saving to an account (on the branch `neon-save`)"');
  const end = readme.indexOf('\n## ', start + 1);
  return readme.slice(start, end === -1 ? undefined : end);
}

test('README change 1: the "Saved on the device" line says a signed-in person on the branch neon-save can also save one copy to a database', () => {
  assert.ok(readme.includes('- **Saved on the device.** Everything is kept in the browser, and you do not need an account. On the branch `neon-save`, a signed-in person can also save one copy to a database.\n'));
  assert.equal(readme.includes('There is no database'), false);
});

test('README change 2: the sign-in section says "for now it changes nothing else on that branch"', () => {
  assert.ok(readme.includes('Signing in is optional, and for now it changes nothing else on that branch: every part of the app works without an account.'));
  assert.equal(readme.includes('changes nothing else:'), false);
});

// Changed in Task 28, try 3. Before, this test wanted the line to end
// "stay on your device and never go to Clerk." The owner softened that
// end (the ruling of December 30, 2026 on README.md). The test now wants
// the whole line with the new end, exactly, on a line of its own.
test('README change 3: the line about the children, items and checkmarks starts with "On the branch `clerk-sign-in`," and ends with the softened Clerk sentence', () => {
  assert.ok(readme.includes('\n\nOn the branch `clerk-sign-in`, your children, your items and your checkmarks stay on your device. This app never hands your children, your items or your checkmarks to Clerk.\n\n'));
  assert.equal(readme.includes('\nYour children, your items and your checkmarks stay on your device'), false);
  assert.equal(readme.includes('stay on your device and'), false);
});

// ---------- Added in Task 28, try 3: the owner's README rulings after try 2 ----------

test('README (try 3): the softened line sits in the sign-in section, after the list of what Clerk receives', () => {
  const start = readme.indexOf('## Optional sign-in (on the branch `clerk-sign-in`)');
  const end = readme.indexOf('\n## ', start + 1);
  const section = readme.slice(start, end);
  const line = 'On the branch `clerk-sign-in`, your children, your items and your checkmarks stay on your device. This app never hands your children, your items or your checkmarks to Clerk.';
  assert.equal(section.split('\n').filter((l) => l === line).length, 1);
  assert.ok(section.indexOf("If you sign up, what you type into Clerk's window goes to Clerk.") < section.indexOf(line));
});

test('README (try 3): "This app never hands your children, your items or your checkmarks to Clerk." is there twice: once for each branch', () => {
  const sentence = 'This app never hands your children, your items or your checkmarks to Clerk.';
  assert.equal(readme.split(sentence).length - 1, 2);
  assert.equal(readmeSection().split(sentence).length - 1, 1);
});

test('README (try 3): the new sentence "This app does not send ... anywhere until you click "Save to my account"." is there once, in the neon-save section', () => {
  const { now } = rulingAfterTry2();
  assert.equal(readme.split(now).length - 1, 1);
  assert.equal(readmeSection().split(now).length - 1, 1);
});

// The name of the settings file is not typed here: any one name between
// the marks is taken, and it must be the same name the neon-save
// section uses.
test('README (try 3): the note about Clerk test keys names both branches, clerk-sign-in and neon-save, and says "those branches"', () => {
  const note = readme.split('\n').filter((line) => line.includes('Clerk test keys'));
  assert.equal(note.length, 1, 'one line speaks of Clerk test keys');
  const found = note[0].match(/^On the branches `clerk-sign-in` and `neon-save`, the sign-in buttons need two Clerk test keys of your own in `([^`]+)`\. Running those branches without keys has not been checked\.$/);
  assert.ok(found, note[0]);
  const inSection = readmeSection().match(/Neon database address of your own in `([^`]+)`/);
  assert.equal(found[1], inSection[1]);
  const run = readme.indexOf('## How to run it');
  assert.ok(run !== -1 && run < readme.indexOf(note[0]) && readme.indexOf(note[0]) < readme.indexOf('1. Download or clone this repository.'));
});

test('README (try 3): the older words of the keys note are gone', () => {
  assert.equal(readme.includes('On the branch `clerk-sign-in`, the sign-in buttons'), false);
  assert.equal(readme.includes('Running that branch without keys'), false);
  assert.equal(readme.includes('that branch without'), false);
});

test('Task 28, try 3: "are not sent anywhere until you click" and "never go to Clerk" are nowhere in app/, lib/ or README.md', () => {
  const gone = ['are not sent anywhere until you click', 'never go to Clerk', 'Nothing is sent until you click'];
  const names = [...appAndLibFiles(), 'README.md'];
  assert.ok(names.includes('app/page.tsx') && names.includes('README.md') && names.length > 20);
  for (const name of names) {
    const text = asRead(read(name));
    for (const words of gone) {
      assert.equal(text.includes(words), false, `${name} holds "${words}"`);
    }
    // Also with other spacing or other letter sizes.
    const loose = text.toLowerCase();
    assert.equal(loose.includes('not sent anywhere'), false, `${name} holds "not sent anywhere"`);
    assert.equal(loose.includes('never go to clerk'), false, `${name} holds "never go to Clerk"`);
  }
});

// The README's neon-save paragraph against the page's second paragraph,
// one sentence at a time. Both are split the same way.
test('Task 28, try 3: the neon-save paragraph of README.md and the second paragraph on the page are the same eleven sentences, one by one', () => {
  const split = (text) => text.split(/(?<=\.) /);
  const fromPage = split(paragraphs()[1].words);
  const inReadme = readmeSection().split('\n').filter((line) => line.startsWith('If you do not sign in,'));
  assert.equal(inReadme.length, 1);
  const fromReadme = split(inReadme[0]);
  assert.equal(fromPage.length, 11);
  assert.equal(fromReadme.length, 11);
  for (let i = 0; i < 11; i += 1) {
    assert.equal(fromReadme[i], fromPage[i], `sentence ${i + 1}`);
  }
});

test('README change 4: the new section comes after the sign-in section and before "How to run it"', () => {
  const signIn = readme.indexOf('## Optional sign-in (on the branch `clerk-sign-in`)');
  const saving = readme.indexOf('## Saving to an account (on the branch `neon-save`)');
  const run = readme.indexOf('## How to run it');
  assert.ok(signIn !== -1 && signIn < saving && saving < run);
  assert.equal(readme.split('## Saving to an account').length - 1, 1);
});

test('README change 4: one paragraph of the new section is exactly the second approved paragraph, character for character', () => {
  const lines = readmeSection().split('\n');
  assert.equal(lines.filter((line) => line === SECOND).length, 1);
});

test('README change 4: the new section also holds the sentence the owner changed in the first paragraph', () => {
  assert.ok(readmeSection().includes('Everything except the saved copy works without an account.'));
});

test('README change 4: the old sentences are not in the new section', () => {
  const section = readmeSection();
  for (const sentence of OLD_SENTENCES) {
    assert.equal(section.includes(sentence), false, `the section holds "${sentence}"`);
  }
});

// The setup command is read from the script's own note and from Task 26,
// so it is not typed here.
function commandInTheScript() {
  const found = read('scripts/setup-database.mjs').match(/^\/\/ {3}(node --env-file=\S+ scripts\/setup-database\.mjs)$/m);
  assert.ok(found, 'the script names its own command in its first note');
  return found[1];
}

test('README change 4: the setup command in the section is the script\'s own command, and the one in Task 26', () => {
  const blocks = [...readmeSection().matchAll(/```\n([\s\S]*?)\n```/g)].map((m) => m[1]);
  assert.deepEqual(blocks, [commandInTheScript()]);
  assert.ok(read('work/tasks.md').includes(`The owner runs it with \`${commandInTheScript()}\`.`));
});

test('README change 4: the section says a Neon database address of one\'s own is needed as DATABASE_URL, and that a second run deletes nothing', () => {
  const section = readmeSection();
  assert.match(section, /To run this branch you need a Neon database address of your own in `[^`]+`, as `DATABASE_URL`\./);
  assert.ok(section.includes('One command creates the table. Running it a second time deletes nothing:'));
});

// The script is read as text here. It is not loaded and not run.
test('the setup command really deletes nothing on a second run: its one query creates the table only if it is not there', () => {
  const script = read('scripts/setup-database.mjs');
  const queries = script.match(/^\s*"(?:CREATE|DROP|DELETE|TRUNCATE|ALTER|UPDATE|INSERT)\b[^"]*"/gim) ?? [];
  assert.equal(queries.length, 1, 'the script holds one query text');
  assert.ok(queries[0].trim().startsWith('"CREATE TABLE IF NOT EXISTS saved_copies '));
  const code = script.replace(/^\s*\/\/.*$/gm, '');
  assert.doesNotMatch(code, /\b(DROP|TRUNCATE|ALTER)\b|\bDELETE FROM\b/i);
  assert.ok(code.includes('export const READY_LINE = "The table saved_copies is ready. Nothing was deleted.";'));
});

test('README change 4: the section says how the saved copy was checked: stand-ins, and the owner\'s own signed-in run on one computer', () => {
  const section = readmeSection();
  assert.ok(section.includes("How this was checked: the server's rules were checked with stand-ins for Clerk and for the database. A real save, load and delete were checked by the owner, signed in, with test keys on one computer. A live site may behave differently."));
});

test('the owner\'s own signed-in run is written in work/status.md: a save, the three loads and a delete, on one computer', () => {
  const status = read('work/status.md');
  assert.ok(status.includes('the owner did the three loads and reported: the saved copy came back with the checked to-do; a second made-up account saw "You have no saved copy."; after the delete the first account saw the same.'));
  assert.ok(status.includes('Owner checks 3 to 8 for the saved copy are passed, done by the owner, signed in, with test keys and a test address on one computer.'));
  assert.ok(status.includes('one save answered 200'));
  assert.ok(status.includes('one delete answered 200'));
});

test('README change 4: the new section is exactly its heading and the eight lines listed here, with nothing added', () => {
  const lines = readmeSection().split('\n').filter((line) => line !== '');
  assert.deepEqual(lines, [
    '## Saving to an account (on the branch `neon-save`)',
    'This branch starts from `clerk-sign-in`. Everything except the saved copy works without an account.',
    SECOND,
    lines[3],
    '```',
    commandInTheScript(),
    '```',
    "How this was checked: the server's rules were checked with stand-ins for Clerk and for the database. A real save, load and delete were checked by the owner, signed in, with test keys on one computer. A live site may behave differently.",
    'This branch is not part of version 1.0 and is not on the live site.',
  ]);
  assert.match(lines[3], /^To run this branch you need a Neon database address of your own in `[^`]+`, as `DATABASE_URL`\. One command creates the table\. Running it a second time deletes nothing:$/);
});

test('README.md holds no database address, no key, no network address of a computer, no email address and no folder of a person', () => {
  assert.doesNotMatch(readme, /postgres(ql)?:\/\/|neon\.tech|\.neon\.|@ep-|sslmode/i);
  assert.doesNotMatch(readme, /pk_(test|live)_[A-Za-z0-9]{8,}|sk_(test|live)_[A-Za-z0-9]{8,}|sk-ant-[A-Za-z0-9_-]{8,}|whsec_[A-Za-z0-9]{8,}/);
  assert.doesNotMatch(readme, /\.clerk\.accounts\.dev|\.accounts\.dev/);
  assert.doesNotMatch(readme, /\b\d{1,3}\.\d{1,3}\.\d{1,3}\.\d{1,3}\b/);
  assert.doesNotMatch(readme, /[A-Za-z0-9._%+-]+@[A-Za-z0-9-]+\.[A-Za-z]{2,}/);
  assert.doesNotMatch(readme, /\/Users\/|\/home\/|C:\\/);
  assert.doesNotMatch(readme, /user_[A-Za-z0-9]{6,}/);
  // The only web addresses: the live link from before, and this computer.
  const addresses = readme.match(/https?:\/\/[^\s)`]+/g) ?? [];
  assert.deepEqual(addresses.sort(), ['http://localhost:3000', 'https://backpack-brief.vercel.app/']);
});

test('DATABASE_URL is named in README.md as a name only, never with a value', () => {
  const lines = readme.split('\n').filter((line) => line.includes('DATABASE_URL'));
  assert.equal(lines.length, 1);
  assert.doesNotMatch(lines[0], /DATABASE_URL\s*=/);
});
