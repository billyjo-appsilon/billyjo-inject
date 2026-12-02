import assert from 'node:assert/strict';
import fs from 'node:fs';
import test from 'node:test';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';

const source = fs.readFileSync(fileURLToPath(new URL('../inject.js', import.meta.url)), 'utf8');
const productBlock = source.match(/var PRODUCTS = (\[[\s\S]*?\n  \]);/);

test('monthly promotion renders only verified regular-price discounts', () => {
  assert.ok(productBlock, 'monthly promotion product snapshot exists');
  const products = vm.runInNewContext(productBlock[1]);
  const qualified = products.filter((product) => {
    const regular = Number(product.regularPrice);
    const sale = Number(product.price);
    return regular > 0 && sale > 0 && sale < regular;
  });

  assert.deepEqual(
    Array.from(qualified, (product) => String(product.productId)).sort(),
    ['32586', '32596', '34614'],
    'verified discount allowlist',
  );
  assert.equal(qualified.some((product) => product.productId === '32100'), false, 'non-discount Cuckoo 32100 excluded');
  assert.match(source, /var qualifiedProducts = renderProducts\.filter\(function \(p\) \{ return actualDiscount\(p\) > 0; \}\);/);
  assert.match(source, /var items = qualifiedProducts\.filter\(function \(p\) \{ return p\.tier === tier; \}\);/);
});
