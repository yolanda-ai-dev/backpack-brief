// The page's side of the saved copy, as plain code.
//
// The three buttons "Save to my account", "Load my saved copy" and
// "Delete my saved copy" talk to the saved-copy route on the server.
// This file holds what the page needs around that, and nothing that
// sends anything:
//   1. the words shown on screen,
//   2. a function that reads the route's answer,
//   3. a function that turns that answer into the words to show,
//   4. a function that picks the four parts to send for a save,
//   5. a function that checks a loaded copy again in the browser.
//
// This is plain code. It uses no network, no sign-in service and no
// screen code, so the same input always gives the same result.
//
// This file holds no names, no addresses, and no answers.

import type { Refusal } from "./savedCopyRoute.ts";
import type { SavedData } from "./storage.ts";
import { isListOfChildren, isListOfItems, isListOfText } from "./storage.ts";
import { workOutAgain } from "./appData.ts";

// ---------- The words on screen ----------

// The two questions asked before anything is loaded or deleted.
export const LOAD_QUESTION =
  "Load your saved copy? It replaces the family list, the items and the checkmarks on this device.";
export const DELETE_QUESTION =
  "Delete your saved copy? It is removed from your account. What is on this device stays.";

// What each button says when it worked.
export const SAVED_WORDS = "Saved to your account.";
export const LOADED_WORDS = "Your saved copy is loaded on this device.";
export const DELETED_WORDS = "Your saved copy is deleted from your account.";

// There was no saved copy.
export const NOTHING_TO_LOAD_WORDS = "You have no saved copy.";
export const NOTHING_TO_DELETE_WORDS = "You have no saved copy to delete.";

// The saved copy could not be reached, and it is sure that nothing was
// changed: a load changes nothing in the account, and a request that
// is refused as coming from another website never gets to the database.
export const NOT_REACHED_WORDS =
  "The saved copy could not be reached. Nothing was changed. Please try again in a minute.";

// The saved copy could not be reached during a save or a delete. Here
// the code cannot tell whether the database made the change before its
// answer was lost. So these words do not say "Nothing was changed.".
// They say that it is not known.
export const NOT_REACHED_UNSURE_WORDS =
  "The saved copy could not be reached. It may or may not have been changed. Please try again in a minute.";

// The server refused the save.
export const TOO_LARGE_WORDS = "This is too much to save to your account. Nothing was saved.";
export const NOT_A_COPY_WORDS = "This could not be saved to your account. Nothing was saved.";

// The person was signed out in the meantime.
export const SIGNED_OUT_WORDS = "You are signed out. Sign in again to use your saved copy.";

// The copy was loaded and is on screen, but the browser could not keep it.
export const DEVICE_SAVE_FAILED_WORDS =
  "Your saved copy is on screen, but it could not be saved on this device. It may be gone when you reload the page. This can happen when the browser's storage is full or turned off.";

// ---------- Reading the route's answer ----------

// The three things a button can ask the route to do.
export type SavedCopyAction = "save" | "load" | "delete";

// How a request ended:
//   "done"         the route said yes,
//   a refusal      the route said no, and gave one of its six reasons,
//   "not reached"  there was no answer, or one that could not be read.
export type Outcome = "done" | Refusal | "not reached";

// The six reasons the route can give. This list must name every reason
// and no other: the build stops when one is missing or extra.
const KNOWN_REASONS: Record<Refusal, true> = {
  "not signed in": true,
  "another website": true,
  "too large": true,
  "not a saved copy": true,
  "no saved copy": true,
  "database did not answer": true,
};

// true when the value is one of the six reasons.
function isKnownReason(value: unknown): value is Refusal {
  return typeof value === "string" && Object.hasOwn(KNOWN_REASONS, value);
}

// Work out how a request ended, from the status code of the answer and
// the data that came with it.
//
// It is "done" only when the status is 200 and the data says ok.
// It is a refusal only when the data names one of the six reasons.
// Everything else is "not reached": no answer at all (the page hands in
// status 0 and null), an answer that is not data, or a reason this code
// does not know. A status code alone never decides, because a page that
// is missing or an error page can carry the same code.
export function outcomeOf(status: number, body: unknown): Outcome {
  if (typeof body !== "object" || body === null || Array.isArray(body)) return "not reached";
  const answer = body as Record<string, unknown>;

  if (status === 200 && answer.ok === true) return "done";
  if (status !== 200 && answer.ok === false && isKnownReason(answer.reason)) return answer.reason;
  return "not reached";
}

