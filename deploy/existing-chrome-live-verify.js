'use strict';

// Storefront verification for an inject pin, run inside the same task tab of
// the verified existing Chrome session (no new browser, window or profile).

const LIST_URL = 'https://www.billyjo.co.kr/html/dh_prod/prod_list/1-8';

const PROBE_JS = `(function(){
  var re=/billyjo-inject@([0-9a-f]{7,40})\\/inject(?:\\.min)?\\.js/i;
  var scripts=Array.prototype.map.call(document.scripts,function(s){var m=(s.src||'').match(re);return m?m[1]:null;}).filter(Boolean);
  var resources=performance.getEntriesByType('resource').filter(function(e){return re.test(e.name);}).map(function(e){
    return {hash:e.name.match(re)[1],host:e.name.split('/')[2],start:Math.round(e.startTime),end:Math.round(e.responseEnd),transfer:e.transferSize};
  });
  var badges=document.querySelectorAll('.bj-rv-listbadge').length;
  if(badges&&!window.__bjBadgeSeenAt) window.__bjBadgeSeenAt=Math.round(performance.now());
  var cards=[];
  Array.prototype.forEach.call(document.querySelectorAll('.prod_list .item'),function(card){
    var nameEl=card.querySelector('.name');
    var name=((nameEl&&nameEl.textContent)||'').replace(/\\s+/g,' ').trim();
    var visible=function(sel){return Array.prototype.filter.call(card.querySelectorAll(sel),function(e){return !e.classList.contains('bj-cf-ph');});};
    var deals=visible('.bj-cf-deal'),rewards=visible('.bj-cf-reward');
    var withInfo=function(list){return list.every(function(e){return !!e.querySelector('[data-bj-cf-info]');});};
    cards.push({name:name.slice(0,40),status:card.getAttribute('data-bj-price-status')||null,deal:deals.length>0,reward:rewards.length>0,
      infoOk:withInfo(deals)&&withInfo(rewards),icon:/\\uc544\\uc774\\ucf58\\s*(\\ud504\\ub85c|3)/.test(name),badge:!!card.querySelector('.bj-rv-listbadge')});
  });
  var nav=performance.getEntriesByType('navigation')[0];
  var out=JSON.stringify({href:location.href,scripts:scripts,resources:resources,badges:badges,badgeSeenAt:window.__bjBadgeSeenAt||null,
    domContentLoaded:nav?Math.round(nav.domContentLoadedEventEnd):null,now:Math.round(performance.now()),cards:cards});
  return out.replace(/[\\u007f-\\uffff]/g,function(c){return '\\\\u'+('0000'+c.charCodeAt(0).toString(16)).slice(-4);});
})()`;

// Truthful price-state contract: every list card must carry the resolver status;
// a visible affiliate-card line is allowed only for detail-verified products and
// every visible card/trade-in line must expose its ⓘ condition trigger. Numeric
// trade-in rows are NOT required — an unavailable or unverified price state is a
// correct outcome, not a release failure. Icon Pro / Icon3 must still render
// (status present) so the list integration is proven on the flagship cards;
// at least one of them must be present on the page.
const TRUTHFUL_STATUSES = new Set(['verified', 'unregistered', 'price-mismatch', 'unverified', 'unavailable', 'stale-source', 'no-regular']);

function evaluateStorefront(probe, hash) {
  const scriptsOk = probe.scripts.length > 0 && probe.scripts.every((h) => h === hash);
  const loadedOk = probe.resources.some((r) => r.hash === hash);
  const cards = probe.cards || [];
  const statusOk = cards.length > 0 && cards.every((c) => TRUTHFUL_STATUSES.has(c.status));
  const invented = cards.filter((c) => c.deal && c.status !== 'verified').map((c) => c.name);
  const missingInfo = cards.filter((c) => (c.deal || c.reward) && !c.infoOk).map((c) => c.name);
  const iconPro = cards.filter((c) => /아이콘\s*프로/.test(c.name));
  const icon3 = cards.filter((c) => /아이콘\s*3/.test(c.name));
  const stamped = (list) => list.every((c) => TRUTHFUL_STATUSES.has(c.status));
  // Icon3 is not on list page 1 (2026-12-12); at least one flagship Icon card must render.
  const iconsOk = iconPro.length + icon3.length > 0 && stamped(iconPro) && stamped(icon3);
  const statusCounts = cards.reduce((acc, c) => { acc[c.status] = (acc[c.status] || 0) + 1; return acc; }, {});
  return {
    ok: scriptsOk && loadedOk && probe.badges > 0 && statusOk && !invented.length && !missingInfo.length && iconsOk,
    scriptsOk, loadedOk, badgesOk: probe.badges > 0, statusOk, invented, missingInfo,
    iconsOk, iconProCount: iconPro.length, icon3Count: icon3.length, statusCounts,
  };
}

function verifyStorefront(session, hash, log = () => {}, { url = LIST_URL, timeoutMs = 20000, sleep } = {}) {
  const wait = sleep || ((ms) => Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, ms));
  session.navigate(url);
  const deadline = Date.now() + timeoutMs;
  let probe = null;
  let verdict = null;
  while (Date.now() < deadline) {
    probe = session.evaluate(PROBE_JS);
    if (probe && typeof probe === 'object') {
      verdict = evaluateStorefront(probe, hash);
      if (verdict.ok) break;
    }
    wait(400);
  }
  if (!probe || typeof probe !== 'object') return { ok: false, error: 'STOREFRONT_PROBE_UNPARSEABLE' };
  return { ...verdict, href: probe.href, scripts: probe.scripts, resources: probe.resources, badges: probe.badges,
    badgeSeenAtMs: probe.badgeSeenAt, domContentLoadedMs: probe.domContentLoaded, cards: probe.cards };
}

module.exports = { LIST_URL, PROBE_JS, evaluateStorefront, verifyStorefront };
