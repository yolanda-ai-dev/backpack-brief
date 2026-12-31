"use client";

// The "Your saved copy" section of the page.
//
// It holds three buttons: "Save to my account", "Load my saved copy"
// and "Delete my saved copy". BackpackApp shows this section only to a
// person who is signed in.
//
// The three click handlers below (handleSave, handleYesLoad and
// handleYesDelete) are the only code of the app that sends anything to
// the saved-copy route. Nothing is sent when the page opens, and
// nothing is sent by any other part of the page.
//
// The words on screen, and the plain steps around them, are in
// lib/savedCopyPage.ts.

import { useRef, useState } from "react";
import {
  DELETE_QUESTION,
  DEVICE_SAVE_FAILED_WORDS,
  LOAD_QUESTION,
  copyFromAnswer,
  messageFor,
  outcomeOf,
  partsToSave,
} from "../lib/savedCopyPage";
import type { Outcome } from "../lib/savedCopyPage";
import type { SavedData } from "../lib/storage";

// What BackpackApp hands in: what the page holds now, and a function to
// call with a loaded copy. That function puts the copy on screen, saves
// it on the device, and returns true when the device save worked.
type SavedCopyProps = {
  data: SavedData;
  onLoaded: (copy: SavedData) => boolean;
};

// The look of the buttons. They are tall enough to tap on a phone, and
// they turn pale while they cannot be clicked.
const buttonLook =
  "min-h-11 rounded-lg border border-line bg-surface px-4 py-2 text-base font-medium shadow-sm hover:border-accent disabled:opacity-60";

// The address of the saved-copy route on this app's own server.
const ROUTE = "/api/saved-copy";

// What came back from the route: how the request ended, and the data
// that came with the answer (null when it could not be read).
type Answer = { outcome: Outcome; body: unknown };

// Read the route's answer. This sends nothing. An answer that cannot be
// read counts as "not reached".
async function readAnswer(response: Response): Promise<Answer> {
  try {
    const body: unknown = await response.json();
    return { outcome: outcomeOf(response.status, body), body };
  } catch {
    return { outcome: "not reached", body: null };
  }
}

// The answer used when the request itself failed, for example when
// there is no network.
const NO_ANSWER: Answer = { outcome: "not reached", body: null };

export default function SavedCopySection({ data, onLoaded }: SavedCopyProps) {
  // true while one of the buttons is working. While it is true, none
  // of the buttons can be clicked.
  const [working, setWorking] = useState(false);

  // The same thing, kept where a second click sees it at once, even
  // before the screen has been drawn again.
  const workingNow = useRef(false);

  // Which question is open ("load" or "delete"), or null for none.
  const [question, setQuestion] = useState<"load" | "delete" | null>(null);

  // The words about the last result, or null when there are none.
  const [message, setMessage] = useState<string | null>(null);

  // Start working. Gives false when a button is already working, so a
  // second click does nothing.
  function start(): boolean {
    if (workingNow.current) return false;
    workingNow.current = true;
    setWorking(true);
    setQuestion(null);
    setMessage(null);
    return true;
  }

  // Stop working and show the words about the result.
  function finish(words: string) {
    workingNow.current = false;
    setWorking(false);
    setMessage(words);
  }

  // "Save to my account": send the four parts, and nothing else.
  async function handleSave() {
    if (!start()) return;
    let answer = NO_ANSWER;
    try {
      const response = await fetch(ROUTE, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(partsToSave(data)),
      });
      answer = await readAnswer(response);
    } catch {
      // The request failed. The answer stays "not reached".
    }
    finish(messageFor("save", answer.outcome));
  }

  // "Load my saved copy" and "Delete my saved copy" send nothing yet.
  // Each one only opens its question.
  function ask(which: "load" | "delete") {
    if (workingNow.current) return;
    setMessage(null);
    setQuestion(which);
  }

  // The person said no: close the question. Nothing is sent and
  // nothing is changed.
  function sayNo() {
    setQuestion(null);
  }

  // The person said yes to loading: ask the route for the saved copy.
  async function handleYesLoad() {
    if (!start()) return;
    let answer = NO_ANSWER;
    try {
      const response = await fetch(ROUTE, { method: "GET", cache: "no-store" });
      answer = await readAnswer(response);
    } catch {
      // The request failed. The answer stays "not reached".
    }

    if (answer.outcome !== "done") {
      finish(messageFor("load", answer.outcome));
      return;
    }

    // Check the shape again here, and work out the tags and the
    // conflicts again. A copy with the wrong shape is not used.
    const copy = copyFromAnswer(answer.body);
    if (copy === null) {
      finish(messageFor("load", "not reached"));
      return;
    }

    // Put the copy on screen and save it on the device.
    const savedOnDevice = onLoaded(copy);
    finish(savedOnDevice ? messageFor("load", "done") : DEVICE_SAVE_FAILED_WORDS);
  }

  // The person said yes to deleting: ask the route to delete the saved
  // copy. What is on this device is not touched.
  async function handleYesDelete() {
    if (!start()) return;
    let answer = NO_ANSWER;
    try {
      const response = await fetch(ROUTE, { method: "DELETE" });
      answer = await readAnswer(response);
    } catch {
      // The request failed. The answer stays "not reached".
    }
    finish(messageFor("delete", answer.outcome));
  }

  return (
    <section aria-labelledby="saved-copy-heading" className="mt-6 w-full max-w-2xl">
      <h2
        id="saved-copy-heading"
        className="border-l-4 border-accent pl-3 text-xl font-semibold tracking-tight"
      >
        Your saved copy
      </h2>

      <div className="mt-3">
        <button type="button" className={buttonLook} disabled={working} onClick={handleSave}>
          Save to my account
        </button>
        <p className="mt-2 text-sm text-muted">
          Use made-up names only. Do not save a real child or school.
        </p>
      </div>

      <div className="mt-3 flex flex-wrap gap-2">
        <button type="button" className={buttonLook} disabled={working} onClick={() => ask("load")}>
          Load my saved copy
        </button>
        <button
          type="button"
          className={buttonLook}
          disabled={working}
          onClick={() => ask("delete")}
        >
          Delete my saved copy
        </button>
      </div>

      {question === "load" && (
        // The question asked before what is on the device is replaced.
        <div
          role="group"
          aria-label="Load your saved copy?"
          className="mt-3 rounded-xl border border-line bg-surface p-4 shadow-sm"
        >
          <p className="font-medium">{LOAD_QUESTION}</p>
          <div className="mt-2 flex flex-wrap gap-2">
            <button type="button" className={buttonLook} disabled={working} onClick={handleYesLoad}>
              Yes, load
            </button>
            <button type="button" className={buttonLook} disabled={working} onClick={sayNo}>
              No, keep mine
            </button>
          </div>
        </div>
      )}

      {question === "delete" && (
        // The question asked before the saved copy is deleted.
        <div
          role="group"
          aria-label="Delete your saved copy?"
          className="mt-3 rounded-xl border border-line bg-surface p-4 shadow-sm"
        >
          <p className="font-medium">{DELETE_QUESTION}</p>
          <div className="mt-2 flex flex-wrap gap-2">
            <button
              type="button"
              className={buttonLook}
              disabled={working}
              onClick={handleYesDelete}
            >
              Yes, delete
            </button>
            <button type="button" className={buttonLook} disabled={working} onClick={sayNo}>
              No, keep it
            </button>
          </div>
        </div>
      )}

      {message !== null && (
        <p role="status" className="mt-3 rounded border border-line p-3 text-sm">
          {message}
        </p>
      )}
    </section>
  );
}
