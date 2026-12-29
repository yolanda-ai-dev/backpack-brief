// Free tests for Task 13: the child tag in the child's color and the
// original sentence on every item.
//
// The task's Done means these tests help with (after loading the samples):
// 1. Family Math Night shows a tag "Lily" in Lily's color. The Winter
//    Band Concert shows a tag "Ava" in Ava's color.
// 2. Lily's color and Ava's color are different.
// 3. The early release on January 13 shows Lily's tag and the time
//    12:15 PM. An item on January 13 with Ava's tag says it is a regular
//    full day.
// 4. Every item in the week of January 11 has at least one child tag.
// 5. The field trip shows this sentence: "Our 3rd graders visit the
//    Science Discovery Museum on Friday, January 22."
// 6. Every item on screen shows its original sentence, or shows it after
//    one click or tap on the item.
// 7. If I change Lily's color in the family list, her tags change to the
//    new color.
// 8. "No school on January 18" shows both Lily's and Ava's tags.
//
// And the owner's extra check for Task 13 (work/status.md, "Approved by
// the owner", December 29, 2026): a week that crosses New Year shows
// both years, as in "Monday, December 28, 2026 to Sunday, January 3, 2027".
//
// What is on screen is checked in a real browser by
// tests/browser_check.py. These tests check the plain code behind it.
//
// Many tests use made-up children, colors, items and years, so an answer
// typed into the code would show.
//
// These tests call no AI, use no network, and open no settings file.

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

const display = await import('../lib/itemDisplay.ts');
const { tagsOfItem, timeLabel, timeWords, TAG_FALLBACK_COLOR } = display;
const { weekLabel, mondayOf, daysOfWeek, itemsOnDay, addDays } = await import('../lib/week.ts');
const { dataFromSamples, withFamily } = await import('../lib/appData.ts');

// ---------- Helpers ----------

