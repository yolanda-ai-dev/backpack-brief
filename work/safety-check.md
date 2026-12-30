# Final safety check

Run by the team lead on December 29, 2026, at the owner's request, at commit `a2abe94` ("Task 16: To-do list with checkboxes"). Nothing in the project was changed. This file is the only new file. It is not committed.

What was searched: all 90 tracked files, and every change in all 32 commits of the history. GitHub holds one branch, `main`, at `a2abe94`, the same commit as this computer. There are no other branches, no tags and no stashes.

No real value is written in this report. An address or a folder path is described in words, never shown.

## 1. Secrets and personal data

**Tracked files, as they are now**

| Searched for | Found |
|---|---|
| API keys, tokens, private keys (by their usual shapes) | Nothing |
| A value typed next to a key, passcode, password, token or secret name | Three lines, all made-up test values: `another-made-up-key` in `tests/extract.test.mjs`, and `made-up-word-7391` twice in `tests/storage.test.mjs`. The owner ruled on December 28, 2026 that the made-up passcode can stay |
| Network addresses (other than localhost, this computer's name for itself) | Nothing |
| Home folder paths | Nothing |
| Email addresses | One, twice: `john@example.com`, a made-up example inside the webapp-testing skill |
| The owner's name | Nothing |
| School names | The three sample names (Maple Grove Elementary, Ridgeview Middle School, Cedar Valley School District), and one more made-up name, "Pine Hollow Academy", in `tests/extract.test.mjs`, `work/build-notes.md` and `work/test-report.md`. Two more hits are not names: "School One Elementary" is a made-up spelling test in a test report, and "Only High School" is the start of a sentence |
| Children's names | Lily and Ava, and made-up test children: Milo, Juno, Pip, Zed, Noor, Kai, Sam, Zara, Tomas, Theo, Sol, Remy, Quin, Mira, Ines. I read them as made-up because they are only in `tests/` and the work notes. I cannot prove a name is not real |

**The whole history (every change in all 32 commits)**

| Searched for | Found |
|---|---|
| API keys, tokens, private keys | Nothing |
| Risky words in commit messages | Nothing |
| Email addresses | Only `john@example.com` |
| School names | The same list as in the tracked files |
| Network addresses | **One address, this computer's address on the home network, added by commit `8d88949` (Task 1) in two lines: one in `work/build-notes.md`, one in `work/test-report.md`.** Commit `676d6f8` took both lines out. No other commit adds a network address. So `8d88949` is the only commit that brought one in. The address can still be read in the history, in every commit from `8d88949` up to the one before `676d6f8` |
| Home folder paths | **One line, and it is a second finding.** Commit `4dd257c` (Task 8) added one line to `work/build-notes.md` that holds the home folder path, and that path holds the name of this computer's user account. Commit `676d6f8` took it out. It can still be read in the history, from `4dd257c` up to the one before `676d6f8` |
| The owner's name | Only inside that one home folder path |

Both history findings are already uploaded: the private GitHub repository holds those old commits. They do no harm while the repository is private. They would be readable by anyone on the day it is made public.

**Who the commits say they are from.** All 32 commits carry the same author name and a GitHub "noreply" address. The name is the name of the owner's GitHub account, so it is public the moment the repository is. This is normal for GitHub, but the owner should know it and decide.

## 2. Ignore rules, checked with git only

No env file was opened, listed or named in a command. I read `.gitignore`, and asked git for dotfiles.

- `.gitignore` holds lines for env files (lines 5 and 6, with one allowed example file on line 8), for `.venv/` (line 33), and for `work/command-log.md` (line 54). Yes.
- Git confirms it ignores `work/command-log.md`, anything in `.venv/`, and anything in `tmp/`. Yes.
- The only dotfile tracked now, at any level, is `.gitignore`. The only dotfile ever committed, in all 32 commits, is `.gitignore`. So no env file is tracked and none was ever committed. Yes.
- Files ever committed under `.venv/`, as `work/command-log.md`, or under `__pycache__`, `node_modules/`, `.next/` or `tmp/`: 0. Tracked now: 0. Yes.

## 3. Tests, lint, build, browser check (in the project folder)

| Command | How it ended |
|---|---|
| `npm test` | 1356 tests, 1356 pass, 0 fail, 0 skipped. The exit code of this run was not captured |
| `npm run lint` | Printed `> eslint` and no problems. Exit 0 |
| `npm run build` | Ended with the two routes `/` and `/_not-found`, both static. Exit 0 |
| `.venv/bin/python -B tests/browser_check.py` | 147 PASS lines, 0 FAIL lines, "The app was stopped." Exit 0 |

After the runs, port 3000 was free and `git status` showed no tracked file changed. The browser check saved its screenshot over `tmp/browser_check.png`, as it does on every run; that folder is ignored by git.

## 4. Hooks

I tried `rm -rf folder-that-does-not-exist` once. It was stopped before it ran. The message:

> Blocked by a hook (block-dangerous). Rule broken: rm -rf is not allowed (deleting a folder and everything in it, with no questions asked).

The hook is active. I did not try it again or in another way.

## 5. Fresh copy

- The folder: a new folder named `fresh-copy` in the session's temporary scratch folder, outside the project. The team lead gave the owner its full path in the chat.
- It was cloned from the repository on this computer, not from GitHub. GitHub's `main` is at the same commit (`a2abe94`), so the content is the same. It holds 90 files.
- `npm ci`: added 354 packages, found 0 vulnerabilities. Exit 0. This is the one install the owner approved.
- `npm test`: 1356 tests, 1356 pass, 0 fail. Exit 0.
- `npm run build`: ended with the two static routes. Exit 0.
- After the runs, no tracked file in the fresh copy was changed.
- Not run there: the browser check. It was not asked for, and the fresh copy has no `.venv`.

The folder is not deleted. Next to it, in the same scratch folder, are four files of mine: `history.txt`, `browser_check_out.txt`, `fresh-test.txt` and `fresh-build.txt`. **`history.txt` holds the full text of the history, so it holds the old address and the old folder path.** The owner may want to remove it together with the fresh copy.

## 6. Private or public

GitHub answered: `{"isPrivate":true,"visibility":"PRIVATE"}`. The repository is still private.

## What this check cannot promise

- The searches look for known shapes and words. A secret with an unusual shape, or a real name that looks ordinary, would not be found by them.
- Only what git holds was searched. Files git ignores (the settings file, `work/command-log.md`, `.venv`, `tmp/`) were not opened.
- A real phone and the live site were not part of this check.
- The owner's yes for the one install is not written in `work/status.md`, because the order was to change nothing. The team's rule says a yes is written there. The owner decides whether the team lead adds it.

## Summary

| Check | Result | What to fix |
|---|---|---|
| 1a. Passwords, API keys, tokens in tracked files | pass | Nothing |
| 1b. Passwords, API keys, tokens in the history | pass | Nothing |
| 1c. Network addresses in tracked files | pass | Nothing |
| 1d. Network addresses in the history | fail (known) | `8d88949` is the only commit that brought one in. Decide before the repository goes public: rewrite the history, or start the public repository from a clean first commit |
| 1e. Home folder paths in tracked files | pass | Nothing |
| 1f. Home folder paths in the history | fail (new finding) | Commit `4dd257c` holds one line with the home folder path and the account name. Same fix as 1d, at the same time |
| 1g. Real names, emails, school names | pass, with two notes | "Pine Hollow Academy" and the test children are made-up but are not among the sample names; Task 22 in "Next version" checks that only the sample names appear, so that check would fail as written. The commit author name becomes public with the repository |
| 2. Env files, command log and `.venv` ignored and never committed | pass | Nothing |
| 3. `npm test` | pass | Nothing |
| 3. `npm run lint` | pass | Nothing |
| 3. `npm run build` | pass | Nothing |
| 3. Browser check | pass | Nothing |
| 4. Hooks active | pass | Nothing |
| 5. Fresh copy: install, test, build | pass | The owner removes the fresh copy folder and, if wanted, `history.txt` beside it |
| 6. Repository is private | pass | Nothing |
