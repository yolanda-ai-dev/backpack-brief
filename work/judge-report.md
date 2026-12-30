# Judge report

- **Date:** December 29, 2026
- **Files read:** `app/BackpackApp.tsx`, `app/FamilySection.tsx`, `app/RemindersSection.tsx`, `app/TodoSection.tsx`, `app/WeekView.tsx`, `app/page.tsx`, `app/layout.tsx`, `app/globals.css`, `lib/appData.ts`, `lib/child.ts`, `lib/childTags.ts`, `lib/conflicts.ts`, `lib/duplicates.ts`, `lib/extract.ts`, `lib/family.ts`, `lib/item.ts`, `lib/itemDisplay.ts`, `lib/joinSteps.ts`, `lib/sampleSettings.ts`, `lib/storage.ts`, `lib/todo.ts`, `lib/week.ts`. Also `CLAUDE.md`, `SPEC.md`, `TEAM.md`. `app/favicon.ico` is a picture and holds no text.
- **Messages judged:** 22

How messages are copied: a message that runs over several lines in the code is copied with its line breaks turned into single spaces. Where the code writes `&apos;`, it is copied as `&apos;`. The parent sees an apostrophe there.

## Messages

### 1. app/BackpackApp.tsx:133

> Sample data: three made-up newsletters from two schools and a district.

- **Kind:** note
- **Clear:** 5.
- **Friendly:** 5.
- **Helpful:** 5.
- **Honest:** 5. Checked against `SPEC.md` and `CLAUDE.md`, which name two schools and one district and three made-up newsletters. The sample file itself is outside my inputs and was not opened.
- **Better version:** None needed

### 2. app/BackpackApp.tsx:143

> Replace what is saved with the samples?

- **Kind:** replace question
- **Clear:** 5.
- **Friendly:** 5.
- **Helpful:** 5.
- **Honest:** 5. `loadSamples` (line 107) replaces the family, the items and the checkmarks.
- **Better version:** None needed

### 3. app/BackpackApp.tsx:145-146

> Your children, your items and your checkmarks on this device will be replaced by the sample family and the sample items.

- **Kind:** replace question
- **Clear:** 5.
- **Friendly:** 5.
- **Helpful:** 4. It does not say that the old data cannot be brought back. The code has no undo.
- **Honest:** 5. `dataFromSamples` in `lib/appData.ts:79` puts the sample family and items in place and keeps no checkmark.
- **Better version:** Your children, your items and your checkmarks on this device will be replaced by the sample family and the sample items. This cannot be undone.

### 4. app/BackpackApp.tsx:161-163

> The samples could not be saved on this device. You can still look at them now, but they may be gone when you reload the page. This can happen when the browser&apos;s storage is full or turned off.

- **Kind:** problem message
- **Clear:** 5.
- **Friendly:** 5.
- **Helpful:** 4. It names the likely cause but not the step to take after fixing it.
- **Honest:** 5. `keep` (line 80) puts the samples on screen even when `saveData` returns false. Remark: this message is only reset by the next load of the samples (line 109). It stays on screen if a later change, such as a checkmark, saves everything. "May be gone" still holds as a maybe.
- **Better version:** The samples could not be saved on this device. You can still look at them now, but they may be gone when you reload the page. This can happen when the browser's storage is full or turned off. Once that is fixed, click Load sample newsletters again.

### 5. app/FamilySection.tsx:120

> This child could not be added. Check the name, grade, school and color, then try again.

- **Kind:** problem message
- **Clear:** 5.
- **Friendly:** 5.
- **Helpful:** 5.
- **Honest:** 5. It is shown only when the child was not added (lines 117-122). It is a fallback: the messages from `lib/family.ts` come first.
- **Better version:** None needed

### 6. app/FamilySection.tsx:151

> This child could not be changed. Check the name, grade, school and color, then try again.

- **Kind:** problem message
- **Clear:** 5.
- **Friendly:** 5.
- **Helpful:** 5.
- **Honest:** 5. It is shown only when the change was not made (lines 148-153). It is a fallback, like message 5.
- **Better version:** None needed

### 7. app/FamilySection.tsx:179-180

