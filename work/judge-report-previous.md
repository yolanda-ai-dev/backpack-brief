# Judge report

- **Date:** not known
- **Files read:** app/layout.tsx, app/page.tsx, app/BackpackApp.tsx, app/TodoSection.tsx, app/RemindersSection.tsx, app/FamilySection.tsx, app/WeekView.tsx, app/globals.css, lib/item.ts, lib/extract.ts, lib/child.ts, lib/childTags.ts, lib/conflicts.ts, lib/joinSteps.ts, lib/duplicates.ts, lib/family.ts, lib/appData.ts, lib/storage.ts, lib/sampleSettings.ts, lib/itemDisplay.ts, lib/week.ts, lib/todo.ts. (app/favicon.ico is a picture and holds no text.)
- **Messages judged:** 23

The request for this run also listed headings and button labels. They are not scored here. `TEAM.md` and the Judge's own rules both say the Judge never judges headings or button labels.

## Messages

### 1. app/BackpackApp.tsx:133

> Sample data: three made-up newsletters from two schools and a district.

- **Kind:** note
- **Clear:** 5.
- **Friendly:** 5.
- **Helpful:** 5.
- **Honest:** 5. Checked against `samples/sample-results.json`: the items come from two schools and one district.
- **Better version:** None needed

### 2. app/BackpackApp.tsx:143 and 145-146

> Replace what is saved with the samples?

> Your children, your items and your checkmarks on this device will be replaced by the sample family and the sample items.

Built from two parts: the question on line 143 and the sentence under it on lines 145-146. Line 140 holds the question a second time, as the name of the group for screen readers.

- **Kind:** replace question
- **Clear:** 5.
- **Friendly:** 5.
- **Helpful:** 4. It does not say that this cannot be undone. The code has no way to bring the old data back.
- **Honest:** 5. `dataFromSamples` in lib/appData.ts replaces the children and the items and clears the checkmarks.
- **Better version:** Replace what is saved with the samples? Your children, your items and your checkmarks on this device will be replaced by the sample family and the sample items. This cannot be undone.

### 3. app/BackpackApp.tsx:161-162

> The samples could not be saved on this device. They will be gone when you reload the page.

- **Kind:** problem message
- **Clear:** 5.
- **Friendly:** 5.
- **Helpful:** 3. It gives no next step and no likely cause. The parent does not know whether to try again or what to change.
- **Honest:** 4. It is true when it first shows. But it is only cleared by loading the samples again (line 109). If a later change is saved (a checkbox or a family change saves everything, items included), the message still stays on screen.
- **Better version:** The samples could not be saved on this device. You can still look at them now, but they will be gone when you reload the page. This can happen in a private window or when the browser's storage is full.

### 4. app/TodoSection.tsx:48

> Nothing to do.

- **Kind:** empty state
- **Clear:** 4. It can be read as "all done", even when no newsletter has been loaded yet.
- **Friendly:** 5.
- **Helpful:** 4. It does not say where to-dos come from.
- **Honest:** 3. lib/todo.ts keeps an action item with no date out of this list and leaves it in Reminders only. So this line can show while Reminders holds something the parent has to do.
- **Better version:** No to-dos with a date yet. Things with no date are under Reminders.

### 5. app/TodoSection.tsx:131-132

> The checkmark could not be saved on this device. It will be gone when you reload the page.

- **Kind:** problem message
- **Clear:** 5.
- **Friendly:** 5.
- **Helpful:** 3. It gives no next step and no likely cause.
- **Honest:** 4. The same message shows when the parent unchecks a box and the save fails. In that case the checkmark comes back on reload. It is not gone.
- **Better version:** This change could not be saved on this device. It will be lost when you reload the page. This can happen in a private window or when the browser's storage is full.

### 6. app/RemindersSection.tsx:33

> No reminders.

- **Kind:** empty state
- **Clear:** 5.
- **Friendly:** 5.
- **Helpful:** 4. It does not say what would show here.
- **Honest:** 5.
- **Better version:** No reminders yet. Things with no date will show here.

### 7. app/WeekView.tsx:57

> No items yet. Use the button above to load the samples.

- **Kind:** empty state
- **Clear:** 5.
- **Friendly:** 5.
- **Helpful:** 5.
- **Honest:** 5. The "Load sample newsletters" button is placed above the week in app/BackpackApp.tsx.
- **Better version:** None needed

### 8. app/WeekView.tsx:58

> None of the items has a date.

