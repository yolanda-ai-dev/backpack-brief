// The plain code behind the to-do list.
//
// The to-do list shows the action items: the items where the parent has
// to do something. It shows the action items of every week, soonest
// first. It does not depend on the week that is on screen.
//
// The owner's rules:
//   - An action item with no date stays in the Reminders section only.
//     It is not in the to-do list.
//   - A "Not applicable" item is never in the to-do list.
//
// This file decides nothing about who an item is for. The "not
// applicable" mark is worked out by lib/childTags.ts before the items
// get here, and worked out again whenever the family changes.
//
// This is plain code. It does not ask the AI, it does not use the
// network, and it does not look at today's date. The same items always
// give the same result.
//
// This file holds no dates, no names, and no answers.

import type { Item } from "./item";
import { dayLabel, itemsWithNoDate } from "./week.ts";

// The items of the to-do list, soonest first.
//
// An item is in the list when the parent has to do something for it
// (actionNeeded), it has a date, and it is not marked "not applicable".
// Two items on the same day stay in the order they were given.
// The list given is not changed. A new list is returned.
export function todoItems<T extends Item & { notApplicable?: boolean }>(items: T[]): T[] {
  // The items of the Reminders section: no date, or a date that cannot
  // be read. lib/week.ts decides this, the same way as for the week.
  const inReminders = new Set(itemsWithNoDate(items));

  const list = items.filter(
    (item) => item.actionNeeded === true && item.notApplicable !== true && !inReminders.has(item),
  );

  // Days are written like "2027-01-14", so comparing the text also
  // compares the days. sort keeps the given order for the same day.
  return list.sort((a, b) => {
    const first = a.date ?? "";
    const second = b.date ?? "";
    if (first < second) return -1;
    if (first > second) return 1;
    return 0;
  });
}

// The words for the day a to-do is due: "Friday, January 15, 2027".
// The year is written because the list holds every week.
// null when the item has no date.
export function dueWords(item: { date: string | null }): string | null {
  if (item.date === null) return null;
  return `${dayLabel(item.date)}, ${item.date.slice(0, 4)}`;
}

// true when the item with this id is checked off.
export function isChecked(checkedIds: string[], id: string): boolean {
  return checkedIds.includes(id);
}

// The checkmarks after one click on a checkbox: an item that was not
// checked becomes checked, and an item that was checked becomes
// unchecked. The list given is not changed. A new list is returned.
export function toggleChecked(checkedIds: string[], id: string): string[] {
  if (checkedIds.includes(id)) return checkedIds.filter((other) => other !== id);
  return [...checkedIds, id];
}
