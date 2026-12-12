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
// Updaters run from THIS checkout (repoDir), never via wrappers that cd into a
// fixed path, so the files checked/committed below are the files that changed.
const reviewUpdater = path.join(repoDir, 'scripts', 'update-review-counts-snapshot.mjs');
const priceUpdater = path.join(repoDir, 'scripts', 'update-price-snapshot.mjs');
const resultMarker = '/Users/appsilon/.openclaw/state/billyjo-daily-release-last.json';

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

function pidAlive(pid) {
  if (!Number.isInteger(pid) || pid <= 0) return false;
  try { process.kill(pid, 0); return true; } catch (error) { return error.code === 'EPERM'; }
}

function acquireLock() {
  try { fs.mkdirSync(lockDir, { mode: 0o700 }); }
  catch (error) {
    if (error.code !== 'EEXIST') throw error;
    // A crashed run (SIGKILL / timeout) must not block every later day: reclaim the
    // lock only when its recorded owner process is gone.
    let owner = null;
    try { owner = JSON.parse(fs.readFileSync(path.join(lockDir, 'owner.json'), 'utf8')); } catch (_) { owner = null; }
    if (owner && pidAlive(owner.pid)) throw new Error(`DAILY_RELEASE_ALREADY_RUNNING: ${lockDir} pid=${owner.pid}`);
    let ageMs = 0;
    try { ageMs = Date.now() - fs.statSync(lockDir).mtimeMs; } catch (_) { ageMs = 0; }
    if (!owner && ageMs < 10 * 60 * 1000) throw new Error(`DAILY_RELEASE_LOCK_BEING_CREATED: ${lockDir}`);
    console.error(`[daily-release] reclaiming stale lock ${JSON.stringify(owner)}`);
    try { fs.unlinkSync(path.join(lockDir, 'owner.json')); } catch (e) { if (e.code !== 'ENOENT') throw e; }
    fs.rmdirSync(lockDir);
    fs.mkdirSync(lockDir, { mode: 0o700 });
  }
  fs.writeFileSync(path.join(lockDir, 'owner.json'), `${JSON.stringify({ pid: process.pid, startedAt: new Date().toISOString() })}\n`, { mode: 0o600 });
}

function writeResultMarker(payload) {
  try {
    fs.mkdirSync(path.dirname(resultMarker), { recursive: true, mode: 0o700 });
    fs.writeFileSync(resultMarker, `${JSON.stringify({ ...payload, at: new Date().toISOString() }, null, 2)}\n`, { mode: 0o600 });
  } catch (error) {
    console.error(`[daily-release] result marker write failed: ${error.message}`);
  }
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
  let startHead = null;
  let pushed = false;
  try {
    assertMainExact();
    startHead = git(['rev-parse', 'HEAD']);
    run(process.execPath, [reviewUpdater]);
    run(process.execPath, [priceUpdater]);
    run(process.execPath, ['--check', 'inject.js']);
    // Tests run on the updated working tree BEFORE anything is committed.
    run(process.execPath, ['deploy/run-safe-tests.js']);
    const date = new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Seoul', year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date());
    const snapshotChanged = commitSnapshotIfChanged(date);
    const pin = reconcilePin(date);
    const local = preflightLocalRelease({ repoDir, hash: pin.hash, logscriptPath: currentLogscript });
    git(['fetch', 'origin', 'main']);
    if (git(['rev-parse', 'origin/main']) !== startHead) throw new Error('ORIGIN_MAIN_MOVED_BEFORE_PUSH');
    git(['push', 'origin', 'HEAD:main'], { stdio: 'inherit' });
    pushed = true;
    const cdn = await waitForCdn(local);
    run(process.execPath, [
      '--env-file=/Users/appsilon/repos/jaden/billyjo_admin2/admin2_backend/.env',
      path.join(__dirname, 'deploy-fix.js'),
    ], { env: { ...process.env, BILLYJO_INJECT_HASH: pin.hash } });
    writeResultMarker({ ok: true, release: pin.hash, commit: local.commit, sourceSha256: local.sourceSha256, snapshotChanged, pinCommitCreated: pin.changed });
    console.log(JSON.stringify({ ok: true, snapshotChanged, pinCommitCreated: pin.changed, release: pin.hash, local: { commit: local.commit, sourceSha256: local.sourceSha256 }, cdn }, null, 2));
  } catch (error) {
    // Nothing reached origin: drop this run's own local commits / file edits so the
    // next day starts from a clean main == origin/main instead of being stuck.
    if (startHead && !pushed) {
      try {
        git(['reset', '-q', '--keep', startHead]);
        git(['checkout', startHead, '--', 'inject.js', 'deploy/current-logscript.html']);
      } catch (resetError) {
        console.error(`[daily-release] local reset failed: ${resetError.message}`);
      }
    }
    writeResultMarker({ ok: false, pushed, error: String(error && error.message || error).slice(0, 2000) });
    throw error;
  } finally {
    releaseLock();
  }
}

main().catch((error) => { console.error(error.stack || error); process.exit(1); });
