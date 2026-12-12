// Pure regression tests for list-card price integrity. No browser, no network.
// Run: node --test tests/list-price-integrity.test.mjs
import assert from 'node:assert/strict';
import fs from 'node:fs';
import test from 'node:test';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';
import {
  buildSnapshot,
  indexOffers,
  normalizeModel,
  parseCardPrograms,
  parseDetailPage,
  parseSheetOffers,
} from '../scripts/lib/price-offers.mjs';

const source = fs.readFileSync(fileURLToPath(new URL('../inject.js', import.meta.url)), 'utf8');

function block(start, end) {
  const a = source.indexOf(start);
  const b = source.indexOf(end);
  assert.ok(a !== -1 && b > a, `${start} block present`);
  return source.slice(a, b);
}

const ctx = vm.createContext({});
vm.runInContext(`${block('/* BJ_PRICE_RESOLVER_START */', '/* BJ_PRICE_RESOLVER_END */')}; this.R = bjPriceResolver;`, ctx);
const R = ctx.R;
vm.runInContext(`var bjPriceResolver = this.R; ${block('/* BJ_PRICE_MODAL_START */', '/* BJ_PRICE_MODAL_END */')}; this.M = bjPriceModalHtml;`, ctx);
const modalHtml = ctx.M;

// 2026-12-12 12:00 KST
const NOW = Date.parse('2026-12-12T03:00:00Z');

// Real detail-page text (prod_view/18056, 23849, 27062) and sheet rows (정규화_코웨이 gid 644793625,
// 정규화_LG gid 940661926), trimmed to the parts the parser reads.
const LG_CARDS_TEXT = 'LG구독 제휴카드안내 · 제휴카드 : 29,000원 ~ 40,000원 할인 ([우리] LG전자 우리카드 (Platinum)) · A/S 기간 : 렌탈기간내 6년(6년의무) 월 36,900원 5년(5년의무) 월 39,900원 4년(4년의무) 월 44,900원 옵션을 선택해주세요. 장바구니 렌탈신청하기 제휴카드안내 [우리] LG전자 우리카드 (Platinum) 전월실적 (프로모션 - 12월 신규발급 대상) ◈ 100만원 이상 35,000원 (기본 29,000원+6천원 추가 프로모션) ◈ 150만원 이상 39,000원 (기본 34,000원+5천원 추가 프로모션) ◈ 200만원 이상 42,000원 (기본 40,000원+2천원 추가 프로모션) ※ 실제 혜택 및 적용 기간은 카드사 정책에 따라 변경될 수 있습니다. 최종 혜택 확인 및 적용 여부는 고객님께서 카드 신청 전 해당 카드사를 통해 직접 확인하시기 바랍니다. 국내전용 / 해외겸용(VISA) 25,000원 전화신청 1800-0864 [우리] LG전자 우리카드 전월실적 (프로모션 - 12월 신규발급 대상) ◈ 30만원 이상 16,000원 (기본 10,000원+6천원 추가 프로모션) ◈ 70만원 이상 21,000원 ◈ 120만원 이상 22,000원 ※ 실제 혜택 [하나] LG전자 플러스 하나카드 전월실적 ◈ 30만원 이상 13,000원 ◈ 70만원 이상 17,000원 ◈ 100만원 이상 20,000원 ※ 실제 혜택';
const LG_DETAIL_HTML = `<div>렌탈(소유권이전) LG전자 정수기 듀얼 오브제 냉온정 WU923A(W/C/N/B)B, AS 브랜드 LG구독 관리주기 자가관리 색상 화이트 ${LG_CARDS_TEXT}</div><script>var x = "6년(6년의무) 월 1원";</script>`;
const BROKEN_DETAIL_HTML = '<div>최저 월 렌탈료 카드할인가 상품정보 렌탈료 월 0 원 () 장바구니 렌탈신청</div>';

