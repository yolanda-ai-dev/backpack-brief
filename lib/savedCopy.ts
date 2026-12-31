// The server's rules for a saved copy.
//
// A person who is signed in can keep one copy of what the app holds on
// their device: the family list, the district names, the items and the
// checkmarks. This file holds the rules for saving that copy, loading
// it, and deleting it.
//
// Each of the three functions is handed two things:
//   1. a function that says who is signed in,
//   2. a store, the place where the copies are kept.
//
// The rules:
//   - Each function asks who is signed in first, every time it is called.
//   - No function takes a user id as an input. The only user id ever
//     used is the one the "who is signed in" function gives back.
//   - When nobody is signed in, the store is not used at all.
//   - Save keeps the four parts only, picked by name, and only when each
//     one has the right shape and the whole copy is not too large.
//   - Inside each child and each item, only the known fields are kept,
//     picked by name.
//   - When the store fails, the answer is a short fixed one. The error's
//     own words are never passed on.
//
// This is plain code. It asks no AI, reads no settings, and uses no
// network. The real sign-in and the real store are joined on elsewhere.
//
// This file holds no names, no addresses, and no answers.

import type { SavedData } from "./storage.ts";
import { isListOfChildren, isListOfItems, isListOfText } from "./storage.ts";

// The size limit for one saved copy, counted in characters of the copy
// written out as text. This is the one place the number is written.
export const MAX_SAVED_COPY_CHARS = 200_000;

// The function that says who is signed in. It gives the person's user
// id, or null when nobody is signed in. It may answer now or later.
export type WhoIsSignedIn = () => string | null | Promise<string | null>;

// The place where the copies are kept: one copy per person.
export type SavedCopyStore = {
  // Keep this person's copy. It replaces the copy they had before.
  save(userId: string, data: SavedData): Promise<void>;

  // Give this person's copy, or null when they have none.
  load(userId: string): Promise<SavedData | null>;

  // Delete this person's copy. Gives true when there was one to delete,
  // and false when there was none.
  remove(userId: string): Promise<boolean>;
};

// The answers the three functions can give.
export type SaveAnswer =
  | { ok: true }
  | {
      ok: false;
      reason: "not signed in" | "not a saved copy" | "too large" | "database did not answer";
    };

export type LoadAnswer =
  | { ok: true; data: SavedData }
  | { ok: false; reason: "not signed in" | "no saved copy" | "database did not answer" };

export type DeleteAnswer =
  | { ok: true }
  | { ok: false; reason: "not signed in" | "no saved copy" | "database did not answer" };

// Ask who is signed in. Gives their user id, or null when nobody is.
// If the question itself fails, the answer is null, so the person is
// treated as not signed in and nothing is saved, loaded or deleted.
async function askWhoIsSignedIn(whoIsSignedIn: WhoIsSignedIn): Promise<string | null> {
  try {
    const userId = await whoIsSignedIn();
    if (typeof userId !== "string" || userId === "") return null;
    return userId;
  } catch {
    return null;
  }
}

// One child and one item, as the saved copy holds them.
type SavedChild = SavedData["children"][number];
type SavedItem = SavedData["items"][number];

// The fields a child has. This list must name every field of a child
// and no other: the build stops when one is missing or extra.
const CHILD_FIELDS: Record<keyof SavedChild, true> = {
  name: true,
  grade: true,
  school: true,
  color: true,
};

// The fields an item has: the ones the AI gives, then the child tags,
// then the conflicts. This list must name every field of an item and no
// other: the build stops when one is missing or extra.
const ITEM_FIELDS: Record<keyof SavedItem, true> = {
  id: true,
  title: true,
  date: true,
  endDate: true,
  startTime: true,
  endTime: true,
  kind: true,
  actionNeeded: true,
  source: true,
  forWhom: true,
  onlyIf: true,
  onlyIfCondition: true,
  originalSentence: true,
  childNames: true,
  notApplicable: true,
  conflictsWith: true,
};

