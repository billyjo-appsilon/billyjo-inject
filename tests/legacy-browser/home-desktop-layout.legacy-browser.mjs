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

test('desktop quickbar shares one center axis and robot vacuum follows bidet only on desktop', async () => {
  const browser = await chromium.launch({ headless: true });
  try {
    for (const width of [390, 1280, 1440]) {
      const page = await browser.newPage({ viewport: { width, height: 1100 } });
      const errors = [];
      page.on('pageerror', (error) => errors.push(error.message));
      await page.route(/billyjo-inject@[^/]+\/inject(?:\.min)?\.js/, async (route) => {
        await route.fulfill({ status: 200, contentType: 'application/javascript; charset=utf-8', body: fs.readFileSync(path.join(root, 'inject.js')) });
      });
      await page.goto('https://billyjo.co.kr/', { waitUntil: 'domcontentloaded', timeout: 60000 });
      await page.waitForSelector('#bj-home-cat-links .bj-hcat-card', { timeout: 60000 });
      await page.waitForTimeout(1500);
      const result = await page.evaluate(() => {
        const visible = (node) => node && getComputedStyle(node).display !== 'none' && node.getBoundingClientRect().width > 0;
        const main = Array.from(document.querySelectorAll('#bj-home-cat-links .bj-hcat-card')).filter(visible);
        const names = main.map((node) => node.querySelector('.bj-hcat-name')?.textContent.trim());
        const robotExtra = document.querySelector('#bj-hcat-extra [data-bjct-key="robot"]');
        const axisNodes = Array.from(document.querySelectorAll('.new-qb .quick .link>p,.new-qb .quick .quick_list,.new-qb .quick .goTop')).filter(visible);
        const centers = axisNodes.map((node) => {
          const rect = node.getBoundingClientRect();
          return rect.left + rect.width / 2;
        });
        return {
          names,
          robotExtraVisible: visible(robotExtra),
          centers,
          overflow: document.documentElement.scrollWidth > document.documentElement.clientWidth + 1,
        };
      });
      if (width >= 768) {
        assert.deepEqual(result.names, ['정수기', '공기청정기', '세탁기·건조기', '비데', '로봇청소기', '인터넷+TV', '휴대폰']);
        assert.equal(result.robotExtraVisible, false, `${width}px duplicate robot category`);
        assert.ok(Math.max(...result.centers) - Math.min(...result.centers) <= 0.5, `${width}px quickbar centers ${result.centers.join(', ')}`);
      } else {
        assert.deepEqual(result.names, ['정수기', '공기청정기', '세탁기·건조기', '비데', '인터넷+TV', '휴대폰']);
      }
      assert.equal(result.overflow, false, `${width}px horizontal overflow`);
      assert.deepEqual(errors, [], `${width}px page errors`);
      await page.close();
    }
  } finally {
    await browser.close();
  }
}, { timeout: 180000 });