const LG_SHEET = [
  ['제품군', '마케팅네임', '제품명', '약정기간', '프로모션', '리스구분', '점검주기', '정상가', '약정할인가', '타사보상렌탈료', ''],
  ['정수기', '듀얼', 'WU923A(C/W/N/B)B', 'AS', '6', '[기본] 6개월 반값할인', 'R', '자가관리', '36900', '36900', '0'],
  ['정수기', '듀얼', 'WU923A(C/W/N/B)B', 'AS', '6', '[결합] 6개월 반값할인', 'R', '자가관리', '32900', '32900', '0'],
  ['정수기', '빌트인', 'WU523A(C/W)B', '6', '[기본]', 'R', '자가관리', '33900', '33900', '0', ''],
];
const COWAY_SHEET = [
  ['제품군', '마케팅네임', '제품명', '약정기간', '4월 프로모션 약정기간별 반값할인', '리스구분', '점검주기', '정상가', '약정할인가 \n 렌탈료', '타사보상\n 렌탈료'],
  ['정수기', '아이콘 프로', 'CHP-7212N_BG', '6', '12개월 반값할인/타사보상시 1년간 렌탈료 1만원할인', 'L', '4M', '40900', '34900', '31410'],
  ['정수기', '아이콘 프로', 'CHP-7212N_BG', '6', '12개월 반값할인/타사보상시 1년간 렌탈료 1만원할인', 'L', '자가관리', '36900', '31900', '28710'],
  ['정수기', '아이콘 프로', 'CHP-7212N_BG', '7', '12개월 반값할인/타사보상시 1년간 렌탈료 1만원할인', 'L', '4M', '38900', '32900', '29610'],
  ['정수기', '아이콘 프로', 'CHP-7212N_BG', '7', '12개월 반값할인/타사보상시 1년간 렌탈료 1만원할인', 'L', '자가관리', '34900', '29900', '26910'],
];
const COWAY_CARDS = [
  ['코웨이 신한카드', 12, [[30, 22000], [70, 22000], [150, 30000]]],
  ['코웨이 NH올원카드', 12, [[30, 20000], [100, 25000], [200, 40000]]],
  ['코웨이 하나카드', null, [[30, 13000], [80, 18000], [150, 25000]]],
];
const LG_CARDS = [
  ['[우리] LG전자 우리카드 (Platinum)', 12, [[100, 35000], [150, 39000], [200, 42000]]],
  ['[하나] LG전자 플러스 하나카드', null, [[30, 13000], [70, 17000], [100, 20000]]],
];

// Same sheet with a current-month (12월) promotion header, for binding tests.
const COWAY_SHEET_DEC = [COWAY_SHEET[0].map((c) => c.replace('4월 프로모션', '12월 프로모션')), ...COWAY_SHEET.slice(1)];

function snapshot(overrides = {}, sheet = COWAY_SHEET_DEC) {
  const coway = parseSheetOffers(sheet, { gid: '644793625' });
  const { byOffer } = indexOffers(coway.offers);
  return {
    ok: true,
    v: 2,
    generated_at: '2026-12-12T00:10:00.000Z',
    kst_date: '2026-12-12',
    kst_month: '2026-12',
    by_offer: byOffer,
    by_pid: {
      18056: { status: 'verified', at: '2026-12-12', model: 'WU923A(B/C/N/W)B', mgmt: 'self', terms: [[6, 6, 36900], [5, 5, 39900], [4, 4, 44900]], cards: LG_CARDS },
      23849: { status: 'verified', at: '2026-12-12', model: 'WU523A(C/W)B', mgmt: 'self', terms: [[6, 6, 33900], [5, 5, 36900]], cards: LG_CARDS },
      23856: { status: 'verified', at: '2026-12-12', model: 'WU523AS', mgmt: 'self', terms: [[6, 6, 33900], [5, 5, 36900], [4, 4, 41900]], cards: LG_CARDS },
      27061: { status: 'verified', at: '2026-12-12', model: 'CHP-7212N', mgmt: 'visit-4', terms: [[7, 7, 32900], [6, 6, 34900]], cards: COWAY_CARDS },
      27062: { status: 'verified', at: '2026-12-12', model: 'CHP-7212N', mgmt: 'self', terms: [[7, 7, 29900], [6, 6, 31900]], cards: COWAY_CARDS },
      3061: { status: 'unavailable', at: '2026-12-12' },
      11111: { status: 'unverified' },
    },
    ...overrides,
  };
}

