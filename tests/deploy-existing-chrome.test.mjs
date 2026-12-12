import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const require = createRequire(import.meta.url);
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const lib = require(path.join(root, 'deploy/existing-chrome-logscript.js'));
const live = require(path.join(root, 'deploy/existing-chrome-live-verify.js'));
const release = require(path.join(root, 'deploy/release-preflight.js'));

const GTM = "<script>window.BILLYJO_GTM_ID='GTM-W32HD9CG';</script>";
const LIVE = [
  '<meta name="naver-site-verification" content="abc">', GTM,
  '<script src="https://cdn.jsdelivr.net/gh/billyjo-appsilon/billyjo-inject@92df155/tracking/karrot.js" async></script>',
  '<script type="application/ld+json">{"name":"빌리조"}</script>',
  '<script data-bj-naver-loader>/*live-only naver*/</script>',
  '<link rel="preload" as="script" href="https://cdn.jsdelivr.net/gh/billyjo-appsilon/billyjo-inject@e067885/inject.min.js" crossorigin>',
  '<script src="https://cdn.jsdelivr.net/gh/billyjo-appsilon/billyjo-inject@e067885/inject.min.js" onerror="var s=document.createElement(\'script\');s.src=\'https://fastly.jsdelivr.net/gh/billyjo-appsilon/billyjo-inject@e067885/inject.min.js\';document.head.appendChild(s);"></script>',
].join('');

