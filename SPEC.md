# Backpack Brief: Version 1 Spec

## Problem
A busy parent gets newsletters from the district, each school, and individual teachers. There are too many to read closely, so dates and deadlines get missed or are learned at the last minute. The cost is missed deadlines for projects, events, performances, picture day, and field trips, plus stress and disappointment for the children and the parent.

## Users
Any parent of a school-age child, with one child or several, who gets school and district newsletters by email. The parent uses Backpack Brief on a computer and on a phone. Child tags and conflict flags apply when there is more than one child.

## Must-have features
1. **Paste and extract.** The parent pastes newsletter text and picks its school. The app pulls out the dates and action items. Each item shows the original sentence it came from.
2. **Weekly view.** One view of everything for all children, one week at a time, with arrows for the previous and next week.
3. **To-do list.** Action items with checkboxes to mark them done.
4. **Child tags.** Each item is tagged by child, with a color per child.
5. **Conflict flags.** Clashes between schools are flagged.

Supporting pieces:
- **Family setup.** A short list of children, each with a name, grade, school, and color.
- **Reminders section.** A place for items with no firm date.
- **"Load sample newsletters" button.** Loads results saved ahead of time, so it is fast and the same for every visitor. It opens on the week of January 11, 2027.
- **"Clear the app" button.** Removes everything so the parent can start fresh.
- **Saved on the device.** Items are stored in the browser. The phone and the computer each keep their own list.
- **Passcode on pasting.** Only the owner can paste. Next to the passcode box, visitors see this note: "Pasting is limited to the owner. Click Load sample newsletters to see how it works."

## Not in version 1
First things to add if the core works early, in this order:
1. Same list on phone and computer
2. Review screen to fix or delete extracted items
3. "Due soon" highlight
4. Read a photo of a paper newsletter
5. "Add to calendar" download

Left out completely:
- Reading newsletters straight from the email inbox
- Repeating events
- Sharing between two parents
- Languages other than English
- Messages sent by the app
- Accounts with login

## Tech choices
- **Next.js** builds the web app. It works on a phone and a computer.
- **Vercel** puts the app online, on its free plan.
- **Browser storage** holds the items. There is no database in version 1.
- **GitHub** holds the public code.
- **AI extraction.** The pasted text goes to a small private piece of code on the server. That code asks an AI model (Claude) to return a list of items. Plain code in the app then removes duplicates, flags conflicts, and matches grades to the children.
- **Model.** Start with the stronger model until all nine traps pass. Then test whether the cheaper model also passes. The owner decides which to keep.

Keeping the cost safe:
- Visitors use the sample button, which never calls the AI.
- Pasting needs the owner's passcode. The server checks it before calling the AI.
- A monthly spend limit is set in the AI account.
- The API key stays in `.env.local` and in Vercel's private settings. It never goes in the code or in Git.
- Pasted text has a size limit.

Rules that still apply:
- Use only the made-up sample newsletters in `data/`.
- Pasted text is sent to the AI service. Read its data policy before using real newsletters.

## Done means
1. I open the live link on a computer and click "Load sample newsletters."
2. The weekly view shows items from Maple Grove Elementary, Ridgeview Middle School, and the Cedar Valley district.
3. Every item has a child tag in that child's color and shows the original sentence it came from.
4. The conflict between Family Math Night and the Winter Band Concert on the evening of January 14 is flagged.
5. I check off a to-do item, close the page, reopen it, and the item is still checked.
6. I clear the app, paste one of the three sample newsletters by hand, pick its school, and its items appear correctly.
7. I open the same link on a phone and every step above works and is easy to read.
8. I clear the app, paste all three sample newsletters by hand so the extraction runs for real, and all nine traps come out right:
   1. **Conflict.** Family Math Night and the Winter Band Concert are flagged on the evening of January 14.
   2. **Duplicate.** The January 13 early release appears once.
   3. **Different days.** On January 13, Lily is dismissed at 12:15 PM and Ava has a full day.
   4. **Relative dates.** "This Friday" is January 8. "The following Friday" is January 22.
   5. **Correction.** The Science Fair is on January 21 only, never January 20.
   6. **Not for these children.** 8th grade High School Information Night and kindergarten registration are marked not applicable.
   7. **Conditional.** The February 12 snow make-up day shows as "only if", not as a firm date.
   8. **No date.** "Sneakers on PE days" is a reminder with no date.
   9. **Deadline apart from event.** The field trip is January 22. The permission slip and $8 are due January 15.
9. **Demo.** In under 60 seconds I can show loading the samples, the color-coded week, the January 14 conflict, the original sentence for one item, and checking off a to-do.

If time runs short, relax check 7 (phone) first. Conflict flags is the last thing to simplify, because it is the main moment in the demo.
