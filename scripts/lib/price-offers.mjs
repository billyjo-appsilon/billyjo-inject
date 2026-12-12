// Pure helpers that turn the published price sheet and product detail pages into
// tuple-keyed, provenance-carrying price facts for the list-card snapshot.
//
// Identity rule: a price fact is only valid for the exact tuple
//   model + management (self / visit-N) + obligation term (years)
// and, for affiliate-card prices, the exact product ID whose detail page carried
// the card programme. Nothing here derives a price from a nearby model, a generic
// "max 30,000원" marketing line, or another management method / term.

export const SNAPSHOT_VERSION = 2;

export function parseCsv(text) {
  const rows = [];
  let row = [];
  let field = '';
  let quoted = false;
  for (let i = 0; i < text.length; i += 1) {
    const c = text[i];
    if (c === '"') {
      if (quoted && text[i + 1] === '"') {
        field += '"';
        i += 1;
      } else {
        quoted = !quoted;
      }
    } else if (c === ',' && !quoted) {
      row.push(field.trim());
      field = '';
    } else if (c === '\n' && !quoted) {
      row.push(field.trim());
      rows.push(row);
      row = [];
      field = '';
    } else if (c !== '\r') {
      field += c;
    }
  }
  if (field || row.length) {
    row.push(field.trim());
    rows.push(row);
  }
  return rows;
}

// Strict integer parse: the whole cell must be a (comma-grouped) number.
export function strictInt(value) {
  const s = String(value == null ? '' : value).trim();
  if (!/^\d{1,3}(,\d{3})*$|^\d+$/.test(s)) return null;
  return parseInt(s.replace(/,/g, ''), 10);
}

