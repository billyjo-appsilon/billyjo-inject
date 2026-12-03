import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const require = createRequire(import.meta.url);
const { chromium } = require('/Users/appsilon/repos/jaden/billyjo-inject/deploy/node_modules/playwright');
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const adminProducts = [
  ['34614', '청호나이스', '뉴 러블리트리 정수기', 'WP-50C90621N 12개월', 26900, 13450, '1만원대'],
  ['32586', '청호나이스', 'The M 얼음정수기', 'WI-37C90720N 4개월', 39900, 20950, '2만원대'],
  ['35334', '스마트카라', '스마트카라 음식물처리기 그라나이트 타워', 'SC-D0404-A(타워)', 38500, 9300, '1만원 언더'],
  ['35333', '스마트카라', '스마트카라 음식물처리기 그라나이트', 'SC-D0404-A', 29200, 6200, '1만원 언더'],
  ['28080', '휴렉', '휴렉 음식물처리기 히트', 'HD-9100HTC', 23300, 16000, '1만원대'],
  ['33907', '코웨이', '코웨이 아이콘2 냉온정 자가관리', 'CHP-7211N V2 셀프 반값할인', 27900, 10000, '1만원대'],
  ['33908', '코웨이', '코웨이 아이콘2 냉정 자가관리', 'CP-7211N V2 셀프 반값할인', 25900, 10000, '1만원대'],
  ['32098', '코웨이', '코웨이 아이콘3 냉온정 자가관리', 'CHP-7220N 셀프 반값할인', 28900, 10000, '1만원대'],
  ['32096', '코웨이', '코웨이 아이콘3 냉정 자가관리', 'CP-7220N 셀프 반값할인', 26900, 10000, '1만원대'],
].map(([product_id, company, name, model, regular_price, promotion_price, price_tier]) => ({
  product_id, company, name, model, regular_price, promotion_price, price_tier,
  image_url: `https://media.billyjo.co.kr/test/${product_id}.png`,
}));