const card = (pid, brandText, reg, nativeCard = 0) => ({ pid, brandText, nameText: '', reg, nativeCard });

test('LG 18056/23849/23856: no generic minus-30,000 price; card price comes from a named card tier', () => {
  const snap = snapshot();
  const cases = [
    // [pid, list brand text, list fee (6yr self), expected tier spend (만원), tier discount]
    ['18056', 'WU923A(W/C/N/B)B 자가관리_LG케어', 36900, 150, 39000],
    ['23849', 'WU523A(C/W)B 자가관리_LG케어', 33900, 100, 35000],
    ['23856', 'WU523AS 자가관리_LG케어', 33900, 100, 35000],
  ];
  for (const [pid, brand, reg, spend, discount] of cases) {
    const r = R.resolve(card(pid, brand, reg, 0), snap, NOW);
    assert.equal(r.status, 'verified', pid);
    assert.notEqual(r.card.price, reg - 30000, `${pid} must not show the unqualified reg-30000 estimate`);
    assert.equal(r.card.cardName, '[우리] LG전자 우리카드 (Platinum)');
    // Lowest spend tier that reaches the minimum price (least restrictive qualifying condition).
    assert.equal(r.card.spend, spend, `${pid} spend tier`);
    assert.equal(r.card.discount, discount, `${pid} tier discount`);
    assert.equal(r.card.price, 0);
    assert.equal(r.card.promoMonth, 12);
    assert.equal(JSON.stringify(r.card.terms.map((t) => t[1])), '[6]', `${pid} term binding`); // vm realm: compare by value
    assert.equal(r.reward, null, `${pid}: LG sheet has no trade-in price`);
  }
});

test('Icon Pro 27062 (CHP-7212N 셀프, 7yr 29,900): card 0 is a named-tier price and trade-in is bound to that exact tuple', () => {
  const r = R.resolve(card('27062', 'CHP-7212N_셀프', 29900, 0), snapshot(), NOW);
  assert.equal(r.card.price, 0);
  assert.equal(r.card.cardName, '코웨이 신한카드');
  assert.equal(r.card.spend, 150);
  assert.equal(r.card.discount, 30000);
  assert.equal(r.reward.price, 26910, 'base 7yr self trade-in fee, not the 12-month promo amount');
  assert.equal(r.reward.obligation, 7);
  assert.equal(r.reward.mgmt, 'self');
  assert.equal(r.reward.firstYearPrice, 16910, 'current-month sheet promo: separate 12-month amount');
  assert.notEqual(r.reward.price, 16910, 'the 12-month promo amount is never the displayed monthly fee');
  // Sheet tab labelled with another month (live Coway tab still reads 4월 프로모션): no trade-in line at all.
  const april = R.resolve(card('27062', 'CHP-7212N_셀프', 29900, 0), snapshot({}, COWAY_SHEET), NOW);
  assert.equal(april.reward, null);
  assert.equal(april.card.price, 0, 'card line from the detail page is unaffected');
});

test('variant bleed: 4-month visit Icon Pro never receives the self-management trade-in price', () => {
  const snap = snapshot();
  const visit = R.resolve(card('27061', 'CHP-7212N_4개월', 32900, 0), snap, NOW);
  assert.equal(visit.reward.price, 29610);
  assert.equal(visit.reward.mgmt, 'visit-4');
  // Unregistered card with only a model name and no management token: no trade-in at all.
  const bare = R.resolve(card('99999', 'CHP-7212N', 29900, 0), snap, NOW);
  assert.equal(bare.reward, null);
  // Same model + management but a fee that matches no term row: no binding.
  const otherFee = R.resolve(card('99998', 'CHP-7212N_셀프', 30900, 0), snap, NOW);
  assert.equal(otherFee.reward, null);
  // Ambiguous colour variants that disagree are rejected.
  const byOffer = { 'X-100(A)|self': [[7, 20000, 15000, 0, null, 'g']], 'X-100(B)|self': [[7, 20000, 14000, 0, null, 'g']] };
  assert.equal(R.bindReward(byOffer, 'X-100', 'self', 20000, 0), null);
  const agree = { 'X-100(A)|self': [[7, 20000, 15000, 0, null, 'g']], 'X-100(B)|self': [[7, 20000, 15000, 0, null, 'g']] };
  assert.equal(R.bindReward(agree, 'X-100', 'self', 20000, 0)[2], 15000);
});

