import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const require = createRequire(import.meta.url);
const { chromium } = require('/Users/appsilon/repos/jaden/billyjo-inject/deploy/node_modules/playwright');
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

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
        await route.fulfill({ status: 200, contentType: 'image/png', body: fs.readFileSync(local) });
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
        return {
          count: cards.length,
          uniqueModels: new Set(reviews.map((node) => node.dataset.bjReviewModel)).size,
          broken: images.filter((image) => !image || (image.complete && !image.naturalWidth)).length,
          nonCatalogImages: images.filter((image) => !/(?:billyjo-inject@[^/]+\/images\/|rentalshop\.site\/_data\/file\/goodsImages\/)/.test(image.currentSrc || image.src)).map((image) => image.currentSrc || image.src),
          badReviewText: reviews.filter((node) => /후기 보기|확인중/.test(node.textContent || '')).map((node) => node.textContent),
          offCenterImages: images.filter((image) => getComputedStyle(image).objectPosition !== '50% 50%').map((image) => getComputedStyle(image).objectPosition),
          overflow: document.documentElement.scrollWidth > document.documentElement.clientWidth + 1,
          byModel,
          imageRects,
          promoStyles,
          promoTextStyles,
          productIds: Array.from(new Set(cards.map((card) => card.dataset.bjHgpProduct))),
          text: section.innerText.replace(/\s+/g, ' '),
          countdownUnits: section.querySelectorAll('[data-bj-month-countdown-unit]').length,
          countdownLayers: section.querySelectorAll('[data-bj-month-countdown-unit] [data-flip-layer]').length,
          legacyCountdownDigits: section.querySelectorAll('.bj-hgp-flip-digit').length,
        };
      });
      assert.ok(result.count >= 20, `${width}px card instances`);
      assert.equal(result.count, result.uniqueModels + 2, `${width}px featured cards duplicate exactly two products`);
      assert.equal(result.uniqueModels, result.productIds.length, `${width}px unique product/model mapping`);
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
      assert.match(result.text, /선착순, 재고\/사은품 소진시 종료/);
      assert.match(result.text, /이번달 최고 혜택/);
      assert.match(result.text, /정가 월 26,900원 할인가 월 13,450원/);
      assert.doesNotMatch(result.text, /제휴카드가|제휴카드 적용 시|제휴카드 전월 실적/);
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
