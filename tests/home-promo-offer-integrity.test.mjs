import assert from 'node:assert/strict';
import fs from 'node:fs';
import test from 'node:test';
import { fileURLToPath } from 'node:url';

const source = fs.readFileSync(fileURLToPath(new URL('../inject.js', import.meta.url)), 'utf8');

test('monthly promotion renders only the Admin2 storefront product projection', () => {
  assert.match(source, /var renderProducts = options\.products \|\| \[\];/);
  assert.match(source, /var products = adminPromotionProducts\(data\);/);
  assert.match(source, /if \(!products\.length\) return settleWithoutPromotion\('promotion-empty'\);/);
  assert.match(source, /render\(month, \{ products: products \}\)/);
  assert.doesNotMatch(source, /tierCounts\[tier\]/);
  assert.doesNotMatch(source, /render\(month\);/);
  assert.match(source, /var qualifiedProducts = renderProducts\.filter\(function \(p\) \{ return actualDiscount\(p\) > 0; \}\);/);
  assert.match(source, /var items = qualifiedProducts\.filter\(function \(p\) \{ return p\.tier === tier; \}\)\.slice\(0, 4\);/);
});
