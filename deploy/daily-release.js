#!/usr/bin/env node
'use strict';

const fs = require('fs');
const path = require('path');
const { execFileSync, spawnSync } = require('child_process');
const { planLogscriptPin } = require('./existing-chrome-logscript');
const { preflightCdnRelease, preflightLocalRelease } = require('./release-preflight');

const repoDir = path.resolve(__dirname, '..');
const lockDir = '/Users/appsilon/.openclaw/state/billyjo-daily-release.lock';
const currentLogscript = path.join(__dirname, 'current-logscript.html');
const reviewUpdater = '/Users/appsilon/.openclaw/tools/automation/billyjo_update_review_snapshot';
const priceUpdater = '/Users/appsilon/.openclaw/tools/automation/billyjo_update_price_snapshot';

function git(args, options = {}) {
  const output = execFileSync('/usr/bin/git', ['-C', repoDir, ...args], {
    encoding: 'utf8', stdio: options.stdio || ['ignore', 'pipe', 'pipe'], maxBuffer: 32 * 1024 * 1024,
  });
  return typeof output === 'string' ? output.trim() : '';
}

function run(command, args, options = {}) {
  const result = spawnSync(command, args, { cwd: options.cwd || repoDir, stdio: 'inherit', env: options.env || process.env });
  if (result.status !== 0) throw new Error(`COMMAND_FAILED(${result.status}): ${command} ${args.join(' ')}`);
}

function acquireLock() {
  try { fs.mkdirSync(lockDir, { mode: 0o700 }); }
  catch (error) {
    if (error.code === 'EEXIST') throw new Error(`DAILY_RELEASE_ALREADY_RUNNING: ${lockDir}`);
    throw error;
  }
  fs.writeFileSync(path.join(lockDir, 'owner.json'), `${JSON.stringify({ pid: process.pid, startedAt: new Date().toISOString() })}\n`, { mode: 0o600 });
}

function releaseLock() {
  try { fs.unlinkSync(path.join(lockDir, 'owner.json')); } catch (error) { if (error.code !== 'ENOENT') throw error; }
  try { fs.rmdirSync(lockDir); } catch (error) { if (error.code !== 'ENOENT') throw error; }
}

function assertMainExact() {
  const branch = git(['branch', '--show-current']);
  if (branch !== 'main') throw new Error(`DAILY_RELEASE_REQUIRES_MAIN: ${branch || 'detached'}`);
  const tracked = git(['status', '--porcelain', '--untracked-files=no']);
  if (tracked) throw new Error(`TRACKED_WORKTREE_NOT_CLEAN_BEFORE_DAILY_RELEASE:\n${tracked}`);
  git(['fetch', 'origin', 'main']);
  git(['pull', '--ff-only', 'origin', 'main'], { stdio: 'inherit' });
  const head = git(['rev-parse', 'HEAD']);
  const remote = git(['rev-parse', 'origin/main']);
  if (head !== remote) throw new Error(`MAIN_NOT_EXACT_ORIGIN: ${head} != ${remote}`);
}

function commitSnapshotIfChanged(date) {
  const staged = git(['diff', '--cached', '--name-only']);
  if (staged) throw new Error(`UPDATERS_STAGED_FILES_UNEXPECTEDLY:\n${staged}`);
  const names = git(['diff', '--name-only']);
  const changed = names ? names.split('\n') : [];
  const unexpected = changed.filter((name) => name !== 'inject.js');
  if (unexpected.length) throw new Error(`UPDATERS_TOUCHED_UNEXPECTED_FILES: ${unexpected.join(',')}`);
  if (!changed.includes('inject.js')) return false;
  run(process.execPath, ['--check', 'inject.js']);
  git(['add', '--', 'inject.js']);
  git(['commit', '-m', `Refresh Billyjo daily snapshots ${date}`], { stdio: 'inherit' });
  return true;
}

function reconcilePin(date) {
  const snapshotCommit = git(['log', '-1', '--format=%H', '--', 'inject.js']);
  const short = snapshotCommit.slice(0, 7);
  const before = fs.readFileSync(currentLogscript, 'utf8');
  const plan = planLogscriptPin(before, short);
  if (plan.changed) {
    fs.writeFileSync(currentLogscript, plan.after);
    git(['add', '--', 'deploy/current-logscript.html']);
    git(['commit', '-m', `Pin Billyjo daily snapshots ${date}`], { stdio: 'inherit' });
  }
  return { hash: short, changed: plan.changed };
}

async function waitForCdn(local) {
  let last;
  for (let attempt = 1; attempt <= 20; attempt += 1) {
    last = await preflightCdnRelease(local);
    if (last.ok) return last;
    if (attempt < 20) Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, 3000);
  }
  throw new Error(`CDN_EXACT_ARTIFACT_PREFLIGHT_FAILED: ${JSON.stringify(last)}`);
}

async function main() {
  if (!process.argv.includes('--execute')) {
    throw new Error('EXPLICIT_EXECUTE_REQUIRED: use node deploy/daily-release.js --execute');
  }
  acquireLock();
  try {
    assertMainExact();
    run(reviewUpdater, []);
    run(priceUpdater, []);
    run(process.execPath, ['--check', 'inject.js']);
    const date = new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Seoul', year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date());
    const snapshotChanged = commitSnapshotIfChanged(date);
    const pin = reconcilePin(date);
    run(process.execPath, ['deploy/run-safe-tests.js']);
    const beforePush = git(['rev-parse', 'origin/main']);
    const base = git(['merge-base', 'HEAD', 'origin/main']);
    if (base !== beforePush) throw new Error('ORIGIN_MAIN_MOVED_BEFORE_PUSH');
    git(['push', 'origin', 'HEAD:main'], { stdio: 'inherit' });
    const local = preflightLocalRelease({ repoDir, hash: pin.hash, logscriptPath: currentLogscript });
    const cdn = await waitForCdn(local);
    run(process.execPath, [
      '--env-file=/Users/appsilon/repos/jaden/billyjo_admin2/admin2_backend/.env',
      path.join(__dirname, 'deploy-fix.js'),
    ], { env: { ...process.env, BILLYJO_INJECT_HASH: pin.hash } });
    console.log(JSON.stringify({ ok: true, snapshotChanged, pinCommitCreated: pin.changed, release: pin.hash, local: { commit: local.commit, sourceSha256: local.sourceSha256 }, cdn }, null, 2));
  } finally {
    releaseLock();
  }
}

main().catch((error) => { console.error(error.stack || error); process.exit(1); });