// The code of a file with its comments taken out.
function codeOnly(name) {
  return read(name)
    .replace(/\/\*[\s\S]*?\*\//g, '')
    .replace(/^\s*\/\/.*$/gm, '');
}

// A made-up family. None of these names, schools or colors is in the samples.
const juno = { name: 'Juno', grade: 'K', school: 'Birch Lane School', color: '#BE185D' };
const milo = { name: 'Milo', grade: '5', school: 'Stone Bridge School', color: '#1D4ED8' };
const zed = { name: 'Zed', grade: '3', school: 'Far Meadow School', color: '#78350F' };

const sampleFile = () => JSON.parse(read('samples/sample-results.json'));

// The samples the way the button loads them: family, district list, items.
const loaded = () => dataFromSamples(sampleFile());

// One loaded sample item, found by its title. There must be exactly one.
function sampleItem(data, title) {
  const found = data.items.filter((i) => i.title === title);
  assert.equal(found.length, 1, `"${title}" is in the samples ${found.length} times`);
  return found[0];
}

// The loaded sample items under one day.
const onDay = (data, day) => itemsOnDay(data.items, day);

// Every loaded sample item of the week that holds a day (an item over
// several days is counted once for each of its days, as on screen).
const linesOfWeek = (data, day) => daysOfWeek(mondayOf(day)).flatMap((d) => onDay(data, d));

const names = (tags) => tags.map((tag) => tag.name);

const MATH_NIGHT = 'Family Math Night in the cafeteria';
const CONCERT = 'Winter Band Concert in the gym';
const EARLY_RELEASE = 'Early release for teacher training';
const FIELD_TRIP = '3rd grade field trip to the Science Discovery Museum';
const NO_SCHOOL = 'No school: Martin Luther King Jr. Day';

// The words for a week, worked out here with JavaScript's own calendar
// words, apart from the app's code.
function weekWordsHere(monday) {
  const date = (text) => new Date(`${text}T00:00:00Z`);
  const words = (text) =>
    `${date(text).toLocaleDateString('en-US', { weekday: 'long', timeZone: 'UTC' })}, ` +
    `${date(text).toLocaleDateString('en-US', { month: 'long', timeZone: 'UTC' })} ${date(text).getUTCDate()}`;
  const sunday = new Date(date(monday).getTime() + 6 * 24 * 60 * 60 * 1000).toISOString().slice(0, 10);
  const firstYear = monday.slice(0, 4);
  const lastYear = sunday.slice(0, 4);
  return firstYear === lastYear
    ? `${words(monday)} to ${words(sunday)}, ${lastYear}`
    : `${words(monday)}, ${firstYear} to ${words(sunday)}, ${lastYear}`;
}

// ---------- tagsOfItem, with made-up children ----------

test('a made-up item for one made-up child gets one tag: that child\'s name and color', () => {
  assert.deepEqual(tagsOfItem({ childNames: ['Milo'] }, [juno, milo]), [{ name: 'Milo', color: '#1D4ED8' }]);
});

test('a made-up item for two children gets two tags, in the order of the family list', () => {
  const tags = tagsOfItem({ childNames: ['Milo', 'Juno'] }, [juno, milo]);
  assert.deepEqual(tags, [
    { name: 'Juno', color: '#BE185D' },
    { name: 'Milo', color: '#1D4ED8' },
  ]);
  // The other way round in the family list, the other way round on the item.
  assert.deepEqual(names(tagsOfItem({ childNames: ['Milo', 'Juno'] }, [milo, juno])), ['Milo', 'Juno']);
});

test('a tag takes the color the child has now: a new color in the family list gives a new color on the tag', () => {
  const item = { childNames: ['Juno'] };
  assert.equal(tagsOfItem(item, [juno])[0].color, '#BE185D');
  assert.equal(tagsOfItem(item, [{ ...juno, color: '#15803D' }])[0].color, '#15803D');
  // The item itself was not changed, and it holds no color.
  assert.deepEqual(item, { childNames: ['Juno'] });
});

test('an item for no child gets no tag', () => {
  assert.deepEqual(tagsOfItem({ childNames: [] }, [juno, milo]), []);
});

test('an item with no list of names, or a damaged one, gets no tag and does not crash', () => {
  for (const item of [{}, { childNames: null }, { childNames: 'Juno' }, { childNames: 7 }, { childNames: { 0: 'Juno' } }]) {
    assert.deepEqual(tagsOfItem(item, [juno, milo]), [], JSON.stringify(item));
  }
});

test('a name on the item that is not in the family list gives no tag (a removed child)', () => {
  assert.deepEqual(names(tagsOfItem({ childNames: ['Juno', 'Zed'] }, [juno, milo])), ['Juno']);
  assert.deepEqual(tagsOfItem({ childNames: ['Zed'] }, [juno, milo]), []);
});

test('with an empty family list no item gets a tag', () => {
  assert.deepEqual(tagsOfItem({ childNames: ['Juno', 'Milo'] }, []), []);
});

test('a child in the family list whose name is not on the item gets no tag', () => {
  assert.deepEqual(names(tagsOfItem({ childNames: ['Zed'] }, [juno, milo, zed])), ['Zed']);
});

test('names are matched exactly: another spelling gives no tag', () => {
  assert.deepEqual(tagsOfItem({ childNames: ['juno'] }, [juno]), []);
  assert.deepEqual(tagsOfItem({ childNames: ['Juno '] }, [juno]), []);
  assert.deepEqual(tagsOfItem({ childNames: ['Jun'] }, [juno]), []);
});

test('a saved color that cannot be read becomes the fallback grey, never an empty color', () => {
  for (const color of ['', 'blue', '#12', '#GGGGGG', 'rgb(1, 2, 3)', 'url(x)']) {
    const tags = tagsOfItem({ childNames: ['Juno'] }, [{ ...juno, color }]);
    assert.deepEqual(tags, [{ name: 'Juno', color: TAG_FALLBACK_COLOR }], color);
  }
  assert.match(TAG_FALLBACK_COLOR, /^#[0-9a-fA-F]{6}$/);
});

test('tagsOfItem does not change the item or the family list it is given', () => {
  const item = { childNames: ['Milo', 'Juno'] };
  const family = [juno, milo];
  const before = JSON.stringify([item, family]);
  tagsOfItem(item, family);
  assert.equal(JSON.stringify([item, family]), before);
});

test('tagsOfItem gives the same result every time', () => {
  const item = { childNames: ['Milo', 'Juno'] };
  assert.deepEqual(tagsOfItem(item, [juno, milo]), tagsOfItem(item, [juno, milo]));
});

// ---------- The time in words ----------

test('a time on a 24-hour clock is written in words', () => {
  const table = {
    '00:00': '12:00 AM',
    '00:05': '12:05 AM',
    '01:00': '1:00 AM',
    '09:05': '9:05 AM',
    '11:59': '11:59 AM',
    '12:00': '12:00 PM',
    '12:15': '12:15 PM',
    '13:00': '1:00 PM',
    '15:15': '3:15 PM',
    '18:30': '6:30 PM',
    '23:59': '11:59 PM',
  };
  for (const [time, words] of Object.entries(table)) assert.equal(timeLabel(time), words, time);
});

test('every minute of the day is written with the right hour, minute and half of the day', () => {
  for (let hour = 0; hour < 24; hour += 1) {
    for (let minute = 0; minute < 60; minute += 1) {
      const two = (n) => String(n).padStart(2, '0');
      const hourOnClock = hour % 12 === 0 ? 12 : hour % 12;
      const expected = `${hourOnClock}:${two(minute)} ${hour < 12 ? 'AM' : 'PM'}`;
      assert.equal(timeLabel(`${two(hour)}:${two(minute)}`), expected);
    }
  }
});

test('a time that is missing or cannot be read gives no words, and does not crash', () => {
  for (const time of [null, undefined, '', 'noon', '24:00', '12:60', '7pm', '12:15 PM', '1215', 715, '-1:00']) {
    assert.equal(timeLabel(time), null, String(time));
  }
});

test('an item with a start time only shows that time', () => {
  assert.equal(timeWords({ startTime: '12:15', endTime: null }), '12:15 PM');
  assert.equal(timeWords({ startTime: '07:40', endTime: null }), '7:40 AM');
});

test('an item with a start and an end time shows both', () => {
  assert.equal(timeWords({ startTime: '18:00', endTime: '19:30' }), '6:00 PM to 7:30 PM');
  assert.equal(timeWords({ startTime: '08:05', endTime: '12:00' }), '8:05 AM to 12:00 PM');
});

test('an item with no start time shows no time, even with an end time: a time is never made up', () => {
  assert.equal(timeWords({ startTime: null, endTime: null }), null);
  assert.equal(timeWords({ startTime: null, endTime: '19:30' }), null);
});

test('an end time that cannot be read is left out, and the start time still shows', () => {
  assert.equal(timeWords({ startTime: '18:00', endTime: 'late' }), '6:00 PM');
});

// ---------- The owner's extra check: a week that crosses New Year ----------

test('owner\'s extra check: the week of December 28, 2026 shows both years, in the owner\'s words', () => {
  assert.equal(weekLabel('2026-12-28'), 'Monday, December 28, 2026 to Sunday, January 3, 2027');
});

test('the weeks before and after it are inside one year and show the year once', () => {
  assert.equal(weekLabel('2026-12-21'), 'Monday, December 21 to Sunday, December 27, 2026');
  assert.equal(weekLabel('2027-01-04'), 'Monday, January 4 to Sunday, January 10, 2027');
});

test('a week that ends on December 31 shows one year, and the next week, starting January 1, shows one year', () => {
  // Monday, December 25, 2028 to Sunday, December 31, 2028.
  assert.equal(weekLabel('2028-12-25'), 'Monday, December 25 to Sunday, December 31, 2028');
  // Monday, January 1, 2029 to Sunday, January 7, 2029.
  assert.equal(weekLabel('2029-01-01'), 'Monday, January 1 to Sunday, January 7, 2029');
});

test('every week from 2019 to 2040 is written right: both years when it crosses New Year, one year when it does not', () => {
  let monday = '2018-12-31';
  let crossing = 0;
  let weeks = 0;
  while (monday < '2041-01-01') {
    const label = weekLabel(monday);
    assert.equal(label, weekWordsHere(monday), monday);
    const sunday = addDays(monday, 6);
    const years = label.match(/\b\d{4}\b/g);
    if (monday.slice(0, 4) !== sunday.slice(0, 4)) {
      crossing += 1;
      assert.deepEqual(years, [monday.slice(0, 4), sunday.slice(0, 4)], label);
    } else {
      assert.deepEqual(years, [sunday.slice(0, 4)], label);
    }
    weeks += 1;
    monday = addDays(monday, 7);
  }
  assert.equal(weeks > 1100, true);
  // Not every year end falls inside a week, but most do.
  assert.equal(crossing >= 15, true, `weeks that cross New Year: ${crossing}`);
});

test('the sample weeks are written as before: one year each', () => {
  assert.equal(weekLabel('2027-01-11'), 'Monday, January 11 to Sunday, January 17, 2027');
  assert.equal(weekLabel('2027-01-18'), 'Monday, January 18 to Sunday, January 24, 2027');
});

// ---------- The Done means, with the samples as the button loads them ----------

test('Done means 1: Family Math Night has one tag, Lily, in Lily\'s color', () => {
  const data = loaded();
  const lily = data.children.find((c) => c.name === 'Lily');
  assert.deepEqual(tagsOfItem(sampleItem(data, MATH_NIGHT), data.children), [{ name: 'Lily', color: lily.color }]);
});

test('Done means 1: the Winter Band Concert has one tag, Ava, in Ava\'s color', () => {
  const data = loaded();
  const ava = data.children.find((c) => c.name === 'Ava');
  assert.deepEqual(tagsOfItem(sampleItem(data, CONCERT), data.children), [{ name: 'Ava', color: ava.color }]);
});

test('Done means 2: Lily\'s color and Ava\'s color are different, and both can be read as colors', () => {
  const data = loaded();
  const [lily, ava] = data.children;
  assert.deepEqual([lily.name, ava.name], ['Lily', 'Ava']);
  assert.notEqual(lily.color.toLowerCase(), ava.color.toLowerCase());
  for (const child of [lily, ava]) assert.match(child.color, /^#[0-9a-fA-F]{6}$/);
  // The owner's two sample colors (Task 8 ruling).
  assert.deepEqual([lily.color, ava.color], ['#0F766E', '#7C3AED']);
});

test('Done means 3: the early release is under January 13 with Lily\'s tag only and the time 12:15 PM', () => {
  const data = loaded();
  const release = sampleItem(data, EARLY_RELEASE);
  assert.equal(onDay(data, '2027-01-13').includes(release), true);
  assert.deepEqual(names(tagsOfItem(release, data.children)), ['Lily']);
  assert.equal(timeWords(release), '12:15 PM');
});

test('Done means 3: an item under January 13 with Ava\'s tag, and not Lily\'s, says it is a regular full day', () => {
  const data = loaded();
  const forAva = onDay(data, '2027-01-13').filter((i) => {
    const tags = names(tagsOfItem(i, data.children));
    return tags.includes('Ava') && !tags.includes('Lily');
  });
  const fullDay = forAva.filter((i) => /regular full day/i.test(`${i.title} ${i.originalSentence}`));
  assert.equal(fullDay.length, 1, JSON.stringify(forAva.map((i) => i.title)));
  // It has no start time, so it shows no time: a full day, not a dismissal.
  assert.equal(timeWords(fullDay[0]), null);
});

test('Done means 3: no item under January 13 with Ava\'s tag shows the 12:15 time', () => {
  const data = loaded();
  for (const i of onDay(data, '2027-01-13')) {
    if (names(tagsOfItem(i, data.children)).includes('Ava')) {
      assert.notEqual(timeWords(i), '12:15 PM', i.title);
      assert.doesNotMatch(i.title, /early release/i);
    }
  }
});

test('Done means 4: every item in the week of January 11 has at least one child tag', () => {
  const data = loaded();
  const lines = linesOfWeek(data, '2027-01-11');
  assert.equal(lines.length, 14);
  for (const i of lines) {
    assert.equal(tagsOfItem(i, data.children).length >= 1, true, i.title);
  }
});

test('every tag in the week of January 11 is the tag the owner\'s rules give, worked out here apart from the app', () => {
  const data = loaded();
  // A whole-school item: each child at that school. A district item for
  // all: every child. An item for some grades: the children in a grade.
  const expected = (i) =>
    data.children
      .filter((c) => i.source === c.school || data.districtSources.includes(i.source))
      .filter((c) => i.forWhom === 'all' || i.forWhom.includes(c.grade))
      .map((c) => c.name);
  for (const i of linesOfWeek(data, '2027-01-11')) {
    assert.deepEqual(names(tagsOfItem(i, data.children)), expected(i), i.title);
  }
});

test('every tag of every sample item has its child\'s name and that child\'s color', () => {
  const data = loaded();
  const colorOf = Object.fromEntries(data.children.map((c) => [c.name, c.color]));
  let tagsSeen = 0;
  for (const i of data.items) {
    for (const tag of tagsOfItem(i, data.children)) {
      tagsSeen += 1;
      assert.equal(tag.color, colorOf[tag.name], i.title);
    }
  }
  assert.equal(tagsSeen > 25, true);
});

test('Done means 5: the field trip, under Friday, January 22, has the sentence the task quotes, word for word', () => {
  const data = loaded();
  const trip = sampleItem(data, FIELD_TRIP);
  assert.deepEqual(onDay(data, '2027-01-22').includes(trip), true);
  const quoted = 'Our 3rd graders visit the Science Discovery Museum on Friday, January 22.';
  assert.equal(trip.originalSentence.includes(quoted), true, trip.originalSentence);
  // What is saved is the newsletter's whole sentence, which starts with a
  // short heading. It is in the newsletter word for word.
  assert.equal(trip.originalSentence, `3rd grade field trip: ${quoted}`);
  assert.equal(read('data/maple-grove-elementary.txt').includes(trip.originalSentence), true);
});

test('Done means 6: every sample item has an original sentence, found word for word in the newsletter it came from', () => {
  const data = loaded();
  const fileOf = {
    'Maple Grove Elementary': 'data/maple-grove-elementary.txt',
    'Ridgeview Middle School': 'data/ridgeview-middle-school.txt',
    'Cedar Valley School District': 'data/cedar-valley-district.txt',
  };
  assert.equal(data.items.length, 27);
  for (const i of data.items) {
    assert.equal(typeof i.originalSentence, 'string', i.title);
    assert.equal(i.originalSentence.trim().length > 10, true, i.title);
    assert.equal(read(fileOf[i.source]).includes(i.originalSentence), true, `${i.title}: ${i.originalSentence}`);
  }
});

test('Done means 6: the week view writes the sentence of every item, with no click and no condition', () => {
  const code = codeOnly('app/WeekView.tsx');
  // Written once, inside the list of the day's items.
  assert.equal(code.split('{item.originalSentence}').length - 1, 1);
  const itemPart = code.slice(code.indexOf('dayItems.map('));
  assert.equal(itemPart.includes('{item.originalSentence}'), true);
  // Nothing hides it: no "details" box, no "hidden", and no button or
  // click in the part that shows an item.
  for (const word of ['<details', 'hidden', 'onClick', '<button', 'useState', 'sr-only', 'line-clamp', 'truncate']) {
    assert.equal(itemPart.includes(word), false, word);
  }
  // It is not cut short in the code.
  assert.doesNotMatch(code, /originalSentence\s*\.\s*(slice|substring|substr|split)/);
});

test('Done means 7: after Lily\'s color is changed in the family list, every one of her tags has the new color, and Ava\'s stay', () => {
  const data = loaded();
  const newColor = '#15803D';
  const family = data.children.map((c) => (c.name === 'Lily' ? { ...c, color: newColor } : c));
  // The way the page does it: the family section hands over the new list.
  const after = withFamily(data, family);
  assert.equal(after.items.length, data.items.length);
  let lilyTags = 0;
  let avaTags = 0;
  for (const i of after.items) {
    for (const tag of tagsOfItem(i, after.children)) {
      if (tag.name === 'Lily') {
        lilyTags += 1;
        assert.equal(tag.color, newColor, i.title);
      } else {
        avaTags += 1;
        assert.equal(tag.name, 'Ava');
        assert.equal(tag.color, '#7C3AED', i.title);
      }
    }
  }
  assert.equal(lilyTags >= 9, true);
  assert.equal(avaTags >= 9, true);
  // Who each item is for did not change with the color.
  assert.deepEqual(after.items.map((i) => i.childNames), data.items.map((i) => i.childNames));
});

test('Done means 8: "No school" on January 18 has both tags, Lily then Ava, each in its own color', () => {
  const data = loaded();
  const noSchool = sampleItem(data, NO_SCHOOL);
  assert.equal(onDay(data, '2027-01-18').includes(noSchool), true);
  assert.deepEqual(tagsOfItem(noSchool, data.children), [
    { name: 'Lily', color: '#0F766E' },
    { name: 'Ava', color: '#7C3AED' },
  ]);
});

// ---------- The item rules, as far as this task shows them ----------

test('item rules: the two "Not applicable" sample items get no child tag', () => {
  const data = loaded();
  for (const title of ['High School Information Night', 'Kindergarten registration for next fall opens']) {
    const i = sampleItem(data, title);
    assert.equal(i.notApplicable, true, title);
    assert.deepEqual(tagsOfItem(i, data.children), [], title);
  }
});

test('item rules: removing a child never deletes an item; the item stays and its tag goes', () => {
  const data = loaded();
  const after = withFamily(data, data.children.filter((c) => c.name !== 'Ava'));
  assert.deepEqual(after.items.map((i) => i.id), data.items.map((i) => i.id));
  for (const i of after.items) {
    assert.equal(names(tagsOfItem(i, after.children)).includes('Ava'), false, i.title);
  }
  assert.deepEqual(names(tagsOfItem(sampleItem(after, NO_SCHOOL), after.children)), ['Lily']);
  assert.deepEqual(tagsOfItem(sampleItem(after, CONCERT), after.children), []);
  assert.deepEqual(names(tagsOfItem(sampleItem(after, MATH_NIGHT), after.children)), ['Lily']);
});

test('item rules: who an item is for is not decided in the display code or in the page', () => {
  // The display code only looks names up. It never reads a grade, a
  // school, a source or who the item is for.
  const code = codeOnly('lib/itemDisplay.ts');
  for (const word of ['forWhom', 'grade', 'school', 'source', 'district', 'notApplicable', 'tagItems', 'isForChild']) {
    assert.equal(code.includes(word), false, word);
  }
  const page = ['app/WeekView.tsx', 'app/BackpackApp.tsx'].map(codeOnly).join('\n');
  for (const word of ['forWhom', '.grade', '.school', 'isForChild', 'tagItems(']) {
    assert.equal(page.includes(word), false, word);
  }
});

// ---------- How the page uses the plain code ----------

test('the week view gets the family list from the page, as it is now', () => {
  assert.match(codeOnly('app/BackpackApp.tsx'), /<WeekView[^>]*\bfamily=\{data\.children\}/);
  const code = codeOnly('app/WeekView.tsx');
  assert.match(code, /import \{[^}]*\btagsOfItem\b[^}]*\} from "\.\.\/lib\/itemDisplay"/);
  assert.match(code, /tagsOfItem\(item, family\)/);
});

test('a tag on screen is the child\'s name on the child\'s color: the name is written, so color is never the only sign', () => {
  const code = codeOnly('app/WeekView.tsx');
  assert.match(code, /style=\{\{ backgroundColor: tag\.color \}\}/);
  assert.match(code, />\s*\{tag\.name\}\s*<\/span>/);
});

test('the week view shows the time from the plain code, next to the title', () => {
  const code = codeOnly('app/WeekView.tsx');
  assert.match(code, /import \{[^}]*\btimeWords\b[^}]*\} from "\.\.\/lib\/itemDisplay"/);
  assert.match(code, /timeWords\(item\)/);
  assert.doesNotMatch(code, /\bAM\b|\bPM\b/);
});