test('no generic floor and no site fee2 for unregistered cards: card line fails closed', () => {
  const snap = snapshot();
  const zero = R.resolve(card('55555', 'ABC-1234 자가관리', 36900, 0), snap, NOW);
  assert.equal(zero.card, null);
  assert.equal(zero.disc, 0);
  assert.equal(zero.status, 'unregistered');
  // A newly listed product ID with a positive site fee2 still gets no card line: fee2 carries no
  // card programme or spend condition, so it cannot be shown with an honest condition.
  const native = R.resolve(card('55556', 'ABC-1234', 45400, 15400), snap, NOW);
  assert.equal(native.card, null);
  assert.equal(native.disc, 0);
  assert.equal(native.status, 'unregistered');
  assert.equal(R.floorPct(45400, 15400), 66, 'discount rate is floored, never rounded up');
});

test('source freshness: stale or future snapshots and off-month card promotions fail closed', () => {
  const staleNow = NOW + R.MAX_AGE_MS + 1;
  const stale = R.resolve(card('27062', 'CHP-7212N_셀프', 29900, 0), snapshot(), staleNow);
  assert.equal(stale.status, 'stale-source');
  assert.equal(stale.card, null);
  assert.equal(stale.reward, null);
  const unknownVersion = R.resolve(card('27062', 'CHP-7212N_셀프', 29900, 0), snapshot({ v: 1 }), NOW);
  assert.equal(unknownVersion.card, null);
  // January: December new-issue promotions no longer apply; only standing programmes remain.
  const jan = Date.parse('2027-01-02T03:00:00Z');
  const janSnap = snapshot({ generated_at: '2027-01-02T00:10:00.000Z' });
  const r = R.resolve(card('27062', 'CHP-7212N_셀프', 29900, 0), janSnap, jan);
  assert.equal(r.card.cardName, '코웨이 하나카드');
  assert.equal(r.card.price, 4900);
  // Detail price changed since verification: no derived prices.
  const moved = R.resolve(card('27062', 'CHP-7212N_셀프', 30900, 0), snapshot(), NOW);
  assert.equal(moved.status, 'price-mismatch');
  assert.equal(moved.card, null);
  assert.equal(moved.reward, null);
  // Registered pid whose detail fetch failed: native card is not trusted either.
  const unver = R.resolve(card('11111', 'ZZZ-1000', 30000, 9000), snapshot(), NOW);
  assert.equal(unver.card, null);
});

test('unavailable product (3061) is not promoted: no price lines and zero sort weight', () => {
  const r = R.resolve(card('3061', 'WPU-B610F', 34900, 9900), snapshot(), NOW);
  assert.equal(r.unavailable, true);
  assert.equal(r.card, null);
  assert.equal(r.disc, 0);
  // Even with a stale snapshot, a verified-unavailable product stays excluded.
  const stale = R.resolve(card('3061', 'WPU-B610F', 34900, 9900), snapshot(), NOW + R.MAX_AGE_MS * 3);
  assert.equal(stale.unavailable, true);
});

