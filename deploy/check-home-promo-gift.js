const fs = require('fs');
const path = require('path');

const root = path.join(__dirname, '..');
const source = fs.readFileSync(path.join(root, 'inject.js'), 'utf8');
const block = source.match(/var LAST_VERIFIED_PROMOTION_PRODUCTS = \[([\s\S]*?)\n  \];/);
if (!block) throw new Error('verified promotion snapshot is missing');

const expectedIds = ['33907', '33908', '32098', '32096'];
const blockedIds = ['28080', '32586', '35333', '35334'];
const renderedIds = [...block[1].matchAll(/productId:\s*'(\d+)'/g)].map((match) => match[1]);
if (renderedIds.join(',') !== expectedIds.join(',')) {
  throw new Error(`unexpected verified promotion IDs: ${renderedIds.join(',')}`);
}
for (const id of blockedIds) {
  if (renderedIds.includes(id)) throw new Error(`blocked promotion ID leaked: ${id}`);
}

const assets = [...block[1].matchAll(/image:\s*'([^']+)'/g)].map((match) => match[1]);
if (assets.length !== expectedIds.length || new Set(assets).size !== expectedIds.length) {
  throw new Error(`expected ${expectedIds.length} unique promotion assets`);
}
for (const asset of assets) {
  const file = path.join(root, asset);
  if (!fs.existsSync(file) || fs.statSync(file).size === 0) {
    throw new Error(`missing promotion asset: ${asset}`);
  }
}

for (const required of [
  "if (!products.length) return settleWithoutPromotion('promotion-empty')",
  "data.year_month !== month) return settleWithoutPromotion('promotion-invalid')",
  ".catch(function () { renderLastVerified('promotion-fetch-failed'); })",
  "if (!VERIFIED_PROMOTION_EVIDENCE_TYPES[evidenceType]) return null",
  "var qualifiedProducts = renderProducts.filter(isVerifiedOffer)",
]) {
  if (!source.includes(required)) throw new Error(`missing promotion integrity contract: ${required}`);
}

console.log('home promotion integrity contract: ok');