test('no name, color, date or time from the samples is typed into the display code or the page', () => {
  for (const name of ['lib/itemDisplay.ts', 'app/WeekView.tsx', 'app/BackpackApp.tsx']) {
    const code = codeOnly(name);
    for (const word of ['Lily', 'Ava', 'Maple Grove', 'Ridgeview', 'Cedar Valley', 'Math Night', 'Band Concert',
      'field trip', 'Science Discovery', 'No school', 'Early release', '0F766E', '7C3AED', '12:15', '2027', '2026']) {
      assert.equal(code.toLowerCase().includes(word.toLowerCase()), false, `${name} holds "${word}"`);
    }
  }
  // The one color in the display code is the fallback grey.
  const colors = codeOnly('lib/itemDisplay.ts').match(/#[0-9a-fA-F]{6}\b/g) ?? [];
  assert.deepEqual(colors, [TAG_FALLBACK_COLOR]);
  assert.deepEqual(codeOnly('app/WeekView.tsx').match(/#[0-9a-fA-F]{3,8}\b/g) ?? [], []);
});

test('the display code is plain code: no network, no AI, no storage, no look at today\'s date', () => {
  const code = codeOnly('lib/itemDisplay.ts');
  for (const word of ['fetch(', 'XMLHttpRequest', 'sendBeacon', 'WebSocket', 'http://', 'https://', '/api/', 'anthropic',
    'ANTHROPIC', 'process.env', 'localStorage', 'sessionStorage', 'Date.now', 'new Date', 'Math.random', 'use server']) {
    assert.equal(code.includes(word), false, word);
  }
});

test('the display code loads only the family code, for its color check', () => {
  const imports = [...read('lib/itemDisplay.ts').matchAll(/^import\s+(type\s+)?.*from\s+"([^"]+)";$/gm)]
    .map((m) => `${m[1] ? 'type ' : ''}${m[2]}`);
  assert.deepEqual(imports, ['type ./child', './family.ts']);
});

test('no test in this file made a network request', () => {
  assert.equal(realFetchCalls, 0);
});