test('home promotion cards render current qualified offers and truthful review states', async () => {
  const browser = await chromium.launch({ headless: true });
  try {
    for (const width of [320, 390, 430, 1280]) {
      const page = await browser.newPage({ viewport: { width, height: 1200 } });
      const errors = [];
      page.on('pageerror', (error) => errors.push(error.message));
      await page.route(/billyjo-inject@[^/]+\/inject(?:\.min)?\.js/, async (route) => {
        await route.fulfill({ status: 200, contentType: 'application/javascript; charset=utf-8', body: fs.readFileSync(path.join(root, 'inject.js')) });
      });
      await page.route(/billyjo-inject@[^/]+\/images\//, async (route) => {
        const decoded = decodeURIComponent(new URL(route.request().url()).pathname);
        const relative = decoded.slice(decoded.indexOf('/images/') + 1);
        const local = path.join(root, relative);
        if (!fs.existsSync(local)) return route.continue();
        await route.fulfill({ status: 200, contentType: local.endsWith('.webp') ? 'image/webp' : 'image/png', body: fs.readFileSync(local) });
      });
      await page.route('https://admin2-api.billyjo.co.kr/v1/promotions/current**', async (route) => {
        await route.fulfill({
          status: 200,
          contentType: 'application/json',
          body: JSON.stringify({ success: true, data: { year_month: '2026-12', products: adminProducts, product_count: adminProducts.length } }),
        });
      });
      await page.route('https://admin2-api.billyjo.co.kr/v1/reviews/counts', async (route) => {
        await route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ by_model: {} }) });
      });
      await page.route('https://media.billyjo.co.kr/test/**', async (route) => {
        await route.fulfill({ status: 200, contentType: 'image/png', body: fs.readFileSync(path.join(root, 'images/products/cutout-20261121/WP50C90621N12-normalized-v2.png')) });
      });
      await page.goto('https://billyjo.co.kr/', { waitUntil: 'domcontentloaded', timeout: 60000 });
      await page.waitForSelector('#bj-home-gift-promos .bj-hgp-card', { timeout: 60000 });
      await page.waitForFunction(() => !Array.from(document.querySelectorAll('#bj-home-gift-promos [data-bj-review-model]')).some((node) => /확인중/.test(node.textContent || '')), null, { timeout: 20000 });
      const result = await page.evaluate(() => {
        const section = document.querySelector('#bj-home-gift-promos');
        const cards = Array.from(section.querySelectorAll('.bj-hgp-card'));
        const images = cards.map((card) => card.querySelector('.bj-hgp-image img'));
        const reviews = Array.from(section.querySelectorAll('[data-bj-review-model]'));
        const byModel = Object.fromEntries(reviews.map((node) => [node.dataset.bjReviewModel, node.textContent.trim()]));
        const imageRects = Object.fromEntries(cards.map((card) => {
          const model = card.querySelector('[data-bj-review-model]')?.dataset.bjReviewModel;
          const rect = card.querySelector('.bj-hgp-image img')?.getBoundingClientRect();
          return [model, rect && { left: rect.left, top: rect.top, width: rect.width, height: rect.height }];
        }));
        const promoStyles = Array.from(section.querySelectorAll('.bj-hgp-promo')).map((promo) => {
          const style = getComputedStyle(promo);
          return {
            borderWidths: [style.borderTopWidth, style.borderRightWidth, style.borderBottomWidth, style.borderLeftWidth],
          };
        });
        const promoTextStyles = Array.from(section.querySelectorAll('.bj-hgp-promo-discount,.bj-hgp-promo-gift')).map((node) => ({
          className: node.className,
          fontWeight: getComputedStyle(node).fontWeight,
        }));
        const bannerCopy = section.querySelector('.bj-hgp-half-copy');
        const bannerTitle = bannerCopy.querySelector('h2');
        const bannerTimer = section.querySelector('.bj-hgp-month-timer');
        const bannerVisual = section.querySelector('.bj-hgp-half-visual img');
        const firstRegular = section.querySelector('.bj-hgp-regular');
        const affiliates = Array.from(section.querySelectorAll('.bj-hgp-affiliate'));
        return {
          count: cards.length,
          uniqueModels: new Set(reviews.map((node) => node.dataset.bjReviewModel)).size,
          broken: images.filter((image) => !image || (image.complete && !image.naturalWidth)).length,
          nonCatalogImages: images.filter((image) => !/(?:billyjo-inject@[^/]+\/images\/|rentalshop\.site\/_data\/file\/goodsImages\/|media\.billyjo\.co\.kr\/)/.test(image.currentSrc || image.src)).map((image) => image.currentSrc || image.src),
          badReviewText: reviews.filter((node) => /후기 보기|확인중/.test(node.textContent || '')).map((node) => node.textContent),
          offCenterImages: images.filter((image) => getComputedStyle(image).objectPosition !== '50% 50%').map((image) => getComputedStyle(image).objectPosition),
          overflow: document.documentElement.scrollWidth > document.documentElement.clientWidth + 1,
          byModel,
          imageRects,
          promoStyles,
          promoTextStyles,
          productIds: Array.from(new Set(cards.map((card) => card.dataset.bjHgpProduct))),
          nonDiscountCardIds: cards.filter((card) => !card.querySelector('.bj-hgp-regular')).map((card) => card.dataset.bjHgpProduct),
          text: section.innerText.replace(/\s+/g, ' '),
          countdownUnits: section.querySelectorAll('[data-bj-month-countdown-unit]').length,
          countdownLayers: section.querySelectorAll('[data-bj-month-countdown-unit] [data-flip-layer]').length,
          legacyCountdownDigits: section.querySelectorAll('.bj-hgp-flip-digit').length,
          bannerCopyAlign: getComputedStyle(bannerCopy).alignItems,
          bannerCopyTextAlign: getComputedStyle(bannerCopy).textAlign,
          bannerTitleSize: parseFloat(getComputedStyle(bannerTitle).fontSize),
          timerLeftOffset: Math.abs(bannerTimer.getBoundingClientRect().left - bannerTitle.getBoundingClientRect().left),
          bannerVisualSrc: bannerVisual.currentSrc || bannerVisual.src,
          bannerVisualBroken: !bannerVisual.complete || !bannerVisual.naturalWidth,
          regularSize: firstRegular ? parseFloat(getComputedStyle(firstRegular).fontSize) : null,
          affiliateCount: affiliates.length,
          visibleAffiliateCount: affiliates.filter((node) => getComputedStyle(node).display !== 'none').length,
          affiliateIds: Array.from(new Set(affiliates.map((node) => node.closest('.bj-hgp-card')?.dataset.bjHgpProduct))),
          affiliateLabels: affiliates.map((node) => node.querySelector('.bj-hgp-affiliate-label')?.textContent.trim()),
          affiliateValues: affiliates.map((node) => node.querySelector('.bj-hgp-affiliate-value')?.textContent.replace(/\s+/g, ' ').trim()),
          affiliateNotes: affiliates.map((node) => node.parentElement.querySelector('.bj-hgp-affiliate-note')?.textContent.trim()),
        };
      });
      assert.equal(result.count, 14, `${width}px seven tier cards plus seven featured benefit cards`);
      assert.equal(result.count, result.uniqueModels + 5, `${width}px featured cards reuse five products already shown in price tiers`);
      assert.equal(result.uniqueModels, result.productIds.length, `${width}px unique product/model mapping`);
      assert.deepEqual(result.productIds.slice().sort(), ['28080', '32096', '32098', '32586', '33907', '33908', '34614', '35333', '35334'], `${width}px Admin2 tier products plus every qualifying water purifier`);
      assert.equal(result.productIds.includes('32596'), false, `${width}px B700 is not in current Admin2 promotion set`);
      assert.deepEqual(result.nonDiscountCardIds, [], `${width}px non-discount product leaked into monthly promotion`);
      assert.equal(result.broken, 0, `${width}px broken images`);
      assert.deepEqual(result.nonCatalogImages, [], `${width}px unexpected image source`);
      assert.deepEqual(result.badReviewText, [], `${width}px stale review state`);
      assert.deepEqual(result.offCenterImages, [], `${width}px off-center image`);
      assert.equal(result.overflow, false, `${width}px horizontal overflow`);
      assert.ok(result.promoStyles.length > 0, `${width}px promotion strip exists`);
      assert.ok(result.promoStyles.every((style) => style.borderWidths.every((value) => value === '0px')), `${width}px promotion strip border remains ${JSON.stringify(result.promoStyles)}`);
      assert.ok(result.promoTextStyles.length > 0, `${width}px promotion discount/gift text exists`);
      assert.ok(result.promoTextStyles.every((style) => style.fontWeight === '400'), `${width}px promotion discount/gift text is bold ${JSON.stringify(result.promoTextStyles)}`);
      assert.match(result.text, /12월도 반값습니다!/);
      assert.match(result.text, /이번달 특가 한정물량, 추가사은품 확인하세요/);
      assert.match(result.bannerVisualSrc, /images\/billyjo-half-banner-mascot\.webp$/);
      assert.equal(result.bannerVisualBroken, false, `${width}px BillyJo character image`);
      assert.match(result.text, /이번달 최고 혜택/);
      assert.match(result.text, /정가 월 26,900원 할인가 월 13,450원/);
      assert.equal(result.affiliateCount, 3, `${width}px exact affiliate prices render on two tier cards and one featured duplicate`);
      assert.equal(result.affiliateIds.length, 2, `${width}px affiliate price IDs reconcile one-to-one`);
      assert.ok(result.affiliateLabels.every((text) => text === '제휴카드가'), `${width}px affiliate labels`);
      assert.ok(result.affiliateValues.every((text) => /^월 [0-9,]+원~$/.test(text)), `${width}px affiliate values`);
      assert.ok(result.affiliateNotes.every((text) => text === '전월 실적 등 카드사 조건 충족 시'), `${width}px affiliate disclosure`);
      if (width > 780) {
        assert.equal(result.bannerCopyAlign, 'flex-start', `${width}px banner copy alignment`);
        assert.equal(result.bannerCopyTextAlign, 'left', `${width}px banner text alignment`);
        assert.ok(result.bannerTitleSize >= 48, `${width}px banner title size ${result.bannerTitleSize}`);
        assert.ok(result.timerLeftOffset <= 0.5, `${width}px countdown left offset ${result.timerLeftOffset}`);
        assert.ok(result.regularSize >= 12.5, `${width}px regular price +2pt ${result.regularSize}`);
        assert.equal(result.visibleAffiliateCount, 3, `${width}px desktop affiliate prices visible`);
      } else {
        assert.equal(result.regularSize, 11, `${width}px mobile regular price size ${result.regularSize}`);
        assert.equal(result.visibleAffiliateCount, 0, `${width}px mobile affiliate prices remain hidden`);
      }
      assert.equal(result.countdownUnits, 4, `${width}px monthly countdown units`);
      assert.equal(result.countdownLayers, 16, `${width}px split-flap countdown layers`);
      assert.equal(result.legacyCountdownDigits, 0, `${width}px legacy digit animation remains`);
      assert.deepEqual(errors, [], `${width}px page errors`);
      await page.close();
    }
  } finally {
    await browser.close();
  }
}, { timeout: 180000 });
