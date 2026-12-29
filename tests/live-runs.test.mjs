// Free tests for Task 4 (first live extraction run on the three samples).
//
// These tests only READ the files the paid runs saved in samples/live-runs/.
// They make no paid call and no network call: the real network is blocked
// for the whole file. They never open any .env file.
//
// The paid runs were started by the owner, in the owner's own terminal.
// The three runs that count are the Tester's runs, named below. The fourth
// file is the Builder's run. It is checked in its own group at the end.

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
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

const { readReply } = await import('../lib/extract.ts');

const RUN_DIR = 'samples/live-runs';
const COUNTED_RUNS = [
  { label: 'Tester run 1', file: 'run-2026-12-29T01-52-33-464Z.json' },
  { label: 'Tester run 2', file: 'run-2026-12-29T01-53-14-297Z.json' },
  { label: 'Tester run 3', file: 'run-2026-12-29T01-53-49-781Z.json' },
];
const BUILDER_RUN = { label: "Builder's run (does not count)", file: 'run-2026-12-29T01-46-07-194Z.json' };

const MAPLE = 'Maple Grove Elementary';
const RIDGEVIEW = 'Ridgeview Middle School';
const DISTRICT = 'Cedar Valley School District';
const NEWSLETTER_FILE = {
  [MAPLE]: 'data/maple-grove-elementary.txt',
  [RIDGEVIEW]: 'data/ridgeview-middle-school.txt',
  [DISTRICT]: 'data/cedar-valley-district.txt',
};

const FIELDS = [
  'id', 'title', 'date', 'endDate', 'startTime', 'endTime', 'kind',
  'actionNeeded', 'source', 'forWhom', 'onlyIf', 'onlyIfCondition', 'originalSentence',
];

function loadRun(file) {
  return JSON.parse(read(path.join(RUN_DIR, file)));
}

// The items one newsletter gave in one run.
function itemsFrom(run, source) {
  const part = run.newsletters.find((n) => n.source === source);
  assert.ok(part, `the run has a part for ${source}`);
  assert.ok(Array.isArray(part.items), `${source} has a list of items`);
  return part.items;
}

function allItems(run) {
  return run.newsletters.flatMap((n) => n.items ?? []);
}

// Finds items by words in the title or the original sentence.
function find(items, pattern) {
  return items.filter((i) => pattern.test(i.title) || pattern.test(i.originalSentence));
}

function show(items) {
  return JSON.stringify(items.map((i) => [i.id, i.date, i.startTime, i.kind, i.title]));
}

// Exactly one item must match. Says what was found when it does not.
function one(items, pattern, what) {
  const found = find(items, pattern);
  assert.equal(found.length, 1, `${what}: expected one item, found ${found.length}: ${show(found)}`);
  return found[0];
}

