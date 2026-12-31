# Tasks

# Plan v1

Written by the Planner on December 28, 2026, from `SPEC.md`, `TEAM.md`, `CLAUDE.md`, and `data/README.md`.

**Goal:** Build a web app where a parent pastes school and district newsletters, and the app pulls out every date and action item into one weekly view with a to-do list, a color tag for each child, and a flag where two schools clash.

## What the project folder holds today

- Ready: `SPEC.md`, `TEAM.md`, `CLAUDE.md`, `.gitignore`, the three sample newsletters and the answer key in `data/`, and the `work/` files.
- Not there yet: any app code, any `package.json`, any `tests/` folder, any `.env.local`.
- "Approved by the owner" in `work/status.md` says "Nothing yet". So no package may be installed and no paid AI call may be made until the team lead writes a yes there.

## What the spec already answers

Nothing in this list needs to be asked again.

- **Tools:** Next.js for the app, Vercel (free plan) to put it online, browser storage for the items, no database, GitHub for the code.
- **Who does what:** The AI only reads the newsletter and returns a list of items. Plain code removes duplicates, flags conflicts, and matches grades to children.
- **Model:** Start with the stronger model until all nine traps pass. Then test the cheaper model. The owner decides which to keep.
- **Cost safety:** The sample button never calls the AI. Pasting needs the owner's passcode, and the server checks it before calling the AI. Pasted text has a size limit. The API key lives only in `.env.local` and in Vercel's private settings.
- **The note next to the passcode box, word for word:** "Pasting is limited to the owner. Click Load sample newsletters to see how it works."
- **The sample button** loads results saved ahead of time and opens on the week of January 11, 2027. January 11, 2027 is a Monday, so the plan treats a week as Monday to Sunday.
- **Storage:** Each device keeps its own list. The phone and the computer do not share.
- **The sample family** (from `data/README.md`): Lily, 3rd grade, Maple Grove Elementary. Ava, 7th grade, Ridgeview Middle School. District: Cedar Valley School District.
- **The measure of extraction:** the nine traps in `data/README.md`. Nobody changes them to fit the app.
- **If time runs short:** relax the phone check first. Conflict flags are the last thing to simplify.
- **Left out of version 1:** same list on phone and computer, a review screen, a "due soon" highlight, reading a photo, "add to calendar", reading the inbox, repeating events, sharing between parents, other languages, messages sent by the app, accounts with login.

## Open questions

Three questions. Each one changes the tasks named beside it. Tasks 1 to 5 do not depend on any of them and can start once the owner says yes to the plan. The tasks named below wait for the answer. Each question comes with a reading the owner can simply confirm. The checks in the waiting tasks are written for that reading. If the owner answers differently, the Planner writes Plan v2.

**Question 1. How are items tagged and shown when they are for all children, or for none of them?** (Changes Tasks 6, 13, 15, 19.)

The spec's check 3 says every item has a child tag. Two kinds of item do not fit that neatly. "No school on January 18" from the district is for every child. "8th grade High School Information Night" is for neither Lily nor Ava. And the spec says the parent "picks its school" when pasting, but the district newsletter has no school.

I think you mean this. Is that right?

- An item for a whole school gets the tag of each child at that school. An item for the whole district gets every child's tag, so "No school on January 18" shows both Lily's and Ava's tags.
- The school picker on the paste form lists each school from the family list, plus one more choice: "District (all schools)".
- An item for a grade no child is in stays visible on its date, greyed out, with the label "Not applicable" and no child tag. It never goes in the to-do list and never counts toward a conflict.

**Question 2. What exactly counts as a conflict?** (Changes Tasks 7 and 14.)

The spec says "clashes between schools are flagged", and the answer key gives one: January 14. Plain code needs one exact rule. Two options:

- **Option A, clock times overlap.** Two items conflict when they are on the same date, belong to different children at different schools, both have a start time, and their times overlap. An item with no end time counts as lasting one hour. Reason for: it is precise, and it does not flag January 13, where Lily's 12:15 PM dismissal and Ava's 3:15 PM tryouts are both in the afternoon but do not overlap.
- **Option B, same evening.** Two items conflict when they are on the same date, belong to different children at different schools, and both start at 5:00 PM or later. Reason for: simpler to explain. Reason against: it misses daytime clashes.

Both options flag January 14 and flag nothing else in the three samples. The checks in Tasks 7 and 14 hold for either. Which one do you want? (If Option A, is one hour right for an item with no end time?)

