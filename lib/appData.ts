// What the page does with the saved data when something changes.
//
// This file covers two moments:
//   1. the family changes (a child is added, changed, or removed),
//   2. the sample newsletters are loaded.
//
// The owner's rule: the child tags, the "not applicable" marks and the
// conflicts are worked out again from the items and the family every
// time the family changes. They are worked out by the plain code in
// lib/childTags.ts and lib/conflicts.ts. They are never typed in and
// never taken from the AI.
//
// This is plain code. It does not ask the AI and it does not use the
// network, so the same input always gives the same result.
//
// This file holds no dates, no names, and no answers.

import type { Child } from "./child";
import type { Item } from "./item";
import type { SavedData } from "./storage";
import { tagItems } from "./childTags.ts";
import { findConflicts } from "./conflicts.ts";
import { joinSteps } from "./joinSteps.ts";

// The parts of the saved sample file this app reads. The file may hold
// more (for example which saved run it was made from). That is not used.
export type SampleFile = {
  children: Child[];
  districtSources: string[];
  items: Item[];
};

// Work out the child tags, the "not applicable" marks and the conflicts
// again, from the items and the family as they are now.
//
// No item is ever added or removed here. The same items come back, in
// the same order. Only their tags, marks and conflicts are new.
// The data given is not changed. A new object is returned.
//
// One safety net: if an item saved earlier is damaged (a field the
// plain code needs is missing), the working out cannot finish. Then the
// items are kept exactly as they were, so the parent can still change
// the family and nothing is lost.
export function workOutAgain(data: SavedData): SavedData {
  try {
    const tagged = tagItems(data.items, data.children, data.districtSources);
    const items = findConflicts(tagged, data.children, data.districtSources);
    return { ...data, items };
  } catch {
    return { ...data };
  }
}

// The saved data with a new family. The items stay. Their tags, marks
// and conflicts are worked out again for the new family, so a child who
// was removed loses their tags and no item is deleted.
export function withFamily(data: SavedData, children: Child[]): SavedData {
  return workOutAgain({ ...data, children });
}

// true when the device already holds something: a child, an item, a
// checkmark, or a district name.
export function hasSomethingSaved(data: SavedData): boolean {
  return (
    data.children.length > 0 ||
    data.items.length > 0 ||
    data.checkedIds.length > 0 ||
    data.districtSources.length > 0
  );
}

// What the app holds after "Load sample newsletters": the sample family,
// the sample district list, and the sample items. It replaces whatever
// was there, so every visitor sees the same thing. No checkmark is kept.
//
// The tags, marks and conflicts stored in the sample file are not
// trusted. joinSteps works them out again from the sample items and the
// sample family, and its results replace the stored ones.
export function dataFromSamples(samples: SampleFile): SavedData {
  // Copies, so nothing here can change the sample file's own lists.
  const children = samples.children.map((child) => ({ ...child }));
  const districtSources = [...samples.districtSources];

  return {
    children,
    districtSources,
    items: joinSteps(samples.items, children, districtSources),
    checkedIds: [],
  };
}
