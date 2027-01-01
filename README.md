# Backpack Brief

Backpack Brief turns school and district newsletters into one weekly view with deadlines and a to-do list, for any parent of a school-age child.

## Demo video

[Watch the 55-second demo](docs/backpack-brief-demo.mp4). It shows the app with the sample newsletters, then the agent team that built it. The video has captions and no sound.

## Screenshots

![The week of January 11 with the conflict flag](docs/images/week-conflict.png)

*The week of January 11, 2027. Family Math Night and the Winter Band Concert are flagged as a conflict on Thursday evening.*

![The to-do list](docs/images/todo-list.png)

*The to-do list. Action items from every week, soonest first, each with a checkbox.*

![The family list](docs/images/family-list.png)

*The family list. Lily and Ava, each with a grade, a school, and a color.*

## What version 1.0 does

- **Load sample newsletters.** One button loads the saved results for three made-up newsletters.
- **Weekly view.** One week at a time for all children, with arrows for the previous and next week.
- **Child tags.** Each item shows the child's name in that child's color.
- **Original sentence.** Each item shows the sentence it came from.
- **Conflict flags.** Two events at different schools that overlap in time are flagged.
- **To-do list.** Action items with checkboxes. A checked item stays checked after you close the page.
- **Reminders.** Items with no date sit in their own section.
- **"Only if" and "Not applicable" labels.** A conditional date is marked "Only if". An item for a grade or school no child is in is greyed out.
- **Family setup.** Add, change, and remove children, each with a name, grade, school, and color.
- **Saved on the device.** Everything is kept in the browser, and you do not need an account. On the branch `neon-save`, a signed-in person can also save one copy to a database.

## What version 1.0 is

Version 1.0 shows saved results. The results come from real AI runs on three made-up newsletters: Maple Grove Elementary, Ridgeview Middle School, and the Cedar Valley School District. The app is live at https://backpack-brief.vercel.app/ with the made-up samples. It also runs on your own computer. Pasting your own newsletter and the "Clear the app" button are planned for the next version. The full plan is in the [roadmap](ROADMAP.md).

## What is live today

On December 30, 2026 the branches `clerk-sign-in` and `neon-save` were combined into `main`. The live site now has the optional sign-in and the saved copy. The two sections below were written while each was still a branch. They are kept as the record of what each one does and how it was checked. Where they say "not on the live site", that was true on the day they were written. `main` now holds the same code, so the note about keys under "How to run it" goes for `main` too.

## Optional sign-in (on the branch `clerk-sign-in`)

This branch adds "Sign in" and "Sign up" buttons. A service called Clerk runs the sign-in. Signing in is optional, and for now it changes nothing else on that branch: every part of the app works without an account.

What Clerk receives, as checked on a test setup:

- Opening the page contacts Clerk, even if you never sign in. Clerk gets details about your browser and device, such as the browser type, the operating system and your language. On a first visit, your browser is sent to Clerk's address for a moment and then back to this page.
- Clerk sets cookies and saves a few small entries in your browser's storage. One of the cookies marks this browser and can stay for about a year.
- Clerk's code runs on the app's server each time a page is opened.
- If you sign up, what you type into Clerk's window goes to Clerk.

On the branch `clerk-sign-in`, your children, your items and your checkmarks stay on your device. This app never hands your children, your items or your checkmarks to Clerk.

This branch is not part of version 1.0 and is not on the live site. It was added outside the agent team's loop and then checked by the Tester.

This was checked with test keys on one computer. A live site may behave differently.

## Saving to an account (on the branch `neon-save`)

This branch starts from `clerk-sign-in`. Everything except the saved copy works without an account.

If you do not sign in, your children, your items and your checkmarks stay on this device. If you sign in, three buttons appear under "Your saved copy". This app does not send your family list, your district names, your items or your checkmarks anywhere until you click "Save to my account". That click sends them to this app's server, which keeps one copy for you in a database run by a service called Neon. The copy is kept under the id Clerk gives your account, with the time of the save. A new save replaces the old copy. "Load my saved copy" brings that copy back to this device. "Delete my saved copy" removes it from the database; what is on this device stays. Signing out does not delete the saved copy. This app never hands your children, your items or your checkmarks to Clerk. Use made-up names only.

To run this branch you need a Neon database address of your own in `.env.local`, as `DATABASE_URL`. One command creates the table. Running it a second time deletes nothing:

```
node --env-file=.env.local scripts/setup-database.mjs
```

How this was checked: the server's rules were checked with stand-ins for Clerk and for the database. A real save, load and delete were checked by the owner, signed in, with test keys on one computer. A live site may behave differently.