**Question 3. Does "Clear the app" also remove the list of children?** (Changes Tasks 17 and 19, and the owner's checks 6 and 8.)

The spec says the button "removes everything". Two options:

- **Option A, remove everything:** items, checkmarks, and the children. This is the plain reading of the spec. It means that in checks 6 and 8 you type Lily and Ava in again after clearing, before you paste.
- **Option B, keep the children:** remove items and checkmarks only. Checks 6 and 8 are quicker, but "everything" is no longer quite true.

Either way, I think the paste form should refuse to run while the family list is empty and show "Add your children first", because without children there is nothing to tag. Is that right?

## Not known

These are gaps the spec does not fill. None is big enough to be one of the three questions. Each is written into its task as "not known", so the team lead can ask the owner at the gate for that task. Nothing below has been guessed.

| Not known | Where it matters |
|---|---|
| Whether Node.js is already installed on this computer (not checked; the Planner cannot run commands) | Task 1 |
| Which test tool to use. Node's built-in one needs no install. Any other is a package and needs the owner's yes | Task 1 |
| The exact names of the "stronger" and "cheaper" models | Tasks 4 and 20 |
| How many live runs the owner approves | Tasks 4, 19, 20 |
| The size limit for pasted text, in characters. For scale, each sample newsletter is under 1,000 characters | Task 18 |
| The two colors for Lily and Ava in the saved samples. The plan only checks that they differ and are readable | Task 8 |
| How an item that runs over several days shows ("Basketball tryouts run January 11 to 13"). The answer key is silent. The plan gives the item a start date and an end date and has no check on how it looks | Tasks 2, 11 |
| Whether the to-do list shows every week's action items or only the week on screen. The plan builds one list of all action items, soonest first, and has no check that depends on this | Task 16 |
| Where the "only if" item sits. The spec says it shows as "only if, not as a firm date". The plan shows it on February 12 with an "Only if" label and its condition. The owner may prefer the Reminders section | Task 15 |

## Notes for the Builder and the Tester

- **Folders.** Plain code goes in `lib/`. Saved results go in `samples/`. Do not put anything in `data/`: nobody may change it, and `.gitignore` drops every file there except the four that exist.
- **File names.** `.gitignore` drops any file whose name contains `secret`, `password`, `apikey`, `api-key`, or `api_key`. Do not use those words in a file name, or the file will silently never be committed.
- **Settings names.** `ANTHROPIC_API_KEY` (the key), `PASTE_PASSCODE` (the owner's passcode), `EXTRACTION_MODEL` (the model name), `MAX_PASTE_CHARS` (the size limit). The owner types the real values into `.env.local`. No agent asks for them in chat.
- **Dates** are written as `2027-01-14` in saved files. Times are written as 24-hour clock, for example `18:30`.
- **Free and paid.** Every check is free unless the task says "Needs the owner's yes first".

## The tasks

### Task 1: Set up the Next.js project

- **Goal:** Create an empty Next.js app in this folder with a page that says "Backpack Brief" and a command that runs tests.
- **Spec feature:** Tech choices (Next.js). Needed by every feature.
- **Done means:**
  - `npm run dev` starts, and the page at `http://localhost:3000` shows the words "Backpack Brief". Yes or no.
  - `npm run build` finishes with no errors. Yes or no.
  - `npm test` runs and ends without an error, even with no tests yet. Yes or no.
  - `git status` shows no change to `SPEC.md`, `TEAM.md`, `CLAUDE.md`, or anything in `data/`. Yes or no.
  - `.gitignore` still holds its lines for `.env.*` and `data/*`. Yes or no.
  - No file named `.env.local` is tracked by Git. Yes or no.
- **Trap affected:** None.
- **Depends on:** Nothing.
- **Needs the owner's yes first:** Yes. Installing Next.js and the packages it brings. Installing Node.js too, if it is not on this computer (not known). A test tool package, if one is used (Node's built-in test tool needs no install). Note for the Builder: the setup tool may refuse a folder that is not empty, or may try to replace `.gitignore`. Do not let it replace or delete any existing file.
- **Status:** done

### Task 2: Item shape and the hand-written expected results

- **Goal:** Write down the fields one item has, and write by hand the list of items the AI should return for the three sample newsletters, saved as `samples/expected-raw-items.json`.
- **Spec feature:** Paste and extract (the shape of what extraction returns). Also what makes the plain code testable for free.
- **Done means:**
  - One file in `lib/` lists the fields of an item: id, title, date (or none), end date (or none), start time (or none), end time (or none), kind (event, deadline, or reminder), action needed (yes or no), source (the school or district name), who it is for (all, or a list of grades), only-if (yes or no) with the condition text, and the original sentence. Yes or no.
  - `samples/expected-raw-items.json` holds items from all three sources: Maple Grove Elementary, Ridgeview Middle School, Cedar Valley School District. Yes or no.
  - The early release on 2027-01-13 is in the file twice, once from Maple Grove Elementary and once from the district. This is on purpose: Task 5 removes the duplicate. Yes or no.
  - Spirit Day is dated 2027-01-08. Report cards are dated 2027-01-22. Yes or no.
  - The Science Fair is dated 2027-01-21, and no item in the file is dated 2027-01-20. Yes or no.
  - The February 12 snow make-up day has only-if set to yes. Yes or no.
  - "Sneakers on PE days" has no date and kind "reminder". Yes or no.
  - The field trip is one item dated 2027-01-22. The permission slip and $8 is a separate item dated 2027-01-15 with action needed set to yes. Yes or no.
  - Family Math Night is 2027-01-14, 18:00 to 19:30. The Winter Band Concert is 2027-01-14, start 18:30. Yes or no.
  - High School Information Night is for grade 8. Kindergarten registration is for kindergarten. Yes or no.
  - Every item's original sentence is found word for word in the newsletter it came from. Yes or no.
  - Nothing in `data/` was changed. Yes or no.
- **Trap affected:** All nine. This file is the stand-in for the AI in the free tests.
- **Depends on:** Task 1.
- **Needs the owner's yes first:** No.
- **Status:** done

### Task 3: The extraction code, without a live call

- **Goal:** Write the server-side function that takes newsletter text and its source name, asks the AI model for a list of items, and checks the reply has the shape from Task 2.
- **Spec feature:** Paste and extract.
- **Done means:**
  - Given a saved example reply (no network), the function returns items in the Task 2 shape. Yes or no.
  - Given a broken reply (not a list, or an item with no title), the function returns a clear error and does not crash. Yes or no.
  - With `ANTHROPIC_API_KEY` not set, the function returns a clear "key is missing" error and makes no network call. Yes or no.
  - The model name comes from the `EXTRACTION_MODEL` setting, not from a name typed into the code. Yes or no.
  - A search of the code finds no API key and no passcode. Yes or no.
  - The function can only run on the server. No browser code imports it. Yes or no.
- **Trap affected:** None directly. It carries traps 4, 5, 7, 8, and 9, which Task 4 tests.
- **Depends on:** Task 2.
- **Needs the owner's yes first:** Only if the Builder wants the AI company's helper package. A plain web request needs no install. No paid call is made in this task.
- **Status:** done

### Task 4: First live extraction run on the three samples

- **Goal:** Add a command that sends the three sample newsletters to the stronger model, one at a time, and saves what comes back for each run in `samples/live-runs/`.
- **Spec feature:** Paste and extract. Done means check 8 (the nine traps). This is the hardest part, proved early.
- **Done means:** Each check must be yes in every run the owner approved. One wrong run is a no.
  - Each run's raw result is saved as its own file in `samples/live-runs/`. Yes or no.
  - Trap 4: Spirit Day is dated 2027-01-08, and report cards are dated 2027-01-22. Yes or no.
  - Trap 5: The Science Fair is dated 2027-01-21, and no item is dated 2027-01-20. Yes or no.
  - Trap 7: The February 12 snow make-up day has only-if set to yes, with its condition. Yes or no.
  - Trap 8: "Sneakers on PE days" has no date and kind "reminder". Yes or no.
  - Trap 9: The field trip is dated 2027-01-22. The permission slip and $8 is a separate item dated 2027-01-15. Yes or no.
  - For trap 1: Family Math Night is 2027-01-14 starting 18:00, and the Winter Band Concert is 2027-01-14 starting 18:30. Yes or no.
  - For trap 2: the January 13 early release comes back from both the Maple Grove newsletter and the district newsletter. Yes or no.
  - For trap 3: the Maple Grove early release has the time 12:15, and the Ridgeview result has a January 13 item saying it is a regular full day. Yes or no.
  - For trap 6: High School Information Night is for grade 8, and kindergarten registration is for kindergarten. Yes or no.
  - Every item's original sentence is found word for word in the newsletter it came from. Yes or no.
  - The saved files and the build notes hold no API key. Yes or no.
- **Trap affected:** 4 Relative dates, 5 Correction, 7 Conditional, 8 No date, 9 Deadline apart from event. It also checks that the AI returns what traps 1, 2, 3, and 6 need. Those four are finished by plain code in Tasks 5 to 8.
- **Depends on:** Task 3.
- **Needs the owner's yes first:** Yes. Paid AI calls: the owner approves the number of runs (not known) and names the stronger model (not known). The owner also puts the key in `.env.local` and sets the monthly spend limit in the AI account. Without a written yes, the Builder and the Tester write `BLOCKED` and do not run this.
- **Status:** done

### Task 5: Remove duplicates

- **Goal:** Write a plain-code function that takes a list of items and returns it with items that describe the same thing on the same date merged into one.
- **Spec feature:** Paste and extract (the plain-code step after the AI).
- **Done means:**
  - Run on `samples/expected-raw-items.json`, the January 13 early release appears once. Yes or no.
  - The one item kept still has the 12:15 dismissal time and an original sentence. Yes or no.
  - Family Math Night and the Winter Band Concert are both still in the list. They share a date but are different events. Yes or no.
  - The field trip (2027-01-22) and the permission slip (2027-01-15) are both still in the list. Yes or no.
  - Running the function twice on the same list gives the same result both times. Yes or no.
  - The function makes no network call. Yes or no.
- **Trap affected:** 2 Duplicate.
- **Depends on:** Task 2.
- **Needs the owner's yes first:** No.
- **Status:** done

### Task 6: Match grades to children

- **Goal:** Write a plain-code function that takes the items and the family list and gives each item its child tags, or marks it not applicable.
- **Spec feature:** Child tags. Done means checks 3 and 8.
- **Done means:** Using the sample family (Lily, 3rd grade, Maple Grove Elementary; Ava, 7th grade, Ridgeview Middle School):
  - The January 13 early release is tagged Lily and not Ava. Yes or no.
  - The January 13 "regular full day" item is tagged Ava and not Lily. Yes or no.
  - The 3rd grade field trip is tagged Lily. The 7th grade immunization records item is tagged Ava. Yes or no.
  - High School Information Night (8th grade) is marked not applicable and has no child tag. Yes or no.
  - Kindergarten registration is marked not applicable and has no child tag. Yes or no.
  - "No school on January 18" from the district is tagged both Lily and Ava. (Waits for Question 1.) Yes or no.
  - With a family of one child, Ava only, every Maple Grove item has no tag for Ava. Yes or no.
  - The function makes no network call. Yes or no.
- **Trap affected:** 3 Different days, 6 Not for these children.
- **Depends on:** Task 2, and the owner's answer to Question 1.
- **Needs the owner's yes first:** No.
- **Status:** done

### Task 7: Find conflicts

- **Goal:** Write a plain-code function that marks the items that clash between schools, using the rule the owner picks in Question 2.
- **Spec feature:** Conflict flags. Done means checks 4 and 8.
- **Done means:** Run on the expected results after Tasks 5 and 6:
  - Family Math Night and the Winter Band Concert on 2027-01-14 are each marked as in conflict with the other. Yes or no.
  - No item on any other date is marked as a conflict. Yes or no.
  - An item marked not applicable is never part of a conflict. Yes or no.
  - The only-if item (February 12) is never part of a conflict. Yes or no.
  - With a family of one child, no conflict is marked at all. Yes or no.
  - The function makes no network call. Yes or no.
- **Trap affected:** 1 Conflict.
- **Depends on:** Tasks 5 and 6, and the owner's answer to Question 2.
- **Needs the owner's yes first:** No.
- **Status:** done

### Task 8: Join the plain-code steps and save the sample results

- **Goal:** Write one function that runs duplicates, grade matching, and conflicts in order, and save `samples/sample-results.json` holding the sample family and the items from one live run that passes all nine traps.
- **Spec feature:** "Load sample newsletters" button (the saved results). Done means check 8.
- **Done means:** Each trap check must be yes for `samples/expected-raw-items.json` and for every saved run in `samples/live-runs/`.
  - Trap 1: Family Math Night and the Winter Band Concert are flagged on January 14. Yes or no.
  - Trap 2: The January 13 early release appears once. Yes or no.
  - Trap 3: On January 13, Lily is dismissed at 12:15 PM and Ava has a full day. Yes or no.
  - Trap 4: "This Friday" is January 8. "The following Friday" is January 22. Yes or no.
  - Trap 5: The Science Fair is on January 21 only, never January 20. Yes or no.
  - Trap 6: High School Information Night and kindergarten registration are marked not applicable. Yes or no.
  - Trap 7: The February 12 snow make-up day is marked only-if. Yes or no.
  - Trap 8: "Sneakers on PE days" is a reminder with no date. Yes or no.
  - Trap 9: The field trip is January 22. The permission slip and $8 are due January 15. Yes or no.
  - `samples/sample-results.json` holds Lily (3rd grade, Maple Grove Elementary) and Ava (7th grade, Ridgeview Middle School) with two different colors. Yes or no.
  - The items in `samples/sample-results.json` come from a saved live run, and the build notes name which one. Yes or no.
  - No paid call is made in this task. Yes or no.
- **Trap affected:** All nine.
- **Depends on:** Tasks 4, 5, 6, 7.
- **Needs the owner's yes first:** No. It reuses the runs saved in Task 4.
- **Status:** done

### Task 9: Save and load in the browser

- **Goal:** Write the code that saves the family, the items, and the checkmarks in browser storage and reads them back.
- **Spec feature:** Saved on the device.
- **Done means:**
  - Save a family, items, and one checkmark, then load: all three come back the same. Yes or no.
  - Loading when nothing was ever saved gives an empty family and an empty list, with no error. Yes or no.
  - Loading when the saved text is damaged gives an empty start, with no crash. Yes or no.
  - A search of the code finds no call to a database or to a server for saving. Yes or no.
  - The passcode is never written to browser storage. Yes or no.
- **Trap affected:** None.
- **Depends on:** Task 2.
- **Needs the owner's yes first:** No.
- **Status:** done

### Task 10: Family setup

- **Goal:** Build the family section of the page, where the parent adds, changes, and removes children, each with a name, grade, school, and color.
- **Spec feature:** Family setup.
- **Done means:**
  - I can add a child with a name, a grade, a school, and a color, and the child shows in the list. Yes or no.
  - I can add a second child with a different color. Yes or no.
  - I can change a child's grade and I can remove a child. Yes or no.
  - After I reload the page, the children are still there. Yes or no.
  - Kindergarten can be chosen as a grade. Yes or no.
- **Trap affected:** None.
- **Depends on:** Task 9.
- **Needs the owner's yes first:** No.
- **Status:** done

### Task 11: "Load sample newsletters" button and the week on screen

- **Goal:** Add the "Load sample newsletters" button, which loads `samples/sample-results.json` and shows the week of January 11, 2027, with each item under its day.
- **Spec feature:** "Load sample newsletters" button. Weekly view. Done means checks 1 and 2.
- **Done means:**
  - The page has a button with the exact words "Load sample newsletters". Yes or no.
  - After a click, the page shows the week of Monday, January 11 to Sunday, January 17, 2027. Yes or no.
  - That week shows Family Math Night under Thursday, January 14 (Maple Grove Elementary), the Winter Band Concert under Thursday, January 14 (Ridgeview Middle School), and the Board meeting under Tuesday, January 12 (Cedar Valley district). Yes or no.
  - Each item shows the name of the school or district it came from. Yes or no.
  - The January 13 early release appears once. Yes or no.
  - The family list shows Lily and Ava after the click. Yes or no.
  - The click works with no `ANTHROPIC_API_KEY` set, and sends no request to the paste route. Yes or no.
  - Clicking twice gives the same items as clicking once, with nothing doubled. Yes or no.
  - After I reload the page, the sample items are still there. Yes or no.
- **Trap affected:** 2 Duplicate (as seen on screen).
- **Depends on:** Tasks 8, 9, 10.
- **Needs the owner's yes first:** No.
- **Status:** done

### Task 12: Previous and next week arrows

- **Goal:** Add two arrows that move the weekly view back one week and forward one week.
- **Spec feature:** Weekly view.
- **Done means:** After loading the samples:
  - One click on the next arrow shows January 18 to January 24, with "No school" under Monday, January 18, the Science Fair under Thursday, January 21, and the field trip under Friday, January 22. Yes or no.
  - Nothing is shown under Wednesday, January 20 for the Science Fair. Yes or no.
  - From January 11, one click on the previous arrow shows January 4 to January 10, with Spirit Day under Friday, January 8. Yes or no.
  - Report cards show under Friday, January 22. Yes or no.
  - The page always shows which week is on screen, with its first and last date. Yes or no.
- **Trap affected:** 4 Relative dates, 5 Correction (as seen on screen).
- **Depends on:** Task 11.
- **Needs the owner's yes first:** No.
- **Status:** done

### Task 13: Child tag color and the original sentence on every item

- **Goal:** Show on each item a tag with the child's name in that child's color, and the original sentence the item came from.
- **Spec feature:** Child tags. Paste and extract ("Each item shows the original sentence it came from"). Done means check 3.
- **Done means:** After loading the samples:
  - Family Math Night shows a tag "Lily" in Lily's color. The Winter Band Concert shows a tag "Ava" in Ava's color. Yes or no.
  - Lily's color and Ava's color are different. Yes or no.
  - The early release on January 13 shows Lily's tag and the time 12:15 PM. An item on January 13 with Ava's tag says it is a regular full day. Yes or no.
  - Every item in the week of January 11 has at least one child tag. Yes or no.
  - The field trip shows this sentence: "Our 3rd graders visit the Science Discovery Museum on Friday, January 22." Yes or no.
  - Every item on screen shows its original sentence, or shows it after one click or tap on the item. Yes or no.
  - If I change Lily's color in the family list, her tags change to the new color. Yes or no.
  - "No school on January 18" shows both Lily's and Ava's tags. (Waits for Question 1.) Yes or no.
- **Trap affected:** 3 Different days.
- **Depends on:** Task 11, and the owner's answer to Question 1.
- **Needs the owner's yes first:** No.
- **Status:** done

### Task 14: Show the conflict flag

- **Goal:** Mark items that clash with a visible "Conflict" flag that names the other item.
- **Spec feature:** Conflict flags. Done means check 4. This is the main moment of the demo.
- **Done means:** After loading the samples:
  - Family Math Night shows a "Conflict" flag that names the Winter Band Concert. Yes or no.
  - The Winter Band Concert shows a "Conflict" flag that names Family Math Night. Yes or no.
  - The flag can be seen in the week of January 11 without clicking anything. Yes or no.
  - No other item in any week shows a conflict flag. Yes or no.
  - The flag uses a word or a symbol, not color alone. Yes or no.
- **Trap affected:** 1 Conflict.
- **Depends on:** Tasks 7 and 11, and the owner's answer to Question 2.
- **Needs the owner's yes first:** No.
- **Status:** done

### Task 15: Reminders section, "Only if", and "Not applicable"

- **Goal:** Add a Reminders section for items with no date, an "Only if" label for conditional items, and a "Not applicable" label for items that fit no child.
- **Spec feature:** Reminders section. Done means check 8 (traps 6, 7, 8 as seen on screen).
- **Done means:** After loading the samples:
  - A section headed "Reminders" shows "Sneakers on PE days" with no date beside it. Yes or no.
  - "Sneakers on PE days" appears under no day in any week. Yes or no.
  - In the week of February 8, the February 12 snow make-up day shows the label "Only if" and its condition (a snow day is used this month). Yes or no.
  - The February 12 item looks different from a firm item, by more than color alone. Yes or no.
  - High School Information Night (January 26) shows the label "Not applicable" and no child tag. (Waits for Question 1.) Yes or no.
  - Kindergarten registration (February 1) shows the label "Not applicable" and no child tag. (Waits for Question 1.) Yes or no.
- **Trap affected:** 6 Not for these children, 7 Conditional, 8 No date.
- **Depends on:** Tasks 12 and 13, and the owner's answer to Question 1.
- **Needs the owner's yes first:** No.
- **Status:** done

### Task 16: To-do list with checkboxes

- **Goal:** Add a to-do list that shows the action items, each with a checkbox, and remembers which are checked.
- **Spec feature:** To-do list. Saved on the device. Done means check 5.
- **Done means:** After loading the samples:
  - The to-do list shows "Permission slip and $8" with the due date January 15 and Lily's tag. Yes or no.
  - The to-do list shows the 7th grade immunization records with the due date January 29 and Ava's tag. Yes or no.
  - The field trip itself (January 22) is in the weekly view, and the permission slip (January 15) is a separate line. Yes or no.
  - Each to-do has a checkbox. Checking it shows the item as done. Unchecking it works too. Yes or no.
  - I check "Permission slip and $8", close the browser tab, open the page again, and it is still checked. Yes or no.
  - No item marked "Not applicable" is in the to-do list. Yes or no.
- **Trap affected:** 9 Deadline apart from event.
- **Depends on:** Tasks 9, 13.
- **Needs the owner's yes first:** No.
- **Status:** done

## Next version

Added by the team lead on December 29, 2026, by the owner's ruling: version 1.0 is Tasks 1 to 16. Tasks 17 to 22 below are moved here unchanged and are not started.

The look-alike merge task also belongs here. It has no task text yet: it waits for a Plan v2 from the Planner. The owner's ruling for it is in `work/status.md` under "Approved by the owner" (December 28, 2026, "The look-alike merge").

### Task 23: Better words for eight messages

Added by the team lead on December 29, 2026, by the owner's order, after the first Judge run (`work/judge-report-previous.md`, verdict revise). It is placed first under "Next version". It has the number 23 so that Tasks 17 to 22 keep their numbers.

- **Goal:** Replace the words of the eight messages the Judge scored 3 or lower (messages 3, 4, 5, 8, 11, 12, 14 and 22 of the first Judge report) with the new words below. Only the words change. When each message shows does not change.
- **Spec feature:** None of its own. It serves the messages of Family setup, the "Load sample newsletters" button, the Weekly view and the To-do list.
- **The new words** (the Judge's better versions, with the owner's two changes):
  - Message 3, `app/BackpackApp.tsx`: "The samples could not be saved on this device. You can still look at them now, but they may be gone when you reload the page. This can happen when the browser's storage is full or turned off." (Changed by the owner after try 1: "may be gone" in place of "will be gone".)
  - Message 4, `app/TodoSection.tsx`: "No to-dos with a date yet. Things with no date are under Reminders."
  - Message 5, `app/TodoSection.tsx`: "The checkmark could not be saved on this device. Your last change may be lost when you reload the page. This can happen when the browser's storage is full or turned off." (Changed by the owner after try 1: the second sentence. The owner keeps the first sentence as it is, also for an uncheck.)
  - Message 8, `app/WeekView.tsx`: "None of your items has a date, so there is no week to show. You can find them under Reminders."
  - Message 11, `app/FamilySection.tsx`: "This child could not be added. Check the name, grade, school and color, then try again."
  - Message 12, `app/FamilySection.tsx`: "This child could not be changed. Check the name, grade, school and color, then try again."
  - Message 14, `app/FamilySection.tsx`: "Your change to the family could not be saved on this device. It may be lost when you reload the page. This can happen when the browser's storage is full or turned off." (Changed by the owner after try 1: "may be lost" in place of "will be lost".)
  - Message 22, `lib/family.ts`: "All six colors are in use, and each child needs their own. A color becomes free when the child who has it is removed." (Changed by the owner after try 1: the last sentence.)
- **Before building:** The Builder checks every sentence of the new words against the code, and writes for each one "true" or "not true" with the file and line that shows it. A sentence that is not true in every case where its message can show is not built: the Builder writes `BLOCKED` for that message, leaves its old words in place, and the team lead tells the owner. No message mentions a private window.
- **Done means:**
  - The Builder's entry in `work/build-notes.md` holds the true or not true check for every sentence of the eight messages. Yes or no.
  - Each of the eight messages shows exactly the new words above, or is listed as `BLOCKED` with its reason and still shows its old words. Yes or no.
  - The old words of every message that was changed are nowhere in `app/` or `lib/`. Yes or no.
  - No other message, heading or button label changed, and each message shows in the same cases as before. Yes or no.
  - The free tests, lint, the build and the browser check all pass, with the tests that name the old words brought up to date by the Tester. Yes or no.
  - In a new Judge run over all messages, each fixed message has 4 or 5 on all four measures. Yes or no. (The team lead runs the Judge after the Tester's pass and writes the result in `work/status.md`.)
- **Trap affected:** None.
- **Depends on:** Tasks 10, 11, 15 and 16.
- **Needs the owner's yes first:** No. The owner ordered it on December 29, 2026.
- **Status:** done

### Task 17: "Clear the app" button

- **Goal:** Add a "Clear the app" button that removes what is saved, after asking "Are you sure?".
- **Spec feature:** "Clear the app" button.
- **Done means:**
  - The page has a button with the exact words "Clear the app". Yes or no.
  - A click asks me to confirm before anything is removed. Saying no removes nothing. Yes or no.
  - After I confirm, the weekly view, the to-do list, and the Reminders section are empty. Yes or no.
  - After I confirm and reload the page, they are still empty. Yes or no.
  - After clearing, what happens to the family list matches the owner's answer to Question 3. Yes or no.
  - After clearing, "Load sample newsletters" works again and no item is already checked. Yes or no.
- **Trap affected:** None.
- **Depends on:** Tasks 11, 16, and the owner's answer to Question 3.
- **Needs the owner's yes first:** No.
- **Status:** todo

### Task 18: The paste route on the server, with passcode and size limit

- **Goal:** Build the private server route that receives pasted text, the source name, and a passcode, refuses bad requests, and only then calls the extraction code from Task 3.
- **Spec feature:** Passcode on pasting. Paste and extract. Keeping the cost safe.
- **Done means:** Every check here is free. Tests put a stand-in in place of the AI call and use a made-up passcode.
  - With a wrong passcode, the route answers "not allowed" and the AI is not called. Yes or no.
  - With no passcode, the route answers "not allowed" and the AI is not called. Yes or no.
  - With `PASTE_PASSCODE` not set on the server, every request is refused. Yes or no.
  - With text longer than `MAX_PASTE_CHARS`, the route answers "too long" and the AI is not called. Yes or no.
  - With empty text, the route refuses and the AI is not called. Yes or no.
  - With the right passcode and text within the limit, the stand-in is called once and its items come back. Yes or no.
  - The passcode check comes before the AI call in the code. Yes or no.
  - A search of the code and the build notes finds no real passcode and no API key. Yes or no.
  - The key and the passcode never appear in what the route sends back to the browser. Yes or no.
- **Trap affected:** None.
- **Depends on:** Task 3.
- **Needs the owner's yes first:** No paid call and no install. But the size limit number is not known: the team lead asks the owner for it before this task starts.
- **Status:** todo

### Task 19: The paste form

- **Goal:** Build the form where the owner pastes newsletter text, picks its school, types the passcode, and sees the new items join the ones already there.
- **Spec feature:** Paste and extract. Passcode on pasting. Done means checks 6 and 8.
- **Done means:**
  - The form has a text box, a school picker, a passcode box, and a button. Yes or no.
  - Next to the passcode box is this exact note: "Pasting is limited to the owner. Click Load sample newsletters to see how it works." Yes or no.
  - The school picker lists Maple Grove Elementary and Ridgeview Middle School when Lily and Ava are in the family list, plus "District (all schools)". (Waits for Question 1.) Yes or no.
  - With a wrong passcode, the page shows a plain message and adds no item. Yes or no.
  - With text over the size limit, the page shows a plain message and adds no item. Yes or no.
  - While the AI is working, the page shows that it is working, and the button cannot be clicked twice. Yes or no.
  - With an empty family list, the form shows "Add your children first" and sends nothing. (Waits for Question 3.) Yes or no.
  - Live, one newsletter: with the app cleared and Lily and Ava in the family list, I paste `data/maple-grove-elementary.txt`, pick Maple Grove Elementary, and see Spirit Day on January 8, the early release on January 13 at 12:15 PM, Family Math Night on January 14, the field trip on January 22, the permission slip and $8 due January 15, and "Sneakers on PE days" under Reminders. Each has Lily's tag and its original sentence. Yes or no.
  - Live, all three: after pasting all three newsletters one at a time, all nine traps come out right on screen, in every approved run. The Tester writes one line per trap. Yes or no.
  - After the three pastes and a page reload, the items are still there. Yes or no.
- **Trap affected:** All nine.
- **Depends on:** Tasks 14, 15, 16, 17, 18, and the owner's answers to Questions 1 and 3.
- **Needs the owner's yes first:** Yes, for the two live checks only: paid AI calls, for the number of runs the owner approves (not known). The owner puts `PASTE_PASSCODE` in `.env.local`. The other checks are free.
- **Status:** todo

### Task 20: Test the cheaper model

- **Goal:** Run the Task 4 command and the Task 8 trap checks again with the cheaper model, and write the results side by side so the owner can choose.
- **Spec feature:** Tech choices (Model).
- **Done means:**
  - The cheaper model's runs are saved in their own folder under `samples/live-runs/`, apart from the stronger model's runs. Yes or no.
  - The build notes hold a table with one row per trap and one column per run, each cell pass or fail, with no average and no score. Yes or no.
  - Changing models needed a change to the `EXTRACTION_MODEL` setting only, not to the code. Yes or no.
  - The choice of model is left to the owner. No code or note says the choice has been made. Yes or no.
- **Trap affected:** All nine.
- **Depends on:** Tasks 8 and 19.
- **Needs the owner's yes first:** Yes. Paid AI calls: the owner approves the number of runs (not known) and names the cheaper model (not known).
- **Status:** todo

### Task 21: Easy to read at phone size

- **Goal:** Make every part of the page fit and read well on a narrow screen.
- **Spec feature:** Users ("on a computer and on a phone"). Done means check 7. The spec says this is the first check to relax if time runs short.
- **Done means:** On this computer, with the browser window set 375 wide, after loading the samples:
  - The page does not scroll sideways. Yes or no.
  - All seven days of the week of January 11 can be reached by scrolling down. Yes or no.
  - The conflict flag on January 14 and both children's tags can be read. Yes or no.
  - The week arrows, the checkboxes, "Load sample newsletters", and "Clear the app" can each be tapped without hitting a neighbor. Yes or no.
  - The original sentence of the field trip can be read in full. Yes or no.
  - The page still looks right in a window 1280 wide. Yes or no.
- **Trap affected:** None.
- **Depends on:** Task 19.
- **Needs the owner's yes first:** No.
- **Status:** todo

### Task 22: Ready to go online

- **Goal:** Check on this computer that the finished app is safe to put online, and add `.env.example` with made-up values.
- **Spec feature:** Tech choices (Vercel, GitHub). Keeping the cost safe.
- **Done means:**
  - `npm run build` finishes with no errors. Yes or no.
  - Every free test passes. Yes or no.
  - `.env.example` lists `ANTHROPIC_API_KEY`, `PASTE_PASSCODE`, `EXTRACTION_MODEL`, and `MAX_PASTE_CHARS`, each with a made-up value. Yes or no.
  - `.env.local` is not tracked by Git. Yes or no.
  - A search of every tracked file finds no API key and no real passcode. Yes or no.
  - A search of every tracked file finds no real child's name, no real school name, and none of the owner's personal details. Only Lily, Ava, Maple Grove Elementary, Ridgeview Middle School, and Cedar Valley appear. Yes or no.
  - With `ANTHROPIC_API_KEY` removed, the built app still starts, and "Load sample newsletters" still works. Yes or no.
  - Nothing has been put online and the repository has not been made public by this task. Yes or no.
- **Trap affected:** None.
- **Depends on:** Tasks 1 to 21. Task 20 may be skipped if the owner says so.
- **Needs the owner's yes first:** No for this task. Putting the app online, changing Vercel's settings, and making the repository public each need the owner's yes. The team lead does them after this task passes, not the Builder.
- **Status:** todo

## On the branch `clerk-sign-in` only

### Task 24: New words for the privacy text under "Signing in and your privacy"

Added by the team lead on December 29, 2026, by the owner's order, after the Tester's browser run of the sign-in branch check found two sentences of the text incomplete. It exists only on the branch `clerk-sign-in`. It has the number 24 so that no other task changes its number.

- **Goal:** Replace the words of the one paragraph under the heading "Signing in and your privacy" in `app/page.tsx` with the new words below. Only the words change.
- **Spec feature:** None. `SPEC.md` leaves accounts out; the owner keeps sign-in on this branch by a ruling in `work/status.md`.
- **The new words** (approved by the owner on December 29, 2026): "Signing in is optional, and for now it changes nothing in the app. A service called Clerk runs the sign-in. Opening this page contacts Clerk, even if you never sign in. Clerk gets details about your browser and device, such as the browser type, the operating system and your language. On a first visit, your browser is sent to Clerk's address for a moment and then back to this page. Clerk sets cookies and saves a few small entries in your browser's storage. One of the cookies marks this browser and can stay for about a year. Clerk's code also runs on this app's server each time a page is opened. If you sign up, Clerk's window asks for an email address and a password, and what you type there goes to Clerk. Your children, your items and your checkmarks stay on this device. They never go to Clerk."
- **Note on the new words:** (Changed by the owner after try 2: "One of them marks this browser" became "One of the cookies marks this browser", because the sentence before it now names cookies and storage entries, and the run showed it is true of a cookie. After the change, "One of them marks this browser" is nowhere in `app/` or `lib/`.) (Changed by the owner after try 1: "Clerk sets cookies in your browser." became "Clerk sets cookies and saves a few small entries in your browser's storage.", because the Tester's run showed that Clerk's script also saves entries in the browser's storage. After the change, the old sentence "Clerk sets cookies in your browser." is nowhere in `app/` or `lib/`.)
- **Done means:**
  - The paragraph under "Signing in and your privacy" shows exactly the new words above on screen. Yes or no.
  - The old sentences "If you sign up, your email address goes to Clerk, the service that runs the sign-in." and "Clerk also gets some details about your browser and device, even if you never sign in." are nowhere in `app/` or `lib/`. Yes or no.
  - In `app/page.tsx` nothing but that paragraph changed, and no other file of the app changed. Yes or no.
  - The free tests, lint, the build and the browser check all pass. Yes or no.
- **Trap affected:** None.
- **Depends on:** Commit `9462e0d` on this branch.
- **Needs the owner's yes first:** No. The owner ordered it and approved the words on December 29, 2026.
- **Status:** done

## On the branch `neon-save` only

Added by the team lead on December 30, 2026, by the owner's order. These tasks exist only on the branch `neon-save`, which starts from `clerk-sign-in`. They have the numbers 25 to 28 so that no other task changes its number. The owner's rulings for them are in `work/status.md` under "Approved by the owner" (December 30, 2026). No building starts before the owner's yes to this list.

**The goal in one sentence.** A person who is signed in can save one copy of their family list, items and checkmarks to their account, load it back, and delete it; a person who is not signed in uses the app exactly as today.

**Words used in these tasks.**

- **The saved copy:** the four parts the app already keeps on the device in `lib/storage.ts`: the family list, the list of district names kept next to the family, the items, and the checkmarks. The week on screen is not part of it. The passcode is never part of it.
- **The stand-ins:** a made-up "who is signed in" function in place of Clerk, and a made-up store kept in memory in place of the database. Tests use them, so no test signs in and no test reaches the real database.
- **The two made-up user ids:** `user_test_lily_parent` and `user_test_ava_parent`. They exist only in tests.

**Rules for every task here.**

- No agent opens, prints, lists or copies `.env.local`. No agent runs a command that needs the database address. The owner runs those in their own terminal.
- No agent signs up or signs in. No agent reads from or writes to the real database.
- Only made-up data: Lily, Ava, Maple Grove Elementary, Ridgeview Middle School, Cedar Valley.
- The database address is never written in code, notes, tests, messages on screen or logs.
- Neon's skills and Neon's MCP server are never installed or used.
- Cache Components is turned on in `next.config.ts`. So: no `dynamic`, `revalidate`, `runtime` or `fetchCache` export in any route file; nothing that reads who the person is, or reads a saved copy, is ever inside `use cache`; and anything on the page that waits for Clerk sits inside `Suspense`, as the account buttons already do. Before writing the route, the Builder reads the route guide that comes with the installed Next.js (`node_modules/next/dist/docs/app/api-reference/file-conventions/route.md`).

**The owner's answers (December 30, 2026):** yes to this list and to the words in Task 27; yes to install `@neondatabase/serverless` 1.2.2 exactly; the size limit is 200,000 characters; choice (a) for item 4, so the note is shown and the server does not check school names; yes to item 5; the district names stay in the saved copy. The five points as they were asked:

1. A yes to this task list.
2. A yes to install one package: `@neondatabase/serverless`, version 1.2.2 exactly. It is Neon's own small package for sending queries to a Neon database from server code. Needed from Task 26 on. Task 25 needs no install.
3. The size limit for one saved copy. Suggested: 200,000 characters. (The saved samples are about 16,000 characters, so this is about twelve times the samples.) Until the owner names it, the number is "not known".
4. How "made-up data only" is kept for a signed-in person who types their own family list. The server cannot tell a real name from a made-up one. Choice (a): a note next to the Save button, "Use made-up names only. Do not save a real child or school." Choice (b): as (a), and the server also refuses any school name that is not one of the three sample names. The team lead suggests (a).
5. Whether the server also refuses a save, load or delete that comes from another website (a check of the request's `Origin`). It is one extra check in Task 26, marked there. The team lead suggests yes.

### Task 25: The server's rules for a saved copy, in plain code

- **Goal:** Write the rules for save, load and delete as plain code in one new file, `lib/savedCopy.ts`, that is handed two things: a function that says who is signed in, and a store. It never reads a user id from anywhere else. It needs no package and no database.
- **Spec feature:** None. `SPEC.md` leaves this out; the owner ordered it on this branch by a ruling in `work/status.md`.
- **Done means:** Every check here is free and uses the stand-ins and the two made-up user ids.
  - `lib/savedCopy.ts` has three functions, one each for save, load and delete. Each one asks the "who is signed in" function first, every time it is called. Yes or no.
  - None of the three functions takes a user id as an input. The only user id they ever use is the one the "who is signed in" function returns. Yes or no.
  - When nobody is signed in, save, load and delete each answer "not signed in", and the store is not called at all. Yes or no.
  - After `user_test_lily_parent` saves a copy, a load as `user_test_ava_parent` answers "no saved copy", and a delete as `user_test_ava_parent` leaves Lily's parent's copy in place. Yes or no.
  - A data body that carries a field named like a user id (for example `userId` or `user_id`) changes nothing: the copy is still saved under the signed-in person only, and the extra field is not saved. Yes or no.
  - Save keeps only the four parts of the saved copy, picked by name. Anything else in the body, such as a passcode, is left out. Yes or no.
  - Save refuses, and the store is not called, when: the body is not an object; a part is missing; the family list, the items, the district names or the checkmarks have the wrong shape (the same shape checks `lib/storage.ts` uses for loading). Yes or no.
  - Save refuses with "too large", and the store is not called, when the copy as text is longer than the size limit. The limit is 200,000 characters, as one named number in one place. Yes or no.
  - A second save by the same person replaces their first copy. The store never holds two copies for one person. Yes or no.
  - Load answers "no saved copy" for a person who never saved, and after their delete. Yes or no.
  - When the store fails (the stand-in throws), save, load and delete each answer "database did not answer". They never throw, and the answer holds none of the error's own text. Yes or no.
  - The file holds no database address, no key, no real name, and does not import Clerk or any database package. Yes or no.
  - The free tests that existed before, lint and the build all still pass. Yes or no.
- **Trap affected:** None.
- **Depends on:** Task 9 (`lib/storage.ts`).
- **Needs the owner's yes first:** Given on December 30, 2026: the size limit is 200,000 characters. No install.
- **Status:** done

### Task 26: The database, the server route, and the setup command

- **Goal:** Join the rules of Task 25 to the real things: Clerk says who is signed in, and a Neon database is the store. Add one server route for save, load and delete, and one setup command that creates the table.
- **Spec feature:** None. Ordered by the owner on this branch.
- **What is built:**
  - `lib/database.ts`: the only file that reads `DATABASE_URL`. It gives the store for Task 25's functions, made of three queries: save (insert, or replace when the person already has a row), load, delete.
  - `app/api/saved-copy/route.ts`: one route with three methods. `POST` saves, `GET` loads, `DELETE` deletes. Each one calls Clerk's `auth()` itself and hands the result to the functions of Task 25.
  - `scripts/setup-database.mjs`: creates the table. The owner runs it with `node --env-file=.env.local scripts/setup-database.mjs`.
  - The table: its name is `saved_copies`. Three columns: `user_id` (text, the key, the Clerk user id), `data` (the saved copy), `saved_at` (the time of the last save). One row per person.
- **Done means:**
  - `@neondatabase/serverless` is in `package.json` at version 1.2.2 exactly, and no other package was added. Yes or no.
  - `DATABASE_URL` is read in `lib/database.ts` and in `scripts/setup-database.mjs` and nowhere else in the code. A search of every tracked file finds no database address. Yes or no.
  - Each of the three methods in the route calls Clerk's `auth()` on every request, before anything else. Yes or no.
  - The route never reads a user id from the request: not from the body, not from the address, not from a header the browser can set. Yes or no.
  - Every query passes its values as parameters. No query text is built by joining a value into it. Yes or no.
  - Every query that reads, replaces or deletes a row names the `user_id` of the signed-in person as its condition. No query can reach a row without it. Yes or no.
  - With the app running on this computer and nobody signed in, a `POST`, a `GET` and a `DELETE` to the route each answer "not signed in" (status 401). The code shows that this answer is given before the database is used. Yes or no.
  - When `DATABASE_URL` is not set, or the database does not answer, the route answers "database did not answer" (status 503) with a short fixed message. The answer, and anything the server writes to its log, holds no address and none of the error's own text. Yes or no. (Tested with the stand-in store that throws, and with the route's own code read line by line. Not tested against the real database.)
  - The route file has no `dynamic`, `revalidate`, `runtime` or `fetchCache` export, and nothing in it or in `lib/database.ts` is inside `use cache`. `npm run build` finishes with no error and no warning about this route. Yes or no.
  - The setup command uses "create the table only if it is not there yet". It holds no command that removes or empties a table, a row or a column. Running it a second time changes nothing and deletes nothing. Yes or no. (The Tester reads the script and checks its query text. Only the owner runs it.)
  - The setup command prints one plain line when it worked and one plain line when it did not, and never prints the address. Yes or no.
  - The build-notes entry gives the owner the exact setup command to run, and says what it should print. Yes or no.
  - (Added by the owner's ruling of December 30, 2026, after Task 25.) Save keeps only the known fields of each item and of each child, picked by name: for a child, `name`, `grade`, `school` and `color`; for an item, the fields `lib/item.ts`, `lib/childTags.ts` and `lib/conflicts.ts` give an item. Any other field inside an item or a child, such as a passcode or a user id, is not saved. For this rule only, the Builder may change `lib/savedCopy.ts`. A copy made from the saved samples still saves and loads back with nothing missing. Yes or no.
  - (Added by the owner's ruling of December 30, 2026, after Task 25.) The route refuses a request body over 1,000,000 bytes with "too large" before reading it as data, and the database is not used. The limit is one named number in one place. Yes or no.
  - The real store's delete says whether a row was deleted, so a delete with no saved copy answers "no saved copy". Yes or no.
  - (The owner said yes to item 5 on December 30, 2026.) A save, load or delete whose `Origin` names another website is refused, and the database is not used. Yes or no.
  - The free tests, lint and the build all pass. Yes or no.
- **Trap affected:** None.
- **Depends on:** Task 25.
- **Needs the owner's yes first:** Given on December 30, 2026: the install of `@neondatabase/serverless` 1.2.2 exactly, and yes to item 5. The owner, not an agent, runs the setup command.
- **Status:** done

### Task 27: The three buttons on the page

- **Goal:** Show three buttons to a signed-in person: "Save to my account", "Load my saved copy", "Delete my saved copy". Each one talks to the route of Task 26 and shows a plain message with the result.
- **Spec feature:** None. Ordered by the owner on this branch.
- **The words on screen** (the owner approves them with this list, and may change them):
  - Heading: "Your saved copy"
  - After a save: "Saved to your account."
  - Question before loading: "Load your saved copy? It replaces the family list, the items and the checkmarks on this device."
  - After a load: "Your saved copy is loaded on this device."
  - Load, when there is none: "You have no saved copy." (Changed by the owner after try 1: no "yet", because the same message shows after a delete. After the change, "You have no saved copy yet." is nowhere in `app/` or `lib/`.)
  - Question before deleting: "Delete your saved copy? It is removed from your account. What is on this device stays."
  - After a delete: "Your saved copy is deleted from your account."
  - Delete, when there is none: "You have no saved copy to delete."
  - The database did not answer a load: "The saved copy could not be reached. Nothing was changed. Please try again in a minute."
  - The database did not answer a save or a delete, or the page got no answer to one: "The saved copy could not be reached. It may or may not have been changed. Please try again in a minute." (Added by the owner after try 1, choice (B): the Builder showed that "Nothing was changed." is not true in every such case.)
  - The labels under the two questions (approved by the owner after try 1): "Yes, load" and "No, keep mine"; "Yes, delete" and "No, keep it".
  - Another website (added by the owner on December 30, 2026; the page's own buttons should never cause it): the same words as "The database did not answer a load", for all three buttons.
  - Too large: "This is too much to save to your account. Nothing was saved."
  - Not a saved copy (added by the owner on December 30, 2026): "This could not be saved to your account. Nothing was saved."
  - Signed out in the meantime: "You are signed out. Sign in again to use your saved copy."
  - The loaded copy could not be saved on the device: "Your saved copy is on screen, but it could not be saved on this device. It may be gone when you reload the page. This can happen when the browser's storage is full or turned off."
  - This note under the Save button (the owner picked choice (a) of item 4): "Use made-up names only. Do not save a real child or school."
- **Done means:**
  - Signed out, none of the three buttons and no heading "Your saved copy" is on the page, and every part of the app works as before: the browser check as it stood before this task passes unchanged. Yes or no.
  - The three buttons are shown only inside Clerk's "signed in" part, and that part sits inside `Suspense`. Yes or no.
  - The only code in `app/` and `lib/` that sends anything to the route is inside the click handlers of the three buttons. Opening the page, loading the samples, changing the family, checking a box and changing the week send nothing to the route. Yes or no.
  - Save sends the four parts of the saved copy and nothing else: no passcode, no week, no user id. Yes or no.
  - Load asks its question first. Saying no sends nothing and changes nothing. Yes or no.
  - After a yes, load replaces the family list, the district names, the items and the checkmarks on the device with the saved copy, checks its shape again in the browser, and works out the child tags and conflicts again with the plain code (`workOutAgain`). Yes or no.
  - Delete asks its question first. Saying no sends nothing and deletes nothing. After a yes, what is on the device is not changed. Yes or no.
  - Each answer of the route ("not signed in", "no saved copy", "too large", "not a saved copy", "another website", "database did not answer", and each success) shows its own message from the list above, exactly. Yes or no. (Tested on the plain function that turns the route's answer into a message.)
  - While a button is working it cannot be clicked a second time. Yes or no.
  - No message shows the database address, an error's own text, or a user id. Yes or no.
  - The free tests, lint, the build and the browser check all pass. Yes or no.
- **Not checked by any agent, because no agent signs in:** how the three buttons look and work on screen for a signed-in person, and a real save, load and delete. These are under "Owner checks for the saved copy" below.
- **Trap affected:** None.
- **Depends on:** Tasks 25 and 26.
- **Needs the owner's yes first:** Given on December 30, 2026: the words above, and choice (a) for item 4.
- **Status:** done

### Task 28: The privacy text and `README.md`

- **Goal:** Change the paragraph under "Signing in and your privacy" in `app/page.tsx`, and the matching part of `README.md`, so that they say what is saved, where it goes, and how to delete it.
- **Spec feature:** None. Ordered by the owner on this branch.
- **Before building:** The team lead writes the proposed words after Tasks 25 to 27 have passed, from what the code proves and what a run showed, and shows them to the owner. Nothing is saved in `app/page.tsx` or `README.md` before the owner's yes to the words. The approved words are then written into this task. Two sentences of today's text are known to become untrue and must change: "for now it changes nothing in the app" and "Your children, your items and your checkmarks stay on this device."
- **The new words** (approved by the owner on December 30, 2026, as two paragraphs, after owner checks 3 to 8 passed):
  - First paragraph: "Signing in is optional. Everything except the saved copy works without an account. A service called Clerk runs the sign-in. Opening this page contacts Clerk, even if you never sign in. Clerk gets details about your browser and device, such as the browser type, the operating system and your language. On a first visit, your browser is sent to Clerk's address for a moment and then back to this page. Clerk sets cookies and saves a few small entries in your browser's storage. One of the cookies marks this browser and can stay for about a year. Clerk's code also runs on this app's server each time a page is opened. If you sign up, Clerk's window asks for an email address and a password, and what you type there goes to Clerk."
  - Second paragraph: "If you do not sign in, your children, your items and your checkmarks stay on this device. If you sign in, three buttons appear under "Your saved copy". This app does not send your family list, your district names, your items or your checkmarks anywhere until you click "Save to my account". That click sends them to this app's server, which keeps one copy for you in a database run by a service called Neon. The copy is kept under the id Clerk gives your account, with the time of the save. A new save replaces the old copy. "Load my saved copy" brings that copy back to this device. "Delete my saved copy" removes it from the database; what is on this device stays. Signing out does not delete the saved copy. This app never hands your children, your items or your checkmarks to Clerk. Use made-up names only."
  - Changed by the owner after try 1 (December 30, 2026), three sentences: "Every part of the app works without an account." became "Everything except the saved copy works without an account."; "Nothing is sent until you click "Save to my account". That click sends your family list, your district names, your items and your checkmarks to this app's server, ..." became "Your family list, your district names, your items and your checkmarks are not sent anywhere until you click "Save to my account". That click sends them to this app's server, ...", because the Builder showed that a load or a delete before any save sends a request and the account's id; "Your children, your items and your checkmarks never go to Clerk." became "This app never hands your children, your items or your checkmarks to Clerk.", because no agent saw what a signed-in browser sends to Clerk. After the change, "Nothing is sent until you click" and "never go to Clerk" are nowhere in `app/` or `lib/`. `README.md` gets the same words.
  - Changed by the owner after try 2 (December 30, 2026), one sentence: "Your family list, your district names, your items and your checkmarks are not sent anywhere until you click "Save to my account"." became "This app does not send your family list, your district names, your items or your checkmarks anywhere until you click "Save to my account".", because no agent saw what Clerk's own script sends in a signed-in browser. After the change, "are not sent anywhere until you click" is nowhere in `app/` or `lib/`. `README.md` gets the same words. Also in `README.md`, by the same ruling: the extras beyond the four changes stay; the note about Clerk test keys names `clerk-sign-in` and `neon-save`; the older line for the branch `clerk-sign-in` ends "This app never hands your children, your items or your checkmarks to Clerk." in place of "and never go to Clerk". The Done means line below that says "that nothing is sent before a click" is read as: none of the four parts is sent by this app before that click.
  - Wherever the Done means below say "the paragraph" or "that paragraph", they mean these two paragraphs under the one heading. No sentence about a sign-in code: no run showed an email.
- **The four `README.md` changes** (approved by the owner on December 30, 2026; saved by the team lead after the Tester's pass): (1) the "Saved on the device" line says that on the branch `neon-save` a signed-in person can also save one copy to a database; (2) the sign-in section's sentence "for now it changes nothing else" gets "on that branch"; (3) the line that says the children, items and checkmarks stay on the device gets "On the branch `clerk-sign-in`,"; (4) a new section "Saving to an account (on the branch `neon-save`)" with the same facts as the second paragraph, the setup command and that running it twice deletes nothing, that a Neon database address of one's own is needed as `DATABASE_URL`, and how it was checked: the server's rules with stand-ins, and a real save, load and delete by the owner, signed in, with test keys on one computer; a live site may behave differently.
- **Done means:**
  - The paragraph on screen shows exactly the words the owner approved. Yes or no.
  - The Builder's entry holds, for every sentence of the new words, "true" or "not true" with the file and line that shows it. A sentence that is not true in every case is not built: the Builder writes `BLOCKED`. Yes or no.
  - The two sentences named above are nowhere in `app/` or `lib/`. Yes or no.
  - The words say: what is saved (the four parts), that nothing is sent before a click on "Save to my account", where it goes (a Neon database, under the person's Clerk user id), and how to delete it (the button "Delete my saved copy"). Yes or no.
  - The words claim nothing about the live site, about Neon's own handling of data, or about anything no code or run showed. Yes or no.
  - `README.md` says the same things as the page, and says that the saved copy was checked with stand-ins and by the owner's own signed-in run on one computer. The team lead saves it after the owner's yes. Yes or no.
  - In `app/page.tsx` nothing but that paragraph changed. Yes or no.
  - The free tests, lint, the build and the browser check all pass, with the tests that name the old words brought up to date by the Tester. Yes or no.
- **Trap affected:** None.
- **Depends on:** Tasks 25, 26 and 27.
- **Needs the owner's yes first:** Yes: the words.
- **Status:** done

### What the Tester does in Tasks 25 to 27, on top of each Done means

By the owner's ruling of December 30, 2026. The Tester never signs up, never signs in, and never touches the real database.

1. **Two people.** With the stand-ins and the two made-up user ids, it tries every way one person could reach the other's copy: load, delete, a save that names the other's id in the body, a save after the other's delete. Each must fail to reach it.
2. **Nobody signed in.** Save, load and delete are each refused, in the plain code with the stand-ins, and at the running route on this computer.
3. **Nothing leaves early.** In the browser check, signed out, it records every request the page makes while the samples are loaded, the family is changed, a box is checked and the week is changed. None goes to the saved-copy route. It also reads the code to show that the route is called only from the three click handlers.
4. **The database does not answer.** With a stand-in store that throws, it checks the answer of each function and the message the page's plain function gives for it.
5. **Planted mistakes.** It makes a copy of the code in a temporary folder outside `app/` and `lib/`, and puts one mistake at a time into the copy: the "who is signed in" check removed from load; the user id taken from the body; the row condition removed from delete; the size check removed; the shape check removed; the error's own text passed on. For each mistake it runs the tests against the copy and shows the test that fails. A mistake that no test catches is a finding. The app's own code is not changed, and the copy is removed at the end.

### Owner checks for the saved copy

Only the owner can do these, because they need a signed-in person and the real database. They are not part of any task, and no Tester pass covers them. The team lead writes each result in `work/status.md`. A failed check becomes a new task. Use made-up data only.

1. Run the setup command once. It prints the line that says the table is ready. (Done by the owner on December 30, 2026: it printed "The table saved_copies is ready. Nothing was deleted." An earlier note here said "done" before the owner had run it; the owner corrected that.)
2. Run the setup command a second time. It prints the same line, and nothing is lost.
3. Signed out: the three buttons are not on the page.
4. Signed in: the three buttons are on the page.
5. Load the samples, check one to-do, click "Save to my account". The page says "Saved to your account."
6. Click "Clear" in the browser's own storage for this site, or use a second browser, sign in, and click "Load my saved copy". The question shows. After yes, the samples and the checked to-do are back.
7. Click "Delete my saved copy". The question shows. After yes, "Load my saved copy" says "You have no saved copy."
8. With a second made-up account: its "Load my saved copy" never shows the first account's copy.
9. Before saving goes live (added by the owner on December 30, 2026): a save from the live site is not refused as another website.

## Coverage

**Must-have features and Supporting pieces**

| From `SPEC.md` | Tasks |
|---|---|
| 1. Paste and extract | 2, 3, 4, 5, 8, 13, 18, 19 |
| 2. Weekly view | 11, 12 |
| 3. To-do list | 16 |
| 4. Child tags | 6, 13 |
| 5. Conflict flags | 7, 14 |
| Family setup | 10 |
| Reminders section | 15 |
| "Load sample newsletters" button | 8, 11 |
| "Clear the app" button | 17 |
| Saved on the device | 9, 10, 11, 16 |
| Passcode on pasting | 18, 19 |
| Model choice (tech choices) | 4, 20 |
| Works on a phone and a computer | 21 |

**The spec's Done means**

| Check | Tested on this computer by | On the live site |
|---|---|---|
| 1. Open the live link, click "Load sample newsletters" | Task 11 | Owner check 1 |
| 2. Week shows all three sources | Task 11 | Owner check 2 |
| 3. Child tag in the child's color, and the original sentence | Task 13 | Owner check 3 |
| 4. January 14 conflict flagged | Tasks 7, 14 | Owner check 4 |
| 5. Checked to-do stays checked after reopening | Task 16 | Owner check 5 |
| 6. Clear, paste one newsletter, items appear correctly | Tasks 17, 19 | Owner check 6 |
| 7. Phone | Task 21 (narrow window only) | Owner check 7 |
| 8. All nine traps from a real extraction | Tasks 4, 8, 19 | Owner check 8 |
| 8.1 Conflict | Tasks 7, 8, 14, 19 | Owner check 8 |
| 8.2 Duplicate | Tasks 5, 8, 11, 19 | Owner check 8 |
| 8.3 Different days | Tasks 6, 8, 13, 19 | Owner check 8 |
| 8.4 Relative dates | Tasks 4, 8, 12, 19 | Owner check 8 |
| 8.5 Correction | Tasks 4, 8, 12, 19 | Owner check 8 |
| 8.6 Not for these children | Tasks 6, 8, 15, 19 | Owner check 8 |
| 8.7 Conditional | Tasks 4, 8, 15, 19 | Owner check 8 |
| 8.8 No date | Tasks 4, 8, 15, 19 | Owner check 8 |
| 8.9 Deadline apart from event | Tasks 4, 8, 16, 19 | Owner check 8 |
| 9. The 60-second demo | None. It needs the owner's judgment | Owner check 9 |

## Owner checks on the live site

Only the owner can do these. They are not part of any task, and no Tester pass covers them. The team lead writes each result in `work/status.md`. A failed check becomes a new task.

Before the checks, these are the owner's own steps. No agent does them and no agent asks for the values in chat:

- Say yes to putting the app online.
- Put `ANTHROPIC_API_KEY`, `PASTE_PASSCODE`, `EXTRACTION_MODEL`, and `MAX_PASTE_CHARS` into Vercel's private settings.
- Set the monthly spend limit in the AI account.
- Decide which model to keep, after Task 20.

The checks, in the spec's own order:

1. Open the live link on a computer and click "Load sample newsletters".
2. The weekly view shows items from Maple Grove Elementary, Ridgeview Middle School, and the Cedar Valley district.
3. Every item has a child tag in that child's color and shows the original sentence it came from.
4. The conflict between Family Math Night and the Winter Band Concert on the evening of January 14 is flagged.
5. Check off a to-do item, close the page, reopen it, and the item is still checked.
6. Clear the app, paste one of the three sample newsletters by hand, pick its school, and its items appear correctly. (If the answer to Question 3 is Option A, add Lily and Ava again after clearing and before pasting.)
7. Open the same link on a phone. Every step above works and is easy to read.
8. Clear the app, paste all three sample newsletters by hand, and all nine traps come out right:
   1. Conflict: Family Math Night and the Winter Band Concert are flagged on the evening of January 14.
   2. Duplicate: the January 13 early release appears once.
   3. Different days: on January 13, Lily is dismissed at 12:15 PM and Ava has a full day.
   4. Relative dates: "This Friday" is January 8. "The following Friday" is January 22.
   5. Correction: the Science Fair is on January 21 only, never January 20.
   6. Not for these children: 8th grade High School Information Night and kindergarten registration are marked not applicable.
   7. Conditional: the February 12 snow make-up day shows as "only if", not as a firm date.
   8. No date: "Sneakers on PE days" is a reminder with no date.
   9. Deadline apart from event: the field trip is January 22. The permission slip and $8 are due January 15.
9. Demo: in under 60 seconds, show loading the samples, the color-coded week, the January 14 conflict, the original sentence for one item, and checking off a to-do.

One more check with no number in the spec: a visitor without the passcode sees the note "Pasting is limited to the owner. Click Load sample newsletters to see how it works." and cannot paste.

## Readback

**What version 1 includes.** The five must-haves: paste and extract with the original sentence, a weekly view with previous and next arrows, a to-do list with checkboxes, a color tag per child, and conflict flags between schools. And the six supporting pieces: family setup, a Reminders section, the "Load sample newsletters" button that opens on the week of January 11, 2027, the "Clear the app" button, saving on the device, and the passcode on pasting with its note.

**What it leaves out.** The same list on phone and computer, a review screen to fix or delete items, a "due soon" highlight, reading a photo of a paper newsletter, an "add to calendar" download, reading the email inbox, repeating events, sharing between two parents, other languages, messages sent by the app, and accounts with login. No task touches any of these.

**The order of work.**

1. Task 1 sets up the project. It needs the owner's yes to install.
2. Tasks 2 to 4 prove the hardest part first: the AI reads the three sample newsletters and the results are checked against the traps. Task 4 costs money and needs the owner's yes.
3. Tasks 5 to 8 build the plain code (duplicates, grade matching, conflicts) and check all nine traps for free, from saved results.
4. Tasks 9 to 17 build the page the visitor sees, all from the saved samples, with no AI call.
5. Tasks 18 and 19 add pasting, behind the passcode and the size limit. Task 19 has two live checks that need the owner's yes.
6. Task 20 tests the cheaper model, so the owner can choose.
7. Task 21 is the phone-size polish. Task 22 checks the app is safe to put online.
8. The owner says yes, the team lead puts the app online, and the owner runs the checks on the live site.

**What is waiting on the owner now.** A yes to this plan. Answers to Questions 1, 2, and 3 (Tasks 6, 7, 13, 14, 15, 17, and 19 wait for them). And, at each gate: a yes to install (Task 1), a yes to paid AI calls with the number of runs and the model names (Tasks 4, 19, 20), and the size limit number (Task 18).
