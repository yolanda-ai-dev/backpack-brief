// Free tests for Task 1 (project setup).
// They read project files and ask Git which files it tracks.
// They use no network, call no AI, and never open any .env file.

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const read = (name) => readFileSync(path.join(root, name), 'utf8');
const lines = (text) => text.split(/\r?\n/).map((line) => line.trim());

test('the home page code holds the words "Backpack Brief"', () => {
  assert.match(read('app/page.tsx'), /Backpack Brief/);
});

test('npm test is set to Node\'s built-in test tool', () => {
  const pkg = JSON.parse(read('package.json'));
  assert.equal(pkg.scripts.test, 'node --test');
});

test('package.json has the dev and build commands', () => {
  const pkg = JSON.parse(read('package.json'));
  assert.equal(pkg.scripts.dev, 'next dev');
  assert.equal(pkg.scripts.build, 'next build');
});

test('.gitignore still has its line for .env.*', () => {
  assert.ok(lines(read('.gitignore')).includes('.env.*'));
});

test('.gitignore still has its line for data/*', () => {
  assert.ok(lines(read('.gitignore')).includes('data/*'));
});

test('Git tracks no file named .env.local', () => {
  const tracked = execFileSync('git', ['ls-files'], { cwd: root, encoding: 'utf8' })
    .split('\n')
    .filter((name) => path.basename(name) === '.env.local');
  assert.deepEqual(tracked, []);
});

test('Git would ignore a file named .env.local', () => {
  // "git check-ignore" only compares the name with .gitignore.
  // It does not open the file, and the file does not need to exist.
  const out = execFileSync('git', ['check-ignore', '.env.local'], { cwd: root, encoding: 'utf8' });
  assert.equal(out.trim(), '.env.local');
});
