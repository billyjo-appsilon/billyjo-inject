import assert from 'node:assert/strict';
import fs from 'node:fs';
import test from 'node:test';
import { fileURLToPath } from 'node:url';

const source = fs.readFileSync(fileURLToPath(new URL('../inject.js', import.meta.url)), 'utf8');

test('featured benefits include qualified water purifiers without replacing the existing leaders', () => {
  assert.match(source, /var featured = ordered\.slice\(0, 2\);/);
  assert.match(source, /var VERIFIED_WATER_PURIFIER_IDS = \{/);
  assert.match(source, /VERIFIED_WATER_PURIFIER_IDS\[product\.productId\] \|\| searchable\.indexOf\('정수기'\) !== -1/);
  assert.match(source, /isWaterPurifier &&\s*\(actualDiscount\(product\) >= 50 \|\| Number\(product\.price\) <= 15000\)/);
  assert.match(source, /featured\.some\(function \(item\) \{ return item\.productId === product\.productId; \}\)/);
  assert.match(source, /slider\(featuredProducts, 'featured'\)/);
});

test('promotion page renders the same current-month featured benefit fleet', () => {
  assert.ok(source.includes("var isPromotionPage = /^\\/html\\/dh_board\\/lists\\/display\\/?$/.test(location.pathname);"));
  assert.match(source, /sectionId = isHomePage \? 'bj-home-gift-promos' : 'bj-promotion-best-benefits'/);
  assert.match(source, /document\.querySelector\('#container \.event-list'\)/);
  assert.match(source, /promotionList\.parentNode\.insertBefore\(section, promotionList\)/);
  assert.match(source, /정수기 할인율 50% 이상 또는 월 15,000원 이하 상품을 포함한 이번달 최고 혜택/);
});

test('price labels and units stay regular while only the amount is bold', () => {
  assert.match(source, /\.bj-hgp-price\{[^}]*font-weight:400/);
  assert.match(source, /\.bj-hgp-price-label\{[^}]*font-weight:400/);
  assert.match(source, /\.bj-hgp-price-value\{[^}]*font-weight:400/);
  assert.match(source, /\.bj-hgp-price b\{[^}]*font-weight:800/);
  assert.match(source, /\.bj-hgp-affiliate-label\{[^}]*font-weight:400/);
  assert.match(source, /\.bj-hgp-affiliate-value\{[^}]*font-weight:400/);
  assert.match(source, /\.bj-hgp-affiliate-value b\{[^}]*font-weight:800/);
});
