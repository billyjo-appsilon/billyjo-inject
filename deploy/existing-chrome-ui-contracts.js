#!/usr/bin/env node
'use strict';

// Explicit live UI verification. This is intentionally separate from the pure
// default suite and may run only in the verified existing Chrome session.

const { assertExistingSessionEnvironment } = require('./browser-launch-safety');
const { createChromeSession } = require('./existing-chrome-logscript');

const HOME = 'https://www.billyjo.co.kr/';
const OWNER_HOST = 'www.billyjo.co.kr';
const PROBE = `(function(){
  var visible=function(node){return node&&getComputedStyle(node).display!=='none'&&node.getBoundingClientRect().width>0;};
  var categories=Array.prototype.filter.call(document.querySelectorAll('#bj-home-cat-links .bj-hcat-card'),visible)
    .map(function(node){var name=node.querySelector('.bj-hcat-name');return name?(name.textContent||'').trim():'';});
  var section=document.querySelector('#bj-home-gift-promos');
  var cards=section?Array.prototype.slice.call(section.querySelectorAll('.bj-hgp-card')):[];
  var out={
    href:location.href,width:innerWidth,categories:categories,
    overflow:document.documentElement.scrollWidth>document.documentElement.clientWidth+1,
    promotionSettled:window.__bjHomePromotionSettled||null,
    promotionSource:window.__bjHomePromotionSource||null,
    promotionFallbackReason:window.__bjHomePromotionFallbackReason||null,
    cardCount:cards.length,
    cardIds:Array.from(new Set(cards.map(function(card){return card.dataset.bjHgpProduct;}))).filter(Boolean).sort(),
    conditionTriggers:section?section.querySelectorAll('.bj-hgp-price-trigger').length:0,
    legacyCountdownDigits:section?section.querySelectorAll('.bj-hgp-flip-digit').length:0
  };
  return JSON.stringify(out);
})()`;

function verdict(probe) {
  const expectedMobile = ['정수기', '공기청정기', '세탁기·건조기', '비데', '인터넷+TV', '휴대폰'];
  const expectedDesktop = ['정수기', '공기청정기', '세탁기·건조기', '비데', '로봇청소기', '인터넷+TV', '휴대폰'];
  const expected = probe.width >= 768 ? expectedDesktop : expectedMobile;
  const errors = [];
  if (probe.overflow) errors.push('horizontal-overflow');
  if (JSON.stringify(probe.categories) !== JSON.stringify(expected)) errors.push('category-order');
  if (probe.promotionSettled === 'promotion-empty') {
    if (probe.cardCount !== 0) errors.push('healthy-empty-revived-cards');
  } else if (probe.cardCount < 1 || probe.conditionTriggers < probe.cardCount) {
    errors.push('promotion-cards-or-condition-triggers');
  }
  if (probe.legacyCountdownDigits !== 0) errors.push('legacy-countdown-digits');
  return { ok: errors.length === 0, errors, probe };
}

if (require.main === module) {
  assertExistingSessionEnvironment();
  const session = createChromeSession();
  try {
    session.acquireTab(OWNER_HOST, HOME);
    session.navigate(HOME);
    const result = verdict(session.evaluate(PROBE));
    console.log(JSON.stringify(result, null, 2));
    if (!result.ok) process.exitCode = 1;
  } finally {
    session.closeIfCreated();
  }
}

module.exports = { PROBE, verdict };
