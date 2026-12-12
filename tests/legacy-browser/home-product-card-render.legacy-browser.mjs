import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const require = createRequire(import.meta.url);
require('../../deploy/browser-launch-safety').forbidLegacyBrowserLaunch(new URL(import.meta.url).pathname);
const { chromium } = require('/Users/appsilon/repos/jaden/billyjo-inject/deploy/node_modules/playwright');
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const adminProducts = [
  ['32586', '청호나이스', 'The M 얼음정수기', 'WI-37C90720N 4개월', 39900, 20950, '2만원대', '54% 할인 월 20,950원~', '2026-12-07~2026-12-23', 'policy_and_official'],
  ['28080', '휴렉', '휴렉 음식물처리기 건조분쇄식', 'HD-9100HTC', 23300, 16000, '1만원대', '렌탈 월 16,000원', '약정 조건 상담 확인', 'official_website'],
  ['33907', '코웨이', '코웨이 아이콘2 냉온정 자가관리', 'CHP-7211N V2 셀프 반값할인', 27900, 10000, '1만원대', '5년 6개월 · 6년 12개월 · 7년 12개월간 "렌탈료 1만원" 청구', '2026-12 제품군별 총주문 마감까지', 'policy_table'],
  ['33908', '코웨이', '코웨이 아이콘2 냉정 자가관리', 'CP-7211N V2 셀프 반값할인', 25900, 10000, '1만원대', '5년 6개월 · 6년 12개월 · 7년 12개월간 렌탈료 1만원 청구', '2026-12 제품군별 총주문 마감까지', 'policy_table'],
  ['32098', '코웨이', '코웨이 아이콘3 냉온정 자가관리', 'CHP-7220N 셀프 반값할인', 28900, 10000, '1만원대', '5년 6개월 · 6년 12개월 · 7년 12개월간 렌탈료 1만원 청구', '2026-12 제품군별 총주문 마감까지', 'policy_table'],
  ['32096', '코웨이', '코웨이 아이콘3 냉정 자가관리', 'CP-7220N 셀프 반값할인', 26900, 10000, '1만원대', '5년 6개월 · 6년 12개월 · 7년 12개월간 렌탈료 1만원 청구', '2026-12 제품군별 총주문 마감까지', 'policy_table'],
  ['34614', '코웨이', '코웨이 노블 공기청정기2', 'AP-4020L 프로모션', 30800, 20000, '2만원대', '이달 한정 월 20,000원', '2026-12 제품군별 총주문 마감까지', 'policy_table'],
  ['39999', '스마트카라', '스마트카라 음식물처리기 그라나이트 타워', 'SC-D0404-A(타워)', 26400, 26400, '2만원대', '제휴카드 할인 시 월 1,400원', '2026-11-01~2026-12-31', 'policy_and_official', 1400, 'affiliate_offer', '본사 제로렌탈 48개월 기준 · 전월 실적 등 제휴카드 조건 충족 시'],
].map(([product_id, company, name, model, regular_price, promotion_price, price_tier, promotion_label, period, evidence_type, affiliate_price, price_kind, condition_text]) => ({
  product_id, company, name, model, regular_price, promotion_price, price_tier,
  promotion_label, period, evidence_type, affiliate_price, price_kind, condition_text,
  image_url: `https://media.billyjo.co.kr/test/${product_id}.png`,
}));

