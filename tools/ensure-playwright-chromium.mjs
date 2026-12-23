// Installs Playwright's Chromium when it is missing, so `nx run ui:test` works on a
// fresh CI runner. Does nothing when the browser is already there.
import { execFileSync } from 'node:child_process';
import { existsSync } from 'node:fs';
import { chromium } from 'playwright';

let path = '';
try {
  path = chromium.executablePath();
} catch {
  path = '';
}

if (path && existsSync(path)) {
  console.log(`Chromium for Playwright found at ${path}`);
} else {
  console.log('Chromium for Playwright is missing. Installing it.');
  execFileSync('npx', ['playwright', 'install', 'chromium'], {
    stdio: 'inherit',
  });
}