> Add each child with a name, a grade, a school, and a color. The list is saved on this device only.

- **Kind:** note
- **Clear:** 5.
- **Friendly:** 5.
- **Helpful:** 5.
- **Honest:** 5. `saveData` in `lib/storage.ts:99` writes to the browser's storage and nowhere else.
- **Better version:** None needed

### 8. app/FamilySection.tsx:185-186

> Your change to the family could not be saved on this device. It may be lost when you reload the page. This can happen when the browser&apos;s storage is full or turned off.

- **Kind:** problem message
- **Clear:** 5.
- **Friendly:** 5.
- **Helpful:** 4. It names the likely cause but not the step to take after fixing it.
- **Honest:** 5. `keep` (line 108) sets it after every family change, from what `saveData` returned.
- **Better version:** Your change to the family could not be saved on this device. It may be lost when you reload the page. This can happen when the browser's storage is full or turned off. Once that is fixed, make the change again.

### 9. app/FamilySection.tsx:191

> No children yet. Add your first child below.

- **Kind:** empty state
- **Clear:** 5.
- **Friendly:** 5.
- **Helpful:** 5.
- **Honest:** 5. The "Add a child" form is below it (line 273).
- **Better version:** None needed

### 10. app/TodoSection.tsx:48

> No to-dos with a date yet. Things with no date are under Reminders.

- **Kind:** empty state
- **Clear:** 5.
- **Friendly:** 5.
- **Helpful:** 5.
- **Honest:** 5. `todoItems` in `lib/todo.ts:31` leaves out items with no date, and `itemsWithNoDate` puts those in Reminders.
- **Better version:** None needed

### 11. app/TodoSection.tsx:131-132

> The checkmark could not be saved on this device. Your last change may be lost when you reload the page. This can happen when the browser&apos;s storage is full or turned off.

- **Kind:** problem message
- **Clear:** 5.
- **Friendly:** 5.
- **Helpful:** 4. It names the likely cause but not the step to take after fixing it.
- **Honest:** 5. It is set after every click on a checkbox (line 69), from what the save returned.
- **Better version:** The checkmark could not be saved on this device. Your last change may be lost when you reload the page. This can happen when the browser's storage is full or turned off. Once that is fixed, click the checkbox again.

### 12. app/WeekView.tsx:57

> No items yet. Use the button above to load the samples.

- **Kind:** empty state
- **Clear:** 5.
- **Friendly:** 5.
- **Helpful:** 5.
- **Honest:** 5. It is shown when there are no items (line 56), and the "Load sample newsletters" button is above the Week section (`app/BackpackApp.tsx:129`).
- **Better version:** None needed

### 13. app/WeekView.tsx:58

> None of your items has a date, so there is no week to show. You can find them under Reminders.

- **Kind:** empty state
- **Clear:** 5.
- **Friendly:** 5.
- **Helpful:** 5.
- **Honest:** 5. It is shown only when there are items and `weekToShow` in `lib/week.ts:172` finds no week. Items with no date are in Reminders (`lib/week.ts:130`).
- **Better version:** None needed

### 14. app/WeekView.tsx:94

> Nothing on this day.

- **Kind:** empty state
- **Clear:** 5.
- **Friendly:** 5.
- **Helpful:** 5. There is nothing to do.
- **Honest:** 5. It is shown when `itemsOnDay` gives no item for the day.
- **Better version:** None needed

### 15. app/RemindersSection.tsx:33

> No reminders.

- **Kind:** empty state
- **Clear:** 4. When the section is empty, nothing in it says what a reminder is. The line that explains it (line 36) shows only when there are reminders.
- **Friendly:** 5.
- **Helpful:** 5. There is nothing to do.
- **Honest:** 5. It is shown when no item is without a date.
- **Better version:** No reminders yet. Things with no date will show here.

### 16. lib/family.ts:132

> Type the child's name.

- **Kind:** problem message
- **Clear:** 5.
- **Friendly:** 5.
- **Helpful:** 5.
- **Honest:** 5. Returned when the name box is empty.
- **Better version:** None needed

### 17. lib/family.ts:133

> Choose a grade.

