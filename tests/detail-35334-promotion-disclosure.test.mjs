import assert from 'node:assert/strict';
import fs from 'node:fs';
import test from 'node:test';
import { fileURLToPath } from 'node:url';

const source = fs.readFileSync(fileURLToPath(new URL('../inject.js', import.meta.url)), 'utf8');

test('35334 detail options explain that the manufacturer-direct offer is not a BillyJo option', () => {
  assert.match(source, /function inject35334PromotionDisclosure\(\)/);
  assert.match(source, /별도 판매 채널 조건/);
  assert.match(source, /위 빌리조 렌탈사 옵션에는 적용되지 않습니다/);
  assert.match(source, /위 약정 옵션에 표시된 금액을 기준/);
  assert.match(source, /inject35334PromotionDisclosure\(\);/);
});

test('verified manufacturer promotion rows are not hidden by the stale-claim guard', () => {
  assert.match(source, /6개월\\s\*무상\\s\*A\\\/S/);
  assert.match(source, /패키지\.\*월\\s\*2,000원\\s\*할인/);
  assert.doesNotMatch(source, /if \(row\) out\.push\(row\);/);
});
