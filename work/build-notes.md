# Build notes

The Builder adds one entry here after each task and each try. Entries are added, never rewritten.

Each entry has: task number, try number, what success was meant to look like, each file changed and why, how to run it, the real output of the check, and notes marked seen, assumed, or open.

Entries start below. (This line replaced the placeholder "No entries yet." on December 28, 2026.)

## Task 1, try 1

Written by the Builder on December 28, 2026.

- **Success was meant to look like:** The folder holds a Next.js app: `package.json`, an `app/` folder with a page that shows "Backpack Brief", and the setup tool's config files. `npm run dev` serves that page at `http://localhost:3000`. `npm run build` finishes with no errors. `npm test` runs Node's built-in test tool and ends with exit code 0 even with no tests. `SPEC.md`, `TEAM.md`, `CLAUDE.md`, and `data/` are not touched by this task, and `.gitignore` keeps all its lines. The proof is the six Done-means checks, run with their real output below.

- **Gate:** The owner's yes for the install is in `work/status.md` under "Approved by the owner" (December 28, 2026, Task 1). Node.js was already installed: `node --version` printed `v24.15.0`, `npm --version` printed `11.12.1`. Nothing else was installed.

- **How it was set up, and why:** The setup tool (`create-next-app` version 16.5.3) was run in a temporary folder outside the project, with its default answers, no git repository, and no install. Then only new files were copied into the project. Reason: the project folder is not empty, and the tool makes its own `.gitignore`. Running it elsewhere meant it could not replace or delete anything here. Before copying, a check confirmed that none of the files already existed in the project.

