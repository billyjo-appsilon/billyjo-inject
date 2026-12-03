import assert from 'node:assert/strict';
import fs from 'node:fs';
import test from 'node:test';
import { fileURLToPath } from 'node:url';

const source = fs.readFileSync(fileURLToPath(new URL('../inject.js', import.meta.url)), 'utf8');

test('monthly promotion prefers Admin2 and keeps only the last verified projection during API failure', () => {
  assert.match(source, /var renderProducts = options\.products \|\| \[\];/);
  assert.match(source, /var products = adminPromotionProducts\(data\);/);
  assert.match(source, /var LAST_VERIFIED_PROMOTION_PRODUCTS = \[/);
  assert.match(source, /if \(!products\.length\) return renderLastVerified\('promotion-empty'\);/);
  assert.match(source, /renderProducts\(products, 'promotion-current-api'\)/);
  assert.match(source, /renderProducts\(LAST_VERIFIED_PROMOTION_PRODUCTS\.slice\(\), 'promotion-last-verified'\)/);
  assert.match(source, /\.catch\(function \(\) \{ renderLastVerified\('promotion-fetch-failed'\); \}\);/);
  assert.doesNotMatch(source, /tierCounts\[tier\]/);
  assert.doesNotMatch(source, /render\(month\);/);
  assert.match(source, /var qualifiedProducts = renderProducts\.filter\(function \(p\) \{ return actualDiscount\(p\) > 0; \}\);/);
  assert.match(source, /var items = qualifiedProducts\.filter\(function \(p\) \{ return p\.tier === tier; \}\)\.slice\(0, 4\);/);
});