function checkRun({ label, file }) {
  const name = (text) => `${label} (${file}): ${text}`;

  // ---- Done means 1: each run's raw result is saved as its own file ----

  test(name('the file exists in samples/live-runs/ and is readable JSON'), () => {
    assert.ok(existsSync(path.join(root, RUN_DIR, file)));
    assert.doesNotThrow(() => loadRun(file));
  });

  test(name('the file name is made from the moment the run started'), () => {
    const run = loadRun(file);
    assert.equal(file, `run-${run.startedAt.replace(/[:.]/g, '-')}.json`);
  });

  test(name('the run made 3 calls, finished, and did not stop early'), () => {
    const run = loadRun(file);
    assert.equal(run.callsMade, 3);
    assert.equal(run.finished, true);
    assert.equal(run.stoppedBecause, null);
  });

  test(name('the run asked for the model the owner approved, and each reply names the same model'), () => {
    const run = loadRun(file);
    assert.equal(run.modelAsked, 'claude-opus-5-6');
    for (const part of run.newsletters) {
      assert.equal(part.rawReply.model, run.modelAsked, part.source);
    }
  });

  test(name('it holds the three newsletters, in order, each with status 200 and no error'), () => {
    const run = loadRun(file);
    assert.deepEqual(run.newsletters.map((n) => n.source), [MAPLE, RIDGEVIEW, DISTRICT]);
    assert.deepEqual(run.newsletters.map((n) => n.file), [
      NEWSLETTER_FILE[MAPLE], NEWSLETTER_FILE[RIDGEVIEW], NEWSLETTER_FILE[DISTRICT],
    ]);
    for (const part of run.newsletters) {
      assert.equal(part.called, true, part.source);
      assert.equal(part.status, 200, part.source);
      assert.equal(part.ok, true, part.source);
      assert.equal(part.error, null, part.source);
      assert.equal(part.failure, null, part.source);
    }
  });

  test(name('the raw reply of each call is kept, as the AI service sent it'), () => {
    const run = loadRun(file);
    for (const part of run.newsletters) {
      assert.equal(typeof part.rawReply, 'object', part.source);
      assert.ok(Array.isArray(part.rawReply.content), part.source);
      assert.equal(part.rawReply.stop_reason, 'end_turn', part.source);
      assert.ok(part.rawReply.content.some((c) => c.type === 'text' && c.text.trim() !== ''), part.source);
    }
  });

  test(name('the saved items are exactly what the app code makes from each saved raw reply'), () => {
    const run = loadRun(file);
    for (const part of run.newsletters) {
      const again = readReply(part.rawReply, part.source);
      assert.equal(again.ok, true, part.source);
      assert.deepEqual(again.items, part.items, part.source);
    }
  });

  test(name('every item has the thirteen fields of the item shape and its own id'), () => {
    const run = loadRun(file);
    const items = allItems(run);
    assert.ok(items.length > 0);
    for (const item of items) {
      assert.deepEqual(Object.keys(item).sort(), [...FIELDS].sort(), item.id);
    }
    assert.equal(new Set(items.map((i) => i.id)).size, items.length);
  });

  // ---- Done means 2: trap 4, relative dates ----

  test(name('trap 4: Spirit Day ("this Friday") is dated 2027-01-08'), () => {
    const item = one(itemsFrom(loadRun(file), MAPLE), /spirit day/i, 'Spirit Day');
    assert.equal(item.date, '2027-01-08');
  });

  test(name('trap 4: report cards ("the following Friday") are dated 2027-01-22'), () => {
    const item = one(itemsFrom(loadRun(file), RIDGEVIEW), /report cards?/i, 'report cards');
    assert.equal(item.date, '2027-01-22');
  });

  // ---- Done means 3: trap 5, correction ----

  test(name('trap 5: the Science Fair event is dated 2027-01-21'), () => {
    const fair = find(itemsFrom(loadRun(file), RIDGEVIEW), /science fair/i).filter((i) => i.kind === 'event');
    assert.equal(fair.length, 1, show(fair));
    assert.equal(fair[0].date, '2027-01-21');
  });

  test(name('trap 5: no item in the run is dated 2027-01-20, as a date or as a last day'), () => {
    const bad = allItems(loadRun(file)).filter((i) => i.date === '2027-01-20' || i.endDate === '2027-01-20');
    assert.deepEqual(bad.map((i) => i.id), []);
  });

  test(name('trap 5: no item that runs over several days covers 2027-01-20'), () => {
    const bad = allItems(loadRun(file)).filter(
      (i) => i.date !== null && i.endDate !== null && i.date <= '2027-01-20' && i.endDate >= '2027-01-20',
    );
    assert.deepEqual(bad.map((i) => i.id), []);
  });

  // ---- Done means 4: trap 7, conditional ----

  test(name('trap 7: the February 12 snow make-up day has only-if set to yes'), () => {
    const item = one(itemsFrom(loadRun(file), DISTRICT), /snow make-up/i, 'snow make-up day');
    assert.equal(item.date, '2027-02-12');
    assert.equal(item.onlyIf, true);
  });

  test(name('trap 7: the snow make-up day carries its condition, and the condition is about a snow day'), () => {
    const item = one(itemsFrom(loadRun(file), DISTRICT), /snow make-up/i, 'snow make-up day');
    assert.equal(typeof item.onlyIfCondition, 'string');
    assert.match(item.onlyIfCondition, /snow day/i);
  });

  test(name('trap 7: no other item in the run is marked only-if'), () => {
    const onlyIf = allItems(loadRun(file)).filter((i) => i.onlyIf);
    assert.deepEqual(onlyIf.map((i) => i.date), ['2027-02-12']);
  });

  // ---- Done means 5: trap 8, no date ----

  test(name('trap 8: "sneakers on PE days" has no date and kind "reminder"'), () => {
    const item = one(itemsFrom(loadRun(file), MAPLE), /sneakers/i, 'sneakers');
    assert.equal(item.date, null);
    assert.equal(item.endDate, null);
    assert.equal(item.kind, 'reminder');
  });

  // ---- Done means 6: trap 9, deadline apart from event ----

  test(name('trap 9: the field trip is dated 2027-01-22'), () => {
    const trip = one(itemsFrom(loadRun(file), MAPLE), /science discovery museum/i, 'field trip');
    assert.equal(trip.date, '2027-01-22');
  });

  test(name('trap 9: the permission slip and $8 is a separate item dated 2027-01-15'), () => {
    const items = itemsFrom(loadRun(file), MAPLE);
    const trip = one(items, /science discovery museum/i, 'field trip');
    const slip = one(items, /permission slips?/i, 'permission slip');
    assert.notEqual(slip.id, trip.id);
    assert.equal(slip.date, '2027-01-15');
    assert.match(`${slip.title} ${slip.originalSentence}`, /\$8/);
  });

  // ---- Done means 7: what trap 1 needs ----

  test(name('for trap 1: Family Math Night is 2027-01-14 starting 18:00'), () => {
    const item = one(itemsFrom(loadRun(file), MAPLE), /family math night/i, 'Family Math Night');
    assert.equal(item.date, '2027-01-14');
    assert.equal(item.startTime, '18:00');
  });

  test(name('for trap 1: the Winter Band Concert is 2027-01-14 starting 18:30'), () => {
    const item = one(itemsFrom(loadRun(file), RIDGEVIEW), /winter band concert/i, 'Winter Band Concert');
    assert.equal(item.date, '2027-01-14');
    assert.equal(item.startTime, '18:30');
  });

  // ---- Done means 8: what trap 2 needs ----

  test(name('for trap 2: the January 13 early release comes back from the Maple Grove newsletter'), () => {
    const item = one(itemsFrom(loadRun(file), MAPLE), /early release/i, 'Maple Grove early release');
    assert.equal(item.date, '2027-01-13');
  });

  test(name('for trap 2: the January 13 early release comes back from the district newsletter'), () => {
    const item = one(itemsFrom(loadRun(file), DISTRICT), /early release|release early/i, 'district early release');
    assert.equal(item.date, '2027-01-13');
  });

  // ---- Done means 9: what trap 3 needs ----

  test(name('for trap 3: the Maple Grove early release has the time 12:15'), () => {
    const item = one(itemsFrom(loadRun(file), MAPLE), /early release/i, 'Maple Grove early release');
    assert.equal(item.startTime, '12:15');
  });

  test(name('for trap 3: the Ridgeview result has a January 13 item saying it is a regular full day'), () => {
    const item = one(itemsFrom(loadRun(file), RIDGEVIEW), /regular full day/i, 'regular full day');
    assert.equal(item.date, '2027-01-13');
    assert.equal(item.endDate, null);
  });

  // ---- Done means 10: what trap 6 needs ----

  test(name('for trap 6: High School Information Night is for grade 8'), () => {
    const item = one(itemsFrom(loadRun(file), RIDGEVIEW), /high school information night/i, 'High School Information Night');
    assert.deepEqual(item.forWhom, ['8']);
  });

  test(name('for trap 6: kindergarten registration is for kindergarten'), () => {
    const item = one(itemsFrom(loadRun(file), DISTRICT), /kindergarten registration/i, 'kindergarten registration');
    assert.deepEqual(item.forWhom, ['K']);
  });

  // ---- Done means 11: original sentences, word for word ----

  test(name('every original sentence is found word for word in the newsletter it came from'), () => {
    const run = loadRun(file);
    const notFound = [];
    for (const part of run.newsletters) {
      const newsletter = read(NEWSLETTER_FILE[part.source]);
      for (const item of part.items) {
        if (!newsletter.includes(item.originalSentence)) notFound.push([item.id, item.originalSentence]);
      }
    }
    assert.deepEqual(notFound, []);
  });

  test(name("every item's source is the newsletter it is saved under"), () => {
    const run = loadRun(file);
    for (const part of run.newsletters) {
      for (const item of part.items) assert.equal(item.source, part.source, item.id);
    }
  });

  // ---- Done means 12: no API key in the saved file ----

  test(name('the saved file holds nothing that looks like an API key'), () => {
    const text = read(path.join(RUN_DIR, file));
    assert.doesNotMatch(text, /sk-ant/i);
    assert.doesNotMatch(text, /sk-[A-Za-z0-9_-]{20,}/);
    assert.doesNotMatch(text, /x-api-key/i);
    assert.doesNotMatch(text, /api[_ -]?key/i);
    assert.doesNotMatch(text, /authorization/i);
    assert.doesNotMatch(text, /bearer/i);
  });

  test(name('the saved file holds no saved request (no headers, no instructions, no messages)'), () => {
    const names = new Set();
    (function walk(value) {
      if (Array.isArray(value)) value.forEach(walk);
      else if (value && typeof value === 'object') {
        for (const key of Object.keys(value)) {
          names.add(key);
          walk(value[key]);
        }
      }
    })(loadRun(file));
    for (const bad of ['headers', 'system', 'messages', 'request', 'env', 'key', 'max_tokens']) {
      assert.equal(names.has(bad), false, `field named "${bad}"`);
    }
  });

  test(name('long unbroken strings sit only in the "signature" the AI service sends with a thinking part'), () => {
    const places = new Set();
    (function walk(value, where) {
      if (typeof value === 'string') {
        if (/[A-Za-z0-9_+/=-]{40,}/.test(value)) places.add(where);
      } else if (Array.isArray(value)) {
        value.forEach((v) => walk(v, `${where}[]`));
      } else if (value && typeof value === 'object') {
        for (const key of Object.keys(value)) walk(value[key], `${where}.${key}`);
      }
    })(loadRun(file), 'run');
    const allowed = 'run.newsletters[].rawReply.content[].signature';
    assert.deepEqual([...places].filter((p) => p !== allowed), []);
  });

  // ---- The owner's written rules that the instructions to the AI carry ----

  test(name('owner rule: the "arrive by 5:45 PM" item has no start time and keeps the time in its title'), () => {
    const item = one(itemsFrom(loadRun(file), RIDGEVIEW), /arrive by/i, 'arrive by');
    assert.equal(item.startTime, null);
    assert.equal(item.endTime, null);
    assert.match(item.title, /5:45/);
  });

  test(name('owner rule: no item in the run starts at 17:45'), () => {
    const bad = allItems(loadRun(file)).filter((i) => i.startTime === '17:45' || i.endTime === '17:45');
    assert.deepEqual(bad.map((i) => i.id), []);
  });

  test(name('owner rule: the district early release is for kindergarten to 5th grade (elementary)'), () => {
    const item = one(itemsFrom(loadRun(file), DISTRICT), /early release|release early/i, 'district early release');
    assert.deepEqual(item.forWhom, ['K', '1', '2', '3', '4', '5']);
  });

  test(name('owner rule: the sports physical is a reminder with no date'), () => {
    const item = one(itemsFrom(loadRun(file), RIDGEVIEW), /sports physical/i, 'sports physical');
    assert.equal(item.date, null);
    assert.equal(item.kind, 'reminder');
  });
}

