// Free tests for the sign-in branch check (December 29, 2026).
// Not a task and not a try: the owner ordered this check of the branch
// clerk-sign-in, where optional sign-in with Clerk was added.
//
// The owner's three rulings these tests look at, as far as plain code
// can:
// - Signing in is optional. Every part of the app works without an
//   account. Signing in changes nothing else yet.
// - The page may contact Clerk and nothing else. No child, item,
//   checkmark or newsletter text ever goes to Clerk.
// - SPEC.md does not change.
//
// These tests read the code as text. They cannot see what a browser
// really sends: that is the job of tests/browser_check.py.
//
// The key shapes below are patterns, not keys. No key is written here.
//
// These tests call no AI, use no network, and open no settings file.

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

const read = (name) => readFileSync(path.join(root, name), 'utf8');

// Every code file in app/ and lib/, plus proxy.ts and next.config.ts.
function codeFiles() {
  const found = [];
  for (const folder of ['app', 'lib']) {
    for (const name of readdirSync(path.join(root, folder), { recursive: true })) {
      if (/\.(ts|tsx|mjs|js|css)$/.test(name)) found.push(path.join(folder, name));
    }
  }
  found.push('proxy.ts', 'next.config.ts');
  return found.sort();
}

// A line break inside a sentence in the code is read as one space.
const oneLine = (text) => text.replace(/\s+/g, ' ');

