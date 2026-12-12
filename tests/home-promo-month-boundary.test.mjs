import assert from 'node:assert/strict';
import fs from 'node:fs';
import test from 'node:test';
import { fileURLToPath } from 'node:url';

const source = fs.readFileSync(fileURLToPath(new URL('../inject.js', import.meta.url)), 'utf8');
const promoModule = source.slice(source.indexOf('(function injectHomeFeaturedGiftPromos()'), source.indexOf('/* ===== 빌리조 모바일 카테고리 탭'));

test('home promotion follows the current month and uses fallback only on API failure', () => {
  assert.doesNotMatch(source, /SNAPSHOT_MONTH|promotion-month-mismatch/);
  assert.match(source, /fetch\('https:\/\/admin2-api\.billyjo\.co\.kr\/v1\/promotions\/current\?month=' \+ encodeURIComponent\(month\)\)/);
  assert.match(source, /Number\(month\.split\('-'\)\[1\]\) \+ '월도<\/span> <em class="bj-hgp-half-line">반값습니다!<\/em>/);
  assert.match(source, /data-bj-month-countdown aria-label="이번 달 특가 마감까지 남은 시간"/);
  assert.match(source, /Admin2 프로모션 메뉴의 현재 제품 집합을 정본으로 사용한다/);
  assert.match(source, /renderProducts\(products, 'promotion-current-api'\)/);
  assert.match(source, /settleWithoutPromotion\('promotion-empty'\)/);
  assert.match(source, /settleWithoutPromotion\('promotion-invalid'\)/);
  assert.match(source, /renderLastVerified\('promotion-fetch-failed'\)/);
  assert.doesNotMatch(promoModule, /renderCardFallback|mode: 'card-fallback'/);
  assert.doesNotMatch(promoModule, /: AFFILIATE_PRICES\[String\(p\.productId\)\]/, 'no hand-entered affiliate fallback');
});
