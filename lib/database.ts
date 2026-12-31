// The database: the real place where saved copies are kept.
//
// This is the only file of the app that reads DATABASE_URL, the setting
// that holds the database address. The address is never written here,
// never shown, and never put in a log.
//
// One table, saved_copies, with one row per person:
//   user_id   the person's user id from the sign-in service (the key)
//   data      the saved copy
//   saved_at  the time of the last save
//
// The rules:
//   - Every value goes to the database as a parameter ($1, $2). No value
//     is ever joined into the text of a query.
//   - Every query names the user id of one person. No query can reach
//     another person's row.
//   - Nothing is connected when this file is loaded. The address is read
//     only when a query is sent, so a missing address cannot stop the
//     app from starting.
//   - When something fails, the error here holds a short fixed text.
//     The database's own error is thrown away, because it can hold the
//     address.
//
// This file must only be used by code that runs on the server.

import { neon } from "@neondatabase/serverless";
import type { SavedCopyStore } from "./savedCopy.ts";
import type { SavedData } from "./storage.ts";

// Save: add this person's row, or replace the row this person already has.
// $1 is the user id, $2 is the saved copy written as text.
// The text is one fixed line. Nothing is ever added to it.
export const SAVE_QUERY =
  "INSERT INTO saved_copies (user_id, data, saved_at) VALUES ($1, $2::jsonb, now()) ON CONFLICT (user_id) DO UPDATE SET data = EXCLUDED.data, saved_at = EXCLUDED.saved_at WHERE saved_copies.user_id = $1";

// Load: read this person's row. $1 is the user id.
export const LOAD_QUERY = "SELECT data::text AS data FROM saved_copies WHERE user_id = $1";

// Delete: remove this person's row, and say which row was removed, so
// the code can tell whether there was one. $1 is the user id.
export const DELETE_QUERY = "DELETE FROM saved_copies WHERE user_id = $1 RETURNING user_id";

// How long to wait for the database, in thousandths of a second.
export const DATABASE_WAIT_MS = 10_000;

// A function that sends one query with its values and gives back the
// rows. A test can hand in a stand-in, so no test reaches the database.
export type RunQuery = (text: string, values: string[]) => Promise<unknown>;

// Build a store from a function that sends queries.
export function makeStore(runQuery: RunQuery): SavedCopyStore {
  return {
    // Keep this person's copy. It replaces the copy they had before.
    async save(userId: string, data: SavedData): Promise<void> {
      await runQuery(SAVE_QUERY, [userId, JSON.stringify(data)]);
    },

    // Give this person's copy, or null when they have none.
    async load(userId: string): Promise<SavedData | null> {
      const rows = await runQuery(LOAD_QUERY, [userId]);
      if (!Array.isArray(rows)) throw new Error("the database gave no list of rows");
      if (rows.length === 0) return null;

      const text: unknown = (rows[0] as { data?: unknown } | null)?.data;
      if (typeof text !== "string") throw new Error("the row could not be read");
      return JSON.parse(text) as SavedData;
    },

    // Delete this person's copy. Gives true when a row was deleted, and
    // false when there was none.
    async remove(userId: string): Promise<boolean> {
      const rows = await runQuery(DELETE_QUERY, [userId]);
      if (!Array.isArray(rows)) throw new Error("the database gave no list of rows");
      return rows.length > 0;
    },
  };
}

// Send one query to the real database. The address is read here, at the
// moment of the query, and nowhere else.
async function sendToDatabase(text: string, values: string[]): Promise<unknown> {
  const address = (process.env.DATABASE_URL ?? "").trim();
  if (address === "") throw new Error("the database address is not set");

  try {
    const sql = neon(address);
    // The await is inside the try, so a failed query is caught here.
    return await sql.query(text, values, {
      // Stop waiting after a while, so a silent database gives an answer.
      fetchOptions: { signal: AbortSignal.timeout(DATABASE_WAIT_MS) },
    });
  } catch {
    // The database's own error is not passed on: it can hold the address.
    throw new Error("the database did not answer");
  }
}

// The real store. Making it reads nothing and connects to nothing.
export function databaseStore(): SavedCopyStore {
  return makeStore(sendToDatabase);
}
