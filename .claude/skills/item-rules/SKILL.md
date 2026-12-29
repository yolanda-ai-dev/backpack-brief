---
name: item-rules
description: "The owner's rules for the items Backpack Brief takes from a newsletter: how an item is read, merged, tagged by child, flagged as a conflict, and where it is shown. Use it whenever a task builds, changes, or checks code or a screen that handles items. Not for project setup, saving in the browser, the passcode, or how the page looks."
---

# Item rules

This is the short card. The record is "Approved by the owner" in `work/status.md`, together with `SPEC.md` and `TEAM.md`. If this file and that record disagree, stop and tell the team lead. Do not pick one yourself.

## Reading an item

- The AI only reads the newsletter. Duplicates, child tags, and conflicts are plain code, so they give the same result every run.
- An "arrive by" or "due by" time is not a start time. The start time stays empty and the time stays in the title.
- Elementary means kindergarten to 5th grade. Middle means 6th to 8th. High means 9th to 12th.
- A date in words, such as "this Friday", is worked out from the newsletter's own date. If the newsletter gives no day at all, the item has no date.
- Today's date is sent to the AI only as a fallback, for a newsletter with no date of its own.
- Every item keeps its original sentence, word for word.
- One bad item in the AI's reply refuses the whole reply.

## Merging duplicates

- A merge happens only inside one source, or between one school and the district.
- Two items from two different schools never merge, even with the same title.
- A school's item never merges with a district item that is for all students.
- Two titles that differ by one word count as the same only between a school's item and a district item. Inside one source they stay two items. A wrong merge is worse than a doubled item, so when unsure, keep two items. It merges only when exactly one item on each side matches.
- The January 13 early release from Maple Grove and from the district must merge into one, in every saved run. The item kept still has the 12:15 time.
- When a school's item and a district item merge, dropping the district's original sentence is fine.
- When two district items merge, keeping the narrower title and sentence is fine in version 1.
- With three items together (a district item for grades, a district item for all, a school's item), the same rules hold. The school's item must not end up merged with the one for all students.
- Two "regular day" items for Ava on January 13 are fine in version 1.

## Child tags

- An item for a whole school gets the tag of each child at that school.
- A district item for all students gets every child's tag.
- An item for a grade no child is in, or from a school no child attends, is "Not applicable". It stays visible on its date, greyed out, with no child tag.
- Task 8 always passes the district list to the duplicates and tagging functions.
- Child tags, "Not applicable" marks, and conflicts are worked out again from the items and the family whenever the family changes, by the same plain code. Removing a child never deletes an item: the item stays and its tag goes.

## Conflicts

- Two items conflict when they are on the same date, belong to different children at different schools, both have a start time, and their times overlap.
- An item with no end time counts as lasting one hour.
- An item over several days counts on each of its days.
- A district item is never part of a conflict.
- A "Not applicable" item and an "only if" item are never part of a conflict.
- A family with one child has no conflicts.

## Where an item shows

- An item with no date goes in the Reminders section, under no day.
- An action item with no date stays in Reminders only. It is not in the to-do list.
- A "Not applicable" item is never in the to-do list.
- A conditional item shows as "only if" with its condition, not as a firm date.

## Example

The Ridgeview newsletter tells band students to arrive by 5:45 PM for the Winter Band Concert on January 14.

- Good: an item with no start time, and "5:45 PM" kept in its title. Only the concert itself (18:30) is flagged against Family Math Night (18:00).
- Bad: the same item with a start time of 17:45. Plain code then flags a second, false conflict with Family Math Night.

## Never

- Never guess a date or a time. Working out "this Friday" from the newsletter's own date, or "elementary" into kindergarten to 5th grade, is not guessing.
- Never merge items from two different schools.
- Never put a district item, a "Not applicable" item, or an "only if" item in a conflict.
- Never let the AI decide a duplicate, a child tag, or a conflict.
- Never change the nine traps in `data/README.md` or a ruling in `work/status.md` to fit the app.
- Never use anything but the made-up newsletters in `data/`.