// Make a new child or item that holds only its known fields, picked by
// name. Any other field on it, such as a passcode or a user id, is left
// out. A known field that is not there is not added.
function keepKnownFields<T>(entry: T, fields: Record<string, true>): T {
  const from = entry as Record<string, unknown>;
  const kept: Record<string, unknown> = {};
  for (const field of Object.keys(fields)) {
    if (Object.hasOwn(from, field)) kept[field] = from[field];
  }
  return kept as T;
}

// Pick the four parts of a saved copy out of a value, by name. Gives
// null when the value is not an object, when a part is missing, or when
// a part has the wrong shape. Anything else on the value, such as a
// passcode or a user id, is left out. The same goes for each child and
// each item inside: only its known fields are kept.
function pickFourParts(value: unknown): SavedData | null {
  if (typeof value !== "object" || value === null || Array.isArray(value)) return null;

  const parts = value as Record<string, unknown>;
  if (
    !isListOfChildren(parts.children) ||
    !isListOfText(parts.districtSources) ||
    !isListOfItems(parts.items) ||
    !isListOfText(parts.checkedIds)
  ) {
    return null;
  }

  return {
    children: parts.children.map((child) => keepKnownFields(child, CHILD_FIELDS)),
    districtSources: parts.districtSources,
    items: parts.items.map((item) => keepKnownFields(item, ITEM_FIELDS)),
    checkedIds: parts.checkedIds,
  };
}

// Save the signed-in person's copy. It replaces the copy they had.
// It never throws.
export async function saveCopy(
  body: unknown,
  whoIsSignedIn: WhoIsSignedIn,
  store: SavedCopyStore,
): Promise<SaveAnswer> {
  // First, every time: who is signed in?
  const userId = await askWhoIsSignedIn(whoIsSignedIn);
  if (userId === null) return { ok: false, reason: "not signed in" };

  // Keep the four parts only, and only when their shape is right.
  const copy = pickFourParts(body);
  if (copy === null) return { ok: false, reason: "not a saved copy" };

  // Measure the copy as text. A copy that cannot be written out as text
  // cannot be saved either.
  let length: number;
  try {
    length = JSON.stringify(copy).length;
  } catch {
    return { ok: false, reason: "not a saved copy" };
  }
  if (length > MAX_SAVED_COPY_CHARS) return { ok: false, reason: "too large" };

  try {
    await store.save(userId, copy);
    return { ok: true };
  } catch {
    // The error's own words are not passed on.
    return { ok: false, reason: "database did not answer" };
  }
}

// Load the signed-in person's copy. It never throws.
export async function loadCopy(
  whoIsSignedIn: WhoIsSignedIn,
  store: SavedCopyStore,
): Promise<LoadAnswer> {
  // First, every time: who is signed in?
  const userId = await askWhoIsSignedIn(whoIsSignedIn);
  if (userId === null) return { ok: false, reason: "not signed in" };

  try {
    const found = await store.load(userId);
    if (found === null || found === undefined) return { ok: false, reason: "no saved copy" };

    // Hand back the four parts only, whatever else the store gave.
    // If what the store gave is not a saved copy, the store did not
    // give a usable answer.
    const copy = pickFourParts(found);
    if (copy === null) return { ok: false, reason: "database did not answer" };

    return { ok: true, data: copy };
  } catch {
    return { ok: false, reason: "database did not answer" };
  }
}

// Delete the signed-in person's copy. It never throws.
export async function deleteCopy(
  whoIsSignedIn: WhoIsSignedIn,
  store: SavedCopyStore,
): Promise<DeleteAnswer> {
  // First, every time: who is signed in?
  const userId = await askWhoIsSignedIn(whoIsSignedIn);
  if (userId === null) return { ok: false, reason: "not signed in" };

  try {
    const wasThere = await store.remove(userId);
    if (!wasThere) return { ok: false, reason: "no saved copy" };
    return { ok: true };
  } catch {
    return { ok: false, reason: "database did not answer" };
  }
}
