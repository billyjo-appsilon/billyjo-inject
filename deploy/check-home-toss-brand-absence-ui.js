require('./browser-launch-safety').forbidLegacyBrowserLaunch(__filename);
const fs = require('fs');
const path = require('path');
const { chromium } = require('playwright');

const injectSource = fs.readFileSync(path.join(__dirname, '..', 'inject.js'), 'utf8');
const safeBannerPath = '/images/billyjo-half-banner-mascot.webp';

async function inspect(browser, width) {
  const page = await browser.newPage({ viewport: { width, height: 900 } });
  const pageErrors = [];
  let intercepts = 0;
  page.on('pageerror', (error) => pageErrors.push(String(error?.message || error)));
  await page.route(/billyjo-inject(?:@[0-9a-f]{7,40})?\/inject(?:\.min)?\.js/i, async (route) => {
    intercepts += 1;
    await route.fulfill({
      status: 200,
      contentType: 'application/javascript; charset=utf-8',
      headers: { 'access-control-allow-origin': '*' },
      body: injectSource,
    });
  });

  try {
    await page.goto(`https://billyjo.co.kr/?toss_brand_absence_qa=${width}`, { waitUntil: 'domcontentloaded', timeout: 45000 });
    await page.waitForSelector('#bj-v5-injected[data-bj-home-released]', { timeout: 30000 });
    await page.waitForSelector('.bj-trust-partners img[alt="Meta Business Partner"]', { timeout: 15000 });
    await page.waitForSelector('footer.new-footer .bj-native-partners', { timeout: 15000 });
    await page.waitForSelector('#bj-home-gift-promos .bj-hgp-half-visual img', { timeout: 15000 });
    await page.waitForTimeout(2400);

    const result = await page.evaluate((safePath) => {
      const images = Array.from(document.images);
      const campaignVisual = document.querySelector('#bj-home-gift-promos .bj-hgp-half-visual img');
      return {
        bodyHasToss: /Toss|토스/i.test(document.body.innerText),
        tossImages: images.filter((image) => /toss/i.test(`${image.src} ${image.alt}`)).map((image) => image.src),
        trustText: document.querySelector('.hero[data-bj-trust="1"] p')?.innerText.replace(/\s+/g, ' ').trim() || '',
        trustLogos: Array.from(document.querySelectorAll('.bj-trust-partners img')).map((image) => image.alt),
        footerLogos: Array.from(document.querySelectorAll('.bj-native-partners img')).map((image) => image.alt),
        campaignVisual: {
          safe: Boolean(campaignVisual?.src.endsWith(safePath)),
          loaded: Boolean(campaignVisual?.complete && campaignVisual?.naturalWidth > 0),
        },
        overflow: document.documentElement.scrollWidth - document.documentElement.clientWidth,
      };
    }, safeBannerPath);

    if (intercepts < 1) throw new Error(`inject not intercepted at ${width}px`);
    if (result.bodyHasToss || result.tossImages.length) throw new Error(`Toss exposure remains at ${width}px: ${JSON.stringify(result)}`);
    if (result.trustText !== '빌리조는 Meta 공식 파트너사가 직접 운영하는 AI 렌탈 비교, 직계약 서비스입니다.') {
      throw new Error(`Meta-only trust copy mismatch at ${width}px: ${result.trustText}`);
    }
    if (result.trustLogos.join('|') !== 'Meta Business Partner') throw new Error(`trust logos mismatch at ${width}px: ${JSON.stringify(result.trustLogos)}`);
    if (result.footerLogos.join('|') !== '빌리조|Meta Business Partner') throw new Error(`footer logos mismatch at ${width}px: ${JSON.stringify(result.footerLogos)}`);
    if (!result.campaignVisual.safe || !result.campaignVisual.loaded) throw new Error(`campaign visual mismatch at ${width}px: ${JSON.stringify(result.campaignVisual)}`);
    if (result.overflow > 1) throw new Error(`horizontal overflow at ${width}px: ${result.overflow}`);
    const relevantErrors = pageErrors.filter((message) => /SyntaxError|ReferenceError|TypeError/.test(message));
    if (relevantErrors.length) throw new Error(`page errors at ${width}px: ${relevantErrors.join(' | ')}`);
    return { width, ...result };
  } finally {
    await page.close();
  }
}

(async () => {
  const browser = await chromium.launch({ headless: true });
  try {
    const results = [];
    for (const width of [390, 1280]) results.push(await inspect(browser, width));
    console.log(JSON.stringify({ contract: 'toss-brand-absence-ui-ok', results }, null, 2));
  } finally {
    await browser.close();
  }
})().catch((error) => {
  console.error(error?.stack || error);
  process.exit(1);
});
