#!/usr/bin/env node
// Daily list-card price snapshot (embedded into inject.js as PRELOADED_PRICE_SNAPSHOT).
//
// Sources
//   1. Published Google price sheet (all tabs discovered from pubhtml):
//      타사보상 렌탈료 per exact model + 점검주기(management) + 약정기간(term),
//      bound later to a list card only when the card's displayed fee equals that
//      tuple's 약정할인가.
//   2. Product detail pages listed in data/price-offer-registry.json:
//      term table, management method and affiliate-card programmes (spend tiers,
//      promotion month) of that exact product ID.
//
// Semantics: see docs/price-integrity.md. Nothing is estimated; rows that do not
// parse strictly are skipped and counted.

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  buildSnapshot,
  indexOffers,
  parseCsv,
  parseDetailPage,
  parseSheetOffers,
} from './lib/price-offers.mjs';

const root = path.resolve(fileURLToPath(new URL('..', import.meta.url)));
const injectPath = path.join(root, 'inject.js');
const registryPath = path.join(root, 'data', 'price-offer-registry.json');
const sheetBase = 'https://docs.google.com/spreadsheets/d/e/2PACX-1vSkILMb-8t9BG6u4HWbJ9yeVTxhFU-puHsoiJi2tGEJUMZt7ddmXvwDXnM7HC0UGQ/pub';
const pubHtml = 'https://docs.google.com/spreadsheets/d/e/2PACX-1vSkILMb-8t9BG6u4HWbJ9yeVTxhFU-puHsoiJi2tGEJUMZt7ddmXvwDXnM7HC0UGQ/pubhtml';
const dryRun = process.argv.includes('--dry-run');

function kstDate() {
  return new Date(Date.now() + 9 * 60 * 60 * 1000).toISOString().slice(0, 10);
}

async function fetchText(url, timeoutMs = 20000) {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), timeoutMs);
  try {
    const res = await fetch(url, { cache: 'no-store', signal: ctrl.signal, headers: { 'user-agent': 'Mozilla/5.0 (billyjo-price-snapshot)' } });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    return await res.text();
  } finally {
    clearTimeout(timer);
  }
}

async function discoverGids() {
  const html = await fetchText(pubHtml);
  return Array.from(new Set(Array.from(html.matchAll(/gid=(\d+)/g)).map((m) => Number(m[1]))));
}

async function fetchTextRetry(url) {
  try {
    return await fetchText(url);
  } catch (first) {
    await new Promise((resolve) => setTimeout(resolve, 1500));
    return fetchText(url);
  }
}

// Sheet: all-or-nothing. If any tab cannot be fetched the whole trade-in index is
// dropped (by_offer = {}), so yesterday's trade-in prices are never carried forward
// and a partial sheet can never hide a cross-tab conflict.
let gids = [];
let allOffers = [];
const sheetMeta = { gids: [], malformed: 0, promo_month: {} };
try {
  gids = await discoverGids();
  if (!gids.length) throw new Error('no sheet tabs discovered');
  for (const gid of gids) {
    const rows = parseCsv(await fetchTextRetry(`${sheetBase}?gid=${gid}&single=true&output=csv`));
    const parsed = parseSheetOffers(rows, { gid });
    if (!parsed) continue;
    sheetMeta.gids.push(String(gid));
    sheetMeta.malformed += parsed.malformed;
    if (parsed.header.promoMonth) sheetMeta.promo_month[gid] = parsed.header.promoMonth;
    allOffers.push(...parsed.offers);
  }
} catch (err) {
  allOffers = [];
  sheetMeta.gids = [];
  sheetMeta.malformed = 0;
  sheetMeta.promo_month = {};
  sheetMeta.error = String(err && err.message || err).slice(0, 120);
  console.log(`sheet unavailable, trade-in lines disabled: ${sheetMeta.error}`);
}
const { byOffer, conflicts } = indexOffers(allOffers);
sheetMeta.conflicts = conflicts.length;

const registry = JSON.parse(fs.readFileSync(registryPath, 'utf8'));
const pidFacts = {};
for (const pid of registry.pids) {
  const url = registry.detail_url.replace('{pid}', encodeURIComponent(pid));
  try {
    const facts = parseDetailPage(await fetchTextRetry(url));
    // Model / management may be missing on some pages; the card price only needs
    // the term table, and the trade-in binding then fails closed on its own.
    if (!facts.unavailable && !facts.terms.length) {
      pidFacts[pid] = { error: 'incomplete-detail' };
    } else {
      pidFacts[pid] = facts;
    }
  } catch (err) {
    pidFacts[pid] = { error: String(err && err.message || err) };
  }
}

const payload = buildSnapshot({ byOffer, pidFacts, sheetMeta });
const compact = JSON.stringify(payload);
if (compact.includes('</script')) throw new Error('snapshot contains a closing script tag');

const statusCounts = Object.values(payload.by_pid).reduce((acc, p) => { acc[p.status] = (acc[p.status] || 0) + 1; return acc; }, {});
console.log(`gids=${gids.length} parsed_sheets=${sheetMeta.gids.length} reward_offers=${allOffers.length} tuples=${Object.keys(byOffer).length} malformed_rows=${sheetMeta.malformed} conflicts=${conflicts.length} bytes=${compact.length}`);
console.log(`detail pids: ${JSON.stringify(statusCounts)}`);
for (const [pid, f] of Object.entries(pidFacts)) if (f.error) console.log(`  unverified ${pid}: ${f.error}`);

if (dryRun) {
  console.log(compact);
  process.exit(0);
}

let src = fs.readFileSync(injectPath, 'utf8');
const dateRe = /var PRELOADED_PRICE_SNAPSHOT_DATE = '[^']*';/;
const snapRe = /var PRELOADED_PRICE_SNAPSHOT = (?:null|\{.*?\}); \/\/ scripts\/update-price-snapshot\.mjs가 매일 최신값으로 채운다\./;
if (!dateRe.test(src) || !snapRe.test(src)) throw new Error('inject.js snapshot markers not found');
src = src.replace(dateRe, `var PRELOADED_PRICE_SNAPSHOT_DATE = '${kstDate()}';`);
src = src.replace(snapRe, () => `var PRELOADED_PRICE_SNAPSHOT = ${compact}; // scripts/update-price-snapshot.mjs가 매일 최신값으로 채운다.`);
fs.writeFileSync(injectPath, src);
console.log(`updated ${injectPath}`);
