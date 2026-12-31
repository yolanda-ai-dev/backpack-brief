// The setup command: creates the table that holds the saved copies.
//
// Only the owner runs it, from the project folder, in their own terminal:
//
//   node --env-file=.env.local scripts/setup-database.mjs
//
// The "--env-file" part makes Node load the database address from the
// local settings file. This script never opens that file itself.
//
// The rules this script keeps:
//   - It creates the table only if it is not there yet. Running it a
//     second time changes nothing and deletes nothing.
//   - It holds no command that removes or empties a table, a row or a
//     column.
//   - It prints one plain line when it worked, and one plain line when
//     it did not. It never prints the address, and never prints the
//     error's own words, because they can hold the address.

import { pathToFileURL } from "node:url";
import { neon } from "@neondatabase/serverless";

// One table, one row per person. user_id is the key, so one person can
// never have two rows. The text is one fixed line with no values in it.
export const CREATE_TABLE_QUERY =
  "CREATE TABLE IF NOT EXISTS saved_copies (user_id text PRIMARY KEY, data jsonb NOT NULL, saved_at timestamptz NOT NULL DEFAULT now())";

// The line printed when it worked.
export const READY_LINE = "The table saved_copies is ready. Nothing was deleted.";

// The line printed when it did not work.
export const FAILED_LINE =
  "The table could not be set up. Check that DATABASE_URL is in .env.local and that the database can be reached, then run this command again.";

// Does the setup. Gives true when it worked, and false when it did not.
//
// Every input is optional. Left out, the real settings and the real
// database are used. A test passes stand-ins, so it reaches no database.
//   env      the settings to read (the database address)
//   connect  the function that takes the address and gives back an
//            object with a query function
//   print    the function that prints one line
export async function setupDatabase(options = {}) {
  const env = options.env ?? process.env;
  const connect = options.connect ?? neon;
  const print = options.print ?? console.log;

  try {
    const address = (env.DATABASE_URL ?? "").trim();
    if (address === "") throw new Error("the database address is not set");

    const sql = connect(address);
    await sql.query(CREATE_TABLE_QUERY);
  } catch {
    // The error is not printed: its words can hold the address.
    print(FAILED_LINE);
    return false;
  }

  print(READY_LINE);
  return true;
}

// Run only when this file is started as a command, not when a test imports it.
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const worked = await setupDatabase();
  process.exitCode = worked ? 0 : 1;
}
