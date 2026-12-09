import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const source = fs.readFileSync(path.join(root, 'inject.js'), 'utf8');
const block = source.match(/var LAST_VERIFIED_PROMOTION_PRODUCTS = \[([\s\S]*?)\n  \];/);

test('all verified home promotion products use versioned PNG cutouts', () => {
  assert.ok(block, 'verified promotion block exists');
  const images = [...block[1].matchAll(/image:\s*'([^']+)'/g)].map((match) => match[1]);
  assert.equal(images.length, 5);
  assert.equal(new Set(images).size, 5);
  for (const image of images) {
    assert.match(image, /-cutout-v1\.png$/);
    assert.ok(fs.existsSync(path.join(root, image)), image);
  }
  assert.doesNotMatch(source, /var PRODUCTS = \[/, 'unused legacy product list must not return');
});

test('home cards expose model keys for live review hydration', () => {
  assert.match(source, /data-bj-review-model/);
  assert.match(source, /\/v1\/reviews\/counts/);
  assert.doesNotMatch(source, /:\s*'후기 보기'/);
});
