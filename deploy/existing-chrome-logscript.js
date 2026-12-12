'use strict';

// Deploys the BillyJo inject pin through the operator's already-running real
// Chrome (verified ai.appsilon@gmail.com / "Your Chrome") over AppleScript.
//
// Safety contract (see AGENTS.md browser rules):
// - Never launch Chromium/headless, never create a profile or a window.
// - Never restart Chrome: if AppleScript would target a different Chrome
//   instance, fail closed instead of calling the shared helper's
//   target-recovery routine (which SIGTERMs and relaunches Chrome).
// - Only address the single task tab by its stable AppleScript tab id; reuse an
//   existing adminnew tab, otherwise open one tab in the existing window and
//   close only that tab afterwards.
// - Read the LIVE logscript and change only the inject loader pin. The repo's
//   current-logscript.html is used solely to read the requested hash.

const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const { spawnSync, execFileSync } = require('child_process');
const { configureHomeRender, inspectHomeRender, pinInjectLoader } = require('./home-render-logscript');

const VERIFIED_CHROME_HELPER = '/Users/appsilon/.openclaw/workspace/tools/verified_ai_appsilon_chrome.js';
const ADMIN_ORIGIN = 'https://adminnew.rental-shop.net';
const SETUP_URL = `${ADMIN_ORIGIN}/html/basic/setup`;
// Login page: has no load-time alert. Opening SETUP_URL while logged out returns an
// alert() page that blocks a real Chrome tab (JS execution hangs), so the session is
// probed and established with same-origin XHR before SETUP_URL is ever navigated.
const LOGIN_URL = `${ADMIN_ORIGIN}/html/dhadm/`;
const ADMIN_HOST = 'adminnew.rental-shop.net';
const ROLLBACK_DIR = '/Users/appsilon/.openclaw/state/billyjo-logscript-rollback';
const TASK_TAB_OWNER = 'billyjo-inject-deploy-v1';
const HASH_RE = /^[0-9a-f]{7,40}$/i;
const LOADER_RE = /billyjo-inject@([0-9a-f]{7,40})\/inject(?:\.min)?\.js/gi;

function sha256(value) {
  return crypto.createHash('sha256').update(String(value)).digest('hex');
}

function sleepMs(ms) {
  Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, ms);
}

// ---------------------------------------------------------------- pure logic

function loaderHashes(content) {
  return Array.from(String(content || '').matchAll(LOADER_RE), (m) => m[1]);
}

function resolveReleaseHash({ envHash, logscriptPath } = {}) {
  const requested = String(envHash || '').trim();
  if (requested) {
    if (!HASH_RE.test(requested)) throw new Error('BILLYJO_INJECT_HASH must be a 7-40 character git hash');
    return { hash: requested, source: 'env' };
  }
  if (!logscriptPath || !fs.existsSync(logscriptPath)) {
    throw new Error('RELEASE_HASH_MISSING: set BILLYJO_INJECT_HASH or provide deploy/current-logscript.html');
  }
  const unique = Array.from(new Set(loaderHashes(fs.readFileSync(logscriptPath, 'utf8'))));
  if (unique.length !== 1) {
    throw new Error(`RELEASE_HASH_AMBIGUOUS: current-logscript.html pins ${JSON.stringify(unique)}`);
  }
  return { hash: unique[0], source: 'current-logscript.html (hash only; content is never deployed)' };
}

function countOf(content, needle) {
  return String(content).split(needle).length - 1;
}

function invariantCounts(content) {
  const s = String(content);
  return {
    gtm: countOf(s, 'GTM-W32HD9CG'),
    naverSiteVerification: countOf(s, 'naver-site-verification'),
    naverLoaders: countOf(s, 'data-bj-naver-loader'),
    ldJson: countOf(s, 'application/ld+json'),
    karrot: countOf(s, 'tracking/karrot.js'),
    scripts: (s.match(/<script\b/gi) || []).length,
    styles: (s.match(/<style\b/gi) || []).length,
    loaders: loaderHashes(s).length,
  };
}

