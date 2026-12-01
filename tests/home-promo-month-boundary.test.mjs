import assert from 'node:assert/strict';
import fs from 'node:fs';
import test from 'node:test';
import { fileURLToPath } from 'node:url';

const source = fs.readFileSync(fileURLToPath(new URL('../inject.js', import.meta.url)), 'utf8');
const promoModule = source.slice(source.indexOf('(function injectHomeFeaturedGiftPromos()'), source.indexOf('/* ===== 빌리조 모바일 카테고리 탭'));

test('home promotion stays visible across month boundaries', () => {
  assert.doesNotMatch(source, /SNAPSHOT_MONTH|promotion-month-mismatch/);
  assert.match(source, /fetch\('https:\/\/admin2-api\.billyjo\.co\.kr\/v1\/promotions\/current\?month=' \+ encodeURIComponent\(month\)\)/);
  assert.match(source, /Number\(month\.split\('-'\)\[1\]\) \+ '월도<\/span> <em class="bj-hgp-half-line">반값습니다!<\/em>/);
  assert.match(source, /data-bj-month-countdown aria-label="이번 달 특가 마감까지 남은 시간"/);
  assert.match(source, /마지막으로 검증된 월 프로모션 스냅샷을 이어서 노출/);
  assert.match(source, /if \(render\(month\) \|\| \+\+tries >= 40\) clearInterval\(renderTimer\)/);
  assert.doesNotMatch(promoModule, /renderCardFallback|mode: 'card-fallback'/);
  assert.match(promoModule, /AFFILIATE_PRICES\[String\(p\.productId\)\]/);
});
