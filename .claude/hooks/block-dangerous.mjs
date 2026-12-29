// block-dangerous.mjs
// Runs BEFORE every terminal command (PreToolUse, matcher Bash).
// Exit code 2 = stop the command and tell Claude why.
// Exit code 0 = let the command go on to the normal permission checks.
// If this script cannot understand what it was given, it blocks.

import { readFileSync } from 'node:fs';

// Stop the command. The message goes to Claude, so it says which rule was broken.
function block(rule) {
  process.stderr.write(`Blocked by a hook (block-dangerous). Rule broken: ${rule}\n`);
  process.exit(2);
}

// 1. Read the command Claude wants to run. It arrives as JSON text.
let command;
try {
  const input = JSON.parse(readFileSync(0, 'utf8'));
  command = input.tool_input.command;
} catch {
  block('the hook could not read the command, so it blocks to be safe.');
}
if (typeof command !== 'string' || command.trim() === '') {
  block('the hook could not read the command, so it blocks to be safe.');
}

// 2. Make the command easy to search.
//    Lower case, because this computer treats .ENV.LOCAL and .env.local as the same file.
//    Quotes and backslashes are removed, so a name cannot hide as .e"nv" or .cl\aude.
const plain = command
  .toLowerCase()
  .replace(/['"\\]/g, '')
  .replace(/\/+/g, '/');

// One line can hold several commands joined by ; && || | or brackets.
// Each piece is checked on its own.
const pieces = plain
  .split(/[;&|\n()`]+/)
  .map((piece) => piece.trim())
  .filter(Boolean);

// True when a piece runs rm with both "recursive" and "force" switched on.
// Catches -rf, -fr, -Rf, -r -f, -rfv, --recursive --force, /bin/rm, and so on.
function isRmRf(piece) {
  const words = piece.split(/\s+/);
  const at = words.findIndex((word) => word === 'rm' || word.endsWith('/rm'));
  if (at === -1) return false;
  let recursive = false;
  let force = false;
  for (const word of words.slice(at + 1)) {
    if (word === '--recursive') recursive = true;
    else if (word === '--force') force = true;
    else if (/^-[a-z]+$/.test(word)) {
      if (word.includes('r')) recursive = true;
      if (word.includes('f')) force = true;
    }
  }
  return recursive && force;
}

// True when a piece is a git push that overwrites history on GitHub.
// Catches --force, -f, --force-with-lease, and the "+branch" spelling.
function isForcePush(piece) {
  if (!/\bgit\b/.test(piece) || !/\bpush\b/.test(piece)) return false;
  return piece
    .split(/\s+/)
    .some((word) => word.startsWith('--force') || /^-[a-z]*f[a-z]*$/.test(word) || word.startsWith('+'));
}

// 3. The rules, checked in order. The first broken rule stops the command.

for (const piece of pieces) {
  if (isRmRf(piece)) {
    block('rm -rf is not allowed (deleting a folder and everything in it, with no questions asked).');
  }
  if (/\bsudo\b/.test(piece)) {
    block('sudo is not allowed (running a command as the administrator of this computer).');
  }
  if (isForcePush(piece)) {
    block('git push --force is not allowed (it overwrites the history on GitHub).');
  }
  if (/\bgit\b/.test(piece) && /\breset\b/.test(piece) && piece.includes('--hard')) {
    block('git reset --hard is not allowed (it throws away unsaved work).');
  }
}

// curl or wget fetches something from the internet. Piping it into sh or bash runs it unread.
const shell = '(sh|bash|zsh|dash|ksh)';
const piped = new RegExp(`\\b(curl|wget)\\b[^;\\n]*\\|\\s*(sudo\\s+)?(\\S*/)?${shell}\\b`);
const wrapped = new RegExp(`\\b${shell}\\b[^;\\n]*(<\\(|\\$\\()\\s*(curl|wget)\\b`);
if (piped.test(plain) || wrapped.test(plain)) {
  block('curl or wget piped into sh or bash is not allowed (it runs a download without anyone reading it).');
}

// Env files hold the API key and the passcode. Only .env.example may be named.
const envNames = plain.match(/(?<![a-z0-9_])\.env[a-z0-9_.-]*/g) || [];
for (const found of envNames) {
  const name = found.replace(/[.-]+$/, '');
  if (name !== '.env.example') {
    block(`a command may not name an env file (found "${name}"). Only .env.example is allowed.`);
  }
}

// The hooks and the settings file are the safety net itself.
if (/\.claude\/(\.\/)*(settings|hooks)/.test(plain)) {
  block('a command may not touch .claude/settings or .claude/hooks.');
}

// Stepping into .claude first would hide the names above, so that is blocked too.
if (pieces.some((piece) => /^(cd|pushd)\s+\S*\.claude\b/.test(piece))) {
  block('a command may not step into the .claude folder.');
}

// Uploading to GitHub is for the owner. Agents commit, and the owner runs git push.
if (pieces.some((piece) => /\bgit(\s+-[a-z]\s+\S+|\s+--[a-z-]+(=\S+)?)*\s+push\b/.test(piece))) {
  block('git push is for the owner to run. Ask the human to upload from their own terminal.');
}

// Making the repository public is the owner's decision alone.
const usesGitHubApi = /\bgh\b[^;\n]*\bapi\b/.test(plain) || plain.includes('api.github.com');
if (
  (/\bgh\b/.test(plain) && plain.includes('--visibility')) ||
  (usesGitHubApi && /\b(private|visibility)\s*[=:]/.test(plain)) ||
  (/\bgh\b[^;\n]*\brepo\b[^;\n]*\bcreate\b/.test(plain) && /--public\b/.test(plain))
) {
  block("a command may not change the repository's visibility on GitHub.");
}

// The team does not use this helper script from the webapp-testing skill.
if (plain.includes('with_server.py')) {
  block('with_server.py is not used in this project.');
}

// No rule was broken.
process.exit(0);