// Everything except the inject loader hash, its crossorigin normalisation and
// (only when explicitly requested) the home render gate must stay identical.
function normaliseForComparison(content, stripGate) {
  let s = configureHomeRender(pinInjectLoader(String(content), '0000000'), '');
  if (stripGate) s = s.replace(/<style id=["']bj-home-render-gate["']>[\s\S]*?<\/style>/gi, '');
  return s;
}

function planLogscriptPin(before, releaseHash, gateMode = '') {
  if (!HASH_RE.test(String(releaseHash || ''))) throw new Error('releaseHash must be a 7-40 character git hash');
  if (gateMode && gateMode !== '1' && gateMode !== '0') throw new Error('BILLYJO_HOME_RENDER_GATE must be 1, 0, or omitted');
  const source = String(before || '');
  const hashesBefore = loaderHashes(source);
  if (!hashesBefore.length) throw new Error('LIVE_LOADER_NOT_FOUND: no pinned billyjo-inject loader in live logscript');
  if (!source.includes('GTM-W32HD9CG')) throw new Error('LIVE_GTM_MISSING: refusing to deploy over a logscript without GTM');

  const after = configureHomeRender(pinInjectLoader(source, releaseHash), gateMode);
  const preflight = inspectHomeRender(after);
  const beforeGate = inspectHomeRender(source).gateCount;
  const expectedGate = gateMode === '1' ? 1 : gateMode === '0' ? 0 : beforeGate;
  if (!preflight.preloadAnonymous || !preflight.scriptAnonymous || preflight.gateCount !== expectedGate) {
    throw new Error(`PIN_PREFLIGHT_FAILED: ${JSON.stringify(preflight)}`);
  }
  const hashesAfter = loaderHashes(after);
  if (!hashesAfter.length || hashesAfter.some((h) => h !== releaseHash) || hashesAfter.length !== hashesBefore.length) {
    throw new Error(`PIN_LOADER_MISMATCH: ${JSON.stringify({ hashesBefore, hashesAfter })}`);
  }
  const stripGate = Boolean(gateMode);
  if (normaliseForComparison(source, stripGate) !== normaliseForComparison(after, stripGate)) {
    throw new Error('PIN_TOUCHED_UNRELATED_CONTENT: refusing to save');
  }
  const countsBefore = invariantCounts(source);
  const countsAfter = invariantCounts(after);
  for (const key of Object.keys(countsBefore)) {
    if (key === 'styles' && stripGate) continue;
    if (countsBefore[key] !== countsAfter[key]) {
      throw new Error(`PIN_INVARIANT_CHANGED: ${key} ${countsBefore[key]} -> ${countsAfter[key]}`);
    }
  }
  return {
    after,
    changed: after !== source,
    hashesBefore,
    hashesAfter,
    countsBefore,
    lengthBefore: source.length,
    lengthAfter: after.length,
    sha256Before: sha256(source),
    sha256After: sha256(after),
  };
}

function fingerprintFields(fields) {
  // fields: [{name,type,value,checked}] excluding logscript_base. Values are
  // hashed so nothing sensitive is printed or persisted.
  return (fields || []).map((f) => `${f.name}|${f.type}|${f.checked ? 1 : 0}|${sha256(f.value)}`).join('\n');
}

function diffFieldNames(beforeFields, afterFields) {
  const index = (list) => new Map((list || []).map((f, i) => [`${f.name}#${i}`, `${f.type}|${f.checked ? 1 : 0}|${sha256(f.value)}`]));
  const a = index(beforeFields);
  const b = index(afterFields);
  const changed = new Set();
  for (const [k, v] of a) if (b.get(k) !== v) changed.add(k.split('#')[0]);
  for (const k of b.keys()) if (!a.has(k)) changed.add(k.split('#')[0]);
  return Array.from(changed);
}

// ASCII-only transport so osascript stdin encoding can never corrupt Korean text.
function asciiJson(value) {
  return JSON.stringify(value).replace(/[\u007f-￿]/g, (c) => `\\u${c.charCodeAt(0).toString(16).padStart(4, '0')}`);
}

function appleQuote(value) {
  return String(value).replace(/\\/g, '\\\\').replace(/"/g, '\\"');
}

// ------------------------------------------------------ guarded Chrome access

function loadHelper(helperPath = VERIFIED_CHROME_HELPER) {
  return require(helperPath);
}

// Fail-closed replacement for the helper target-recovery routine:
// verifies identity and that AppleScript will reach the verified instance, but
// never terminates or relaunches Chrome.
function assertChromeTargetSafe(deps = {}) {
  const helper = deps.helper || loadHelper();
  const owner = (deps.getOwner || helper.assertVerifiedChromeOwner || helper.assertRealDefaultOwner)();
  if (owner.account !== 'ai.appsilon@gmail.com' || owner.profileLabel !== 'Your Chrome') {
    throw new Error('REAL_CHROME_ACCOUNT_NOT_VERIFIED');
  }
  const listProcesses = deps.listProcesses || (() => helper.parseChromeMainProcesses(
    execFileSync('/bin/ps', ['-Ao', 'pid=,etime=,command='], { encoding: 'utf8', timeout: 5000, maxBuffer: 8 * 1024 * 1024 })
  ));
  const processes = listProcesses();
  if (helper.appleScriptTargetConflict(owner.pid, processes)) {
    throw new Error('REAL_CHROME_APPLESCRIPT_TARGET_CONFLICT: another Chrome instance is newer; refusing to restart Chrome automatically');
  }
  return owner;
}

const CHROME_LOCAL_STATE = '/Users/appsilon/Library/Application Support/Google/Chrome/Local State';

// The new task tab is created in Chrome's front window. That is only safe when
// the verified Default profile is the sole open profile, otherwise the front
// window could belong to another signed-in person. Fail closed in that case.
function assertOnlyVerifiedProfileOpen(readLocalState = () => fs.readFileSync(CHROME_LOCAL_STATE, 'utf8')) {
  let state;
  try { state = JSON.parse(readLocalState()); } catch (error) { throw new Error('CHROME_LOCAL_STATE_UNREADABLE'); }
  const profile = state && state.profile || {};
  const active = Array.isArray(profile.last_active_profiles) ? profile.last_active_profiles : null;
  if (!active || active.length !== 1 || active[0] !== 'Default') {
    throw new Error(`CHROME_MULTIPLE_OR_UNVERIFIED_PROFILES_OPEN: ${JSON.stringify(active)}`);
  }
  const info = profile.info_cache && profile.info_cache.Default || {};
  if (info.user_name !== 'ai.appsilon@gmail.com') throw new Error('CHROME_DEFAULT_PROFILE_ACCOUNT_MISMATCH');
  return true;
}

function createChromeSession(deps = {}) {
  const runOsa = deps.runOsa || ((script) => {
    const result = spawnSync('/usr/bin/osascript', [], {
      input: `${script}\n`, encoding: 'utf8', timeout: 60000, maxBuffer: 32 * 1024 * 1024,
    });
    if (result.status !== 0) {
      throw new Error(`APPLESCRIPT_FAILED: ${String(result.stderr || result.stdout || '').trim().slice(0, 300)}`);
    }
    return String(result.stdout || '').trim();
  });
  const guard = deps.guard || (() => assertChromeTargetSafe(deps));
  const sleep = deps.sleep || sleepMs;
  const state = { windowId: null, tabId: null, created: false, taskOwned: false, owner: TASK_TAB_OWNER, ownershipVerified: false };

  function osa(lines) {
    guard();
    return runOsa(['tell application "Google Chrome"', ...lines, 'end tell'].join('\n'));
  }

  function tabRef() {
    if (!state.tabId) throw new Error('TASK_TAB_NOT_SELECTED');
    return `tab id ${state.tabId} of window id ${state.windowId}`;
  }

  function directTabRef(windowId, tabId) {
    if (!/^\d+$/.test(String(windowId)) || !/^\d+$/.test(String(tabId))) {
      throw new Error('INVALID_STABLE_TAB_ID');
    }
    return `tab id ${tabId} of window id ${windowId}`;
  }

  function parseTabInventory(raw) {
    return String(raw || '').split(/\r?\n/).filter(Boolean).map((line) => {
      const [windowId, tabId, ...url] = line.split('\t');
      return { windowId, tabId, url: url.join('\t') };
    }).filter((tab) => /^\d+$/.test(tab.windowId) && /^\d+$/.test(tab.tabId));
  }

  function inventoryTabs(host) {
    const raw = osa([
      'if (count of windows) is 0 then error "REAL_CHROME_WINDOW_REQUIRED"',
      'set foundTabs to ""',
      'repeat with w in windows',
      'repeat with t in tabs of w',
      `if URL of t contains "://${appleQuote(host)}/" then set foundTabs to foundTabs & ((id of w) as text) & tab & ((id of t) as text) & tab & (URL of t) & linefeed`,
      'end repeat',
      'end repeat',
      'return foundTabs',
    ]);
    return parseTabInventory(raw);
  }

  function probeOwnership(tab) {
    const ref = directTabRef(tab.windowId, tab.tabId);
    const javascript = `(function(){
      var dirty=false;
      Array.prototype.some.call(document.querySelectorAll('input,textarea,select'),function(el){
        if(el.type==='checkbox'||el.type==='radio') dirty=dirty||(el.checked!==el.defaultChecked);
        else if(el.tagName==='SELECT') dirty=dirty||Array.prototype.some.call(el.options,function(o){return o.selected!==o.defaultSelected;});
        else dirty=dirty||(String(el.value)!==String(el.defaultValue));
        return dirty;
      });
      if(!dirty) dirty=Array.prototype.some.call(document.querySelectorAll('[contenteditable="true"]'),function(el){return (el.textContent||'').trim()!=='';});
      return JSON.stringify({owner:window.name||'',dirty:dirty,href:location.href});
    })()`;
    const raw = osa([`return execute ${ref} javascript "${appleQuote(javascript)}"`]);
    try { return JSON.parse(raw); } catch { return { owner: '', dirty: true, unparseable: true }; }
  }

  function markOwned() {
    const result = evaluate(`(function(){window.name=${JSON.stringify(TASK_TAB_OWNER)};return JSON.stringify({owner:window.name});})()`);
    if (!result || result.owner !== TASK_TAB_OWNER) throw new Error('TASK_TAB_OWNERSHIP_MARK_FAILED');
    state.ownershipVerified = true;
  }

  // Reuse only a clean tab carrying our explicit ownership marker. A random
  // pre-existing admin tab may contain human input, so host matching alone is
  // never permission to navigate it. Otherwise create exactly one task-owned
  // tab in the existing verified window. Never creates a window.
  function acquireTab(host, url) {
    const candidates = inventoryTabs(host);
    const reusable = candidates.map((tab) => ({ tab, probe: probeOwnership(tab) }))
      .find(({ probe }) => probe.owner === TASK_TAB_OWNER && probe.dirty === false);
    if (reusable) {
      state.windowId = reusable.tab.windowId;
      state.tabId = reusable.tab.tabId;
      state.created = false;
      state.ownershipVerified = true;
      state.taskOwned = true;
      return { ...state };
    }
    (deps.assertProfiles || assertOnlyVerifiedProfileOpen)();
    const made = osa([
      'if (count of windows) is 0 then error "REAL_CHROME_WINDOW_REQUIRED"',
      'set w to front window',
      'if mode of w is not "normal" then error "REAL_CHROME_FRONT_WINDOW_NOT_NORMAL"',
      `set t to make new tab at end of tabs of w with properties {URL:"${appleQuote(url)}"}`,
      'return ((id of w) as text) & "," & ((id of t) as text)',
    ]);
    [state.windowId, state.tabId] = made.split(',').map((v) => v.trim());
    state.created = true;
    waitForLoad();
    markOwned();
    state.taskOwned = true;
    return { ...state };
  }

  function evaluate(javascript) {
    const raw = osa([`return execute ${tabRef()} javascript "${appleQuote(javascript)}"`]);
    try { return JSON.parse(raw); } catch { return raw; }
  }

  function url() {
    return osa([`return URL of ${tabRef()}`]);
  }

  function navigate(target) {
    if (!state.ownershipVerified) throw new Error('TASK_TAB_OWNERSHIP_NOT_VERIFIED');
    osa([`set URL of ${tabRef()} to "${appleQuote(target)}"`]);
    return waitForLoad();
  }

  function waitForLoad(timeoutMs = 45000) {
    const deadline = Date.now() + timeoutMs;
    sleep(1200);
    while (Date.now() < deadline) {
      const loading = osa([`return loading of ${tabRef()}`]);
      if (loading === 'false') {
        const ready = evaluate('document.readyState');
        if (ready === 'complete' || ready === 'interactive') return url();
      }
      sleep(500);
    }
    throw new Error('TASK_TAB_LOAD_TIMEOUT');
  }

  function closeIfCreated() {
    // A tab created by this process is closed even if setup failed before ownership was marked.
    if (!state.tabId || (!state.taskOwned && !state.created)) return false;
    // A tab created by THIS process is identified by its stable window/tab id; window.name
    // can be cleared by a cross-site navigation (admin -> storefront), so it is not required.
    if (!state.created) {
      const probe = probeOwnership({ windowId: state.windowId, tabId: state.tabId });
      if (probe.owner !== TASK_TAB_OWNER) throw new Error('TASK_TAB_OWNERSHIP_LOST: refusing to close');
    }
    osa([`close ${tabRef()}`]);
    state.created = false;
    state.taskOwned = false;
    state.ownershipVerified = false;
    state.tabId = null;
    state.windowId = null;
    return true;
  }

  return { acquireTab, evaluate, navigate, url, waitForLoad, closeIfCreated, state };
}

// ------------------------------------------------------------- page scripts

const READ_SETUP_JS = `(function(){
  var ta=document.querySelector('textarea[name="logscript_base"]');
  if(!ta) return JSON.stringify({ok:false,href:location.href,login:!!document.querySelector('input[name="admin_userid"]')});
  var form=ta.form||ta.closest('form');
  var fields=[];
  if(form){Array.prototype.forEach.call(form.elements,function(el){
    if(!el.name||el===ta||el.type==='file') return;
    fields.push({name:el.name,type:el.type||el.tagName,value:String(el.value),checked:!!el.checked});
  });}
  var out=JSON.stringify({ok:true,href:location.href,value:ta.value,fields:fields,
    form:form?{method:(form.method||'').toLowerCase(),action:form.getAttribute('action')||'',enctype:form.enctype||''}:null});
  return out.replace(/[\\u007f-\\uffff]/g,function(c){return '\\\\u'+('0000'+c.charCodeAt(0).toString(16)).slice(-4);});
})()`;

function setAndSubmitJs(expectedBeforeSha, content, submit) {
  return `(function(){
  var ta=document.querySelector('textarea[name="logscript_base"]');
  if(!ta) return JSON.stringify({ok:false,error:'textarea not found'});
  var next=${asciiJson(content)};
  ta.value=next;
  ta.dispatchEvent(new Event('input',{bubbles:true}));
  ta.dispatchEvent(new Event('change',{bubbles:true}));
  if(ta.value!==next) return JSON.stringify({ok:false,error:'textarea value mismatch before submit'});
  var form=ta.form||ta.closest('form');
  if(!form) return JSON.stringify({ok:false,error:'setup form not found'});
  // Real Chrome (unlike headless) may autofill saved credentials into the
  // setup form's password field without exposing the value to JS; a plain
  // native form submission would then post it. Clear empty password fields and refuse
  // to submit if anything else is autofilled or a password is non-empty.
  var bad=[],cleared=[];
  Array.prototype.forEach.call(form.elements,function(el){
    var auto=false;try{auto=el.matches(':autofill')||el.matches(':-webkit-autofill');}catch(e){}
    if(el.type==='password'){
      if(el.value!=='') bad.push(el.name+':password-nonempty');
      else {el.value='';cleared.push(el.name);}
    } else if(auto){bad.push(el.name+':autofilled');}
  });
  if(bad.length) return JSON.stringify({ok:false,error:'unsafe form state',fields:bad});
  var posted=null;
  if(${submit ? 'true' : 'false'}){
    // Post the form in place instead of navigating: the admin's save response
    // raises alert(), which blocks a real Chrome tab (headless auto-dismissed it).
    // UTF-8 page + multipart form => FormData is byte-equivalent to submit().
    if((document.characterSet||'').toUpperCase()!=='UTF-8') return JSON.stringify({ok:false,error:'unexpected charset '+document.characterSet});
    if((form.method||'').toLowerCase()!=='post') return JSON.stringify({ok:false,error:'unexpected form method'});
    var target=new URL(form.action,location.href);
    if(target.origin!==location.origin) return JSON.stringify({ok:false,error:'cross-origin form action'});
    var fd=new FormData(form);
    var body=(form.enctype||'').toLowerCase()==='multipart/form-data'?fd:new URLSearchParams(fd);
    var xhr=new XMLHttpRequest();
    xhr.open('POST',target.href,false);
    xhr.send(body);
    posted={status:xhr.status,url:target.pathname};
    if(xhr.status<200||xhr.status>=400) return JSON.stringify({ok:false,error:'save http '+xhr.status,posted:posted});
  }
  return JSON.stringify({ok:true,len:next.length,clearedPasswordFields:cleared,posted:posted,expectedBeforeSha:${JSON.stringify(expectedBeforeSha)}});
})()`;
}

// Same-origin synchronous XHR: never navigates, so an alert() in a response is inert.
const SESSION_PROBE_JS = `(function(){
  if(location.origin!==${JSON.stringify(ADMIN_ORIGIN)}) return JSON.stringify({ok:false,error:'origin',origin:location.origin});
  var x=new XMLHttpRequest();x.open('GET','/html/basic/setup',false);x.send();
  var t=x.responseText||'';
  // Verified 2026-12-12: logged out -> Korean 'id/password incorrect' alert + refresh to /html/dhadm/;
  // logged in -> refresh to /html/dhadm/admin_user (the page holding the logscript form).
  var loggedOut=/\\uC62C\\uBC14\\uB974\\uC9C0\\s*\\uC54A\\uC2B5\\uB2C8\\uB2E4|URL=\\/html\\/dhadm\\/?['"]/i.test(t)||/name=["']?admin_userid/.test(t);
  var toSetupForm=/URL=\\/html\\/dhadm\\/admin_user/i.test(t);
  return JSON.stringify({ok:true,status:x.status,length:t.length,hasLogscript:/logscript_base/.test(t),loggedIn:x.status===200&&!loggedOut&&(toSetupForm||t.length>2000)});
})()`;

function xhrLoginJs(user, pass) {
  return `(function(){
  if(location.origin!==${JSON.stringify(ADMIN_ORIGIN)}) return JSON.stringify({ok:false,error:'origin'});
  var body=new URLSearchParams();body.set('admin_userid',${asciiJson(user)});body.set('admin_passwd',${asciiJson(pass)});
  var x=new XMLHttpRequest();x.open('POST','/html/dhadm/',false);
  x.setRequestHeader('Content-Type','application/x-www-form-urlencoded');x.send(body.toString());
  return JSON.stringify({ok:x.status>=200&&x.status<400,status:x.status});
})()`;
}

function loginJs(user, pass) {
  return `(function(){
  if(location.origin!==${JSON.stringify(ADMIN_ORIGIN)}) return JSON.stringify({ok:false,error:'origin'});
  var u=document.querySelector('input[name="admin_userid"]'),p=document.querySelector('input[name="admin_passwd"]');
  if(!u||!p) return JSON.stringify({ok:false,error:'login form not found'});
  u.value=${asciiJson(user)};p.value=${asciiJson(pass)};
  if(typeof sendit==='function'){setTimeout(function(){sendit();},50);return JSON.stringify({ok:true,via:'sendit'});}
  var f=u.form; if(!f) return JSON.stringify({ok:false,error:'login form element missing'});
  setTimeout(function(){HTMLFormElement.prototype.submit.call(f);},50); return JSON.stringify({ok:true,via:'form'});
})()`;
}

// ------------------------------------------------------------- orchestration

function writeRollback(content, meta, dir = ROLLBACK_DIR) {
  fs.mkdirSync(dir, { recursive: true, mode: 0o700 });
  const stamp = new Date().toISOString().replace(/[:.]/g, '-');
  const file = path.join(dir, `logscript-${stamp}-${sha256(content).slice(0, 12)}.html`);
  fs.writeFileSync(file, content, { mode: 0o600 });
  fs.writeFileSync(`${file}.json`, `${JSON.stringify(meta, null, 2)}\n`, { mode: 0o600 });
  return file;
}

// Setup navigation lands via a meta refresh, so poll briefly for the logscript form.
function readSetupWait(session, attempts = 20) {
  let r = null;
  for (let i = 0; i < attempts; i += 1) {
    try { r = readSetup(session); } catch (error) { if (!/SETUP_READ_UNPARSEABLE/.test(error.message)) throw error; r = { ok: false }; }
    if (r.ok) return r;
    if (r.login) throw new Error('ADMIN_SESSION_LOST_ON_SETUP');
    sleepMs(500);
  }
  return r;
}

function readSetup(session) {
  const r = session.evaluate(READ_SETUP_JS);
  if (!r || typeof r !== 'object') throw new Error('SETUP_READ_UNPARSEABLE');
  return r;
}

// Every navigation to the setup page is preceded by a session probe: a logged-out
// setup page raises a blocking alert() in a real Chrome tab.
function navigateSetup(session) {
  if (!probeSession(session)) throw new Error('ADMIN_SESSION_LOST: refusing to open setup while logged out');
  return session.navigate(SETUP_URL);
}

let lastProbe = null;
function probeSession(session) {
  const r = session.evaluate(SESSION_PROBE_JS);
  if (!r || typeof r !== 'object' || !r.ok) throw new Error(`ADMIN_SESSION_PROBE_FAILED: ${JSON.stringify(r)}`);
  lastProbe = { status: r.status, length: r.length, hasLogscript: r.hasLogscript };
  return r.loggedIn === true;
}

function ensureLoggedInSetup(session, creds, log) {
  const here = String(session.url() || '');
  if (!here.startsWith(`${ADMIN_ORIGIN}/`)) session.navigate(LOGIN_URL);
  if (!String(session.url() || '').startsWith(`${ADMIN_ORIGIN}/`)) throw new Error('ADMIN_LOGIN_ORIGIN_MISMATCH: refusing to continue');
  if (!probeSession(session)) {
    if (!creds || !creds.user || !creds.pass) {
      throw new Error('ADMIN_SESSION_EXPIRED_AND_NO_CREDENTIALS: Chrome tab is not logged in and env credentials are absent');
    }
    log('admin session not authenticated; submitting the login form in the task tab (same flow as admin2 backend)');
    // The login page must be loaded (it is alert-free); the server only establishes the
    // session through the real form navigation (a background POST does not).
    if (!String(session.url() || '').startsWith(LOGIN_URL.replace(/\/$/, ''))) session.navigate(LOGIN_URL);
    const r = session.evaluate(loginJs(creds.user, creds.pass));
    if (!r || !r.ok) throw new Error(`ADMIN_LOGIN_FORM_FAILED: ${JSON.stringify(r && { ok: r.ok, via: r.via, error: r.error })}`);
    sleepMs(3500);
    // A wrong password answers with alert(); JS then hangs and osascript times out -> the
    // run fails closed and the created task tab is closed by its stable id. Never retried.
    session.waitForLoad();
    if (!probeSession(session)) throw new Error(`ADMIN_LOGIN_FAILED: session still not authenticated ${JSON.stringify({ probe: lastProbe, url: String(session.url() || '').split('?')[0] })}`);
  }
  navigateSetup(session);
  const setup = readSetupWait(session);
  if (!setup.ok) throw new Error(`ADMIN_SETUP_READ_FAILED: ${setup.href}`);
  return setup;
}

function saveLogscript(session, before, after, log) {
  const set = session.evaluate(setAndSubmitJs(sha256(before), after, true));
  if (!set || !set.ok) throw new Error(`SAVE_SET_FAILED: ${JSON.stringify(set)}`);
  log(`saved via same-origin POST ${JSON.stringify(set.posted)}`);
  navigateSetup(session);
  const readback = readSetupWait(session);
  if (!readback.ok) throw new Error('SAVE_READBACK_NOT_AUTHENTICATED');
  log(`readback length=${readback.value.length}`);
  return readback;
}

function deployPin(options) {
  const {
    releaseHash, gateMode = '', creds, dryRun = false, session, log = () => {},
    rollbackDir = ROLLBACK_DIR, rollbackContent = null, forceResave = false, rollbackAuthorization = null,
  } = options;
  session.acquireTab(ADMIN_HOST, LOGIN_URL);
  const live = ensureLoggedInSetup(session, creds, log);
  const before = live.value;
  // Second fresh read: proves the live value is stable and identifies fields
  // that legitimately change per page load (tokens), so they are not mistaken
  // for collateral edits after saving.
  navigateSetup(session);
  const live2 = readSetupWait(session);
  if (!live2.ok || live2.value !== before) throw new Error('LIVE_LOGSCRIPT_UNSTABLE_BETWEEN_READS');
  const volatileFields = diffFieldNames(live.fields, live2.fields);
  let plan;
  if (rollbackContent != null) {
    if (sha256(before) !== rollbackAuthorization) throw new Error('ROLLBACK_LIVE_SHA_AUTHORIZATION_MISMATCH');
    if (!String(rollbackContent).includes('GTM-W32HD9CG')) throw new Error('ROLLBACK_CONTENT_INVALID');
    plan = { after: String(rollbackContent), changed: String(rollbackContent) !== before, hashesBefore: loaderHashes(before), hashesAfter: loaderHashes(rollbackContent), sha256Before: sha256(before), sha256After: sha256(rollbackContent) };
  } else {
    plan = planLogscriptPin(before, releaseHash, gateMode);
  }
  const summary = {
    form: live.form, fieldCount: live.fields.length, volatileFields,
    hashesBefore: plan.hashesBefore, hashesAfter: plan.hashesAfter,
    lengthBefore: before.length, lengthAfter: plan.after.length,
    sha256Before: plan.sha256Before, sha256After: plan.sha256After, changed: plan.changed,
  };
  if (!plan.changed && !forceResave) return { ...summary, status: 'already-pinned' };
  const rollbackFile = writeRollback(before, { at: new Date().toISOString(), sha256: plan.sha256Before, hashes: plan.hashesBefore, fields: fingerprintFields(live.fields) }, rollbackDir);
  summary.rollbackFile = rollbackFile;
  if (dryRun) return { ...summary, status: 'dry-run' };

  const readback = saveLogscript(session, before, plan.after, log);
  const changedFields = diffFieldNames(live.fields, readback.fields).filter((name) => !volatileFields.includes(name));
  const exact = readback.value === plan.after;
  if (!exact || changedFields.length) {
    log(`verification failed (exact=${exact}, changedFields=${changedFields.join(',')}); restoring previous logscript`);
    const restored = saveLogscript(session, plan.after, before, log);
    throw new Error(`SAVE_VERIFICATION_FAILED: ${JSON.stringify({ exact, changedFields, restoredExact: restored.value === before })}`);
  }
  return { ...summary, status: plan.changed ? 'deployed' : 'resaved-identical', readbackExact: true, otherFieldsUnchanged: true, readbackHashes: loaderHashes(readback.value) };
}

module.exports = {
  ADMIN_HOST, LOGIN_URL, SESSION_PROBE_JS, SETUP_URL, ROLLBACK_DIR, TASK_TAB_OWNER, xhrLoginJs,
  appleQuote, asciiJson, assertChromeTargetSafe, assertOnlyVerifiedProfileOpen, createChromeSession, deployPin,
  diffFieldNames, fingerprintFields, invariantCounts, loaderHashes, loginJs,
  planLogscriptPin, resolveReleaseHash, setAndSubmitJs, READ_SETUP_JS, sha256, writeRollback,
};
