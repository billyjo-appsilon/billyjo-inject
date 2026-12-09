import assert from 'node:assert/strict';
import fs from 'node:fs';
import test from 'node:test';
import { fileURLToPath } from 'node:url';

const source = fs.readFileSync(fileURLToPath(new URL('../inject.js', import.meta.url)), 'utf8');

test('monthly promotion prefers Admin2 and keeps only the last verified projection during API failure', () => {
  assert.match(source, /var renderProducts = options\.products \|\| \[\];/);
  assert.match(source, /var products = adminPromotionProducts\(data\);/);
  assert.match(source, /var LAST_VERIFIED_PROMOTION_PRODUCTS = \[/);
  assert.match(source, /'28080': true, '32586': true, '35333': true/);
  assert.doesNotMatch(source, /'35334': true/);
  assert.match(source, /offerAction: item\.offer_action === 'consultation' \? 'consultation' : 'cart'/);
  assert.match(source, /data-bj-hgp-offer-action="consultation"/);
  assert.match(source, /if \(!VERIFIED_PROMOTION_EVIDENCE_TYPES\[evidenceType\]\) return null;/);
  assert.match(source, /if \(!products\.length\) return settleWithoutPromotion\('promotion-empty'\);/);
  assert.match(source, /data\.year_month !== month\) return settleWithoutPromotion\('promotion-invalid'\);/);
  assert.match(source, /renderProducts\(products, 'promotion-current-api'\)/);
  assert.match(source, /renderProducts\(LAST_VERIFIED_PROMOTION_PRODUCTS\.slice\(\), 'promotion-last-verified'\)/);
  assert.match(source, /\.catch\(function \(\) \{ renderLastVerified\('promotion-fetch-failed'\); \}\);/);
  assert.doesNotMatch(source, /tierCounts\[tier\]/);
  assert.doesNotMatch(source, /render\(month\);/);
  assert.match(source, /var qualifiedProducts = renderProducts\.filter\(isVerifiedOffer\);/);
  assert.match(source, /if \(!offerIsActive\(p\)\) return false;/);
  assert.match(source, /if \(!activeProducts\.length\) \{\s*settleWithoutPromotion\('promotion-no-active-offers'\);/);
  assert.match(source, /return Math\.floor\(\(regular - sale\) \/ regular \* 100\);/);
  assert.match(source, /var items = qualifiedProducts\.filter\(function \(p\) \{ return p\.tier === tier; \}\)\.slice\(0, 4\);/);
});
