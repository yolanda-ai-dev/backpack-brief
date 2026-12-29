// Find conflicts.
//
// A conflict is a clash between schools: two things at the same time on
// the same day, for two different children who go to two different
// schools. The parent cannot be in both places.
//
// The rule, as the owner chose it. Two items conflict when:
// - they are on the same date,
// - they belong to different children at different schools,
// - both have a start time,
// - and their times overlap.
// An item with no end time counts as lasting one hour.
//
// An item marked "not applicable" and an "only if" item are never part
// of a conflict.
//
// A district item is never part of a conflict either. Only items from
// two different schools can conflict. The code is given the list of
// source names that are a district (districtSources), so it can tell.
//
// This is plain code. It does not ask the AI and it does not use the
// network, so the same list always gives the same result.
//
// This file holds no dates, no names, and no answers. It only compares
// the items and the children it is given.

import type { Child } from "./child";
import type { TaggedItem } from "./childTags";

// An item with its conflicts added.
export type ConflictItem = TaggedItem & {
  // The ids of the items this item clashes with, in list order.
  // An empty list means the item has no conflict.
  conflictsWith: string[];
};

// How long an item with no end time counts as lasting, in minutes.
const MINUTES_WHEN_NO_END_TIME = 60;

// Turn a time like "18:30" into minutes after midnight: 1110.
// null means the text is missing or is not a time.
function toMinutes(time: string | null): number | null {
  if (time === null) return null;
  const parts = /^(\d{1,2}):(\d{2})$/.exec(time.trim());
  if (parts === null) return null;

  const hours = Number(parts[1]);
  const minutes = Number(parts[2]);
  if (hours > 23 || minutes > 59) return null;
  return hours * 60 + minutes;
}

// The first and last minute of an item, or null when the item has no
// start time. With no end time, the item counts as lasting one hour.
// The same is done when the end time is not after the start time.
function timeSpan(item: TaggedItem): { start: number; end: number } | null {
  const start = toMinutes(item.startTime);
  if (start === null) return null;

  const end = toMinutes(item.endTime);
  if (end === null || end <= start) {
    return { start, end: start + MINUTES_WHEN_NO_END_TIME };
  }
  return { start, end };
}

// true when the two items share at least one day. An item that runs over
// several days (it has a last day) is on every day from its first day to
// its last day. Dates are written like "2027-01-14", so comparing the
// text also compares the days.
function shareADay(itemA: TaggedItem, itemB: TaggedItem): boolean {
  if (itemA.date === null || itemB.date === null) return false;
  const lastDayA = itemA.endDate ?? itemA.date;
  const lastDayB = itemB.endDate ?? itemB.date;
  return itemA.date <= lastDayB && itemB.date <= lastDayA;
}

// The children with one of these names, taken from the family list.
function childrenNamed(names: string[], children: Child[]): Child[] {
  return children.filter((child) => names.includes(child.name));
}

// true when two school names are the same, not counting capital letters
// or spaces at the ends.
function sameSchool(schoolA: string, schoolB: string): boolean {
  return schoolA.trim().toLowerCase() === schoolB.trim().toLowerCase();
}

// true when one item belongs to a child, and the other item belongs to a
// different child who goes to a different school.
function differentChildrenAtDifferentSchools(
  itemA: TaggedItem,
  itemB: TaggedItem,
  children: Child[],
): boolean {
  const childrenA = childrenNamed(itemA.childNames, children);
  const childrenB = childrenNamed(itemB.childNames, children);

  return childrenA.some((childA) =>
    childrenB.some(
      (childB) => childA.name !== childB.name && !sameSchool(childA.school, childB.school),
    ),
  );
}

// true when the item came from a district, not from a school.
// districtSources is the list of source names that are a district.
// Capital letters and spaces at the ends do not count.
function isFromDistrict(item: TaggedItem, districtSources: string[]): boolean {
  return districtSources.some((name) => sameSchool(name, item.source));
}

// The rule: do these two items conflict?
// districtSources is the list of source names that are a district, not a
// school. When it is not given, this file cannot tell a school from a
// district, so it does not apply the district rule.
export function isConflict(
  itemA: TaggedItem,
  itemB: TaggedItem,
  children: Child[],
  districtSources?: string[],
): boolean {
  // A district item is never part of a conflict.
  if (districtSources !== undefined) {
    if (isFromDistrict(itemA, districtSources) || isFromDistrict(itemB, districtSources)) return false;
  }

  // An item for none of the children is never part of a conflict.
  if (itemA.notApplicable || itemB.notApplicable) return false;

  // An "only if" item may never happen, so it is never part of a conflict.
  if (itemA.onlyIf || itemB.onlyIf) return false;

  // Same date.
  if (!shareADay(itemA, itemB)) return false;

  // Both have a start time.
  const spanA = timeSpan(itemA);
  const spanB = timeSpan(itemB);
  if (spanA === null || spanB === null) return false;

  // Their times overlap. One ending at the minute the other starts is
  // not an overlap.
  if (!(spanA.start < spanB.end && spanB.start < spanA.end)) return false;

  // Different children at different schools.
  return differentChildrenAtDifferentSchools(itemA, itemB, children);
}

// Take the tagged items and the family list, and return a new list where
// every item has the ids of the items it clashes with.
// The order stays the same. The lists given are not changed.
// Give districtSources so that a district item is never part of a
// conflict. It is explained above.
export function findConflicts(
  items: TaggedItem[],
  children: Child[],
  districtSources?: string[],
): ConflictItem[] {
  return items.map((item, place) => {
    const conflictsWith = items
      .filter(
        (other, otherPlace) =>
          otherPlace !== place && isConflict(item, other, children, districtSources),
      )
      .map((other) => other.id);

    return { ...item, conflictsWith };
  });
}
