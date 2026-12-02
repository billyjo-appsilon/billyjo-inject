import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const source = fs.readFileSync(path.join(root, 'inject.js'), 'utf8');

test('every Admin2 promotion binding resolves to a transparent normalized product cutout', () => {
  const block = source.match(/var PROMOTION_CUTOUTS = \{([\s\S]*?)\n  \};/);
  assert.ok(block, 'promotion cutout map is missing');
  const entries = [...block[1].matchAll(/'([^']+)'\s*:\s*'([^']+)'/g)];
  const cutouts = Object.fromEntries(entries.map((entry) => [entry[1], entry[2]]));
  const expectedIds = ['28080', '32096', '32098', '32586', '33907', '33908', '34614', '35333', '35334'];
  assert.deepEqual(Object.keys(cutouts).sort(), expectedIds);
  assert.match(source, /image: PROMOTION_CUTOUTS\[productId\] \|\| image/);

  for (const [productId, relative] of Object.entries(cutouts)) {
    const asset = path.join(root, relative);
    assert.ok(fs.existsSync(asset), `${productId} cutout is missing: ${relative}`);
    const png = fs.readFileSync(asset);
    assert.equal(png.readUInt32BE(16), 570, `${productId} canvas width`);
    assert.equal(png.readUInt32BE(20), 570, `${productId} canvas height`);
    assert.equal(png[25], 6, `${productId} must be an RGBA PNG`);
  }
});
