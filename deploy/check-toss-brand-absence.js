const fs = require('fs');
const path = require('path');

const source = fs.readFileSync(path.join(__dirname, '..', 'inject.js'), 'utf8');
const homeBannerVisual = path.join(__dirname, '..', 'images', 'live1', 'icons', 'benefit-02-rental-half-cutout.png');
const forbidden = [
  /Meta\s*,\s*Toss/i,
  /Toss 공식|토스 공식/i,
  /toss-logo\.webp/i,
  /toss-banner-mascot\.webp/i,
  /alt=["']toss["']/i,
];

for (const pattern of forbidden) {
  if (pattern.test(source)) throw new Error(`forbidden Toss brand exposure remains: ${pattern}`);
}

if (!source.includes('빌리조는 Meta 공식 파트너사가 직접 운영하는')) {
  throw new Error('verified Meta-only operator copy is missing');
}
if (!source.includes("var HOME_HALF_BANNER_VISUAL = 'images/live1/icons/benefit-02-rental-half-cutout.png'")) {
  throw new Error('brand-safe home campaign visual is missing');
}
if (!fs.existsSync(homeBannerVisual) || fs.statSync(homeBannerVisual).size === 0) {
  throw new Error('brand-safe home campaign visual asset is unavailable');
}

console.log('Toss brand absence contract: ok');