This branch is not part of version 1.0 and is not on the live site.

## How to run it

You need Node.js on your computer. The project was built with Node.js 24. No key and no passcode are needed.

On the branches `clerk-sign-in` and `neon-save`, the sign-in buttons need two Clerk test keys of your own in `.env.local`. Running those branches without keys has not been checked.

1. Download or clone this repository.
2. Open a terminal in the `backpack-brief` folder.
3. Install the packages:

   ```bash
   npm install
   ```

4. Start the app:

   ```bash
   npm run dev
   ```

5. Open `http://localhost:3000` in a browser.
6. Click "Load sample newsletters". The page opens on the week of January 11, 2027.
7. Look at Thursday, January 14 for the conflict flag. Scroll down for the to-do list, the reminders, and the family list.
8. To stop the app, press Ctrl and C in the terminal.

To run the free tests:

```bash
npm test
```

## How it was built

This project was built by an AI agent team in Claude Code. A human owner approved the plan, answered every open question, and approved every commit. Inside the team's loop no agent uploads: a hook blocks every `git push` by an agent, and the owner uploads. After version 1.0, a few uploads were made by a coaching assistant outside the team, each at the owner's direct request.

### The agent graph

```mermaid
flowchart TD
    Owner([Owner])
    Lead[Team lead]
    Planner[Planner]
    Builder[Builder]
    Tester[Tester]

    Spec[/"SPEC.md"/]
    Tasks[/"work/tasks.md"/]
    Notes[/"work/build-notes.md"/]
    Report[/"work/test-report.md"/]
    Status[/"work/status.md"/]

    GatePlan{{Human gate: approve the plan}}
    GateCommit{{Human gate: approve the commit}}
    GateStop{{Human gate: the owner decides}}
    Upload([Owner uploads])

    Owner -->|sets the goal| Spec
    Spec --> Planner
    Planner --> Tasks
    Tasks --> GatePlan
    GatePlan -->|yes| Lead
    Lead -->|one task, tries used plus 1| Builder
    Builder -->|code| Notes
    Notes --> Tester
    Tester --> Report
    Report --> Lead
    Lead -->|pass| GateCommit
    GateCommit -->|yes| Commit[Team lead commits]
    Commit --> Upload
    Commit -->|next task| Lead
    Lead -->|revise, tries used below 3| Builder
    Lead -->|escalate, or third failed try| GateStop
    Lead -.->|after every step| Status
```

Other human gates: installing a package, any AI call that costs money, deleting files, changing the rule files, putting the app online, and making anything public.

### The team

| Agent | Job | May never |
|---|---|---|
| Team lead | Hands out one task at a time, keeps the status, commits after a pass and the owner's yes | Build or test a task, skip the Tester, overrule the Tester, commit without a pass, upload |
| Planner | Turns the spec into small numbered tasks | Write app code or tests, add anything the spec leaves out, change the spec |
| Builder | Builds exactly one task and writes the build notes | Edit the tests or the sample data, install a package or make a paid AI call without a yes, build ahead, commit |
| Tester | Checks one finished task and answers pass, revise, or escalate | Edit app code, weaken or skip a test, pass with a check not run, commit |

### Skills and hooks

Skills:

- **item-rules.** The owner's rules for items: how an item is read, merged, tagged by child, flagged as a conflict, and where it is shown.
- **webapp-testing.** A toolkit for testing a local web app in a real browser with Playwright.

Hooks:

- **block-dangerous.** Stops risky terminal commands before they run, such as `rm -rf`, a `git push` by an agent, or a command that would make the repository public.
- **protect-files.** Stops file changes to env files, the settings files, the hooks, and the sample data.
- **log-commands.** Writes every terminal command to a log that stays on the computer.

### Build numbers

| What | Number |
|---|---|
| Tasks built in version 1.0 | 16 |
| Tasks the Tester passed on the first try | 14 |
| Tasks that needed a second try | 3 |
| Tasks that were escalated to the owner | 1 |
| Tasks that needed a third try | 0 |
| Free tests | 1356, all passing |
| Lines checked in a real browser | 147, all passing |
| Paid AI calls | 12, all made by the owner |
| Tasks done as of January 1, 2027, with sign-in and saving | 22 |
| Free tests as of January 1, 2027 | 2064, all passing |
| Lines checked in a real browser as of December 30, 2026 | 178, all passing |

The three second tries: one after a "revise" from the Tester, one after an escalation, and one that the Tester passed but the owner sent back for three changes.