test('zero-price eligibility is presented with its conditions in the info modal', () => {
  const r = R.resolve(card('18056', 'WU923A(W/C/N/B)B 자가관리_LG케어', 36900, 0), snapshot(), NOW);
  const html = modalHtml(r, 'card');
  assert.match(html, /\[우리\] LG전자 우리카드 \(Platinum\)/);
  assert.match(html, /6년\(6년의무\)/);
  assert.match(html, /자가관리/);
  assert.match(html, /전월 실적 150만원 이상/);
  assert.match(html, /12월 신규 발급 프로모션/);
  assert.match(html, /렌탈료를 넘는 금액은 할인되지 않음/);
  assert.match(html, /전월 100만원 이상: 월 35,000원 할인 → 월 1,900원/);
  assert.match(html, /aria|id="bj-cfm-title"/);
  const reward = modalHtml(R.resolve(card('27062', 'CHP-7212N_셀프', 29900, 0), snapshot(), NOW), 'reward');
  assert.match(reward, /월 26,910원/);
  assert.match(reward, /7년 의무약정 · 자가관리/);
  assert.match(reward, /가입 후 12개월 월 16,910원, 이후 월 26,910원/);
  assert.match(reward, /<dt>표시 금액<\/dt><dd>월 26,910원<\/dd>/, 'displayed fee is the full-term trade-in fee, 12-month amount only in its own row');
});

test('list renderer wiring: no hand-entered overrides, generic floor, or model-only lookup remain', () => {
  assert.doesNotMatch(source, /BJ_LIST_PRICE_OVERRIDES/);
  assert.doesNotMatch(source, /bjpModelOverride/);
  assert.doesNotMatch(source, /reg - 30000/);
  assert.match(source, /item\.setAttribute\('data-bj-disc', String\(offer\.disc\)\)/);
  assert.match(source, /aria-haspopup="dialog"/);
  assert.match(source, /role="dialog" aria-modal="true" aria-labelledby="bj-cfm-title"/);
  assert.match(source, /if \(r\.unavailable \|\| r\.status === 'price-mismatch'\) return null;/);
  assert.match(source, /'\.prod_list \.item \.fee2\{display:none!important\}'/);
  assert.match(source, /document\.addEventListener\('bj:native-cards-inserted', bjpRun\);/);
  assert.match(source, /item\.getAttribute\('data-bj-synthetic'\) === '1' && offer\.status !== 'verified'/);
});