test('home promotion cards render current qualified offers and truthful review states', async () => {
  const browser = await chromium.launch({ headless: true });
  try {
    for (const width of [320, 390, 430, 1280]) {
      const page = await browser.newPage({ viewport: { width, height: 1200 } });
      await page.addInitScript(() => {
        const RealDate = Date;
        globalThis.Date = class extends RealDate {
          constructor(...args) { super(...(args.length ? args : ['2026-12-09T00:00:00+09:00'])); }
          static now() { return new RealDate('2026-12-09T00:00:00+09:00').getTime(); }
        };
      });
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
        const visualContracts = cards.map((card) => {
          const cardStyle = getComputedStyle(card);
          const image = card.querySelector('.bj-hgp-image');
          const info = card.querySelector('.bj-hgp-info');
          const brand = card.querySelector('.bj-hgp-brandmark');
          const name = card.querySelector('.bj-hgp-name');
          const priceBox = card.querySelector('.bj-hgp-pricebox');
          const priceStyle = getComputedStyle(priceBox);
          const rows = Array.from(priceBox.children).filter((node) => node.matches('.bj-hgp-regular,.bj-hgp-price,.bj-hgp-affiliate'));
          const baseAmount = priceBox.querySelector('.bj-hgp-regular s');
          const action = card.querySelector('.bj-hgp-cart');
          const rowOverflows = rows.map((row) => {
            const rowRect = row.getBoundingClientRect();
            const children = Array.from(row.children).map((child) => child.getBoundingClientRect());
            return children.reduce((overflow, rect) => Math.max(overflow, rowRect.left - rect.left, rect.right - rowRect.right), 0);
          });
          return {
            padding: parseFloat(cardStyle.paddingTop),
            imageHeight: image.getBoundingClientRect().height,
            infoPadding: getComputedStyle(info).padding,
            brandTop: parseFloat(getComputedStyle(brand).top),
            nameSize: parseFloat(getComputedStyle(name).fontSize),
            nameHeight: name.getBoundingClientRect().height,
            priceBorder: [priceStyle.borderTopWidth, priceStyle.borderRightWidth, priceStyle.borderBottomWidth, priceStyle.borderLeftWidth],
            priceRadius: priceStyle.borderRadius,
            priceBackground: priceStyle.backgroundColor,
            pricePadding: [priceStyle.paddingLeft, priceStyle.paddingRight],
            rowCount: rows.length,
            dividerCount: rows.slice(1).filter((row) => parseFloat(getComputedStyle(row).borderTopWidth) > 0).length,
            rowHeights: rows.map((row) => row.getBoundingClientRect().height),
            labelSizes: rows.map((row) => {
              const label = row.querySelector('.bj-hgp-price-label,.bj-hgp-affiliate-label') || row.querySelector(':scope>span');
              return label ? parseFloat(getComputedStyle(label).fontSize) : null;
            }).filter((value) => value != null),
            amountSizes: rows.map((row) => {
              const amount = row.querySelector('.bj-hgp-price-value b,.bj-hgp-affiliate-value b,s');
              return amount ? parseFloat(getComputedStyle(amount).fontSize) : null;
            }).filter((value) => value != null),
            baseDecoration: baseAmount ? getComputedStyle(baseAmount).textDecorationLine : '',
            rowOverflows,
            actionHeight: action.getBoundingClientRect().height,
          };
        });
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
          offerNotes: Array.from(section.querySelectorAll('.bj-hgp-offer-note')).map((node) => node.textContent.replace(/\s+/g, ' ').trim()),
          conditionTriggerCount: section.querySelectorAll('.bj-hgp-price-trigger').length,
          conditionTriggerLabels: Array.from(section.querySelectorAll('.bj-hgp-price-trigger')).map((node) => node.textContent.trim()),
          conditionData: Array.from(section.querySelectorAll('.bj-hgp-price-trigger')).map((node) => node.getAttribute('data-condition')),
          visualContracts,
        };
      });
      assert.equal(result.count, 10, `${width}px six tier cards plus four featured benefit cards`);
      assert.equal(result.count, result.uniqueModels + 4, `${width}px featured cards reuse all four tier products`);
      assert.equal(result.uniqueModels, result.productIds.length, `${width}px unique product/model mapping`);
      assert.deepEqual(result.productIds.slice().sort(), ['32096', '32098', '33907', '33908', '34614', '39999'], `${width}px exact-channel policy products only`);
      assert.ok(!result.productIds.some((id) => ['28080', '32586', '35334'].includes(id)), `${width}px different-channel or variant offer leaked`);
      assert.equal(result.productIds.includes('32596'), false, `${width}px B700 is not in current Admin2 promotion set`);
      assert.deepEqual(result.nonDiscountCardIds, [], `${width}px non-discount product leaked`);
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
      assert.match(result.text, /기준가 월 28,900원 이달특판 ⓘ 월 10,000원/);
      assert.equal(result.offerNotes.length, 0, `${width}px inline policy conditions remain`);
      assert.ok(result.conditionTriggerCount >= result.count, `${width}px every discounted price exposes at least one condition trigger`);
      assert.ok(result.conditionTriggerLabels.filter((label) => label === '이달특판ⓘ').length >= result.count - 1, `${width}px monthly-special labels ${JSON.stringify(result.conditionTriggerLabels)}`);
      assert.ok(result.conditionTriggerLabels.includes('제휴카드가ⓘ'), `${width}px affiliate condition trigger missing ${JSON.stringify(result.conditionTriggerLabels)}`);
      assert.ok(result.conditionData.some((value) => value.includes('"렌탈료 1만원" 청구')), `${width}px quoted condition attribute was corrupted ${JSON.stringify(result.conditionData)}`);
      assert.doesNotMatch(result.text, /20,950원|16,000원/);
      assert.doesNotMatch(result.text, /96% 할인/);
      assert.ok(result.affiliateCount >= 2, `${width}px qualified and secondary affiliate rows`);
      assert.deepEqual(result.affiliateIds.slice().sort(), ['34614', '39999'], `${width}px affiliate price IDs`);
      assert.ok(result.affiliateLabels.every((text) => text === '제휴카드가ⓘ'), `${width}px affiliate labels`);
      assert.ok(result.affiliateValues.every((text) => /^월 [0-9,]+원~$/.test(text)), `${width}px affiliate values`);
      assert.ok(result.affiliateValues.some((text) => text === '월 10,800원~'), `${width}px five-digit secondary affiliate fixture`);
      assert.ok(result.affiliateNotes.every((text) => !text), `${width}px affiliate condition leaked inline`);
      assert.ok(result.visualContracts.every((card) => card.priceBorder.every((value) => value === '0px') && card.priceRadius === '0px' && card.priceBackground === 'rgba(0, 0, 0, 0)' && card.pricePadding.every((value) => value === '0px') && card.dividerCount === card.rowCount - 1), `${width}px price presentation contract ${JSON.stringify(result.visualContracts)}`);
      assert.ok(result.visualContracts.every((card) => card.rowHeights.every((height) => Math.abs(height - 32) < .75) && card.labelSizes.every((size) => Math.abs(size - 10.5) < .1) && card.amountSizes.every((size) => Math.abs(size - 13) < .1) && card.baseDecoration.includes('line-through')), `${width}px shared price typography and row rhythm ${JSON.stringify(result.visualContracts)}`);
      assert.ok(result.visualContracts.every((card) => card.rowOverflows.every((overflow) => overflow < .75)), `${width}px price row content clips its card ${JSON.stringify(result.visualContracts.map((card) => card.rowOverflows))}`);
      if (width > 780) {
        assert.equal(result.bannerCopyAlign, 'flex-start', `${width}px banner copy alignment`);
        assert.equal(result.bannerCopyTextAlign, 'left', `${width}px banner text alignment`);
        assert.ok(result.bannerTitleSize >= 48, `${width}px banner title size ${result.bannerTitleSize}`);
        assert.ok(result.timerLeftOffset <= 0.5, `${width}px countdown left offset ${result.timerLeftOffset}`);
        assert.equal(result.regularSize, 11.5, `${width}px regular price font ${result.regularSize}`);
        assert.equal(result.visibleAffiliateCount, result.affiliateCount, `${width}px desktop affiliate prices are visible`);
        assert.ok(result.visualContracts.every((card) => card.brandTop === 10), `${width}px desktop brand top contract`);
      } else {
        assert.equal(result.regularSize, 11.5, `${width}px mobile regular price size ${result.regularSize}`);
        assert.equal(result.visibleAffiliateCount, result.affiliateCount, `${width}px mobile affiliate prices are visible`);
        assert.ok(result.visualContracts.every((card) => card.padding === 0 && Math.abs(card.imageHeight - 120) < .75 && card.infoPadding === '6px 9px 0px' && card.brandTop === 5 && card.nameSize === 11.5 && Math.abs(card.nameHeight - 31.74) < .75 && Math.abs(card.actionHeight - 28) < .75), `${width}px shared mobile card contract ${JSON.stringify(result.visualContracts)}`);
      }
      assert.equal(result.countdownUnits, 4, `${width}px monthly countdown units`);
      assert.equal(result.countdownLayers, 16, `${width}px split-flap countdown layers`);
      assert.equal(result.legacyCountdownDigits, 0, `${width}px legacy digit animation remains`);
      const trigger = page.locator('#bj-home-gift-promos .bj-hgp-price-trigger').first();
      await trigger.click();
      await page.waitForSelector('#bj-hgp-condition-dialog:not([hidden])');
      const conditionDialog = await page.locator('#bj-hgp-condition-dialog').evaluate((dialog) => {
        const panel = dialog.querySelector('.bj-hgp-condition-panel');
        const rect = panel.getBoundingClientRect();
        return {
          role: panel.getAttribute('role'),
          ariaModal: panel.getAttribute('aria-modal'),
          label: dialog.querySelector('.bj-hgp-condition-eyebrow').textContent.trim(),
          price: dialog.querySelector('.bj-hgp-condition-price').textContent.trim(),
          condition: dialog.querySelector('[data-bj-hgp-condition-text]').textContent.trim(),
          period: dialog.querySelector('[data-bj-hgp-condition-period]').textContent.trim(),
          inlineOverflow: document.documentElement.scrollWidth - document.documentElement.clientWidth,
          panelInside: rect.left >= 0 && rect.right <= innerWidth && rect.top >= 0 && rect.bottom <= innerHeight,
        };
      });
      assert.equal(conditionDialog.role, 'dialog', `${width}px condition disclosure role`);
      assert.equal(conditionDialog.ariaModal, 'true', `${width}px condition disclosure modal state`);
      assert.equal(conditionDialog.label, '이달특판 적용 조건', `${width}px condition disclosure label`);
      assert.equal(conditionDialog.price, '월 10,000원', `${width}px condition disclosure price`);
      assert.match(conditionDialog.condition, /렌탈료 1만원 청구/, `${width}px exact condition`);
      assert.match(conditionDialog.period, /2026-12 제품군별 총주문 마감까지/, `${width}px exact period`);
      assert.equal(conditionDialog.inlineOverflow, 0, `${width}px condition dialog horizontal overflow`);
      assert.equal(conditionDialog.panelInside, true, `${width}px condition dialog viewport escape`);
      assert.equal(await page.evaluate(() => document.activeElement?.classList.contains('bj-hgp-condition-close')), true, `${width}px close focus`);
      await page.keyboard.press('Escape');
      assert.equal(await page.locator('#bj-hgp-condition-dialog').isHidden(), true, `${width}px Escape close`);
      assert.equal(await trigger.evaluate((node) => document.activeElement === node), true, `${width}px trigger focus restore`);
      const affiliateTrigger = page.locator('#bj-home-gift-promos [data-bj-hgp-product="39999"] .bj-hgp-price-trigger');
      await affiliateTrigger.click();
      const affiliateDialog = await page.locator('#bj-hgp-condition-dialog').evaluate((dialog) => ({
        label: dialog.querySelector('.bj-hgp-condition-eyebrow').textContent.trim(),
        price: dialog.querySelector('.bj-hgp-condition-price').textContent.trim(),
        condition: dialog.querySelector('[data-bj-hgp-condition-text]').textContent.trim(),
      }));
      assert.equal(affiliateDialog.label, '제휴카드가 적용 조건', `${width}px affiliate condition label`);
      assert.equal(affiliateDialog.price, '월 1,400원~', `${width}px affiliate condition price`);
      assert.match(affiliateDialog.condition, /전월 실적 등 제휴카드 조건 충족 시/, `${width}px affiliate exact condition`);
      await page.keyboard.press('Escape');
      assert.deepEqual(errors, [], `${width}px page errors`);
      await page.close();
    }
  } finally {
    await browser.close();
  }
}, { timeout: 180000 });