// The words for every way each of the three requests can end. Each list
// must name every outcome: the build stops when one is missing.
//
// Some pairs cannot happen (the route never answers a save with "no
// saved copy", or a load with "too large"). They get the "could not be
// reached" words, so that there is always something true to show.
const WORDS_FOR: Record<SavedCopyAction, Record<Outcome, string>> = {
  save: {
    done: SAVED_WORDS,
    "not signed in": SIGNED_OUT_WORDS,
    "another website": NOT_REACHED_WORDS,
    "too large": TOO_LARGE_WORDS,
    "not a saved copy": NOT_A_COPY_WORDS,
    "no saved copy": NOT_REACHED_UNSURE_WORDS,
    "database did not answer": NOT_REACHED_UNSURE_WORDS,
    "not reached": NOT_REACHED_UNSURE_WORDS,
  },
  load: {
    done: LOADED_WORDS,
    "not signed in": SIGNED_OUT_WORDS,
    "another website": NOT_REACHED_WORDS,
    "too large": NOT_REACHED_WORDS,
    "not a saved copy": NOT_REACHED_WORDS,
    "no saved copy": NOTHING_TO_LOAD_WORDS,
    "database did not answer": NOT_REACHED_WORDS,
    "not reached": NOT_REACHED_WORDS,
  },
  delete: {
    done: DELETED_WORDS,
    "not signed in": SIGNED_OUT_WORDS,
    "another website": NOT_REACHED_WORDS,
    "too large": NOT_REACHED_UNSURE_WORDS,
    "not a saved copy": NOT_REACHED_UNSURE_WORDS,
    "no saved copy": NOTHING_TO_DELETE_WORDS,
    "database did not answer": NOT_REACHED_UNSURE_WORDS,
    "not reached": NOT_REACHED_UNSURE_WORDS,
  },
};

// The words to show for one request and how it ended.
export function messageFor(action: SavedCopyAction, outcome: Outcome): string {
  return WORDS_FOR[action][outcome];
}

// The words to show for one request, straight from the route's answer:
// its status code and the data that came with it. For no answer at all,
// hand in status 0 and null.
//
// The words never hold anything from the answer itself: no message the
// server wrote, no error text, no user id, no address.
export function messageForAnswer(action: SavedCopyAction, status: number, body: unknown): string {
  return messageFor(action, outcomeOf(status, body));
}

// ---------- What a save sends ----------

// The four parts of the saved copy, picked by name. Anything else on
// the object given, such as a passcode, a week or a user id, is left out.
export function partsToSave(data: SavedData): SavedData {
  return {
    children: data.children,
    districtSources: data.districtSources,
    items: data.items,
    checkedIds: data.checkedIds,
  };
}

// ---------- What a load gives ----------

// Take the saved copy out of the route's answer to a load, and check it
// again here in the browser, with the same shape checks that are used
// for what is saved on the device. Gives null when a part is missing or
// has the wrong shape.
//
// The child tags, the "not applicable" marks and the conflicts that
// came with the copy are not trusted. They are worked out again by the
// plain code, from the copy's own items and family.
export function copyFromAnswer(body: unknown): SavedData | null {
  if (typeof body !== "object" || body === null || Array.isArray(body)) return null;
  const data = (body as Record<string, unknown>).data;
  if (typeof data !== "object" || data === null || Array.isArray(data)) return null;

  const parts = data as Record<string, unknown>;
  if (
    !isListOfChildren(parts.children) ||
    !isListOfText(parts.districtSources) ||
    !isListOfItems(parts.items) ||
    !isListOfText(parts.checkedIds)
  ) {
    return null;
  }

  return workOutAgain({
    children: parts.children,
    districtSources: parts.districtSources,
    items: parts.items,
    checkedIds: parts.checkedIds,
  });
}
