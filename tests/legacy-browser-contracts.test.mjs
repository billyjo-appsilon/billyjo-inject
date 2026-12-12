import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const require = createRequire(import.meta.url);
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const live = require(path.join(root, 'deploy/existing-chrome-ui-contracts.js'));

test('legacy headless UI contracts fail before launch and have an explicit existing-session successor', () => {
  const dir = path.join(root, 'tests/legacy-browser');
  const files = fs.readdirSync(dir).filter((name) => name.endsWith('.mjs'));
  assert.equal(files.length, 3);
  for (const file of files) {
    const source = fs.readFileSync(path.join(dir, file), 'utf8');
    assert.match(source, /forbidLegacyBrowserLaunch/);
    assert.ok(source.indexOf('forbidLegacyBrowserLaunch') < source.indexOf('chromium.launch'));
  }
  assert.match(live.PROBE, /bj-home-cat-links/);
  assert.match(live.PROBE, /bj-home-gift-promos/);
});

test('existing-session UI verdict distinguishes healthy empty promotion state', () => {
  const base = { width: 390, overflow: false, categories: ['정수기', '공기청정기', '세탁기·건조기', '비데', '인터넷+TV', '휴대폰'], legacyCountdownDigits: 0 };
  assert.equal(live.verdict({ ...base, promotionSettled: 'promotion-empty', cardCount: 0, conditionTriggers: 0 }).ok, true);
  assert.equal(live.verdict({ ...base, promotionSettled: 'promotion-empty', cardCount: 1, conditionTriggers: 1 }).ok, false);
  assert.equal(live.verdict({ ...base, promotionSettled: 'promotion-api', cardCount: 2, conditionTriggers: 2 }).ok, true);
});