- **Files created or changed:**
  - `package.json` (new, from the setup tool). One line added by hand: the script `"test": "node --test"`, so `npm test` uses Node's built-in test tool.
  - `package-lock.json` (new, written by `npm install`). It records the exact version of every package.
  - `next.config.ts`, `tsconfig.json`, `eslint.config.mjs` (new, from the setup tool, not edited). Settings for Next.js, TypeScript, and the code checker.
  - `AGENTS.md` (new, from the setup tool, not edited). A note Next.js writes for AI coding tools. Next.js says it puts this file back if it is removed, so it was kept.
  - `app/page.tsx` (new). The tool's demo page was replaced with a short page that shows a heading "Backpack Brief".
  - `app/layout.tsx` (new). The tool's version with the page title changed to "Backpack Brief" and the two Google fonts taken out. Reason: the fonts are downloaded from Google during a build, and the task does not need them.
  - `app/globals.css` (new, from the setup tool). Two lines that pointed at those fonts were removed.
  - `app/favicon.ico` (new, from the setup tool, not edited). The small icon in the browser tab.
  - `work/build-notes.md` (this entry).
  - `work/tasks.md` (only the Status line of Task 1).
  - Not copied from the setup tool: its `.gitignore` (the project's own file already covers every line that matters: `node_modules/`, `.next/`, `out/`, `build/`, `coverage/`, `.vercel/`, `*.tsbuildinfo`, `next-env.d.ts`, `*.pem`, `.DS_Store`, and the env lines), its `README.md`, and five demo pictures in `public/` that the new page does not use.
  - Made by the tools and ignored by Git, so they are not saved: `node_modules/`, `.next/`, `next-env.d.ts`.
  - `.gitignore` was not changed. No `.env.local` was created.

- **Packages in `package.json`** (all listed by the setup tool; none added by hand). Installed versions are from `npm ls --depth=0`:

  | Package | In `package.json` | Installed |
  |---|---|---|
  | next | 16.5.3 | 16.5.3 |
  | react | 19.3.1 | 19.3.1 |
  | react-dom | 19.3.1 | 19.3.1 |
  | @tailwindcss/turbopack | 4.3.3 | 4.3.3 |
  | tailwindcss | 4.3.3 | 4.3.3 |
  | typescript | ^5 | 5.9.3 |
  | eslint | ^10 | 10.17.0 |
  | eslint-config-next | 16.5.3 | 16.5.3 |
  | @types/node | ^20 | 20.19.43 |
  | @types/react | ^19 | 19.3.4 |
  | @types/react-dom | ^19 | 19.3.0 |

  `npm install` printed: `added 354 packages, and audited 355 packages in 13s` and `found 0 vulnerabilities`. The 354 are these 11 plus the packages they need.

- **How to try it:**
  1. Open the Terminal and go to the project folder: `cd ~/Documents/backpack-brief`
  2. Type `npm run dev` and wait for the line that says `Ready`.
  3. Open `http://localhost:3000` in a browser. The page shows the heading "Backpack Brief".
  4. Go back to the Terminal and press Control and C together to stop it.
  5. Type `npm run build`. It ends with a small table of routes and no error.
  6. Type `npm test`. It prints `tests 0` and `fail 0`.

- **Output of the checks:**

  **Check 1. `npm run dev` starts, and the page shows "Backpack Brief": YES.**

  ```
  > backpack-brief@0.1.0 dev
  > next dev

  ▲ Next.js 16.5.3 (Turbopack)
  - Local:         http://localhost:3000
  - Network:       http://10.0.0.227:3000
  ✓ Ready in 120ms
  ✓ Running next.config.ts took 1530ms
  - Cache Components enabled
  - Partial Prefetching enabled

   GET / 200 in 135ms (next.js: 81ms, application-code: 55ms)
  --- curl
  HTTP status: 200
  --- count of 'Backpack Brief' in reply:
         4
  <h1 class="text-2xl font-semibold">Backpack Brief</h1>
  ```

  The dev server was then stopped by its process ids (30623, 30642, 30643, all from the one command the Builder started). After stopping:

  ```
  --- listener on 3000:
  lsof exit: 1 (1 means nothing is listening)
  curl status: 000
  curl exit: 7
  ```

  **Check 2. `npm run build` finishes with no errors: YES.**

  ```
  > backpack-brief@0.1.0 build
  > next build

  ▲ Next.js 16.5.3 (Turbopack)
  ✓ Running next.config.ts took 10ms
  - Cache Components enabled
  - Partial Prefetching enabled

    Creating an optimized production build ...
  ✓ Compiled successfully in 595ms
    Running TypeScript ...
    Finished TypeScript in 529ms ...
    Collecting page data using 5 workers ...
  ✓ Generating static pages using 5 workers (4/4) in 66ms
    Finalizing page optimization ...

  Route (app)
  ┌ ○ /
  └ ○ /_not-found

  ○  (Static)  prerendered as static content

  build exit code: 0
  ```

  **Check 3. `npm test` runs and ends without an error, with no tests yet: YES.** Run after the build, so the `.next/` folder was present.

  ```
  > backpack-brief@0.1.0 test
  > node --test

  ℹ tests 0
  ℹ suites 0
  ℹ pass 0
  ℹ fail 0
  ℹ cancelled 0
  ℹ skipped 0
  ℹ todo 0
  ℹ duration_ms 5.899125
  npm test exit code: 0
  ```

  **Check 4. `git status` shows no change to `SPEC.md`, `TEAM.md`, `CLAUDE.md`, or anything in `data/`: NO by the letter, because of `TEAM.md`. YES for `SPEC.md`, `CLAUDE.md`, and `data/`.** See "Open" below. The `TEAM.md` change was already there before this job started, and this job did not touch the file.

  ```
  ===== git status --short
   M TEAM.md
   M work/status.md
  ?? .claude/agents/builder.md
  ?? AGENTS.md
  ?? app/
  ?? eslint.config.mjs
  ?? next.config.ts
  ?? package-lock.json
  ?? package.json
  ?? tsconfig.json
  ===== git status for protected files
   M TEAM.md
  (end)
  ===== git diff --stat HEAD for protected files
   TEAM.md | 2 +-
   1 file changed, 1 insertion(+), 1 deletion(-)
  (end)
  ```

  The one changed line in `TEAM.md` (from `git diff HEAD -- TEAM.md`) is the Builder's "Allowed" line, which gained this sentence: `In work/tasks.md, change only the Status line of its own task, to "ready for testing" or "not done"; only the team lead sets "done", after a pass.` That is the change `work/status.md` records as approved by the owner on December 28, 2026.

  Checksums taken after the install and before the dev server and build ran, and again after all checks. They are the same:

  ```
  e3e6955eb8a020f75664912eea7fbe463aa62768  CLAUDE.md
  0f7be923eb4d7825dd7cfdf6a681d7295a7ce183  SPEC.md
  f33934c6d05054e98a596d2a059154ce61b34a7d  TEAM.md
  617366dfa3459e85369c57b66c727e3783b2f901  .gitignore
  ```

  **Check 5. `.gitignore` still holds its lines for `.env.*` and `data/*`: YES.**

  ```
  ===== .gitignore: lines that mention env or data
  5:.env
  6:.env.*
  8:!.env.example
  22:# --- Sample data: only the four made-up files are allowed ---
  23:# Everything in data/ is ignored, so a real newsletter is never uploaded by mistake.
  24:data/*
  25:!data/README.md
  26:!data/maple-grove-elementary.txt
  27:!data/ridgeview-middle-school.txt
  28:!data/cedar-valley-district.txt
  39:next-env.d.ts
  ===== .gitignore changed since last commit?
  (end, empty means unchanged)
  ```

  **Check 6. No file named `.env.local` is tracked by Git: YES.**

  ```
  ===== tracked files with env in the name
  grep exit: 1 (1 means none found)
  ===== files in the project folder with env in the name (not node_modules, not .next)
  ./next-env.d.ts
  (end)
  ```

  **Extra, not in the Done means.** `npm run lint` printed no problems and `lint exit code: 0`. A search for a nested git folder found only `./.git`. `git check-ignore` confirmed that `node_modules`, `.next`, and `next-env.d.ts` are ignored by lines 31, 32, and 39 of `.gitignore`.

- **Seen:**
  - `node --version` printed `v24.15.0`.
  - Port 3000 was free before the dev server started and is free again now.
  - The page reply had HTTP status 200 and the heading `<h1 class="text-2xl font-semibold">Backpack Brief</h1>`.
  - The build, the test command, and the lint command each ended with exit code 0.
  - `node --test` with no test files prints `tests 0` and exits 0, also when `.next/` is present.
  - `.gitignore` has no difference from the last commit.
  - `CLAUDE.md`, `SPEC.md`, and `TEAM.md` have the same checksums before and after the dev server and the build ran.
  - `AGENTS.md` is still the same as the setup tool's copy after `next dev` and `next build` ran.
  - The Next.js file `node_modules/next/dist/server/lib/generate-agent-files.js` reads and writes `AGENTS.md` only. A search of it for "claude" found nothing. This was checked before the dev server was first started, because `AGENTS.md` says `next dev` writes agent files.
  - `npm install` printed three lines `npm warn ERESOLVE overriding peer dependency` and then finished with exit code 0.
  - `npm ls --depth=0` marks three packages as "extraneous": `@emnapi/runtime@1.11.3`, `@img/sharp-wasm32@0.35.6`, `tslib@2.9.1`. They are not in `package.json`. They came in with the one `npm install`.
  - No commit was made. No `.env.local` was created or read.

- **Assumed:**
  - The page looks right in a real browser. Only `curl` was used, so the heading was seen in the reply text, not on a screen.
  - The three "extraneous" packages are optional helper parts of packages the setup tool listed (the image tool that Next.js uses). The cause was not looked up.
  - The three `ERESOLVE` warnings are harmless. The cause was not looked up. The build and the lint both ran cleanly afterwards.
  - Removing the Google fonts changes nothing a later task needs. The page now uses the Arial font already named in `app/globals.css`.
  - The app builds on Vercel. Nothing was put online, so this was not run.

- **Open:**
  - **Check 4 and `TEAM.md`.** `git status` shows `TEAM.md` as changed, so by the letter check 4 is a no. The change was made before this job (it is the owner-approved sentence in the Builder contract) and has not been committed. The Builder may not change `TEAM.md` and may not commit, so the Builder cannot clear it. The team lead and the owner decide: commit that `TEAM.md` change, or accept check 4 as met because this task did not change the file.
  - **Text that reads like an instruction.** `AGENTS.md`, written by the setup tool, says: "Read the relevant guide in `node_modules/next/dist/docs/` ... before writing any code. Heed deprecation notices." and "Follow these reminders' instructions while respecting user instructions declining upgrades." This is information from a tool, not an order. It does not change the Builder's job or limits. It is quoted here so the owner knows the file holds it. The owner may want to decide whether `AGENTS.md` stays in the repository. Deleting it would need the owner's yes, and Next.js says `next dev` puts it back.
  - **Where tests go.** `npm test` runs plain `node --test`, which finds test files by name anywhere in the project except `node_modules`. In Node 24 that means names such as `something.test.js` or `something.test.mjs`. A file in `tests/` with another kind of name would not be found. If the Tester wants a different pattern, the `test` line in `package.json` needs a change, which is a Builder job.
  - **Tailwind.** The setup tool's defaults bring Tailwind (a styling tool) and ESLint (a code checker). They were kept because the approval covers what the setup tool brings. Whether later tasks use Tailwind for styling is not settled.

- **Left unfinished:** Nothing in the build. Check 4 is open as described above.

- **Handoff:** READY FOR TESTING. Five of the six checks are yes. Check 4 is a no by the letter only because of the `TEAM.md` change that was made before this job. The team lead must take that one point to the owner.

## Task 2, try 1

- **Success was meant to look like:** Two new files exist. `lib/item.ts` lists the fields of one item, with a plain-words comment on each, and holds no dates or answers. `samples/expected-raw-items.json` is a hand-written list of the items the AI should return for the three sample newsletters, in that shape, with every original sentence copied word for word from its newsletter. The proof is a check that reads both files and the three newsletters and answers each of the task's Done-means lines with yes or no, plus checksums showing `data/` did not change. No other file changes, except this entry and Task 2's Status line.

- **Files created or changed:**
  - `lib/item.ts` (new, and the `lib/` folder is new): the item shape. The fields are `id`, `title`, `date`, `endDate`, `startTime`, `endTime`, `kind`, `actionNeeded`, `source`, `forWhom`, `onlyIf`, `onlyIfCondition`, `originalSentence`. It is a description only. It has no code that runs.
  - `samples/expected-raw-items.json` (new, and the `samples/` folder is new): 27 items written by hand. 9 from Maple Grove Elementary, 11 from Ridgeview Middle School, 7 from Cedar Valley School District. The owner's written yes of December 28, 2026 covers typing answers into this one file.
  - `work/build-notes.md`: this entry.
  - `work/tasks.md`: Task 2's Status line only, set to "ready for testing".
  - Not in the project: a check script and two log files in the session's scratch folder. They are not part of the handoff.

- **How the fields are written** (so the Tester and later tasks can read the file):
  - Dates are like `2027-01-14`. Times are 24-hour, like `18:30`. "None" is written as `null`.
  - `kind` is `"event"`, `"deadline"`, or `"reminder"`.
  - `forWhom` is `"all"`, or a list of grades as text: `"K"` for kindergarten, `"1"` to `"12"`.
  - `onlyIf` is `true` or `false`. `onlyIfCondition` holds the condition text, or `null`.
  - The file is one plain list. Ids are like `maple-04`, `ridgeview-06`, `district-02`.

- **How to try it:**
  1. Open `lib/item.ts` and read the field list against the first Done-means line.
  2. Open `samples/expected-raw-items.json`. Search for `2027-01-20`. There should be no match.
  3. Pick any `originalSentence`, copy it, and search for it in the newsletter named by that item's `source` (in `data/`). It should be found exactly.
  4. Run `npm test`, `npm run build`, and `npm run dev`, then open `http://localhost:3000`. The page still says "Backpack Brief". Stop the dev server with Control-C.

- **Output of the checks:**

  The Builder's own check, one line per Done-means line (lines 1 to 11). It read the two new files and the three newsletters:

  ```
  yes  line 1: fields missing from lib/item.ts: [] ; items with other keys: [] ; kinds ok: true ; value types ok: true ; 27 items, 27 different ids
  yes  line 2: {"Maple Grove Elementary":9,"Ridgeview Middle School":11,"Cedar Valley School District":7}
  yes  line 3: maple-04 "Early release" date=2027-01-13 end=null 12:15-null kind=event action=false for="all" onlyIf=false source=Maple Grove Elementary | district-02 "Early release for elementary schools" date=2027-01-13 end=null null-null kind=event action=false for=["K","1","2","3","4","5"] onlyIf=false source=Cedar Valley School District
  yes  line 4: maple-01 "Spirit Day" date=2027-01-08 end=null null-null kind=event action=false for="all" onlyIf=false source=Maple Grove Elementary | ridgeview-09 "Report cards go home" date=2027-01-22 end=null null-null kind=event action=false for="all" onlyIf=false source=Ridgeview Middle School
  yes  line 5: ridgeview-06 "Science Fair" date=2027-01-21 end=null 17:00-19:00 kind=event action=false for="all" onlyIf=false source=Ridgeview Middle School ; items dated 2027-01-20: []
  yes  line 6: district-05 "Snow make-up day" date=2027-02-12 end=null null-null kind=event action=false for="all" onlyIf=true source=Cedar Valley School District condition="a snow day is used this month" ; all only-if items: [district-05]
  yes  line 7: maple-09 "Sneakers on PE days" date=null end=null null-null kind=reminder action=false for="all" onlyIf=false source=Maple Grove Elementary
  yes  line 8: maple-06 "3rd grade field trip to the Science Discovery Museum" date=2027-01-22 end=null null-null kind=event action=false for=["3"] onlyIf=false source=Maple Grove Elementary | maple-07 "Permission slip and $8" date=2027-01-15 end=null null-null kind=deadline action=true for=["3"] onlyIf=false source=Maple Grove Elementary
  yes  line 9: maple-05 "Family Math Night" date=2027-01-14 end=null 18:00-19:30 kind=event action=false for="all" onlyIf=false source=Maple Grove Elementary | ridgeview-04 "Winter Band Concert" date=2027-01-14 end=null 18:30-null kind=event action=false for="all" onlyIf=false source=Ridgeview Middle School
  yes  line 10: ridgeview-11 "High School Information Night" date=2027-01-26 end=null 18:00-null kind=event action=false for=["8"] onlyIf=false source=Ridgeview Middle School | district-07 "Kindergarten registration opens" date=2027-02-01 end=null null-null kind=event action=false for=["K"] onlyIf=false source=Cedar Valley School District
  yes  line 11: 27 of 27 sentences found in their own newsletter ; not found: []
  ALL LINES 1 TO 11: yes
  check exit: 0
  ```

  Line 12 (nothing in `data/` was changed). Checksums of the four `data/` files, `SPEC.md`, `TEAM.md`, and `CLAUDE.md` were saved before any change and compared after the build and the dev server ran. `git status --short` followed:

  ```
  checksums same as before
   M work/status.md
  ?? lib/
  ?? samples/
  ```

  (`work/status.md` was already changed before this job started. The Builder did not write it.)

  The app still works:

  ```
  tsc exit: 0
  ℹ tests 7
  ℹ pass 7
  ℹ fail 0
  lint exit: 0
  build exit: 0
  port 3000 free
  http status: 200
  <h1 class="text-2xl font-semibold">Backpack Brief</h1>
  port 3000 free
  no next process running
  ```

  Git will keep the new files: `git check-ignore -v samples/expected-raw-items.json lib/item.ts` printed nothing and ended with exit code 1, which means neither is ignored.

- **Seen:**
  - All eleven lines of the check printed "yes", and the check ended with exit code 0.
  - Every one of the 27 original sentences is found exactly in the newsletter its `source` names.
  - No item has `date` or `endDate` equal to `2027-01-20`.
  - The checksums of the `data/` files, `SPEC.md`, `TEAM.md`, and `CLAUDE.md` are the same before and after.
  - The type check, the 7 existing tests, the lint, and the build each ended with exit code 0. The dev server answered with status 200 and the heading "Backpack Brief". It was stopped, and port 3000 is free again.
  - No package was installed. No AI call was made. No `.env` file was read. No commit was made.

- **Assumed** (choices made by hand in the data file; none is covered by a Done-means line, and each can be changed):
  - **"Elementary" means kindergarten to 5th grade.** The district sentence says "Elementary schools release early" and names no grades. The shape allows only "all" or a list of grades, so `district-02` has `forWhom` K to 5. The newsletters do not say which grades Cedar Valley's elementary schools hold. If 6th grade is elementary there, this is wrong.
  - **The 12:15 PM dismissal is stored as the start time** of the Maple Grove early release, because the shape has no other place for a time.
  - **"Sneakers on PE days" has action needed set to no,** so that it is a reminder only and not also a to-do.
  - **The family survey has action needed set to yes.** The newsletter only says it "closes January 22".
  - **The lost and found item is an event with no action.**
  - **The "regular full day" item at Ridgeview is kind "event",** because it has a date and the three kinds have no better fit.
  - **Labels at the start of a sentence are kept** ("Early release:", "Correction:", "8th grade:"), except for the field trip paragraph. There the label "3rd grade field trip:" is left off, because Task 13 quotes that sentence without it, and the permission slip sentence is the second sentence of the same paragraph.
  - A real AI reply will not match this file word for word. Titles and small choices will differ.

- **Open:**
  - **The band arrival time could make a second conflict.** `ridgeview-05` ("Band students arrive by 5:45 PM in black bottoms and a white shirt.") is written with no start time. The time is in its title and sentence only. Reason: under the owner's conflict rule (Question 2, Option A), a start time of 17:45 with a one-hour length would overlap Family Math Night at 18:00, and Task 14 says no other item may show a conflict flag. The live AI may well return 17:45 as a start time for this item. That would show up in Tasks 4, 7, or 14. The team lead may want to ask the owner now how an "arrive by" time should be handled.
  - **The sports physical has no date.** `ridgeview-02` is a reminder with no date and action needed set to yes, because the newsletter gives no date for it ("before a student can try out"). So the Reminders section will hold two items, not only "Sneakers on PE days", and the to-do list will hold one item with no due date. The other reading is a deadline on January 11, the first tryout day.
  - **Band students and basketball tryouts are groups, not grades.** The shape has no way to say "band students only", so both are `forWhom` "all" and will get Ava's tag.
  - **One district sentence has no item:** "Middle and high schools follow a regular schedule." It was left out to keep the file small. A live AI may return it as its own January 13 item, which would be a second thing for the duplicate step to handle.
  - **The two early release items have different titles** ("Early release" and "Early release for elementary schools") and different `forWhom`. Task 5 has to match them anyway, and keep the 12:15 time.
  - **The several-day item.** Basketball tryouts has `date` 2027-01-11 and `endDate` 2027-01-13, as the plan's "Not known" table says. How it looks on screen is still not settled.

- **Left unfinished:** Nothing.

- **Handoff:** READY FOR TESTING