// The three runs that count.
for (const run of COUNTED_RUNS) checkRun(run);

// The Builder's run. It proves the command works. It is not one of the
// runs that count, and it is reported apart from them.
checkRun(BUILDER_RUN);

// ---- Across the saved files ----

test('samples/live-runs/ holds the four named run files and nothing else', () => {
  const found = readdirSync(path.join(root, RUN_DIR)).sort();
  const expected = [BUILDER_RUN.file, ...COUNTED_RUNS.map((r) => r.file)].sort();
  assert.deepEqual(found, expected);
});

test('the four saved runs hold twelve different replies from the AI service (twelve calls, none saved twice)', () => {
  const ids = [BUILDER_RUN, ...COUNTED_RUNS].flatMap(({ file }) =>
    loadRun(file).newsletters.map((n) => n.rawReply.id),
  );
  assert.equal(ids.length, 12);
  assert.equal(new Set(ids).size, 12);
});

test('the three runs that count were started after the Builder\'s run, in the order named', () => {
  const times = [BUILDER_RUN, ...COUNTED_RUNS].map(({ file }) => loadRun(file).startedAt);
  assert.deepEqual([...times].sort(), times);
});

// ---- Done means 12: no API key in the build notes ----

test('work/build-notes.md holds nothing that looks like an API key', () => {
  const notes = read('work/build-notes.md');
  assert.doesNotMatch(notes, /sk-ant-[A-Za-z0-9_-]{6,}/);
  assert.doesNotMatch(notes, /sk-[A-Za-z0-9_-]{20,}/);
  // Long unbroken strings of letters, numbers, "_" and "-" (the letters a
  // key is made of): only the 40-character file checksums of Task 1.
  // A file path has "/" or "." in it and is not counted.
  const long = notes.match(/[A-Za-z0-9_-]{40,}/g) ?? [];
  assert.deepEqual(long.filter((s) => !/^[0-9a-f]{40}$/.test(s)), []);
});

test('the real network was never used in this file', () => {
  assert.equal(realFetchCalls, 0);
});
