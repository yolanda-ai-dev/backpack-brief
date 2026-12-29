// Make the saved sample results: fill in the items of
// samples/sample-results.json from one saved live run.
//
// This is free. It calls no AI and uses no network. It only reads two
// saved files and writes one.
//
// How to run it, from the project folder (the last part is the saved
// run to use):
//
//   node scripts/make-sample-results.mjs samples/live-runs/<run file>.json
//
// What it does:
//   1. Reads the sample family ("children") and the list of district
//      names ("districtSources") from samples/sample-results.json. Those
//      two parts are typed by hand in that file and are never changed
//      here.
//   2. Reads the items of the saved run named on the command line.
//   3. Runs the plain-code steps on them (duplicates, child tags,
//      conflicts) with joinSteps from lib/joinSteps.ts.
//   4. Writes the result back as "items", and the name of the run as
//      "madeFrom".
//
// This script holds no names, no dates, and no answers.

import { readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const resultsPath = path.join(root, "samples", "sample-results.json");

// Stop with a plain message.
function stop(message) {
  console.error(`Stopped: ${message}`);
  process.exit(1);
}

// The saved run to use, from the command line.
const runArgument = process.argv[2];
if (!runArgument) {
  stop("name the saved run, for example: node scripts/make-sample-results.mjs samples/live-runs/<run file>.json");
}
const runPath = path.resolve(root, runArgument);
const runName = path.relative(root, runPath).split(path.sep).join("/");

// Read the two files.
let results;
let run;
try {
  results = JSON.parse(readFileSync(resultsPath, "utf8"));
} catch (error) {
  stop(`could not read samples/sample-results.json (${error.message})`);
}
try {
  run = JSON.parse(readFileSync(runPath, "utf8"));
} catch (error) {
  stop(`could not read ${runName} (${error.message})`);
}

// The family and the district names must already be in the file.
if (!Array.isArray(results.children) || results.children.length === 0) {
  stop('samples/sample-results.json has no "children" list');
}
if (!Array.isArray(results.districtSources)) {
  stop('samples/sample-results.json has no "districtSources" list');
}

// Only a run that finished cleanly is used.
if (run.finished !== true || !Array.isArray(run.newsletters)) {
  stop(`${runName} is not a finished run`);
}
const rawItems = [];
for (const newsletter of run.newsletters) {
  if (newsletter.ok !== true || !Array.isArray(newsletter.items)) {
    stop(`${runName}: the result for ${newsletter.source} is not usable`);
  }
  rawItems.push(...newsletter.items);
}

// Run the plain-code steps.
const { joinSteps } = await import("../lib/joinSteps.ts");
const items = joinSteps(rawItems, results.children, results.districtSources);

// Write the file. The family and the district names stay as they were.
const output = {
  madeFrom: runName,
  children: results.children,
  districtSources: results.districtSources,
  items,
};
writeFileSync(resultsPath, JSON.stringify(output, null, 2) + "\n");

console.log(`Read ${rawItems.length} items from ${runName}`);
console.log(`Wrote ${items.length} items to samples/sample-results.json`);