- **Kind:** empty state
- **Clear:** 4. It does not say that this is why no week is shown.
- **Friendly:** 5.
- **Helpful:** 3. It does not say where the items are. The parent sees an empty Week section and no next step.
- **Honest:** 5. It shows only when there are items, no week was saved, and no item has a date that can be read.
- **Better version:** None of your items has a date, so there is no week to show. You can find them under Reminders.

### 9. app/WeekView.tsx:94

> Nothing on this day.

- **Kind:** empty state
- **Clear:** 5.
- **Friendly:** 5.
- **Helpful:** 5.
- **Honest:** 5.
- **Better version:** None needed

### 10. app/WeekView.tsx:195-196

> Conflict

> with {other.title}

Built from parts: the word "Conflict" in a red label (line 195), then "with " and the title of the other item (line 196). The title comes from the newsletter and is not judged.

- **Kind:** warning
- **Clear:** 5.
- **Friendly:** 5.
- **Helpful:** 4. It does not say why the two clash (the times overlap, and they are at different schools).
- **Honest:** 4. lib/conflicts.ts counts an item with no end time as lasting one hour. The flag states a clash as certain even when it rests on that guess.
- **Better version:** Conflict: this may overlap with {other.title} at another school.

### 11. app/FamilySection.tsx:118

> This child could not be added.

- **Kind:** problem message
- **Clear:** 5.
- **Friendly:** 5.
- **Helpful:** 2. It gives no reason and no next step.
- **Honest:** 5. The code returns before anything is saved, so the child is not added. Note: as the code stands, this line shows only if the form passes its check and adding still fails, which lib/family.ts does not allow. It is a backup message.
- **Better version:** This child could not be added. Check the name, grade, school and color, then try again.

### 12. app/FamilySection.tsx:146

> This child could not be changed.

- **Kind:** problem message
- **Clear:** 5.
- **Friendly:** 5.
- **Helpful:** 2. It gives no reason and no next step.
- **Honest:** 5. The code returns before anything is saved.
- **Better version:** This child could not be changed. Check the name, grade, school and color, then try again.

### 13. app/FamilySection.tsx:173-174

> Add each child with a name, a grade, a school, and a color. The list is saved on this device only.

- **Kind:** note
- **Clear:** 5.
- **Friendly:** 5.
- **Helpful:** 5.
- **Honest:** 5. lib/storage.ts writes the family to the browser's own storage and sends it nowhere.
- **Better version:** None needed

### 14. app/FamilySection.tsx:179

> The family could not be saved on this device. It will be gone when you reload the page.

- **Kind:** problem message
- **Clear:** 5.
- **Friendly:** 5.
- **Helpful:** 3. It gives no next step and no likely cause.
- **Honest:** 3. It says the family will be gone. When an earlier family was saved, that earlier family comes back on reload (lib/storage.ts `loadData`). Only the last change is lost. A parent could think every child will be lost.
- **Better version:** Your change to the family could not be saved on this device. It will be lost when you reload the page. This can happen in a private window or when the browser's storage is full.

### 15. app/FamilySection.tsx:184

> No children yet. Add your first child below.

- **Kind:** empty state
- **Clear:** 5.
- **Friendly:** 5.
- **Helpful:** 5.
- **Honest:** 5. The "Add a child" form is below this line.
- **Better version:** None needed

### 16. app/FamilySection.tsx:225

> Remove {child.name}?

Built from parts: "Remove ", the child's name, and "?". Line 224 holds the same words as the name of the group for screen readers.

- **Kind:** replace question (asked before a child is removed from what is saved)
- **Clear:** 5.
- **Friendly:** 5.
- **Helpful:** 4. It does not say what happens to the items. The code keeps every item and works the tags out again (lib/appData.ts `withFamily`).
- **Honest:** 5.
- **Better version:** Remove {child.name} from the family? The items stay. Items only for {child.name} will show as Not applicable.

### 17. lib/family.ts:132

> Type the child's name.

- **Kind:** problem message
- **Clear:** 5.
- **Friendly:** 5.
- **Helpful:** 5.
- **Honest:** 5.
- **Better version:** None needed

### 18. lib/family.ts:133

> Choose a grade.

- **Kind:** problem message
- **Clear:** 5.
- **Friendly:** 5.
- **Helpful:** 5.
- **Honest:** 5.
- **Better version:** None needed

### 19. lib/family.ts:134

> Type the name of the child's school.

- **Kind:** problem message
- **Clear:** 5.
- **Friendly:** 5.
- **Helpful:** 5.
- **Honest:** 5.
- **Better version:** None needed

