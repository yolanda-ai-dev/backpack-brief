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

// How many different words two titles must share before one word that
// differs is forgiven. This is used only between a school's item and a
// district item.
const SHARED_WORDS_NEEDED = 3;

// true when every word of the shorter title is also in the longer title.
// "Early release" and "Early release for elementary schools" match.
// "Family Math Night" and "Winter Band Concert" do not.
//
// forgiveOneWord is true only when one item is from a school and the
// other is from the district. A school and its district often word the
// same thing a little differently. Then one word of the shorter title
// may be missing from the longer title, but only when the two titles
// share at least three different words:
// "Garden Day for teacher training" and "Garden Day for lower grades
// (staff training)" share three words and differ in one, so they match.
// "Family Math Night" and "Family Game Night" share only two, so they
// do not.
//
// Inside one source no word is forgiven. Two titles one word apart in
// one newsletter are most likely two things, such as a boys' game and a
// girls' game. A wrong merge is worse than a doubled item, so when
// unsure the two items are kept.
function titlesMatch(titleA: string, titleB: string, forgiveOneWord: boolean): boolean {
  const wordsA = titleWords(titleA);
  const wordsB = titleWords(titleB);
  if (wordsA.length === 0 || wordsB.length === 0) return false;

  const shorter = wordsA.length <= wordsB.length ? wordsA : wordsB;
  const longer = wordsA.length <= wordsB.length ? wordsB : wordsA;

  // The words of the shorter title that the longer title lacks.
  const missing = shorter.filter((word) => !longer.includes(word));
  if (missing.length === 0) return true;
  if (!forgiveOneWord) return false;

  // The different words the two titles share. A Set counts a word once,
  // even when a title says it twice.
  const shared = new Set(shorter.filter((word) => longer.includes(word)));
  return missing.length === 1 && shared.size >= SHARED_WORDS_NEEDED;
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

// true when the source name is one of the names in the list.
// Capital letters and spaces at the ends do not count.
function isInList(sourceName: string, names: string[]): boolean {
  const plain = sourceName.trim().toLowerCase();
  return names.some((name) => name.trim().toLowerCase() === plain);
}

// true when two items may be merged, going by where they came from.
// Two items from two different schools are never merged: each school
// holds its own event, even when the title and the day are the same.
// A merge is allowed inside one source, or between a school and the
// district.
// districtSources is the list of source names that are a district, not a
// school. When it is not given, this file cannot tell a school from a
// district, so it does not apply this rule.
//
// One more rule: a school's item is never merged with a district item
// that is for all students. The district's item reaches the children at
// every school. The school's item reaches only its own children. If the
// two were merged, the children at the other schools would lose the item.
// A district item for a list of grades can still merge with a school's
// item.
function sourcesAllowMerge(itemA: Item, itemB: Item, districtSources?: string[]): boolean {
  if (districtSources === undefined) return true;
  if (isInList(itemA.source, [itemB.source])) return true;

  const aIsDistrict = isInList(itemA.source, districtSources);
  const bIsDistrict = isInList(itemB.source, districtSources);

  // Two different schools: never merged.
  if (!aIsDistrict && !bIsDistrict) return false;

  // A school and a district: not merged when the district's item is for
  // all students.
  if (aIsDistrict && !bIsDistrict && itemA.forWhom === "all") return false;
  if (bIsDistrict && !aIsDistrict && itemB.forWhom === "all") return false;

  return true;
}

// true when one item is from a school and the other is from the
// district. When districtSources is not given, this file cannot tell a
// school from a district, so the answer is false.
function isSchoolAndDistrict(itemA: Item, itemB: Item, districtSources?: string[]): boolean {
  if (districtSources === undefined) return false;
  const aIsDistrict = isInList(itemA.source, districtSources);
  const bIsDistrict = isInList(itemB.source, districtSources);
  return aIsDistrict !== bIsDistrict;
}

// The rule: are these two items the same thing on the same date?
// districtSources is explained above. It may be left out.
export function isSameThing(itemA: Item, itemB: Item, districtSources?: string[]): boolean {
  // Two different schools are never the same thing.
  if (!sourcesAllowMerge(itemA, itemB, districtSources)) return false;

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

  // The titles say the same thing. One differing word is forgiven only
  // between a school's item and a district item.
  const forgiveOneWord = isSchoolAndDistrict(itemA, itemB, districtSources);
  return titlesMatch(itemA.title, itemB.title, forgiveOneWord);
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
//
// One more rule, used only when districtSources is given: when one item
// is from a school and the other is from the district, the school's item
// is kept. This way a second school can never be merged into the first
// school's item by going through the district's item.
//
// And one more, also only when districtSources is given: when both items
// are from the district and either one is for all students, the merged
// item is for all students. Without this, a district item for all
// students could be merged into a district item for a few grades, and
// that one could then be merged into a school's item. The children at
// the other schools would lose the item.
function mergeTwo(first: Item, second: Item, districtSources?: string[]): Item {
  let kept = detailCount(second) > detailCount(first) ? second : first;
  let bothFromDistrict = false;

  if (districtSources !== undefined) {
    const firstIsSchool = !isInList(first.source, districtSources);
    const secondIsSchool = !isInList(second.source, districtSources);
    if (firstIsSchool && !secondIsSchool) kept = first;
    if (secondIsSchool && !firstIsSchool) kept = second;
    bothFromDistrict = !firstIsSchool && !secondIsSchool;
  }

  const other = kept === first ? second : first;

  // Who the merged item is for. Two district items, one of them for all
  // students: the merged item is for all students.
  const eitherIsForAll = first.forWhom === "all" || second.forWhom === "all";
  const forWhom = bothFromDistrict && eitherIsForAll ? "all" : kept.forWhom;

  return {
    ...kept,
    forWhom,
    endDate: kept.endDate ?? other.endDate,
    startTime: kept.startTime ?? other.startTime,
    endTime: kept.endTime ?? other.endTime,
  };
}

// Take a list of items and return a new list with duplicates merged.
// The order of the list stays the same. The list given is not changed.
//
// districtSources is the list of source names that are a district, not a
// school. Give it so that two different schools are never merged. When it
// is left out, items are merged whatever their sources are.
export function removeDuplicates(items: Item[], districtSources?: string[]): Item[] {
  const result: Item[] = [];

  for (const item of items) {
    // Is this item the same thing as one we already have?
    const place = result.findIndex((earlier) => isSameThing(earlier, item, districtSources));

    if (place === -1) {
      // No: keep it. Copy it, so the list given is never changed.
      result.push({ ...item });
    } else {
      // Yes: merge the two, in the place of the earlier one.
      result[place] = mergeTwo(result[place], item, districtSources);
    }
  }

  return result;
}