test('deploy-fix.js never launches Playwright/Chromium or forces webmaster fields', () => {
  const src = fs.readFileSync(path.join(root, 'deploy/deploy-fix.js'), 'utf8');
  const libSrc = fs.readFileSync(path.join(root, 'deploy/existing-chrome-logscript.js'), 'utf8');
  for (const s of [src, libSrc]) {
    assert.doesNotMatch(s, /require\(['"]playwright['"]\)/);
    assert.doesNotMatch(s, /chromium\.launch|headless\s*:/);
    assert.doesNotMatch(s, /make new window/);
    assert.doesNotMatch(s, /launchRealDefaultChrome|ensureAppleScriptTargetsRealDefault\(|runAppleScript\(|--user-data-dir/);
  }
  assert.doesNotMatch(src, /google_webmaster|facebook-domain-verification/);
  assert.doesNotMatch(src, /readFileSync\(['"]current-logscript\.html/);
  const setJs = lib.setAndSubmitJs('x', 'y', true);
  assert.doesNotMatch(setJs, /\.submit\(|submit\.call/, 'save must not navigate the real Chrome tab');
});

test('pin changes only the inject loader and preserves live-only content', () => {
  const plan = lib.planLogscriptPin(LIVE, '3389689');
  assert.equal(plan.changed, true);
  assert.deepEqual(plan.hashesBefore, ['e067885', 'e067885', 'e067885']);
  assert.deepEqual(plan.hashesAfter, ['3389689', '3389689', '3389689']);
  assert.ok(plan.after.includes('/*live-only naver*/'));
  assert.ok(plan.after.includes('billyjo-inject@92df155/tracking/karrot.js'), 'karrot pin untouched');
  assert.ok(plan.after.includes('naver-site-verification'));
  assert.match(plan.after, /<script src="https:\/\/cdn\.jsdelivr\.net\/gh\/billyjo-appsilon\/billyjo-inject@3389689\/inject\.min\.js"[^>]*crossorigin="anonymous">/);
  assert.equal(lib.planLogscriptPin(plan.after, '3389689').changed, false, 'idempotent');
});

test('pin refuses logscripts without GTM or loader', () => {
  assert.throws(() => lib.planLogscriptPin(LIVE.replace(GTM, ''), '3389689'), /LIVE_GTM_MISSING/);
  assert.throws(() => lib.planLogscriptPin(GTM + '<p>x</p>', '3389689'), /LIVE_LOADER_NOT_FOUND/);
  assert.throws(() => lib.planLogscriptPin(LIVE, 'zzz'), /hash/);
});

test('release hash comes from env or the single pin in the repo file, never its content', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'bj-pin-'));
  const file = path.join(dir, 'current-logscript.html');
  fs.writeFileSync(file, LIVE.replaceAll('e067885', '3389689'));
  assert.deepEqual(lib.resolveReleaseHash({ logscriptPath: file }).hash, '3389689');
  assert.equal(lib.resolveReleaseHash({ envHash: 'abcdef1', logscriptPath: file }).hash, 'abcdef1');
  fs.writeFileSync(file, LIVE.replace('e067885', '1111111'));
  assert.throws(() => lib.resolveReleaseHash({ logscriptPath: file }), /RELEASE_HASH_AMBIGUOUS/);
  assert.throws(() => lib.resolveReleaseHash({ envHash: 'bad!' }), /BILLYJO_INJECT_HASH/);
});

test('Chrome guard fails closed on AppleScript target conflict and never restarts', () => {
  let terminated = false;
  const helper = {
    assertVerifiedChromeOwner: () => ({ pid: 10, account: 'ai.appsilon@gmail.com', profileLabel: 'Your Chrome' }),
    appleScriptTargetConflict: (pid, procs) => procs.some((p) => p.pid !== pid && p.newest),
    parseChromeMainProcesses: () => [],
    ensureAppleScriptTargetsRealDefault: () => { terminated = true; },
  };
  assert.throws(() => lib.assertChromeTargetSafe({ helper, listProcesses: () => [{ pid: 99, newest: true }] }), /TARGET_CONFLICT/);
  assert.equal(terminated, false);
  assert.equal(lib.assertChromeTargetSafe({ helper, listProcesses: () => [{ pid: 10 }] }).pid, 10);
  const wrong = { ...helper, assertVerifiedChromeOwner: () => ({ pid: 10, account: 'other@x', profileLabel: 'Your Chrome' }) };
  assert.throws(() => lib.assertChromeTargetSafe({ helper: wrong, listProcesses: () => [] }), /NOT_VERIFIED/);
});

function fakeChrome({ tabs, setupValue, fields, loggedIn = true }) {
  const scripts = [];
  const state = { url: null, value: setupValue, closed: [], made: 0, loggedIn, newOwner: '' };
  const runOsa = (script) => {
    scripts.push(script);
    if (script.includes('make new window')) throw new Error('window creation forbidden');
    if (script.includes('repeat with t in tabs of w')) {
      return tabs.filter((t) => t.url.includes('://adminnew.rental-shop.net/'))
        .map((t) => `${t.win}\t${t.id}\t${t.url}`).join('\n');
    }
    if (script.includes('make new tab')) { state.made += 1; return '1,777'; }
    if (script.includes('return loading of')) return 'false';
    if (script.match(/set URL of tab id/)) { state.url = script.match(/to "([^"]+)"/)[1]; return ''; }
    if (script.includes('return URL of')) return state.url || '';
    if (script.match(/close tab id (\d+)/)) { state.closed.push(script.match(/close tab id (\d+)/)[1]); return ''; }
    if (script.includes('execute tab id')) {
      if (script.includes('window.name=')) {
        state.newOwner = lib.TASK_TAB_OWNER;
        return JSON.stringify({ owner: state.newOwner });
      }
      if (script.includes('owner:window.name')) {
        const id = script.match(/execute tab id (\d+)/)?.[1];
        const tab = tabs.find((item) => String(item.id) === id);
        return JSON.stringify({ owner: tab ? (tab.owner || '') : state.newOwner, dirty: tab ? Boolean(tab.dirty) : false });
      }
      if (script.includes('document.readyState')) return 'complete';
      if (script.includes('var next=')) {
        const js = script.slice(script.indexOf('javascript "') + 12, script.lastIndexOf('"')).replace(/\\(["\\])/g, '$1');
        const m = js.match(/var next=(".*?");\n/s);
        state.value = JSON.parse(m[1]);
        return JSON.stringify({ ok: true });
      }
      if (script.includes("open('GET','/html/basic/setup',false)")) return JSON.stringify({ ok: true, status: 200, loggedIn: state.loggedIn !== false });
      if (!state.loggedIn) return JSON.stringify({ ok: false, login: true });
      return JSON.stringify({ ok: true, href: state.url, value: state.value, fields, form: { method: 'post' } });
    }
    return '';
  };
  return { scripts, state, session: lib.createChromeSession({ runOsa, guard: () => ({}), sleep: () => {}, assertProfiles: () => true }) };
}

test('deploy reuses an existing admin tab, saves pin, verifies readback, keeps rollback', () => {
  const fields = [{ name: 'google_webmaster', type: 'text', value: 'keep', checked: false }];
  const fake = fakeChrome({ tabs: [{ win: 5, id: 42, url: 'https://adminnew.rental-shop.net/html/basic/setup', owner: lib.TASK_TAB_OWNER }], setupValue: LIVE, fields });
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'bj-rb-'));
  const result = lib.deployPin({ releaseHash: '3389689', session: fake.session, rollbackDir: dir });
  assert.equal(result.status, 'deployed');
  assert.equal(result.readbackExact, true);
  assert.deepEqual(result.readbackHashes, ['3389689', '3389689', '3389689']);
  assert.equal(fake.state.made, 0, 'no new tab when one exists');
  assert.equal(fs.readFileSync(result.rollbackFile, 'utf8'), LIVE);
  assert.equal(fs.statSync(result.rollbackFile).mode & 0o777, 0o600);
  assert.ok(fake.scripts.every((s) => !/tab \d+ of window/.test(s) || /tab id 42 of window id 5/.test(s)));
  assert.equal(fake.session.closeIfCreated(), true, 'explicitly task-owned one-off tab is closed');
  assert.deepEqual(fake.state.closed, ['42']);
});


test('unowned or dirty pre-existing admin tabs are never commandeered', () => {
  for (const tab of [
    { win: 5, id: 42, url: 'https://adminnew.rental-shop.net/html/basic/setup' },
    { win: 5, id: 43, url: 'https://adminnew.rental-shop.net/html/basic/setup', owner: lib.TASK_TAB_OWNER, dirty: true },
  ]) {
    const fake = fakeChrome({ tabs: [tab], setupValue: lib.planLogscriptPin(LIVE, '3389689').after, fields: [] });
    assert.equal(lib.deployPin({ releaseHash: '3389689', session: fake.session }).status, 'already-pinned');
    assert.equal(fake.state.made, 1);
  }
});

test('rollback requires the exact current live SHA authorization', () => {
  const pinned = lib.planLogscriptPin(LIVE, '3389689').after;
  const wrong = fakeChrome({ tabs: [], setupValue: pinned, fields: [] });
  assert.throws(() => lib.deployPin({ session: wrong.session, rollbackContent: LIVE, rollbackAuthorization: '0'.repeat(64), dryRun: true }), /ROLLBACK_LIVE_SHA/);
  const allowed = fakeChrome({ tabs: [], setupValue: pinned, fields: [] });
  const result = lib.deployPin({ session: allowed.session, rollbackContent: LIVE, rollbackAuthorization: lib.sha256(pinned), dryRun: true, rollbackDir: fs.mkdtempSync(path.join(os.tmpdir(), 'bj-rb-')) });
  assert.equal(result.status, 'dry-run');
  assert.deepEqual(result.hashesAfter, ['e067885', 'e067885', 'e067885']);
});

test('deploy opens one tab in the existing window when needed, closes only that tab, and stops on no-op', () => {
  const pinned = lib.planLogscriptPin(LIVE, '3389689').after;
  const fake = fakeChrome({ tabs: [{ win: 1, id: 9, url: 'https://erp.example/tl' }], setupValue: pinned, fields: [] });
  const result = lib.deployPin({ releaseHash: '3389689', session: fake.session, rollbackDir: os.tmpdir() });
  assert.equal(result.status, 'already-pinned');
  assert.equal(fake.state.made, 1);
  assert.equal(fake.session.closeIfCreated(), true);
  assert.deepEqual(fake.state.closed, ['777']);
});

test('force-resave posts identical live content and verifies readback', () => {
  const pinned = lib.planLogscriptPin(LIVE, '3389689').after;
  const fake = fakeChrome({ tabs: [], setupValue: pinned, fields: [] });
  const r = lib.deployPin({ releaseHash: '3389689', session: fake.session, rollbackDir: fs.mkdtempSync(path.join(os.tmpdir(), 'bj-rb-')), forceResave: true });
  assert.equal(r.status, 'resaved-identical');
  assert.equal(fake.state.value, pinned);
});

test('expired admin session without credentials is a blocker, not a new browser', () => {
  const fake = fakeChrome({ tabs: [], setupValue: LIVE, fields: [], loggedIn: false });
  assert.throws(() => lib.deployPin({ releaseHash: '3389689', session: fake.session }), /NO_CREDENTIALS/);
});

test('field fingerprints never contain raw values and detect changed fields', () => {
  const a = [{ name: 'k', type: 'text', value: 'secret-value', checked: false }];
  assert.doesNotMatch(lib.fingerprintFields(a), /secret-value/);
  assert.deepEqual(lib.diffFieldNames(a, [{ ...a[0], value: 'x' }]), ['k']);
  assert.deepEqual(lib.diffFieldNames(a, a), []);
});

function runSetJs({ passwordValue = '', autofilled = [], action = 'https://adminnew.rental-shop.net/html/dhadm/admin_user/m/edit/1/?', charset = 'UTF-8' } = {}) {
  const vm = require('node:vm');
  let submitted = false;
  let postedTo = null;
  let navigated = false;
  const mk = (name, type, value) => ({ name, type, value, hidden: name === 'passwd' ? 'saved-secret' : null,
    matches(sel) { return /autofill/.test(sel) && (autofilled.includes(name) || (this.hidden && this.value === '')); } });
  const pw = mk('passwd', 'password', passwordValue);
  const elements = [mk('userid', 'hidden', 'billyjo'), pw, mk('google_webmaster', 'text', 'keep')];
  const form = { elements, method: 'post', action, enctype: 'multipart/form-data' };
  const ta = { value: 'old', form, dispatchEvent() {} };
  const ctx = {
    document: { querySelector: () => ta, characterSet: charset }, Event: function Event() {}, JSON, URL,
    location: { href: 'https://adminnew.rental-shop.net/html/basic/setup', origin: 'https://adminnew.rental-shop.net' },
    HTMLFormElement: { prototype: { submit: { call: () => { navigated = true; } } } },
    FormData: function FormData(f) { this.snapshot = f.elements.map((e) => [e.name, e.hidden && e.value === '' ? e.hidden : e.value]); },
    URLSearchParams,
    XMLHttpRequest: function XMLHttpRequest() {
      this.open = (m, u, async) => { assert.equal(m, 'POST'); assert.equal(async, false); postedTo = u; };
      this.send = (body) => { submitted = true; this.body = body; this.status = 200; ctx.lastBody = body; };
    },
    setTimeout: (fn) => fn(),
  };
  Object.defineProperty(pw, 'value', { get() { return this._v; }, set(v) { this._v = v; if (v === '') this.hidden = null; } });
  pw._v = passwordValue;
  const out = JSON.parse(vm.runInNewContext(lib.setAndSubmitJs('x', 'NEW <b>빌리조</b>', true), ctx));
  return { out, submitted, ta, pw, postedTo, navigated, body: ctx.lastBody };
}

test('save clears hidden Chrome password autofill and refuses other autofill', () => {
  const ok = runSetJs();
  assert.equal(ok.out.ok, true);
  assert.equal(ok.submitted, true);
  assert.equal(ok.ta.value, 'NEW <b>빌리조</b>');
  assert.deepEqual(ok.out.clearedPasswordFields, ['passwd']);
  assert.equal(ok.pw.hidden, null, 'autofilled secret cleared before submit');
  assert.equal(ok.navigated, false, 'no navigating submit (alert would block real Chrome)');
  assert.match(ok.postedTo, /^https:\/\/adminnew\.rental-shop\.net\//);
  assert.ok(!JSON.stringify(ok.body.snapshot).includes('saved-secret'));
  const cross = runSetJs({ action: 'https://evil.example/steal' });
  assert.equal(cross.out.ok, false);
  assert.equal(cross.submitted, false);
  const euc = runSetJs({ charset: 'EUC-KR' });
  assert.equal(euc.out.ok, false);
  assert.equal(euc.submitted, false);
  const nonEmpty = runSetJs({ passwordValue: 'typed' });
  assert.equal(nonEmpty.out.ok, false);
  assert.equal(nonEmpty.submitted, false);
  const other = runSetJs({ autofilled: ['google_webmaster'] });
  assert.equal(other.out.ok, false);
  assert.equal(other.submitted, false);
});

test('ascii transport escapes Korean so osascript encoding cannot corrupt it', () => {
  const s = lib.asciiJson('빌리조 "x"');
  assert.match(s, /^[\x00-\x7e]+$/);
  assert.equal(JSON.parse(s), '빌리조 "x"');
});

test('storefront verdict requires pinned hash, badges and truthful price states on every card', () => {
  const probe = { scripts: ['3389689'], resources: [{ hash: '3389689' }], badges: 12,
    cards: [
      { name: '아이콘 프로 냉정', status: 'verified', deal: true, reward: true, infoOk: true },
      { name: '아이콘3 냉온정', status: 'verified', deal: true, reward: false, infoOk: true },
      { name: '기타 정수기', status: 'unregistered', deal: false, reward: false, infoOk: true },
    ] };
  assert.equal(live.evaluateStorefront(probe, '3389689').ok, true, 'a missing numeric trade-in row is a truthful state, not a failure');
  assert.equal(live.evaluateStorefront({ ...probe, scripts: ['e067885'] }, '3389689').ok, false);
  assert.equal(live.evaluateStorefront({ ...probe, badges: 0 }, '3389689').ok, false);
  assert.equal(live.evaluateStorefront({ ...probe, cards: [probe.cards[0], probe.cards[2]] }, '3389689').ok, true, 'Icon3 absent from page 1 is fine when Icon Pro renders');
  assert.equal(live.evaluateStorefront({ ...probe, cards: [probe.cards[2]] }, '3389689').iconsOk, false, 'no flagship Icon card at all fails');
  const unavailable = { ...probe, cards: [{ ...probe.cards[0], status: 'unavailable', deal: false, reward: false }, probe.cards[1], probe.cards[2]] };
  assert.equal(live.evaluateStorefront(unavailable, '3389689').ok, true, 'verified-unavailable Icon card is accepted');
  const invented = { ...probe, cards: [probe.cards[0], probe.cards[1], { ...probe.cards[2], deal: true }] };
  assert.equal(live.evaluateStorefront(invented, '3389689').ok, false, 'card line on an unregistered product is rejected');
  const noInfo = { ...probe, cards: [{ ...probe.cards[0], infoOk: false }, probe.cards[1], probe.cards[2]] };
  assert.equal(live.evaluateStorefront(noInfo, '3389689').ok, false, 'price line without its condition trigger is rejected');
  const unstamped = { ...probe, cards: [probe.cards[0], probe.cards[1], { ...probe.cards[2], status: null }] };
  assert.equal(live.evaluateStorefront(unstamped, '3389689').ok, false, 'card without resolver status is rejected');
});

test('CDN preflight requires exact source bytes, equal minified bytes, and release markers', async () => {
  const source = Buffer.from(`/* ${release.REQUIRED_MARKERS.join(' ')} */\nsource`);
  const minified = Buffer.from(`/* ${release.REQUIRED_MARKERS.join(' ')} */${'x'.repeat(200000)}`);
  const local = { hash: '3389689', sourceSha256: release.sha256Buffer(source), requiredMarkers: release.REQUIRED_MARKERS };
  const ok = await release.preflightCdnRelease(local, async (url) => {
    const body = url.endsWith('/inject.js') ? source : minified;
    return { status: 200, arrayBuffer: async () => body };
  });
  assert.equal(ok.ok, true);
  const bad = await release.preflightCdnRelease(local, async (url) => {
    if (url.includes('fastly') && url.endsWith('/inject.min.js')) return { status: 404, arrayBuffer: async () => Buffer.alloc(0) };
    const body = url.endsWith('/inject.js') ? source : minified;
    return { status: 200, arrayBuffer: async () => body };
  });
  assert.equal(bad.ok, false);
});

test('local release preflight proves the pin commit descends from the exact artifact commit', () => {
  // Independent of the repository's current pin: pin a temp logscript to the commit that
  // last changed inject.js (always an ancestor of HEAD).
  const { execFileSync } = require('node:child_process');
  const hash = execFileSync('/usr/bin/git', ['-C', root, 'log', '-1', '--format=%H', '--', 'inject.js'], { encoding: 'utf8' }).trim().slice(0, 7);
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'bj-preflight-'));
  const logscriptPath = path.join(tmp, 'logscript.html');
  fs.writeFileSync(logscriptPath, `<script src="https://cdn.jsdelivr.net/gh/billyjo-appsilon/billyjo-inject@${hash}/inject.min.js"></script>`);
  const local = release.preflightLocalRelease({ repoDir: root, hash, logscriptPath });
  assert.equal(local.commit.startsWith(hash), true);
  assert.throws(() => release.preflightLocalRelease({ repoDir: root, hash: '0000000', logscriptPath }));
  assert.ok(local.sourceBytes > 100000);
  assert.deepEqual(local.requiredMarkers, release.REQUIRED_MARKERS);
});

test('new task tab is created only when the verified Default profile is the sole open profile', () => {
  const ok = JSON.stringify({ profile: { last_active_profiles: ['Default'], info_cache: { Default: { user_name: 'ai.appsilon@gmail.com' } } } });
  assert.equal(lib.assertOnlyVerifiedProfileOpen(() => ok), true);
  const two = JSON.stringify({ profile: { last_active_profiles: ['Default', 'Profile 1'], info_cache: { Default: { user_name: 'ai.appsilon@gmail.com' } } } });
  assert.throws(() => lib.assertOnlyVerifiedProfileOpen(() => two), /CHROME_MULTIPLE_OR_UNVERIFIED_PROFILES_OPEN/);
  const other = JSON.stringify({ profile: { last_active_profiles: ['Default'], info_cache: { Default: { user_name: 'someone@example.com' } } } });
  assert.throws(() => lib.assertOnlyVerifiedProfileOpen(() => other), /CHROME_DEFAULT_PROFILE_ACCOUNT_MISMATCH/);
  assert.throws(() => lib.assertOnlyVerifiedProfileOpen(() => '{'), /CHROME_LOCAL_STATE_UNREADABLE/);
});

test('daily release runs updaters from its own checkout, reclaims dead locks and records a result marker', () => {
  const s = fs.readFileSync(path.join(root, 'deploy/daily-release.js'), 'utf8');
  assert.match(s, /path\.join\(repoDir, 'scripts', 'update-price-snapshot\.mjs'\)/);
  assert.match(s, /path\.join\(repoDir, 'scripts', 'update-review-counts-snapshot\.mjs'\)/);
  assert.doesNotMatch(s, /tools\/automation\/billyjo_update_/);
  assert.match(s, /if \(owner && pidAlive\(owner\.pid\)\) throw new Error\(`DAILY_RELEASE_ALREADY_RUNNING/);
  assert.match(s, /writeResultMarker\(\{ ok: false/);
  assert.ok(s.indexOf("run(process.execPath, ['deploy/run-safe-tests.js'])") < s.indexOf('const snapshotChanged = commitSnapshotIfChanged(date)'), 'tests run before any commit');
  assert.match(s, /git\(\['reset', '-q', '--keep', startHead\]\)/);
  assert.match(s, /if \(git\(\['rev-parse', 'origin\/main'\]\) !== startHead\) throw new Error\('ORIGIN_MAIN_MOVED_BEFORE_PUSH'\)/);
  assert.match(s, /'--execute'/);
});

test('task tab created by this process is closed by stable id even after window.name is cleared', () => {
  const calls = [];
  let loaded = 0;
  const runOsa = (script) => {
    calls.push(script);
    if (script.includes('make new tab')) return '11,22';
    if (script.includes('return loading of')) return 'false';
    if (script.includes('document.readyState')) return 'complete';
    if (script.includes('window.name=')) return JSON.stringify({ owner: lib.TASK_TAB_OWNER });
    if (script.includes('return URL of')) return 'https://www.billyjo.co.kr/';
    if (script.includes('owner:window.name')) return JSON.stringify({ owner: '', dirty: false });
    if (script.includes('foundTabs')) return '';
    loaded += 1;
    return '';
  };
  const session = lib.createChromeSession({ runOsa, guard: () => ({}), sleep: () => {}, assertProfiles: () => true });
  session.acquireTab('adminnew.rental-shop.net', 'https://adminnew.rental-shop.net/html/basic/setup');
  assert.equal(session.closeIfCreated(), true);
  assert.ok(calls.some((c) => /close tab id 22 of window id 11/.test(c)));
});

test('credentials are filled only on the admin origin', () => {
  const s = fs.readFileSync(path.join(root, 'deploy/existing-chrome-logscript.js'), 'utf8');
  assert.ok(s.indexOf('ADMIN_LOGIN_ORIGIN_MISMATCH') < s.indexOf('session.evaluate(loginJs(creds.user, creds.pass))'));
  assert.match(lib.loginJs('u', 'p'), /location\.origin!=="https:\/\/adminnew\.rental-shop\.net"/);
  assert.match(lib.xhrLoginJs('u', 'p'), /location\.origin!=="https:\/\/adminnew\.rental-shop\.net"/);
  assert.match(lib.SESSION_PROBE_JS, /location\.origin!=="https:\/\/adminnew\.rental-shop\.net"/);
});

test('logged-out admin: session is probed by XHR and established by the real login form before setup is navigated', () => {
  const navigations = [];
  const evaluated = [];
  let loggedIn = false;
  let url = 'https://adminnew.rental-shop.net/html/dhadm/';
  const setupRead = { ok: true, href: lib.SETUP_URL, value: lib.planLogscriptPin(LIVE, '3389689').after, fields: [], form: { method: 'post' } };
  const session = {
    acquireTab: (host, target) => { navigations.push(['acquire', target]); },
    url: () => url,
    waitForLoad: () => url,
    navigate: (target) => {
      if (target === lib.SETUP_URL) assert.equal(loggedIn, true, 'setup page opened only after the session is authenticated');
      navigations.push(['nav', target]); url = target; return url;
    },
    evaluate: (js) => {
      evaluated.push(js);
      if (js === lib.SESSION_PROBE_JS) return { ok: true, status: 200, loggedIn };
      if (js === lib.READ_SETUP_JS) return setupRead;
      if (js === 'document.readyState') return 'complete';
      if (js.includes('admin_passwd')) { loggedIn = true; return { ok: true, via: 'sendit' }; }
      throw new Error('unexpected script');
    },
  };
  const res = lib.deployPin({ releaseHash: '3389689', creds: { user: 'u', pass: 'p' }, session, dryRun: true, rollbackDir: fs.mkdtempSync(path.join(os.tmpdir(), 'bj-rb-')) });
  assert.equal(res.status, 'already-pinned');
  assert.equal(navigations[0][1], lib.LOGIN_URL, 'task tab opens on the alert-free login page');
  assert.ok(evaluated.some((js) => js !== lib.READ_SETUP_JS && js.includes('admin_passwd')), 'real login form submitted');
});

test('tab created by this process is closed even when acquisition failed before ownership was marked', () => {
  const calls = [];
  const runOsa = (script) => {
    calls.push(script);
    if (script.includes('make new tab')) return '11,23';
    if (script.includes('return loading of')) return 'true';
    if (script.includes('foundTabs')) return '';
    return '';
  };
  let now = 0;
  const realNow = Date.now;
  Date.now = () => (now += 50000);
  const session = lib.createChromeSession({ runOsa, guard: () => ({}), sleep: () => {}, assertProfiles: () => true });
  try {
    assert.throws(() => session.acquireTab('adminnew.rental-shop.net', lib.LOGIN_URL), /TASK_TAB_LOAD_TIMEOUT/);
  } finally {
    Date.now = realNow;
  }
  assert.equal(session.closeIfCreated(), true);
  assert.ok(calls.some((c) => /close tab id 23 of window id 11/.test(c)));
});

test('session probe recognises the real logged-out setup answer and a rendered setup page', () => {
  const vm = require('node:vm');
  const run = (body, status = 200, origin = 'https://adminnew.rental-shop.net') => JSON.parse(vm.runInNewContext(lib.SESSION_PROBE_JS, {
    location: { origin }, JSON,
    XMLHttpRequest: function () { this.open = () => {}; this.send = () => { this.status = status; this.responseText = body; }; },
  }));
  // Verbatim logged-out response of /html/basic/setup (2026-12-12).
  const loggedOut = "\n\t\t\t<script language='javascript'>\n\t\t\twindow.alert('관리자의 아이디와 패스워드가 올바르지 않습니다.');\n\t\t\t</script>\n\t\t<meta http-equiv='refresh' content='0; URL=/html/dhadm/'>";
  assert.equal(run(loggedOut).loggedIn, false);
  assert.equal(run('<form name="login_form"><input name="admin_userid"></form>' + 'x'.repeat(5000)).loggedIn, false);
  assert.equal(run('<html>' + 'x'.repeat(5000) + '<script>editor("logscript_base")</script></html>').loggedIn, true);
  assert.equal(run('x'.repeat(5000), 500).loggedIn, false);
  // Verbatim logged-in response of /html/basic/setup (2026-12-12): refresh to the form page.
  assert.equal(run("<meta http-equiv='refresh' content='0; URL=/html/dhadm/admin_user'>").loggedIn, true);
  assert.equal(run('x', 200, 'https://evil.example').ok, false);
  assert.doesNotMatch(lib.SESSION_PROBE_JS, /[^\x00-\x7e]/, 'ASCII-only transport through osascript');
});