// Canonical model key. Removes whitespace/quotes, a trailing `_suffix` (colour or
// management label such as `_BG`, `_셀프`, `_4개월`), and sorts slash-separated
// colour codes inside parentheses so WU923A(W/C/N/B)B == WU923A(C/W/N/B)B.
// It never strips digits or letters that belong to the model number itself.
export function normalizeModel(value) {
  let s = String(value || '').toUpperCase().replace(/["'\s]/g, '');
  s = s.replace(/_.*$/, '');
  s = s.replace(/,.*$/, '');
  s = s.replace(/[\u3131-\uD79D].*$/, ''); // Korean notes such as 재고소진시즉시단종
  s = s.replace(/\(([A-Z0-9/]+)\)/g, (_, inner) => `(${inner.split('/').filter(Boolean).sort().join('/')})`);
  return s;
}

// First model-like token in free text (list `.brand` / detail headline).
export function extractModelToken(text) {
  const s = String(text || '').toUpperCase();
  const m = s.match(/[A-Z]{1,6}(?:-[A-Z]{0,4})?\d{2,}[A-Z0-9]*(?:-[A-Z0-9]+)?(?:\([A-Z0-9/]+\)[A-Z0-9]*)?/);
  return m ? normalizeModel(m[0]) : '';
}

// Management method: 'self' or 'visit-<months>'. Unknown -> ''.
export function normalizeMgmt(value) {
  const s = String(value || '').replace(/\s+/g, '');
  if (!s) return '';
  if (/셀프|자가관리/.test(s)) return 'self';
  let m = s.match(/^(\d{1,2})M$/i);
  if (m) return `visit-${parseInt(m[1], 10)}`;
  m = s.match(/(\d{1,2})개월(?:방문|관리|방문관리)?/);
  if (m) return `visit-${parseInt(m[1], 10)}`;
  return '';
}

function headerCell(cell) {
  return String(cell || '').replace(/\s+/g, '');
}

export function findSheetHeader(rows) {
  for (let i = 0; i < rows.length; i += 1) {
    const normalized = (rows[i] || []).map(headerCell);
    const modelIdx = normalized.indexOf('제품명');
    const rewardIdx = normalized.indexOf('타사보상렌탈료');
    if (modelIdx === -1 || rewardIdx === -1) continue;
    const contractIdx = normalized.findIndex((c) => c.startsWith('약정할인가'));
    const promoIdx = normalized.findIndex((c) => c === '프로모션' || /프로모션/.test(c));
    let promoMonth = null;
    for (const cell of rows[i]) {
      const pm = String(cell || '').match(/(\d{1,2})월\s*프로모션/);
      if (pm) { promoMonth = parseInt(pm[1], 10); break; }
    }
    return {
      rowIndex: i,
      width: normalized.length,
      nameIdx: normalized.indexOf('마케팅네임'),
      modelIdx,
      termIdx: normalized.indexOf('약정기간'),
      promoIdx,
      mgmtIdx: normalized.indexOf('점검주기'),
      regularIdx: normalized.indexOf('정상가'),
      contractIdx,
      rewardIdx,
      promoMonth,
    };
  }
  return null;
}

// Parse one sheet into reward offers. A row is accepted only when the term is an
// integer year count, management maps to a known method, and contract / reward
// prices are strict integers. Rows whose columns are shifted (e.g. an extra
// colour-suffix column pushing 약정할인가 into 타사보상렌탈료) fail the term check
// and are counted in `malformed`, never guessed.
export function parseSheetOffers(rows, { gid } = {}) {
  const header = findSheetHeader(rows);
  if (!header) return null;
  const offers = [];
  const pairRows = []; // separate-row trade-in layout (청호나이스/쿠쿠 등)
  let malformed = 0;
  let model = '';
  let marketingName = '';
  for (let r = header.rowIndex + 1; r < rows.length; r += 1) {
    const row = rows[r];
    if (!row || !row.length) continue;
    if (row[header.modelIdx]) model = row[header.modelIdx];
    if (header.nameIdx !== -1 && row[header.nameIdx]) marketingName = row[header.nameIdx];
    const termCell = header.termIdx === -1 ? '' : row[header.termIdx];
    if (!model || !termCell) continue;
    const term = strictInt(termCell);
    const contract = header.contractIdx === -1 ? null : strictInt(row[header.contractIdx]);
    const reward = strictInt(row[header.rewardIdx]);
    const mgmt = header.mgmtIdx === -1 ? '' : normalizeMgmt(row[header.mgmtIdx]);
    if (term === null || term < 1 || term > 10) {
      // Non-integer term: shifted / merged columns. Never read prices from it.
      malformed += 1;
      continue;
    }
    const promoText = header.promoIdx === -1 ? '' : String(row[header.promoIdx] || '');
    const tag = (promoText.match(/^\s*\[([^\]]+)\]/) || [])[1] || '';
    if (contract !== null && mgmt) {
      pairRows.push({ model: normalizeModel(model), name: marketingName, mgmt, term, contract, reward: reward || 0, tag: tag.replace(/\s+/g, '') });
    }
    if (!reward) continue; // no trade-in offer for this tuple
    if (contract === null || !mgmt) {
      // A trade-in price exists but the tuple it belongs to is incomplete.
      malformed += 1;
      continue;
    }
    if (reward >= contract) continue; // separate-row layout, paired below
    const fy = promoText.match(/타사보상\s*시?\s*1년간\s*렌탈료\s*(\d+)\s*만원\s*할인/);
    offers.push({
      model: normalizeModel(model),
      mgmt,
      term,
      contract,
      reward,
      firstYearDiscount: fy ? parseInt(fy[1], 10) * 10000 : 0,
      promoMonth: header.promoMonth,
      name: marketingName || model,
      gid: gid == null ? null : String(gid),
    });
  }
  // Separate-row layout: a `[타사보상]` row whose fee equals its trade-in price is
  // the trade-in offer for the base `[신규]`/`[일반]`/`[기본]` row of the same
  // model, marketing name, management and term. Bind only when exactly one base
  // contract price exists; package / bundle (패키지, 결합) variants are never paired.
  let unpaired = 0;
  for (const t of pairRows) {
    if (!(t.reward > 0 && t.reward === t.contract && /^타사보상/.test(t.tag) && !/패키지|결합/.test(t.tag))) continue;
    const bases = new Set(pairRows
      .filter((b) => b.model === t.model && b.name === t.name && b.mgmt === t.mgmt && b.term === t.term && !b.reward && /^(신규|일반|기본)$/.test(b.tag))
      .map((b) => b.contract));
    if (bases.size !== 1) { unpaired += 1; continue; }
    const contract = [...bases][0];
    if (!(t.reward < contract)) continue;
    offers.push({
      model: t.model,
      mgmt: t.mgmt,
      term: t.term,
      contract,
      reward: t.reward,
      firstYearDiscount: 0,
      promoMonth: header.promoMonth,
      name: t.name || t.model,
      gid: gid == null ? null : String(gid),
    });
  }
  return { header, offers, malformed, unpaired };
}

// Group offers by `MODEL|mgmt`. Duplicate tuples with conflicting prices are
// dropped (ambiguous source) rather than resolved by picking the lowest.
export function indexOffers(offers) {
  const byTuple = new Map();
  const conflicts = [];
  for (const o of offers) {
    const key = `${o.model}|${o.mgmt}|${o.term}|${o.contract}`;
    const prev = byTuple.get(key);
    if (!prev) { byTuple.set(key, o); continue; }
    if (prev.reward !== o.reward || prev.firstYearDiscount !== o.firstYearDiscount) {
      prev.conflict = true;
      conflicts.push(key);
    }
  }
  const out = {};
  for (const o of byTuple.values()) {
    if (o.conflict) continue;
    const k = `${o.model}|${o.mgmt}`;
    (out[k] = out[k] || []).push([o.term, o.contract, o.reward, o.firstYearDiscount, o.promoMonth, o.gid]);
  }
  for (const k of Object.keys(out)) out[k].sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  return { byOffer: out, conflicts };
}

export function htmlToText(html) {
  return String(html || '')
    .replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>/gi, '')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/\s+/g, ' ')
    .trim();
}

