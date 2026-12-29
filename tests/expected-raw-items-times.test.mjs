// Free tests for Task 2, added at the re-check.
// They work each item's clock times out from its own original sentence,
// so a time that was changed by hand in the samples file is noticed.
// They use no network, call no AI, and never open any .env file.

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const items = JSON.parse(readFileSync(path.join(root, 'samples/expected-raw-items.json'), 'utf8'));

// Turns "6:30" plus "PM" into "18:30".
const to24 = (clock, half) => {
  const [hourText, minutes] = clock.split(':');
  let hour = Number(hourText) % 12;
  if (half === 'PM') hour += 12;
  return `${String(hour).padStart(2, '0')}:${minutes}`;
};

// Reads the times a sentence gives.
// "from 6:00 to 7:30 PM" or "3:15 to 4:45 PM" gives a start and an end.
// "at 6:30 PM" gives a start only.
// "by 5:45 PM" gives nothing: the owner's rule says an "arrive by" or
// "due by" time is not a start time.
const timesIn = (sentence) => {
  const range = sentence.match(/(\d{1,2}:\d{2}) to (\d{1,2}:\d{2}) (AM|PM)/);
  if (range) return { start: to24(range[1], range[3]), end: to24(range[2], range[3]) };
  const single = sentence.match(/\bat (\d{1,2}:\d{2}) (AM|PM)/);
  if (single) return { start: to24(single[1], single[2]), end: null };
  return null;
};

test('the time reader works on made-up sentences', () => {
  assert.deepEqual(timesIn('Chess Club meets Monday at 4:05 PM.'), { start: '16:05', end: null });
  assert.deepEqual(timesIn('The bake sale runs from 9:10 to 11:40 AM.'), { start: '09:10', end: '11:40' });
  assert.deepEqual(timesIn('Dismissal is at 12:15 PM.'), { start: '12:15', end: null });
  assert.equal(timesIn('Singers arrive by 5:45 PM.'), null);
  assert.equal(timesIn('No school on Monday.'), null);
});

test('when a sentence says "at" a clock time, the item start time is that time', () => {
  const wrong = [];
  for (const item of items) {
    const times = timesIn(item.originalSentence);
    if (times === null) continue;
    if (item.startTime !== times.start) {
      wrong.push(`${item.id}: start time is ${item.startTime}, sentence gives ${times.start}`);
    }
  }
  assert.deepEqual(wrong, []);
});

test('when a sentence gives a start and an end time, the item end time is that end time', () => {
  const wrong = [];
  for (const item of items) {
    const times = timesIn(item.originalSentence);
    if (times === null || times.end === null) continue;
    if (item.endTime !== times.end) {
      wrong.push(`${item.id}: end time is ${item.endTime}, sentence gives ${times.end}`);
    }
  }
  assert.deepEqual(wrong, []);
});

test('an "arrive by" or "due by" time is not stored as a start time', () => {
  const wrong = items
    .filter((item) => /\bby \d{1,2}:\d{2} (AM|PM)/.test(item.originalSentence) && item.startTime !== null)
    .map((item) => item.id);
  assert.deepEqual(wrong, []);
});

test('an item with no clock time in its sentence has no start time and no end time', () => {
  const wrong = items
    .filter((item) => !/\d{1,2}:\d{2}/.test(item.originalSentence))
    .filter((item) => item.startTime !== null || item.endTime !== null)
    .map((item) => item.id);
  assert.deepEqual(wrong, []);
});