// The code without its notes, so a note that names Clerk does not count.
const withoutNotes = (text) =>
  text
    .replace(/\{\/\*[\s\S]*?\*\/\}/g, '')
    .replace(/\/\*[\s\S]*?\*\//g, '')
    .replace(/^\s*\/\/.*$/gm, '');

// Added in Task 28, try 2. The two paragraphs the owner approved for
// Task 28, read from work/tasks.md, not typed again. Each is one line
// of the task; the words hold quotation marks of their own, so a line
// is read from its first quotation mark to its last.
function approvedWords28() {
  const tasks = read('work/tasks.md');
  const start = tasks.indexOf('### Task 28:');
  const task = tasks.slice(start, tasks.indexOf('\n### ', start + 1));
  return ['First', 'Second'].map((which) => {
    const found = task.match(new RegExp(`^ {2}- ${which} paragraph: "(.*)"$`, 'm'));
    assert.ok(found, `Task 28 holds the ${which.toLowerCase()} paragraph between quotation marks`);
    return found[1];
  });
}

// Added in Task 28, try 2. Words in the page's code as a visitor reads
// them: one space for a line break, &apos; as an apostrophe and &quot;
// as a quotation mark.
const asVisitorReads = (text) =>
  oneLine(text).trim().replaceAll('&apos;', "'").replaceAll('&quot;', '"');

const buttons = read('app/AccountButtons.tsx');
const page = read('app/page.tsx');
const layout = read('app/layout.tsx');
const proxy = read('proxy.ts');

// ---------- The two buttons ----------

test('the account buttons hold a button that says "Sign in", inside Clerk\'s sign-in opener', () => {
  assert.match(
    oneLine(buttons),
    /<SignInButton mode="modal"> <button type="button" className=\{outlineLook\}> Sign in <\/button> <\/SignInButton>/,
  );
});

test('the account buttons hold a button that says "Sign up", inside Clerk\'s sign-up opener', () => {
  assert.match(
    oneLine(buttons),
    /<SignUpButton mode="modal"> <button type="button" className=\{solidLook\}> Sign up <\/button> <\/SignUpButton>/,
  );
});

test('both buttons open Clerk\'s window on the page itself (mode "modal"), not another page', () => {
  const modes = [...buttons.matchAll(/<Sign(?:In|Up)Button([^>]*)>/g)].map((m) => m[1].trim());
  assert.deepEqual(modes, ['mode="modal"', 'mode="modal"']);
});

test('the two buttons are shown to a visitor who is signed out, and the profile button only to one who is signed in', () => {
  const text = oneLine(buttons);
  const signedOut = text.match(/<Show when="signed-out">(.*?)<\/Show>/);
  const signedIn = text.match(/<Show when="signed-in">(.*?)<\/Show>/);
  assert.ok(signedOut, 'a signed-out part exists');
  assert.ok(signedIn, 'a signed-in part exists');
  assert.match(signedOut[1], /Sign in/);
  assert.match(signedOut[1], /Sign up/);
  assert.doesNotMatch(signedOut[1], /UserButton/);
  assert.equal(signedIn[1].trim(), '<UserButton />');
});

test('both buttons are at least 44 pixels tall, so they can be tapped on a phone', () => {
  for (const look of ['outlineLook', 'solidLook']) {
    const found = oneLine(buttons).match(new RegExp(`const ${look} = "([^"]*)"`));
    assert.ok(found, `${look} exists`);
    assert.match(found[1], /\bmin-h-11\b/, `${look} has min-h-11 (44 pixels)`);
  }
});

test('the buttons sit in a row that wraps, so two buttons fit a narrow screen', () => {
  assert.match(buttons, /className="[^"]*\bflex\b[^"]*\bflex-wrap\b[^"]*"/);
});

test('the page puts the account buttons in the header, once', () => {
  const header = oneLine(page).match(/<header[\s\S]*?<\/header>/);
  assert.ok(header, 'the page has a header');
  assert.match(header[0], /<AccountButtons \/>/);
  assert.equal(page.split('<AccountButtons').length - 1, 1);
});

// ---------- Signing in is optional; it changes nothing else ----------

test('the app itself (BackpackApp) is on the page for everyone: it is not inside a signed-in or signed-out gate', () => {
  const code = oneLine(withoutNotes(page));
  assert.match(code, /<\/header> <BackpackApp \/>/);
  assert.doesNotMatch(code, /<Show|<Protect|<SignedIn|<SignedOut|RedirectToSignIn/);
});

// Changed in Task 26, try 1. Before: the name said "only three files use
// Clerk: app/layout.tsx, app/AccountButtons.tsx and proxy.ts", and the
// list held those three. Task 26 adds one route whose three methods call
// Clerk's auth(). Exactly that one file is added; any other file fails.
test('only four files use Clerk: app/layout.tsx, app/AccountButtons.tsx, proxy.ts and the saved-copy route', () => {
  const users = codeFiles().filter((name) => /@clerk\//.test(read(name)));
  assert.deepEqual(users, [
    'app/AccountButtons.tsx',
    'app/api/saved-copy/route.ts',
    'app/layout.tsx',
    'proxy.ts',
  ]);
});

// Changed in Task 26, try 1. Before: the allowed list did not hold
// app/api/saved-copy/route.ts, and the name said "no other code in app/".
// Exactly that one file is added to the list. So that "nothing is handed
// to Clerk" stays checked for it, the three lines after the list are new:
// the route names Clerk once, in the import of auth, and calls auth()
// with empty brackets and in no other way.
test('no code in lib/ and no other code in app/ but the saved-copy route names Clerk, so no child, item, checkmark or newsletter text is handed to it by the code', () => {
  const allowed = new Set([
    'app/AccountButtons.tsx',
    'app/layout.tsx',
    'proxy.ts',
    'app/page.tsx',
    'app/api/saved-copy/route.ts',
  ]);
  const named = codeFiles().filter(
    (name) => !allowed.has(name) && /clerk/i.test(withoutNotes(read(name))),
  );
  assert.deepEqual(named, []);
  const routeCode = withoutNotes(read('app/api/saved-copy/route.ts'));
  assert.deepEqual(routeCode.match(/.*clerk.*/gi), ['import { auth } from "@clerk/nextjs/server";']);
  assert.deepEqual(routeCode.match(/\bauth\b\s*\([^)]*\)/g), ['auth()', 'auth()', 'auth()']);
  assert.equal(routeCode.split(/\bauth\b/).length - 1, 4, 'auth: one import and three calls');
  // app/page.tsx names Clerk only in the privacy text, never in code.
  // Changed in Task 28, try 2. Before, these two lines were:
  //   const pageCode = withoutNotes(page).replace(/<p className="mt-2 text-sm">[\s\S]*?<\/p>/, '');
  //   assert.doesNotMatch(pageCode, /clerk/i);
  // They took the first paragraph out, whatever it said. The owner
  // approved two paragraphs, and the second one names Clerk in its
  // words. Now the two paragraphs are taken out only when each one is
  // exactly the approved words of Task 28, in order. A paragraph with
  // any other words stays in and is searched, and so is everything else.
  let taken = 0;
  const pageCode = withoutNotes(page).replace(/<p className="mt-2 text-sm">([\s\S]*?)<\/p>/g, (whole, words) => {
    if (taken < 2 && asVisitorReads(words) === approvedWords28()[taken]) {
      taken += 1;
      return '';
    }
    return whole;
  });
  assert.equal(taken, 2, 'both approved paragraphs of Task 28 are on the page, in order');
  assert.doesNotMatch(pageCode, /clerk/i);
});

// Changed in Task 26, try 1. Before: the name said "nothing in app/ or
// lib/ asks who is signed in, so signing in changes nothing else yet",
// and the list was empty. Task 26 builds the one route that asks.
// Exactly that one file is expected; any other file fails.
test('nothing in app/ or lib/ but the saved-copy route asks who is signed in, so signing in changes nothing on the page yet', () => {
  const asks = /\b(useUser|useAuth|useSession|useClerk|useSignIn|useSignUp|currentUser|getAuth)\b|\bauth\(\)/;
  const found = codeFiles().filter((name) => asks.test(withoutNotes(read(name))));
  assert.deepEqual(found, ['app/api/saved-copy/route.ts']);
});

test('nothing in app/ or lib/ writes to a Clerk account (no metadata, no update of the user)', () => {
  const writes = /unsafeMetadata|publicMetadata|privateMetadata|\.user\.update|updateUser|setActive/;
  const found = codeFiles().filter((name) => writes.test(withoutNotes(read(name))));
  assert.deepEqual(found, []);
});

test('the Clerk wrapper gets only two settings: telemetry off, and the look', () => {
  const opening = oneLine(withoutNotes(layout)).match(/<ClerkProvider([\s\S]*?)> \{children\}/);
  assert.ok(opening, 'the wrapper is around the page');
  const names = [...opening[1].matchAll(/(?:^|\s)([a-zA-Z]+)=\{/g)].map((m) => m[1]);
  assert.deepEqual(names, ['telemetry', 'appearance']);
  assert.match(opening[1], /telemetry=\{false\}/);
});

test('the look handed to Clerk holds a color and a font only', () => {
  const look = oneLine(layout).match(/appearance=\{\{(.*?)\}\}\s*>/);
  assert.ok(look, 'the look exists');
  assert.equal(
    look[1].trim(),
    'variables: { colorPrimary: "#0f766e", fontFamily: "inherit" }',
  );
});

test('proxy.ts protects no page: Clerk\'s middleware is used with nothing in its brackets', () => {
  const code = withoutNotes(proxy);
  assert.match(code, /export default clerkMiddleware\(\);/);
  assert.doesNotMatch(code, /protect\(|createRouteMatcher|redirectToSignIn|auth\(/);
});

// ---------- The privacy text is on the page ----------

test('the page has a section headed "Signing in and your privacy"', () => {
  assert.match(
    oneLine(page),
    /<section aria-labelledby="privacy-heading"[^>]*> <h2 id="privacy-heading"[^>]*> Signing in and your privacy <\/h2>/,
  );
});

// Changed in Task 28, try 2. Before, the name was "the privacy text
// names Clerk and says the children, items and checkmarks never go to
// it", and the last line was:
//   assert.match(words, /Your children, your items and your checkmarks stay on this device\. They never go to Clerk\./);
// The owner replaced those two sentences. The last two lines now want
// the owner's two new sentences, whole, in the second paragraph. The
// first three checks are as they were.
test('the privacy text names Clerk and says the app never hands the children, items or checkmarks to it', () => {
  const text = oneLine(page).match(/<p className="mt-2 text-sm">(.*?)<\/p>/);
  assert.ok(text, 'the privacy text exists');
  const words = text[1].trim();
  assert.match(words, /Signing in is optional/);
  // Changed in Task 24, try 1. Before: /Clerk, the service that runs the sign-in/,
  // the old words. The owner's approved words say it this way.
  assert.match(words, /A service called Clerk runs the sign-in\./);
  const both = [...oneLine(page).matchAll(/<p className="mt-2 text-sm">(.*?)<\/p>/g)];
  assert.equal(both.length, 2, 'the privacy text is two paragraphs');
  const second = both[1][1].trim();
  assert.match(second, /^If you do not sign in, your children, your items and your checkmarks stay on this device\. /);
  assert.match(second, /\. This app never hands your children, your items or your checkmarks to Clerk\. /);
});

// ---------- Task 24: the new words of the privacy text ----------

// The approved words, read from Task 24 in work/tasks.md, not typed again.
function approvedWords() {
  const tasks = read('work/tasks.md');
  const task = tasks.slice(tasks.indexOf('### Task 24:'));
  const found = task.match(/- \*\*The new words\*\* \([^)]*\): "([^"]+)"\n/);
  assert.ok(found, 'Task 24 holds the new words between quotation marks');
  return found[1];
}

// The paragraph as a visitor reads it: one space for a line break, and
// &apos; shown as an apostrophe.
function paragraphOnThePage() {
  const text = oneLine(page).match(/<p className="mt-2 text-sm">(.*?)<\/p>/);
  assert.ok(text, 'the privacy text exists');
  return text[1].trim().replaceAll('&apos;', "'");
}

test('Task 24: the approved words in work/tasks.md are eleven sentences that start and end as the owner wrote them', () => {
  const words = approvedWords();
  assert.ok(words.startsWith('Signing in is optional, and for now it changes nothing in the app. A service called Clerk runs the sign-in.'));
  assert.ok(words.endsWith('Your children, your items and your checkmarks stay on this device. They never go to Clerk.'));
  assert.equal(words.split(/(?<=\.) /).length, 11);
});

// Changed in Task 28, try 2. Before, the name was "Task 24: the
// paragraph under "Signing in and your privacy" is exactly the approved
// words", and the one line was:
//   assert.equal(paragraphOnThePage(), approvedWords());
// The owner replaced the Task 24 words with the two paragraphs of Task
// 28. The check is as strict as before: the text under the heading
// must be exactly the approved words, now the two of Task 28, and
// nothing more. The same is checked in tests/privacy-words.test.mjs.
test('Task 28 replaced the Task 24 words: the two paragraphs under "Signing in and your privacy" are exactly the approved words of Task 28', () => {
  const both = [...oneLine(page).matchAll(/<p className="mt-2 text-sm">(.*?)<\/p>/g)].map((m) => asVisitorReads(m[1]));
  assert.deepEqual(both, approvedWords28());
  assert.equal(paragraphOnThePage(), approvedWords28()[0]);
});

test('Task 24: the paragraph holds the owner\'s own first-visit sentence, and not the earlier wording of it', () => {
  const words = paragraphOnThePage();
  assert.ok(words.includes("On a first visit, your browser is sent to Clerk's address for a moment and then back to this page."));
  assert.equal(words.includes('the page goes to Clerk and straight back'), false);
});

test('Task 24: the paragraph does not say that the server contacts Clerk on each request, which is not proved', () => {
  const words = paragraphOnThePage();
  assert.ok(words.includes("Clerk's code also runs on this app's server each time a page is opened."));
  assert.doesNotMatch(words, /server contacts Clerk/i);
});

test('Task 24, try 2: the paragraph holds the owner\'s changed sentence about cookies and storage entries', () => {
  const words = paragraphOnThePage();
  // Changed in Task 24, try 3. Before, the second sentence here began
  // "One of them marks this browser"; the owner changed it to name the cookies.
  assert.ok(words.includes("Clerk sets cookies and saves a few small entries in your browser's storage. One of the cookies marks this browser and can stay for about a year."));
});

// Changed in Task 24, try 2: the name said "the two old sentences", and
// the list held two. The sentence the owner replaced after try 1 is added.
test('Task 24: the old sentences are nowhere in app/ or lib/', () => {
  const old = [
    'Clerk sets cookies in your browser.',
    // Added in Task 24, try 3: the words the owner replaced after try 2.
    'One of them marks this browser',
    'If you sign up, your email address goes to Clerk, the service that runs the sign-in.',
    'Clerk also gets some details about your browser and device, even if you never sign in.',
  ];
  for (const name of codeFiles()) {
    const text = oneLine(read(name)).replaceAll('&apos;', "'");
    for (const sentence of old) {
      assert.equal(text.includes(sentence), false, `${name} holds "${sentence}"`);
    }
    assert.equal(text.includes('the service that runs the sign-in'), false, `${name} holds old words`);
    assert.equal(text.includes('Clerk also gets some details'), false, `${name} holds old words`);
  }
});

test('Task 24: the heading and the look of the privacy section are as they were', () => {
  assert.match(
    oneLine(page),
    /<section aria-labelledby="privacy-heading" className="mt-6 w-full max-w-2xl"> <h2 id="privacy-heading" className="border-l-4 border-accent pl-3 text-xl font-semibold tracking-tight" > Signing in and your privacy <\/h2> <p className="mt-2 text-sm">/,
  );
});

// ---------- No key in the code ----------

test('no file in app/ or lib/, nor proxy.ts, next.config.ts or package.json, holds the shape of a Clerk key or of the AI key', () => {
  const shapes = /pk_(test|live)_[A-Za-z0-9]{8,}|sk_(test|live)_[A-Za-z0-9]{8,}|sk-ant-[A-Za-z0-9_-]{8,}|whsec_[A-Za-z0-9]{8,}/;
  const found = [...codeFiles(), 'package.json'].filter((name) => shapes.test(read(name)));
  assert.deepEqual(found, []);
});

test('no file in app/ or lib/, nor proxy.ts or next.config.ts, holds the address of a Clerk account', () => {
  const found = codeFiles().filter((name) => /\.clerk\.accounts\.dev|\.accounts\.dev/.test(read(name)));
  assert.deepEqual(found, []);
});

// Changed in Task 26, try 1. Before: the name said "the Clerk package is
// listed once in package.json, and it is the only new package there", and
// the list held four names. The owner approved one install on December
// 30, 2026: @neondatabase/serverless at 1.2.2 exactly. That one name is
// added, and its version must be exactly "1.2.2"; any other package fails.
test('the Clerk package is listed once in package.json; the only other new package there is @neondatabase/serverless at exactly 1.2.2', () => {
  const pack = JSON.parse(read('package.json'));
  assert.deepEqual(Object.keys(pack.dependencies).sort(), [
    '@clerk/nextjs',
    '@neondatabase/serverless',
    'next',
    'react',
    'react-dom',
  ]);
  assert.equal(pack.dependencies['@neondatabase/serverless'], '1.2.2');
});

// ---------- SPEC.md does not change ----------

test('SPEC.md still lists "Accounts with login" under "Left out completely" (the owner knows the difference)', () => {
  const spec = read('SPEC.md');
  const leftOut = spec.slice(spec.indexOf('Left out completely:'), spec.indexOf('## Tech choices'));
  assert.match(leftOut, /- Accounts with login/);
});
