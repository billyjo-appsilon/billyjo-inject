#!/usr/bin/env node
'use strict';

const fs = require('fs');
const path = require('path');
const { spawnSync } = require('child_process');

const root = path.resolve(__dirname, '..');
const pureTests = fs.readdirSync(path.join(root, 'tests'))
  .filter((name) => name.endsWith('.test.mjs'))
  .map((name) => path.join('tests', name))
  .sort();
const blockedBrowserContracts = fs.existsSync(path.join(root, 'tests', 'legacy-browser'))
  ? fs.readdirSync(path.join(root, 'tests', 'legacy-browser')).filter((name) => name.endsWith('.mjs')).sort()
  : [];

function trackedFiles() {
  const result = spawnSync('/usr/bin/git', ['-C', root, 'ls-files', '-z'], { encoding: 'utf8' });
  if (result.status !== 0) throw new Error('git ls-files failed');
  return result.stdout.split('\0').filter(Boolean);
}

function staticBrowserGuard() {
  const launch = /\b(?:chromium|firefox|webkit)\.launch(?:PersistentContext)?\s*\(|\.newContext\s*\(|--user-data-dir|make new window|chromium-headless-shell/;
  const exemptPureAssertions = new Set(['tests/deploy-existing-chrome.test.mjs']);
  const offenders = [];
  for (const file of trackedFiles()) {
    if (!/\.(?:js|mjs|cjs|sh)$/.test(file) || exemptPureAssertions.has(file)) continue;
    const source = fs.readFileSync(path.join(root, file), 'utf8');
    if (!launch.test(source)) continue;
    const guarded = source.includes('forbidLegacyBrowserLaunch') || source.includes('LEGACY_BROWSER_ENTRYPOINT_BLOCKED');
    if (!guarded) offenders.push(file);
  }
  if (offenders.length) throw new Error(`UNGUARDED_BROWSER_LAUNCH_PATHS:\n${offenders.join('\n')}`);
}

staticBrowserGuard();
if (blockedBrowserContracts.length) {
  console.error(`[safe-tests] ${blockedBrowserContracts.length} legacy UI contract file(s) are explicitly blocked from launching headless Chromium:`);
  for (const file of blockedBrowserContracts) console.error(`[safe-tests]   tests/legacy-browser/${file}`);
  console.error('[safe-tests] These are NOT counted as passing. Replace them with pure harnesses or verified existing-session checks.');
}
const args = ['--test', ...pureTests];
const result = spawnSync(process.execPath, args, { cwd: root, stdio: 'inherit' });
if (result.status !== 0) process.exit(result.status || 1);
console.log(`[safe-tests] pure/static suite passed (${pureTests.length} files); legacy browser contracts remain explicitly unexecuted=${blockedBrowserContracts.length}`);
