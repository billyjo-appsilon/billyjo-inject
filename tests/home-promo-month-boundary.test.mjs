import assert from 'node:assert/strict';
import fs from 'node:fs';
import test from 'node:test';
import { fileURLToPath } from 'node:url';

const source = fs.readFileSync(fileURLToPath(new URL('../inject.js', import.meta.url)), 'utf8');

test('home promotion stays visible across month boundaries', () => {
  assert.doesNotMatch(source, /SNAPSHOT_MONTH|promotion-month-mismatch/);
  assert.match(source, /fetch\('https:\/\/admin2-api\.billyjo\.co\.kr\/v1\/promotions\/current\?month=' \+ encodeURIComponent\(month\)\)/);
  assert.match(source, /Number\(month\.split\('-'\)\[1\]\) \+ '월도<\/span> <em class="bj-hgp-half-line">반값습니다!<\/em>/);
  assert.match(source, /브랜드·제휴카드별 적용 조건은 상품에서 확인/);
  assert.match(source, /renderCardFallback\('promotion-data-mismatch-card-fallback'\)/);
  assert.match(source, /data-bj-hgp-band="' \+ \(isCardFallback \? '이번달 프로모션 상품'/);
});
