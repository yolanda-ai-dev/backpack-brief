// Remove duplicates.
//
// Two newsletters can tell the parent about the same thing. A school and
// its district may both announce the same early release, for example.
// This file finds such pairs and merges each pair into one item.
//
// This is plain code. It does not ask the AI and it does not use the
// network, so the same list always gives the same result.
//
// This file holds no dates, no names, and no answers. It only compares
// the items it is given.

import type { Item } from "./item";

// Small words that do not help to tell two titles apart.
const SMALL_WORDS = ["a", "an", "the", "for", "of", "at", "on", "in", "to", "and"];

// Turn a title into its list of words: lower case, no punctuation,
// no small words. "Early release for elementary schools" becomes
// ["early", "release", "elementary", "schools"].
function titleWords(title: string): string[] {
  return title
    .toLowerCase()
    .split(/[^a-z0-9]+/)
    .filter((word) => word !== "" && !SMALL_WORDS.includes(word));
}

// true when every word of the shorter title is also in the longer title.
// "Early release" and "Early release for elementary schools" match.
// "Family Math Night" and "Winter Band Concert" do not.
function titlesMatch(titleA: string, titleB: string): boolean {
  const wordsA = titleWords(titleA);
  const wordsB = titleWords(titleB);
  if (wordsA.length === 0 || wordsB.length === 0) return false;

  const shorter = wordsA.length <= wordsB.length ? wordsA : wordsB;
  const longer = wordsA.length <= wordsB.length ? wordsB : wordsA;
  return shorter.every((word) => longer.includes(word));
}

// true when the two values do not disagree. A missing value (null)
// never disagrees: one newsletter may give a time the other leaves out.
function doNotDisagree(valueA: string | null, valueB: string | null): boolean {
  return valueA === null || valueB === null || valueA === valueB;
}

// true when the two items can be for the same students. "all" fits with
// anything. Two grade lists fit when they share at least one grade.
function audiencesFit(itemA: Item, itemB: Item): boolean {
  if (itemA.forWhom === "all" || itemB.forWhom === "all") return true;
  const gradesB = itemB.forWhom;
  return itemA.forWhom.some((grade) => gradesB.includes(grade));
}

// The rule: are these two items the same thing on the same date?
export function isSameThing(itemA: Item, itemB: Item): boolean {
  // An item with no date is never merged. There is no date to compare.
  if (itemA.date === null || itemB.date === null) return false;

  // Same day.
  if (itemA.date !== itemB.date) return false;

  // Same kind. An event and a deadline on one day are two things.
  if (itemA.kind !== itemB.kind) return false;

  // A firm item and an "only if" item are two things.
  if (itemA.onlyIf !== itemB.onlyIf) return false;

  // The last day and the times must not disagree.
  if (!doNotDisagree(itemA.endDate, itemB.endDate)) return false;
  if (!doNotDisagree(itemA.startTime, itemB.startTime)) return false;
  if (!doNotDisagree(itemA.endTime, itemB.endTime)) return false;

  // They can be for the same students.
  if (!audiencesFit(itemA, itemB)) return false;

  // The titles say the same thing.
  return titlesMatch(itemA.title, itemB.title);
}

// How much detail an item gives: one point for each of the last day,
// the start time, and the end time.
function detailCount(item: Item): number {
  let count = 0;
  if (item.endDate !== null) count += 1;
  if (item.startTime !== null) count += 1;
  if (item.endTime !== null) count += 1;
  return count;
}

// Merge two items that are the same thing into one.
// The item with more detail is kept. On a tie, the first one is kept.
// A last day or a time that the kept item lacks is taken from the other.
function mergeTwo(first: Item, second: Item): Item {
  const kept = detailCount(second) > detailCount(first) ? second : first;
  const other = kept === first ? second : first;

  return {
    ...kept,
    endDate: kept.endDate ?? other.endDate,
    startTime: kept.startTime ?? other.startTime,
    endTime: kept.endTime ?? other.endTime,
  };
}

// Take a list of items and return a new list with duplicates merged.
// The order of the list stays the same. The list given is not changed.
export function removeDuplicates(items: Item[]): Item[] {
  const result: Item[] = [];

  for (const item of items) {
    // Is this item the same thing as one we already have?
    const place = result.findIndex((earlier) => isSameThing(earlier, item));

    if (place === -1) {
      // No: keep it. Copy it, so the list given is never changed.
      result.push({ ...item });
    } else {
      // Yes: merge the two, in the place of the earlier one.
      result[place] = mergeTwo(result[place], item);
    }
  }

  return result;
}