- **Kind:** problem message
- **Clear:** 5.
- **Friendly:** 5.
- **Helpful:** 5.
- **Honest:** 5. Returned when no grade from the list is chosen.
- **Better version:** None needed

### 18. lib/family.ts:134

> Type the name of the child's school.

- **Kind:** problem message
- **Clear:** 5.
- **Friendly:** 5.
- **Helpful:** 5.
- **Honest:** 5. Returned when the school box is empty.
- **Better version:** None needed

### 19. lib/family.ts:135

> Choose a color.

- **Kind:** problem message
- **Clear:** 5.
- **Friendly:** 5.
- **Helpful:** 5.
- **Honest:** 5. Returned when the color is not a readable color.
- **Better version:** None needed

### 20. lib/family.ts:138

> There is already a child named ${name}. Use a different name.

Built from parts: `${name}` is the name the parent typed, with spaces at the ends dropped.

- **Kind:** problem message
- **Clear:** 5.
- **Friendly:** 5.
- **Helpful:** 5.
- **Honest:** 5. Returned when another child has the same name, not counting capital letters (line 137).
- **Better version:** None needed

### 21. lib/family.ts:146

> All six colors are in use, and each child needs their own. A color becomes free when the child who has it is removed.

- **Kind:** problem message
- **Clear:** 5.
- **Friendly:** 5.
- **Helpful:** 5.
- **Honest:** 5. `COLOR_CHOICES` (line 41) has six colors. The message is returned only when the other children hold all six (lines 143-146). The form only offers these six colors, so each saved child holds one of them, and removing that child frees it.
- **Better version:** None needed

### 22. lib/family.ts:151

> ${owner.name} already has ${words}. Choose a different color.

Built from parts: `${owner.name}` is the name of the child who has the color. `${words}` is the color's name from `colorName` (for example Teal), or the text "that color" when the color is not one of the six choices (line 150).

- **Kind:** problem message
- **Clear:** 5.
- **Friendly:** 5.
- **Helpful:** 5.
- **Honest:** 5. Returned when another child has the chosen color and at least one color is still free.
- **Better version:** None needed

## Not sure if it counts

- `app/BackpackApp.tsx:54`: "Loading what is saved on this device..." A loading text. Not sure it is a note about what is saved.
- `app/FamilySection.tsx:77`: "Loading your family..." A loading text.
- `app/FamilySection.tsx:232`: "Remove {child.name}?" A question before a child is removed. My contract names the question before saved data is replaced, not removed.
- `app/FamilySection.tsx:368`: "Write the school&apos;s full name, the same way every time." A hint under a box in the form.
- `app/TodoSection.tsx:51`: "Things to do from every week, soonest first." A line that describes the section.
- `app/RemindersSection.tsx:36`: "Things to keep in mind. The newsletter gives no date for them." A line that describes the section.
- `app/page.tsx:13`: "School newsletters, turned into one clear week for every child." The line under the app's name.
- `lib/extract.ts`, lines 131, 135, 138, 147, 154, 184, 193, 195, 215, 226, 234, 242, 245, 276-331 and 416: the messages returned when extraction fails. No file in `app/` uses `lib/extract.ts` today (searched `app/` and `lib/` for `extractItems`, `readReply` and `lib/extract`), so no parent sees them as the code stands. Several are written for a programmer, for example "Set ANTHROPIC_API_KEY in .env.local and start the app again."

## Not checked

- The sample file `samples/sample-results.json` was not opened, because it is outside my inputs. Message 1 was checked against `SPEC.md` and `CLAUDE.md` only.
- The note set in `SPEC.md`, "Pasting is limited to the owner. Click Load sample newsletters to see how it works.", was not judged. I searched `app/` and `lib/` for "Pasting is limited" and for "passcode" and found no such message, and no passcode box. No message in this report has its wording set in `SPEC.md`.
- No message for "Clear the app" was judged. I searched `app/` and `lib/` for "Clear the app" and found nothing.
- Nothing was run. The scores come from reading the code only.

## Verdict

- **Verdict:** PASS
- **Reason:** Every score is 4 or 5. Scores of 4: Helpful on messages 3, 4, 8 and 11, and Clear on message 15.
