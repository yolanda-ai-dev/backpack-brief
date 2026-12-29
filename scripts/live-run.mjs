// One live run: sends the three sample newsletters to the AI, one at a
// time, and saves what comes back as one new file in samples/live-runs/.
//
// THIS COSTS MONEY. One run is 3 paid calls, one for each newsletter.
// Run it only with the owner's written yes, and only as many times as
// the owner approved.
//
// How to run it, from the project folder:
//
//   node --env-file=.env.local scripts/live-run.mjs
//
// The "--env-file" part makes Node load the key and the model name from
// the local settings file. This script never opens that file itself.
//
// The rules this script keeps:
//   - One call for each newsletter. It never tries a call a second time.
//   - If a call comes back with an error, it stops. No further call is made.
//   - It never prints or saves the key. As a second guard, the key's text
//     is taken out of everything before it is printed or saved.
//   - It never writes over an earlier run. Each run gets its own file,
//     named after the moment the run started.

import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

// The three sample newsletters, and the school or district each is from.
// The name is what a parent would pick on the paste form.
export const NEWSLETTERS = [
  { file: "data/maple-grove-elementary.txt", source: "Maple Grove Elementary" },
  { file: "data/ridgeview-middle-school.txt", source: "Ridgeview Middle School" },
  { file: "data/cedar-valley-district.txt", source: "Cedar Valley School District" },
];

// Does one run. Returns { ok, file, callsMade }.
//
// Every input is optional. Left out, the real settings, the real network,
// and the real folder are used. A test passes stand-ins, so it costs nothing.
//   env     the settings to read (the key and the model name)
//   fetchFn the function that makes the web request
//   outDir  the folder the run's file goes in
//   now     the moment the run starts (a Date)
//   print   the function that prints one line
export async function liveRun(options = {}) {
  const env = options.env ?? process.env;
  const realFetch = options.fetchFn ?? fetch;
  const outDir = options.outDir ?? path.join(root, "samples", "live-runs");
  const now = options.now ?? new Date();
  const print = options.print ?? console.log;

  // The key is read here for one reason only: to take it out of anything
  // that is printed or saved, in case the AI service ever sends it back.
  const key = (env.ANTHROPIC_API_KEY ?? "").trim();
  const withoutKey = (text) =>
    key.length >= 8 ? text.split(key).join("[key removed]") : text;
  const say = (line) => print(withoutKey(line));

  // The file for this run, for example run-2027-01-04T09-30-00-000Z.json.
  // The name holds the time to the thousandth of a second, so two runs
  // never share a name.
  const stamp = now.toISOString().replace(/[:.]/g, "-");
  const outFile = path.join(outDir, `run-${stamp}.json`);
  if (existsSync(outFile)) {
    say(`STOPPED before any call: ${outFile} already exists.`);
    return { ok: false, file: null, callsMade: 0 };
  }
  mkdirSync(outDir, { recursive: true });

  // A wrapper around the network. It counts every call, refuses any call
  // beyond one for each newsletter, and keeps what came back.
  let callsMade = 0;
  let lastAnswer = null;
  const countingFetch = async (url, init) => {
    if (callsMade >= NEWSLETTERS.length) {
      throw new Error("call limit reached");
    }
    callsMade += 1;
    lastAnswer = null;
    try {
      const response = await realFetch(url, init);
      const text = await response.text();
      lastAnswer = { status: response.status, text };
      return new Response(text, { status: response.status });
    } catch (error) {
      // Keep only the kind of failure (for example "TimeoutError").
      lastAnswer = { status: null, text: null, failure: String(error?.name ?? "Error") };
      throw error;
    }
  };

  const { extractItems } = await import("../lib/extract.ts");

  // What gets saved. Only the answers go in. The request, which carries
  // the key, is never saved.
  const run = {
    startedAt: now.toISOString(),
    modelAsked: (env.EXTRACTION_MODEL ?? "").trim() || null,
    callsMade: 0,
    finished: false,
    stoppedBecause: null,
    newsletters: [],
  };
  const save = () => {
    run.callsMade = callsMade;
    writeFileSync(outFile, withoutKey(JSON.stringify(run, null, 2)) + "\n");
  };

  for (const { file, source } of NEWSLETTERS) {
    const text = readFileSync(path.join(root, file), "utf8");
    say(`\n=== ${source} (${file})`);

    const callsBefore = callsMade;
    const result = await extractItems(text, source, { env, fetchFn: countingFetch });
    const called = callsMade > callsBefore;

    // The raw reply, as the AI service sent it. Kept as an object when it
    // is JSON, and as plain text when it is not.
    let rawReply = null;
    if (called && lastAnswer && lastAnswer.text !== null) {
      try {
        rawReply = JSON.parse(lastAnswer.text);
      } catch {
        rawReply = lastAnswer.text;
      }
    }

    run.newsletters.push({
      file,
      source,
      called,
      status: called && lastAnswer ? lastAnswer.status : null,
      failure: called && lastAnswer ? (lastAnswer.failure ?? null) : null,
      ok: result.ok,
      error: result.ok ? null : { code: result.error, message: result.message },
      items: result.ok ? result.items : null,
      rawReply,
    });

    if (!result.ok) {
      // Stop here. No retry, and no call for the newsletters that are left.
      run.stoppedBecause = `${source}: ${result.error}: ${result.message}`;
      save();
      say(`ERROR (${result.error}): ${result.message}`);
      if (called && lastAnswer) {
        say(`What came back: status ${lastAnswer.status ?? "none"}${lastAnswer.failure ? `, ${lastAnswer.failure}` : ""}`);
        if (lastAnswer.text !== null) {
          say(lastAnswer.text.slice(0, 2000));
        }
      }
      say(`\nSTOPPED. No further call was made. Calls made in this run: ${callsMade}`);
      say(`Saved: ${path.relative(root, outFile)}`);
      return { ok: false, file: outFile, callsMade };
    }

    // Save after every newsletter, so a paid answer is never lost.
    save();
    say(`${result.items.length} items`);
    for (const item of result.items) {
      const when = `${item.date ?? "no date"}${item.endDate ? ` to ${item.endDate}` : ""}`;
      const time = `${item.startTime ?? "--:--"}${item.endTime ? `-${item.endTime}` : ""}`;
      const who = item.forWhom === "all" ? "all" : `grades ${item.forWhom.join(",")}`;
      const onlyIf = item.onlyIf ? ` | ONLY IF: ${item.onlyIfCondition}` : "";
      const action = item.actionNeeded ? " | action" : "";
      say(`  ${when} | ${time} | ${item.kind} | ${who}${action}${onlyIf} | ${item.title}`);
    }
  }

  run.finished = true;
  save();
  say(`\nDone. Calls made in this run: ${callsMade}`);
  say(`Saved: ${path.relative(root, outFile)}`);
  return { ok: true, file: outFile, callsMade };
}

// Run only when this file is started as a command, not when a test imports it.
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const outcome = await liveRun();
  process.exitCode = outcome.ok ? 0 : 1;
}
