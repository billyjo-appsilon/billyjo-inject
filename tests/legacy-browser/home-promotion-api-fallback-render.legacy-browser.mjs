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

test('home keeps the last verified promotion fleet when the current API returns 500', async () => {
  const browser = await chromium.launch({ headless: true });
  try {
    const page = await browser.newPage({ viewport: { width: 390, height: 1200 } });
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
      await route.fulfill({ status: 500, contentType: 'text/plain', body: 'upstream unavailable' });
    });
    await page.route('https://admin2-api.billyjo.co.kr/v1/reviews/counts', async (route) => {
      await route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ by_model: {} }) });
    });
    await page.goto('https://billyjo.co.kr/', { waitUntil: 'domcontentloaded', timeout: 60000 });
    await page.waitForSelector('#bj-home-gift-promos .bj-hgp-card', { timeout: 60000 });
    const result = await page.evaluate(() => {
      const section = document.querySelector('#bj-home-gift-promos');
      const cards = Array.from(section.querySelectorAll('.bj-hgp-card'));
      return {
        source: window.__bjHomePromotionSource,
        fallbackReason: window.__bjHomePromotionFallbackReason,
        title: section.querySelector('.bj-hgp-half-copy h2')?.innerText.replace(/\s+/g, ' ').trim(),
        featured: section.querySelector('.bj-hgp-band--featured')?.innerText.includes('이번달 최고 혜택'),
        uniqueIds: Array.from(new Set(cards.map((card) => card.dataset.bjHgpProduct))).sort(),
        cardCount: cards.length,
        brokenImages: cards.filter((card) => {
          const image = card.querySelector('.bj-hgp-image img');
          return !image || (image.complete && !image.naturalWidth);
        }).length,
        overflow: document.documentElement.scrollWidth > document.documentElement.clientWidth + 1,
      };
    });
    assert.equal(result.source, 'promotion-last-verified');
    assert.equal(result.fallbackReason, 'promotion-fetch-failed');
    assert.equal(result.title, '12월도 반값습니다!');
    assert.equal(result.featured, true);
    assert.equal(result.cardCount, 8);
    assert.deepEqual(result.uniqueIds, ['32096', '32098', '33907', '33908']);
    assert.equal(result.brokenImages, 0);
    assert.equal(result.overflow, false);
    assert.deepEqual(errors, []);
  } finally {
    await browser.close();
  }
}, { timeout: 120000 });

test('home does not revive fallback offers when the current API returns a healthy empty list', async () => {
  const browser = await chromium.launch({ headless: true });
  try {
    const page = await browser.newPage({ viewport: { width: 390, height: 1200 } });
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
    await page.route('https://admin2-api.billyjo.co.kr/v1/promotions/current**', async (route) => {
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({
          success: true,
          data: { year_month: '2026-12', products: [], product_count: 0 },
        }),
      });
    });
    await page.goto('https://billyjo.co.kr/', { waitUntil: 'domcontentloaded', timeout: 60000 });
    await page.waitForFunction(() => window.__bjHomePromotionSettled === 'promotion-empty', null, { timeout: 60000 });
    const result = await page.evaluate(() => ({
      settled: window.__bjHomePromotionSettled,
      source: window.__bjHomePromotionSource || null,
      fallbackReason: window.__bjHomePromotionFallbackReason || null,
      sectionExists: Boolean(document.querySelector('#bj-home-gift-promos')),
      cards: document.querySelectorAll('#bj-home-gift-promos .bj-hgp-card').length,
    }));
    assert.deepEqual(result, {
      settled: 'promotion-empty',
      source: null,
      fallbackReason: null,
      sectionExists: false,
      cards: 0,
    });
    assert.deepEqual(errors, []);
  } finally {
    await browser.close();
  }
}, { timeout: 120000 });
