// The plain code behind the weekly view.
//
// A week runs from Monday to Sunday. A day is written like "2027-01-14",
// the same way an item's date is written.
//
// This is plain code. It does not ask the AI, it does not use the
// network, and it does not look at today's date. The same items always
// give the same result.
//
// This file holds no dates, no names, and no answers. Every date it
// returns is worked out from the items it is given.

import type { Item } from "./item";

const DAY_NAMES = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

const MONTH_NAMES = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
];

// How many milliseconds one day lasts.
const ONE_DAY = 24 * 60 * 60 * 1000;

// Turn a day written like "2027-01-14" into a Date, or null when the
// text is not a real day. The Date is kept in "UTC", which only means
// the clock of this computer cannot shift it to the day before or after.
function toDate(day: string | null): Date | null {
  if (day === null) return null;
  const parts = /^(\d{4})-(\d{2})-(\d{2})$/.exec(day);
  if (parts === null) return null;

  const year = Number(parts[1]);
  const month = Number(parts[2]);
  const dayOfMonth = Number(parts[3]);
  const date = new Date(Date.UTC(year, month - 1, dayOfMonth));

  // A day that does not exist, such as February 31, rolls over into the
  // next month. Refuse it.
  if (date.getUTCMonth() !== month - 1 || date.getUTCDate() !== dayOfMonth) return null;
  return date;
}

// Turn a Date back into text like "2027-01-14".
function toText(date: Date): string {
  return date.toISOString().slice(0, 10);
}

// The day a number of days later (or earlier, with a minus number).
// A day that cannot be read is returned as it is.
export function addDays(day: string, howMany: number): string {
  const date = toDate(day);
  if (date === null) return day;
  return toText(new Date(date.getTime() + howMany * ONE_DAY));
}

// The Monday of the week a day is in. null when the day cannot be read.
export function mondayOf(day: string | null): string | null {
  const date = toDate(day);
  if (date === null || day === null) return null;
  // getUTCDay gives 0 for Sunday, 1 for Monday, up to 6 for Saturday.
  // Sunday is the last day of its week, so it is 6 days after Monday.
  const daysAfterMonday = (date.getUTCDay() + 6) % 7;
  return addDays(day, -daysAfterMonday);
}

// The seven days of a week, Monday first, given its Monday.
export function daysOfWeek(monday: string): string[] {
  return [0, 1, 2, 3, 4, 5, 6].map((howMany) => addDays(monday, howMany));
}

// The words for a day: "Thursday, January 14".
// A day that cannot be read is shown as it is.
export function dayLabel(day: string): string {
  const date = toDate(day);
  if (date === null) return day;
  return `${DAY_NAMES[date.getUTCDay()]}, ${MONTH_NAMES[date.getUTCMonth()]} ${date.getUTCDate()}`;
}

// The words for a whole week, given its Monday:
// "Monday, January 11 to Sunday, January 17, 2027".
// A week that starts in one year and ends in the next shows both years:
// "Monday, December 28, 2026 to Sunday, January 3, 2027".
export function weekLabel(monday: string): string {
  const sunday = addDays(monday, 6);
  const firstYear = monday.slice(0, 4);
  const year = sunday.slice(0, 4);
  if (firstYear !== year) {
    return `${dayLabel(monday)}, ${firstYear} to ${dayLabel(sunday)}, ${year}`;
  }
  return `${dayLabel(monday)} to ${dayLabel(sunday)}, ${year}`;
}

// The first and last day of an item, or null when the item has no date
// that can be read. An item on one day has the same first and last day.
function daysOfItem(item: Item): { first: string; last: string } | null {
  if (item.date === null || toDate(item.date) === null) return null;
  const last = item.endDate !== null && toDate(item.endDate) !== null ? item.endDate : item.date;
  // A last day before the first day makes no sense. Use the first day only.
  if (last < item.date) return { first: item.date, last: item.date };
  return { first: item.date, last };
}

// The items that are on one day, in the order they were given.
// An item that runs over several days is on each of its days.
// An item with no date is on no day.
export function itemsOnDay<T extends Item>(items: T[], day: string): T[] {
  return items.filter((item) => {
    const days = daysOfItem(item);
    // Days are written like "2027-01-14", so comparing the text also
    // compares the days.
    return days !== null && days.first <= day && day <= days.last;
  });
}

// The items that are on no day, in the order they were given: an item
// with no date, or with a date that cannot be read. These are the items
// of the Reminders section. Every item is either here or under at
// least one day, never both.
export function itemsWithNoDate<T extends Item>(items: T[]): T[] {
  return items.filter((item) => daysOfItem(item) === null);
}

// The week the page opens on: the Monday of the week that holds the
// most items. When two weeks hold the same number, the earlier one
// wins. null when no item has a date.
//
// An item that runs over several days counts once in each week it
// touches.
export function openingWeek(items: Item[]): string | null {
  // For each Monday, how many items are in that week.
  const counts = new Map<string, number>();

  for (const item of items) {
    const days = daysOfItem(item);
    if (days === null) continue;

    let monday = mondayOf(days.first);
    const lastMonday = mondayOf(days.last);
    while (monday !== null && lastMonday !== null && monday <= lastMonday) {
      counts.set(monday, (counts.get(monday) ?? 0) + 1);
      monday = addDays(monday, 7);
    }
  }

  let best: string | null = null;
  let bestCount = 0;
  for (const [monday, count] of counts) {
    if (count > bestCount || (count === bestCount && best !== null && monday < best)) {
      best = monday;
      bestCount = count;
    }
  }
  return best;
}

// The week to show on screen, as its Monday.
//
// When a week was saved earlier (the parent used the arrows, or loaded
// the samples), that week is shown again. Otherwise the page opens on
// the week openingWeek picks from the items. null when there is neither.
export function weekToShow(savedWeek: string | null, items: Item[]): string | null {
  // mondayOf also checks that the saved text is a real day.
  const saved = mondayOf(savedWeek);
  if (saved !== null) return saved;
  return openingWeek(items);
}

// The week before a week, and the week after it, given its Monday.
export function previousWeek(monday: string): string {
  return addDays(monday, -7);
}
export function nextWeek(monday: string): string {
  return addDays(monday, 7);
}
