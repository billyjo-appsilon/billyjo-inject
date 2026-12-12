'use strict';

// Storefront verification for an inject pin, run inside the same task tab of
// the verified existing Chrome session (no new browser, window or profile).

const LIST_URL = 'https://www.billyjo.co.kr/html/dh_prod/prod_list/1-8';
const CDN_HOSTS = ['https://cdn.jsdelivr.net', 'https://fastly.jsdelivr.net'];

async function checkCdn(hash, fetchImpl = globalThis.fetch) {
  const results = [];
  for (const host of CDN_HOSTS) {
    const url = `${host}/gh/billyjo-appsilon/billyjo-inject@${hash}/inject.min.js`;
    try {
      const res = await fetchImpl(url, { redirect: 'follow' });
      const body = res.status === 200 ? await res.text() : '';
      results.push({ host, status: res.status, bytes: body.length });
    } catch (error) {
      results.push({ host, status: 0, error: String(error && error.message || error).slice(0, 120) });
    }
  }
  return { ok: results.every((r) => r.status === 200 && r.bytes > 100000), results };
}

const PROBE_JS = `(function(){
  var re=/billyjo-inject@([0-9a-f]{7,40})\\/inject(?:\\.min)?\\.js/i;
  var scripts=Array.prototype.map.call(document.scripts,function(s){var m=(s.src||'').match(re);return m?m[1]:null;}).filter(Boolean);
  var resources=performance.getEntriesByType('resource').filter(function(e){return re.test(e.name);}).map(function(e){
    return {hash:e.name.match(re)[1],host:e.name.split('/')[2],start:Math.round(e.startTime),end:Math.round(e.responseEnd),transfer:e.transferSize};
  });
  var badges=document.querySelectorAll('.bj-rv-listbadge').length;
  if(badges&&!window.__bjBadgeSeenAt) window.__bjBadgeSeenAt=Math.round(performance.now());
  var cards=[];var seen=new Set();
  Array.prototype.forEach.call(document.querySelectorAll('p.name'),function(nameEl){
    var name=(nameEl.textContent||'').replace(/\\s+/g,' ').trim();
    if(!/\\uc544\\uc774\\ucf58\\s*(\\ud504\\ub85c|3)/.test(name)) return;
    var card=nameEl.closest('.item')||nameEl.closest('li');
    if(!card||seen.has(card)) return; seen.add(card);
    var deal=Array.prototype.some.call(card.querySelectorAll('.bj-cf-deal'),function(e){return /\\uc81c\\ud734/.test(e.textContent)&&!e.classList.contains('bj-cf-ph');});
    var reward=Array.prototype.some.call(card.querySelectorAll('.bj-cf-reward'),function(e){return /\\ud0c0\\uc0ac\\ubcf4\\uc0c1/.test(e.textContent);});
    var rows=Array.prototype.map.call(card.querySelectorAll('.bj-cf-line'),function(e){return (e.textContent||'').replace(/\\s+/g,' ').trim().slice(0,40);});
    cards.push({name:name.slice(0,40),deal:deal,reward:reward,badge:!!card.querySelector('.bj-rv-listbadge'),rows:rows});
  });
  var nav=performance.getEntriesByType('navigation')[0];
  var out=JSON.stringify({href:location.href,scripts:scripts,resources:resources,badges:badges,badgeSeenAt:window.__bjBadgeSeenAt||null,
    domContentLoaded:nav?Math.round(nav.domContentLoadedEventEnd):null,now:Math.round(performance.now()),cards:cards});
  return out.replace(/[\\u007f-\\uffff]/g,function(c){return '\\\\u'+('0000'+c.charCodeAt(0).toString(16)).slice(-4);});
})()`;

function evaluateStorefront(probe, hash) {
  const scriptsOk = probe.scripts.length > 0 && probe.scripts.every((h) => h === hash);
  const loadedOk = probe.resources.some((r) => r.hash === hash);
  const icons = probe.cards || [];
  const iconPro = icons.filter((c) => /아이콘\s*프로/.test(c.name));
  const icon3 = icons.filter((c) => /아이콘\s*3/.test(c.name));
  const rowsOk = (list) => list.length > 0 && list.every((c) => c.deal && c.reward);
  return {
    ok: scriptsOk && loadedOk && probe.badges > 0 && rowsOk(iconPro) && rowsOk(icon3),
    scriptsOk, loadedOk, badgesOk: probe.badges > 0, iconProOk: rowsOk(iconPro), icon3Ok: rowsOk(icon3),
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

module.exports = { LIST_URL, PROBE_JS, checkCdn, evaluateStorefront, verifyStorefront };
