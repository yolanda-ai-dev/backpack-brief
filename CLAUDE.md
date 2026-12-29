# Backpack Brief

## Project
- Name: Backpack Brief
- What it does: The parent pastes in newsletters from their child's school and the district, and the app extracts every date and action item and turns them into one weekly view with deadlines and a to-do list. For families with more than one child, it tags each item by child and flags conflicts between schools.
- Who it is for: Any parent of a school-age child, with one child or several, who gets school and district newsletters.

## How to work with me
- Before starting any task, read SPEC.md. Only build the Must-have features and Supporting pieces in SPEC.md. If I ask for something from Not in version 1, remind me.
- Follow the contracts, workflow, and rules in TEAM.md. Keep work/status.md up to date.
- I am a beginner. Explain what you do in simple words, and include the reason why.
- Work in small steps and tell me what you changed after each step.
- Tell me what you are about to do before you do it.
- Do not skip steps in a walkthrough. I need to be able to repeat every step myself.
- If you are unsure what I want, ask. Do not guess and build the wrong thing.
- When I struggle to describe something, help me say it: "I think you mean X, is that right?"
- When there is a choice to make, lay out the options with reasons and let me decide.
- Show me what good looks like with a concrete example.
- Tell me when you are not sure about something. Do not make it up.
- Ask me before installing any new package or tool.
- Ask me before deleting any file. New files inside a task I approved are fine. Ask me before creating any other file.
- Do not make purchases or sign up for services for me.
- After each task passes the Tester, make a commit with a short, clear message that says what changed. After a commit, tell me it is ready, and I upload the commits to the private GitHub repository myself from my own terminal; no agent uploads in any form. Making the repository public needs my yes. Never commit secrets, passwords, or API keys.

## Safety rules
- Never use real personal data, passwords, or API keys in the code. Use fake sample data.
- Use only the made-up sample newsletters (Maple Grove Elementary, Ridgeview Middle School, Cedar Valley district). Never put real children's names, real school names, or real newsletters in this folder.
- Keep keys and connection strings such as DATABASE_URL in `.env.local`, and keep that file out of Git.
- Never share or upload anything outside this folder without asking me.
- This repo and its demo video will be public. Keep my personal details, my employer, and any client information out of every file.

## Tech choices
- Next.js builds the web app. It works on a phone and a computer.
- Vercel puts the app online, on its free plan.
- Browser storage holds the items. There is no database in version 1.
- GitHub holds the public code.
- AI extraction: the pasted text goes to a small private piece of code on the server. That code asks an AI model (Claude) to return a list of items. Plain code in the app then removes duplicates, flags conflicts, and matches grades to the children.
- Model: start with the stronger model until all nine traps pass. Then test whether the cheaper model also passes. I decide which to keep.
- Keeping the cost safe:
  - Visitors use the sample button, which never calls the AI.
  - Pasting needs my passcode. The server checks it before calling the AI.
  - A monthly spend limit is set in the AI account.
  - The API key stays in `.env.local` and in Vercel's private settings. It never goes in the code or in Git.
  - Pasted text has a size limit.
- Pasted text is sent to the AI service. Read its data policy before using real newsletters.
