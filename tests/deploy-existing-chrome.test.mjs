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
  const state = { url: null, value: setupValue, closed: [], made: 0, loggedIn };
  const runOsa = (script) => {
    scripts.push(script);
    if (script.includes('make new window')) throw new Error('window creation forbidden');
    if (script.includes('repeat with t in tabs of w')) {
      const hit = tabs.find((t) => t.url.includes('://adminnew.rental-shop.net/'));
      return hit ? `${hit.win},${hit.id}` : '';
    }
    if (script.includes('make new tab')) { state.made += 1; return '1,777'; }
    if (script.includes('return loading of')) return 'false';
    if (script.match(/set URL of tab id/)) { state.url = script.match(/to "([^"]+)"/)[1]; return ''; }
    if (script.includes('return URL of')) return state.url || '';
    if (script.match(/close tab id (\d+)/)) { state.closed.push(script.match(/close tab id (\d+)/)[1]); return ''; }
    if (script.includes('execute tab id')) {
      if (script.includes('document.readyState')) return 'complete';
      if (script.includes('var next=')) {
        const js = script.slice(script.indexOf('javascript "') + 12, script.lastIndexOf('"')).replace(/\\(["\\])/g, '$1');
        const m = js.match(/var next=(".*?");\n/s);
        state.value = JSON.parse(m[1]);
        return JSON.stringify({ ok: true });
      }
      if (!state.loggedIn) return JSON.stringify({ ok: false, login: true });
      return JSON.stringify({ ok: true, href: state.url, value: state.value, fields, form: { method: 'post' } });
    }
    return '';
  };
  return { scripts, state, session: lib.createChromeSession({ runOsa, guard: () => ({}), sleep: () => {} }) };
}

test('deploy reuses an existing admin tab, saves pin, verifies readback, keeps rollback', () => {
  const fields = [{ name: 'google_webmaster', type: 'text', value: 'keep', checked: false }];
  const fake = fakeChrome({ tabs: [{ win: 5, id: 42, url: 'https://adminnew.rental-shop.net/html/basic/setup' }], setupValue: LIVE, fields });
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'bj-rb-'));
  const result = lib.deployPin({ releaseHash: '3389689', session: fake.session, rollbackDir: dir });
  assert.equal(result.status, 'deployed');
  assert.equal(result.readbackExact, true);
  assert.deepEqual(result.readbackHashes, ['3389689', '3389689', '3389689']);
  assert.equal(fake.state.made, 0, 'no new tab when one exists');
  assert.equal(fs.readFileSync(result.rollbackFile, 'utf8'), LIVE);
  assert.equal(fs.statSync(result.rollbackFile).mode & 0o777, 0o600);
  assert.ok(fake.scripts.every((s) => !/tab \d+ of window/.test(s) || /tab id 42 of window id 5/.test(s)));
  assert.equal(fake.session.closeIfCreated(), false, 'pre-existing tab is never closed');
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

test('storefront verdict requires pinned hash, badges and both Icon rows', () => {
  const probe = { scripts: ['3389689'], resources: [{ hash: '3389689' }], badges: 12,
    cards: [{ name: '아이콘 프로 냉정', deal: true, reward: true }, { name: '아이콘3 냉온정', deal: true, reward: true }] };
  assert.equal(live.evaluateStorefront(probe, '3389689').ok, true);
  assert.equal(live.evaluateStorefront({ ...probe, scripts: ['e067885'] }, '3389689').ok, false);
  assert.equal(live.evaluateStorefront({ ...probe, badges: 0 }, '3389689').ok, false);
  assert.equal(live.evaluateStorefront({ ...probe, cards: [probe.cards[0]] }, '3389689').icon3Ok, false);
  assert.equal(live.evaluateStorefront({ ...probe, cards: [{ ...probe.cards[0], reward: false }, probe.cards[1]] }, '3389689').iconProOk, false);
});

test('checkCdn requires both jsDelivr hosts to serve the bundle', async () => {
  const ok = await live.checkCdn('3389689', async () => ({ status: 200, text: async () => 'x'.repeat(200000) }));
  assert.equal(ok.ok, true);
  const bad = await live.checkCdn('3389689', async (u) => ({ status: u.includes('fastly') ? 404 : 200, text: async () => 'x'.repeat(200000) }));
  assert.equal(bad.ok, false);
});