### 20. lib/family.ts:135

> Choose a color.

- **Kind:** problem message
- **Clear:** 5.
- **Friendly:** 5.
- **Helpful:** 5.
- **Honest:** 5.
- **Better version:** None needed

### 21. lib/family.ts:138

> There is already a child named ${name}. Use a different name.

Built from parts: `${name}` is the name the parent typed.

- **Kind:** problem message
- **Clear:** 5.
- **Friendly:** 5.
- **Helpful:** 5.
- **Honest:** 5.
- **Better version:** None needed

### 22. lib/family.ts:146

> Every color is already taken by another child.

- **Kind:** problem message
- **Clear:** 5.
- **Friendly:** 5.
- **Helpful:** 3. The parent is stuck and it gives no next step. The app has six colors (lib/family.ts lines 41-48) and each child needs their own.
- **Honest:** 5. It shows only when no color in the list is free.
- **Better version:** All six colors are in use, and each child needs their own. To add another child, remove one first.

### 23. lib/family.ts:151

> ${owner.name} already has ${words}. Choose a different color.

Built from parts: `${owner.name}` is the other child's name. `${words}` is the color's name, for example "Teal", or the words "that color".

- **Kind:** problem message
- **Clear:** 5.
- **Friendly:** 5.
- **Helpful:** 5.
- **Honest:** 5.
- **Better version:** None needed

## Not sure if it counts

Loading lines:

- app/BackpackApp.tsx:54 "Loading what is saved on this device..."
- app/FamilySection.tsx:77 "Loading your family..."

Help text and descriptions:

- app/page.tsx:13 "School newsletters, turned into one clear week for every child." (the line under the app's name)
- app/layout.tsx:7 "School newsletters turned into one weekly view." (the description the browser keeps for the page)
- app/TodoSection.tsx:51 "Things to do from every week, soonest first."
- app/RemindersSection.tsx:36 "Things to keep in mind. The newsletter gives no date for them."
- app/FamilySection.tsx:361 "Write the school&apos;s full name, the same way every time."

Labels on an item:

- app/WeekView.tsx:151 and app/TodoSection.tsx:98 "Only if" (followed by a condition that comes from the newsletter data)
- app/WeekView.tsx:181 "Not applicable"
- app/TodoSection.tsx:83 "Done"
- app/TodoSection.tsx:103 "Due {due}"
- app/WeekView.tsx:202 "From the newsletter: "
- app/FamilySection.tsx:219 "Color: {colorName(child.color)}"

Messages in lib/extract.ts. No file in app/ uses lib/extract.ts, so no screen in app/ shows them. They may be text only a programmer sees:

- lib/extract.ts:131 "Extraction can only run on the server."
- lib/extract.ts:135 "There is no newsletter text to read."
- lib/extract.ts:138 "The newsletter has no school or district name."
- lib/extract.ts:147 "The AI key is missing. Set ANTHROPIC_API_KEY in .env.local and start the app again."
- lib/extract.ts:154 "The model name is missing. Set EXTRACTION_MODEL in .env.local and start the app again."
- lib/extract.ts:184 "The AI service could not be reached. Try again in a minute."
- lib/extract.ts:193 and 416 "The AI service answered with an error (...)."
- lib/extract.ts:195 "The AI service sent a reply that could not be read."
- lib/extract.ts:215 "The AI's reply has no content to read."
- lib/extract.ts:226 "The AI's reply holds no text."
- lib/extract.ts:234 "The AI's reply was cut off before the list ended. Try a shorter newsletter."
- lib/extract.ts:242 "The AI's reply is not valid JSON, so it could not be read."
- lib/extract.ts:245 "The AI's reply is not a list of items."
- lib/extract.ts:276 to 331: the sentences that start "Item N in the AI's reply ..."

## Not checked

- **Passcode messages and the SPEC.md passcode note.** `SPEC.md` sets this wording: "Pasting is limited to the owner. Click Load sample newsletters to see how it works." A search of app/ and lib/ found no passcode box and no such note. There was nothing to score, so no message in this report carries "Wording is set in SPEC.md".
- **Paste messages.** No paste box, no school picker, and no size-limit message were found in app/. Nothing to score.
- **"Clear the app".** No "Clear the app" button and no question before clearing were found in app/. Nothing to score.
- **How the messages look on screen.** Not run. The Judge read the code only and did not open the app.

## Verdict

- **Verdict:** REVISE
- **Reason:** Messages 3, 4, 5, 8, 11, 12, 14 and 22 each have a score of 3 or lower.
