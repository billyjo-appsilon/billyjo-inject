import assert from 'node:assert/strict';
import fs from 'node:fs';
import test from 'node:test';
import { fileURLToPath } from 'node:url';

const source = fs.readFileSync(fileURLToPath(new URL('../inject.js', import.meta.url)), 'utf8');

test('35334 detail options show the manufacturer offer BillyJo can apply', () => {
  const refs = source.match(/var BILLYJO_CARD_REFS = \{([\s\S]*?)\n  \};/);
  assert.ok(refs, 'verified card refs exist');
  assert.deepEqual(
    [...refs[1].matchAll(/'(\d+)':\s*'([0-9a-f]{40})'/g)].map((match) => [match[1], match[2]]),
    [['35334', '63d17664f5c51302a53acd6413b0bed9bf65fcdc']],
  );
  assert.match(source, /var cardRef = BILLYJO_CARD_REFS\[prodNo\] \|\| 'main';/);
  assert.match(source, /billyjo-cards@' \+\s*cardRef \+ '\/cards\/'/);
  assert.match(source, /function inject35334PromotionDisclosure\(\)/);
  assert.match(source, /data-bj-offer-contract', '35334-smartcara-zero-48'/);
  assert.match(source, /본사 제로렌탈 · 48개월 프로모션/);
  assert.match(source, /48개월 일반 렌탈료/);
  assert.match(source, /월 38,500원/);
  assert.match(source, /본사 프로모션가/);
  assert.match(source, /월 9,300원부터/);
  assert.match(source, /제휴카드 적용가/);
  assert.match(source, /월 1,400원부터/);
  assert.match(source, /2026\.11\.01 ~ 2026\.12\.31/);
  assert.match(source, /전월 실적 등 카드사 조건 충족 시 적용/);
  assert.match(source, /빌리조에서 동일 조건으로 상담·신청 가능/);
  assert.doesNotMatch(source, /위 빌리조 렌탈사 옵션에는 적용되지 않습니다/);
  assert.match(source, /inject35334PromotionDisclosure\(\);/);
});

test('verified manufacturer promotion rows are not hidden by the stale-claim guard', () => {
  assert.match(source, /6개월\\s\*무상\\s\*A\\\/S/);
  assert.match(source, /패키지\.\*월\\s\*2,000원\\s\*할인/);
  assert.doesNotMatch(source, /if \(row\) out\.push\(row\);/);
});
