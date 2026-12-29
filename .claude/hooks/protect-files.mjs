// protect-files.mjs
// Runs BEFORE Claude changes a file (PreToolUse, for Edit, Write, MultiEdit and NotebookEdit).
// Exit code 2 = stop the change and tell Claude why.
// Exit code 0 = let the change go on to the normal permission checks.
// If this script cannot understand what it was given, it blocks.

import { readFileSync } from 'node:fs';
import path from 'node:path';

// Stop the change. The message goes to Claude.
function block(rule) {
  process.stderr.write(`This file is protected by a hook. Ask the human to change it. (Rule: ${rule})\n`);
  process.exit(2);
}

// 1. Read which file Claude wants to change. It arrives as JSON text.
let input;
let target;
try {
  input = JSON.parse(readFileSync(0, 'utf8'));
  // Edit, Write and MultiEdit name the file as file_path. NotebookEdit uses notebook_path.
  target = input.tool_input.file_path ?? input.tool_input.notebook_path;
} catch {
  block('the hook could not read which file is being changed, so it blocks to be safe.');
}
if (typeof target !== 'string' || target.trim() === '') {
  block('the hook could not read which file is being changed, so it blocks to be safe.');
}

// 2. Work out the full path, and the path as seen from the project folder.
//    Lower case, because this computer treats DATA/ and data/ as the same folder.
const projectFolder = process.env.CLAUDE_PROJECT_DIR || input.cwd || process.cwd();
const fullPath = path.resolve(projectFolder, target);
const fromProject = path.relative(projectFolder, fullPath).split(path.sep).join('/').toLowerCase();
const full = fullPath.split(path.sep).join('/').toLowerCase();
const fileName = path.basename(fullPath).toLowerCase();

// 3. The rules.

// Env files hold the API key and the passcode. Only .env.example may be changed.
if (fileName.startsWith('.env') && fileName !== '.env.example') {
  block('env files other than .env.example are protected.');
}

// A file whose name has secret, password or key as a word, such as api-key.txt or mySecret.json.
// "monkey.ts" and "keyboard.tsx" are fine: there "key" is only part of a longer word.
const wordsInName = path
  .basename(fullPath)
  .replace(/([a-z0-9])([A-Z])/g, '$1 $2') // split apiKey into api Key
  .toLowerCase()
  .split(/[^a-z0-9]+/);
const secretWords = ['secret', 'secrets', 'password', 'passwords', 'key', 'keys'];
if (wordsInName.some((word) => secretWords.includes(word))) {
  block('files with secret, password or key in their name are protected.');
}

// The settings files and the hooks are the safety net itself.
if (full.endsWith('/.claude/settings.json') || full.endsWith('/.claude/settings.local.json')) {
  block('the .claude settings files are protected.');
}
if (full.includes('/.claude/hooks/') || full.endsWith('/.claude/hooks')) {
  block('everything in .claude/hooks/ is protected.');
}

// The sample newsletters and the answer key.
if (fromProject === 'data' || fromProject.startsWith('data/')) {
  block('everything in data/ is protected.');
}

// No rule was broken.
process.exit(0);
