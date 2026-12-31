// Save and load in the browser.
//
// The app keeps four things on the device, in the browser's own storage:
//   1. the family (the list of children),
//   2. the list of source names that are a district, kept next to the family,
//   3. the items,
//   4. the checkmarks (the ids of the items the parent has checked off).
//
// Nothing here talks to a server or to a database. The phone and the
// computer each keep their own copy.
//
// The passcode is never saved. saveData writes the four parts named
// above and nothing else, whatever else is handed to it.
//
// One more small thing is kept, under its own name: which week is on
// screen, so the page shows the same week again after a reload.
//
// This file holds no names, no dates, and no answers.

import type { Child } from "./child";
import type { ConflictItem } from "./conflicts.ts";

// Everything the app saves on the device.
export type SavedData = {
  // The family list.
  children: Child[];

  // The source names that are a district, not a school.
  districtSources: string[];

  // The items, with their child tags and conflicts.
  items: ConflictItem[];

  // The ids of the items that are checked off.
  checkedIds: string[];
};

// The name the saved text is kept under in the browser's storage.
export const STORAGE_KEY = "backpack-brief-data";

// The part of the browser's storage this file uses: read one text, write
// one text. A test can hand in a stand-in with these two functions.
export type TextStore = {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
};

// An empty start: no children, no district, no items, no checkmarks.
// A new object every time, so one caller cannot change another's lists.
export function emptyData(): SavedData {
  return { children: [], districtSources: [], items: [], checkedIds: [] };
}

// The browser's storage, or null when there is none. There is none while
// the page is being prepared on the server, and some browsers refuse it
// in private mode.
function browserStore(): TextStore | null {
  try {
    if (typeof window === "undefined") return null;
    return window.localStorage ?? null;
  } catch {
    return null;
  }
}

// true when the value is a list and every entry is text.
export function isListOfText(value: unknown): value is string[] {
  return Array.isArray(value) && value.every((entry) => typeof entry === "string");
}

// true when the value is an object (not a list, not null) in which each
// of the named fields is text.
function hasTextFields(value: unknown, fields: string[]): boolean {
  if (typeof value !== "object" || value === null || Array.isArray(value)) return false;
  const record = value as Record<string, unknown>;
  return fields.every((field) => typeof record[field] === "string");
}

// true when the value looks like a list of children.
export function isListOfChildren(value: unknown): value is Child[] {
  return (
    Array.isArray(value) &&
    value.every((entry) => hasTextFields(entry, ["name", "grade", "school", "color"]))
  );
}

// true when the value looks like a list of items. Only the fields every
// item must have as text are checked here.
export function isListOfItems(value: unknown): value is ConflictItem[] {
  return (
    Array.isArray(value) &&
    value.every((entry) => hasTextFields(entry, ["id", "title", "source", "originalSentence"]))
  );
}

// Save the four parts. Returns true when they were written, and false
// when they could not be (no storage, or the storage is full).
// It never throws.
export function saveData(data: SavedData, store: TextStore | null = browserStore()): boolean {
  if (store === null) return false;

  // Pick the four parts by name. Anything else on the object given,
  // such as a passcode, is left out.
  const toSave: SavedData = {
    children: data.children,
    districtSources: data.districtSources,
    items: data.items,
    checkedIds: data.checkedIds,
  };

  try {
    store.setItem(STORAGE_KEY, JSON.stringify(toSave));
    return true;
  } catch {
    return false;
  }
}

// Load the four parts. Gives an empty start when nothing was ever saved,
// when there is no storage, or when the saved text is damaged.
// It never throws.
export function loadData(store: TextStore | null = browserStore()): SavedData {
  if (store === null) return emptyData();

  try {
    const text = store.getItem(STORAGE_KEY);
    // Nothing was ever saved.
    if (text === null) return emptyData();

    const saved: unknown = JSON.parse(text);
    if (typeof saved !== "object" || saved === null || Array.isArray(saved)) {
      return emptyData();
    }

    // Every part must have the right shape. If one is damaged, start
    // empty, so the page never has to show half-broken data.
    const parts = saved as Record<string, unknown>;
    if (
      !isListOfChildren(parts.children) ||
      !isListOfText(parts.districtSources) ||
      !isListOfItems(parts.items) ||
      !isListOfText(parts.checkedIds)
    ) {
      return emptyData();
    }

    return {
      children: parts.children,
      districtSources: parts.districtSources,
      items: parts.items,
      checkedIds: parts.checkedIds,
    };
  } catch {
    // The text was not readable, or the browser refused the read.
    return emptyData();
  }
}

// ---------- The week on screen ----------

// The name the week on screen is kept under in the browser's storage.
export const WEEK_KEY = "backpack-brief-week";

// Save which week is on screen, as the Monday of that week, written like
// an item's date. Returns true when it was written. It never throws.
export function saveWeek(monday: string, store: TextStore | null = browserStore()): boolean {
  if (store === null) return false;
  try {
    store.setItem(WEEK_KEY, monday);
    return true;
  } catch {
    return false;
  }
}

// Load which week was on screen. Gives null when none was ever saved,
// when there is no storage, or when the saved text is not written like
// a day. It never throws.
export function loadWeek(store: TextStore | null = browserStore()): string | null {
  if (store === null) return null;
  try {
    const text = store.getItem(WEEK_KEY);
    if (text === null || !/^\d{4}-\d{2}-\d{2}$/.test(text)) return null;
    return text;
  } catch {
    return null;
  }
}