const CARD_NAME_CUTS = ['(클릭)', '바랍니다.', '제휴카드안내', '(번호신청)', '렌탈신청하기'];

function cleanCardName(pre) {
  let s = pre;
  for (const cut of CARD_NAME_CUTS) {
    const i = s.lastIndexOf(cut);
    if (i !== -1) s = s.slice(i + cut.length);
  }
  // Trailing contact details of the previous programme (phone number, fee note).
  const phone = s.match(/^.*\d{3,4}[‑-]\d{4}\s*/);
  if (phone) s = s.slice(phone[0].length);
  const bracket = s.lastIndexOf('[');
  if (bracket > 0) s = s.slice(bracket);
  return s.replace(/^[\s/·★-]+/, '').replace(/[\s◈]+$/, '').trim();
}

// Parse affiliate-card programmes from a detail page's text. Each programme
// carries its own spend tiers and, when stated, the promotion month
// ("12월 신규발급 대상") that bounds its validity.
export function parseCardPrograms(text) {
  const programs = [];
  // Promotion label variants seen on detail pages:
  //   (프로모션 - 12월 신규발급 대상) / (12월 신규발급 프로모션)
  const re = /전월\s*실적\s*(\(\s*(?:프로모션\s*-\s*)?(\d{1,2})월\s*신규\s*발급\s*(?:대상|프로모션)\s*\))?\s*([^※]*?)※/g;
  let m;
  let lastEnd = 0;
  while ((m = re.exec(text))) {
    const pre = text.slice(Math.max(lastEnd, m.index - 160), m.index);
    lastEnd = re.lastIndex;
    const name = cleanCardName(pre);
    const tiers = [];
    const tre = /(?:◈\s*)?(\d+)\s*만원\s*이상\s*([\d,]+)\s*원/g;
    let t;
    while ((t = tre.exec(m[3]))) {
      const spend = parseInt(t[1], 10);
      const discount = strictInt(t[2]);
      if (discount) tiers.push([spend, discount]);
    }
    if (!name || !/카드/.test(name) || !tiers.length) continue;
    programs.push({ name, promoMonth: m[2] ? parseInt(m[2], 10) : null, newIssueOnly: !!m[2], tiers });
  }
  return programs;
}

// Parse the price-relevant facts of one product detail page.
export function parseDetailPage(html) {
  const text = htmlToText(html);
  const terms = [];
  const tre = /(\d+)년\((\d+)년의무\)\s*월\s*([\d,]+)원/g;
  let m;
  const seen = new Set();
  while ((m = tre.exec(text))) {
    const key = `${m[1]}|${m[2]}`;
    if (seen.has(key)) continue;
    seen.add(key);
    terms.push([parseInt(m[1], 10), parseInt(m[2], 10), strictInt(m[3])]);
  }
  const head = text.match(/렌탈\(소유권이전\)\s*(.*?)\s*브랜드\s/);
  const mgmtMatch = text.match(/관리주기\s*(자가관리|\d+\s*개월\s*방문관리|\d+\s*개월)/);
  const zeroPrice = /렌탈료\s*월\s*0\s*원/.test(text);
  const unavailable = terms.length === 0 && zeroPrice;
  const headline = head ? head[1].trim() : '';
  return {
    headline,
    model: extractModelToken(headline),
    mgmt: mgmtMatch ? normalizeMgmt(mgmtMatch[1]) : '',
    terms,
    cardPrograms: unavailable ? [] : parseCardPrograms(text),
    unavailable,
  };
}

export function kstNow(nowMs = Date.now()) {
  const d = new Date(nowMs + 9 * 60 * 60 * 1000);
  return { date: d.toISOString().slice(0, 10), month: d.getUTCMonth() + 1, year: d.getUTCFullYear() };
}

// Assemble the compact snapshot embedded in inject.js.
export function buildSnapshot({ byOffer, pidFacts, sheetMeta, nowMs = Date.now() }) {
  const { date, month, year } = kstNow(nowMs);
  const by_pid = {};
  for (const [pid, f] of Object.entries(pidFacts || {})) {
    if (f.error) {
      by_pid[pid] = { status: 'unverified' };
      continue;
    }
    if (f.unavailable) {
      by_pid[pid] = { status: 'unavailable', at: date };
      continue;
    }
    by_pid[pid] = {
      status: 'verified',
      at: date,
      model: f.model,
      mgmt: f.mgmt,
      terms: f.terms,
      cards: f.cardPrograms.map((p) => [p.name, p.promoMonth, p.tiers]),
    };
  }
  return {
    ok: true,
    v: SNAPSHOT_VERSION,
    generated_at: new Date(nowMs).toISOString(),
    kst_date: date,
    kst_month: `${year}-${String(month).padStart(2, '0')}`,
    sheet: sheetMeta || {},
    by_offer: byOffer,
    by_pid,
  };
}