test('review badges: no fixed or padded counts', () => {
  assert.doesNotMatch(source, /targetN/);
  assert.doesNotMatch(source, /BJCT_FALLBACK_REVIEW/);
  assert.doesNotMatch(source, /'24578': \{ n: 429/);
  assert.match(source, /return modelCount && modelCount\.n > 0 \? modelCount : null;/);
});

test('sheet parser: shifted LG columns are rejected instead of read as a 22,900 trade-in price', () => {
  const lg = parseSheetOffers(LG_SHEET, { gid: '940661926' });
  assert.equal(lg.offers.length, 0);
  assert.equal(lg.malformed, 2, 'the two rows with an extra AS column');
  const coway = parseSheetOffers(COWAY_SHEET, { gid: '644793625' });
  assert.equal(coway.header.promoMonth, 4);
  const self7 = coway.offers.find((o) => o.mgmt === 'self' && o.term === 7);
  assert.deepEqual([self7.model, self7.contract, self7.reward, self7.firstYearDiscount], ['CHP-7212N', 29900, 26910, 10000]);
  assert.equal(normalizeModel('WU923A(W/C/N/B)B'), normalizeModel('WU923A(C/W/N/B)B'));
  const conflicting = indexOffers([
    { model: 'A-1', mgmt: 'self', term: 7, contract: 100, reward: 90, firstYearDiscount: 0, promoMonth: null, gid: '1' },
    { model: 'A-1', mgmt: 'self', term: 7, contract: 100, reward: 80, firstYearDiscount: 0, promoMonth: null, gid: '2' },
  ]);
  assert.deepEqual(conflicting.byOffer, {});
  assert.equal(conflicting.conflicts.length, 1);
});

test('separate-row trade-in layout (청호나이스): paired with its single base row, never minus 10,000', () => {
  const rows = [
    ['제품군', '마케팅네임', '제품명', '약정기간', '프로모션', '리스구분', '점검주기', '정상가', '약정할인가', '타사보상렌탈료'],
    ['정수기', '', 'WI-55S90510M', '5', '[신규] 3000원 할인 프로모션', 'R', '2개월', '44900', '44900', '0'],
    ['정수기', '', 'WI-55S90510M', '5', '[타사보상] 3000원 할인 프로모션', 'R', '2개월', '41900', '41900', '41900'],
    ['정수기', '', 'WI-55S90510M', '5', '[결합] 3000원 할인 프로모션', 'R', '2개월', '43900', '43900', '0'],
    ['정수기', '직수- 데스크형', 'CP-ABS100', '7', '[타사보상] 타사보상3', 'R', '4개월', '26010', '26010', '26010'],
    ['정수기', '직수- 데스크형', 'CP-ABS100', '7', '[타사보상 패키지] 타사보상3', 'R', '4개월', '24210', '24210', '24210'],
  ];
  const parsed = parseSheetOffers(rows, { gid: '872567753' });
  assert.equal(parsed.offers.length, 1);
  assert.deepEqual([parsed.offers[0].model, parsed.offers[0].mgmt, parsed.offers[0].term, parsed.offers[0].contract, parsed.offers[0].reward, parsed.offers[0].firstYearDiscount], ['WI-55S90510M', 'visit-2', 5, 44900, 41900, 0]);
  assert.equal(parsed.unpaired, 1, 'trade-in row with no base row of the same marketing name is dropped');
  const { byOffer } = indexOffers(parsed.offers);
  const snap = snapshot({ by_offer: byOffer });
  const r = R.resolve(card('22730', 'WI-55S90510M 2개월', 44900, 14900), snap, NOW);
  assert.equal(r.reward.price, 41900);
  assert.equal(r.reward.firstYearPrice, null);
  assert.equal(r.reward.firstYearUnverified, false);
});

test('detail parser: terms, management, card programmes and unavailable pages', () => {
  const d = parseDetailPage(LG_DETAIL_HTML);
  assert.equal(d.model, 'WU923A(B/C/N/W)B');
  assert.equal(d.mgmt, 'self');
  assert.deepEqual(d.terms, [[6, 6, 36900], [5, 5, 39900], [4, 4, 44900]]);
  assert.equal(d.unavailable, false);
  assert.deepEqual(d.cardPrograms.map((p) => [p.name, p.promoMonth]), [
    ['[우리] LG전자 우리카드 (Platinum)', 12],
    ['[우리] LG전자 우리카드', 12],
    ['[하나] LG전자 플러스 하나카드', null],
  ]);
  assert.deepEqual(parseCardPrograms(LG_CARDS_TEXT)[0].tiers, [[100, 35000], [150, 39000], [200, 42000]]);
  const broken = parseDetailPage(BROKEN_DETAIL_HTML);
  assert.equal(broken.unavailable, true);
  const snap = buildSnapshot({ byOffer: {}, pidFacts: { 3061: broken, 18056: d, 1: { error: 'HTTP 500' } }, sheetMeta: {}, nowMs: NOW });
  assert.equal(snap.v, 2);
  assert.equal(snap.by_pid['3061'].status, 'unavailable');
  assert.equal(snap.by_pid['1'].status, 'unverified');
  assert.equal(snap.by_pid['18056'].cards[0][0], '[우리] LG전자 우리카드 (Platinum)');
  assert.equal(R.snapshotFresh(snap, NOW), true);
});

test('embedded snapshot is v2 and parseable', () => {
  const m = source.match(/var PRELOADED_PRICE_SNAPSHOT = (\{.*?\}); \/\/ scripts\/update-price-snapshot\.mjs/);
  assert.ok(m, 'snapshot marker');
  const snap = JSON.parse(m[1]);
  assert.equal(snap.v, 2);
  assert.ok(snap.by_offer && snap.by_pid);
  assert.ok(!('by_model' in snap), 'model-only reward map removed');
});

test('mobile grid and home benefit list: unregistered RAW prices fail closed; verified card has an accessible condition button', () => {
  const grid = block('function bjctVerifiedItem(item)', '(function exposeCurrentCardDiscountProducts()');
  const g = vm.createContext({ window: {}, Date, Number, String, Object });
  vm.runInContext(`var bjPriceResolver = this.R0; var PRELOADED_PRICE_SNAPSHOT = this.S0; var RAW = this.RAW0; ${grid}; this.out = RAW;`,
    Object.assign(g, {
      R0: R,
      S0: snapshot({ generated_at: new Date(NOW).toISOString() }),
      RAW0: { water: { items: [
        { pid: '27062', name: '코웨이 아이콘 프로', brand: 'CHP-7212N_셀프', orig: 29900, final: 0, disc: 100, hasCard: true },
        { pid: '77777', name: '임의 정수기', brand: 'ZZ-100', orig: 30000, final: 4900, disc: 83, hasCard: true },
        { pid: '3061', name: '판매불가', brand: 'WPU-B610F', orig: 34900, final: 9900, disc: 71, hasCard: true },
      ] } },
    }));
  // Date.now() inside the block is real time; pin freshness by checking statuses that do not depend on it.
  const items = g.out.water.items;
  const unreg = items.find((x) => x.pid === '77777');
  assert.equal(unreg.final, 30000, 'hand-entered RAW final is never shown for an unregistered pid');
  assert.equal(unreg.disc, 0);
  assert.equal(unreg.hasCard, false);
  assert.equal(items.some((x) => x.pid === '3061'), false, 'verified-unavailable product removed');
  assert.match(source, /data-bj-cf-info="card" data-bj-price-pid="/);
  assert.match(source, /class="bjct-info" role="button" tabindex="0" aria-haspopup="dialog"/);
  assert.match(source, /offer = gp && window\.__bjPriceOffers \? window\.__bjPriceOffers\[gp\] : null;/);
  assert.doesNotMatch(source, /nativeCard/);
});

test('snapshot updater: sheet errors drop all trade-in prices instead of carrying stale ones', () => {
  const updater = fs.readFileSync(fileURLToPath(new URL('../scripts/update-price-snapshot.mjs', import.meta.url)), 'utf8');
  assert.match(updater, /sheetMeta\.error = /);
  assert.match(updater, /allOffers = \[\];/);
  const snap = buildSnapshot({ byOffer: {}, pidFacts: { 1: { error: 'HTTP 500' } }, sheetMeta: { error: 'HTTP 500' }, nowMs: NOW });
  assert.deepEqual(snap.by_offer, {});
  assert.equal(snap.by_pid[1].status, 'unverified');
  assert.equal(R.MAX_AGE_MS, 2 * 24 * 60 * 60 * 1000, 'one missed daily run tolerated, two hide the discount lines');
  const registry = JSON.parse(fs.readFileSync(fileURLToPath(new URL('../data/price-offer-registry.json', import.meta.url)), 'utf8'));
  for (const pid of ['32098', '18931', '15644', '33070', '10914', '27062', '3061', '20276', '24578']) {
    assert.ok(registry.pids.includes(pid), `curated mobile water grid pid ${pid} is registered`);
  }
});

test('list fee must be the lowest detail term to be labelled 최저; otherwise no discount lines', () => {
  const r = R.resolve(card('27062', 'CHP-7212N_셀프', 31900, 0), snapshot(), NOW);
  assert.equal(r.status, 'price-mismatch', '6-year fee is a real term but not the lowest');
  assert.equal(r.card, null);
  assert.equal(r.reward, null);
});

test('inject-built cards are verified before insertion so a sort loop cannot re-add a stale hand price', () => {
  assert.match(source, /if \(!bjWaterHasProd\(list, \['32099','32098','32097','32096'\]\) && bjSyntheticVerified\(bjWaterPriority\)\)/);
  const icon3 = source.slice(source.indexOf('var bjIcon3SearchFix = function()'), source.indexOf('bjIcon3SearchFix();'));
  assert.ok(icon3.indexOf("status !== 'verified') continue;") < icon3.indexOf('list.insertBefore(bjIcon3Card(d)'));
});

test('narrow phones keep the full price amount visible next to the condition trigger', () => {
  assert.match(source, /'@media all and \(max-width:400px\)\{' \+\s*'\.bj-pz \.bj-cf-chip\{padding:3px 4px\}'/);
  assert.match(source, /'\.bj-pz \.bj-cf-disc\{display:none\}\}';/);
});
