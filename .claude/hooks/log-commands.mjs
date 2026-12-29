// log-commands.mjs
// Runs AFTER every terminal command (PostToolUse, matcher Bash).
// It adds one line to work/command-log.md: the date, the time and the command.
// It never blocks anything: whatever happens, it ends with exit code 0.

import { readFileSync, appendFileSync, existsSync, mkdirSync } from 'node:fs';
import path from 'node:path';

try {
  const input = JSON.parse(readFileSync(0, 'utf8'));
  const command = input.tool_input.command;

  if (typeof command === 'string' && command.trim() !== '') {
    const projectFolder = process.env.CLAUDE_PROJECT_DIR || input.cwd || process.cwd();
    const logFile = path.join(projectFolder, 'work', 'command-log.md');

    // The date and time on this computer, written like 2026-12-28 21:40:03.
    const now = new Date();
    const two = (number) => String(number).padStart(2, '0');
    const date = `${now.getFullYear()}-${two(now.getMonth() + 1)}-${two(now.getDate())}`;
    const time = `${two(now.getHours())}:${two(now.getMinutes())}:${two(now.getSeconds())}`;

    // Keep each command on one line, even if it was typed over several.
    const oneLine = command.replace(/\s*\n\s*/g, ' ⏎ ').trim();

    // The first time, create the file with a short heading.
    if (!existsSync(logFile)) {
      mkdirSync(path.dirname(logFile), { recursive: true });
      appendFileSync(
        logFile,
        '# Command log\n\nEvery terminal command Claude ran, added by a hook. This file stays on this computer and is not saved in Git.\n\n',
      );
    }

    appendFileSync(logFile, `- ${date} ${time} | \`${oneLine}\`\n`);
  }
} catch {
  // A problem with the log must never get in the way of the work.
}

process.exit(0);
