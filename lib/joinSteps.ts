// Join the plain-code steps.
//
// The AI only reads a newsletter and returns a list of items. After
// that, three plain-code steps run, always in this order:
//   1. remove duplicates,
//   2. match grades to children (the child tags),
//   3. find conflicts.
// This file runs the three steps one after the other, so the rest of the
// app has one function to call.
//
// This is plain code. It does not ask the AI and it does not use the
// network, so the same lists always give the same result.
//
// This file holds no dates, no names, and no answers. The family and
// the district names are given to it.

import type { Item } from "./item";
import type { Child } from "./child";
import type { ConflictItem } from "./conflicts.ts";
import { removeDuplicates } from "./duplicates.ts";
import { tagItems } from "./childTags.ts";
import { findConflicts } from "./conflicts.ts";

// Take the items as the AI returned them, the family list, and the list
// of source names that are a district (not a school). Return the items
// with duplicates merged, child tags added, and conflicts marked.
//
// districtSources must always be given. Each of the three steps needs
// it: to know which items may be merged, which items reach every school,
// and which items can never be part of a conflict. A family with no
// district gives an empty list.
//
// The lists given are not changed.
export function joinSteps(
  items: Item[],
  children: Child[],
  districtSources: string[],
): ConflictItem[] {
  // Stop at once when the district list is missing. Without it the steps
  // would quietly skip the district rules.
  if (!Array.isArray(districtSources)) {
    throw new Error("joinSteps needs the list of district names. Give an empty list when there is none.");
  }

  // Step 1: merge items that say the same thing on the same date.
  const merged = removeDuplicates(items, districtSources);

  // Step 2: give each item its child tags, or mark it not applicable.
  const tagged = tagItems(merged, children, districtSources);

  // Step 3: mark the items that clash between two schools.
  return findConflicts(tagged, children, districtSources);
}
