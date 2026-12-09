/*!
 * billyjo-inject (통합본, 2026-06-01)
 * 이 파일은 두 개의 독립 IIFE를 순차 concat한 단일 진입점입니다.
 *
 *   [모듈 A] skin-css 원본 — 빌리조 본 사이트 전역 (CSS 리스킨 + 헤더 리뉴얼 +
 *            인터넷 배너 + GNB 변경 + AI카드 후처리 + 추천 위젯 + 상담 모달)
 *   [모듈 B] detailcard 원본 (v0.5.74) — /html/dh_prod/prod_view/* 전용
 *            (sticky widget, LPT mount, SLOT 8, help-pop, 페르소나, 모바일 헤더 픽스)
 *
 * 두 IIFE는 독립 실행. window.__bjDetailcardLoaded 가드는 모듈 B 내부에서만 사용.
 * cascade 순서 = A → B (라이브와 동일). 함수 충돌(tryInject, close 등)은 IIFE 스코프 분리로 무해.
 *
 * 이전: 빌리조 logscript에 inject.js 2개를 핀했음. 통합 후 1개로 단일화.
 */

/* =========================================================================
 * [가드] 기기 다크모드 강제 반전 방지 (2026-08-04)
 *   빌리조 본사이트는 브랜드 블루/화이트 기준의 스킨이다. 모바일 OS/브라우저가
 *   다크모드라고 해서 입력창·배경·텍스트를 자동 반전하면 가격/CTA 가독성이 깨진다.
 * ========================================================================= */
(function bjForceLightScheme(){
  try {
    var head = document.head || document.getElementsByTagName('head')[0];
    if (head && !document.querySelector('meta[name="color-scheme"]')) {
      var meta = document.createElement('meta');
      meta.name = 'color-scheme';
      meta.content = 'only light';
      head.appendChild(meta);
    }
    var css = ':root,html,body{color-scheme:only light!important;background-color:#fff;}'
      + 'input,select,textarea{color-scheme:only light!important;background-color:#fff;color:#111827;}';
    var style = document.createElement('style');
    style.id = 'bj-force-light-scheme';
    style.textContent = css;
    (head || document.documentElement).appendChild(style);
  } catch (_) { }
})();

/* ==========================================================================
   메인 히어로 영상 음소거 UI — 랜딩과 동일한 움직이는 이퀄라이저 (2026-11-18)
   기존 Cafe24 버튼의 클릭 로직은 유지하고 아이콘·상태 표현만 통일한다.
   ========================================================================== */
(function bjHomeVideoEqualizer() {
  'use strict';
  if (window.__bjHomeVideoEqualizer) return;
  window.__bjHomeVideoEqualizer = true;

  var style = document.createElement('style');
  style.id = 'bj-home-video-equalizer-css';
  style.textContent =
    '.billyjo-video-hero,.billyjo-video-slide__frame{position:relative!important}' +
    '.billyjo-video-sound-toggle{position:absolute!important;right:8px!important;bottom:8px!important;z-index:8!important;width:34px!important;height:34px!important;padding:0!important;display:grid!important;place-items:center!important;border:1px solid rgba(255,255,255,.5)!important;border-radius:50%!important;background:rgba(7,14,35,.7)!important;color:#fff!important;box-shadow:0 4px 14px rgba(0,0,0,.28)!important;backdrop-filter:blur(9px)!important;-webkit-backdrop-filter:blur(9px)!important;transition:transform .2s ease,background .2s ease!important}' +
    '.billyjo-video-sound-toggle:hover{background:rgba(7,14,35,.86)!important}' +
    '.billyjo-video-sound-toggle:active{transform:scale(.94)}' +
    '.billyjo-video-sound-toggle:focus-visible{outline:2px solid #fff!important;outline-offset:3px}' +
    '.billyjo-video-sound-toggle[aria-pressed="true"]{background:rgba(8,56,248,.9)!important}' +
    '.bj-video-equalizer{display:flex;align-items:flex-end;justify-content:center;gap:2px;width:16px;height:15px}' +
    '.bj-video-equalizer i{display:block;width:2px;height:5px;border-radius:2px;background:currentColor;transform-origin:bottom}' +
    '.bj-video-equalizer i:nth-child(2){height:10px}.bj-video-equalizer i:nth-child(3){height:7px}.bj-video-equalizer i:nth-child(4){height:12px}' +
    '.bj-video-equalizer i{animation:bjVideoSoundEq .7s ease-in-out infinite alternate}' +
    '.bj-video-equalizer i:nth-child(2){animation-delay:-.45s}.bj-video-equalizer i:nth-child(3){animation-delay:-.2s}.bj-video-equalizer i:nth-child(4){animation-delay:-.6s}' +
    '.billyjo-video-sound-toggle::after{content:"";position:absolute;width:20px;height:2px;border-radius:999px;background:#ff3b30;box-shadow:0 0 0 1px rgba(255,255,255,.82);transform:rotate(-45deg);transition:opacity .18s ease}' +
    '.billyjo-video-sound-toggle[aria-pressed="true"]::after{opacity:0}' +
    '@keyframes bjVideoSoundEq{0%{transform:scaleY(.38)}100%{transform:scaleY(1)}}' +
    '@media(prefers-reduced-motion:reduce){.bj-video-equalizer i{animation:none}}';
  (document.head || document.documentElement).appendChild(style);

  function enhance() {
    var hero = document.querySelector('.billyjo-video-slide__frame, .billyjo-video-hero');
    var video = hero && hero.querySelector('video.billyjo-video-hero__media, video');
    if (!hero || !video) return false;
    var button = hero.querySelector('.billyjo-video-sound-toggle');
    if (!button) {
      button = document.createElement('button');
      button.type = 'button';
      button.className = 'billyjo-video-sound-toggle';
      button.setAttribute('data-bj-sound-owned', '1');
      hero.appendChild(button);
    }
    if (!button.querySelector('.bj-video-equalizer')) {
      button.innerHTML = '<span class="bj-video-equalizer" aria-hidden="true"><i></i><i></i><i></i><i></i></span>';
    }
    function sync() {
      var soundOn = !video.muted;
      var pressed = soundOn ? 'true' : 'false';
      var label = soundOn ? '영상 소리 끄기' : '영상 소리 켜기';
      if (button.getAttribute('aria-pressed') !== pressed) button.setAttribute('aria-pressed', pressed);
      if (button.getAttribute('aria-label') !== label) button.setAttribute('aria-label', label);
    }
    if (button.getAttribute('data-bj-sound-owned') === '1' && button.getAttribute('data-bj-sound-bound') !== '1') {
      button.setAttribute('data-bj-sound-bound', '1');
      button.addEventListener('click', function () {
        video.muted = !video.muted;
        video.volume = 1;
        sync();
        if (!video.muted) {
          var play = video.play();
          if (play && typeof play.catch === 'function') play.catch(function () { video.muted = true; sync(); });
        }
      });
    }
    if (button.getAttribute('data-bj-sound-sync') !== '1') {
      button.setAttribute('data-bj-sound-sync', '1');
      video.addEventListener('volumechange', sync);
      new MutationObserver(sync).observe(button, { attributes: true, attributeFilter: ['aria-pressed'] });
    }
    sync();
    return true;
  }

  if (!enhance()) {
    var observer = new MutationObserver(function () { if (enhance()) observer.disconnect(); });
    observer.observe(document.documentElement, { childList: true, subtree: true });
    setTimeout(function () { observer.disconnect(); }, 15000);
  }
})();

/* =========================================================================
 * 메인 모바일 히어로 손실방지 배너 교체 (2026-11-10)
 * - 렌탈샵 공통 128만원 배너는 그대로 두고 빌리조에서만 138만원 버전으로 치환한다.
 * - slick clone/지연 렌더에도 동일 자산이 적용되도록 src 변경을 감시한다.
 * ========================================================================= */
(function bjReplaceLossHeroBanner(){
  var OLD_ASSET_ID = '77df802a48d00a519ffb4cc96cdbd8b3';
  var ref = 'main';
  try {
    var scriptSrc = (document.currentScript && document.currentScript.src) || '';
    var match = scriptSrc.match(/billyjo-inject@([^/]+)/);
    if (match && match[1]) ref = match[1];
  } catch (_) { }
  var replacement = 'https://cdn.jsdelivr.net/gh/billyjo-appsilon/billyjo-inject@' + ref + '/images/hero-loss-138manwon.png';

  function isTarget(img){
    if (!img || img.tagName !== 'IMG') return false;
    return [img.getAttribute('src'), img.getAttribute('srcset'), img.getAttribute('ec-data-src')]
      .some(function(value){ return String(value || '').indexOf(OLD_ASSET_ID) !== -1; });
  }

  function replace(img){
    if (!isTarget(img)) return;
    img.onerror = null;
    img.removeAttribute('onerror');
    img.removeAttribute('srcset');
    img.removeAttribute('ec-data-src');
    img.src = replacement;
    img.setAttribute('data-bj-hero-loss-138', '1');
  }

  function scan(root){
    if (!root) return;
    if (root.tagName === 'IMG') replace(root);
    if (root.querySelectorAll) {
      Array.prototype.forEach.call(root.querySelectorAll('img'), replace);
    }
  }

  try {
    var style = document.createElement('style');
    style.id = 'bj-hero-loss-138-style';
    style.textContent = 'img[src*="' + OLD_ASSET_ID + '"]{content:url("' + replacement + '")!important}';
    (document.head || document.documentElement).appendChild(style);
    scan(document);
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', function(){ scan(document); });
    }
    new MutationObserver(function(records){
      records.forEach(function(record){
        if (record.type === 'attributes') replace(record.target);
        Array.prototype.forEach.call(record.addedNodes || [], scan);
      });
    }).observe(document.documentElement, {
      childList: true,
      subtree: true,
      attributes: true,
      attributeFilter: ['src', 'srcset', 'ec-data-src']
    });
    [250, 900, 1800, 3200].forEach(function(delay){
      setTimeout(function(){ scan(document); }, delay);
    });
  } catch (_) { }
})();

/* =========================================================================
 * 렌탈신청 최종 접수 화면 보정 (2026-09-02)
 * - 신청서 상단 빨강 테두리를 브랜드 블루로 통일
 * - 고객메모에는 접수 전 단계에서 수집한 구조화 메모만 주입하고 미입력 제출 방지
 * ========================================================================= */
(function bjRentalOrderFinalStepPatch(){
  var BLUE = '#0838F8';
  var TEMPLATE_MARK = '[추가 필수 입력]';

  function isRentalOrderPage(){
    return /\/html\/dh_order\/rental(?:\/|$)/.test(location.pathname || '');
  }

  function memoArea(){
    return document.getElementById('tx_content') ||
      document.querySelector('textarea[name*="content"],textarea[name*="memo"],textarea[name*="msg"],textarea');
  }

  function addStyle(){
    if (document.getElementById('bj-rental-order-final-style')) return;
    var st = document.createElement('style');
    st.id = 'bj-rental-order-final-style';
    st.textContent = [
      'body.bj-rental-order-page [style*="#ff1818"],body.bj-rental-order-page [style*="#FF1818"],body.bj-rental-order-page [style*="ff1818"],body.bj-rental-order-page [style*="FF1818"]{border-color:' + BLUE + '!important;border-top-color:' + BLUE + '!important;color:' + BLUE + '!important}',
      'body.bj-rental-order-page table,body.bj-rental-order-page .order-field,body.bj-rental-order-page .tbl_order,body.bj-rental-order-page .table_form{border-top-color:' + BLUE + '!important}',
      'body.bj-rental-order-page .bj-rental-required-memo{display:none!important}'
    ].join('');
    (document.head || document.documentElement).appendChild(st);
  }

  function hasUnfilledTemplate(value){
    return value.indexOf('은행 / 예금주 / 계좌번호') >= 0 ||
      value.indexOf('카드사 / 카드번호 / 유효기간 / 명의자') >= 0 ||
      value.indexOf('사용 / 미사용, 신청 카드명') >= 0;
  }

  function hasRequiredPaymentInfo(value){
    return /사은품/.test(value) && /계좌번호/.test(value) && /결제정보/.test(value) &&
      /제휴카드/.test(value) && /(선택 안 함|전월|기준|카드)/.test(value) && /(통장|자동이체|카드)/.test(value) &&
      !hasUnfilledTemplate(value);
  }

  function bindSubmitValidation(area){
    if (!area || area.getAttribute('data-bj-required-payment-bound') === '1') return;
    area.setAttribute('data-bj-required-payment-bound', '1');
    var form = area.closest('form');
    if (!form) return;
    form.addEventListener('submit', function(e){
      var value = area.value || '';
      if (hasRequiredPaymentInfo(value)) return;
      e.preventDefault();
      alert('사은품 받을 계좌번호, 결제정보, 제휴카드 선택값을 먼저 입력해야 접수가 가능합니다.');
      area.focus();
    }, true);
  }

  function patch(){
    if (!isRentalOrderPage()) return;
    document.body.classList.add('bj-rental-order-page');
    addStyle();
    var area = memoArea();
    bindSubmitValidation(area);
  }

  try {
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', patch);
    else patch();
    [300, 900, 1800, 3200].forEach(function(delay){ setTimeout(patch, delay); });
  } catch (_) {}
})();

/* =========================================================================
 * 견적비교 장바구니 인증 (2026-08-11)
 * - shop_cart 의 선택상품/전체상품 렌탈 버튼을 Admin2 견적 계산으로 경유.
 * - 클라이언트는 상품 식별자만 보낸다. 월렌탈료/본사수수료/사은품 금액은 서버 계산값만 신뢰.
 * - Meta Lead 는 여기서 절대 보내지 않는다. 실제 정상 카드/직접접수 생성 후 서버 CAPI만 사용.
 * ========================================================================= */
(function bjQuoteCompareCart(){
  var API = 'https://admin2-api.billyjo.co.kr/v1/quote/calculate';
  var CART_ID_KEY = 'bj_quote_cart_id';
  var PENDING_MEMO_KEY = 'bj_quote_pending_customer_memo';
  var DIRECT_COUPON_KEY = 'bj_direct_offer_quote_context';

  function isCartPage(){
    return /\/html\/dh_order\/shop_cart(?:\/|$)/.test(location.pathname || '');
  }
  function text(el){ return (el && (el.textContent || el.value || el.getAttribute('title')) || '').replace(/\s+/g, ' ').trim(); }
  function digits(v){ return String(v || '').replace(/\D+/g, ''); }
  function won(n){ return '₩' + Number(n || 0).toLocaleString('ko-KR'); }
  function esc(v){
    return String(v == null ? '' : v)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }
  var LAST_QUOTE_ITEMS = [];
  var AFFILIATE_CARD_CATALOG = {
    coway: {
      brandRe: /코웨이|coway/i,
      title: '코웨이 제휴카드',
      cards: [
        { name: '코웨이 신한카드', image: 'https://rentalshop.site/_data/file/af_card/182b6d07e327ec4ea6802affe30a3390.png', minSpend: '30만원', minDiscount: '24,000원', maxDiscount: '30,000원', note: '기본 13,000원 + 추가 11,000원' },
        { name: '코웨이 NH올원카드', image: 'https://rentalshop.site/_data/file/af_card/dc60c7b908a08596fc392301e2e5a3cd.png', minSpend: '30만원', minDiscount: '20,000원', maxDiscount: '40,000원', note: '기본 10,000원 + 추가 10,000원' },
        { name: '코웨이 ICON 우리카드', image: 'https://rentalshop.site/_data/file/af_card/4f0d0ddb454c7ae87ef3d173f854d53a.png', minSpend: '30만원', minDiscount: '24,000원', maxDiscount: '30,000원', note: '프로모션 포함 청구할인' },
        { name: '코웨이 하나카드', image: 'https://rentalshop.site/_data/file/af_card/879840a1c011246281d7a7aad49619c7.png', minSpend: '30만원', minDiscount: '13,000원', maxDiscount: '25,000원', note: '카드 청구할인 기준' },
        { name: '코웨이 IBK카드', image: 'https://rentalshop.site/_data/file/af_card/f0c59a6e6fd053d798b0b80d51644f99.png', minSpend: '30만원', minDiscount: '13,000원', maxDiscount: '23,000원', note: '카드 청구할인 기준' },
        { name: '코웨이 삼성카드', image: 'https://rentalshop.site/_data/file/af_card/644f9c4e000457cfb1b4c5ed8c05e251.png', minSpend: '30만원', minDiscount: '22,000원', maxDiscount: '26,000원', note: '프로모션 신규발급 기준' },
        { name: '코웨이 현대카드', image: 'https://rentalshop.site/_data/file/af_card/884b78202eaaea3e63a88849ea6bc7f4.png', minSpend: '40만원', minDiscount: '25,000원', maxDiscount: '30,000원', note: '기본 8,000원 + 추가 17,000원' },
        { name: '코웨이 KB국민카드2', image: 'https://rentalshop.site/_data/file/af_card/93ed5b48c116687b230ddfa654599ef7.png', minSpend: '40만원', minDiscount: '26,000원', maxDiscount: '30,000원', note: '프로모션 신규발급 기준' }
      ]
    }
  };
  function quoteAffiliateSeed(result){
    var parts = [];
    try {
      (LAST_QUOTE_ITEMS || []).forEach(function(item){
        parts.push(item.supplier, item.productName, item.model);
      });
    } catch(_) {}
    try {
      var rawDirect = sessionStorage.getItem(DIRECT_COUPON_KEY);
      var ctx = rawDirect ? JSON.parse(rawDirect) : null;
      (ctx && ctx.selectedProducts || []).forEach(function(item){
        parts.push(item.supplier, item.name, item.model);
      });
    } catch(_) {}
    parts.push(result && result.supplier, result && result.productName);
    return parts.filter(Boolean).join(' ');
  }
  function affiliateCardSet(result){
    var seed = quoteAffiliateSeed(result);
    var keys = Object.keys(AFFILIATE_CARD_CATALOG);
    for (var i = 0; i < keys.length; i++) {
      var set = AFFILIATE_CARD_CATALOG[keys[i]];
      if (set.brandRe.test(seed)) return set;
    }
    return null;
  }
  function renderAffiliateCard(card, idx){
    return '<button type="button" class="bj-qam-aff-card' + (idx === 0 ? ' on' : '') + '" data-bj-aff-card="' + idx + '">' +
      '<span class="bj-qam-aff-thumb"><img src="' + esc(card.image) + '" alt=""></span>' +
      '<span class="bj-qam-aff-copy"><strong>' + esc(card.name) + '</strong><em>전월 ' + esc(card.minSpend) + ' 기준 <b>월 ' + esc(card.minDiscount) + ' 할인</b> · 최대 ' + esc(card.maxDiscount) + '</em><i>' + esc(card.note) + '</i></span>' +
      '<span class="bj-qam-aff-check">✓</span>' +
    '</button>';
  }
  function openSecretPackage(){
    if (typeof window.bjOpenSecretPackage === 'function') {
      window.bjOpenSecretPackage();
      return;
    }
    if (window.bjPersona) {
      window.bjPersona.open({ style: 'curation', origin: '빈 견적비교함', headerTitle: '시크릿 1:1 패키지' });
    }
  }
  function cartId(){
    try {
      var v = localStorage.getItem(CART_ID_KEY);
      if (!v) {
        v = 'BJQC-' + Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 8).toUpperCase();
        localStorage.setItem(CART_ID_KEY, v);
      }
      return v;
    } catch(_) {
      return 'BJQC-' + Date.now().toString(36);
    }
  }
  function readField(root, names){
    for (var i = 0; i < names.length; i++) {
      var n = names[i];
      var el = root.querySelector('[name="' + n + '"],[name="' + n + '[]"],[id="' + n + '"]');
      if (el && (el.value || el.getAttribute('value'))) return el.value || el.getAttribute('value');
    }
    return '';
  }
  function readAttr(root, attrs){
    for (var i = 0; i < attrs.length; i++) {
      var v = root.getAttribute(attrs[i]);
      if (v) return v;
      var el = root.querySelector('[' + attrs[i] + ']');
      if (el && el.getAttribute(attrs[i])) return el.getAttribute(attrs[i]);
    }
    return '';
  }
  function pickText(root, selectors){
    for (var i = 0; i < selectors.length; i++) {
      var el = root.querySelector(selectors[i]);
      var v = text(el);
      if (v) return v;
    }
    return '';
  }
  function rowSelected(row){
    var checked = row.querySelector('input[type="checkbox"]:checked');
    if (checked) return true;
    var selected = row.querySelector('[aria-selected="true"],.on,.active,.selected');
    return !!selected;
  }
  function candidateRows(){
    var rows = Array.prototype.slice.call(document.querySelectorAll('tr, .cart-list li, .cart_list li, .order_list li, .shop_cart li, .cart__item, .item'));
    return rows.filter(function(row){
      return row.querySelector('input,select') && (
        readField(row, ['public_model_no','prod_no','prodNo','prod_model_no','model_no','goods_no'])
        || /렌탈|월|상품|모델/.test(text(row))
      );
    });
  }
  function itemFromRow(row){
    var productId = readField(row, ['public_model_no','prod_no','prodNo','goods_no','product_id']);
    var model = readField(row, ['prod_model_no','model_no','model','modelCode']);
    var productName = readField(row, ['prod_name','goods_name','product_name','name']);
    if (!productName) {
      productName = pickText(row, ['.name', '.prod_name', '.goods_name', '.cart_tit', 'a[href*="prod_view"]']).slice(0, 200);
    }
    if (!model && productName) {
      var mm = productName.match(/\(([A-Z0-9][A-Z0-9._/-]{2,})\)/i) || productName.match(/\b([A-Z]{1,6}[-_][A-Z0-9._/-]{3,})\b/i);
      if (mm) model = mm[1];
    }
    var supplier = readField(row, ['sup_name','supplier','supplierName','company']) || pickText(row, ['.brand', '.supplier', '.company']);
    var term = readField(row, ['month','contractTerm','term']) || pickText(row, ['.month36', '.month-etc', '[class*="month"]']);
    var price = readField(row, ['price','monthlyFee','monthly_fee']) || readAttr(row, ['mprice', 'data-price', 'data-monthly-fee']);
    if (!productId && !model && !productName) return null;
    return {
      productId: productId || undefined,
      productName: productName || undefined,
      model: model || undefined,
      supplier: supplier || undefined,
      contractTerm: term || undefined,
      price: price || undefined,
      monthlyFee: price || undefined
    };
  }
  function collectItems(mode){
    var rows = candidateRows();
    var selectedOnly = mode === 'selected';
    var items = [];
    var seen = {};
    rows.forEach(function(row){
      if (selectedOnly && !rowSelected(row)) return;
      var item = itemFromRow(row);
      if (!item) return;
      var key = [item.productId || '', item.model || '', item.productName || '', item.contractTerm || ''].join('|');
      if (seen[key]) return;
      seen[key] = true;
      items.push(item);
    });
    if (!items.length && selectedOnly) return collectItems('all');
    return items.slice(0, 20);
  }
  function relabelCartLanguage(){
    Array.prototype.forEach.call(document.querySelectorAll('button,a,span,strong,p,th,caption,h1,h2,h3'), function(el){
      if (!el || el.children.length > 2) return;
      var t = text(el);
      var onclick = el.getAttribute && (el.getAttribute('onclick') || '');
      if (t === '장바구니') el.textContent = /shoporder\(['"]cart['"]\)/.test(onclick) ? '견적비교 담기' : '견적비교함';
      else if (/^장바구니\s*\d+$/.test(t)) {
        var count = t.match(/\d+$/);
        el.innerHTML = '견적비교함' + (count ? '<span class="cart__count">' + count[0] + '</span>' : '');
      }
      else if (t === '장바구니 담긴 상품') el.textContent = '견적비교 담긴 상품';
      else if (t === '장바구니 담기') el.textContent = '견적비교 담기';
      else if (t === '선택상품 렌탈') el.textContent = '선택 제품 견적/신청';
      else if (t === '전체상품 렌탈') el.textContent = '전체 상품 견적/신청';
    });
    Array.prototype.forEach.call(document.querySelectorAll('.bb-btn-cart,.bj-fb-cart'), function(el){
      if (/장바구니/.test(text(el))) el.innerHTML = el.innerHTML.replace(/장바구니/g, '견적비교 담기');
    });
  }
  function enhanceCartCardLayout(){
    if (!isCartPage()) return;
    Array.prototype.forEach.call(document.querySelectorAll('table.cart-list tbody tr, table.order-field.cart-list tbody tr, .cart_list tbody tr, .shop_cart table tbody tr'), function(row){
      var label = text(row);
      if (!label) return;
      row.classList.remove('bj-cart-card-row', 'bj-cart-total-row');
      if (/합계\s*금액|총\s*합계|총\s*상품|전체\s*금액/.test(label)) {
        row.classList.add('bj-cart-total-row');
        return;
      }
      if (row.querySelector('td') && (
        row.querySelector('input[type="checkbox"], img, a[href*="prod_view"], td.prod, .prod, .name, .goods_name, .cart_tit') ||
        /월\s*[\d,]+\s*원|렌탈|상품|모델/.test(label)
      )) {
        row.classList.add('bj-cart-card-row');
        var cells = Array.prototype.slice.call(row.children || []);
        cells.forEach(function(cell){
          cell.classList.remove('bj-cart-check-cell', 'bj-cart-thumb-cell', 'bj-cart-info-cell', 'bj-cart-meta-cell');
        });
        var thumbCell = cells.find(function(cell){ return cell.querySelector && cell.querySelector('img'); });
        var checkCell = cells.find(function(cell){ return cell.querySelector && cell.querySelector('input[type="checkbox"]'); });
        var infoCell = cells.find(function(cell){
          if (!cell || cell === checkCell || cell === thumbCell) return false;
          return cell.matches && cell.matches('td.prod,.prod,.name,.goods_name,.cart_tit');
        }) || cells.find(function(cell){
          if (!cell || cell === checkCell || cell === thumbCell) return false;
          return /렌탈|상품|모델|월\s*[\d,]+\s*원/.test(text(cell));
        }) || thumbCell;
        if (checkCell) checkCell.classList.add('bj-cart-check-cell');
        if (thumbCell) thumbCell.classList.add('bj-cart-thumb-cell');
        if (infoCell) infoCell.classList.add('bj-cart-info-cell');
        cells.forEach(function(cell){
          if (cell !== checkCell && cell !== thumbCell && cell !== infoCell) cell.classList.add('bj-cart-meta-cell');
        });
      }
    });
  }
  function enhanceCartActionButtons(){
    if (!isCartPage()) return;
    Array.prototype.forEach.call(document.querySelectorAll('button,a,input[type="button"],input[type="submit"]'), function(btn){
      var label = text(btn);
      if (!label) return;
      if (/선택상품\s*(삭제|견적서\s*출력)/.test(label)) {
        btn.classList.add('bj-cart-secondary-action');
      }
      if (/선택(?:한\s*상품|\s*제품)\s*견적\s*\/?\s*신청|전체\s*상품\s*견적\s*\/?\s*신청|선택상품\s*렌탈|전체상품\s*렌탈/.test(label)) {
        btn.classList.add('bj-cart-primary-action');
        var parent = btn.parentElement;
        if (parent) parent.classList.add('bj-cart-primary-action-wrap');
      }
    });
  }
  function enhanceCartPageDescription(){
    if (!isCartPage()) return;
    var desc = document.querySelector('.page_desc');
    if (!desc || desc.getAttribute('data-bj-cart-desc') === '1') return;
    desc.setAttribute('data-bj-cart-desc', '1');
    desc.classList.add('bj-cart-page-desc');
    desc.innerHTML =
      '<p><strong>렌탈은 구매가 아니므로, 결제 없이 신청으로 접수됩니다.</strong></p>' +
      '<p>빌리조에서는 별도의 <strong class="bj-cart-desc-blue">회원가입 없이</strong> 렌탈신청이 가능합니다.</p>';
  }
  function ensureEmptyCartCta(){
    if (!isCartPage()) return;
    var existing = document.getElementById('bj-empty-cart-secret-cta');
    if (collectItems('all').length) {
      if (existing) existing.remove();
      return;
    }
    if (existing) return;
    var box = document.createElement('div');
    box.id = 'bj-empty-cart-secret-cta';
    box.className = 'bj-empty-cart-secret';
    box.innerHTML =
      '<div class="bj-empty-cart-secret__icon" aria-hidden="true">' +
        '<svg viewBox="0 0 64 64" focusable="false"><path d="M10 24h34v29H10z" fill="#fff" stroke="#0838f8" stroke-width="3.5" stroke-linejoin="round"/><path d="M8 18h38v10H8zM27 18v35M14 18c0-6 6-9 13 0M40 18c0-6-6-9-13 0" fill="none" stroke="#0838f8" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"/><circle cx="43" cy="41" r="10" fill="#fff" stroke="#0838f8" stroke-width="3.8"/><path d="M50 48l8 8" fill="none" stroke="#0838f8" stroke-width="3.8" stroke-linecap="round"/></svg>' +
      '</div>' +
      '<div class="bj-empty-cart-secret__title">담아둔 제품이 없습니다</div>' +
      '<div class="bj-empty-cart-secret__desc">오늘 적용 가능한 프로모션 제품을 먼저 찾아보세요.</div>' +
      '<button type="button" class="bj-empty-cart-secret__btn">오늘 최대혜택 찾기</button>';
    var anchor = document.querySelector('.page_desc.bj-cart-page-desc,.page_desc');
    var parent = anchor && anchor.parentNode ? anchor.parentNode : (document.querySelector('#container .wide-inner,#container,.contents,.content') || document.body);
    if (anchor && anchor.nextSibling) parent.insertBefore(box, anchor.nextSibling);
    else parent.insertBefore(box, parent.firstChild || null);
    var btn = box.querySelector('.bj-empty-cart-secret__btn');
    if (btn) btn.addEventListener('click', function(e){
      e.preventDefault();
      openSecretPackage();
    });
  }
  function injectMemo(memo){
    var fields = document.querySelectorAll('textarea,input[type="text"]');
    var done = false;
    Array.prototype.forEach.call(fields, function(el){
      if (done) return;
      var name = ((el.name || '') + ' ' + (el.id || '') + ' ' + (el.placeholder || '')).toLowerCase();
      if (!/(memo|content|remark|etc|note|메모|요청|전달)/.test(name)) return;
      var current = el.value || '';
      if (current.indexOf('[빌리조 24시간 혜택 보장번호:') >= 0 || current.indexOf('[빌리조 견적인증:') >= 0) return;
      el.value = (current ? current.replace(/\s+$/,'') + '\n' : '') + memo;
      el.dispatchEvent(new Event('input', { bubbles: true }));
      el.dispatchEvent(new Event('change', { bubbles: true }));
      done = true;
    });
  }
  function savePendingMemo(memo){
    if (!memo) return;
    try { sessionStorage.setItem(PENDING_MEMO_KEY, memo); } catch(_) {}
  }
  function injectPendingMemo(){
    try {
      var memo = sessionStorage.getItem(PENDING_MEMO_KEY);
      if (!memo) return;
      injectMemo(memo);
      if (/\/html\/dh_order\/rental(?:\/|$)/.test(location.pathname || '')) {
        setTimeout(function(){ injectMemo(memo); }, 500);
        setTimeout(function(){ injectMemo(memo); }, 1600);
      }
    } catch(_) {}
  }
  function showQuote(result, continueFn){
    var old = document.getElementById('bj-quote-auth-modal');
    if (old) old.remove();
    var memo = result.customerMemo || '';
    var cardSet = affiliateCardSet(result);
    var affiliateCards = cardSet ? cardSet.cards : [];
    savePendingMemo(memo);
    injectMemo(memo);
    var div = document.createElement('div');
    div.id = 'bj-quote-auth-modal';
    div.innerHTML =
      '<div class="bj-qam-card">' +
        '<button type="button" class="bj-qam-x" aria-label="닫기">×</button>' +
        '<div class="bj-qam-eyebrow">24시간 혜택 견적</div>' +
        '<div class="bj-qam-title">담은 상품 기준 혜택을 확인했어요</div>' +
        '<div class="bj-qam-code">' + (result.quoteTransactionId || '-') + '</div>' +
        '<div class="bj-qam-grid">' +
          '<div><span>예상 사은품 혜택</span><b>' + won(result.gift && result.gift.finalAmount) + '</b></div>' +
          '<div><span>유효기한</span><b>' + (result.expiresAt || '-').replace('T',' ').slice(0,16) + '</b></div>' +
        '</div>' +
        '<div class="bj-qam-note">표시된 금액은 고객 혜택 기준입니다. 최종 지급은 설치 완료 및 상품 조건 확인 후 확정됩니다.</div>' +
        '<div class="bj-qam-form" aria-label="신청 접수 필수 정보">' +
          '<div class="bj-qam-form-title">신청 접수에 필요한 정보를 입력해주세요</div>' +
          '<label>사은품 받을 계좌번호<input type="text" class="bj-qam-input" data-bj-qam-field="giftAccount" placeholder="예: 신한은행 / 홍길동 / 110-123-456789"></label>' +
          '<label>결제정보<select class="bj-qam-input" data-bj-qam-field="payType"><option value="">결제 방법 선택</option><option value="통장 결제">통장 결제</option><option value="카드 결제">카드 결제</option></select></label>' +
          '<label>통장/카드 정보<input type="text" class="bj-qam-input" data-bj-qam-field="payInfo" placeholder="통장: 국민은행 / 홍길동 / 123456-00-123456 또는 카드: 현대카드 / 1234-5678-9012-3456 / 12월 29년 / 홍길동"></label>' +
          '<label>제휴카드 선택</label>' +
          '<div class="bj-qam-aff-seg" data-bj-aff-option="none">' +
            '<button type="button" class="on" data-bj-aff-toggle="none">선택 안 함</button>' +
            '<button type="button" data-bj-aff-toggle="apply">사용/신청</button>' +
          '</div>' +
          '<div class="bj-qam-aff-none">제휴카드 없이 기본 결제정보로 접수됩니다.</div>' +
          '<div class="bj-qam-aff-list" hidden>' +
            '<div class="bj-qam-aff-head"><b>' + esc(cardSet && cardSet.title || '제휴카드') + '</b><span>' + (affiliateCards.length ? '실적 낮은 순' : '상담 확인') + '</span></div>' +
            (affiliateCards.length ? affiliateCards.map(renderAffiliateCard).join('') : '<div class="bj-qam-aff-empty">이 브랜드의 제휴카드 정보는 상담원이 확인 후 안내드립니다.</div>') +
          '</div>' +
          '<div class="bj-qam-error" role="alert"></div>' +
        '</div>' +
        '<button type="button" class="bj-qam-go">신청 접수하기</button>' +
      '</div>';
    document.body.appendChild(div);
    try {
      if (typeof window.BillyjoJourneyTrack === 'function') {
        window.BillyjoJourneyTrack('cart_quote_view', {
          quote_transaction_id: result.quoteTransactionId || '',
          expected_gift_amount: result.gift && result.gift.finalAmount,
          quote_expires_at: result.expiresAt || ''
        });
      }
    } catch(_) {}
    div.querySelector('.bj-qam-x').onclick = function(){ div.remove(); };
    div.addEventListener('click', function(e){ if (e.target === div) div.remove(); });
    var affiliateOption = 'none';
    var selectedAffiliateCard = affiliateCards[0] || null;
    function syncAffiliateUi(){
      var seg = div.querySelector('.bj-qam-aff-seg');
      var noneBox = div.querySelector('.bj-qam-aff-none');
      var list = div.querySelector('.bj-qam-aff-list');
      Array.prototype.forEach.call(div.querySelectorAll('[data-bj-aff-toggle]'), function(btn){
        btn.classList.toggle('on', btn.getAttribute('data-bj-aff-toggle') === affiliateOption);
      });
      if (seg) seg.setAttribute('data-bj-aff-option', affiliateOption);
      if (noneBox) noneBox.hidden = affiliateOption !== 'none';
      if (list) list.hidden = affiliateOption !== 'apply';
      Array.prototype.forEach.call(div.querySelectorAll('.bj-qam-aff-card'), function(btn){
        var idx = Number(btn.getAttribute('data-bj-aff-card') || 0);
        btn.classList.toggle('on', affiliateCards[idx] === selectedAffiliateCard);
      });
    }
    Array.prototype.forEach.call(div.querySelectorAll('[data-bj-aff-toggle]'), function(btn){
      btn.addEventListener('click', function(){
        affiliateOption = btn.getAttribute('data-bj-aff-toggle') || 'none';
        syncAffiliateUi();
      });
    });
    Array.prototype.forEach.call(div.querySelectorAll('.bj-qam-aff-card'), function(btn){
      btn.addEventListener('click', function(){
        var idx = Number(btn.getAttribute('data-bj-aff-card') || 0);
        if (affiliateCards[idx]) selectedAffiliateCard = affiliateCards[idx];
        affiliateOption = 'apply';
        syncAffiliateUi();
      });
    });
    syncAffiliateUi();
    var formStarted = false;
    Array.prototype.forEach.call(div.querySelectorAll('.bj-qam-input'), function(el){
      el.addEventListener('focus', function(){
        if (formStarted) return;
        formStarted = true;
        try {
          if (typeof window.BillyjoJourneyTrack === 'function') {
            window.BillyjoJourneyTrack('cart_quote_form_start', {
              quote_transaction_id: result.quoteTransactionId || '',
              expected_gift_amount: result.gift && result.gift.finalAmount
            });
          }
        } catch(_) {}
      }, { once: true });
    });
    div.querySelector('.bj-qam-go').onclick = function(){
      var giftAccount = (div.querySelector('[data-bj-qam-field="giftAccount"]').value || '').replace(/\s+/g, ' ').trim();
      var payType = (div.querySelector('[data-bj-qam-field="payType"]').value || '').trim();
      var payInfo = (div.querySelector('[data-bj-qam-field="payInfo"]').value || '').replace(/\s+/g, ' ').trim();
      var affiliateCard = affiliateOption === 'apply'
        ? (selectedAffiliateCard ? (selectedAffiliateCard.name + ' / 전월 ' + selectedAffiliateCard.minSpend + ' 기준 월 ' + selectedAffiliateCard.minDiscount + ' 할인') : '사용/신청 희망 - 상담원 카드 확인 필요')
        : '선택 안 함';
      var err = div.querySelector('.bj-qam-error');
      try {
        if (typeof window.BillyjoJourneyTrack === 'function') {
          window.BillyjoJourneyTrack('cart_quote_submit_attempt', {
            quote_transaction_id: result.quoteTransactionId || '',
            expected_gift_amount: result.gift && result.gift.finalAmount,
            payment_type: payType || '',
            affiliate_card_option: affiliateOption,
            affiliate_card_name: selectedAffiliateCard && selectedAffiliateCard.name || ''
          });
        }
      } catch(_) {}
      if (!giftAccount || !payType || !payInfo || (affiliateOption === 'apply' && affiliateCards.length && !selectedAffiliateCard)) {
        if (err) err.textContent = '사은품 받을 계좌번호, 결제정보, 제휴카드 선택값을 모두 입력해야 접수할 수 있습니다.';
        var firstEmpty = Array.prototype.find.call(div.querySelectorAll('.bj-qam-input'), function(el){ return !(el.value || '').trim(); });
        if (firstEmpty) firstEmpty.focus();
        try {
          if (typeof window.BillyjoJourneyTrack === 'function') {
            window.BillyjoJourneyTrack('cart_quote_submit_error', {
              quote_transaction_id: result.quoteTransactionId || '',
              error_type: 'required_field_missing'
            });
          }
        } catch(_) {}
        return;
      }
      var finalMemo = (memo || '').replace(/\s+$/,'') + '\n\n' +
        '[추가 필수 입력]\n' +
        '기존 고객메모의 사은품 고유번호, 금액, 유효기간은 지우지 말고 아래 내용만 추가 입력해주세요.\n' +
        '1. 사은품 받을 계좌번호: ' + giftAccount + '\n' +
        '2. 결제정보: ' + payType + ' / ' + payInfo + '\n' +
        '3. 제휴카드: ' + affiliateCard;
      savePendingMemo(finalMemo);
      injectMemo(finalMemo);
      try {
        if (typeof window.BillyjoJourneyTrack === 'function') {
          window.BillyjoJourneyTrack('cart_quote_form_complete', {
            quote_transaction_id: result.quoteTransactionId || '',
            expected_gift_amount: result.gift && result.gift.finalAmount,
            payment_type: payType,
            affiliate_card_option: affiliateOption,
            affiliate_card_name: selectedAffiliateCard && selectedAffiliateCard.name || ''
          });
        }
      } catch(_) {}
      div.remove();
      continueFn();
    };
  }
  function showQuoteLoading(count){
    var old = document.getElementById('bj-quote-auth-modal');
    if (old) old.remove();
    var div = document.createElement('div');
    div.id = 'bj-quote-auth-modal';
    div.innerHTML =
      '<div class="bj-qam-card">' +
        '<button type="button" class="bj-qam-x" aria-label="닫기">×</button>' +
        '<div class="bj-qam-eyebrow">24시간 혜택 견적</div>' +
        '<div class="bj-qam-loading">' +
          '<span class="bj-qam-spin" aria-hidden="true"></span>' +
          '<div>' +
            '<div class="bj-qam-title">담은 상품 혜택을 계산하고 있어요</div>' +
            '<div class="bj-qam-note">최신 조건으로 예상 사은품 혜택을 확인 중입니다.</div>' +
          '</div>' +
        '</div>' +
        '<div class="bj-qam-grid">' +
          '<div><span>계산 상품</span><b>' + Number(count || 0).toLocaleString('ko-KR') + '개</b></div>' +
          '<div><span>진행 상태</span><b>잠시만 기다려주세요</b></div>' +
        '</div>' +
      '</div>';
    document.body.appendChild(div);
    div.querySelector('.bj-qam-x').onclick = function(){ div.remove(); };
    return { remove: function(){ if (div && div.parentNode) div.remove(); } };
  }
  function injectQuoteStyle(){
    if (document.getElementById('bj-quote-auth-style')) return;
    var st = document.createElement('style');
    st.id = 'bj-quote-auth-style';
    st.textContent =
      '#bj-quote-auth-modal{position:fixed;inset:0;z-index:100002;background:rgba(12,18,32,.62);display:flex;align-items:center;justify-content:center;padding:18px;font-family:Pretendard,Arial,sans-serif}' +
      '.bj-qam-card{width:100%;max-width:430px;max-height:92vh;overflow:auto;background:#fff;border-radius:16px;padding:20px;box-shadow:0 24px 80px rgba(0,0,0,.28);position:relative;color:#172033}' +
      '.bj-qam-x{position:absolute;right:12px;top:12px;width:32px;height:32px;border:0;border-radius:50%;background:#eef3ff;color:#0838f8;font-size:22px;line-height:28px}' +
      '.bj-qam-eyebrow{font-size:11px;font-weight:900;color:#0838f8;margin-bottom:8px}.bj-qam-title{font-size:19px;font-weight:950;line-height:1.25;margin-right:28px}' +
      '.bj-qam-code{margin:13px 0;padding:10px 12px;border-radius:10px;background:#f4f7ff;color:#0838f8;font-weight:950;letter-spacing:.02em}' +
      '.bj-qam-grid{display:grid;grid-template-columns:1fr 1fr;gap:8px}.bj-qam-grid div{border:1px solid #e5ebf5;border-radius:10px;padding:10px}.bj-qam-grid span{display:block;font-size:11px;color:#6b7485;font-weight:800}.bj-qam-grid b{display:block;margin-top:4px;font-size:15px;color:#172033}' +
      '.bj-qam-loading{display:flex;gap:12px;align-items:flex-start;margin:8px 28px 14px 0}.bj-qam-spin{width:24px;height:24px;border-radius:50%;border:3px solid #dbe5ff;border-top-color:#0838f8;flex:0 0 auto;animation:bjQamSpin .72s linear infinite}@keyframes bjQamSpin{to{transform:rotate(360deg)}}' +
      '.bj-qam-memo{display:none}.bj-qam-note{margin-top:10px;font-size:11px;line-height:1.45;color:#737d8e}.bj-qam-form{margin-top:12px;padding:12px;border:1px solid #dce5f5;border-radius:12px;background:#f7faff}.bj-qam-form-title{font-size:13px;font-weight:950;color:#172033;margin-bottom:9px}.bj-qam-form label{display:block;margin-top:9px;font-size:11px;font-weight:900;color:#5f6b7c}.bj-qam-input{display:block;width:100%;box-sizing:border-box;margin-top:5px;border:1px solid #d6deeb;border-radius:9px;background:#fff;color:#172033;font-size:12px;line-height:1.35;padding:10px 10px;outline:none}.bj-qam-input:focus{border-color:#0838f8;box-shadow:0 0 0 3px rgba(8,56,248,.08)}.bj-qam-aff-seg{display:grid;grid-template-columns:1fr 1fr;gap:7px;margin-top:6px}.bj-qam-aff-seg button{min-height:42px;border:1px solid #d6deeb;border-radius:10px;background:#fff;color:#3c4658;font:950 12px/1.2 Pretendard,Arial,sans-serif;letter-spacing:0;cursor:pointer}.bj-qam-aff-seg button.on{border-color:#0838f8;background:#eef3ff;color:#0838f8;box-shadow:0 0 0 3px rgba(8,56,248,.07)}.bj-qam-aff-none{margin-top:10px;padding:10px;border-radius:10px;border:1px solid #e4e9f2;background:#fff;color:#5f6b7c;font-size:11px;line-height:1.45}.bj-qam-aff-list{margin-top:10px;padding-top:10px;border-top:1px dashed #d7deea}.bj-qam-aff-head{display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:7px}.bj-qam-aff-head b{font-size:12px;color:#172033}.bj-qam-aff-head span{flex:0 0 auto;font-size:10px;color:#0838f8;font-weight:900;background:#eef3ff;border-radius:999px;padding:4px 8px}.bj-qam-aff-card{display:grid;grid-template-columns:74px minmax(0,1fr) 22px;gap:10px;align-items:center;width:100%;min-height:80px;margin-top:8px;padding:9px;border:1px solid #dbe3f0;border-radius:12px;background:#fff;text-align:left;cursor:pointer;font-family:Pretendard,Arial,sans-serif}.bj-qam-aff-card.on{border-color:#0838f8;box-shadow:0 0 0 3px rgba(8,56,248,.07)}.bj-qam-aff-thumb{width:74px;height:48px;display:flex;align-items:center;justify-content:center;overflow:hidden;border-radius:9px;background:#f8fafc;box-shadow:0 8px 16px rgba(15,36,72,.12)}.bj-qam-aff-thumb img{display:block;width:100%;height:100%;object-fit:cover;object-position:center}.bj-qam-aff-copy{display:block;min-width:0}.bj-qam-aff-copy strong{display:block;font-size:12px;line-height:1.3;font-weight:950;color:#172033;word-break:keep-all}.bj-qam-aff-copy em{display:block;margin-top:4px;font-style:normal;font-size:11px;line-height:1.35;color:#596579;word-break:keep-all}.bj-qam-aff-copy em b{color:#0838f8;font-weight:950}.bj-qam-aff-copy i{display:block;margin-top:2px;font-style:normal;font-size:10px;line-height:1.3;color:#8a94a6;word-break:keep-all}.bj-qam-aff-check{width:21px;height:21px;border-radius:50%;border:1px solid #cbd5e1;display:grid;place-items:center;color:transparent;font-size:13px;font-weight:950}.bj-qam-aff-card.on .bj-qam-aff-check{border-color:#0838f8;background:#0838f8;color:#fff}.bj-qam-aff-empty{margin-top:8px;padding:10px;border:1px solid #e4e9f2;border-radius:10px;background:#fff;color:#647084;font-size:11px;line-height:1.45}.bj-qam-error{min-height:15px;margin-top:8px;color:#e03131;font-size:11px;font-weight:800;line-height:1.35}.bj-qam-go{width:100%;margin-top:14px;border:0;border-radius:11px;background:#0838f8;color:#fff;font-size:14px;font-weight:950;padding:13px;cursor:pointer}';
    st.textContent +=
      'body.bj-quote-cart-page .cart-list,body.bj-quote-cart-page table.order-field.cart-list,body.bj-quote-cart-page .shop_cart table,body.bj-quote-cart-page .cart_list{border-collapse:separate!important;border-spacing:0 10px!important;border-top:0!important;background:transparent!important}' +
      'body.bj-quote-cart-page .cart-list thead th,body.bj-quote-cart-page table.order-field.cart-list thead th{border-top:0!important;border-bottom:0!important;background:#f3f6fb!important;color:#647084!important;font-weight:900!important}' +
      'body.bj-quote-cart-page .bj-cart-card-row{background:#f7f9fc!important;border-top:0!important;border-bottom:0!important;border-radius:14px!important;box-shadow:0 8px 22px rgba(15,36,72,.06)!important}' +
      'body.bj-quote-cart-page .bj-cart-card-row>td,body.bj-quote-cart-page .bj-cart-card-row>th{background:transparent!important;border-top:1px solid #e3e9f4!important;border-bottom:1px solid #e3e9f4!important;border-left:0!important;border-right:0!important;padding-top:16px!important;padding-bottom:16px!important}' +
      'body.bj-quote-cart-page .bj-cart-card-row>td:first-child,body.bj-quote-cart-page .bj-cart-card-row>th:first-child{border-left:1px solid #e3e9f4!important;border-radius:14px 0 0 14px!important}' +
      'body.bj-quote-cart-page .bj-cart-card-row>td:last-child,body.bj-quote-cart-page .bj-cart-card-row>th:last-child{border-right:1px solid #e3e9f4!important;border-radius:0 14px 14px 0!important}' +
      'body.bj-quote-cart-page .bj-cart-total-row{background:#eef4ff!important;border-top:0!important;border-bottom:0!important;border-radius:14px!important;box-shadow:0 8px 22px rgba(8,56,248,.08)!important}' +
      'body.bj-quote-cart-page .bj-cart-total-row>td,body.bj-quote-cart-page .bj-cart-total-row>th{background:transparent!important;border-top:1px solid #cfdcff!important;border-bottom:1px solid #cfdcff!important;color:#17253a!important;font-weight:900!important;padding-top:14px!important;padding-bottom:14px!important}' +
      'body.bj-quote-cart-page .bj-cart-total-row>td:first-child,body.bj-quote-cart-page .bj-cart-total-row>th:first-child{border-left:1px solid #cfdcff!important;border-radius:14px 0 0 14px!important}' +
      'body.bj-quote-cart-page .bj-cart-total-row>td:last-child,body.bj-quote-cart-page .bj-cart-total-row>th:last-child{border-right:1px solid #cfdcff!important;border-radius:0 14px 14px 0!important}' +
      'body.bj-quote-cart-page table.order-field.cart-list.type2 tr:not(.bj-cart-card-row):not(.bj-cart-total-row),body.bj-quote-cart-page table.order-field.cart-list.type2 tr:not(.bj-cart-card-row):not(.bj-cart-total-row)>th,body.bj-quote-cart-page table.order-field.cart-list.type2 tr:not(.bj-cart-card-row):not(.bj-cart-total-row)>td{border-top-color:#0838f8!important}' +
      'body.bj-quote-cart-page table.order-field.cart-list tr[style*="#dd5119"],body.bj-quote-cart-page table.order-field.cart-list tr[style*="dd5119"],body.bj-quote-cart-page table.order-field.cart-list th[style*="#dd5119"],body.bj-quote-cart-page table.order-field.cart-list th[style*="dd5119"],body.bj-quote-cart-page table.order-field.cart-list td[style*="#dd5119"],body.bj-quote-cart-page table.order-field.cart-list td[style*="dd5119"]{border-color:#0838f8!important;color:#0838f8!important}' +
      'body.bj-quote-cart-page [style*="#ff1818"],body.bj-quote-cart-page [style*="#FF1818"],body.bj-quote-cart-page [style*="dd5119"],body.bj-quote-cart-page [style*="DD5119"]{color:#0838f8!important;border-color:#0838f8!important}' +
      'body.bj-quote-cart-page button.plain.btn_large.c2,body.bj-quote-cart-page input.plain.btn_large.c2{border:0!important;border-radius:12px!important;background:linear-gradient(135deg,#0b8cff 0%,#0869e8 100%)!important;color:#fff!important;box-shadow:0 12px 28px rgba(11,140,255,.2)!important;font-weight:900!important;letter-spacing:-.01em!important;transition:transform .18s ease,box-shadow .18s ease,filter .18s ease!important}' +
      'body.bj-quote-cart-page button.plain.btn_large.c1,body.bj-quote-cart-page input.plain.btn_large.c1{border:0!important;border-radius:12px!important;background:linear-gradient(135deg,#0838f8 0%,#0626c0 100%)!important;color:#fff!important;box-shadow:0 12px 28px rgba(8,56,248,.2)!important;font-weight:900!important;letter-spacing:-.01em!important;transition:transform .18s ease,box-shadow .18s ease,filter .18s ease!important}' +
      'body.bj-quote-cart-page button.plain.btn_large.c2:hover,body.bj-quote-cart-page button.plain.btn_large.c1:hover,body.bj-quote-cart-page input.plain.btn_large.c2:hover,body.bj-quote-cart-page input.plain.btn_large.c1:hover{transform:translateY(-1px)!important;filter:saturate(1.05)!important;box-shadow:0 16px 34px rgba(8,56,248,.25)!important}' +
      'body.bj-quote-cart-page .bj-cart-secondary-action{display:inline-flex!important;align-items:center!important;justify-content:center!important;min-height:38px!important;box-sizing:border-box!important;padding:10px 16px!important;border:1px solid #d9dee8!important;border-radius:10px!important;background:#f3f5f8!important;background-image:none!important;color:#6b7280!important;box-shadow:none!important;font-weight:850!important;line-height:1.2!important;text-decoration:none!important;letter-spacing:0!important;vertical-align:middle!important;transition:background .16s ease,border-color .16s ease,color .16s ease!important}' +
      'body.bj-quote-cart-page .bj-cart-secondary-action:hover{background:#e9edf3!important;border-color:#cbd2dd!important;color:#4b5563!important;transform:none!important;box-shadow:none!important;filter:none!important}' +
      'body.bj-quote-cart-page .bj-cart-primary-action{margin-bottom:16px!important}' +
      'body.bj-quote-cart-page .bj-cart-primary-action-wrap{padding-bottom:16px!important}' +
      'body.bj-quote-cart-page .page_desc.bj-cart-page-desc{margin:0 0 22px!important;padding:17px 20px!important;border:1px solid #dfe7f3!important;border-radius:14px!important;background:#f7f9fc!important;box-shadow:0 8px 22px rgba(15,36,72,.06)!important;color:#445064!important;text-align:left!important}' +
      'body.bj-quote-cart-page .page_desc.bj-cart-page-desc p{margin:0!important;padding:0!important;font-size:15px!important;line-height:1.55!important;color:#445064!important;letter-spacing:0!important}' +
      'body.bj-quote-cart-page .page_desc.bj-cart-page-desc p+p{margin-top:5px!important}' +
      'body.bj-quote-cart-page .page_desc.bj-cart-page-desc strong{font-weight:900!important;color:#17253a!important}' +
      'body.bj-quote-cart-page .page_desc.bj-cart-page-desc .bj-cart-desc-blue{color:#0838f8!important}' +
      'body.bj-quote-cart-page .bj-empty-cart-secret{margin:0 0 22px!important;padding:22px 18px!important;border:1px solid #dfe7f3!important;border-radius:16px!important;background:linear-gradient(180deg,#fbfdff 0%,#f4f7ff 100%)!important;box-shadow:0 10px 26px rgba(15,36,72,.07)!important;text-align:center!important;font-family:Pretendard,Arial,sans-serif!important;color:#17253a!important}' +
      'body.bj-quote-cart-page .bj-empty-cart-secret__icon{width:54px!important;height:54px!important;margin:0 auto 10px!important;display:flex!important;align-items:center!important;justify-content:center!important;background:#fff!important;border:1px solid #dfe7f3!important;border-radius:999px!important}' +
      'body.bj-quote-cart-page .bj-empty-cart-secret__icon svg{width:36px!important;height:36px!important;display:block!important}' +
      'body.bj-quote-cart-page .bj-empty-cart-secret__title{font-size:18px!important;line-height:1.3!important;font-weight:950!important;letter-spacing:0!important;margin:0 0 6px!important}' +
      'body.bj-quote-cart-page .bj-empty-cart-secret__desc{font-size:14px!important;line-height:1.5!important;color:#647084!important;margin:0 0 14px!important;letter-spacing:0!important}' +
      'body.bj-quote-cart-page .bj-empty-cart-secret__btn{appearance:none!important;border:0!important;border-radius:12px!important;background:#0838f8!important;color:#fff!important;min-height:46px!important;padding:0 18px!important;font:950 15px/1 Pretendard,Arial,sans-serif!important;letter-spacing:0!important;box-shadow:0 12px 26px rgba(8,56,248,.22)!important;cursor:pointer!important}' +
      'body.bj-quote-cart-page .new-cs,body.bj-quote-cart-page .m_customer,body.bj-quote-cart-page .cs__top,body.bj-quote-cart-page .bj-fsupport{display:none!important}' +
      'body.bj-quote-cart-page footer.new-footer .footer__info,body.bj-quote-cart-page footer.new-footer .footer__cs{display:none!important}' +
      'body.bj-quote-cart-page .new-qb,body.bj-quote-cart-page .quick,body.bj-quote-cart-page .goTop{display:none!important}' +
      '@media(max-width:768px){body.bj-quote-cart-page button.plain.btn_large.c2,body.bj-quote-cart-page button.plain.btn_large.c1,body.bj-quote-cart-page input.plain.btn_large.c2,body.bj-quote-cart-page input.plain.btn_large.c1{border-radius:10px!important;font-size:15px!important;line-height:1.2!important}body.bj-quote-cart-page .bj-cart-secondary-action{min-height:36px!important;padding:9px 14px!important;border-radius:9px!important;font-size:13px!important}body.bj-quote-cart-page .bj-cart-primary-action{margin-bottom:14px!important}body.bj-quote-cart-page .bj-cart-primary-action-wrap{padding-bottom:14px!important}body.bj-quote-cart-page .page_desc.bj-cart-page-desc{margin-bottom:18px!important;padding:15px 16px!important;border-radius:13px!important}body.bj-quote-cart-page .page_desc.bj-cart-page-desc p{font-size:14px!important;line-height:1.5!important}body.bj-quote-cart-page .bj-cart-card-row{display:grid!important;grid-template-columns:86px minmax(0,1fr)!important;gap:8px 12px!important;margin:0 0 14px!important;padding:13px!important;background:#fff!important;border:1px solid #d9e2f0!important;border-radius:16px!important;box-shadow:0 10px 28px rgba(15,36,72,.12)!important;position:relative!important}body.bj-quote-cart-page .bj-cart-card-row>td,body.bj-quote-cart-page .bj-cart-card-row>th{display:block!important;width:auto!important;border:0!important;border-radius:0!important;padding:0!important;text-align:left!important;background:transparent!important;min-width:0!important}body.bj-quote-cart-page .bj-cart-card-row>td:first-child,body.bj-quote-cart-page .bj-cart-card-row>th:first-child,body.bj-quote-cart-page .bj-cart-card-row>td:last-child,body.bj-quote-cart-page .bj-cart-card-row>th:last-child{border:0!important;border-radius:0!important}body.bj-quote-cart-page .bj-cart-check-cell{position:absolute!important;left:10px!important;top:10px!important;z-index:2!important;width:auto!important;background:rgba(255,255,255,.82)!important;border-radius:8px!important;padding:2px!important}body.bj-quote-cart-page .bj-cart-thumb-cell{grid-column:1!important;grid-row:1 / span 4!important;align-self:start!important}body.bj-quote-cart-page .bj-cart-thumb-cell img{display:block!important;width:82px!important;height:82px!important;max-width:82px!important;box-sizing:border-box!important;object-fit:contain!important;background:#f3f6fb!important;border:1px solid #e2e8f3!important;border-radius:12px!important;padding:6px!important}body.bj-quote-cart-page .bj-cart-thumb-cell.bj-cart-info-cell{grid-column:1 / -1!important;grid-row:auto!important;display:grid!important;grid-template-columns:86px minmax(0,1fr)!important;gap:0 12px!important;align-items:start!important}body.bj-quote-cart-page .bj-cart-thumb-cell.bj-cart-info-cell img{grid-column:1!important;grid-row:1 / span 4!important}body.bj-quote-cart-page .bj-cart-info-cell{grid-column:2!important;grid-row:1!important;font-size:14px!important;font-weight:900!important;line-height:1.35!important;color:#17253a!important}body.bj-quote-cart-page .bj-cart-info-cell a{color:#17253a!important;font-weight:900!important;line-height:1.35!important}body.bj-quote-cart-page .bj-cart-meta-cell{grid-column:2!important;font-size:12px!important;line-height:1.45!important;color:#5f6b7c!important}body.bj-quote-cart-page .bj-cart-card-row:not(:has(.bj-cart-thumb-cell)){grid-template-columns:1fr!important}body.bj-quote-cart-page .bj-cart-card-row:not(:has(.bj-cart-thumb-cell)) .bj-cart-info-cell,body.bj-quote-cart-page .bj-cart-card-row:not(:has(.bj-cart-thumb-cell)) .bj-cart-meta-cell{grid-column:1!important}body.bj-quote-cart-page .bj-cart-total-row{display:block!important;margin:0 0 12px!important;padding:13px!important;background:#eef4ff!important;border:1px solid #cfdcff!important;border-radius:16px!important;box-shadow:0 10px 26px rgba(8,56,248,.1)!important}body.bj-quote-cart-page .bj-cart-total-row>td,body.bj-quote-cart-page .bj-cart-total-row>th{display:block!important;width:auto!important;border:0!important;border-radius:0!important;padding:4px 0!important;text-align:left!important;background:transparent!important}body.bj-quote-cart-page .bj-cart-total-row>td:first-child,body.bj-quote-cart-page .bj-cart-total-row>th:first-child,body.bj-quote-cart-page .bj-cart-total-row>td:last-child,body.bj-quote-cart-page .bj-cart-total-row>th:last-child{border:0!important;border-radius:0!important}}';
    st.textContent +=
      '@media(max-width:768px){body.bj-quote-cart-page .cart-list,body.bj-quote-cart-page table.order-field.cart-list,body.bj-quote-cart-page .shop_cart table,body.bj-quote-cart-page .cart_list{display:block!important;width:100%!important;max-width:100%!important;border-spacing:0!important;box-sizing:border-box!important}body.bj-quote-cart-page .cart-list tbody,body.bj-quote-cart-page table.order-field.cart-list tbody,body.bj-quote-cart-page .shop_cart table tbody,body.bj-quote-cart-page .cart_list tbody{display:block!important;width:100%!important;box-sizing:border-box!important}body.bj-quote-cart-page .bj-cart-card-row{width:calc(100% - 32px)!important;max-width:calc(100% - 32px)!important;box-sizing:border-box!important;margin:0 auto 14px!important;grid-template-columns:96px minmax(0,1fr)!important;gap:7px 12px!important;padding:13px!important;align-items:start!important}body.bj-quote-cart-page .bj-cart-check-cell{left:11px!important;top:11px!important;line-height:1!important}body.bj-quote-cart-page .bj-cart-thumb-cell{width:96px!important;grid-column:1!important;grid-row:1 / span 6!important}body.bj-quote-cart-page .bj-cart-thumb-cell img{width:92px!important;height:92px!important;max-width:92px!important}body.bj-quote-cart-page .bj-cart-info-cell{grid-column:2!important;grid-row:1!important;width:auto!important;min-width:0!important;font-size:14px!important;line-height:1.34!important}body.bj-quote-cart-page .bj-cart-info-cell .name,body.bj-quote-cart-page .bj-cart-info-cell .brand{position:static!important;display:block!important;float:none!important;margin:0!important;padding:0!important;height:auto!important;min-height:0!important;max-height:none!important;line-height:1.34!important;letter-spacing:0!important;white-space:normal!important;word-break:keep-all!important;overflow-wrap:anywhere!important}body.bj-quote-cart-page .bj-cart-info-cell .brand{margin-top:4px!important;font-size:12px!important;color:#5f6b7c!important;font-weight:800!important}body.bj-quote-cart-page .bj-cart-meta-cell{grid-column:2!important;width:auto!important;min-width:0!important;height:auto!important;min-height:18px!important;line-height:1.42!important;margin:2px 0 0!important;padding:0!important;position:relative!important;float:none!important;clear:none!important;white-space:normal!important;word-break:keep-all!important;overflow-wrap:anywhere!important}body.bj-quote-cart-page .bj-cart-meta-cell:before,body.bj-quote-cart-page .bj-cart-meta-cell:after{content:none!important;display:none!important}body.bj-quote-cart-page .bj-cart-meta-cell *{position:static!important;float:none!important;line-height:1.42!important}body.bj-quote-cart-page .bj-cart-secondary-action{white-space:nowrap!important}body.bj-quote-cart-page .bj-cart-primary-action-wrap{display:inline-block!important;width:calc(50% - 8px)!important;box-sizing:border-box!important;margin:0 0 14px!important;padding:0!important}body.bj-quote-cart-page .bj-cart-primary-action-wrap+.bj-cart-primary-action-wrap{margin-left:8px!important}body.bj-quote-cart-page .bj-cart-primary-action{display:flex!important;align-items:center!important;justify-content:center!important;width:100%!important;min-height:46px!important;margin:0!important;padding:0 8px!important;box-sizing:border-box!important;white-space:normal!important;word-break:keep-all!important}body.bj-quote-cart-page .bj-cart-total-row{width:calc(100% - 32px)!important;max-width:calc(100% - 32px)!important;box-sizing:border-box!important;margin:0 auto 12px!important}}';
    st.textContent +=
      '@media(max-width:768px){body.bj-quote-cart-page ul.btn-col2{display:flex!important;align-items:stretch!important;gap:8px!important;width:100%!important;margin:14px 0 16px!important;padding:0!important;box-sizing:border-box!important;list-style:none!important;clear:both!important}body.bj-quote-cart-page ul.btn-col2 .bj-cart-primary-action-wrap{display:block!important;flex:1 1 0!important;width:auto!important;margin:0!important;padding:0!important}body.bj-quote-cart-page ul.btn-col2 .bj-cart-primary-action-wrap+.bj-cart-primary-action-wrap{margin-left:0!important}body.bj-quote-cart-page ul.btn-col2 .bj-cart-primary-action{width:100%!important;min-height:46px!important}body.bj-quote-cart-page .bj-cart-secondary-action{margin-bottom:10px!important}}';
    document.head.appendChild(st);
  }
  function calculateQuote(items, source){
    var directContext = null;
    LAST_QUOTE_ITEMS = (items || []).slice();
    try {
      var rawDirect = sessionStorage.getItem(DIRECT_COUPON_KEY);
      if (rawDirect) directContext = JSON.parse(rawDirect);
    } catch(_) { directContext = null; }
    return fetch(API, {
      method: 'POST',
      credentials: 'omit',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        quoteCartId: cartId(),
        source: source || 'website_cart',
        items: items,
        applyDirectCoupon: !!directContext,
        directOffer: directContext || undefined
      })
    }).then(function(r){
      return r.json().catch(function(){ return {}; }).then(function(b){
        if (!r.ok || !b.ok) throw new Error((b.detail && b.detail.message) || b.message || ('quote HTTP ' + r.status));
        return b;
      });
    });
  }
  function wireRentalButtons(){
    if (!isCartPage()) return;
    document.body.classList.add('bj-quote-cart-page');
    injectQuoteStyle();
    relabelCartLanguage();
    enhanceCartCardLayout();
    enhanceCartActionButtons();
    enhanceCartPageDescription();
    ensureEmptyCartCta();
    setTimeout(enhanceCartCardLayout, 600);
    setTimeout(enhanceCartCardLayout, 1800);
    setTimeout(enhanceCartActionButtons, 600);
    setTimeout(enhanceCartActionButtons, 1800);
    setTimeout(enhanceCartPageDescription, 600);
    setTimeout(ensureEmptyCartCta, 700);
    setTimeout(ensureEmptyCartCta, 1800);
    document.addEventListener('click', function(e){
      var btn = e.target && e.target.closest ? e.target.closest('button,a,input[type="button"],input[type="submit"]') : null;
      if (!btn) return;
      var label = text(btn);
      if (!/(선택상품|선택한 상품|선택 제품|전체상품|전체 상품|렌탈)/.test(label)) return;
      if (!/(렌탈|신청|주문)/.test(label)) return;
      if (btn.getAttribute('data-bj-quote-continue') === '1') {
        btn.removeAttribute('data-bj-quote-continue');
        return;
      }
      var mode = /(선택상품|선택한 상품|선택 제품)/.test(label) ? 'selected' : 'all';
      var items = collectItems(mode);
      e.preventDefault();
      e.stopPropagation();
      if (e.stopImmediatePropagation) e.stopImmediatePropagation();
      if (!items.length) {
        alert('견적을 계산할 상품을 찾지 못했습니다. 상품을 선택하거나 견적비교함에 다시 담아주세요.');
        return;
      }
      var oldLabel = btn.value || btn.textContent;
      if ('value' in btn) btn.value = '견적 계산 중...';
      else btn.textContent = '견적 계산 중...';
      btn.disabled = true;
      var loading = showQuoteLoading(items.length);
      calculateQuote(items, mode === 'selected' ? 'website_cart_selected' : 'website_cart_all').then(function(result){
        showQuote(result, function(){
          btn.setAttribute('data-bj-quote-continue', '1');
          btn.disabled = false;
          if ('value' in btn) btn.value = oldLabel;
          else btn.textContent = oldLabel;
          setTimeout(function(){ btn.click(); }, 20);
        });
      }).catch(function(err){
        if (loading) loading.remove();
        alert('견적 계산에 실패했습니다. 잠시 후 다시 시도해주세요.\n' + (err && err.message ? err.message : ''));
        btn.disabled = false;
        if ('value' in btn) btn.value = oldLabel;
        else btn.textContent = oldLabel;
      });
    }, true);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', wireRentalButtons);
  else wireRentalButtons();
  setTimeout(relabelCartLanguage, 800);
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', injectPendingMemo);
  else injectPendingMemo();
  setTimeout(injectPendingMemo, 800);
  setTimeout(injectPendingMemo, 2200);
})();

;(function billyjoJourneyAnalyticsGlobal(){
  if (window.__bjJourneyAnalyticsSetup) return;
  window.__bjJourneyAnalyticsSetup = true;
  var seen = {};

  function clickIdsFromUrl(url){
    var out = {};
    try {
      var q = new URL(url || location.href, location.href).searchParams;
      ['fbclid','gclid','gbraid','wbraid','dclid','msclkid','ttclid','kclid','NaPm','n_media','n_query','n_rank','n_ad_group','n_ad','n_campaign_type','kmckid','kmctc'].forEach(function(k){
        var v = q.get(k);
        if (v) out[k] = String(v).slice(0, 255);
      });
    } catch(_){}
    return out;
  }
  function platformFromClickIds(ids){
    ids = ids || {};
    if (ids.fbclid) return 'meta';
    if (ids.gclid || ids.gbraid || ids.wbraid || ids.dclid) return 'google';
    if (ids.ttclid) return 'tiktok';
    if (ids.kclid) return 'kakao';
    if (ids.NaPm || ids.n_media || ids.n_query) return 'naver';
    if (ids.msclkid) return 'microsoft';
    if (ids.kmckid || ids.kmctc) return 'karrot';
    return '';
  }
  function platformFromUtm(){
    var source = '';
    try { source = new URLSearchParams(location.search).get('utm_source') || ''; } catch(_){}
    source = source.toLowerCase();
    if (/^(meta|facebook|fb|instagram|ig)$/.test(source)) return 'meta';
    if (/^(google|gads|youtube)$/.test(source)) return 'google';
    if (/^(naver|nv)$/.test(source)) return 'naver';
    if (/^(kakao|kko)$/.test(source)) return 'kakao';
    if (/^(tiktok|tt)$/.test(source)) return 'tiktok';
    if (/^(karrot|daangn|danggeun)$/.test(source)) return 'karrot';
    return '';
  }
  function firstLandingUrl(){
    try {
      var key = 'bj_first_landing_url';
      var existing = sessionStorage.getItem(key);
      if (existing) return existing;
      sessionStorage.setItem(key, location.href);
      return location.href;
    } catch(_){ return location.href; }
  }
  function latestAdClickUrl(){
    try {
      var key = 'bj_latest_ad_click_url';
      var ids = clickIdsFromUrl(location.href);
      var hasUtm = /(?:^|[?&])utm_source=/.test(location.search || '');
      if (Object.keys(ids).length || hasUtm) {
        sessionStorage.setItem(key, location.href);
        return location.href;
      }
      return sessionStorage.getItem(key) || '';
    } catch(_){ return ''; }
  }
  function pageType(){
    var p = location.pathname || '/';
    if (/prod_view/.test(p)) return 'product_detail';
    if (/prod_list/.test(p)) return 'product_list';
    if (p === '/' || p === '') return 'home';
    if (/guide/.test(p)) return 'guide';
    return 'landing';
  }
  function landingId(){
    var p = (location.pathname || '/').replace(/^\/+|\/+$/g, '').replace(/[^\w가-힣-]+/g, '_');
    return p || 'home';
  }
  function productContext(){
    var out = {};
    var prodNo = (location.pathname.match(/prod_view\/(\d+)/) || [])[1] || '';
    var nameEl = document.querySelector('.prod_name b') || document.querySelector('.prod_name');
    if (prodNo) out.product_id = prodNo;
    if (nameEl && nameEl.textContent) out.product_name = nameEl.textContent.replace(/\s+/g, ' ').trim().slice(0, 120);
    return out;
  }
  function eventTier(eventName){
    if (/^(lead_submit_success|consult_scheduled|phone_submit)$/.test(eventName)) return 'conversion';
    if (/^(persona_complete|quote_view|product_pick|coupon_issued|quote_call_click|direct_offer_|cart_quote_form_complete|cart_quote_submit_attempt)/.test(eventName)) return 'high_intent';
    if (/^(lead_start|lead_submit_attempt|cart_quote_form_start|direct_coupon_submit)$/.test(eventName)) return 'intent';
    return 'engagement';
  }
  function isAudienceSignal(eventName){
    return /^(persona_complete|quote_view|product_pick|coupon_issued|quote_call_click|consult_scheduled|direct_offer_|cart_quote_form_complete|cart_quote_submit_attempt)/.test(eventName);
  }
  var SUPPRESSED_LEAD_FUNNEL_EVENTS = {
    lead_start: true,
    form_start: true,
    phone_submit: true,
    lead_submit_attempt: true,
    lead_submit_error: true,
    lead_submit_success: true,
    lead_step1_done: true,
    lead_first_submit_success: true,
    lead_first_skipped: true,
    persona_start: true,
    persona_complete: true,
    persona_bonus_start: true,
    persona_bonus_skipped: true
  };
  function track(eventName, extra){
    if (SUPPRESSED_LEAD_FUNNEL_EVENTS[eventName]) return false;
    try {
      var currentIds = clickIdsFromUrl(location.href);
      var latestIds = clickIdsFromUrl(latestAdClickUrl());
      var landingIds = clickIdsFromUrl(firstLandingUrl());
      var platform = platformFromClickIds(currentIds) || platformFromClickIds(latestIds) || platformFromUtm() || platformFromClickIds(landingIds);
      var payload = {
        event: 'bj_' + eventName,
        analytics_event_name: eventName,
        landing_id: landingId(),
        page_type: pageType(),
        page_location: location.href,
        page_path: location.pathname || '/',
        page_title: document.title || '',
        conversion_platform: platform,
        ad_platform: platform,
        attribution_model: 'last_click_only',
        event_tier: eventTier(eventName),
        audience_signal: isAudienceSignal(eventName),
        micro_event_name: eventName,
        ga_event_name: eventName
      };
      var product = productContext();
      Object.keys(product).forEach(function(k){ payload[k] = product[k]; });
      if (extra) Object.keys(extra).forEach(function(k){
        if (extra[k] !== undefined && extra[k] !== null && extra[k] !== '') payload[k] = extra[k];
      });
      window.dataLayer = window.dataLayer || [];
      window.dataLayer.push(payload);
      if (eventName === 'persona_bonus_completed' && typeof window.gtag === 'function') {
        window.gtag('event', 'persona_bonus_completed', payload);
      }
    } catch(_){}
  }
  window.BillyjoJourneyTrack = track;
  function once(key, eventName, extra){
    if (seen[key]) return;
    seen[key] = true;
    track(eventName, extra);
  }
  function sectionId(el, index){
    var explicit = el.getAttribute('data-bj-section') || el.getAttribute('id') || '';
    if (explicit) return explicit.replace(/[^\w가-힣-]+/g, '_').slice(0, 80);
    var cls = String(el.className || '').split(/\s+/).filter(Boolean)[0] || '';
    return (cls ? cls.replace(/[^\w가-힣-]+/g, '_') : ('section_' + index)).slice(0, 80);
  }
  function setup(){
    once('landing_view', 'landing_view');
    var marks = [25, 50, 75, 90];
    function onScroll(){
      var doc = document.documentElement || document.body;
      var max = Math.max(1, (doc.scrollHeight || 0) - window.innerHeight);
      var pct = Math.min(100, Math.round(((window.scrollY || window.pageYOffset || 0) / max) * 100));
      marks.forEach(function(mark){ if (pct >= mark) once('scroll_' + mark, 'scroll_depth', { scroll_depth: mark }); });
    }
    window.addEventListener('scroll', onScroll, { passive: true });
    setTimeout(onScroll, 600);
    var candidates = Array.prototype.slice.call(document.querySelectorAll('[data-bj-section], section, main > div, body > div, .container, .content, .section, .visual, .main, .service, .review, .faq, .prod_view, .prod_info, .rantal_wrap')).slice(0, 50);
    function markVisibleSections(){
      var vh = window.innerHeight || document.documentElement.clientHeight || 0;
      candidates.forEach(function(el, idx){
        if (!el || !el.getBoundingClientRect) return;
        var rect = el.getBoundingClientRect();
        var height = Math.max(1, rect.height || 1);
        var visible = Math.max(0, Math.min(rect.bottom, vh) - Math.max(rect.top, 0));
        if (visible >= Math.min(height * 0.5, vh * 0.45)) {
          var id = sectionId(el, idx);
          once('section_' + id, 'section_view', { section_id: id, section_order: idx + 1 });
        }
      });
    }
    window.addEventListener('scroll', markVisibleSections, { passive: true });
    setTimeout(markVisibleSections, 900);
    setTimeout(markVisibleSections, 2500);
    if ('IntersectionObserver' in window) {
      var io = new IntersectionObserver(function(entries){
        entries.forEach(function(entry){
          if (!entry.isIntersecting || entry.intersectionRatio < 0.5) return;
          var id = sectionId(entry.target, candidates.indexOf(entry.target));
          once('section_' + id, 'section_view', { section_id: id, section_order: Math.max(0, candidates.indexOf(entry.target)) + 1 });
        });
      }, { threshold: [0.5] });
      candidates.forEach(function(el){ io.observe(el); });
    }
    document.addEventListener('click', function(e){
      var target = e.target && e.target.closest ? e.target.closest('a,button,[role="button"]') : null;
      if (!target) return;
      var text = (target.textContent || target.getAttribute('aria-label') || '').replace(/\s+/g, ' ').trim().slice(0, 80);
      var href = target.getAttribute('href') || '';
      var isTel = /^tel:/i.test(href);
      if (!isTel && !/상담|견적|예약|전화|쿠폰|신청/.test(text)) return;
      track('cta_click', {
        cta_id: (target.getAttribute('data-act') || target.getAttribute('class') || href || text || 'cta').replace(/[^\w가-힣-]+/g, '_').slice(0, 80),
        cta_text: text,
        cta_href_type: isTel ? 'tel' : (href ? 'link' : 'button')
      });
    }, true);
    document.addEventListener('focusin', function(e){
      var t = e.target;
      if (!t || !/^(input|textarea)$/i.test(t.tagName || '')) return;
      var type = String(t.getAttribute('type') || '').toLowerCase();
      var name = String(t.getAttribute('name') || t.getAttribute('class') || '').toLowerCase();
      if (type === 'tel' || /phone|tel|휴대폰|전화/.test(name)) {
        once('lead_start_phone', 'lead_start', { lead_start_method: 'phone_input' });
      }
    }, true);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', setup);
  else setup();
})();

/* v0.7.x: meta LP의 무상담 진입은 메인 첫 화면이 아니라 시크릿 1:1 패키지 폼을 바로 연다. */
(function(){
  'use strict';
  var WIDGET = 'https://admin2.billyjo.co.kr/persona-wizard.js';

  function shouldOpenSecretPackage(){
    try {
      var q = new URLSearchParams(location.search || '');
      return q.get('bj_persona') === '1' || q.get('from') === 'meta_direct_apply';
    } catch (_) {
      return false;
    }
  }
  function shouldOpenDirectApplyOffer(){
    try {
      var q = new URLSearchParams(location.search || '');
      return q.get('bj_direct_apply') === '1' &&
        (/\/html\/dh_prod\/prod_view(?:\/|$)/.test(location.pathname || '') || !!q.get('bj_lp_products'));
    } catch (_) {
      return false;
    }
  }

  function openSecretPackage(){
    var opts = {
      style: 'curation',
      origin: '시크릿 1:1 패키지',
      headerTitle: '시크릿 1:1 패키지'
    };
    function open(){ if (window.bjPersona) window.bjPersona.open(opts); }
    if (window.bjPersona) {
      open();
      return;
    }
    if (window.__bjWizLoading) {
      var tries = 0;
      var t = setInterval(function(){
        tries += 1;
        if (window.bjPersona) { clearInterval(t); open(); }
        else if (tries > 30) clearInterval(t);
      }, 100);
      return;
    }
    window.__bjWizLoading = true;
    var s = document.createElement('script');
    s.src = WIDGET;
    s.onload = open;
    document.head.appendChild(s);
  }

  window.bjOpenSecretPackage = openSecretPackage;

  function openDirectApplyOffer(){
    var tries = 0;
    var done = false;
    function tick(){
      if (done) return;
      tries += 1;
      if (window.__bjDirectOfferOpen && window.__bjDirectOfferOpen()) {
        done = true;
        clearInterval(t);
      } else if (tries > 180) {
        done = true;
        clearInterval(t);
        openSecretPackage();
      }
    }
    var t = setInterval(tick, 40);
    tick();
    if (done) clearInterval(t);
  }

  function init(){
    if (!shouldOpenSecretPackage()) return;
    var direct = shouldOpenDirectApplyOffer();
    if (!direct) {
      var key = 'bj_secret_persona_auto_open:' + location.pathname + location.search;
      try {
        if (sessionStorage.getItem(key)) return;
        sessionStorage.setItem(key, '1');
      } catch (_) {}
    }
    setTimeout(direct ? openDirectApplyOffer : openSecretPackage, direct ? 0 : 500);
  }

  if (shouldOpenDirectApplyOffer()) init();
  else if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();

/* Home application step cards — mobile density fix (2026-08-05).
   Keep the desktop card design, but on mobile make icon + title read as one header row. */
(function bjMobileStepCardHeader(){
  try {
    if (document.getElementById('bj-mobile-step-card-css')) return;
    var css = '@media(max-width:768px){'
      + '.step-card{display:grid!important;grid-template-columns:46px minmax(0,1fr)!important;grid-template-areas:"num num" "icon title" "desc desc"!important;align-items:center!important;text-align:left!important;column-gap:10px!important;row-gap:0!important;padding:18px 18px 17px!important}'
      + '.step-card .step-num{grid-area:num!important;margin:0 0 11px!important;justify-content:flex-start!important;align-items:center!important}'
      + '.step-card .step-icon-wrap{grid-area:icon!important;width:42px!important;height:42px!important;margin:0!important;display:flex!important;align-items:center!important;justify-content:center!important}'
      + '.step-card .step-icon-wrap .bj-lot{width:22px!important;height:22px!important}'
      + '.step-card .step-icon-wrap svg.ico{width:22px!important;height:22px!important}'
      + '.step-card .step-t{grid-area:title!important;margin:0!important;text-align:left!important;font-size:17px!important;line-height:1.25!important;letter-spacing:0!important;min-width:0!important}'
      + '.step-card .step-d{grid-area:desc!important;margin:10px 0 0!important;text-align:left!important;font-size:13.5px!important;line-height:1.58!important;min-width:0!important}'
      + '}'
      + '@media(max-width:360px){.step-card{grid-template-columns:42px minmax(0,1fr)!important;padding:17px 16px 16px!important}.step-card .step-icon-wrap{width:40px!important;height:40px!important}.step-card .step-t{font-size:16px!important}.step-card .step-d{font-size:13px!important}}';
    var style = document.createElement('style');
    style.id = 'bj-mobile-step-card-css';
    style.textContent = css;
    (document.head || document.documentElement).appendChild(style);
  } catch (_) { }
})();

/* Native footer → live1 footer parity.
   The homepage and live1 are two entrances to the same service, so the final
   company/legal block must not change depending on which entrance was used. */
(function bjNativeFooterBrandLockup() {
  'use strict';
  if (window.__bjNativeFooterPartners) return;
  window.__bjNativeFooterPartners = 1;

  var assetBase = (function () {
    try {
      var src = (document.currentScript && document.currentScript.src) || '';
      if (!src) {
        var scripts = document.getElementsByTagName('script');
        for (var i = scripts.length - 1; i >= 0; i--) {
          if (/billyjo-inject(?:@[^/]+)?\/inject(?:\.min)?\.js(?:[?#].*)?$/i.test(scripts[i].src || '')) {
            src = scripts[i].src || '';
            break;
          }
        }
      }
      var match = src.match(/^(https?:\/\/[^/]+\/gh\/billyjo-appsilon\/billyjo-inject)(?:@([^/]+))?\/inject(?:\.min)?\.js(?:[?#].*)?$/i);
      return match ? match[1] + '@' + (match[2] || 'main') + '/' : '';
    } catch (_) { return ''; }
  })();

  function asset(path) {
    return (assetBase || 'https://cdn.jsdelivr.net/gh/billyjo-appsilon/billyjo-inject@main/') + path;
  }

  function ensureStyle() {
    if (document.getElementById('bj-native-footer-partners-css')) return;
    var style = document.createElement('style');
    style.id = 'bj-native-footer-partners-css';
    style.textContent =
      'footer.new-footer{box-sizing:border-box;background:#15171f!important;color:#fff!important;padding:36px 0 96px!important}' +
      'footer.new-footer>:not(.bj-native-partners){display:none!important}' +
      '.bj-native-partners{box-sizing:border-box;width:100%;max-width:1080px;margin:0 auto;padding:0 20px;color:#fff;text-align:left}' +
      '.bj-native-brand{display:block;box-sizing:border-box;height:22px;width:auto;max-width:100%;padding:0;border:0;border-radius:0;background:transparent;box-shadow:none;margin:0 0 16px;object-fit:contain;object-position:left center;filter:brightness(0) invert(1)}' +
      '.bj-native-partner-row{display:flex;justify-content:flex-start;align-items:center;gap:10px;flex-wrap:wrap;margin:0 0 18px}' +
      '.bj-native-partner-card{box-sizing:border-box;width:148px;height:54px;padding:10px 14px;border-radius:12px;background:#fff;border:1px solid rgba(255,255,255,.14);box-shadow:0 10px 24px rgba(0,0,0,.18);display:flex;align-items:center;justify-content:center}' +
      '.bj-native-partner-card img{display:block;width:100%;height:100%;object-fit:contain}' +
      '.bj-native-phone{display:inline-flex;align-items:center;gap:6px;margin:0 0 12px;color:#fff;text-decoration:none;font-size:17px;font-weight:800;line-height:1.55}' +
      '.bj-native-phone svg{display:block;flex:0 0 auto}' +
      '.bj-native-phone-number{font-variant-numeric:tabular-nums;letter-spacing:-.01em}' +
      '.bj-native-row{display:flex;flex-wrap:wrap;gap:4px 14px;font-size:11.5px;color:rgba(255,255,255,.56);line-height:1.7}' +
      '.bj-native-row b,.bj-native-business b{color:rgba(255,255,255,.86);font-weight:600}' +
      '.bj-native-row a,.bj-native-business a,.bj-native-legal a{color:inherit;text-decoration:underline;text-underline-offset:2px}' +
      '.bj-native-business{margin-top:16px;padding-top:15px;border-top:1px solid rgba(255,255,255,.1);font-size:11px;color:rgba(255,255,255,.56);line-height:1.75}' +
      '.bj-native-business p{margin:0}' +
      '.bj-native-business a{color:rgba(255,255,255,.76)}' +
      '.bj-native-legal{margin-top:16px;padding-top:15px;border-top:1px solid rgba(255,255,255,.1);font-size:11px;color:rgba(255,255,255,.4);line-height:1.75}' +
      '@media(min-width:768px){.bj-native-partners{padding-left:32px;padding-right:32px}}' +
      '@media(min-width:940px){footer.new-footer{padding-bottom:40px!important}}' +
      '@media(max-width:420px){.bj-native-partner-row{gap:8px}.bj-native-partner-card{width:min(43vw,148px);height:50px;padding:9px 11px}.bj-native-brand{height:22px;margin-bottom:14px}}';
    (document.head || document.documentElement).appendChild(style);
  }

  function mount() {
    var footer = document.querySelector('footer.new-footer');
    if (!footer) return false;
    ensureStyle();

    var blocks = Array.prototype.slice.call(document.querySelectorAll('.bj-native-partners'));
    var block = blocks.shift() || null;
    blocks.forEach(function (duplicate) {
      if (duplicate.parentNode) duplicate.parentNode.removeChild(duplicate);
    });
    if (!block) {
      block = document.createElement('div');
      block.className = 'bj-native-partners';
    }
    if (block.getAttribute('data-bj-footer-layout') !== 'live1-v1') {
      block.setAttribute('data-bj-footer-layout', 'live1-v1');
      block.setAttribute('aria-label', '빌리조 회사 및 고객센터 정보');
      block.innerHTML =
        '<img class="bj-native-brand" src="' + asset('images/logo/billyjo-ko-transparent-trim.webp') + '" width="183" height="92" alt="빌리조" loading="lazy" decoding="async">' +
        '<div class="bj-native-partner-row" role="list" aria-label="Meta 공식 파트너 로고">' +
          '<div class="bj-native-partner-card bj-native-partner-card--meta" role="listitem"><img src="' + asset('images/meta-business-partner.webp') + '" width="960" height="390" alt="Meta Business Partner" loading="lazy" decoding="async"></div>' +
        '</div>' +
        '<a class="bj-native-phone" href="tel:070-4918-7683">' +
          '<svg viewBox="0 0 24 24" fill="none" width="17" height="17" aria-hidden="true"><path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1 1 .4 1.9.7 2.8a2 2 0 0 1-.5 2.1L8.1 9.9a16 16 0 0 0 6 6l1.3-1.2a2 2 0 0 1 2.1-.5c.9.3 1.8.6 2.8.7a2 2 0 0 1 1.7 2Z" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"></path></svg>' +
          '<span class="bj-native-phone-number">070-4918-7683</span>' +
        '</a>' +
        '<div class="bj-native-row">' +
          '<span><b>상담시간</b> 평일 09:00–18:00</span>' +
          '<span><b>공식몰</b> <a href="https://www.billyjo.co.kr/" target="_blank" rel="noopener noreferrer">https://www.billyjo.co.kr</a></span>' +
        '</div>' +
        '<div class="bj-native-business" aria-label="사업자 정보">' +
          '<p><b>회사명</b> 앱실론코퍼레이션(주) <span aria-hidden="true">|</span> <b>대표</b> 온재현</p>' +
          '<p><b>소재지주소</b> 서울 강남구 역삼로136, 6층(역삼동, 신명빌딩)</p>' +
          '<p><b>전산센터 주소</b> 인천 연수구 송도과학로 56 (송도동, 송도테크노파크 BT센터) 2205호</p>' +
          '<p><b>통신판매신고번호</b> 2021-서울강남-04074</p>' +
          '<p><b>사업자등록번호</b> 810-81-01685 <span aria-hidden="true">·</span> <a href="https://www.ftc.go.kr/info/bizinfo/communicationViewPopup.jsp?wrkr_no=8108101685" target="_blank" rel="noopener noreferrer">사업자등록정보 확인</a></p>' +
        '</div>' +
        '<div class="bj-native-legal">' +
          '표시 금액은 <b>제휴카드 최대 할인 적용 기준</b>이며 카드 전월 실적·약정 기간·제휴사 정책에 따라 달라질 수 있습니다. ' +
          '현금 사은품은 제품·시기별 예상 범위로 실제 지급액과 지급 시점은 상담 시 확정됩니다. ' +
          '브랜드 공식 채널 및 판매처<br>' +
          '© 2026 Billyjo. 공식몰: <a href="https://www.billyjo.co.kr/" target="_blank" rel="noopener noreferrer">https://www.billyjo.co.kr</a>' +
        '</div>';
    }
    Array.prototype.slice.call(footer.querySelectorAll('.cs__sns')).forEach(function (social) {
      var parent = social.parentNode;
      social.remove();
      if (parent && !String(parent.textContent || '').trim() && parent !== footer) parent.remove();
    });
    if (footer.firstElementChild !== block) footer.insertBefore(block, footer.firstChild);
    return true;
  }

  function boot() {
    if (mount()) return;
    var tries = 0;
    var timer = setInterval(function () {
      tries += 1;
      if (mount() || tries > 30) clearInterval(timer);
    }, 300);
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();

/* =========================================================================
 * [가드] 랜딩 최상단 보장 (2026-07-26)
 *   규칙: 모바일/PC 어느 페이지든 "새로 진입(랜딩)"하면 화면 최상단에서 시작해야 한다.
 *   배경: 홈 카테고리 탭의 scrollIntoView가 랜딩 직후 페이지를 중간(≈5200px)으로 점프시킨 사고.
 *         개별 호출부는 고쳤지만, 이후 어떤 모듈이 같은 실수를 해도 사용자 화면이 튀지 않도록 방어.
 *   범위: 진입 후 2.5초 + 사용자가 아직 아무 입력도 안 한 동안에만 0으로 되돌림.
 *   제외: 뒤로가기/새로고침(브라우저 스크롤 복원 존중), #앵커 URL(이동 의도 존중),
 *         사용자 입력(wheel/touch/key/pointer) 발생 이후(직접 스크롤·클릭 이동 존중).
 * ========================================================================= */
(function bjLandingTopGuard() {
  try {
    var navEntry = (window.performance && performance.getEntriesByType && performance.getEntriesByType('navigation')[0]) || null;
    var navType = navEntry ? navEntry.type
      : (window.performance && performance.navigation && performance.navigation.type === 2 ? 'back_forward' : 'navigate');
    if (navType !== 'navigate') return;                       // 복원 내비게이션은 건드리지 않음
    if (location.hash && location.hash.length > 1) return;    // #앵커로 들어온 경우 존중

    var userActed = false;
    var EVENTS = ['wheel', 'touchstart', 'keydown', 'pointerdown', 'mousedown'];
    function markUser() {
      userActed = true;
      EVENTS.forEach(function (ev) { window.removeEventListener(ev, markUser, true); });
    }
    EVENTS.forEach(function (ev) { window.addEventListener(ev, markUser, { passive: true, capture: true }); });

    var until = Date.now() + 2500;
    (function tick() {
      if (userActed || Date.now() > until) { markUser(); return; }
      if (window.scrollY > 0 || window.pageYOffset > 0) window.scrollTo(0, 0);
      requestAnimationFrame(tick);
    })();
  } catch (_) { }
})();

/* v0.7.9: 복수제품 설계 팝업 — admin2 설정 ON일 때만 동작.
   실제 상품/사진/후기/사은품은 admin2 공개 API를 단일 소스로 사용한다. */
(function(){
  if (window.__bjDirectOfferLoaded) return;
  window.__bjDirectOfferLoaded = true;

  var API = window.__bjConsultApiUrl || 'https://admin2-api.billyjo.co.kr';
  var PAGE_KEY = 'direct_offer';
  var BLUE = '#0838f8';
  var STORE_DETAIL = 'https://billyjo.co.kr/html/dh_prod/prod_view/{pid}';
  var LP_IMAGE_BASE = 'https://live.billyjo.co.kr/';
  var DIRECT_COUPON_TITLE = '이번 달 특가 프로모션 렌탈 결합 시 추가 사은품 혜택 제공';
  function directOfferAsset(path){
    var ref = 'main';
    try {
      var src = (document.currentScript && document.currentScript.src) || '';
      var m = src.match(/billyjo-inject@([^/]+)/);
      if (m && m[1]) ref = m[1];
    } catch(_) {}
    return 'https://cdn.jsdelivr.net/gh/billyjo-appsilon/billyjo-inject@' + ref + '/' + String(path || '').replace(/^\/+/, '');
  }
  var DIRECT_HERO_BANNER_DESKTOP_URL = directOfferAsset('images/direct-offer-top-banner-desktop.jpg');
  var DIRECT_HERO_BANNER_MOBILE_URL = directOfferAsset('images/direct-offer-top-banner-mobile.jpg');
  var DIRECT_QUOTE_CONTEXT_KEY = 'bj_direct_offer_quote_context';
  var DIRECT_FAB_CLOSED_KEY = 'bj_direct_offer_fab_closed';
  var DIRECT_WEEKLY_COUPON_KEY = 'bj_direct_offer_weekly_coupon_v1';
  var DIRECT_REVIEW_COUNT_OVERRIDES = {
    '24578': 429
  };
  var state = {
    cfg: null,
    cats: [],
    selected: {},
    current: null,
    reviews: {},
    offerId: null,
    opened: false,
    pendingProceed: null,
    pendingOpen: false,
    countdownUntil: null,
    active: false,
    ready: false,
    couponTimer: null,
    trackedCouponView: false
  };

  function esc(s){ return String(s == null ? '' : s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;'); }
  function directOfferTrack(eventName, extra){
    try {
      extra = extra || {};
      if (!extra.offer_id && state.offerId) extra.offer_id = state.offerId;
      if (state.current) {
        extra.current_product_id = extra.current_product_id || state.current.prodNo || '';
        extra.current_product_name = extra.current_product_name || state.current.name || state.current.model || '';
      }
      extra.selected_product_count = extra.selected_product_count || selectedList().filter(hasGiftAmount).length;
      if (typeof window.BillyjoJourneyTrack === 'function') {
        window.BillyjoJourneyTrack(eventName, extra);
      } else {
        window.dataLayer = window.dataLayer || [];
        window.dataLayer.push(Object.assign({
          event: 'bj_' + eventName,
          analytics_event_name: eventName,
          micro_event_name: eventName,
          ga_event_name: eventName,
          event_tier: /^direct_offer_submit_success$/.test(eventName) ? 'high_intent' : 'intent',
          audience_signal: true,
          page_location: location.href,
          page_path: location.pathname || '/'
        }, extra));
      }
    } catch(_) {}
  }
  function directCouponTitleHtml(text){
    var value = String(text || DIRECT_COUPON_TITLE)
      .replace(/다이렉트 10,000쿠폰 발급 중/g, DIRECT_COUPON_TITLE)
      .replace(/다이렉트 10,000pt 추가 쿠폰 발급 완료\(지금 신청 시 적용\)/g, DIRECT_COUPON_TITLE)
      .replace(/다이렉트 15,000pt 추가 쿠폰 발급 완료\(지금 신청 시 적용\)/g, DIRECT_COUPON_TITLE)
      .replace(/결합 상품 추가/g, DIRECT_COUPON_TITLE)
      .replace(/선택 상품 기준\\n추가 혜택을 준비 중입니다/g, DIRECT_COUPON_TITLE)
      .replace(/선택 상품 기준\n추가 혜택을 준비 중입니다/g, DIRECT_COUPON_TITLE);
    var m = value.match(/^(.*?)(\([^)]*\))$/);
    if (!m) return esc(value);
    return esc(m[1]) + '<span class="bj-do-h-sub">' + esc(m[2]) + '</span>';
  }
  function won(n){ n = Math.max(0, Math.round(Number(n) || 0)); return n.toLocaleString('ko-KR') + '원'; }
  function pad(n){ return String(n).padStart(2, '0'); }
  function nowTime(){ var d = new Date(); return pad(d.getHours()) + ':' + pad(d.getMinutes()) + ':' + pad(d.getSeconds()); }
  function fmtDate(d){ return String(d.getFullYear()).slice(2) + '.' + pad(d.getMonth()+1) + '.' + pad(d.getDate()) + ' ' + pad(d.getHours()) + ':' + pad(d.getMinutes()); }
  function money70(p){
    /* maxGift from Admin2 is already the customer-facing maximum gift amount.
       Do not apply the direct-offer rate a second time, or 70% max becomes 49%. */
    return Math.max(0, Math.floor((Number(p && p.maxGift) || 0) / 1000) * 1000);
  }
  function hasGiftAmount(p){
    return money70(p) > 0;
  }
  function giftRange(p){
    var high = money70(p);
    return { low: Math.max(0, Math.round(high * 0.85)), high: high };
  }
  function giftLabel(p, current){
    var range = giftRange(p);
    return (current ? '예상 사은품 ' : '결합 사은품 ') + won(range.low) + ' ~ ' + won(range.high);
  }
  function getProdNo(){
    var m = location.pathname.match(/(?:prod_view|rental\/d)\/(\d+)/);
    if (m) return m[1];
    if (isDirectApplyQuery()) return null;
    var link = document.querySelector('a[href*="prod_view/"]');
    var lm = link && link.href && link.href.match(/prod_view\/(\d+)/);
    return lm ? lm[1] : null;
  }
  function pageProductName(){
    var el = document.querySelector('.prod_name b') || document.querySelector('.prod_name') || document.querySelector('h1');
    var name = el && el.textContent ? el.textContent.replace(/\s+/g, ' ').trim() : '';
    if (name && !/렌탈신청|빌리조/i.test(name)) return name;
    var cells = document.querySelectorAll('.cart-list tbody td, table.order-field.cart-list tbody td');
    for (var i = 0; i < cells.length; i++){
      var t = (cells[i].textContent || '').replace(/\s+/g, ' ').trim();
      if (t && t.length >= 6 && !/렌탈기간|월 렌탈료|카드할인가|수량/.test(t)) return t;
    }
    return '';
  }
  function pageProductImage(){
    var img = document.querySelector('.prod_view_top img[src*="goodsImages"]') ||
              document.querySelector('.prod_img img') ||
              document.querySelector('.cart-list tbody img[src*="goodsImages"]') ||
              document.querySelector('meta[property="og:image"]');
    return img ? (img.getAttribute('content') || img.getAttribute('src')) : '';
  }
  var LP_TOKEN_NAMES = {
    p1: '쿠쿠 얼음냉온정수기 CP-AQS100EWH',
    p2: 'SK MEGA ICE 얼음정수기 WPUIAC606',
    p3: '코웨이 얼음냉온정수기 CHPI-7400N',
    p4: '코웨이 얼음냉온정수기 CHPI-620L',
    p5: '청호나이스 얼음냉온정수기 WI-36C90620N',
    p6: '코웨이 얼음냉온정수기 CHPI-5801L',
    p7: '코웨이 냉온정수기 CHP-6340L',
    p8: '코웨이 냉온정수기 CHP-7212N',
    p9: 'LG 냉온정수기 WU923A',
    p10: '청호나이스 냉온정수기 WP-30S50010N',
    p11: 'SK매직 냉온정수기 WPU-B610F',
    p12: 'LG 퓨리케어 AI 오브제컬렉션 냉동얼음정수기 WD724R',
    p13: '삼성 냉정수기 RWP54220BF',
    p14: 'SK매직 얼음냉온정수기 WPU-IC110F',
    p15: '코웨이 정수전용 P-6320L',
    p16: '쿠쿠 냉온정수기 CP-W602HW',
    x1: 'LG 공기청정기 48평형 AS480BWFA',
    x2: '코웨이 노블 공기청정기 AP-3021D',
    x3: '청호나이스 하이마운틴 공기청정기 AP-40H8220',
    x4: '삼성 공기청정기 30평형 AP90H10163EDD',
    x5: '코웨이 더 매너 비데 플러스 BAS51-A',
    x6: '웰스 자동살균 비데 BM750',
    x7: 'SK매직 항균 비데 BID096',
    x8: '쿠쿠 트리플케어8 비데 CBT-QSB1041W',
    x9: 'LG 휘센 오브제컬렉션 제습기 20L DQ205PEGA',
    x10: '코웨이 인버터 제습기 23L AD-2325C'
  };
  var LP_MODEL_PRODUCTS = {
    'CP-AQS100EWH': '32918',
    'WPUIAC606': '33728',
    'CHPI-7400N': '24578',
    'CHPI-620L': '1792',
    'WI-36C90620N': '15644',
    'CHPI-5801L': '3209',
    'CHP-6340L': '16116',
    'CHP-7212N': '27062',
    'WU923A': '18055',
    'WP-30S50010N': '11303',
    'WPU-B610F': '3061',
    'WD724R': '35200',
    'RWP54220BF': '14413',
    'WPU-IC110F': '33070',
    'P-6320L': '4358',
    'CP-W602HW': '10042',
    'AS480BWFA': '5685',
    'AP-3021D': '7606',
    'AP-40H8220': '26871',
    'AP90H10163EDD': '32272',
    'BAS51-A': '32985',
    'BM750': '24063',
    'BID096': '1400',
    'CBT-QSB1041W': '20404',
    'DQ205PEGA': '32923',
    'AD-2325C': '27792'
  };
  var LP_MODEL_IMAGES = {
    'CP-AQS100EWH': 'images/정수기/CP-AQS100EWH/1.png',
    'WPUIAC606': 'images/정수기/WPUIAC606/1.gif',
    'CHPI-7400N': 'images/정수기/CHPI-7400N/1.png',
    'CHPI-620L': 'images/정수기/CHPI-620L/1.jpg',
    'WI-36C90620N': 'images/정수기/WI-36C90620N/1.png',
    'CHPI-5801L': 'images/정수기/CHPI-5801L/1.jpg',
    'CHP-6340L': 'images/정수기/CHP-6340L/1.png',
    'CHP-7212N': 'images/정수기/CHP-7212N/1.png',
    'WU923A': 'images/정수기/WU923A/1.png',
    'WP-30S50010N': 'images/정수기/WP-30S50010N/1.jpg',
    'WPU-B610F': 'images/정수기/WPU-B610F/1.jpg',
    'WD724R': 'images/정수기/WD724R/1.gif',
    'RWP54220BF': 'images/정수기/RWP54220BF/1.png',
    'WPU-IC110F': 'images/정수기/WPU-IC110F/1.png',
    'P-6320L': 'images/정수기/P-6320L/1.jpg',
    'CP-W602HW': 'images/정수기/CP-W602HW/1.png',
    'AS480BWFA': 'images/공기청정기/AS480BWFA/1.jpg',
    'AP-3021D': 'images/공기청정기/AP-3021D/1.jpg',
    'AP-40H8220': 'images/공기청정기/AP-40H8220/1.png',
    'AP90H10163EDD': 'images/공기청정기/AP90H10163EDD/1.png',
    'BAS51-A': 'images/비데/BAS51-A/1.png',
    'BM750': 'images/비데/BM750/1.png',
    'BID096': 'images/비데/BID096/1.jpg',
    'CBT-QSB1041W': 'images/비데/CBT-QSB1041W/1.jpg',
    'DQ205PEGA': 'images/제습기/DQ205PEGA/1.png',
    'AD-2325C': 'images/제습기/AD-2325C/1.jpg'
  };
  var LP_MODEL_NAMES = {
    'CP-AQS100EWH': '쿠쿠 얼음냉온정수기 CP-AQS100EWH',
    'WPUIAC606': 'SK MEGA ICE 얼음정수기 WPUIAC606',
    'CHPI-7400N': '코웨이 얼음냉온정수기 CHPI-7400N',
    'CHPI-620L': '코웨이 얼음냉온정수기 CHPI-620L',
    'WI-36C90620N': '청호나이스 얼음냉온정수기 WI-36C90620N',
    'CHPI-5801L': '코웨이 얼음냉온정수기 CHPI-5801L',
    'CHP-6340L': '코웨이 냉온정수기 CHP-6340L',
    'CHP-7212N': '코웨이 냉온정수기 CHP-7212N',
    'WU923A': 'LG 냉온정수기 WU923A',
    'WP-30S50010N': '청호나이스 냉온정수기 WP-30S50010N',
    'WPU-B610F': 'SK매직 냉온정수기 WPU-B610F',
    'WD724R': 'LG 퓨리케어 AI 오브제컬렉션 냉동얼음정수기 WD724R',
    'RWP54220BF': '삼성 냉정수기 RWP54220BF',
    'WPU-IC110F': 'SK매직 얼음냉온정수기 WPU-IC110F',
    'P-6320L': '코웨이 정수전용 P-6320L',
    'CP-W602HW': '쿠쿠 냉온정수기 CP-W602HW',
    'AS480BWFA': 'LG 공기청정기 48평형 AS480BWFA',
    'AP-3021D': '코웨이 노블 공기청정기 AP-3021D',
    'AP-40H8220': '청호나이스 하이마운틴 공기청정기 AP-40H8220',
    'AP90H10163EDD': '삼성 공기청정기 30평형 AP90H10163EDD',
    'BAS51-A': '코웨이 더 매너 비데 플러스 BAS51-A',
    'BM750': '웰스 자동살균 비데 BM750',
    'BID096': 'SK매직 항균 비데 BID096',
    'CBT-QSB1041W': '쿠쿠 트리플케어8 비데 CBT-QSB1041W',
    'DQ205PEGA': 'LG 휘센 오브제컬렉션 제습기 20L DQ205PEGA',
    'AD-2325C': '코웨이 인버터 제습기 23L AD-2325C'
  };
  function lpImageUrl(model){
    var path = model && LP_MODEL_IMAGES[model];
    return path ? encodeURI(LP_IMAGE_BASE + path) : '';
  }
  function lpModelCode(text){
    var m = String(text || '').match(/[A-Z0-9][A-Z0-9()\/-]{3,}$/);
    return m ? m[0] : '';
  }
  function hydrateLpProduct(product, token){
    if (!product) return product;
    var model = lpModelCode(product.model) || lpModelCode(product.name) || lpModelCode(token);
    var prodNo = model && LP_MODEL_PRODUCTS[model];
    if (prodNo && !product.prodNo) product.prodNo = prodNo;
    if (prodNo && !product.detailUrl) product.detailUrl = STORE_DETAIL.replace('{pid}', prodNo);
    if (model && LP_MODEL_NAMES[model] && (!product.name || product.name === token || product.name === model)) product.name = LP_MODEL_NAMES[model];
    if (model && LP_MODEL_NAMES[model] && (!product.category || product.category === '현재 상품')) product.category = inferCategory(LP_MODEL_NAMES[model]);
    if (model && LP_MODEL_IMAGES[model]) product.image = lpImageUrl(model);
    if (model && (!product.model || /^lp-direct-/.test(String(product.model)))) product.model = model;
    return product;
  }
  function lpTokens(){
    try {
      var raw = new URLSearchParams(location.search || '').get('bj_lp_products') || '';
      return raw.split(',').map(function(s){
        var token = decodeURIComponent(String(s || '').replace(/\+/g, ' ')).trim();
        return LP_TOKEN_NAMES[token] || token;
      }).filter(Boolean).slice(0, 8);
    } catch(_) { return []; }
  }
  function norm(s){ return String(s || '').toLowerCase().replace(/\s+/g, '').replace(/[()·_\-]/g, ''); }
  function isDirectApplyQuery(){
    try { return new URLSearchParams(location.search || '').get('bj_direct_apply') === '1'; }
    catch(_) { return false; }
  }
  function inferCategory(name){
    name = String(name || '');
    var pairs = [
      ['정수기','정수기'], ['공기청정','공기청정기'], ['제습','제습기'], ['비데','비데'],
      ['매트리스','매트리스'], ['안마','안마의자'], ['에어컨','에어컨'], ['건조기','건조기'],
      ['세탁','세탁기'], ['청소기','청소기'], ['냉장','냉장고'], ['TV','TV']
    ];
    for (var i = 0; i < pairs.length; i++) if (name.indexOf(pairs[i][0]) >= 0) return pairs[i][1];
    return '현재 상품';
  }
  function fetchJson(url, opts){
    return fetch(url, opts || {}).then(function(r){ if (!r.ok) throw new Error('HTTP ' + r.status); return r.json(); });
  }
  function loadCfg(){
    return fetchJson(API + '/v1/landing/' + PAGE_KEY).then(function(j){
      var cfg = (j && j.config) || {};
      var d = cfg.directOffer || {};
      if (!cfg.enabled && !d.enabled) return null;
      cfg.directOffer = Object.assign({
        enabled: false,
        showTopBar: true,
        showActivity: true,
        countdownMinutes: 15,
        activityMinSeconds: 40,
        activityMaxSeconds: 70,
        activityLookbackHours: 48,
        customerGiftRate: 0.7,
        autoOpen: false,
        openDelaySeconds: 2
      }, d);
      return cfg;
    }).catch(function(){ return null; });
  }
  function loadProducts(){
    var per = Math.max(1, Math.min(8, (state.cfg && state.cfg.perCategory) || 3));
    return fetchJson(API + '/v1/packages/popular?page=' + encodeURIComponent(PAGE_KEY) + '&per=' + per + '&sort=popular')
      .then(function(j){ return (j && j.categories) || []; })
      .catch(function(){ return []; });
  }
  function loadCurrentProduct(){
    var prodNo = getProdNo();
    if (!prodNo) return Promise.resolve(null);
    var benefits = fetchJson(API + '/v1/packages/product/' + encodeURIComponent(prodNo))
      .then(function(j){ return j && j.product ? j.product : null; })
      .catch(function(){ return null; });
    var owned = fetchJson(API + '/v1/products/catalog/' + encodeURIComponent(prodNo))
      .then(function(j){ return j && j.product ? j.product : null; })
      .catch(function(){ return null; });
    return Promise.all([benefits, owned]).then(function(parts){
      var base = parts[0] || {};
      var product = parts[1];
      if (!product) return parts[0];
      return Object.assign(base, {
        prodNo: product.prodNo || prodNo,
        model: product.modelCode || base.model,
        name: product.name || base.name,
        brand: product.brand || base.brand,
        category: product.category || base.category,
        image: product.imageUrl || base.image,
        imageSource: product.imageSource || 'bizcare_fallback',
        offers: product.offers || []
      });
    });
  }
  function replacePrimaryProductImages(product){
    if (!product || product.imageSource !== 'billyjo' || !product.image) return;
    if (location.pathname.indexOf('/prod_view/') === -1) return;
    var selector = '.prod_img_big img, .prod_img_small img, .prod_img_m img';
    var apply = function(){
      document.querySelectorAll(selector).forEach(function(img){
        if (img.src === product.image) return;
        img.src = product.image;
        img.removeAttribute('srcset');
        img.setAttribute('data-bj-owned-image', '1');
      });
    };
    apply();
    // The native gallery initializes asynchronously and can clone its first
    // slide after our API resolves. Re-apply briefly, then leave the DOM alone.
    var attempts = 0;
    var timer = setInterval(function(){
      apply();
      attempts += 1;
      if (attempts >= 20) clearInterval(timer);
    }, 250);
  }
  function loadOneReview(p){
    if (!p || !p.model || state.reviews[p.model]) return Promise.resolve(state.reviews[p && p.model]);
    return fetchJson(API + '/v1/reviews?model=' + encodeURIComponent(p.model) + '&limit=1')
      .then(function(j){
        var item = j && j.items && j.items[0];
        state.reviews[p.model] = item ? item.text : '';
        return state.reviews[p.model];
      })
      .catch(function(){ state.reviews[p.model] = ''; return ''; });
  }
  function allProducts(){
    var out = [];
    (state.cats || []).forEach(function(c){ (c.products || []).forEach(function(p){ out.push(p); }); });
    return out;
  }
  function findCurrent(apiProduct){
    if (apiProduct && apiProduct.model) return apiProduct;
    var prodNo = getProdNo();
    var found = null;
    (state.cats || []).forEach(function(c){
      (c.products || []).forEach(function(p){
        if (prodNo && String(p.prodNo) === String(prodNo)) found = p;
      });
    });
    if (found) return found;
    var name = pageProductName();
    if (!name) return null;
    return {
      model: 'current-' + (prodNo || Date.now()),
      prodNo: prodNo,
      name: name,
      brand: '',
      category: inferCategory(name),
      image: pageProductImage(),
      maxGift: 0,
      reviewCount: 0,
      avgStars: null,
      detailUrl: prodNo ? STORE_DETAIL.replace('{pid}', prodNo) : location.href
    };
  }
  function ensureCurrentSelected(apiProduct){
    state.current = findCurrent(apiProduct);
    if (state.current && state.current.model) state.selected[state.current.model] = state.current;
  }
  function ensureLpSelected(){
    var tokens = lpTokens();
    if (!tokens.length) return;
    var products = allProducts();
    var firstLp = null;
    tokens.forEach(function(token, idx){
      var nt = norm(token);
      var found = null;
      if (state.current && (
        String(state.current.prodNo || '') === token ||
        norm(state.current.name).indexOf(nt) >= 0 || nt.indexOf(norm(state.current.name)) >= 0 ||
        norm(state.current.model).indexOf(nt) >= 0 || nt.indexOf(norm(state.current.model)) >= 0
      )) {
        found = state.current;
      }
      found = found || products.filter(function(p){
        return String(p.prodNo || '') === token ||
          norm(p.name).indexOf(nt) >= 0 || nt.indexOf(norm(p.name)) >= 0 ||
          norm(p.model).indexOf(nt) >= 0 || nt.indexOf(norm(p.model)) >= 0;
      })[0];
      if (!found) {
        found = {
          model: 'lp-direct-' + idx + '-' + nt.slice(0, 24),
          prodNo: '',
          name: token,
          brand: '',
          category: inferCategory(token),
          image: '',
          maxGift: 0,
          reviewCount: 0,
          avgStars: null,
          detailUrl: ''
        };
      }
      found = hydrateLpProduct(found, token);
      if (found && found.model) state.selected[found.model] = found;
      if (!firstLp && found) firstLp = found;
    });
    if (firstLp) state.current = firstLp;
  }
  function selectedList(){
    return Object.keys(state.selected).map(function(k){ return state.selected[k]; }).filter(Boolean);
  }
  function createOfferId(){
    var d = new Date(), pid = getProdNo() || '000000';
    return 'BJ' + String(d.getFullYear()).slice(2) + pad(d.getMonth()+1) + pad(d.getDate()) + '-' +
      pad(d.getHours()) + pad(d.getMinutes()) + pad(d.getSeconds()) + '-' + pid;
  }
  function injectStyles(){
    if (document.getElementById('bj-direct-offer-style')) return;
    var s = document.createElement('style'); s.id = 'bj-direct-offer-style';
    s.textContent =
      '#bj-do-topbar{position:relative;z-index:10;background:'+BLUE+';color:#fff;font-family:Pretendard,Arial,sans-serif;font-size:12px;line-height:1.2;box-shadow:0 2px 10px rgba(0,0,0,.16)}' +
      '#bj-do-topbar .bj-do-topin{max-width:1180px;margin:0 auto;padding:7px 14px;display:flex;gap:8px;align-items:center;justify-content:center;white-space:nowrap;overflow:hidden}' +
      '#bj-do-topbar .bj-do-social{display:inline-flex;align-items:center;gap:5px;border:1px solid rgba(255,255,255,.24);background:rgba(255,255,255,.13);border-radius:999px;padding:5px 9px;font-weight:850;letter-spacing:0}' +
      '#bj-do-topbar b{font-weight:950}.bj-do-dot{width:8px;height:8px;border-radius:50%;background:#22c55e;box-shadow:0 0 0 4px rgba(34,197,94,.18),0 0 13px rgba(34,197,94,.9);display:inline-block;margin-right:2px;vertical-align:-1px}' +
      '#bj-do-fab{position:fixed;left:18px;top:50%;transform:translateY(-50%);z-index:99998;border:1.5px solid rgba(8,56,248,.72);border-radius:999px;background:#fff;color:'+BLUE+';font:900 12.5px Pretendard,Arial,sans-serif;padding:10px 38px 10px 12px;box-shadow:0 0 0 5px rgba(8,56,248,.08),0 0 24px rgba(8,56,248,.28),0 12px 30px rgba(15,32,70,.13);cursor:pointer;display:inline-flex;align-items:center;gap:7px;max-width:154px;line-height:1.15;text-align:left;white-space:normal}' +
      '#bj-do-fab .bj-do-fab-ic{width:28px;height:28px;border-radius:999px;background:'+BLUE+';color:#fff;display:inline-flex;align-items:center;justify-content:center;flex:0 0 auto;box-shadow:0 7px 18px rgba(8,56,248,.28)}#bj-do-fab .bj-do-fab-ic svg{width:17px;height:17px;display:block;fill:currentColor}#bj-do-fab .bj-do-fab-t{display:inline-block;word-break:keep-all}#bj-do-fab .bj-do-fab-x{position:absolute;right:7px;top:7px;width:22px;height:22px;border:0;border-radius:999px;background:#eef3ff;color:'+BLUE+';font:900 15px/20px Arial,sans-serif;padding:0;cursor:pointer}' +
      '#bj-do-back{position:fixed;inset:0;background:rgba(10,16,30,.62);z-index:100001;display:flex;align-items:center;justify-content:center;padding:18px;font-family:Pretendard,Arial,sans-serif}' +
      '#bj-do-box{width:100%;max-width:760px;max-height:90vh;overflow:auto;background:#fff;border-radius:18px;box-shadow:0 24px 80px rgba(0,0,0,.32);color:#172033;display:flex;flex-direction:column;position:relative}' +
      '#bj-do-head{padding:0;width:100%;aspect-ratio:1280/269;min-height:0;background:#0838f8 url("'+DIRECT_HERO_BANNER_DESKTOP_URL+'") center/contain no-repeat;position:relative;color:#fff;overflow:hidden;flex:0 0 auto}.bj-do-badge{display:none}.bj-do-h{position:absolute!important;width:1px!important;height:1px!important;padding:0!important;margin:-1px!important;overflow:hidden!important;clip:rect(0,0,0,0)!important;white-space:nowrap!important;border:0!important}.bj-do-h-sub{display:inline-block;font-size:calc(1em - 1px);font-weight:900;margin-left:2px}.bj-do-sub{display:none}.bj-do-x{position:absolute;right:12px;top:12px;width:22px;height:22px;border:0;background:rgba(255,255,255,.94);color:'+BLUE+';font-size:15px;line-height:20px;border-radius:50%;cursor:pointer;box-shadow:0 3px 9px rgba(15,32,70,.13);padding:0}' +
      '#bj-do-body{padding:0;overflow:visible;flex:0 0 auto}.bj-do-layout{display:grid;grid-template-columns:minmax(0,1fr) 268px;gap:0;min-height:0}.bj-do-main{padding:16px 16px 18px}.bj-do-side{padding:16px;background:#f7f9ff;border-left:1px solid #e2e8f7}.bj-do-sec{margin-top:16px}.bj-do-sec:first-child{margin-top:0}.bj-do-sec h3{font-size:13px;margin:0 0 9px;font-weight:950;color:#263248}.bj-do-cats{display:flex;gap:7px;overflow:auto;padding-bottom:2px}.bj-do-chip{border:1px solid #d8e1f2;background:#fff;color:#445065;border-radius:999px;padding:8px 11px;font-size:12px;font-weight:900;white-space:nowrap}.bj-do-chip.on{border-color:'+BLUE+';background:#eef3ff;color:'+BLUE+'}.bj-do-group{display:flex;align-items:center;gap:8px;margin:12px 0 8px;font-size:12px;font-weight:950;color:#263248}.bj-do-group:after{content:"";height:1px;background:#e8edf7;flex:1}' +
      '.bj-do-card{border:1px solid #e1e7f2;border-radius:12px;padding:10px;margin-bottom:9px;display:grid;grid-template-columns:68px minmax(0,1fr) 58px;gap:11px;align-items:center;background:#fff;box-shadow:0 6px 18px rgba(19,32,58,.05);transition:border-color .14s,box-shadow .14s,transform .14s}.bj-do-card.on{border-color:'+BLUE+';box-shadow:0 0 0 2px rgba(8,56,248,.08),0 8px 22px rgba(8,56,248,.11)}.bj-do-card img{width:68px;height:68px;object-fit:contain;border-radius:10px;background:#f4f7fc}.bj-do-info{min-width:0}.bj-do-pname{font-size:13px;font-weight:950;line-height:1.28;color:#182236;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}.bj-do-meta{font-size:11px;color:#7b8596;margin-top:4px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.bj-do-gift{font-size:12.5px;font-weight:950;color:'+BLUE+';margin-top:5px}.bj-do-review{font-size:11.5px;color:#606b7c;line-height:1.35;margin-top:4px;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}.bj-do-add{border:0;border-radius:999px;padding:8px 0;background:#eef3ff;color:'+BLUE+';font-size:11px;font-weight:950;cursor:pointer;min-width:54px}.bj-do-card.on .bj-do-add{background:'+BLUE+';color:#fff}' +
      '#bj-do-total{background:#fff;border:1px solid #dbe5ff;border-radius:14px;padding:14px;box-shadow:0 8px 24px rgba(8,56,248,.08)}.bj-do-total-k{font-size:11px;color:#647084;font-weight:800}.bj-do-total-formula{display:inline-flex;align-items:center;gap:4px;margin-top:5px;padding:5px 8px;border-radius:999px;background:#eef3ff;color:'+BLUE+';font-size:11px;font-weight:900;line-height:1.2;word-break:keep-all}.bj-do-total-v{font-size:26px;font-weight:950;color:'+BLUE+';line-height:1.1;margin-top:7px;font-variant-numeric:tabular-nums}.bj-do-total-v.is-calculating .bj-do-num{display:inline-block;min-width:96px}.bj-do-total-range{display:flex;flex-wrap:wrap;align-items:baseline;gap:4px}.bj-do-range-sep{color:#647084;font-size:18px;font-weight:900}.bj-do-coupon-wrap{margin-top:12px}.bj-do-coupon-card{position:relative;min-height:92px;border-radius:18px;background:linear-gradient(135deg,#111827 0%,#1e3a8a 58%,#0ea5e9 100%);color:#fff;box-shadow:0 14px 30px rgba(17,24,39,.24);overflow:hidden;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;gap:5px;padding:14px 34px;border:1px dashed rgba(255,255,255,.68)}.bj-do-coupon-card:before,.bj-do-coupon-card:after{content:"";position:absolute;top:50%;width:24px;height:24px;border-radius:999px;background:#fff;transform:translateY(-50%)}.bj-do-coupon-card:before{left:-12px}.bj-do-coupon-card:after{right:-12px}.bj-do-coupon-card i{position:absolute;left:22px;right:22px;top:50%;border-top:1px dashed rgba(255,255,255,.34);transform:translateY(-50%)}.bj-do-coupon-copy{position:relative;z-index:1;display:flex;flex-direction:column;align-items:center;gap:3px}.bj-do-coupon-copy span{font-size:12px;line-height:1.2;font-weight:900;opacity:.92}.bj-do-coupon-copy em{font-style:normal;font-size:15px;line-height:1.1;font-weight:950;letter-spacing:0}.bj-do-coupon-amount{position:relative;z-index:1;font-size:34px;line-height:1;font-weight:950;letter-spacing:0;white-space:nowrap;text-shadow:0 2px 10px rgba(0,0,0,.18)}.bj-do-coupon-time{display:block;margin-top:7px;text-align:center;font-size:11px;line-height:1.3;color:#3b4a66;font-weight:850}.bj-do-coupon-time b{color:'+BLUE+';font-weight:950;font-variant-numeric:tabular-nums}.bj-do-total-sub{display:none}.bj-do-memo{display:none}.bj-do-copy{position:relative;width:100%;border:0;border-radius:13px;background:linear-gradient(180deg,#2f68ff 0%,#0838f8 54%,#0029c8 100%);color:#fff;font-size:14px;font-weight:950;padding:11px 15px;margin-top:12px;cursor:pointer;box-shadow:0 10px 0 #001d99,0 18px 28px rgba(8,56,248,.3),inset 0 1px 0 rgba(255,255,255,.42),inset 0 -1px 0 rgba(0,0,0,.12);display:flex;align-items:center;justify-content:center;gap:8px;overflow:hidden;transform:translateY(0);transition:transform .16s ease,box-shadow .16s ease,filter .16s ease;isolation:isolate}.bj-do-copy:before{content:"";position:absolute;inset:-80% -42%;background:linear-gradient(115deg,transparent 35%,rgba(255,255,255,.42) 47%,transparent 59%);transform:translateX(-70%) rotate(6deg);animation:bjDoCtaShine 3.1s ease-in-out infinite;z-index:-1}.bj-do-copy:active{transform:translateY(5px);box-shadow:0 5px 0 #001d99,0 11px 18px rgba(8,56,248,.25),inset 0 1px 0 rgba(255,255,255,.34),inset 0 -1px 0 rgba(0,0,0,.16);filter:saturate(1.04)}.bj-do-copy:after{content:"";width:17px;height:17px;flex:0 0 auto;background:url("data:image/svg+xml,%3Csvg xmlns=%27http://www.w3.org/2000/svg%27 width=%2724%27 height=%2724%27 viewBox=%270 0 24 24%27 fill=%27none%27 stroke=%27white%27 stroke-width=%273%27 stroke-linecap=%27round%27 stroke-linejoin=%27round%27%3E%3Cpath d=%27M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4%27/%3E%3Cpolyline points=%277 10 12 15 17 10%27/%3E%3Cline x1=%2712%27 y1=%2715%27 x2=%2712%27 y2=%273%27/%3E%3C/svg%3E") center/contain no-repeat}@keyframes bjDoCtaShine{0%,52%{transform:translateX(-72%) rotate(6deg);opacity:0}62%{opacity:.88}82%,100%{transform:translateX(72%) rotate(6deg);opacity:0}}.bj-do-note{font-size:10.5px;color:#8b95a7;line-height:1.45;margin-top:15px}.bj-do-loading{position:absolute;inset:0;z-index:4;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:10px;background:rgba(255,255,255,.96);text-align:center;padding:22px}.bj-do-loading img{width:75px;height:75px;object-fit:contain}.bj-do-loading-title{font-size:18px;font-weight:950;color:#172033}.bj-do-loading-sub{font-size:12.5px;color:#647084;line-height:1.45}.bj-do-intro{position:absolute;inset:0;z-index:6;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:14px;background:rgba(255,255,255,.985);text-align:center;padding:26px}.bj-do-intro-ring{--p:0;position:relative;width:104px;height:104px;border-radius:50%;background:conic-gradient('+BLUE+' calc(var(--p)*1%),#e6ecff 0);display:grid;place-items:center;box-shadow:0 14px 32px rgba(8,56,248,.18)}.bj-do-intro-ring:before{content:"";position:absolute;width:78px;height:78px;border-radius:50%;background:#fff}.bj-do-intro-num{position:relative;z-index:1;font-size:28px;font-weight:950;color:'+BLUE+';font-variant-numeric:tabular-nums}.bj-do-intro-title{font-size:19px;font-weight:950;color:#172033}.bj-do-intro-sub{font-size:12.5px;color:#647084;line-height:1.45}' +
      '#bj-do-jump{display:none}' +
      '#bj-do-toast{position:fixed;left:50%;top:42px;transform:translateX(-50%);z-index:100000;background:#fff;border:1px solid #dfe6f4;border-radius:999px;padding:9px 13px;box-shadow:0 12px 34px rgba(0,0,0,.18);font:800 12px Pretendard,Arial,sans-serif;color:#263248;opacity:0;pointer-events:none;transition:opacity .22s, transform .22s;white-space:nowrap}#bj-do-toast.show{opacity:1;transform:translateX(-50%) translateY(8px)}' +
      '@media(max-width:720px){#bj-do-back{align-items:flex-end;padding:0;background:rgba(10,16,30,.55)}#bj-do-box{max-width:none;max-height:92vh;border-radius:18px 18px 0 0}.bj-do-layout{display:block}.bj-do-main{padding:14px}.bj-do-side{padding:12px 14px 18px;border-left:0;border-top:1px solid #e2e8f7}#bj-do-head{aspect-ratio:750/320;background-image:url("'+DIRECT_HERO_BANNER_MOBILE_URL+'");background-position:center top!important;background-size:100% auto!important}.bj-do-x{right:12px;top:12px;width:20px;height:20px;font-size:14px;line-height:18px}.bj-do-card{grid-template-columns:58px minmax(0,1fr) 52px;gap:9px}.bj-do-card img{width:58px;height:58px}.bj-do-review{display:none}.bj-do-memo{min-height:96px}.bj-do-total-v{font-size:24px}#bj-do-jump{position:fixed;left:16px;right:16px;bottom:calc(env(safe-area-inset-bottom,0px) + 14px);z-index:100003;border:0;border-radius:13px;background:linear-gradient(180deg,#2f68ff 0%,#0838f8 54%,#0029c8 100%);color:#fff;min-height:47px;padding:11px 15px;align-items:center;justify-content:center;gap:8px;font:950 14px/1.16 Pretendard,Arial,sans-serif;letter-spacing:0;box-shadow:0 7px 0 #001d99,0 16px 27px rgba(8,56,248,.34),inset 0 1px 0 rgba(255,255,255,.42),inset 0 -1px 0 rgba(0,0,0,.13);cursor:pointer;overflow:hidden;transform:translateY(0);transition:transform .16s ease,box-shadow .16s ease;isolation:isolate}#bj-do-jump:before{content:"";position:absolute;inset:-86% -44%;background:linear-gradient(115deg,transparent 36%,rgba(255,255,255,.46) 49%,transparent 61%);transform:translateX(-74%) rotate(6deg);animation:bjDoCtaShine 3.1s ease-in-out infinite;z-index:-1}#bj-do-jump:active{transform:translateY(4px);box-shadow:0 3px 0 #001d99,0 10px 18px rgba(8,56,248,.26),inset 0 1px 0 rgba(255,255,255,.35),inset 0 -1px 0 rgba(0,0,0,.16)}#bj-do-jump:after{content:"";width:17px;height:17px;flex:0 0 auto;background:url("data:image/svg+xml,%3Csvg xmlns=%27http://www.w3.org/2000/svg%27 width=%2724%27 height=%2724%27 viewBox=%270 0 24 24%27 fill=%27none%27 stroke=%27white%27 stroke-width=%273%27 stroke-linecap=%27round%27 stroke-linejoin=%27round%27%3E%3Cpath d=%27M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4%27/%3E%3Cpolyline points=%277 10 12 15 17 10%27/%3E%3Cline x1=%2712%27 y1=%2715%27 x2=%2712%27 y2=%273%27/%3E%3C/svg%3E") center/contain no-repeat}#bj-do-box.bj-do-jump-on #bj-do-jump{display:flex}}' +
      '@media(max-width:560px){#bj-do-topbar .bj-do-topin{justify-content:center;gap:6px;padding-left:8px;padding-right:8px}#bj-do-topbar .bj-do-social{font-size:11.5px;padding:5px 8px}#bj-do-fab{left:12px;top:50%;padding:9px 34px 9px 10px;max-width:142px;font-size:12px}#bj-do-fab .bj-do-fab-ic{width:26px;height:26px}.bj-do-card{grid-template-columns:54px minmax(0,1fr) 48px}.bj-do-card img{width:54px;height:54px}.bj-do-add{font-size:10.5px;min-width:46px}.bj-do-pname{font-size:12.5px}.bj-do-meta{font-size:10.5px}.bj-do-gift{font-size:12px}}';
    document.head.appendChild(s);
  }
  function fallbackCfg(){
    return {
      hero: {
        badge: '다이렉트 쿠폰',
        headline: DIRECT_COUPON_TITLE,
        subcopy: ''
      },
      personaSection: { title: '1. 필요한 제품을 고르세요' },
      productsSection: { title: '2. 함께 많이 신청한 BEST' },
      ctaLabel: 'AI 견적신청하기',
      maxSelect: 5,
      perCategory: 3,
      directOffer: {
        enabled: true,
        showTopBar: false,
        showActivity: false,
        countdownMinutes: 15,
        activityMinSeconds: 40,
        activityMaxSeconds: 70,
        activityLookbackHours: 48,
        customerGiftRate: 0.7,
        autoOpen: false,
        openDelaySeconds: 2
      }
    };
  }
  function seededDirectViewerCount(){
    var seed = String((state.current && (state.current.prodNo || state.current.model || state.current.name)) || getProdNo() || location.pathname || '');
    var hash = 0;
    for (var i = 0; i < seed.length; i++) hash = ((hash * 31) + seed.charCodeAt(i)) % 9973;
    return 14 + (hash % 9);
  }
  function currentReviewCount(){
    var n = Number(state.current && state.current.reviewCount);
    if (n > 0) return Math.round(n);
    var prodNo = String((state.current && state.current.prodNo) || getProdNo() || '');
    var override = Number(DIRECT_REVIEW_COUNT_OVERRIDES[prodNo]);
    if (override > 0) return Math.round(override);
    var text = document.body ? (document.body.textContent || '') : '';
    var match = text.match(/(?:리뷰|후기)\s*([0-9,]+)\s*개/) || text.match(/([0-9,]+)\s*개의?\s*(?:리뷰|후기)/);
    return match ? Math.round(Number(match[1].replace(/,/g, '')) || 0) : 0;
  }
  function mountTopBar(){
    if (!state.cfg.directOffer.showTopBar || document.getElementById('bj-do-topbar')) return;
    var bar = document.createElement('div'); bar.id = 'bj-do-topbar';
    var reviews = currentReviewCount();
    var reviewHtml = reviews > 0
      ? '<span class="bj-do-social">후기 <b id="bj-do-reviews">' + reviews.toLocaleString('ko-KR') + '</b>개</span>'
      : '';
    bar.innerHTML = '<div class="bj-do-topin"><span class="bj-do-social"><span class="bj-do-dot"></span>지금 이 제품 보는 중 <b id="bj-do-viewers">' + seededDirectViewerCount() + '</b>명</span>' + reviewHtml + '</div>';
    document.body.insertBefore(bar, document.body.firstChild);
  }
  function mountFab(){
    try { if (sessionStorage.getItem(DIRECT_FAB_CLOSED_KEY) === '1') return; } catch(_){}
    if (document.getElementById('bj-do-fab')) return;
    var b = document.createElement('button'); b.id = 'bj-do-fab'; b.type = 'button';
    b.innerHTML = '<span class="bj-do-fab-ic"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20 12v8a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2v-8h16ZM6 10a3 3 0 1 1 3-3c0 .34-.06.68-.17 1H11V5h2v3h2.17A3 3 0 1 1 18 10h2a1 1 0 0 1 1 1v1H3v-1a1 1 0 0 1 1-1h2Zm3-4a1 1 0 1 0 0 2h1.13A2.4 2.4 0 0 0 9 6Zm6 2a1 1 0 1 0 0-2 2.4 2.4 0 0 0-1.13 2H15Z"/></svg></span><span class="bj-do-fab-t">다이렉트<br>쿠폰</span><span class="bj-do-fab-x" aria-label="닫기">×</span>';
    b.onclick = function(e){
      var x = e && e.target && e.target.closest && e.target.closest('.bj-do-fab-x');
      if (x) {
        try { sessionStorage.setItem(DIRECT_FAB_CLOSED_KEY, '1'); } catch(_){}
        try { b.remove(); } catch(_){}
        e.preventDefault();
        e.stopPropagation();
        return;
      }
      openModal();
    };
    document.body.appendChild(b);
  }
  function visibleCategories(){
    var currCat = state.current && state.current.category;
    return (state.cats || []).map(function(c){
      return Object.assign({}, c, {
        products: (c.products || []).filter(hasGiftAmount)
      });
    }).filter(function(c){ return c.products && c.products.length && c.category !== currCat; }).slice(0, 5);
  }
  function renderProductCard(p, current){
    p = hydrateLpProduct(p, p && (p.name || p.model));
    if (!hasGiftAmount(p)) return '';
    var on = !!state.selected[p.model];
    var rv = state.reviews[p.model] || '';
    var stars = p.avgStars ? ('★ ' + Number(p.avgStars).toFixed(1)) : '후기';
    return '<div class="bj-do-card ' + (on ? 'on' : '') + '" data-model="' + esc(p.model) + '">' +
      '<img src="' + esc(p.image || (current && !isDirectApplyQuery() ? pageProductImage() : '') || '') + '" alt="">' +
      '<div class="bj-do-info"><div class="bj-do-pname">' + esc(p.name || p.model) + '</div>' +
        '<div class="bj-do-meta">' + esc(p.category || '') + (p.reviewCount ? ' · ' + stars + ' · 리뷰 ' + p.reviewCount.toLocaleString('ko-KR') + '개' : '') + '</div>' +
        '<div class="bj-do-gift">' + esc(giftLabel(p, current)) + '</div>' +
        (rv ? '<div class="bj-do-review">“' + esc(rv) + '”</div>' : '') +
      '</div>' +
      '<button type="button" class="bj-do-add">' + (current ? '포함됨' : (on ? '선택됨' : '추가')) + '</button>' +
    '</div>';
  }
  function calcTotal(){
    return selectedList().reduce(function(sum, p){ return sum + (hasGiftAmount(p) ? money70(p) : 0); }, 0);
  }
  function displayTotal(){
    return Math.max(0, calcTotal() - 30000);
  }
  function displayTotalRange(){
    var high = displayTotal();
    var low = Math.max(0, Math.round(high * 0.85));
    return { low: low, high: high };
  }
  function weeklyCouponState(){
    var now = Date.now();
    var value = null;
    try { value = JSON.parse(localStorage.getItem(DIRECT_WEEKLY_COUPON_KEY) || 'null'); } catch(_) {}
    if (!value || !value.weeklyUntil || now > Number(value.weeklyUntil)) {
      value = { startedAt: now, expiresAt: now + 30 * 60000, weeklyUntil: now + 7 * 24 * 60 * 60000 };
      try { localStorage.setItem(DIRECT_WEEKLY_COUPON_KEY, JSON.stringify(value)); } catch(_) {}
    }
    return {
      active: now <= Number(value.expiresAt || 0),
      expiresAt: Number(value.expiresAt || 0),
      weeklyUntil: Number(value.weeklyUntil || 0)
    };
  }
  function couponCountdownText(coupon){
    var left = Math.max(0, (coupon && coupon.expiresAt ? coupon.expiresAt : 0) - Date.now());
    var m = Math.floor(left / 60000);
    var s = Math.floor((left % 60000) / 1000);
    return pad(m) + ':' + pad(s);
  }
  function renderDisplayTotalHtml(){
    var range = displayTotalRange();
    var coupon = weeklyCouponState();
    var couponHtml = coupon.active
      ? '<div class="bj-do-coupon-wrap"><div class="bj-do-coupon-card" role="img" aria-label="1주일에 한번 오늘만 30,000포인트 지원금 쿠폰"><i aria-hidden="true"></i><div class="bj-do-coupon-copy"><span>1주일에 한번! 오늘만</span><em>지원금 쿠폰</em></div><b class="bj-do-coupon-amount">30,000p</b></div><span class="bj-do-coupon-time">쿠폰 유효시간 <b data-bj-do-coupon-left>' + esc(couponCountdownText(coupon)) + '</b> · 7일 1회 한정</span></div>'
      : '';
    return '<span class="bj-do-total-range" data-low="' + range.low + '" data-high="' + range.high + '">' +
      '<span class="bj-do-num bj-do-num-low">' + esc(won(range.low)) + '</span><span class="bj-do-range-sep">~</span><span class="bj-do-num bj-do-num-high">' + esc(won(range.high)) + '</span></span>' + couponHtml;
  }
  function totalRangeText(){
    return '';
  }
  function animateTotalNumbers(box){
    var wrap = box && box.querySelector && box.querySelector('.bj-do-total-range');
    if (!wrap) return;
    var lowEl = wrap.querySelector('.bj-do-num-low');
    var highEl = wrap.querySelector('.bj-do-num-high');
    var low = parseInt(wrap.getAttribute('data-low') || '0', 10) || 0;
    var high = parseInt(wrap.getAttribute('data-high') || '0', 10) || 0;
    var key = low + ':' + high;
    if (wrap.getAttribute('data-animated-key') === key) return;
    wrap.setAttribute('data-animated-key', key);
    var v = box.querySelector('.bj-do-total-v');
    if (v) v.classList.add('is-calculating');
    var fromLow = Math.max(0, Math.round(low * 0.82));
    var fromHigh = Math.max(0, Math.round(high * 0.82));
    var start = Date.now();
    var dur = 850;
    function tick(){
      var t = Math.min(1, (Date.now() - start) / dur);
      var eased = 1 - Math.pow(1 - t, 3);
      if (lowEl) lowEl.textContent = won(fromLow + (low - fromLow) * eased);
      if (highEl) highEl.textContent = won(fromHigh + (high - fromHigh) * eased);
      if (t < 1) requestAnimationFrame(tick);
      else if (v) v.classList.remove('is-calculating');
    }
    tick();
  }
  function startCouponCountdown(box){
    var coupon = weeklyCouponState();
    if (state.couponTimer) clearInterval(state.couponTimer);
    function render(){
      var el = box && box.querySelector && box.querySelector('[data-bj-do-coupon-left]');
      if (!el) return;
      el.textContent = couponCountdownText(coupon);
      if (Date.now() > coupon.expiresAt) {
        clearInterval(state.couponTimer);
        state.couponTimer = null;
        if (document.body.contains(box)) refreshModal(box);
      }
    }
    render();
    if (coupon.active) state.couponTimer = setInterval(render, 1000);
  }
  function makeMemo(){
    if (!state.offerId) state.offerId = createOfferId();
    var list = selectedList().filter(hasGiftAmount).map(function(p){
      return applyCurrentWidgetSelection(hydrateLpProduct(p, p && (p.name || p.model)));
    });
    var lines = [
      '[빌리조 결합 상품 추가]',
      '확인번호: ' + state.offerId,
      '생성시각: ' + fmtDate(new Date()),
      '혜택구간: 견적 생성 후 24시간 내 신청 기준',
      'AI 예상 지원금 합계: ' + won(displayTotalRange().low) + ' ~ ' + won(displayTotalRange().high) + ' + 30,000원 지원금 쿠폰'
    ];
    list.forEach(function(p, i){
      lines.push('선택상품 ' + (i + 1) + ': ' + (p.name || p.model) + ' / ' + (p.term || '약정 상담확인') + ' / ' + giftLabel(p));
    });
    lines.push('※ 실제 지급액은 본사 조건 및 최종 승인 후 확정');
    return lines.join('\n');
  }
  function currentWidgetSelection(){
    var out = {};
    try {
      var activeTerm = document.querySelector('.bj-ws-term-pill.active') ||
                       document.querySelector('.bb-month-pill.active') ||
                       document.querySelector('.month_box.layer_price.on');
      if (activeTerm) {
        var termEl = activeTerm.querySelector('.bj-ws-term-period') ||
                     activeTerm.querySelector('.bb-month-period');
        var termText = (termEl && termEl.textContent) || activeTerm.getAttribute('data-month') || '';
        termText = termText.replace(/\s+/g, ' ').trim();
        if (termText) {
          out.term = termText;
          out.contractTerm = termText;
          var ym = termText.match(/(\d+)\s*년/);
          var mm = termText.match(/(\d+)\s*개월/);
          if (ym) out.contractTermMonths = parseInt(ym[1], 10) * 12;
          else if (mm) out.contractTermMonths = parseInt(mm[1], 10);
        }
        var priceEl = activeTerm.querySelector('.bj-ws-term-orig') ||
                      activeTerm.querySelector('.bj-ws-term-price') ||
                      activeTerm.querySelector('.bb-month-price');
        var priceText = (priceEl && priceEl.textContent) || activeTerm.getAttribute('data-price') || '';
        var priceNum = parseInt(String(priceText).replace(/[^\d]/g, ''), 10) || 0;
        if (priceNum) out.monthlyFee = priceNum;
        var supEl = document.querySelector('.bj-ws-sup-tab.active') ||
                    document.querySelector('.bb-sup-tab.active');
        var supText = (supEl && supEl.textContent) || activeTerm.getAttribute('data-supname') || '';
        supText = supText.replace(/\s+/g, ' ').replace(/최저가/g, '').trim();
        if (supText) out.supplier = supText;
      }
    } catch(_) {}
    return Object.keys(out).length ? out : null;
  }
  function applyCurrentWidgetSelection(product){
    if (!product) return product;
    var prodNo = getProdNo();
    if (!prodNo || String(product.prodNo || '') !== String(prodNo)) return product;
    var sel = currentWidgetSelection();
    if (!sel) return product;
    var copy = Object.assign({}, product);
    if (sel.term) copy.term = sel.term;
    if (sel.contractTerm) copy.contractTerm = sel.contractTerm;
    if (sel.contractTermMonths) copy.contractTermMonths = sel.contractTermMonths;
    if (sel.monthlyFee) copy.monthlyFee = sel.monthlyFee;
    if (sel.supplier) copy.supplier = sel.supplier;
    return copy;
  }
  function refreshCurrentGiftFromQuote(box){
    var cur = state.current && applyCurrentWidgetSelection(hydrateLpProduct(state.current, state.current.name || state.current.model));
    if (!cur || !cur.prodNo) return;
    if (hasGiftAmount(cur)) return;
    var item = {
      productId: cur.prodNo,
      productName: cur.name,
      model: cur.model,
      supplier: cur.supplier || cur.brand,
      contractTerm: cur.contractTerm || cur.term,
      monthlyFee: cur.monthlyFee,
      price: cur.monthlyFee
    };
    fetch(API + '/v1/quote/calculate', {
      method: 'POST',
      credentials: 'omit',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        quoteCartId: 'preview-' + createOfferId(),
        source: 'website_direct_offer_preview',
        items: [item],
        applyDirectCoupon: false
      })
    }).then(function(r){ return r.json(); }).then(function(j){
      if (!j || !j.ok) return;
      var amount = (j.gift && j.gift.baseAmount) || (j.items && j.items[0] && j.items[0].giftAmount) || 0;
      if (!amount) return;
      state.current.maxGift = amount;
      if (state.current.model && state.selected[state.current.model]) {
        state.selected[state.current.model] = Object.assign({}, state.selected[state.current.model], {
          maxGift: amount,
          term: cur.term,
          contractTerm: cur.contractTerm,
          monthlyFee: cur.monthlyFee,
          supplier: cur.supplier
        });
      }
      if (box && document.body.contains(box)) refreshModal(box);
    }).catch(function(){});
  }
  function saveDirectQuoteContext(){
    try {
      var memo = makeMemo();
      var ctx = {
        offerId: state.offerId || createOfferId(),
        memo: memo,
        expectedGiftAmount: displayTotal(),
        originalExpectedGiftAmount: calcTotal(),
        issuedAt: new Date().toISOString(),
        selectedProducts: selectedList().filter(hasGiftAmount).map(function(p){
          var x = applyCurrentWidgetSelection(hydrateLpProduct(p, p && (p.name || p.model)));
          return {
            prodNo: x && x.prodNo,
            model: x && x.model,
            name: x && x.name,
            term: x && (x.term || x.contractTerm),
            monthlyFee: x && x.monthlyFee,
            supplier: x && x.supplier,
            expectedGiftAmount: hasGiftAmount(x) ? money70(x) : 0
          };
        })
      };
      sessionStorage.setItem(DIRECT_QUOTE_CONTEXT_KEY, JSON.stringify(ctx));
    } catch(_) {}
  }
  function readInput(form, name){
    var el = form && form.querySelector('[name="' + name + '"]');
    return el ? (el.value || el.getAttribute('value') || '') : '';
  }
  function pickMonthBox(doc, product){
    var boxes = Array.prototype.slice.call(doc.querySelectorAll('.month_box.layer_price'));
    if (!boxes.length) return null;
    var term = product && product.term ? String(product.term).replace(/\s+/g, '') : '';
    if (term) {
      for (var i = 0; i < boxes.length; i++) {
        if (String(boxes[i].getAttribute('data-month') || '').replace(/\s+/g, '') === term) return boxes[i];
      }
    }
    return boxes[0];
  }
  function buildCartPayloadFromDoc(doc, product){
    var form = doc.querySelector('form[name="order"], #order');
    if (!form) return null;
    var box = pickMonthBox(doc, product);
    var payload = {
      mode: 'cart',
      public_model_no: readInput(form, 'public_model_no'),
      prod_model_no: readInput(form, 'prod_model_no'),
      sup_code: box ? (box.getAttribute('data-supcode') || '') : readInput(form, 'sup_code'),
      sup_name: box ? (box.getAttribute('data-supname') || '') : readInput(form, 'sup_name'),
      month: box ? (box.getAttribute('data-month') || '') : readInput(form, 'month'),
      month_key: box ? (box.getAttribute('data-month_key') || '') : readInput(form, 'month_key'),
      amt: '1',
      price: box ? (box.getAttribute('data-price') || '') : readInput(form, 'price'),
      dcprice: box ? (box.getAttribute('data-dcprice') || '0') : (readInput(form, 'dcprice') || '0'),
      rebate: box ? (box.getAttribute('data-rebate') || '0') : (readInput(form, 'rebate') || '0'),
      opt_name: readInput(form, 'opt_name'),
      prod_name: readInput(form, 'prod_name'),
      cate_no: readInput(form, 'cate_no')
    };
    if (!payload.public_model_no || !payload.prod_name || !payload.sup_code || !payload.month || !payload.price) return null;
    return payload;
  }
  function postCartPayload(payload){
    var body = new URLSearchParams();
    Object.keys(payload || {}).forEach(function(k){ body.append(k, payload[k] == null ? '' : payload[k]); });
    return fetch('/html/dh_order/shop_cart', {
      method: 'POST',
      credentials: 'include',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: body
    }).then(function(r){ if (!r.ok) throw new Error('cart HTTP ' + r.status); return true; });
  }
  function addProductToCart(product){
    if (!product || !product.prodNo) return Promise.resolve(false);
    var currentNo = getProdNo();
    if (currentNo && String(product.prodNo) === String(currentNo)) {
      var here = buildCartPayloadFromDoc(document, product);
      if (!here) return Promise.resolve(false);
      return postCartPayload(here);
    }
    var url = product.detailUrl || STORE_DETAIL.replace('{pid}', product.prodNo);
    try {
      var u = new URL(url, location.href);
      url = location.origin + u.pathname + u.search;
    } catch(_) {}
    return fetch(url, { credentials: 'include' })
      .then(function(r){ if (!r.ok) throw new Error('detail HTTP ' + r.status); return r.text(); })
      .then(function(html){
        var doc = new DOMParser().parseFromString(html, 'text/html');
        var payload = buildCartPayloadFromDoc(doc, product);
        if (!payload) throw new Error('missing order payload');
        return postCartPayload(payload);
      });
  }
  function addSelectedToCart(){
    var seen = {};
    var list = selectedList().filter(function(p){
      p = hydrateLpProduct(p, p && (p.name || p.model));
      if (!hasGiftAmount(p)) return false;
      if (!p || !p.prodNo || seen[p.prodNo]) return false;
      seen[p.prodNo] = true;
      return true;
    }).map(function(p){
      return applyCurrentWidgetSelection(hydrateLpProduct(p, p && (p.name || p.model)));
    });
    if (!list.length && selectedList().length) return Promise.reject(new Error('no cartable selected products'));
    return list.reduce(function(chain, p){
      return chain.then(function(){ return addProductToCart(p); });
    }, Promise.resolve(true));
  }
  function quoteDelay(){
    return new Promise(function(resolve){
      setTimeout(resolve, 3000 + Math.floor(Math.random() * 2001));
    });
  }
  function showQuoteLoading(box){
    if (box.querySelector('.bj-do-loading')) return;
    var div = document.createElement('div');
    div.className = 'bj-do-loading';
    div.innerHTML =
      '<img class="bjpw-search-gif" src="https://cdn.jsdelivr.net/gh/billyjo-appsilon/billyjo-inject@2840649/images/billymag-down.webp" alt="" width="75" height="75" decoding="async">' +
      '<div class="bj-do-loading-title">Billy가 찾는 중입니다...</div>' +
      '<div class="bj-do-loading-sub">선택한 제품 구성에 맞춰 AI 예상 견적을 준비하고 있습니다.</div>';
    box.appendChild(div);
  }
  function refreshModal(box){
    var cats = visibleCategories();
    var currentItems = [];
    selectedList().forEach(function(p){
      if (!p || !p.model) return;
      if (!hasGiftAmount(p)) return;
      if (currentItems.filter(function(x){ return x.model === p.model || (x.prodNo && p.prodNo && String(x.prodNo) === String(p.prodNo)); }).length) return;
      if (isDirectApplyQuery() || (state.current && p.model === state.current.model)) currentItems.push(p);
    });
    if (!currentItems.length && state.current && hasGiftAmount(state.current)) currentItems.push(state.current);
    var catHtml = (currentItems.length ? '<button type="button" class="bj-do-chip on">현재 상품 포함</button>' : '') + cats.map(function(c){ return '<button type="button" class="bj-do-chip">' + esc(c.category) + '</button>'; }).join('');
    var cards = currentItems.length ? '<div class="bj-do-group">현재 보고 있는 상품</div>' + currentItems.map(function(p){ return renderProductCard(p, true); }).join('') : '';
    cats.forEach(function(c){
      cards += '<div class="bj-do-group">' + esc(c.category) + ' BEST</div>' + (c.products || []).map(function(p){ return renderProductCard(p, false); }).join('');
    });
    box.querySelector('.bj-do-cats').innerHTML = catHtml;
    box.querySelector('.bj-do-products').innerHTML = cards;
    box.querySelector('.bj-do-total-v').innerHTML = renderDisplayTotalHtml();
    box.querySelector('.bj-do-total-sub').textContent = totalRangeText();
    animateTotalNumbers(box);
    startCouponCountdown(box);
    if (!state.trackedCouponView && box.querySelector('.bj-do-coupon-card')) {
      state.trackedCouponView = true;
      directOfferTrack('direct_offer_coupon_view', {
        coupon_value: 30000,
        coupon_type: 'weekly_30min',
        expected_gift_low: displayTotalRange().low,
        expected_gift_high: displayTotalRange().high
      });
    }
    box.querySelector('.bj-do-memo').value = makeMemo();
    var copyBtn = box.querySelector('.bj-do-copy');
    if (copyBtn) {
      copyBtn.textContent = '지원금 쿠폰 받고 신청';
    }
    Array.prototype.forEach.call(box.querySelectorAll('.bj-do-card'), function(card){
      card.onclick = function(){
        var model = card.getAttribute('data-model');
        if (!model || (state.current && model === state.current.model)) return;
        var p = allProducts().filter(function(x){ return x.model === model; })[0];
        if (!p) return;
        if (state.selected[model]) {
          directOfferTrack('direct_offer_product_unselect', {
            product_id: p.prodNo || '',
            product_name: p.name || p.model || '',
            product_model: p.model || '',
            expected_gift_amount: money70(p)
          });
          delete state.selected[model];
        }
        else {
          if (selectedList().length >= ((state.cfg && state.cfg.maxSelect) || 5)) return;
          state.selected[model] = p;
          directOfferTrack('direct_offer_product_select', {
            product_id: p.prodNo || '',
            product_name: p.name || p.model || '',
            product_model: p.model || '',
            expected_gift_amount: money70(p)
          });
          loadOneReview(p).then(function(){ refreshModal(box); });
        }
        refreshModal(box);
      };
    });
    syncQuoteJumpButton(box);
  }
  function syncQuoteJumpButton(box){
    var jump = box && box.querySelector && box.querySelector('#bj-do-jump');
    var scroller = getDirectOfferScroller(box);
    var cta = box && box.querySelector && box.querySelector('.bj-do-copy');
    if (!jump || !scroller || !cta) return;
    if (!window.matchMedia || !window.matchMedia('(max-width:720px)').matches || cta.disabled || box.querySelector('.bj-do-loading')) {
      box.classList.remove('bj-do-jump-on');
      return;
    }
    var sr = scroller.getBoundingClientRect();
    var cr = cta.getBoundingClientRect();
    var ctaVisible = cr.top < (sr.bottom - 18) && cr.bottom > (sr.top + 18);
    var canScroll = (scroller.scrollHeight - scroller.scrollTop - scroller.clientHeight) > 22;
    box.classList.toggle('bj-do-jump-on', !ctaVisible && canScroll);
  }
  function getDirectOfferScroller(box){
    if (!box) return null;
    if (window.matchMedia && window.matchMedia('(max-width:720px)').matches) return box;
    return (box.querySelector && box.querySelector('#bj-do-body')) || box;
  }
  function mountQuoteJumpBehavior(box){
    var jump = box && box.querySelector && box.querySelector('#bj-do-jump');
    var scroller = getDirectOfferScroller(box);
    var cta = box && box.querySelector && box.querySelector('.bj-do-copy');
    if (!jump || !scroller || !cta) return;
    function onScroll(){ syncQuoteJumpButton(box); }
    jump.onclick = function(){
      directOfferTrack('direct_offer_scroll_to_submit', {
        expected_gift_low: displayTotalRange().low,
        expected_gift_high: displayTotalRange().high
      });
      box.classList.remove('bj-do-jump-on');
      try { cta.scrollIntoView({ behavior: 'smooth', block: 'center' }); }
      catch(_) { scroller.scrollTop = scroller.scrollHeight; }
      requestAnimationFrame(function(){ syncQuoteJumpButton(box); });
      setTimeout(onScroll, 120);
      setTimeout(onScroll, 450);
    };
    scroller.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    box.__bjDoJumpCleanup = function(){
      scroller.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
    setTimeout(onScroll, 60);
  }
  function openModal(proceed, opts){
    opts = opts || {};
    if (proceed) state.pendingProceed = proceed;
    if ((!state.cfg || !state.current) && !opts.allowShell) return false;
    if (state.opened) return true;
    state.opened = true;
    state.offerId = state.offerId || createOfferId();
    injectStyles();
    var back = document.createElement('div'); back.id = 'bj-do-back';
    var box = document.createElement('div'); box.id = 'bj-do-box';
    var cfg = state.cfg || fallbackCfg();
    var hero = cfg.hero || {};
    box.innerHTML =
      '<div id="bj-do-head"><button type="button" class="bj-do-x" aria-label="닫기">×</button>' +
        '<div class="bj-do-h">' + directCouponTitleHtml(DIRECT_COUPON_TITLE) + '</div>' +
        '<div class="bj-do-sub"></div>' +
      '</div>' +
      '<div id="bj-do-body">' +
        '<div class="bj-do-layout">' +
          '<div class="bj-do-main">' +
            '<div class="bj-do-sec"><h3>' + esc((cfg.personaSection && cfg.personaSection.title) || '1. 필요한 제품을 고르세요') + '</h3><div class="bj-do-cats"></div></div>' +
            '<div class="bj-do-sec"><h3>' + esc((cfg.productsSection && cfg.productsSection.title) || '2. 함께 많이 신청한 BEST') + '</h3><div class="bj-do-products"></div></div>' +
          '</div>' +
          '<div class="bj-do-side">' +
            '<div id="bj-do-total"><div class="bj-do-total-k">AI 예상 지원금 합계</div><div class="bj-do-total-formula">예상 사은품 + 지원금 쿠폰</div><div class="bj-do-total-v is-calculating">계산 중입니다</div><div class="bj-do-total-sub">지원금 합계금을 계산 중입니다.</div></div>' +
            '<textarea class="bj-do-memo" readonly></textarea>' +
            '<button type="button" class="bj-do-copy">지원금 쿠폰 받고 신청</button>' +
            '<div class="bj-do-note">선택 상품은 견적비교함에 담긴 뒤 24시간 견적 인증/신청 단계로 이동합니다.</div>' +
          '</div>' +
        '</div>' +
      '</div>' +
      '<button type="button" id="bj-do-jump">지원금 쿠폰 받고 신청</button>';
    back.appendChild(box); document.body.appendChild(back);
    directOfferTrack('direct_offer_open', {
      open_source: (opts && opts.allowShell) ? 'direct_apply_query' : (proceed ? 'rent_gift_button' : 'auto_or_fab'),
      expected_gift_low: displayTotalRange().low,
      expected_gift_high: displayTotalRange().high
    });
    if (isDirectApplyQuery()) showIntroLoading(box, !!opts.keepIntro);
    function close(){
      state.opened = false;
      if (state.couponTimer) { clearInterval(state.couponTimer); state.couponTimer = null; }
      if (box.__bjDoJumpCleanup) { try { box.__bjDoJumpCleanup(); } catch(_){} }
      try { back.remove(); } catch(_){}
    }
    box.querySelector('.bj-do-x').onclick = close;
    back.addEventListener('click', function(e){ if (e.target === back) close(); });
    box.querySelector('.bj-do-copy').onclick = function(){
      var memo = makeMemo();
      saveDirectQuoteContext();
      box.querySelector('.bj-do-memo').value = memo;
      directOfferTrack('direct_offer_submit_attempt', {
        submit_destination: selectedList().filter(hasGiftAmount).length > 0 ? 'quote_cart' : (state.pendingProceed ? 'native_rental_apply' : 'memo_copy'),
        expected_gift_low: displayTotalRange().low,
        expected_gift_high: displayTotalRange().high
      });
      try {
        var clip = navigator.clipboard && navigator.clipboard.writeText ? navigator.clipboard.writeText(memo) : null;
        if (clip && clip.catch) clip.catch(function(){});
      } catch(_){}
      var next = state.pendingProceed;
      state.pendingProceed = null;
      if (selectedList().filter(hasGiftAmount).length > 0) {
        var btn = box.querySelector('.bj-do-copy');
        showQuoteLoading(box);
        btn.textContent = 'Billy가 찾는 중입니다...';
        btn.disabled = true;
        Promise.all([addSelectedToCart(), quoteDelay()]).then(function(){
          directOfferTrack('direct_offer_submit_success', {
            submit_destination: 'quote_cart',
            expected_gift_low: displayTotalRange().low,
            expected_gift_high: displayTotalRange().high
          });
          btn.textContent = '견적 페이지로 이동합니다';
          setTimeout(function(){ location.href = '/html/dh_order/shop_cart'; }, 320);
        }).catch(function(){
          directOfferTrack('direct_offer_submit_error', {
            submit_destination: 'quote_cart',
            error_type: 'cart_add_failed'
          });
          var loading = box.querySelector('.bj-do-loading');
          if (loading) loading.remove();
          btn.disabled = false;
          btn.textContent = '견적 신청 실패. 다시 시도';
        });
        return;
      }
      box.querySelector('.bj-do-copy').textContent = next ? 'AI 견적신청으로 이동합니다' : '설계 내역 복사됨';
      if (next) {
        directOfferTrack('direct_offer_submit_success', {
          submit_destination: 'native_rental_apply',
          expected_gift_low: displayTotalRange().low,
          expected_gift_high: displayTotalRange().high
        });
        setTimeout(function(){ try { close(); } catch(_){} next(); }, 420);
        return;
      }
      directOfferTrack('direct_offer_submit_success', {
        submit_destination: 'memo_copy',
        expected_gift_low: displayTotalRange().low,
        expected_gift_high: displayTotalRange().high
      });
      setTimeout(function(){ var b = box.querySelector('.bj-do-copy'); if (b) b.textContent = '지원금 쿠폰 받고 신청'; }, 1400);
    };
    mountQuoteJumpBehavior(box);
    if (state.cfg && state.current) {
      refreshModal(box);
      refreshCurrentGiftFromQuote(box);
    }
    selectedList().concat(allProducts().filter(hasGiftAmount).slice(0, 8)).forEach(function(p){
      loadOneReview(p).then(function(){ if (document.body.contains(box)) refreshModal(box); });
    });
    return true;
  }
  function showIntroLoading(box, keepUntilReady){
    if (box.querySelector('.bj-do-intro')) return;
    var overlay = document.createElement('div');
    overlay.className = 'bj-do-intro';
    overlay.setAttribute('data-keep-until-ready', keepUntilReady ? '1' : '0');
    overlay.innerHTML =
      '<div class="bj-do-intro-ring"><span class="bj-do-intro-num">0</span></div>' +
      '<div class="bj-do-intro-title">' + directCouponTitleHtml(DIRECT_COUPON_TITLE) + '</div>' +
      '<div class="bj-do-intro-sub"></div>';
    box.appendChild(overlay);
    var ring = overlay.querySelector('.bj-do-intro-ring');
    var num = overlay.querySelector('.bj-do-intro-num');
    var start = Date.now();
    var dur = 1350;
    (function tick(){
      if (!document.body.contains(overlay)) return;
      var k = Math.min(1, (Date.now() - start) / dur);
      var eased = 1 - Math.pow(1 - k, 3);
      var v = Math.round(eased * (keepUntilReady ? 95 : 100));
      ring.style.setProperty('--p', v);
      num.textContent = String(v);
      if (overlay.getAttribute('data-ready') === '1') return;
      if (k < 1 || keepUntilReady) requestAnimationFrame(tick);
      else if (!keepUntilReady) setTimeout(function(){ try { overlay.remove(); } catch(_){} }, 180);
    })();
  }
  function hideIntroLoading(){
    var overlay = document.querySelector('#bj-do-box .bj-do-intro');
    if (!overlay) return;
    overlay.setAttribute('data-ready', '1');
    var ring = overlay.querySelector('.bj-do-intro-ring');
    var num = overlay.querySelector('.bj-do-intro-num');
    var start = Date.now();
    var dur = 240;
    (function finish(){
      if (!document.body.contains(overlay)) return;
      var k = Math.min(1, (Date.now() - start) / dur);
      var v = Math.round(95 + (5 * k));
      if (ring) ring.style.setProperty('--p', v);
      if (num) num.textContent = String(v);
      if (k < 1) requestAnimationFrame(finish);
      else setTimeout(function(){ try { overlay.remove(); } catch(_){} }, 120);
    })();
  }
  window.__bjDirectOfferOpen = function(proceed){
    if (!state.cfg || !state.current) {
      if (!state.active && !isDirectApplyQuery()) return false;
      if (proceed) state.pendingProceed = proceed;
      state.pendingOpen = true;
      if (isDirectApplyQuery()) openModal(proceed, { allowShell: true, keepIntro: true });
      setTimeout(function(){
        if (!state.pendingOpen || (state.cfg && state.current)) return;
        var next = state.pendingProceed;
        state.pendingOpen = false;
        state.pendingProceed = null;
          if (next) next();
      }, 15000);
      return true;
    }
    state.pendingOpen = false;
    return openModal(proceed, { keepIntro: isDirectApplyQuery() && !state.ready });
  };
  document.addEventListener('click', function(e){
    var t = e.target;
    var btn = t && t.closest && t.closest('.bj-btn-rent-gift');
    if (!btn) return;
    if (window.__bjDirectOfferOpen(function(){
      if (typeof window.shoporder === 'function') window.shoporder('rent');
      else window.location.href = '/html/dh/counsel';
    })) {
      e.preventDefault();
      e.stopPropagation();
      if (e.stopImmediatePropagation) e.stopImmediatePropagation();
    }
  }, true);
  function activityKey(){ return 'bj_direct_offer_activity_v1'; }
  function loadHistory(){
    try {
      var cutoff = Date.now() - ((state.cfg.directOffer.activityLookbackHours || 48) * 3600000);
      return (JSON.parse(localStorage.getItem(activityKey()) || '[]') || []).filter(function(x){ return x && x.t >= cutoff; });
    } catch(_){ return []; }
  }
  function saveHistory(h){ try { localStorage.setItem(activityKey(), JSON.stringify(h.slice(-300))); } catch(_){} }
  function maskedName(seed){
    var surnames = ['김','이','박','최','정','강','조','윤','장','임','한','오','서','신','권','황','안','송','류','홍'];
    return surnames[seed % surnames.length] + 'OO';
  }
  function showActivity(){
    if (!state.cfg.directOffer.showActivity) return;
    var products = allProducts().filter(function(p){ return p.maxGift > 0; });
    if (!products.length) return;
    var hist = loadHistory();
    var used = {};
    hist.forEach(function(x){ used[x.k] = true; });
    var chosen = null, name = '';
    for (var i = 0; i < 80; i++){
      var p = products[Math.floor(Math.random() * products.length)];
      name = maskedName(Math.floor(Math.random() * 1000));
      var k = name + '|' + p.model;
      if (!used[k]) { chosen = p; hist.push({ k: k, t: Date.now() }); saveHistory(hist); break; }
    }
    if (!chosen) return;
    var toast = document.getElementById('bj-do-toast');
    if (!toast) { toast = document.createElement('div'); toast.id = 'bj-do-toast'; document.body.appendChild(toast); }
    toast.textContent = name + ' 고객 ' + (chosen.name || chosen.model) + ' 사은품 ' + won(money70(chosen)) + ' 신청 ' + nowTime();
    toast.classList.add('show');
    setTimeout(function(){ toast.classList.remove('show'); }, 5200);
    var recent = document.getElementById('bj-do-recent');
    if (recent) recent.textContent = '최근 ' + (chosen.category || '렌탈') + ' 신청';
  }
  function scheduleActivity(first){
    if (!state.cfg.directOffer.showActivity) return;
    var d = state.cfg.directOffer;
    var min = Math.max(10, Number(d.activityMinSeconds) || 40);
    var max = Math.max(min, Number(d.activityMaxSeconds) || 70);
    var wait = first ? 3000 : (min + Math.random() * (max - min)) * 1000;
    setTimeout(function(){ showActivity(); scheduleActivity(false); }, wait);
  }
  function init(){
    var path = location.pathname || '';
    if (!/(prod_view|dh_order\/rental\/d)/.test(path) && !lpTokens().length) return;
    loadCfg().then(function(cfg){
      if (!cfg) { state.active = false; return; }
      state.cfg = cfg;
      state.ready = false;
      injectStyles();
      Promise.all([loadProducts(), loadCurrentProduct()]).then(function(r){
        state.cats = r[0] || [];
        ensureCurrentSelected(r[1]);
        ensureLpSelected();
        if (!state.current) { state.active = false; return; }
        replacePrimaryProductImages(state.current);
        state.active = true;
        state.ready = true;
        mountTopBar();
        scheduleActivity(true);
        if (state.opened) {
          var box = document.getElementById('bj-do-box');
          if (box) {
            refreshModal(box);
            hideIntroLoading();
          }
          state.pendingOpen = false;
        } else if (state.pendingOpen) {
          state.pendingOpen = false;
          openModal(state.pendingProceed);
        }
        if (isDirectApplyQuery()) {
          setTimeout(function(){ if (!state.opened) openModal(state.pendingProceed); }, 450);
        }
        if (state.cfg.directOffer.autoOpen) {
          setTimeout(openModal, ((state.cfg.directOffer.openDelaySeconds || 2) * 1000));
        }
      });
    });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();

/* =========================================================================
 * [패치] SNS 아이콘 링크 교정 (2026-07-26)
 *   admin1 설정 sns_link1이 'billyjo.official'(인스타 핸들만)로 저장돼 스킨이
 *   href를 그대로 렌더 → 상대경로로 해석돼 /html/dh/billyjo.official 등 없는 주소(500)로 감.
 *   헤더 + 모바일/PC 푸터 3곳. 원본(admin1 sns_link1)이 정상 URL로 고쳐지면 이 패치는 자동 무동작.
 * ========================================================================= */
(function bjFixSnsLinks() {
  function fix() {
    var as = document.querySelectorAll('a.sns_icon[href]');
    for (var i = 0; i < as.length; i++) {
      var a = as[i];
      var raw = (a.getAttribute('href') || '').trim();
      if (!raw) continue;
      if (/^(https?:)?\/\//i.test(raw) || raw.charAt(0) === '/' || raw.charAt(0) === '#') continue; // 이미 정상
      if (/^(javascript|mailto|tel):/i.test(raw)) continue;
      var url = null;
      if (raw.indexOf('/') >= 0 && raw.indexOf('.') >= 0) url = 'https://' + raw;      // 도메인+경로만 적힌 경우
      else if (/^[A-Za-z0-9._]+$/.test(raw)) url = 'https://www.instagram.com/' + raw + '/'; // 인스타 핸들만
      if (!url) continue;
      a.setAttribute('href', url);
      a.setAttribute('target', '_blank');
      a.setAttribute('rel', 'noopener noreferrer');
    }
  }
  try {
    fix();
    document.addEventListener('DOMContentLoaded', fix);
    [300, 1200, 3000].forEach(function (d) { setTimeout(fix, d); });
  } catch (_) { }
})();

/* =========================================================================
 * [홈 PC 상품 그리드] 가변 높이 카드의 float 계단식 밀림 방지 (2026-09-15)
 *
 * 네이티브 홈 상품 묶음은 4열 float 레이아웃이다. 카드별 가격/혜택 줄 수가 달라지면
 * 다음 카드가 앞 카드의 float 아래로 밀리며 큰 빈칸이 생긴다. 홈 PC에서만 명시적인
 * 4열 Grid로 전환해 각 상품이 DOM 순서대로 정확히 4개씩 배치되게 한다.
 * 상품목록 페이지와 모바일 네이티브 레이아웃은 그대로 둔다.
 * ========================================================================= */
(function bjFixHomeDesktopProductGrid() {
  var pathname = (location.pathname || '/').replace(/\/+$/, '') || '/';
  if (pathname !== '/') return;

  document.documentElement.classList.add('bj-home-product-grid');
  var style = document.createElement('style');
  style.id = 'bj-home-product-grid-style';
  style.textContent = [
    '@media(min-width:769px){',
    'html.bj-home-product-grid .prodList_wrap .prod_scroll .pc_prod_list{display:grid!important;grid-template-columns:repeat(4,minmax(0,1fr))!important;column-gap:0!important;row-gap:28px!important;height:auto!important}',
    'html.bj-home-product-grid .prodList_wrap .prod_scroll .pc_prod_list>.item{float:none!important;width:auto!important;height:auto!important;margin:0!important}',
    '}'
  ].join('');
  (document.head || document.documentElement).appendChild(style);
})();

/* =========================================================================
 * [모듈 A] skin-css/inject.js — 빌리조 사이트 전역 패치
 * ========================================================================= */
// BillyJo Inject - Auto-generated from logscript
// Generated: 2026-04-15

(function() {
  // === CSS Injection ===
  var css = "\n/* Hide categories from navigation */\n.gnb__menu a[href*=\"prod_list/11-\"],\n.gnb__menu a[href*=\"prod_list/5-\"],\n.gnb__menu a[href*=\"prod_list/10-\"],\n.gnb__menu a[href*=\"prod_list/4-\"],\n.gnb__menu a[href*=\"prod_list_agency\"],\n.gnb__menu a[href*=\"btob\"],\n.menu__gsnb a[href*=\"prod_list/7-1273\"],\n.menu__gsnb a[href*=\"prod_list/7-1332\"],\n.menu__gsnb li:has(> a[href*=\"prod_list/7-1273\"]),\n.menu__gsnb li:has(> a[href*=\"prod_list/7-1332\"]),\n.category__wrap a[href*=\"prod_list/11-\"],\n.category__wrap a[href*=\"prod_list/5-\"],\n.category__wrap a[href*=\"prod_list/10-\"],\n.category__wrap a[href*=\"prod_list/4-\"],\n.category__wrap a[href*=\"prod_list_agency\"],\n.category__wrap a[href*=\"btob\"] {\n  display: none !important;\n}\nli.gnb__menu:has(> a[href*=\"prod_list/11-\"]),\nli.gnb__menu:has(> a[href*=\"prod_list/5-\"]),\nli.gnb__menu:has(> a[href*=\"prod_list/10-\"]),\nli.gnb__menu:has(> a[href*=\"prod_list/4-\"]),\nli.gnb__menu:has(> a[href*=\"prod_list_agency\"]),\nli.gnb__menu:has(> a[href*=\"btob\"]) {\n  display: none !important;\n}\n\n/* Center align GNB top menu bar */\nul.new-gnb {\n  justify-content: center !important;\n}\n\n/* Center align mobile/category bar */\n.category__wrap {\n  display: flex !important;\n  justify-content: center !important;\n  gap: 10px 20px !important;\n  flex-wrap: wrap !important;\n  padding: 10px 0 !important;\n}\n.category__wrap a {\n  line-height: 1.5 !important;\n}\n\n/* Hide native 인터넷 (6-1198) entries — promoted to top-level via JS */\n.menu__gsnb a[href*=\"prod_list/6-1198\"],\n.menu__gsnb li:has(> a[href*=\"prod_list/6-1198\"]),\n.all__depth2 a[href*=\"prod_list/6-1198\"],\n.all__depth2 li:has(> a[href*=\"prod_list/6-1198\"]),\n.prod_list__cate li[onclick*=\"6-1198\"],\n.aside_sub a[href*=\"prod_list/6-1198\"],\n.aside_sub li:has(> a[href*=\"prod_list/6-1198\"]) {\n  display: none !important;\n}\n\n/* Change 이벤트/기획전 button color to match logo blue */\na.right__event[href*=\"display\"] p {\n  background-color: #0838f8 !important;\n}\n/* PC: 네이티브 이벤트/기획전 버튼 즉시 숨김 — inject 재구성 전(FOUC) 좁은 PC폭(769~1199px)에서\n   position:absolute .top__right이 카테고리 메뉴바를 침범하는 겹침 방지. (재구성 후엔 어차피 숨김) */\n@media(min-width:769px){\n  .gnb__right a.right__event[href*=\"display\"] { display: none !important; }\n}\n\n/* Cart badge circle */\n.cart__count {\n  background-color: #0838f8 !important;\n}\n\n/* Dropdown submenu background */\n.all__depth2 {\n  background-color: #0838f8 !important;\n}\n\n/* 이벤트/기획전 바로가기 inline button */\na[href*=\"display\"][style*=\"ff3700\"] {\n  background-color: #0838f8 !important;\n}\n\n/* 제휴카드 할인가 label and sale price text (only fee2, not fee) */\n.fee2 .label,\n.fee2 .price.sale,\n.fee2 .price.sale strong {\n  color: #0838f8 !important;\n}\n\n/* Headset icon - no filter needed, it's already dark */\n\n/* Category hover color - override all orange hover rules */\n.gnb__menu a:hover,\n.gnb__menu:hover > a,\n.new-gnb .gnb__menu > a:hover,\n.new-gnb .gnb__menu > a.active,\n.category__wrap a:hover,\nli.gnb__menu:hover,\nli.gnb__menu:hover > a,\n.all_cate > li > a:hover,\n.all_cate > li > a:focus,\n.new-gnb .gnb__all .all__menu .all__depth3 a:hover,\n.w_gnb4 .w_dp02 > .on > a,\n.w_gnb4 .w_dp03 a:hover,\n.pc_gnb4 .p_dp2 > .on > a {\n  color: #0838f8 !important;\n}\n\n/* Active depth1 background */\n.new-gnb .gnb__all .all__menu .all__depth1 a.active {\n  background-color: #0838f8 !important;\n}\n\n/* Slider dots handled by global .slick-dots rule below */\n\n/* Active border top */\n.active .gsnb_box {\n  border-top-color: #0838f8 !important;\n}\n.active > .gsnb_3dep_box {\n  border-top-color: #0838f8 !important;\n}\n\n/* Mobile category hover */\n.pc.m_cate li a:hover {\n  background-color: #0838f8 !important;\n}\n\n/* 간편 실시간 문의 button — 파란 글리프 GIF에 맞춰 흰 배경 + 파란 테두리 */\n.quick .org a {\n  background-color: #fff !important;\n  border: 2.5px solid #0838f8 !important;\n  color: #0838f8 !important;\n}\n.quick .org a span {\n  color: #0838f8 !important;\n}\n\n/* Replace q_call icons with blue versions */\nimg[src*=\"q_call.png\"] {\n  content: url(https://cdn.jsdelivr.net/gh/billyjo-appsilon/billyjo-inject@49a0fb2/icons/text.webp) !important;\n  width: 51px !important;\n  height: 51px !important;\n  object-fit: contain !important;\n}\nimg[src*=\"q_call_red\"] {\n  content: url(https://cdn.jsdelivr.net/gh/billyjo-appsilon/billyjo-inject@49a0fb2/icons/phonecall.webp) !important;\n  width: 51px !important;\n  height: 51px !important;\n  object-fit: contain !important;\n}\n\n/* Board active title */\n.board--style01 > li.active .board__tit .tit__param01 {\n  color: #0838f8 !important;\n}\n\n/* Month selector - keep original gray, blue on hover */\n.month > div a.month_box {\n  background-color: rgb(191, 190, 188) !important;\n}\n.month > div:hover a.month_box,\n.month > div.on a.month_box {\n  background-color: #0838f8 !important;\n}\n\n/* === Product Detail Page === */\n\n/* 렌탈(소유권이전) text */\n.dh_orange {\n  color: #0838f8 !important;\n}\n\n/* 카드할인가 box */\n.box.org {\n  background-color: #0838f8 !important;\n}\n\n/* 제휴카드안내 button */\na[href=\"javascript:\"]:has-text(\"제휴카드\") {\n  background-color: #0838f8 !important;\n}\n\n/* 렌탈신청 / 렌탈신청하기 button */\nbutton.plain.ok,\n.plain.ok {\n  background-color: #0838f8 !important;\n}\n\n/* 카드할인가 price in table */\ntd.red.card_dc b {\n  color: #0838f8 !important;\n}\n\n/* 간편 실시간 문의 popup title */\n.call_tit {\n  background-color: #0838f8 !important;\n}\n\n/* 주문혜택 text */\n.intro__param03 {\n  color: #0838f8 !important;\n}\n\n/* Slider dot - only active one is blue */\n.slick-dots li button {\n  background: rgb(191, 190, 188) !important;\n}\n.slick-dots li.slick-active button {\n  background: #0838f8 !important;\n}\n\n/* Hide 9353658f banner image */\nimg[src*=\"9353658f65d55314184dbf6824f6b68e\"] {\n  display: none !important;\n}\n\n#livePriceTable.lpt-empty { display: none !important; }\n\n/* Center product detail content */\n.prod_view_detail {\n  max-width: 1100px !important;\n  margin: 0 auto !important;\n  padding-right: 0 !important;\n}\n/* Hide rental comparison card (replaced by price table) */\n.prod_view_bot.card {\n  display: none !important;\n}\n\n/* === Product List Page === */\n\n/* Sidebar filter count numbers (inline style override) */\nlabel span[style*=\"dd5119\"] {\n  color: #0838f8 !important;\n}\n\n/* === Benefit Section === */\n\n/* 주문혜택 benefit intro text */\n.intro__param02 {\n  color: #0838f8 !important;\n}\n\n/* Benefit active card border/accent */\n.cs__benefit .slick-active,\n.cs__benefit .slick-current {\n  border-color: #0838f8 !important;\n}\n\n/* Benefit popup number highlight */\n.cs__popup .number {\n  color: #0838f8 !important;\n}\n\n/* Benefit slider icons - replace inline background-image with line-style SVG */\n.benefit__list .item, .cs__popup li[style*=\"benefit_img\"] {\n  background-size: 72px 72px !important;\n  background-position: right 18px center !important;\n  background-repeat: no-repeat !important;\n  padding-right: 100px !important;\n}\nli[style*=\"benefit_img01\"] { background-image: url(\"https://cdn.jsdelivr.net/gh/billyjo-appsilon/billyjo-inject@main/icons/benefit-zerocost.svg\") !important; }\nli[style*=\"benefit_img02\"] { background-image: url(\"https://cdn.jsdelivr.net/gh/billyjo-appsilon/billyjo-inject@main/icons/benefit-warranty.svg\") !important; }\nli[style*=\"benefit_img03\"] { background-image: url(\"https://cdn.jsdelivr.net/gh/billyjo-appsilon/billyjo-inject@main/icons/benefit-gift.svg\") !important; }\nli[style*=\"benefit_img04\"] { background-image: url(\"https://cdn.jsdelivr.net/gh/billyjo-appsilon/billyjo-inject@main/icons/benefit-delivery.svg\") !important; }\nli[style*=\"benefit_img05\"] { background-image: url(\"https://cdn.jsdelivr.net/gh/billyjo-appsilon/billyjo-inject@main/icons/benefit-apply.svg\") !important; }\nli[style*=\"benefit_img06\"] { background-image: url(\"https://cdn.jsdelivr.net/gh/billyjo-appsilon/billyjo-inject@main/icons/benefit-privacy.svg\") !important; }\nli[style*=\"benefit_img07\"] { background-image: url(\"https://cdn.jsdelivr.net/gh/billyjo-appsilon/billyjo-inject@main/icons/benefit-fast.svg\") !important; }\nli[style*=\"benefit_img08\"] { background-image: url(\"https://cdn.jsdelivr.net/gh/billyjo-appsilon/billyjo-inject@main/icons/benefit-discount.svg\") !important; }\nli[style*=\"benefit_img09\"] { background-image: url(\"https://cdn.jsdelivr.net/gh/billyjo-appsilon/billyjo-inject@main/icons/benefit-transfer.svg\") !important; }\nli[style*=\"benefit_img10\"] { background-image: url(\"https://cdn.jsdelivr.net/gh/billyjo-appsilon/billyjo-inject@main/icons/benefit-headset.svg\") !important; }\n\n/* Replace 자가관리 badge icon */\nimg[src*=\"482e20b9860dcd908c01baf733cbfec2\"],\nimg[src*=\"26d7833b590e101e709069aea9dbd52f\"],\nimg[src*=\"81872628b3b4fc81fd9d6ae1e54820cd\"] {\n  content: url(data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAFQAAABUCAYAAAAcaxDBAAAACXBIWXMAAAsTAAALEwEAmpwYAAAHCElEQVR4nO2dS2gVVxjH/5mrIpFUQYJgEoyCiTYgtMs+BBVfqxTcFLWK4iutQrtRjLpQwQe4aDeGZlEjjbFGtN1EYhQF+xBFIoTER9TmCuoi2WhNggbGU75MzsyZuTNzZ27OPO6984ch50zunLnzu+d9vvNNCWMMieRJkZhWIgBTcr0wlcLHAFYB+ALAIgBzAcwCUIL8EhXR1wBeAXgE4C8AXaqKB7kkVuKnyKdSmAbgGwDfAfgEha1uAKcB/KqqGJMONJXCVwB+BDAPxaXnAH5QVfwuBWgqhY8A/Azga/H8jBnA+vXAqlVAbS0wdy4waxZQkmcFnh7/9Wvg1Svg8WOgqws4dw4YHc346G8Adqoq/suSIHM8FIVVKQrrUxTG+DFvHmMtLazg1dKiPav47BMsqtyYucGsVBT2XEzw4EHGRkZY0Wh0VHtmC9Q0sfEFVFFYmaKwHjGh9nZWtGpvz4BKbMr8AD0nJnDlStSPFL06OjKgtnkCqiisXrzw/PmoHyU+IhYWqPWuQBWFTVUU9i+/oLEx6keInw4cMAElVlPdgG7hH66qYmx4OOqvHz8RE2IjQN1qYmjpRX3LA4cPa33NRGYRkyNHTKcabDv2qRRqJ8aymD4dGBlB6EqnjfvSF6+ujm/6dP27d3p0sapq7MTivodn423boilOu3YZRYnCcU5/+3ZTsd9jV+Q/54GVK3P/5YpFK1aYop/xgAh0MQ8sosm4HNTQMF51+DroGq9qbfWXdl8fAtNinda4aCozA2iFHtBDiZxkYVRhB7RMD+ihRE6yMCqzAzpND+ghf2pqAlTVfJw9a/6M9f90jVdt3Jh5vXj09CA0WRjpsWRNSbISoPkG9OVLFJUCB5pOm+M2Swu2am723wV6+tQcnz9fbvqRAx0d1b64qN7e4O7X2WmEFy4ESksRugIFevly5rlTp4K519275h9vyxZEI2Esr49NZejOnYzJWP04cULuWHtggLHaWvM9Bgflpe8kCzPb6Ttp9eamTebit3evEW9sBE6elJcz16wBnjwxzlHft7wc+WWK4wZzjeUBL13SGohnz7Qwh0raty/3+pnA7d5tPn/smDYAiEpTgoZ57RpQV6eFW1q0v5OFSi0ygbx1K7POrq9HpJJW5G/csIe5fLkRp1aXoK5bZ5wjqF6Hn5QrqapYssQMk6oUGnZGDVMq0AULzHErTCeoBGPtWm/3OHrUyNVcVDd3dxuloGCA0nJCZ6cGyAmmFeqOHdo1XpciDh3S0ifR39u3gePHo+lvhlKHVldrucXLA9Jn/Mw08WtOn9aMujZvjhfIwFr50oAfknK+W+6PWslsk2QlQCUrASpZCVDJEi1HdNtwWp+JQuk8shwh0Twql6pqu19iBTTfZAc0KfKSlQCVrARo3EdKk9HQEDA4aMSDmPAI+h6xAnr1qjZGD7JxDPoeU4Js+byIZpz8TJKIXR8vCntaL1Y51Itogtm6NO2msLuASaMU9xyqesgRZGTrJ5eJouUPqiac9OhR5lpTURX5ap/Dv2wWz2TlHCXQyIt8RYFZSweaQ1tbjfDq1YbxARVLv7mRlpplT5bkHdDNQn+Plnk5ULFIkuMCJ4n1LDdoyNZtitp8MvQ6tM9iNjhnTrDdpoIHWlcHvH0LDAxoOc2t4y3azLvZesZJkbTypaWZIO0McbONcmhtftkyFCZQMsW5eNH5/7QZd/Zs8zmx6Oayg4Ng+l3bzxug5FWm2aVu4wZiTopis25B9kN50R0eRkFIWg6lfmaPj2JrVz+K/VZZorqZGkBq1MIw3ZEGlPqY5SFbDd+86TwUtVY/9GOHMZUXWCvf1GTkWJrQ8LPr2KvIFlW0R3XT/fvhAx3jexbHxnLf78lFMHkucZsdEkWjJq+f9aqlS7Xt6m4jslz0/r05agf0LYDxjg11vK1dnDC03INlHY3prXb1XEEYRzjJ0ogO2wGlUfBsPh6OAqgXxWWCxDJn8NKu2/SQB7zOBhWzHuq0xvXADujfPEAm3TLVbNlX6fUIohslS9evm6L/2AHt4oG2tpC+VR7LwqgrA6iq4jGAexQmf0RnzoT7BfNJxEbw2XRvgl2mh9tUCrTl9Be+NEH1RKF5FxuapOUIzTmQRxyhUdqqqjCyX+JMMEBngom7S8nuLp0cspIz0mJXR64OWZ1cBl+4wIpW7ZN1GSw4tU6LCe3fX1w+RUdGtHZk0k6tBagVisJ6E7frTHS7XuHGzOuLAegVDhvE8zRZu2GD5smxpgaorARmzgSUWKwBeNeHD8CbN8CLF0B/vzZKdHgxAHXlG7K9GMDPqytoN/pPRfrqiu9VFX8E+XIVci38KQpb3YG+XMXh9T/kuvVLADUAKgHMjMvCnw99APAGwAsA/QD+pPmhUF7/kyi78i03Ie76H1Eeqp5s+nEFAAAAAElFTkSuQmCC) !important;\n}\n\n/* === Mobile specific === */\n\n/* Active category text and underline */\n.category__wrap a.on,\n.mobile__gnb a.on,\n.gnb__cateogry a.on {\n  color: #0838f8 !important;\n  border-bottom: none !important;\n}\n.category__wrap a.on::after,\n.mobile__gnb a.on::after,\n.gnb__cateogry a.on::after {\n  display: none !important;\n}\n\n/* Active subcategory - blue bg, white text */\n.pc.m_cate li.on,\n.prod_list__cate li.on {\n  background-color: #0838f8 !important;\n  color: #ffffff !important;\n}\n\n/* 검색결과 button */\n.mo_filter_wrap a.ok {\n  background-color: #0838f8 !important;\n}\n\n/* 스마트필터 icon */\n.mo_filter_wrap img[src*=\"mo_filter\"],\nimg[src*=\"mo_filter\"] {\n  filter: brightness(0) saturate(100%) invert(14%) sepia(100%) saturate(7500%) hue-rotate(228deg) brightness(98%) contrast(103%) !important;\n}\n.prod_mo_filter > a::before {\n  background: #0838f8 !important;\n  -webkit-mask: url(/image/sub/mo_filter.png) no-repeat center / 100% !important;\n  mask: url(/image/sub/mo_filter.png) no-repeat center / 100% !important;\n}\n.filter__sort::before {\n  background: #0838f8 !important;\n  -webkit-mask: url(/image/sub/mo_filter2.png) no-repeat center / 100% !important;\n  mask: url(/image/sub/mo_filter2.png) no-repeat center / 100% !important;\n}\n.prod_mo_filter > a,\n.sort__tit {\n  color: inherit !important;\n}\n.sort__tit::before,\n.sort__tit::after {\n  color: #0838f8 !important;\n  border-color: #0838f8 !important;\n}\n\n/* Total count number */\nb.m_total_cnt {\n  color: #0838f8 !important;\n}\n\n/* Dropdown submenu background - white */\n.gnb__menu .menu__gsnb {\n  background-color: #ffffff !important;\n  /* Override inline left:130% on 물·공기·청소가전 (구 정수기·환경) — center under parent like other menus */\n  left: 50% !important;\n  transform: translateX(-50%) !important;\n}\n/* Invisible bridge to preserve hover when mouse traverses gap between menu and submenu */\n.gnb__menu .menu__gsnb::before {\n  content: \"\";\n  position: absolute;\n  left: -20px;\n  right: -20px;\n  top: -32px;\n  height: 32px;\n  background: transparent;\n}\n/* Keep submenu visible while hovering it directly (in case parent hover slips) */\n.gnb__menu:hover .menu__gsnb,\n.gnb__menu .menu__gsnb:hover {\n  display: block !important;\n}\n\n/* Replace 방문관리 badge icons */\nimg[src*=\"48b1a4742387bc142eb517efe727f761\"],\nimg[src*=\"bfa152f515994c9358ecd6b0f64b17a3\"],\nimg[src*=\"f8c5799a7f777e5534cbb96a59e13529\"],\nimg[src*=\"5c48f9cb457af0e581e11cc74aa65143\"],\nimg[src*=\"03ab60d0e08bf5609dd07aec0cc7db15\"],\nimg[src*=\"49509ccee80aad14fd365d342c1c7e3c\"],\nimg[src*=\"7ee45ed05b34833a69acdf917960839b\"],\nimg[src*=\"60b7c4bd9c9a46c7e91dc40d3ee9c66d\"] {\n  content: url(data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAFQAAABUCAYAAAAcaxDBAAAACXBIWXMAAAsTAAALEwEAmpwYAAAHT0lEQVR4nO1dW2gVVxRdmVGRSGpAopAHKqiJBoT2Q0RbwYCPD8GiKMVYogastn60X2L0J36I/rU/hgaskfiIEW0RFRMfAduIiihc4ltqBPXDIJiaGzQwnrIzmXvPzJ2ZO+9X7oKBM3Nn5syse87Z++y9Z58ixhgK8A6Ch/cqAMAEpxeKIhYAWAngawA1AMoBlAIoQrxAXfQ9gDcAHgP4B0C3JOGhk5sV2enyoohJAL4H8BOAL5Fs3ANwGEC7JGHEc0JFEd8C+BXATIwvvATwiyThT08IFUV8AeB3AN/xx6dMATZtAlauBKqrgfJyoLQUKIpZh6fXf/8eePMGePIE6O4GTpwAhodzTu0A8IMk4b88N2SGmyCwKkFgDwSBMWWbOZOxtjaWeLS1ye/Kv/sYF1VmnJmRWSkI7CV/w337GEun2bjB8LD8zhpS+4kbW4QKAisRBJbib9TZycYtOjtzSCVuSuwQeoK/waVLYb9S+Lh4MYfUk5YIFQS2lr/w1KmwXyU6IC40pK41JVQQ2ERBYP8qFzQ1hf0K0cPevSpCiauJZoRuVU6uqmJsaCjsx48eiBPihiN1m4pDjRb1o1JobpZ1zQLUIE7271cd2qmr2Isiqsfmspg8GUinETj6+7P10oPPmoXIgp7v48fM7nxJkrnjjSNk6BgFzYDCwKFDQGurXN6+HWhp0T+PZjEvXrira/p0oKzM+fX19cCRI5ndFUpj5MfPDmVcOH3a2fjS3q6WgnrYsSP7O51v9BuVjdDXlyNtbW/auu2io0N1v1N6Y+h8pVBDxrgCTDE/w9YoyJQJbZevyBQypXjgwAFrz9zQ4F2dmvoq9AgtyRQyJXc4fjz32GN5pPEUa9YAtbXBEqrhqESP0EmZQqbkDg0uXoCI5/+QzZsRKWg4muTaBeI3btyQt6gSagRfCT12LPcYqRo8UV7gwgXg/n0kn9DNOq2qt9caocuWAY2N1uppakJkENkuX1MTn24eGKHHfZLys2cDqZT7mVLsCG3wUE3hUVxsTU0KA5Ht8lpcvw6cOQNfsHAhsFNlM4oIoatW2euKdroduXkVw4nXIEOMV/CU0LIydxacJIC3h2YiHiTJ+4oGBoCbN4Fbt+TAgp4e+fjy5XKAxOLFwJIlxn8IXf/2bf56nj8H1q3L7p87B8yZY36NU9urKGbLkjQW08WZ70zNbk6RTjN28KB1s9rhw+58/1rTHu37BQ1nozz6KpSGh4EtW4CzZ61fs2uX3Ho7O43Podba1aUeuyMz1PjZQts1BucNGxi7fTv3PDpGv/HnXrvmrBUmuoX29qqnkm1tsg6pxaJF8m/U8pRpKalIdXX266TxkJfaQTsaA9NDGxv1yVRAv9F0063hhISLkS8qUSHh58/nH2/9MD4nitClS7NlEkwbNwJ37uSeR8dIePGtc/VqezMdUmHsbrETSul0rrBRtupqY9WJrjFTnbzwenrxnnpCydcWWlwsCxtyomnx7Jn+NXSukfCKAwKfKV2+DLx7l9VN168Hpk2Tu7jZTCmK0JspBUZoEqFHaOHDL49RINRjFAhNssV+QGOi88PN4XcdkSK0q0vth/JDOPpdh+eEijZnIGZxoPmCcq0gaGdepFqo3aBcKwhaBSwIpai3UMlCiyCXrVMPJhlCzLyUZLHyOnYqVl1+lk3nWD7/OUWrhElo6F2+ImbR0pGJbVrFOdKsGpL51rh7d7Q/swk8timVyhLKd0lKXGAEfpwlb6gVten1a4SKwMfQBw/U+zNm+Ks2JZ7Q2lrgwwf5wy1qaWaKNx8nRSGMcUAoUr5YJxxRJ8dH3lnO3LlyKE8iCc0XbtjcLFvmefBd10kALZEZpsvYV0LzhRuezROOE8bHuonUQ5WuOzSERGBCWMG2tbXWYvLdQvlymYRaEJ7UCXEOtu3pMZ6Kaocf+rODMOX5JuVbWrIt1ssYdq1v38i/rwV9GBY0oSPKN4sjI+6/90yl1MkErIBmTV7GuytRfxSEZjYjc4JPn9S7eoR+ADCq2JDirVVxgkBdXf4QRprTK9NQLYJMq6ERokN6hNIseJoyHw6DUCuIioFEYzN4rac2PVIKSQgr9BuPMmyN4qEeoZl44ytXvK28tdVZuKEfapRXuHpVtXtTj9BupXDyZEBPFWNoOOrOIVSS8ATAXSpTPqKjR4N9wDiBuOFyNt0d4y43w60oYiuAPxTXBI0TScsuNuAycoRsDpQRhxNK2yQJ2eZXSCboYzLBQrpLj9NdGiVkpWSk4x0XnSZkNUoZ7DR9WxLgOmUwl9S6n7/Rnj3jK6doOi3LEddJrTlSKwSB9fE3LKRdZxVmnFldGICWcKjnj5OxllI+rlgBzJsHVFYCU6cCQiR8ANbx+TMwOAi8egU8fSrPEg0WBiBVfme+hQHsLF2xFsBv43Tpip8lCX/5ubgKpRb+CsnGPV8XVzFY/ocyu34DYB6ASgBTo+L4s4HPAAYBvALwFMDfZB8KZPmfAvIjbq0JUcf/IkGRJSqY/bIAAAAASUVORK5CYII=) !important;\n}\n\n/* BEST badge */\n.best-pill {\n  position: absolute !important;\n  top: 12px !important;\n  left: 12px !important;\n  z-index: 50 !important;\n  display: flex !important;\n  align-items: center !important;\n  justify-content: center !important;\n  width: 44px !important;\n  height: 22px !important;\n  background: linear-gradient(135deg, #4a7cff, #0838f8) !important;\n  color: #fff !important;\n  font-size: 11px !important;\n  font-weight: 800 !important;\n  letter-spacing: 1px !important;\n  border-radius: 6px !important;\n  line-height: 1 !important;\n  pointer-events: none !important;\n}\n\n/* Management icons bigger on mobile */\n@media (max-width: 768px) {\n  .event img[src*=\"482e20b9860dcd908c01baf733cbfec2\"],\n  .event img[src*=\"48b1a4742387bc142eb517efe727f761\"],\n  .event img[src*=\"bfa152f515994c9358ecd6b0f64b17a3\"],\n  .event img[src*=\"f8c5799a7f777e5534cbb96a59e13529\"],\n  .event img[src*=\"5c48f9cb457af0e581e11cc74aa65143\"],\n  .event img[src*=\"26d7833b590e101e709069aea9dbd52f\"],\n  .event img[src*=\"03ab60d0e08bf5609dd07aec0cc7db15\"],\n  .event img[src*=\"49509ccee80aad14fd365d342c1c7e3c\"],\n  .event img[src*=\"81872628b3b4fc81fd9d6ae1e54820cd\"],\n  .event img[src*=\"7ee45ed05b34833a69acdf917960839b\"],\n  .event img[src*=\"60b7c4bd9c9a46c7e91dc40d3ee9c66d\"] {\n    transform: scale(1.5) translateX(3px) !important;\n    transform-origin: top right !important;\n  }\n  .best-pill {\n    left: 9px !important;\n  }\n\n}\n\n/* === Global orange override === */\n\n/* All elements with inline dd5119 color */\n[style*=\"dd5119\"],\n[style*=\"DD5119\"] {\n  color: #0838f8 !important;\n}\n[style*=\"background-color: #dd5119\"],\n[style*=\"background-color:#dd5119\"],\n[style*=\"background-color: #DD5119\"],\n[style*=\"background-color:#DD5119\"] {\n  background-color: #0838f8 !important;\n}\n\n/* ff7a4c / ff6325 / ff9752 / e8601a inline styles */\n[style*=\"ff7a4c\"], [style*=\"FF7A4C\"],\n[style*=\"ff6325\"], [style*=\"FF6325\"],\n[style*=\"ff9752\"], [style*=\"FF9752\"],\n[style*=\"ff1818\"], [style*=\"FF1818\"],\n[style*=\"e8601a\"], [style*=\"E8601A\"] {\n  color: #0838f8 !important;\n}\n\n/* 제휴카드안내 button in rental comparison (exclude month_box) */\n.card a[href=\"javascript:\"]:not(.month_box),\n.rantal_wrap a[href=\"javascript:\"]:not(.month_box) {\n  background-color: #0838f8 !important;\n}\n\n/* Rental card red_small text */\n.red_small,\n.red,\ntd.red {\n  color: #0838f8 !important;\n}\n\n/* 전체보기 button if orange */\n.cs__benefit a {\n  border-color: #0838f8 !important;\n}\n\n/* Product list hover overlay - blue background, white text */\n.prod_list .thumb::before {\n  border-bottom-color: #0838f8 !important;\n}\n.prod_list .thumb::after {\n  color: #ffffff !important;\n}\n.prod_list .go {\n  background: #0838f8 !important;\n}\n\n/* Subcategory hover */\n.prod_list__cate > li:hover {\n  background-color: #0838f8 !important;\n  color: #ffffff !important;\n}\n\n/* Search page colors */\n.search__keyword,\n.search_keyword,\n.search-keyword,\n.keyword,\n.search__tit,\n.search_result .keyword,\n.result__keyword {\n  color: #0838f8 !important;\n}\n.search__count,\n.search_count,\n.result__count,\n.search_result b,\n.search_result strong {\n  color: #0838f8 !important;\n}\n.search__line,\n.search_line,\n.search__tit,\n.search-page hr,\n.search_result {\n  border-color: #0838f8 !important;\n}\n[style*=\"color: #dd5119\"],\n[style*=\"color:#dd5119\"],\n[style*=\"color: #e65100\"],\n[style*=\"color:#e65100\"],\n[style*=\"color: #ff6600\"],\n[style*=\"color:#ff6600\"],\n[style*=\"color: rgb(221, 81, 25)\"],\n[style*=\"border-bottom: 2px solid #dd5119\"],\n[style*=\"border-bottom: 2px solid rgb(221, 81, 25)\"] {\n  color: #0838f8 !important;\n  border-color: #0838f8 !important;\n}\n\n/* === Order page orange → blue === */\n.btn_large.c1,\nbutton.plain.btn_large.c1 {\n  background-color: #0838f8 !important;\n}\nem.dh_red,\n.dh_red {\n  color: #0838f8 !important;\n}\nh3.part_tit,\n.order-field,\n.cart-list {\n  border-top-color: #0838f8 !important;\n}\ntable.order-field thead tr,\ntable.cart-list thead tr {\n  border-top-color: #0838f8 !important;\n}\n.red_box {\n  border-top-color: #0838f8 !important;\n}\ntd.red.card_dc,\ntd.red.card_dc a,\ntd.red.card_dc b,\n.card_dc,\n.card_dc a {\n  color: #0838f8 !important;\n}\n\n\n/* === Combined Month + Payment Section === */\n\n.prod_view_bot.card .card__top {\n  background: #f8f9ff !important;\n  border: none !important;\n  border-radius: 12px 12px 0 0 !important;\n  padding: 16px 20px !important;\n  margin-bottom: 0 !important;\n}\n.prod_view_bot.card .card__top p {\n  font-size: 14px !important;\n  color: #333 !important;\n}\n.prod_view_bot.card .card__top span {\n  color: #0838f8 !important;\n  font-weight: 700 !important;\n}\n\n.month {\n  display: flex !important;\n  gap: 8px !important;\n  flex-wrap: wrap !important;\n  padding: 12px 0 !important;\n}\n.month > div {\n  flex: 1 !important;\n  min-width: 120px !important;\n}\n.month > div a.month_box {\n  display: flex !important;\n  flex-direction: column !important;\n  align-items: center !important;\n  justify-content: center !important;\n  padding: 14px 10px !important;\n  border-radius: 10px !important;\n  border: 2px solid #e0e0e0 !important;\n  background: #fff !important;\n  transition: all 0.2s ease !important;\n  text-decoration: none !important;\n  height: auto !important;\n}\n.month > div a.month_box:hover {\n  border-color: #0838f8 !important;\n  background: #f0f3ff !important;\n}\n.month > div.on a.month_box {\n  border-color: #0838f8 !important;\n  background: #0838f8 !important;\n  color: #fff !important;\n  box-shadow: 0 4px 12px rgba(8, 56, 248, 0.3) !important;\n}\n.month > div.on a.month_box p {\n  color: #fff !important;\n}\n.month > div a.month_box p.fz14 {\n  font-size: 12px !important;\n  color: #888 !important;\n  margin-bottom: 4px !important;\n}\n.month > div a.month_box p.fz16 {\n  font-size: 15px !important;\n  font-weight: 700 !important;\n  color: #222 !important;\n}\n.month > div.on a.month_box p.fz14,\n.month > div.on a.month_box p.fz16 {\n  color: #fff !important;\n}\n\n.month_click {\n  display: none !important;\n}\n@media (min-width: 768px) {\n  .fix_price.hide-767 {\n    display: flex !important;\n    gap: 18px !important;\n    align-items: center !important;\n    /* 좌측정렬 — 바로 위 .prod_name(렌탈(소유권이전)·모델명)과 왼쪽 끝을 맞춘다.\n       center 였을 때 칩이 형제보다 79.7px 안쪽으로 밀려 축이 어긋나 보였다. */\n    justify-content: flex-start !important;\n    flex-wrap: wrap !important;\n  }\n  /* bugfix: 네이티브 .box(라벨+가격)가 inject의 flex-row 부모 안에서 좌우/상하 정렬이 깨짐 → 박스 레이아웃을 명시 */\n  .fix_price.hide-767 .box {\n    flex: 0 1 auto !important;\n    min-width: 0 !important;\n    max-width: 100% !important;\n    display: flex !important;\n    flex-direction: row !important;\n    align-items: center !important;\n    justify-content: space-between !important;\n    gap: 10px !important;\n  }\n  /* 카드할인 없는 제품의 .box.org(카드할인가)는 inline style=display:none — 항상 존중(빈 박스 강제 노출 방지) */\n  .fix_price.hide-767 .box[style*=\"none\"] {\n    display: none !important;\n  }\n  .fix_price.hide-767 .box .tit {\n    flex: 0 0 auto !important;\n    margin: 0 !important;\n    line-height: 1.2 !important;\n    white-space: nowrap !important;\n  }\n  .fix_price.hide-767 .box .align-r {\n    flex: 0 0 auto !important;\n    text-align: right !important;\n    margin: 0 !important;\n    line-height: 1.2 !important;\n  }\n}\n@media (max-width: 767px) {\n  .prod_view_top .fix_price,\n  .prod_view_top .prod_name {\n    display: none !important;\n  }\n}\n\n/* === Sticky Bottom Bar v4 === */\n#billyjo-bottom-bar {\n  position: fixed !important;\n  bottom: 0 !important;\n  left: 0 !important;\n  right: 0 !important;\n  z-index: 9999 !important;\n  background: #fff !important;\n  border-top: 1px solid #e0e0e0 !important;\n  box-shadow: 0 -4px 20px rgba(0, 0, 0, 0.08) !important;\n  padding: 0 !important;\n  transform: translateY(100%) !important;\n  transition: transform 0.3s ease !important;\n}\n#billyjo-bottom-bar.show {\n  transform: translateY(0) !important;\n}\n\n#billyjo-bottom-bar .bb-inner {\n  max-width: 1200px !important;\n  margin: 0 auto !important;\n  display: flex !important;\n  align-items: stretch !important;\n  padding: 18px 28px !important;\n  gap: 0 !important;\n}\n\n/* Left column: name + month pills */\n#billyjo-bottom-bar .bb-left {\n  display: flex !important;\n  flex-direction: column !important;\n  justify-content: center !important;\n  gap: 12px !important;\n  flex: 1 !important;\n  min-width: 0 !important;\n  padding-right: 28px !important;\n}\n#billyjo-bottom-bar .bb-product-name {\n  font-size: 16px !important;\n  font-weight: 700 !important;\n  color: #222 !important;\n  white-space: nowrap !important;\n  overflow: hidden !important;\n  text-overflow: ellipsis !important;\n}\n#billyjo-bottom-bar .bb-months {\n  display: flex !important;\n  gap: 8px !important;\n  overflow-x: auto !important;\n  -webkit-overflow-scrolling: touch !important;\n  scrollbar-width: none !important;\n}\n#billyjo-bottom-bar .bb-months::-webkit-scrollbar {\n  display: none !important;\n}\n#billyjo-bottom-bar .bb-month-pill {\n  display: flex !important;\n  flex-direction: column !important;\n  align-items: center !important;\n  justify-content: center !important;\n  padding: 8px 20px !important;\n  border-radius: 8px !important;\n  border: 1.5px solid #d0d0d0 !important;\n  background: #f5f5f5 !important;\n  cursor: pointer !important;\n  transition: all 0.2s ease !important;\n  white-space: nowrap !important;\n  flex-shrink: 0 !important;\n  min-width: 110px !important;\n  text-align: center !important;\n}\n#billyjo-bottom-bar .bb-month-pill:hover {\n  border-color: #0838f8 !important;\n  background: #f0f3ff !important;\n}\n#billyjo-bottom-bar .bb-month-pill.active {\n  border-color: #0838f8 !important;\n  background: #0838f8 !important;\n  box-shadow: 0 2px 8px rgba(8, 56, 248, 0.3) !important;\n}\n#billyjo-bottom-bar .bb-month-period {\n  font-size: 11px !important;\n  color: #777 !important;\n  line-height: 1.4 !important;\n}\n#billyjo-bottom-bar .bb-month-price {\n  font-size: 14px !important;\n  font-weight: 700 !important;\n  color: #222 !important;\n  line-height: 1.4 !important;\n}\n#billyjo-bottom-bar .bb-month-pill.active .bb-month-period,\n#billyjo-bottom-bar .bb-month-pill.active .bb-month-price {\n  color: #fff !important;\n}\n\n/* Right column: option+buttons top, price bottom */\n#billyjo-bottom-bar .bb-right {\n  display: flex !important;\n  flex-direction: column !important;\n  justify-content: flex-end !important;\n  gap: 14px !important;\n  flex-shrink: 0 !important;\n  padding-left: 28px !important;\n  min-width: 360px !important;\n}\n#billyjo-bottom-bar .bb-right-top {\n  display: flex !important;\n  align-items: center !important;\n  gap: 10px !important;\n}\n#billyjo-bottom-bar .bb-option-select {\n  padding: 10px 12px !important;\n  border: 1px solid #ddd !important;\n  border-radius: 8px !important;\n  font-size: 13px !important;\n  background: #fff !important;\n  color: #555 !important;\n  flex: 1 !important;\n  min-width: 120px !important;\n  cursor: pointer !important;\n}\n#billyjo-bottom-bar .bb-btn {\n  display: inline-flex !important;\n  align-items: center !important;\n  justify-content: center !important;\n  gap: 6px !important;\n  padding: 10px 22px !important;\n  border-radius: 8px !important;\n  font-size: 14px !important;\n  font-weight: 700 !important;\n  cursor: pointer !important;\n  border: none !important;\n  white-space: nowrap !important;\n  transition: all 0.2s ease !important;\n}\n#billyjo-bottom-bar .bb-btn-cart {\n  background: #fff !important;\n  color: #0838f8 !important;\n  border: 2px solid #0838f8 !important;\n}\n#billyjo-bottom-bar .bb-btn-cart:hover {\n  background: #f0f3ff !important;\n}\n#billyjo-bottom-bar .bb-btn-rent {\n  background: #0838f8 !important;\n  color: #fff !important;\n}\n#billyjo-bottom-bar .bb-btn-rent:hover {\n  background: #0626c0 !important;\n}\n#billyjo-bottom-bar .bb-btn-rent svg {\n  width: 16px !important;\n  height: 16px !important;\n  fill: #fff !important;\n}\n\n/* Right bottom: price row */\n#billyjo-bottom-bar .bb-right-bottom {\n  display: flex !important;\n  align-items: center !important;\n  justify-content: flex-end !important;\n  gap: 12px !important;\n  margin-top: 4px !important;\n}\n#billyjo-bottom-bar .bb-price-label {\n  font-size: 14px !important;\n  color: #222 !important;\n  white-space: nowrap !important;\n}\n#billyjo-bottom-bar .bb-sup-tabs {\n  display: flex !important;\n  gap: 6px !important;\n  margin-bottom: 10px !important;\n  overflow-x: auto !important;\n  scrollbar-width: none !important;\n}\n#billyjo-bottom-bar .bb-sup-tabs::-webkit-scrollbar { display: none !important; }\n#billyjo-bottom-bar .bb-sup-tab {\n  padding: 5px 14px !important;\n  border-radius: 6px !important;\n  border: 1.5px solid #d0d0d0 !important;\n  background: #fff !important;\n  color: #666 !important;\n  font-size: 12px !important;\n  font-weight: 600 !important;\n  cursor: pointer !important;\n  transition: all 0.2s ease !important;\n  white-space: nowrap !important;\n  flex-shrink: 0 !important;\n}\n#billyjo-bottom-bar .bb-sup-tab.active {\n  background: #0838f8 !important;\n  border-color: #0838f8 !important;\n  color: #fff !important;\n}\n#billyjo-bottom-bar .bb-month-pill.bb-hidden {\n  display: none !important;\n}\n#billyjo-bottom-bar.bb-no-option .bb-right-top {\n  justify-content: flex-end !important;\n}\n#billyjo-bottom-bar .bb-right-bottom {\n  justify-content: flex-end !important;\n}\n#billyjo-bottom-bar .bb-price {\n  display: inline-block !important;\n  text-align: right !important;\n  padding: 0 !important;\n  border: none !important;\n  border-radius: 0 !important;\n  font-size: 22px !important;\n  font-weight: 800 !important;\n  white-space: nowrap !important;\n  color: #999 !important;\n  background: #fff !important;\n}\n#billyjo-bottom-bar:not(.no-selection) .bb-price {\n  color: #0838f8 !important;\n  background: #fff !important;\n}\n\n/* Mobile responsive */\n@media (max-width: 767px) {\n  #billyjo-bottom-bar .bb-inner {\n    flex-direction: column !important;\n    padding: 12px 16px 14px !important;\n    gap: 10px !important;\n  }\n  #billyjo-bottom-bar .bb-left {\n    padding-right: 0 !important;\n    border-right: none !important;\n    border-bottom: 1px solid #e0e0e0 !important;\n    padding-bottom: 10px !important;\n    gap: 8px !important;\n  }\n  #billyjo-bottom-bar .bb-product-name {\n    font-size: 14px !important;\n  }\n  #billyjo-bottom-bar .bb-right {\n    padding-left: 0 !important;\n    min-width: 0 !important;\n    gap: 10px !important;\n  }\n  #billyjo-bottom-bar .bb-right-top {\n    flex-wrap: wrap !important;\n  }\n  #billyjo-bottom-bar .bb-option-select {\n    flex: 1 1 100% !important;\n  }\n  #billyjo-bottom-bar .bb-btn {\n    flex: 1 !important;\n    padding: 12px 16px !important;\n    font-size: 13px !important;\n  }\n  #billyjo-bottom-bar .bb-month-pill {\n    min-width: 80px !important;\n    padding: 6px 14px !important;\n  }\n  #billyjo-bottom-bar .bb-month-period {\n    font-size: 10px !important;\n  }\n  #billyjo-bottom-bar .bb-month-price {\n    font-size: 12px !important;\n  }\n  #billyjo-bottom-bar .bb-price {\n    font-size: 18px !important;\n  }\n\n  .prod_fix_wrap.prod_fix_m {\n    display: none !important;\n  }\n\n  .month > div {\n    min-width: calc(50% - 4px) !important;\n    flex: 0 0 calc(50% - 4px) !important;\n  }\n}\n\nbody:has(#billyjo-bottom-bar.show) {\n  padding-bottom: 130px !important;\n}\n\n/* Hide old sticky bars */\n.prod_fix_wrap.prod_fix,\n.prod_fix_wrap.prod_fix_m {\n  display: none !important;\n}\n\n/* === 고객센터 orange → blue === */\n.service__tab a.active {\n  background-color: #0838f8 !important;\n}\n.service__tab a.active p {\n  color: #fff !important;\n}\n.online_field {\n  border-color: #0838f8 !important;\n}\nbutton.btn_large,\n.plain.btn_large {\n  background-color: #0838f8 !important;\n}\n.tit__param02 span {\n  color: #0838f8 !important;\n}\n/* Hide category sections on main page */\n.prod_scroll:has(a[href*=\"prod_list/10-\"]),\n.prod_scroll:has(a[href*=\"prod_list/4-\"]),\n.prod_scroll:has(a[href*=\"prod_list/5-\"]),\n.prod_scroll:has(a[href*=\"prod_list/7-\"]),\n.prod_scroll:has(a[href*=\"prod_list/11-\"]) {\n  display: none !important;\n}\n\n/* Hide left side navigation dots */\n.w_gnb4,\n.pc_gnb4,\n#gnb_side,\n.side_cate_nav,\n.filter__btn {\n  display: none !important;\n}\n\n/* Push quick consultation button above bottom bar */\n.new-qb {\n  transition: bottom 0.3s ease !important;\n}\nbody:has(#billyjo-bottom-bar.show) .new-qb {\n  bottom: 140px !important;\n}\n\n/* PC 원형 퀵버튼(.org) — 아이콘 중앙정렬 28px, 53px 원에 못 들어가는 라벨은 숨김(title 툴팁 제공) */\n.new-qb .org a {\n  position: relative !important;\n  overflow: hidden !important;\n}\n.new-qb .org img[src*=\"q_call\"],\n.new-qb .org img[src*=\"phonecall\"] {\n  width: 28px !important;\n  height: 28px !important;\n  position: absolute !important;\n  left: 50% !important;\n  top: 50% !important;\n  transform: translate(-50%, -50%) !important;\n  margin: 0 !important;\n}\n.new-qb .org a span {\n  display: none !important;\n}\n\n/* 간편문의 팝업 타이틀의 q_call 아이콘 — GIF 교체 후 적정 크기 */\n.call_tit img[src*=\"q_call\"] {\n  width: 30px !important;\n  height: 30px !important;\n}\n\n/* === 제품 리스트 가격 블록(.fee/.fee2) 간격 정규화 (2026-06-08) ===\n   native가 .fee(line-height 19.5px·pt 10px)와 .fee2(line-height 21.7px·pb 15px)에\n   서로 다른 값을 줘 ´월 렌탈료´/´제휴카드 할인´ 두 줄 간격·상하 여백이 불규칙했음. */\n.prod_list .item .fee,\n.prod_list .item .fee2 {\n  margin: 0 !important;\n  padding: 0 !important;\n  line-height: 1.45 !important;\n  min-height: 0 !important;\n  display: flex !important;\n  align-items: baseline !important;\n  justify-content: space-between !important;\n}\n.prod_list .item .fee { margin: 12px 15px 0 !important; }\n.prod_list .item .fee2 { margin: 5px 15px 12px !important; }\n.prod_list .item .fee .label,\n.prod_list .item .fee2 .label,\n.prod_list .item .fee .price,\n.prod_list .item .fee2 .price {\n  margin: 0 !important;\n  padding: 0 !important;\n  line-height: 1.45 !important;\n}\n\n/* fee2 가격 우측정렬 버그 수정 (2026-06-12): native .fee2::after(clearfix, content 빈문자열)가 inject display:flex 하에서 3번째 flex 아이템이 되어 space-between이 가격을 가운데로 밀었음. ::after 숨겨 해결. .fee::after는 content:none이라 영향 없음. */\n.prod_list .item .fee::after,\n.prod_list .item .fee2::after { display: none !important; }\n/* 모바일(<=640px)은 native .txt가 margin0+padding7로 전환되므로 가격줄도 7px로 맞춤 */\n@media (max-width: 640px) {\n  .prod_list .item .fee, .prod_list .item .fee2 { margin-left: 7px !important; margin-right: 7px !important; }\n}\n/* === 가격부분 재디자인 (시안2: 절감액 배지) — JS가 bj-pz 생성, native .fee/.fee2 숨김. JS 미작동 시 위 fee 규칙이 폴백 === */\n.prod_list .item[data-bjp] .fee, .prod_list .item[data-bjp] .fee2 { display: none !important; }\n.prod_list .item[data-bjp] .txt { border-bottom: 0 !important; }\n.prod_list .item .bj-pz { margin: 14px 15px 16px; padding-top: 11px; border-top: 1px solid #ececf0; font-variant-numeric: tabular-nums; }\n@media (max-width: 640px){ .prod_list .item .bj-pz { margin-left: 7px; margin-right: 7px; } }\n.prod_list .item .bj-pz-top { display: flex; align-items: baseline; justify-content: space-between; gap: 8px; margin-bottom: 4px; }\n.prod_list .item .bj-pz-lbl { font-size: 12px; color: #9a9aa3; font-weight: 600; letter-spacing: -.01em; }\n.prod_list .item .bj-pz-orig { font-size: 12px; color: #bcbcc4; text-decoration: line-through; text-decoration-thickness: 1px; white-space: nowrap; }\n.prod_list .item .bj-pz-now { font-size: 23px; font-weight: 800; color: #1a1a1e; letter-spacing: -.03em; line-height: 1.1; margin-top: 2px; }\n.prod_list .item .bj-pz-now.bj-pz-single { color: #1a1a1e; }\n.prod_list .item .bj-pz-won { font-size: .62em; font-weight: 700; margin-left: 1px; }\n.prod_list .item .bj-pz-per { font-size: .5em; color: #9a9aa3; font-weight: 600; margin-left: 3px; letter-spacing: -.02em; }\n.prod_list .item .bj-pz-card { margin-top: 9px; display: flex; align-items: baseline; gap: 6px; background: #eaefff; color: #0838f8; padding: 6px 10px; border-radius: 8px; } .prod_list .item .bj-pz-card-lbl { font-size: 11.5px; font-weight: 700; letter-spacing: -.01em; } .prod_list .item .bj-pz-card-num { font-size: 15px; font-weight: 800; letter-spacing: -.02em; margin-left: auto; } .prod_list .item .bj-pz-card-per { font-size: 10px; font-weight: 600; opacity: .85; }\n.prod_list .item .bj-pz-save b { font-weight: 800; margin-left: 4px; }\n/* 카드 정렬: 이름 2줄 고정 + 단일카드 배지자리 + 이미지 여백 축소(70%) + 행간 */\n.prod_list { row-gap: 28px !important; align-items: stretch !important; } .prod_list .item[data-bjp] { display: flex !important; flex-direction: column !important; } .prod_list .item[data-bjp] .box { display: flex !important; flex-direction: column !important; flex: 1 1 auto !important; } .prod_list .item[data-bjp] .box > a { flex: 1 1 auto !important; }\n\n.prod_list .item[data-bjp] .name { display: -webkit-box !important; -webkit-line-clamp: 2 !important; -webkit-box-orient: vertical !important; overflow: hidden !important; min-height: 0 !important; }\n.prod_list .item .bj-pz-ph { visibility: hidden !important; }\n/* 배지/가격이 카드 하단에 붙던 문제: 흰카드(.box)에 하단 패딩 + bj-pz margin collapse 제거 */\n.prod_list .item[data-bjp] .box { padding-bottom: 0 !important; }\n.prod_list .item[data-bjp] .bj-pz { margin-top: 5px !important; margin-bottom: 0 !important; padding-bottom: 13px !important; }\n.prod_list .item[data-bjp] .txt { padding-bottom: 4px !important; }\n/* Hide mobile header until JS redesign runs.\n   !important 금지 + 1.2s 자동 공개 애니메이션 — 어떤 이유로든 bj-ready가 안 붙어도\n   (스크립트 일부 실패, >768 로드 후 회전 등) 헤더가 영구히 가려지지 않게 fail-safe. */\n@media (max-width: 768px) {\n  header:not(.bj-ready) { opacity: 0; animation: bjHdrReveal 0.25s ease 1.2s forwards; }\n  header.bj-ready { opacity: 1 !important; transition: opacity 0.2s ease !important; }\n}\n@keyframes bjHdrReveal { to { opacity: 1; } }\n";
  var style = document.createElement("style");
  style.textContent = css;
  document.head.appendChild(style);

  var bjHeaderCartHide = document.createElement("style");
  bjHeaderCartHide.id = "bj-header-cart-hide";
  bjHeaderCartHide.textContent = [
    'header.new-header a[href*="/html/order/cart"]{display:none!important}',
    'header.new-header a[href*="/html/dh_order/shop_cart"]{display:none!important}',
    'header.new-header a:has(img[src*="cart_icon"]){display:none!important}',
    'header.new-header a:has(.bj-hdr-cart-gif){display:none!important}',
    '#bj-scroll-header a[href*="/html/order/cart"]{display:none!important}',
    '#bj-scroll-header a[href*="/html/dh_order/shop_cart"]{display:none!important}',
    '#bj-scroll-header a:has(.bj-hdr-cart-gif){display:none!important}'
  ].join('\n');
  document.head.appendChild(bjHeaderCartHide);

  /* === 고객센터 zone(.new-cs) 색상 테마 통일 (2026-07-30) ===
     홈은 다크 푸터로 대체돼 이 영역이 숨지만(.new-cs{display:none}), 상품목록·상세·게시판에는
     원본이 그대로 노출된다. 그쪽 색이 테마와 어긋나 통일감이 없었다 — 실측:
       상단 3블록 : 1번 #284B90 남색 / 2·3번 #3E3E3E 중성 회색
       BENEFIT 카드: 제목이 #284B90(무상 A/S·고급 사은품 증정·배송관리)과 #545454(초기비용 0원)로 갈림
       혜택 번호   : #6B6B6B / #333 혼재
     브랜드 블루(#0838F8)와 그 계열 딥네이비로 정리한다. 아이콘·BENEFIT 제목이 이미 #0838F8 이라
     제목을 같은 값으로 맞추면 카드 안에서 색이 하나로 읽힌다. */
  var bjCsTheme = document.createElement("style");
  bjCsTheme.id = "bj-cs-theme";
  bjCsTheme.textContent = [
    /* 상단 3블록 — 1번은 브랜드 블루 원색, 2·3번은 같은 파랑을 한 단계 밝게(#4A6BFA).
       처음엔 딥네이비(#1A2B63)로 뒀는데 "테마와 안 맞는다"는 피드백(2026-07-30) — 어두운
       남색은 브랜드 파랑 계열로 안 읽힌다. 원색 대비 밝은 톤이면 '1번 강조' 위계는 유지되고
       파랑 계열이라는 건 분명해진다. #4A6BFA 는 추천 카드 hover 보더에 이미 쓰는 값이다. */
    ".new-cs .cs__top > li:nth-child(1){background-color:#0838F8 !important}",
    ".new-cs .cs__top > li:nth-child(2),.new-cs .cs__top > li:nth-child(3){background-color:#4A6BFA !important}",
    /* 밝아진 배경에서 라벨이 묻히지 않게 흰색 투명도를 72% → 88% 로 올린다 */
    ".new-cs .cs__top .top__param01{color:rgba(255,255,255,.88) !important}",
    ".new-cs .cs__top .top__param02,.new-cs .cs__top .top__param03{color:#fff !important}",
    /* BENEFIT(주문혜택) 카드 — 제목은 아이콘과 같은 브랜드 블루, 설명·번호는 중성 톤 하나로 */
    ".cs__benefit .list__param01{color:#0838F8 !important}",
    ".cs__benefit .list__param02{color:#475569 !important}",
    ".cs__benefit .list__param03{color:#94A3B8 !important}",
    ".cs__benefit .list__param03 span{color:#0838F8 !important;font-weight:700}",
    /* 상세페이지 섹션 제목(.v_tit '상품정보' 등) — 18px/400 회색(#4B4B4B)이라 같은 화면의
       AI 카드 섹션 제목(#2A2A2A/700)과 무게가 달라 떠 보였다. 카드 쪽에 맞춰 진한 톤+굵게.
       크기는 원본 18px 유지 — 레이아웃을 건드리지 않는다. (2026-07-30) */
    ".v_tit{color:#1A1F36 !important;font-weight:700 !important}",
    /* 안내 박스(.page_desc, 장바구니 등) 배경 — 중성 회색(#F6F6F6)이라 파랑 톤 카드(#EEF1F8)와
       따로 놀았다. 카드 쪽 값으로 통일한다(카드는 그대로 두고 안내 박스를 맞춘다). (2026-07-30) */
    ".page_desc{background-color:#EEF1F8 !important}",
    /* BENEFIT 카드 높이 — 원본이 height:170px 로 고정돼 있고 위아래 패딩도 37px 이라 세로로 길었다
       (내용은 제목 18 + 설명 45 정도라 절반이 빈 공간). 높이 고정을 풀어 내용에 맞추고,
       위아래 여백을 좌우 여백(마진 10px)과 같은 리듬으로 정리한다. 가로 패딩은 우측
       아이콘(72px 배경 이미지) 자리라 그대로 둔다. (2026-07-30) */
    ".cs__benefit .item{height:auto !important;margin:10px !important;padding:20px 100px 20px 27px !important}"
  ].join("");
  document.head.appendChild(bjCsTheme);

  // === 메인 카테고리 섹션 제목 텍스트 숨김 (시안 반영, 2026-07-02) ===
  //   아이콘은 유지, 제목만: PC ".new-mc__tit"(고객님들이 많이 찾는 주요 카테고리) / 모바일 ".m_tit"(인기 카테고리)
  (function hideCategoryTitle() {
    if (document.getElementById('bj-hide-cat-title')) return;
    var s = document.createElement('style');
    s.id = 'bj-hide-cat-title';
    s.textContent = '.new-mc .new-mc__tit, .new-mc .m_tit{display:none !important}';
    (document.head || document.documentElement).appendChild(s);
  })();

  // === 모바일 하단 중복 카테고리 그리드 숨김 (푸터 위 .new-mc.show-767.hide-default = 상단 .new-mc 복제본) (2026-07-06) ===
  //   상단 순수 .new-mc(정수기·공기청정기…)는 유지, 모바일 전용 복제본만 제거. 데스크톱은 이미 hide-default로 숨김.
  (function hideDupMobileCategory() {
    if (document.getElementById('bj-hide-dup-cat')) return;
    var s = document.createElement('style');
    s.id = 'bj-hide-dup-cat';
    s.textContent = '.new-mc.show-767.hide-default{display:none !important}';
    (document.head || document.documentElement).appendChild(s);
  })();

  // === 모바일 고객센터 4개 버튼 정렬 보정 (2026-08-12) ===
  // 이벤트/기획전 링크만 숨긴 뒤 빈 li가 남아 FAQ/상담신청/가입기준/제휴카드가 밀리는 문제를 막는다.
  (function fixMobileCustomerGrid() {
    if (document.getElementById('bj-mobile-customer-grid')) return;
    if ((location.pathname || '').indexOf('/html/dh/counsel') === 0) {
      (document.documentElement || document.body).classList.add('bj-counsel-page');
    }
    var s = document.createElement('style');
    s.id = 'bj-mobile-customer-grid';
    s.textContent = [
      '@media(max-width:767px){',
      'html.bj-counsel-page .new-qb{display:none!important}',
      '.m_customer .inline_wrap.col03{display:grid!important;grid-template-columns:repeat(2,minmax(0,1fr))!important;gap:10px!important;width:auto!important;margin:0!important;padding:0!important}',
      '.m_customer .inline_wrap.col03>li{display:block!important;width:auto!important;height:auto!important;margin:0!important;padding:0!important}',
      '.m_customer .inline_wrap.col03>li:has(>a[href*="/display"]){display:none!important}',
      '.m_customer .inline_wrap.col03>li>a{display:block!important;width:100%!important;height:auto!important;margin:0!important;padding:0!important}',
      '.m_customer .inline_wrap.col03>li>a img{display:block!important;width:100%!important;height:auto!important;margin:0!important}',
      '}'
    ].join('');
    (document.head || document.documentElement).appendChild(s);
  })();

  // === 햄버거 전체 카테고리 아이콘화 (2026-08-12) ===
  // 기존 메뉴는 카테고리 대표 상품 썸네일을 30px로 줄여 보여줘서 정보가 흐려진다.
  // 최상위 카테고리 이미지만 빌리조 블루 라인 아이콘으로 교체하고, 하위 링크 구조는 그대로 둔다.
  (function replaceAsideCategoryImagesWithIcons() {
    if (window.__bjAsideCategoryIcons) return;
    window.__bjAsideCategoryIcons = true;

    var BLUE = '#0838f8';
    var BG = '#eef4ff';
    var STROKE = 'stroke="' + BLUE + '" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" fill="none"';
    var FILL = 'fill="' + BLUE + '"';

    function svg(inner) {
      var raw = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 40 40">'
        + '<rect width="40" height="40" rx="12" fill="' + BG + '"/>'
        + inner
        + '</svg>';
      return 'data:image/svg+xml;charset=UTF-8,' + encodeURIComponent(raw);
    }
    var ICONS = {
      customer: svg('<path ' + STROKE + ' d="M11 23v-4a9 9 0 0 1 18 0v4"/><path ' + STROKE + ' d="M11 23h-2a2 2 0 0 0-2 2v2a2 2 0 0 0 2 2h2v-6zM29 23h2a2 2 0 0 1 2 2v2a2 2 0 0 1-2 2h-2v-6zM25 31c-1.3 1.2-3 1.8-5 1.8h-2"/>'),
      water: svg('<path ' + STROKE + ' d="M14 10h12v20a3 3 0 0 1-3 3h-6a3 3 0 0 1-3-3V10z"/><path ' + STROKE + ' d="M17 14h6M17 24h6M26 17h3M29 17v4"/>'),
      business: svg('<path ' + STROKE + ' d="M10 32V15h20v17M14 15v-4h12v4M15 21h3M22 21h3M15 26h3M22 26h3"/>'),
      fridge: svg('<path ' + STROKE + ' d="M13 8h14v24a3 3 0 0 1-3 3h-8a3 3 0 0 1-3-3V8zM13 19h14M17 13v3M17 24v5"/>'),
      home: svg('<path ' + STROKE + ' d="M10 19 20 10l10 9v13H10V19zM16 32v-8h8v8"/>'),
      package: svg('<path ' + STROKE + ' d="M9 16 20 10l11 6-11 6-11-6zM9 16v12l11 6 11-6V16M20 22v12"/>'),
      kitchen: svg('<path ' + STROKE + ' d="M13 9v12M18 9v12M13 15h5M24 10c3 3 4 7 1 11v11M13 21v11M18 21v11"/>'),
      tv: svg('<rect x="10" y="11" width="20" height="14" rx="2" ' + STROKE + '/><path ' + STROKE + ' d="M16 31h8M20 25v6"/>'),
      beauty: svg('<path ' + STROKE + ' d="M13 28c0-6 4-11 7-16 3 5 7 10 7 16a7 7 0 0 1-14 0z"/><path ' + STROKE + ' d="M17 28c1 2 4 2 6 0"/>'),
      bed: svg('<path ' + STROKE + ' d="M9 25h22v7M9 15v17M31 20v12M9 20h22M12 16h8v4"/>'),
      car: svg('<path ' + STROKE + ' d="M10 25h20l-2-7H12l-2 7zM12 25v4M28 25v4M14 29h0M26 29h0"/><circle cx="14" cy="29" r="1.8" ' + FILL + '/><circle cx="26" cy="29" r="1.8" ' + FILL + '/>'),
      gift: svg('<path ' + STROKE + ' d="M10 18h20v15H10V18zM8 14h24v4H8zM20 14v19M14 14c-3-3 1-7 6 0M26 14c3-3-1-7-6 0"/>')
    };
    function keyFor(label) {
      if (/고객센터|이벤트/.test(label)) return 'customer';
      if (/물|공기|청소/.test(label)) return 'water';
      if (/업소용|창업/.test(label)) return 'business';
      if (/냉장/.test(label)) return 'fridge';
      if (/생활/.test(label)) return 'home';
      if (/패키지/.test(label)) return 'package';
      if (/주방/.test(label)) return 'kitchen';
      if (/TV|IT/.test(label)) return 'tv';
      if (/건강|뷰티/.test(label)) return 'beauty';
      if (/가구|침구/.test(label)) return 'bed';
      if (/자동차/.test(label)) return 'car';
      if (/상조/.test(label)) return 'gift';
      return '';
    }
    function addStyle() {
      if (document.getElementById('bj-aside-category-icon-style')) return;
      var s = document.createElement('style');
      s.id = 'bj-aside-category-icon-style';
      s.textContent = [
        '.mobile__aside .aside__menu a>img.bj-aside-cat-icon,.new-gnb .gnb__all .all__menu a>img.bj-aside-cat-icon,.all__menu a>img.bj-aside-cat-icon{width:34px!important;height:34px!important;min-width:34px!important;margin:0 20px 0 35px!important;border-radius:12px!important;object-fit:contain!important;background:' + BG + '!important;box-shadow:none!important;vertical-align:middle!important}',
        '.mobile__aside .aside__menu a:has(>img.bj-aside-cat-icon){display:flex!important;align-items:center!important;color:#17253a!important;font-weight:700!important;letter-spacing:0!important}',
        '.mobile__aside .aside__menu a:has(>img.bj-aside-cat-icon):hover{color:' + BLUE + '!important;background:#fbfdff!important}',
        '.mobile__aside .aside__menu a[style*="ff1818"]:has(>img.bj-aside-cat-icon){color:' + BLUE + '!important}'
      ].join('\n');
      (document.head || document.documentElement).appendChild(s);
    }
    function applyIcons(root) {
      addStyle();
      var scope = root && root.querySelectorAll ? root : document;
      Array.prototype.forEach.call(scope.querySelectorAll('.mobile__aside .aside__menu a>img, .new-gnb .gnb__all .all__menu a>img, .all__menu a>img'), function(img) {
        if (img.classList && img.classList.contains('bj-aside-logo-ko')) return;
        if (img.classList && img.classList.contains('bj-aside-logo-en')) return;
        var a = img.closest && img.closest('a');
        if (!a) return;
        var label = (a.textContent || '').replace(/\s+/g, ' ').trim();
        var key = keyFor(label);
        if (!key || !ICONS[key]) return;
        img.src = ICONS[key];
        img.removeAttribute('srcset');
        img.removeAttribute('onerror');
        img.alt = label || '카테고리';
        img.classList.add('bj-aside-cat-icon');
        a.setAttribute('data-bj-aside-cat-icon', key);
      });
    }
    function run() { try { applyIcons(document); } catch (_) {} }
    run();
    document.addEventListener('DOMContentLoaded', run);
    [300, 900, 1800, 3500].forEach(function(delay) { setTimeout(run, delay); });
    if (window.MutationObserver) {
      try {
        new MutationObserver(function(mutations) {
          for (var i = 0; i < mutations.length; i++) {
            if (mutations[i].addedNodes && mutations[i].addedNodes.length) { run(); break; }
          }
        }).observe(document.documentElement, { childList: true, subtree: true });
      } catch (_) {}
    }
  })();

  // === 자동차 장기렌트는 전용 사이트를 새 창으로 연다 (2026-09-14) ===
  // 원본 쇼핑몰이 PC GNB·카테고리 바·모바일 aside를 서로 다른 href로 만들기 때문에
  // 표시 문구와 기존 자동차 카테고리 경로를 함께 확인해 같은 목적지로 정규화한다.
  (function linkCarRentalSite() {
    if (window.__bjCarRentalLink) return;
    window.__bjCarRentalLink = true;
    var CAR_URL = 'https://car.billyjo.co.kr/';

    function ensureStyle() {
      if (document.getElementById('bj-car-rental-direct-style')) return;
      var style = document.createElement('style');
      style.id = 'bj-car-rental-direct-style';
      style.textContent = [
        'li.bj-car-rental-direct > .menu__gsnb,',
        'li.bj-car-rental-direct > .aside_sub { display:none!important; }'
      ].join('\n');
      (document.head || document.documentElement).appendChild(style);
    }

    function isCarCategoryLink(a) {
      if (!a || a.tagName !== 'A') return false;
      var label = (a.textContent || '').replace(/\s+/g, '');
      var href = a.getAttribute('href') || '';
      return /^자동차(?:리스\/?렌탈|렌탈|장기렌트)$/.test(label)
        && (/\/html\/dh_prod\/prod_list\/7-591(?:[/?#]|$)/.test(href)
          || /^javascript:\s*$/.test(href)
          || (!href && a.id === '7'));
    }

    function apply(root) {
      ensureStyle();
      var scope = root && root.querySelectorAll ? root : document;
      Array.prototype.forEach.call(scope.querySelectorAll('a'), function(a) {
        if (!isCarCategoryLink(a)) return;
        a.textContent = '자동차 장기렌트';
        a.setAttribute('aria-label', '자동차 장기렌트');
        a.href = CAR_URL;
        a.target = '_blank';
        a.rel = 'noopener noreferrer';
        a.removeAttribute('aria-expanded');
        a.removeAttribute('aria-haspopup');
        a.setAttribute('data-bj-car-rental-link', '1');
        var parent = a.parentElement;
        if (parent && parent.tagName === 'LI') {
          parent.classList.add('bj-car-rental-direct');
          Array.prototype.forEach.call(parent.children, function(child) {
            if (child.classList && (child.classList.contains('menu__gsnb') || child.classList.contains('aside_sub'))) {
              child.style.setProperty('display', 'none', 'important');
              child.setAttribute('aria-hidden', 'true');
            }
          });
        }
      });
    }

    document.addEventListener('click', function(e) {
      var a = e.target && e.target.closest && e.target.closest('a[data-bj-car-rental-link="1"]');
      if (!a) return;
      e.preventDefault();
      e.stopPropagation();
      var opened = window.open(CAR_URL, '_blank', 'noopener,noreferrer');
      if (opened) opened.opener = null;
    }, true);

    function run() { try { apply(document); } catch (_) {} }
    run();
    document.addEventListener('DOMContentLoaded', run);
    [300, 900, 1800, 3500].forEach(function(delay) { setTimeout(run, delay); });
    if (window.MutationObserver) {
      try {
        new MutationObserver(function(mutations) {
          for (var i = 0; i < mutations.length; i++) {
            if (mutations[i].addedNodes && mutations[i].addedNodes.length) { run(); break; }
          }
        }).observe(document.documentElement, { childList: true, subtree: true });
      } catch (_) {}
    }
  })();

  // === 홈 히어로 하단 렌트리형 카테고리 버튼 (2026-08-11) ===
  // 카드, 아이콘 이미지 면, 텍스트 영역의 배경을 같은 색으로 고정해 하나의 버튼처럼 보이게 한다.
  (function injectHomeCategoryQuickLinks() {
    if (window.__bjHomeCategoryQuickLinks) return;
    window.__bjHomeCategoryQuickLinks = true;

    var CARD_BG = '#fbfdff';
    var CARD_BORDER = '#dfeaf6';
    var ASSET_BASE = (function () {
      try {
        var src = (document.currentScript && document.currentScript.src) || '';
        var match = src.match(/^(https?:\/\/(?:cdn|fastly)\.jsdelivr\.net\/gh\/billyjo-appsilon\/billyjo-inject)(?:@([^/]+))?\/inject(?:\.min)?\.js(?:[?#].*)?$/);
        return match ? match[1] + '@' + (match[2] || 'main') + '/' : '';
      } catch (_error) { return ''; }
    })();
    var ITEMS = [
      { key: 'water', name: '정수기', reviews: '후기 8,119개', href: '/html/dh_prod/prod_list/1-8', img: 'images/category-icons/water-purifier.webp' },
      { key: 'air', name: '공기청정기', reviews: '후기 2,274개', href: '/html/dh_prod/prod_list/1-6', img: 'images/category-icons/air-purifier.webp' },
      { key: 'aircon', name: '에어컨', reviews: '후기 1,426개', href: '/html/dh_prod/prod_list/1-87', img: 'images/category-icons/air-conditioner.webp' },
      { key: 'wash', name: '세탁기·건조기', reviews: '후기 1,189개', href: '/html/dh_prod/prod_list/3-25', img: 'images/category-icons/washer-dryer.webp' },
      { key: 'bidet', name: '비데', reviews: '후기 982개', href: '/html/dh_prod/prod_list/1-9', img: 'images/category-icons/bidet.webp' },
      { key: 'robot', name: '로봇청소기', reviews: '후기 858개', href: '/html/dh_prod/prod_list/1-374', img: 'images/category-icons/robot-vacuum.jpg', desktopOnly: true },
      { key: 'internet', name: '인터넷+TV', reviews: '후기 231개', href: '/html/dh_prod/prod_list/6-1198', img: 'images/category-icons/internet-tv.webp' },
      { name: '휴대폰', reviews: '결합 혜택 상담', href: 'https://premiumm.ptalk.co.kr/73728', img: 'images/category-icons/mobile-phone.webp' }
    ];
    // 2026-11-21 비시즌 비노출. 2027-05-01 00:00 KST부터 별도 배포 없이 자동 복귀한다.
    var AIRCON_RELAUNCH_AT = Date.UTC(2027, 3, 30, 15, 0, 0);
    /* img: 상단 7개 카드와 같은 3D 렌더 스타일 아이콘 (API Pass nano-banana-2 생성,
       water-purifier.png 를 스타일 레퍼런스로 넣어 같은 룩으로 맞춤 — 2026-09-09) */
    var MORE_ITEMS = [
      { key: 'dehumidifier', name: '제습기', meta: '후기 2,719개', href: '/html/dh_prod/prod_list/1-203', img: 'images/category-icons/dehumidifier.jpg' },
      { name: '음식물처리기', meta: '후기 1,430개', href: '/html/dh_prod/prod_list/2-19', img: 'images/category-icons/food-waste.jpg' },
      { name: '안마의자', meta: '후기 1,126개', href: '/html/dh_prod/prod_list/4-28', img: 'images/category-icons/massage-chair.jpg' },
      { key: 'robot', name: '로봇청소기', meta: '후기 858개', href: '/html/dh_prod/prod_list/1-374', img: 'images/category-icons/robot-vacuum.jpg' },
      { key: 'fridge', name: '냉장고', meta: '후기 473개', href: '/html/dh_prod/prod_list/8-658', img: 'images/category-icons/fridge.jpg' },
      { name: '매트리스', meta: '후기 194개', href: '/html/dh_prod/prod_list/5-561', img: 'images/category-icons/mattress.jpg' },
      { name: '업소용', meta: '사업장 렌탈 비교', href: '/html/dh_prod/prod_list/10-1153', img: 'images/category-icons/commercial.jpg' },
      { name: 'PC·디지털', meta: '노트북·모니터 렌탈 비교', href: '/html/dh_prod/prod_list/6-681', img: 'images/category-icons/pc-digital.jpg' }
    ];
    // live1 운영 화면의 01~06 혜택 카드 계약. 문구·순서·아이콘 매핑을 그대로 유지한다.
    var BENEFITS = [
      { number: '01', kicker: "빌리조만의 '최대'지원 혜택", value: '설치 보상 당일지급', image: 'images/live1/icons/benefit-01-same-day-cash-cutout.png' },
      { number: '02', kicker: '빌리조에서는', value: '렌탈료 15개월 반값', image: 'images/live1/icons/benefit-02-rental-half-cutout.png' },
      { number: '03', kicker: '카드 할인', value: '최대 13,000~25,000원', image: 'images/live1/icons/benefit-04-card-discount-cutout.png' },
      { number: '04', kicker: '정수기, 가전 렌탈 2대 이상 설치시', value: '결합할인 15% 이상, 추가 사은품 증정', image: 'images/live1/icons/benefit-05-package-two-cutout.png' },
      { number: '05', kicker: '정수기 교체할인 %', value: '할인+보상교체', image: 'images/live1/icons/benefit-06-switch-reward-cutout.png', highlight: true },
      { number: '06', kicker: '타사 사은품 견적 안내 시', value: '추가 지원금 조회 가능', image: 'images/live1/icons/benefit-01-same-day-cash-cutout.png' }
    ];

    function isHome() {
      var p = location.pathname || '/';
      return p === '/' || p === '/index.php' || p === '/index.html';
    }
    function esc(s) {
      return String(s == null ? '' : s)
        .replace(/&/g, '&amp;').replace(/</g, '&lt;')
        .replace(/>/g, '&gt;').replace(/"/g, '&quot;');
    }
    function asset(path) {
      if (ASSET_BASE) return ASSET_BASE + path.replace(/^\/+/, '');
      try {
        var scripts = document.getElementsByTagName('script');
        for (var i = scripts.length - 1; i >= 0; i--) {
          var src = scripts[i].src || '';
          // Only derive assets from this loader. Tracking scripts live in the same
          // repository and may carry unrelated immutable refs; accepting any repo
          // script makes an unpinned inject.min.js borrow the tracking ref and 404.
          var m = src.match(/^(https?:\/\/(?:cdn|fastly)\.jsdelivr\.net\/gh\/billyjo-appsilon\/billyjo-inject)(?:@([^/]+))?\/inject(?:\.min)?\.js(?:[?#].*)?$/);
          if (m) return m[1] + '@' + (m[2] || 'main') + '/' + path.replace(/^\/+/, '');
        }
      } catch (e) {}
      return 'https://cdn.jsdelivr.net/gh/billyjo-appsilon/billyjo-inject@main/' + path.replace(/^\/+/, '');
    }
    function visibleItems(nowMs) {
      return ITEMS.filter(function (item) {
        return item.key !== 'aircon' || nowMs >= AIRCON_RELAUNCH_AT;
      });
    }
    function visibleMoreItems(nowMs) {
      if (nowMs >= AIRCON_RELAUNCH_AT) return MORE_ITEMS;
      return [{ key: 'aircon', name: '에어컨', meta: '후기 1,426개', href: '/html/dh_prod/prod_list/1-87', img: 'images/category-icons/air-conditioner.webp' }].concat(MORE_ITEMS);
    }
    function addStyle() {
      if (document.getElementById('bj-home-cat-style')) return;
      var style = document.createElement('style');
      style.id = 'bj-home-cat-style';
      style.textContent = [
        ':root{--bj-home-cat-bg:' + CARD_BG + '}',
        '#bj-home-cat-links{display:block;background:#fff;margin:0;padding:0 0 22px;font-family:inherit}',
        '#bj-home-cat-links *{box-sizing:border-box}',
        '#bj-home-cat-links .bj-hcat-inner{max-width:1280px;margin:0 auto;padding:18px 32px 0}',
        '#bj-home-cat-links .bj-hcat-grid{display:grid;grid-template-columns:repeat(7,minmax(0,1fr));gap:12px}',
        '@media(min-width:768px){#bj-home-cat-links .bj-hcat-extra-chip[data-bjct-key="robot"]{display:none}}',
        '#bj-home-cat-links .bj-hcat-card{display:flex;flex-direction:column;align-items:center;justify-content:flex-start;min-height:188px;padding:13px 10px 14px;border:1px solid ' + CARD_BORDER + '!important;border-radius:8px;background:var(--bj-home-cat-bg)!important;background-color:var(--bj-home-cat-bg)!important;background-clip:padding-box;color:#17253a;text-decoration:none;box-shadow:0 10px 24px rgba(35,80,130,.10);overflow:hidden;transition:transform .16s ease,box-shadow .16s ease,border-color .16s ease}',
        '#bj-home-cat-links .bj-hcat-card:hover{transform:translateY(-2px);box-shadow:0 14px 30px rgba(35,80,130,.16);border-color:#c9dcf3}',
        '#bj-home-cat-links .bj-hcat-media{display:flex;align-items:center;justify-content:center;width:100%;height:120px;margin:0 0 8px;background:var(--bj-home-cat-bg)!important;background-color:var(--bj-home-cat-bg)!important;border-radius:8px;overflow:hidden}',
        '#bj-home-cat-links .bj-hcat-img{display:block;width:150px;height:120px;object-fit:contain;background:var(--bj-home-cat-bg)!important;background-color:var(--bj-home-cat-bg)!important;border:0;border-radius:8px;mix-blend-mode:normal}',
        '#bj-home-cat-links .bj-hcat-text{width:100%;background:var(--bj-home-cat-bg)!important;background-color:var(--bj-home-cat-bg)!important;text-align:center}',
        '#bj-home-cat-links .bj-hcat-name{display:block;margin:0 0 4px;font-size:18px;font-weight:800;line-height:1.18;letter-spacing:0;color:#0f1f35;white-space:nowrap}',
        '#bj-home-cat-links .bj-hcat-reviews{display:block;margin:0 0 5px;font-size:12px;font-weight:700;line-height:1.2;letter-spacing:0;color:#5d6f86;white-space:nowrap}',
        '#bj-home-cat-links .bj-hcat-more-wrap{display:flex;justify-content:center;margin:12px 0 0}',
        '#bj-home-cat-links .bj-hcat-more-btn{display:inline-flex;align-items:center;justify-content:center;width:min(420px,100%);height:36px;padding:0 18px;border:1px solid #d8e7f7;border-radius:8px;background:var(--bj-home-cat-bg)!important;color:#0838f8;font-size:13px;font-weight:700;line-height:1;letter-spacing:0;cursor:pointer;box-shadow:0 4px 10px rgba(35,80,130,.05)}',
        '#bj-home-cat-links .bj-hcat-more-btn:hover{background:var(--bj-home-cat-bg)!important;border-color:#b9d2f5;color:#062fd6}',
        '#bj-home-cat-links .bj-hcat-more-btn[aria-expanded="true"] .bj-hcat-more-plus{transform:rotate(45deg)}',
        '#bj-home-cat-links .bj-hcat-more-plus{display:inline-block;margin-left:8px;font-size:16px;transition:transform .16s ease}',
        '#bj-home-cat-links .bj-hcat-extra{display:none;grid-template-columns:repeat(4,minmax(0,1fr));gap:12px 16px;margin:16px auto 0;max-width:1280px}',
        '#bj-home-cat-links.bj-hcat-open .bj-hcat-extra{display:grid}',
        '#bj-home-cat-links .bj-hcat-extra-chip{position:relative;display:flex;align-items:center;gap:12px;min-height:64px;padding:9px 44px 9px 12px;border:1px solid #dfeaf6;border-radius:8px;background:#fff;color:#17253a;text-decoration:none;box-shadow:0 7px 16px rgba(35,80,130,.06)}',
        '#bj-home-cat-links .bj-hcat-extra-media{display:flex;align-items:center;justify-content:center;width:48px;height:48px;flex:none;border-radius:8px;overflow:hidden;background:#fbfdff}',
        '#bj-home-cat-links .bj-hcat-extra-img{display:block;width:48px;height:48px;object-fit:contain}',
        '#bj-home-cat-links .bj-hcat-extra-text{min-width:0;flex:1}',
        '#bj-home-cat-links .bj-hcat-extra-chip:hover{border-color:#c9dcf3;background:#fbfdff}',
        '#bj-home-cat-links .bj-hcat-extra-name{display:block;margin:0 0 5px;font-size:16px;font-weight:800;line-height:1.15;color:#17253a;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}',
        '#bj-home-cat-links .bj-hcat-extra-meta{display:block;font-size:12px;font-weight:700;line-height:1.2;color:#6b7c90;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}',
        '#bj-home-cat-links .bj-hcat-extra-arrow{position:absolute;right:18px;top:50%;transform:translateY(-50%);color:#0838f8;font-size:20px;font-weight:900;line-height:1}',
        '#bj-home-benefit-cards{display:block;background:#fff;margin:0;padding:18px 20px 32px;font-family:inherit}',
        '#bj-home-benefit-cards *{box-sizing:border-box}',
        '#bj-home-benefit-cards .bj-hbenefit-stack{display:grid;grid-template-columns:1fr;gap:8px;width:100%;max-width:760px;margin:0 auto;text-align:left}',
        '#bj-home-benefit-cards .bj-hbenefit-card{display:grid;grid-template-columns:auto minmax(0,1fr) 76px;grid-template-areas:"n k ic" "v v ic";align-items:center;gap:5px 8px;min-height:104px;padding:10px 12px;min-width:0;position:relative;overflow:hidden;background:#f3f7ff;border:1px solid #e0e8ff;border-radius:12px;box-shadow:0 8px 24px -20px rgba(8,56,248,.34)}',
        '#bj-home-benefit-cards .bj-hbenefit-number{grid-area:n;justify-self:start;display:inline-flex;align-items:center;justify-content:center;min-width:38px;height:20px;padding:0 9px;border:1.5px solid #0838f8;border-radius:999px;font-family:inherit;font-size:11px;font-weight:900;color:#0838f8;letter-spacing:0}',
        '#bj-home-benefit-cards .bj-hbenefit-icon{grid-area:ic;display:grid;place-items:center;width:76px;height:76px;justify-self:end}',
        '#bj-home-benefit-cards .bj-hbenefit-icon img{display:block;width:100%;height:100%;object-fit:contain}',
        '#bj-home-benefit-cards .bj-hbenefit-kicker{grid-area:k;min-width:0;margin:0;font-size:14px;font-weight:650;color:#101828;letter-spacing:-.03em;line-height:1.25;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}',
        '#bj-home-benefit-cards .bj-hbenefit-value{grid-area:v;align-self:start;font-size:clamp(19px,5.2vw,25px);font-weight:950;color:#0838f8;letter-spacing:-.05em;line-height:1.12;white-space:normal}',
        '#bj-home-benefit-cards .bj-hbenefit-value mark{background:#ffe500;color:inherit;padding:0 4px}',
        'body.bj-home-cats-ready .new-mc:not(.show-767){display:none!important}',
        '@media(min-width:1280px){#bj-home-cat-links .bj-hcat-inner{padding-left:0;padding-right:0}}',
        '@media(max-width:1024px){#bj-home-cat-links .bj-hcat-inner{padding-left:18px;padding-right:18px}#bj-home-cat-links .bj-hcat-grid{gap:9px}#bj-home-cat-links .bj-hcat-card{min-height:172px;padding:10px 7px 12px}#bj-home-cat-links .bj-hcat-media{height:108px}#bj-home-cat-links .bj-hcat-img{width:132px;height:108px}#bj-home-cat-links .bj-hcat-name{font-size:16px}}',
        '@media(max-width:767px){#bj-home-cat-links{padding-bottom:14px}#bj-home-cat-links .bj-hcat-inner{padding:12px 12px 0}#bj-home-cat-links .bj-hcat-grid{grid-template-columns:repeat(6,minmax(0,1fr));gap:8px}#bj-home-cat-links .bj-hcat-card{min-height:132px;padding:8px 5px 9px;border-radius:8px;box-shadow:0 7px 16px rgba(35,80,130,.10)}#bj-home-cat-links .bj-hcat-card:nth-child(1),#bj-home-cat-links .bj-hcat-card:nth-child(2){grid-column:span 3}#bj-home-cat-links .bj-hcat-card:nth-child(3),#bj-home-cat-links .bj-hcat-card:nth-child(4),#bj-home-cat-links .bj-hcat-card:nth-child(5){grid-column:span 2;min-height:126px}#bj-home-cat-links .bj-hcat-card:nth-child(6),#bj-home-cat-links .bj-hcat-card:nth-child(7){grid-column:span 3}#bj-home-cat-links .bj-hcat-card:hover{transform:none}#bj-home-cat-links .bj-hcat-media{height:74px;margin-bottom:5px;border-radius:8px}#bj-home-cat-links .bj-hcat-img{width:96px;height:74px;border-radius:8px}#bj-home-cat-links .bj-hcat-name{font-size:13px;margin-bottom:3px}#bj-home-cat-links .bj-hcat-reviews{font-size:10.5px;margin-bottom:4px}#bj-home-cat-links .bj-hcat-more-wrap{margin-top:8px}#bj-home-cat-links .bj-hcat-more-btn{width:100%;height:34px;font-size:12.5px;border-radius:8px;box-shadow:none}#bj-home-cat-links .bj-hcat-extra{grid-template-columns:repeat(2,minmax(0,1fr));gap:8px;margin-top:12px;max-width:none}#bj-home-cat-links .bj-hcat-extra-chip{min-height:54px;gap:8px;padding:7px 30px 7px 8px;border-radius:8px;box-shadow:none}#bj-home-cat-links .bj-hcat-extra-media{width:40px;height:40px}#bj-home-cat-links .bj-hcat-extra-img{width:40px;height:40px}#bj-home-cat-links .bj-hcat-extra-name{font-size:13px;margin-bottom:4px}#bj-home-cat-links .bj-hcat-extra-meta{font-size:10.5px}#bj-home-cat-links .bj-hcat-extra-arrow{right:12px;font-size:16px}body.bj-home-cats-ready .new-mc:not(.show-767){display:none!important}}',
        '@media(max-width:360px){#bj-home-benefit-cards{padding-left:13px;padding-right:13px}#bj-home-benefit-cards .bj-hbenefit-card{grid-template-columns:auto minmax(0,1fr) 64px;min-height:94px;padding:9px 10px}#bj-home-benefit-cards .bj-hbenefit-icon{width:64px;height:64px}#bj-home-benefit-cards .bj-hbenefit-kicker{font-size:12px}#bj-home-benefit-cards .bj-hbenefit-value{font-size:18px}}',
        '@media(max-width:359px){#bj-home-cat-links .bj-hcat-inner{padding-left:8px;padding-right:8px}#bj-home-cat-links .bj-hcat-grid{gap:6px}#bj-home-cat-links .bj-hcat-card{min-height:128px;padding-left:3px;padding-right:3px}#bj-home-cat-links .bj-hcat-name{font-size:12px}#bj-home-cat-links .bj-hcat-reviews{font-size:10px}}',
        '@media(max-width:767px){#bj-home-cat-links .bj-hcat-grid{grid-template-columns:repeat(2,minmax(0,1fr));gap:8px}#bj-home-cat-links .bj-hcat-card,#bj-home-cat-links .bj-hcat-card:nth-child(1),#bj-home-cat-links .bj-hcat-card:nth-child(2),#bj-home-cat-links .bj-hcat-card:nth-child(3),#bj-home-cat-links .bj-hcat-card:nth-child(4),#bj-home-cat-links .bj-hcat-card:nth-child(5),#bj-home-cat-links .bj-hcat-card:nth-child(6),#bj-home-cat-links .bj-hcat-card:nth-child(7){grid-column:auto;display:flex;flex-direction:row;align-items:center;justify-content:flex-start;width:100%;height:88px;min-height:88px;padding:7px;border-radius:8px}#bj-home-cat-links .bj-hcat-card[data-bj-desktop-only="1"]{display:none}#bj-home-cat-links .bj-hcat-media{flex:0 0 56px;width:56px;height:64px;margin:0 6px 0 0;border-radius:7px}#bj-home-cat-links .bj-hcat-img{width:56px;height:64px;border-radius:7px}#bj-home-cat-links .bj-hcat-text{flex:1;min-width:0;width:auto;text-align:left}#bj-home-cat-links .bj-hcat-name{font-size:13px;line-height:1.15;margin-bottom:3px;overflow:hidden;text-overflow:ellipsis}#bj-home-cat-links .bj-hcat-reviews{font-size:10px;line-height:1.15;margin-bottom:0;overflow:hidden;text-overflow:ellipsis}#bj-home-cat-links .bj-hcat-more-wrap{margin-top:8px}}'
      ].join('\n');
      (document.head || document.documentElement).appendChild(style);
    }
    function build() {
      if (!isHome() || document.getElementById('bj-home-cat-links')) return;
      // 앵커: 메인비주얼 바로 아래 삽입. 2026-11 몰 템플릿이 메인비주얼을
      // .new-mv_wrap 슬라이더 → section.billyjo-video-hero(프로모션 영상)로 교체하면서
      // 옛 셀렉터만 찾던 이 섹션이 앵커 실패로 사라졌다. 영상 히어로를 최우선 앵커로 추가.
      var hero = document.querySelector('.billyjo-video-hero') || document.querySelector('.new-mv_wrap') || document.querySelector('.new-mv') || document.querySelector('.main_visual') || document.querySelector('.visual');
      if (!hero || !hero.parentNode) return;
      addStyle();
      var section = document.createElement('section');
      section.id = 'bj-home-cat-links';
      section.setAttribute('aria-label', '렌탈 카테고리 빠른 비교');
      var renderedItems = visibleItems(Date.now());
      var renderedMoreItems = visibleMoreItems(Date.now());
      section.setAttribute('data-bj-aircon-live-at', '2027-05-01T00:00:00+09:00');
      section.setAttribute('data-bj-aircon-visible', renderedItems.some(function (item) { return item.key === 'aircon'; }) ? '1' : '0');
      section.innerHTML = '<div class="bj-hcat-inner"><div class="bj-hcat-grid">' + renderedItems.map(function (it) {
        return '<a class="bj-hcat-card" href="' + esc(it.href) + '" data-bjct-key="' + esc(it.key || '') + '"' + (it.desktopOnly ? ' data-bj-desktop-only="1"' : '') + ' aria-label="' + esc(it.name + ' ' + it.reviews) + '">'
          + '<span class="bj-hcat-media"><img class="bj-hcat-img" src="' + esc(asset(it.img)) + '" alt="' + esc(it.name) + '" loading="eager"></span>'
          + '<span class="bj-hcat-text"><strong class="bj-hcat-name">' + esc(it.name) + '</strong><span class="bj-hcat-reviews">' + esc(it.reviews) + '</span></span>'
          + '</a>';
      }).join('') + '</div><div class="bj-hcat-more-wrap"><button type="button" class="bj-hcat-more-btn" aria-expanded="false" aria-controls="bj-hcat-extra">카테고리 더보기<span class="bj-hcat-more-plus" aria-hidden="true">+</span></button></div><div id="bj-hcat-extra" class="bj-hcat-extra" hidden>' + renderedMoreItems.map(function (it) {
        return '<a class="bj-hcat-extra-chip" href="' + esc(it.href) + '" data-bjct-key="' + esc(it.key || '') + '" aria-label="' + esc(it.name + ' ' + it.meta) + '">'
          + (it.img ? '<span class="bj-hcat-extra-media"><img class="bj-hcat-extra-img" src="' + esc(asset(it.img)) + '" alt="" loading="lazy"></span>' : '')
          + '<span class="bj-hcat-extra-text">'
          + '<span class="bj-hcat-extra-name">' + esc(it.name) + '</span>'
          + '<span class="bj-hcat-extra-meta">' + esc(it.meta) + '</span>'
          + '</span>'
          + '<span class="bj-hcat-extra-arrow" aria-hidden="true">›</span>'
          + '</a>';
      }).join('') + '</div></div>';
      hero.parentNode.insertBefore(section, hero.nextSibling);
      var benefits = document.createElement('section');
      benefits.id = 'bj-home-benefit-cards';
      benefits.setAttribute('aria-label', '빌리조 최대 지원 혜택');
      benefits.innerHTML = '<div class="bj-hbenefit-stack">' + BENEFITS.map(function (it) {
        var value = it.highlight ? '<mark>' + esc(it.value) + '</mark>' : esc(it.value);
        return '<article class="bj-hbenefit-card" data-bj-benefit-number="' + esc(it.number) + '">'
          + '<span class="bj-hbenefit-number">' + esc(it.number) + '</span>'
          + '<span class="bj-hbenefit-icon"><img src="' + esc(asset(it.image)) + '" alt="" loading="lazy" decoding="async"></span>'
          + '<span class="bj-hbenefit-kicker">' + esc(it.kicker) + '</span>'
          + '<strong class="bj-hbenefit-value">' + value + '</strong>'
          + '</article>';
      }).join('') + '</div>';
      section.parentNode.insertBefore(benefits, section.nextSibling);
      section.addEventListener('click', function(e) {
        var a = e.target && e.target.closest && e.target.closest('[data-bjct-key]');
        if (!a || !section.contains(a)) return;
        var key = a.getAttribute('data-bjct-key') || '';
        if (!key) return;
        e.preventDefault();
        window.__bjctPendingCategory = key;
        window.__bjctPendingScroll = true;
        if (typeof window.__bjctShowCategory === 'function') {
          window.__bjctShowCategory(key, true);
        } else {
          setTimeout(function() {
            if (typeof window.__bjctShowCategory === 'function') window.__bjctShowCategory(key, true);
          }, 400);
        }
      });
      var btn = section.querySelector('.bj-hcat-more-btn');
      var extra = section.querySelector('.bj-hcat-extra');
      if (btn && extra) {
        btn.addEventListener('click', function () {
          var open = !section.classList.contains('bj-hcat-open');
          section.classList.toggle('bj-hcat-open', open);
          btn.setAttribute('aria-expanded', open ? 'true' : 'false');
          if (open) extra.removeAttribute('hidden');
          else extra.setAttribute('hidden', '');
        });
      }
      // Native recommendation cards stay as an invisible layout placeholder until
      // the v5 shell and the verified promotion cards are ready together. The v5
      // coordinator adds bj-home-cats-ready in the same frame that it reveals the
      // final home content, avoiding native -> v5 -> promotion visible swaps.
    }
    function boot() {
      build();
      var tries = 0;
      var timer = setInterval(function () {
        if (document.getElementById('bj-home-cat-links') || ++tries > 20) clearInterval(timer);
        else build();
      }, 250);
    }
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
    else boot();
  })();

  // === 모바일 카테고리 탭 + 상품 그리드 (스와이프·실상품·배너캐러셀) (2026-07-06) ===
  //   모바일: 사은품총합(#bj-v5-injected) 아래에 [배너 캐러셀 #bjct-banners]+[탭/그리드 #bjct-sec] 삽입, 추천제품·원본배너(.new-mb_m) 숨김. bjct- 네임스페이스.
// === 홈: 월요금 구간별 특가·추가 사은품 추천 (2026-11-18) ===
// 현재 월의 검증된 정책·공식 프로모션에서 1만원 미만~5만원대까지 각 4개를 큐레이션한다.
// 공개 카드에는 상부점·수수료·원본 정책행을 노출하지 않는다. 근거가 명시된 할인율만 표시하고,
// 사은품 금액은 계약조건에 따라 달라질 수 있으므로 숫자를 만들지 않는다.
// Admin2 프로모션 메뉴의 현재 제품 집합을 정본으로 사용한다. 공개 API가 비었거나
// 실패하면 마지막으로 검증한 동일 상품/조건 스냅샷을 유지한다. 무관한 일반 상품이나
// 제휴카드가를 월 프로모션으로 대체하지 않는다. 제휴카드가는 별도 혜택이다.
(function injectHomeFeaturedGiftPromos() {
  var isHomePage = /^\/(?:index\.php)?$/.test(location.pathname);
  var isPromotionPage = /^\/html\/dh_board\/lists\/display\/?$/.test(location.pathname);
  if (!isHomePage && !isPromotionPage) return;
  if (document.getElementById(isHomePage ? 'bj-home-gift-promos' : 'bj-promotion-best-benefits')) return;

  var HOME_HALF_BANNER_VISUAL = 'images/billyjo-half-banner-mascot.webp';
  // 2026-12-03 Admin2 current-promotion projection. This is a fail-open snapshot
  // for transient API outages only; a healthy current response always replaces it.
  var LAST_VERIFIED_PROMOTION_PRODUCTS = [
    { tier: '1만원대', productId: '33907', brand: '코웨이', model: 'CHP-7211N V2 셀프 반값할인', name: '코웨이 아이콘2 냉온정 자가관리', regularPrice: 27900, price: 10000, promotionLabel: '5년 6개월 · 6년 12개월 · 7년 12개월간 렌탈료 1만원 청구', period: '2026-12 제품군별 총주문 마감까지', evidenceType: 'policy_table', image: 'images/products/promo-20261202/33907-CHP7211NV2-cutout-v1.png' },
    { tier: '1만원대', productId: '33908', brand: '코웨이', model: 'CP-7211N V2 셀프 반값할인', name: '코웨이 아이콘2 냉정 자가관리', regularPrice: 25900, price: 10000, promotionLabel: '5년 6개월 · 6년 12개월 · 7년 12개월간 렌탈료 1만원 청구', period: '2026-12 제품군별 총주문 마감까지', evidenceType: 'policy_table', image: 'images/products/promo-20261202/33908-CP7211NV2-cutout-v1.png' },
    { tier: '1만원대', productId: '32098', brand: '코웨이', model: 'CHP-7220N 셀프 반값할인', name: '코웨이 아이콘3 냉온정 자가관리', regularPrice: 28900, price: 10000, promotionLabel: '5년 6개월 · 6년 12개월 · 7년 12개월간 렌탈료 1만원 청구', period: '2026-12 제품군별 총주문 마감까지', evidenceType: 'policy_table', image: 'images/products/promo-20261202/32098-CHP7220N-cutout-v1.png' },
    { tier: '1만원대', productId: '32096', brand: '코웨이', model: 'CP-7220N 셀프 반값할인', name: '코웨이 아이콘3 냉정 자가관리', regularPrice: 26900, price: 10000, promotionLabel: '5년 6개월 · 6년 12개월 · 7년 12개월간 렌탈료 1만원 청구', period: '2026-12 제품군별 총주문 마감까지', evidenceType: 'policy_table', image: 'images/products/promo-20261202/32096-CP7220N-cutout-v1.png' }
  ];
  // Admin2 names do not consistently include the word "정수기". Keep the exact
  // verified product IDs separate from text heuristics so unrelated products cannot enter.
  var VERIFIED_WATER_PURIFIER_IDS = {
    '33907': true, '33908': true, '32098': true, '32096': true
  };
  // 2026-12-01 Admin2 /v1/packages/product/{productId} snapshot.
  // Affiliate-card prices are keyed by the exact BillyJo product ID so a
  // nearby model or management variant can never supply another card's price.
  var AFFILIATE_PRICES = {
    '24129': 4000, '11327': 4000, '3657': 3600, '35287': 3400,
    '34614': 10800, '32596': 8400, '10914': 7200, '23052': 8000,
    '32100': 11600, '28918': 8200, '27223': 9200,
    '32918': 15600, '33000': 14900, '22764': 19700, '10428': 13600,
    '35730': 23900, '32592': 16400, '27476': 27500, '27503': 16400,
    '29036': 21900, '33632': 24000, '31903': 20200, '32406': 37600
  };
  var TIERS = ['1만원 언더', '1만원대', '2만원대', '3만원대', '4만원대', '5만원대'];
  var TIER_LABELS = {
    '1만원 언더': '1만 원 미만',
    '1만원대': '1만 원대',
    '2만원대': '2만 원대',
    '3만원대': '3만 원대',
    '4만원대': '4만 원대',
    '5만원대': '5만 원대'
  };
  var HOME_ASSET_BASE = (function () {
    try {
      var src = (document.currentScript && document.currentScript.src) || '';
      var match = src.match(/^(https?:\/\/[^/]+\/gh\/billyjo-appsilon\/billyjo-inject)(?:@([^/]+))?\/inject(?:\.min)?\.js(?:[?#].*)?$/);
      return match ? match[1] + '@' + (match[2] || 'main') + '/' : '';
    } catch (_error) { return ''; }
  })();
  function homeAssetUrl(path) {
    if (/^https?:\/\//.test(path || '')) return path;
    return (HOME_ASSET_BASE || 'https://cdn.jsdelivr.net/gh/billyjo-appsilon/billyjo-inject@main/') + String(path || '').replace(/^\/+/, '');
  }
  var BRAND_LOGOS = {
    '웰스': 'images/brands/wells-transparent-counters-20261127.png',
    'LG전자': 'images/brands/lg-electronics-horizontal-20261119.png',
    '청호나이스': 'images/brands/chungho-transparent-counters-20261127.png',
    '쿠쿠': 'images/brands/cuckoo-transparent-counters-20261127.png',
    '루헨스': 'images/brands/ruhens-horizontal-20261119.png',
    '코웨이': 'images/brands/coway-transparent-counters-20261127.png',
    '현대렌탈케어': 'images/brands/quming-transparent-counters-20261127.png',
    '세스코': 'images/brands/cesco-horizontal-20261119.png',
    '삼성': 'images/brands/samsung-horizontal-20261119.png'
  };
  // Rendered image height that makes each non-transparent logo silhouette 14px tall.
  var BRAND_LOGO_HEIGHTS = {
    '웰스': 14.875,
    'LG전자': 14,
    '청호나이스': 18.3077,
    '쿠쿠': 20.5882,
    '루헨스': 20.2222,
    '코웨이': 19.8947,
    '현대렌탈케어': 14.7724,
    '세스코': 14,
    '삼성': 20.5882
  };
  var BRAND_LOGO_SHIFTS = {
    '웰스': -0.4375,
    'LG전자': 0,
    '청호나이스': -2.1538,
    '쿠쿠': -3.2941,
    '루헨스': -3.1111,
    '코웨이': -2.9474,
    '현대렌탈케어': -0.1216,
    '세스코': 0,
    '삼성': -3.2941
  };
  var BRAND_LOGO_LEFT_RATIOS = {
    '웰스': 0.0076923,
    'LG전자': 0,
    '청호나이스': 0.0068966,
    '쿠쿠': 0.038835,
    '루헨스': 0.0275862,
    '코웨이': 0.0350877,
    '현대렌탈케어': 0.0082305,
    '세스코': 0,
    '삼성': 0.0421053
  };

  function currentMonthKst() {
    var parts = new Intl.DateTimeFormat('en-US', {
      timeZone: 'Asia/Seoul', year: 'numeric', month: '2-digit'
    }).formatToParts(new Date());
    var values = {};
    parts.forEach(function (p) { values[p.type] = p.value; });
    return values.year + '-' + values.month;
  }
  function won(v) { return Number(v || 0).toLocaleString('ko-KR'); }
  function safeText(v) {
    return String(v || '').replace(/[&<>"']/g, function (ch) {
      return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[ch];
    });
  }
  function safeAttribute(v) {
    // adminPromotionProducts의 safeText 결과를 다시 &amp; 처리하면 모달 본문에
    // &quot;가 그대로 노출된다. 이미 엔티티화된 &는 유지하고 속성 경계를 깨는 문자만 막는다.
    return String(v || '').replace(/[<>\"]/g, function (ch) {
      return ({ '<': '&lt;', '>': '&gt;', '"': '&quot;' })[ch];
    });
  }
  var PROMOTION_CUTOUTS = {
    '33907': 'images/products/promo-20261202/33907-CHP7211NV2-cutout-v1.png',
    '33908': 'images/products/promo-20261202/33908-CP7211NV2-cutout-v1.png',
    '32098': 'images/products/promo-20261202/32098-CHP7220N-cutout-v1.png',
    '32096': 'images/products/promo-20261202/32096-CP7220N-cutout-v1.png'
  };
  var BLOCKED_PROMOTION_PRODUCT_IDS = {
    '28080': true, '32586': true, '35333': true, '35334': true
  };
  var VERIFIED_PROMOTION_EVIDENCE_TYPES = {
    policy_table: true,
    official_website: true,
    policy_and_official: true
  };
  function adminPromotionProducts(data) {
    var seen = {};
    return (data && Array.isArray(data.products) ? data.products : []).map(function (item) {
      var productId = String(item && item.product_id || '');
      var tier = String(item && item.price_tier || '');
      var regularPrice = Number(item && item.regular_price);
      var price = Number(item && item.promotion_price);
      var affiliatePrice = Number(item && item.affiliate_price);
      var priceKind = String(item && item.price_kind || 'discount');
      var image = String(item && item.image_url || '');
      var evidenceType = String(item && item.evidence_type || '');
      if (!/^\d+$/.test(productId) || seen[productId] || BLOCKED_PROMOTION_PRODUCT_IDS[productId] || TIERS.indexOf(tier) === -1) return null;
      if (!VERIFIED_PROMOTION_EVIDENCE_TYPES[evidenceType]) return null;
      if (!regularPrice || !price) return null;
      if (priceKind === 'affiliate_offer') {
        if (!affiliatePrice || affiliatePrice >= price || price !== regularPrice) return null;
      } else if (price >= regularPrice) return null;
      if (!/^https:\/\/(?:media\.billyjo\.co\.kr|rentalshop\.site)\//.test(image)) return null;
      seen[productId] = true;
      return {
        tier: tier,
        productId: productId,
        brand: safeText(item.company),
        model: safeText(item.model),
        name: safeText(item.name),
        regularPrice: regularPrice,
        price: price,
        affiliatePrice: affiliatePrice || null,
        priceKind: priceKind,
        promotionLabel: safeText(item.promotion_label),
        period: safeText(item.period),
        conditionText: safeText(item.condition_text),
        evidenceType: evidenceType,
        evidenceUrl: safeText(item.evidence_url),
        isAffiliatePrice: /제휴카드|카드\s*할인/.test(String(item.promotion_label || '')),
        image: PROMOTION_CUTOUTS[productId] || image
      };
    }).filter(Boolean);
  }
  function actualDiscount(p) {
    if (p && p.priceKind === 'affiliate_offer') return 0;
    var regular = Number(p && p.regularPrice);
    var sale = Number(p && p.price);
    if (!regular || !sale || sale >= regular) return 0;
    return Math.floor((regular - sale) / regular * 100);
  }
  function currentDateKst() {
    var parts = new Intl.DateTimeFormat('en-CA', {
      timeZone: 'Asia/Seoul', year: 'numeric', month: '2-digit', day: '2-digit'
    }).formatToParts(new Date());
    var values = {};
    parts.forEach(function (part) { values[part.type] = part.value; });
    return values.year + '-' + values.month + '-' + values.day;
  }
  function offerIsActive(p) {
    var period = String(p && p.period || '');
    var month = currentMonthKst();
    if (!period || period.indexOf(month) === -1) return false;
    var range = period.match(/(20\d{2}-\d{2}-\d{2})\s*[~–-]\s*(20\d{2}-\d{2}-\d{2})/);
    if (!range) return true;
    var today = currentDateKst();
    return today >= range[1] && today <= range[2];
  }
  function isVerifiedOffer(p) {
    if (!p || !VERIFIED_PROMOTION_EVIDENCE_TYPES[p.evidenceType]) return false;
    if (!offerIsActive(p)) return false;
    if (p.priceKind === 'affiliate_offer') {
      return Number(p.affiliatePrice) >= 0 && Number(p.affiliatePrice) < Number(p.price);
    }
    return actualDiscount(p) > 0;
  }
  function featuredBenefitProducts(products) {
    var ordered = products.slice().sort(function (a, b) { return actualDiscount(b) - actualDiscount(a); });
    var featured = ordered.slice(0, 2);
    ordered.forEach(function (product) {
      var searchable = [product.name, product.model].join(' ').replace(/<[^>]+>/g, '');
      var isWaterPurifier = VERIFIED_WATER_PURIFIER_IDS[product.productId] || searchable.indexOf('정수기') !== -1;
      var isQualifiedWaterPurifier = isWaterPurifier &&
        (actualDiscount(product) >= 50 || Number(product.price) <= 15000);
      if (!isQualifiedWaterPurifier) return;
      if (featured.some(function (item) { return item.productId === product.productId; })) return;
      featured.push(product);
    });
    return featured;
  }
  function exactGift(p) {
    var gift = String(p && p.gift || '').trim();
    if (!gift || /^(?:추가\s*)?사은품(?:\s*증정)?$/.test(gift)) return '';
    return gift.replace(/\s*대상$/, '');
  }
  function offerDaysLeft(period) {
    var range = String(period || '').match(/(20\d{2}-\d{2}-\d{2})\s*[~–-]\s*(20\d{2}-\d{2}-\d{2})/);
    if (!range || !offerIsActive({ period: period })) return null;
    return Math.max(0, Math.ceil((Date.parse(range[2] + 'T23:59:59+09:00') - Date.parse(currentDateKst() + 'T00:00:00+09:00')) / 86400000));
  }
  function findHeading() {
    var headings = document.querySelectorAll('h2');
    for (var i = 0; i < headings.length; i++) {
      if ((headings[i].textContent || '').indexOf('이달의 추천제품') !== -1) return headings[i];
    }
    return null;
  }
  function addStyle() {
    if (document.getElementById('bj-home-gift-promos-css')) return;
    var style = document.createElement('style');
    style.id = 'bj-home-gift-promos-css';
    style.textContent =
      '#bj-home-gift-promos,#bj-promotion-best-benefits{margin:14px 0 0;padding:12px 8px 0;font-family:Pretendard,sans-serif}' +
      '#bj-home-gift-promos *,#bj-promotion-best-benefits *{box-sizing:border-box}' +
      '#bj-promotion-best-benefits{margin:0 0 36px;padding:0}' +
      '.bj-hgp-half-banner{position:relative;display:grid;grid-template-columns:minmax(0,56%) minmax(210px,44%);align-items:stretch;min-height:248px;margin:0 0 20px;overflow:hidden;border-radius:24px;background:linear-gradient(135deg,#0838f8 0%,#0e55ff 62%,#30a7ff 100%);box-shadow:0 18px 42px rgba(8,56,248,.22)}' +
      '.bj-hgp-half-copy{position:relative;z-index:2;display:flex;flex-direction:column;justify-content:center;align-items:flex-start;padding:28px 12px 26px 48px;color:#fff;text-align:left}' +
      '.bj-hgp-half-copy h2{margin:0;color:#fff;font-size:clamp(30px,4.8vw,48px);font-weight:900;line-height:1.12;letter-spacing:-.045em}' +
      '.bj-hgp-half-copy h2 .bj-hgp-half-line{display:block;white-space:nowrap}' +
      '.bj-hgp-half-copy h2 em{font-style:normal;color:#ffe500}' +
      '.bj-hgp-half-copy p{margin:14px 0 0;color:#fff;font-size:16px;font-weight:800;line-height:1.42;letter-spacing:-.025em;word-break:keep-all}' +
      '.bj-hgp-half-subline{display:block;white-space:nowrap}' +
      '.bj-hgp-half-visual{position:relative;min-width:0;overflow:hidden}' +
      '.bj-hgp-half-visual:before{content:"";position:absolute;z-index:1;inset:0;background:linear-gradient(90deg,#0e55ff 0%,rgba(14,85,255,.24) 34%,transparent 68%)}' +
      '.bj-hgp-half-visual img{display:block;width:100%;height:100%;object-fit:cover;object-position:center center}' +
      '.bj-hgp-month-timer{display:flex;align-items:center;gap:7px;width:max-content;margin:14px 0 0}' +
      '.bj-hgp-flip-group{position:relative;display:inline-block;flex:none;width:52px;height:34px;perspective:240px;color:#111;font-size:19px;font-weight:900;font-variant-numeric:tabular-nums;line-height:34px}' +
      '.bj-hgp-flip-half,.bj-hgp-flip-leaf{position:absolute;left:0;width:100%;height:50%;overflow:hidden;border-radius:7px;background:#fff;box-shadow:0 3px 9px rgba(0,0,0,.22);color:#111;text-align:center;font:inherit;letter-spacing:inherit;backface-visibility:hidden;-webkit-backface-visibility:hidden}' +
      '.bj-hgp-flip-half:before,.bj-hgp-flip-leaf:before{content:attr(data-value);position:absolute;left:0;width:100%;height:200%;line-height:34px}' +
      '.bj-hgp-flip-half--top,.bj-hgp-flip-leaf--top{top:0;border-bottom-right-radius:2px;border-bottom-left-radius:2px}.bj-hgp-flip-half--top:before,.bj-hgp-flip-leaf--top:before{top:0}' +
      '.bj-hgp-flip-half--bottom,.bj-hgp-flip-leaf--bottom{bottom:0;border-top:1px solid rgba(0,0,0,.12);border-top-right-radius:2px;border-top-left-radius:2px}.bj-hgp-flip-half--bottom:before,.bj-hgp-flip-leaf--bottom:before{bottom:0}' +
      '.bj-hgp-flip-leaf{display:none;z-index:3}.bj-hgp-flip-group.is-flipping .bj-hgp-flip-leaf{display:block}.bj-hgp-flip-leaf--top{transform-origin:50% 100%}.bj-hgp-flip-leaf--bottom{transform:rotateX(90deg);transform-origin:50% 0}' +
      '.bj-hgp-flip-group.is-flipping .bj-hgp-flip-leaf--top{animation:bj-hgp-flip-top .58s cubic-bezier(.37,.01,.94,.35) both}.bj-hgp-flip-group.is-flipping .bj-hgp-flip-leaf--bottom{animation:bj-hgp-flip-bottom .58s cubic-bezier(.15,.45,.28,1) both}' +
      '@keyframes bj-hgp-flip-top{0%{transform:rotateX(0)}49%,100%{transform:rotateX(-90deg)}}@keyframes bj-hgp-flip-bottom{0%,50%{transform:rotateX(90deg)}100%{transform:rotateX(0)}}' +
      '.bj-hgp-flip-unit{color:#fff;font-size:12px;font-weight:800}' +
      '@media(prefers-reduced-motion:reduce){.bj-hgp-flip-group.is-flipping .bj-hgp-flip-leaf{display:none;animation:none}}' +
      '.bj-hgp-band{margin-top:24px}' +
      '.bj-hgp-band:first-of-type{margin-top:0}' +
      '.bj-hgp-band-title{display:flex;align-items:center;margin:0 0 11px;padding-top:18px;border-top:1px solid #dbe4ff;font-size:15px;font-weight:900;color:#1e293b}' +
      '.bj-hgp-band--featured .bj-hgp-band-title{padding-top:0;border-top:0;color:#0838f8;font-size:18px}' +
      '.bj-hgp-slider{position:relative}' +
      '.bj-hgp-grid{display:grid;grid-auto-flow:column;grid-auto-columns:calc((100% - 16px)/2);gap:16px;overflow-x:auto;overscroll-behavior-x:contain;scroll-snap-type:x mandatory;scrollbar-width:thin;scrollbar-color:#b8c9fa transparent;padding:0 2px 8px}' +
      '.bj-hgp-card{scroll-snap-align:start}' +
      '.bj-hgp-slide-button{appearance:none;position:absolute;z-index:6;top:50%;display:grid;width:40px;height:40px;padding:0;place-items:center;border:1px solid #b9caf7;border-radius:50%;background:rgba(255,255,255,.98);color:#0838f8;box-shadow:0 0 0 4px rgba(8,56,248,.12),0 8px 24px rgba(8,56,248,.32);cursor:pointer;transform:translateY(-50%)}' +
      '.bj-hgp-slide-button svg{display:block;width:20px;height:20px;overflow:visible}' +
      '@media(hover:hover){.bj-hgp-slide-button:hover{box-shadow:0 0 0 5px rgba(8,56,248,.16),0 10px 28px rgba(8,56,248,.38)}}' +
      '.bj-hgp-slide-button:focus-visible{outline:3px solid rgba(8,56,248,.3);outline-offset:3px}' +
      '.bj-hgp-slide-button--prev{left:-12px}.bj-hgp-slide-button--next{right:-12px}.bj-hgp-slide-button[hidden]{display:none}' +
      '.bj-hgp-card{display:flex;min-width:0;height:100%;padding:16px;flex-direction:column;border:1px solid #dbe4ff;border-radius:18px;background:#fff;color:inherit;box-shadow:0 7px 22px rgba(8,56,248,.07)}' +
      '.bj-hgp-main{display:grid;grid-template-columns:180px minmax(0,1fr);gap:16px;min-width:0;flex:1 1 auto;color:inherit;text-decoration:none}' +
      '.bj-hgp-image{position:relative;isolation:isolate;display:flex;align-items:center;justify-content:center;width:100%;aspect-ratio:1/1;border-radius:12px;background:radial-gradient(circle at 72% 24%,#fff 0%,#f8fbff 38%,#eaf2ff 70%,#dce8ff 100%);overflow:hidden;box-shadow:inset 0 0 0 1px rgba(120,155,224,.14)}' +
      '.bj-hgp-image:before{content:"";position:absolute;z-index:0;left:-14%;right:-10%;top:-28%;height:68%;border-radius:0 0 50% 50%;background:linear-gradient(145deg,rgba(255,255,255,.9),rgba(210,226,255,.42));pointer-events:none}' +
      '.bj-hgp-image:after{content:"";position:absolute;z-index:2;inset:0;background:linear-gradient(145deg,rgba(238,246,255,.04),rgba(170,202,255,.14));pointer-events:none}' +
      '.bj-hgp-image img{position:relative;z-index:1;width:100%;height:100%;object-fit:contain;filter:drop-shadow(0 5px 7px rgba(64,78,110,.18));transform:scale(1.18)}' +
      '.bj-hgp-image-shell{position:relative;min-width:0}' +
      '.bj-hgp-info{display:flex;min-width:0;min-height:0;padding:2px 0;flex:1 1 auto;flex-direction:column;align-items:flex-start;color:inherit;text-align:left;text-decoration:none}' +
      '.bj-hgp-brandrow{display:flex;width:100%;min-width:0;align-items:center;justify-content:space-between;gap:6px;margin:0 0 5px}' +
      '.bj-hgp-brandmark{display:flex;min-width:0;max-width:120px;height:20px;margin:0;padding:0;align-items:center;justify-content:flex-start;flex:0 1 auto;background:transparent}' +
      '.bj-hgp-brand-logo{display:block;width:auto;height:16px;max-width:112px;object-fit:contain;object-position:left center;background:transparent;mix-blend-mode:normal;transform:none}' +
      '.bj-hgp-brand-fallback{font-size:11px;font-weight:900;color:#475569}' +
      '.bj-hgp-name{position:relative;width:100%;min-width:0;overflow:hidden;font-size:16px;font-weight:900;line-height:1.32;letter-spacing:-.035em;color:#16181d;white-space:nowrap}' +
      '.bj-hgp-name-track{display:inline-flex;width:max-content;min-width:100%;align-items:center;white-space:nowrap;transform:translate3d(0,0,0)}' +
      '.bj-hgp-name-copy{display:block;flex:0 0 auto}' +
      '.bj-hgp-name-copy[aria-hidden="true"]{display:none}' +
      '.bj-hgp-name.is-rolling .bj-hgp-name-track{min-width:0;will-change:transform;animation:bj-hgp-name-roll var(--bj-hgp-roll-duration,9s) linear infinite}' +
      '.bj-hgp-name.is-rolling .bj-hgp-name-copy[aria-hidden="true"]{display:block;margin-left:var(--bj-hgp-roll-gap,24px)}' +
      '.bj-hgp-name:hover .bj-hgp-name-track,.bj-hgp-main:focus-visible .bj-hgp-name-track{animation-play-state:paused}' +
      '@keyframes bj-hgp-name-roll{0%,14%{transform:translate3d(0,0,0)}86%,100%{transform:translate3d(calc(-1 * var(--bj-hgp-roll-distance)),0,0)}}' +
      '@media(prefers-reduced-motion:reduce){.bj-hgp-name.is-rolling .bj-hgp-name-track{display:block;max-width:100%;overflow:hidden;text-overflow:ellipsis;animation:none}.bj-hgp-name.is-rolling .bj-hgp-name-copy:first-child{width:100%;overflow:hidden;text-overflow:ellipsis}.bj-hgp-name.is-rolling .bj-hgp-name-copy[aria-hidden="true"]{display:none}}' +
      '.bj-hgp-model-toggle{appearance:none;position:absolute;z-index:4;right:8px;bottom:7px;display:grid;width:25px;height:25px;padding:0;place-items:center;border:1px solid rgba(8,56,248,.24);border-radius:50%;background:rgba(255,255,255,.94);box-shadow:0 2px 8px rgba(15,23,42,.1);color:#0838f8;font:900 15px/1 sans-serif;cursor:pointer;backdrop-filter:blur(4px)}' +
      '.bj-hgp-model-toggle:focus-visible{outline:3px solid rgba(8,56,248,.25);outline-offset:2px}' +
      '.bj-hgp-model{position:absolute;z-index:4;right:40px;bottom:8px;width:max-content;max-width:calc(100% - 50px);padding:5px 8px;border:1px solid rgba(148,163,184,.28);border-radius:7px;background:rgba(255,255,255,.97);box-shadow:0 3px 10px rgba(15,23,42,.12);color:#475569;font-size:10px;font-weight:800;line-height:1.2;letter-spacing:.01em;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;backdrop-filter:blur(4px)}' +
      '.bj-hgp-model[hidden]{display:none}' +
      '.bj-hgp-pricebox{width:100%;margin-top:10px;padding:0;border:0;border-radius:0;background:transparent}' +
      '.bj-hgp-regular,.bj-hgp-price,.bj-hgp-affiliate{display:flex;width:100%;min-height:30px;padding:5px 0;align-items:center;justify-content:space-between;gap:6px}' +
      '.bj-hgp-pricebox>.bj-hgp-regular+.bj-hgp-price,.bj-hgp-pricebox>.bj-hgp-regular+.bj-hgp-affiliate,.bj-hgp-pricebox>.bj-hgp-price+.bj-hgp-affiliate{border-top:1px solid #e3e8f4}' +
      '.bj-hgp-regular{font-size:11.5px;font-weight:700;color:#7c8aa2}' +
      '.bj-hgp-regular>span{font-size:10.5px}.bj-hgp-regular s{font-size:13px;text-align:right;text-decoration-thickness:1.5px}' +
      '.bj-hgp-price{margin-top:0;color:#e02f2f;font-size:9px;font-weight:400}' +
      '.bj-hgp-price-label{flex:0 0 auto;color:#475569;font-size:10.5px;font-weight:400}' +
      '.bj-hgp-price-value{margin-left:auto;font-weight:400;text-align:right;white-space:nowrap}' +
      '.bj-hgp-price b{font-size:13px;font-weight:800;letter-spacing:-.04em}' +
      '.bj-hgp-affiliate{display:flex;color:#0838f8;font-size:9px;font-weight:400}.bj-hgp-affiliate-label{color:#345078;font-size:10.5px;font-weight:400}.bj-hgp-affiliate-value{margin-left:auto;font-weight:400;white-space:nowrap}.bj-hgp-affiliate-value b{font-size:13px;font-weight:800;letter-spacing:-.04em}' +
      '.bj-hgp-name-link{display:block;width:100%;color:inherit;text-decoration:none}' +
      '.bj-hgp-price-trigger{position:relative;display:inline-flex;align-items:center;gap:2px;margin:0;padding:0;appearance:none;border:0;background:transparent;color:inherit;font:inherit;line-height:inherit;white-space:nowrap;cursor:pointer}' +
      '.bj-hgp-price-trigger:after{content:"";position:absolute;left:50%;top:50%;width:42px;height:42px;transform:translate(-50%,-50%)}' +
      '.bj-hgp-price-trigger:focus-visible{outline:2px solid #0838f8;outline-offset:3px;border-radius:3px}' +
      '.bj-hgp-price-info{font-size:1.08em;line-height:1}' +
      '.bj-hgp-condition-dialog[hidden]{display:none!important}.bj-hgp-condition-dialog,.bj-hgp-condition-dialog *{box-sizing:border-box}' +
      '.bj-hgp-condition-dialog{position:fixed;inset:0;z-index:2147483000;display:grid;place-items:center;padding:20px;background:rgba(12,18,32,.56);font-family:inherit}' +
      '.bj-hgp-condition-panel{position:relative;width:min(100%,390px);max-height:min(82vh,620px);overflow:auto;padding:24px;border-radius:18px;background:#fff;box-shadow:0 24px 70px rgba(4,12,28,.28);color:#16181d;word-break:keep-all;overscroll-behavior:contain}' +
      '.bj-hgp-condition-close{position:absolute;top:10px;right:10px;display:inline-flex;width:44px;height:44px;padding:0;align-items:center;justify-content:center;appearance:none;border:0;border-radius:50%;background:#f1f4f8;color:#33405c;font:inherit;font-size:24px;line-height:1;cursor:pointer}' +
      '.bj-hgp-condition-close:focus-visible{outline:2px solid #0838f8;outline-offset:2px}' +
      '.bj-hgp-condition-eyebrow{display:block;margin:0 52px 4px 0;color:#0838f8;font-size:12px;font-weight:800}' +
      '.bj-hgp-condition-title{margin:0 52px 6px 0;font-size:19px;font-weight:800;line-height:1.35;letter-spacing:-.02em}' +
      '.bj-hgp-condition-price{margin:0 0 18px;color:#0838f8;font-size:17px;font-weight:900}' +
      '.bj-hgp-condition-list{display:grid;gap:12px;margin:0}.bj-hgp-condition-list>div{padding:13px 14px;border:1px solid #e2e8f0;border-radius:12px;background:#f8fafc}' +
      '.bj-hgp-condition-list dt{margin:0 0 5px;color:#16704b;font-size:11px;font-weight:800}.bj-hgp-condition-list dd{margin:0;color:#34413a;font-size:13px;font-weight:650;line-height:1.55}' +
      '.bj-hgp-condition-source{margin:14px 2px 0;color:#68736d;font-size:10.5px;line-height:1.5}' +
      '.bj-hgp-affiliate{display:none}' +
      '.bj-hgp-affiliate-note{display:none}' +
      '.bj-hgp-affiliate.is-offer-price{display:flex;color:#0838f8;font-size:9px;font-weight:400}.bj-hgp-affiliate.is-offer-price .bj-hgp-affiliate-label{color:#345078;font-size:10.5px;font-weight:400}.bj-hgp-affiliate.is-offer-price .bj-hgp-affiliate-value{margin-left:auto;white-space:nowrap}.bj-hgp-affiliate.is-offer-price .bj-hgp-affiliate-value b{font-size:13px;font-weight:800}' +
      '.bj-hgp-meta{display:flex;width:100%;max-width:none;align-items:center;gap:6px;margin-top:8px;flex-wrap:wrap}' +
      '.bj-hgp-reviews{display:flex;margin-left:auto;align-items:center;gap:3px;flex:0 0 auto;color:#475569;font-size:10px;font-weight:800;white-space:nowrap}' +
      '.bj-hgp-reviews strong{color:#f59e0b;font-size:12px}' +
      '.bj-hgp-gift{display:flex;width:100%;min-height:30px;align-items:center;justify-content:center;padding:6px 9px;border-radius:11px;background:linear-gradient(135deg,#ff8a00,#ff4d00);color:#fff;font-size:12px;font-weight:900;line-height:1.25;text-align:center;word-break:keep-all;box-shadow:0 4px 10px rgba(255,77,0,.2)}' +
      '.bj-hgp-actions{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:8px;margin-top:12px;padding-top:10px;border-top:1px solid #e4e9f5}' +
      '.bj-hgp-detail,.bj-hgp-cart{display:flex;min-width:0;height:34px;align-items:center;justify-content:center;border-radius:10px;font:900 13px/1 Pretendard,sans-serif;text-decoration:none;cursor:pointer}' +
      '.bj-hgp-detail{border:1px solid #b9c9f7;background:#eaf0ff;color:#153f9d}' +
      '.bj-hgp-cart{appearance:none;border:1px solid #0838f8;background:#0838f8;color:#fff;box-shadow:0 6px 14px rgba(8,56,248,.16)}' +
      '.bj-hgp-cart:disabled{cursor:default;opacity:.72}.bj-hgp-cart.is-added{border-color:#0f9f6e;background:#0f9f6e;opacity:1}.bj-hgp-cart.is-error{border-color:#c2410c;background:#c2410c}' +
      '.bj-hgp-note{margin:14px 0 0;font-size:10px;line-height:1.5;color:#64748b}' +
      '.bj-hgp-general-heading{display:flex;align-items:center;gap:9px;margin:24px 0 0;color:#475569;font-size:13px;font-weight:900}.bj-hgp-general-heading:before,.bj-hgp-general-heading:after{content:"";height:1px;flex:1 1 auto;background:#dbe4ff}' +
      '.bj-hgp-card{border-color:#d9e4f7;box-shadow:0 7px 22px rgba(8,56,248,.07)}' +
      '.bj-hgp-image>img:not(.bj-hgp-brand-logo){transform:scale(1.003)}' +
      '.bj-hgp-brandrow,.bj-hgp-meta{display:none}' +
      '.bj-hgp-brandmark{position:absolute;z-index:5;top:10px;left:6px;display:flex;width:auto;max-width:118px;height:auto;align-items:flex-start;background:transparent;pointer-events:none}' +
      '.bj-hgp-brand-logo{display:block;width:auto;height:var(--bj-hgp-logo-height,14px);max-width:112px;object-fit:contain;object-position:left top;background:transparent;mix-blend-mode:normal;transform:translate(calc(-100% * var(--bj-hgp-logo-left-ratio,0)),var(--bj-hgp-logo-shift,0px))}' +
      '.bj-hgp-model-toggle{top:5px;right:7px;bottom:auto;width:18px;height:18px;border:0;border-radius:0;background:transparent;box-shadow:none;color:#596579;font-size:14px;backdrop-filter:none}' +
      '.bj-hgp-model{top:27px;right:7px;bottom:auto}' +
      '.bj-hgp-review-pill{position:absolute;z-index:5;left:6px;bottom:3px;display:flex;height:18px;padding:0 6px;align-items:center;border:1px solid #dce2ea;border-radius:999px;background:rgba(255,255,255,.92);box-shadow:0 2px 7px rgba(15,23,42,.1);color:#596579;font-size:9px;font-weight:900;line-height:1;text-decoration:none;white-space:nowrap;backdrop-filter:blur(3px)}' +
      '.bj-hgp-image-shell.has-promo .bj-hgp-review-pill{bottom:28px}' +
      '.bj-hgp-promo{display:block;width:100%;height:25px;padding:0 7px;overflow:hidden;border:0;background:#2f66bd;color:#fff;white-space:nowrap}' +
      '.bj-hgp-promo-track{display:inline-flex;width:max-content;height:24px;align-items:center;white-space:nowrap;transform:translate3d(0,0,0)}' +
      '.bj-hgp-promo-copy{display:flex;flex:0 0 auto;align-items:center;font-size:11.5px;font-weight:850;line-height:1;letter-spacing:-.035em}' +
      '.bj-hgp-promo-copy[aria-hidden="true"]{display:none}' +
      '.bj-hgp-promo.has-deadline .bj-hgp-promo-track,.bj-hgp-promo.has-deadline .bj-hgp-promo-copy:first-child{width:100%}' +
      '.bj-hgp-promo.has-deadline .bj-hgp-promo-copy:first-child{justify-content:space-between}' +
      '.bj-hgp-promo-discount{color:#ffe36a}.bj-hgp-promo-discount,.bj-hgp-promo-gift{font-weight:400}' +
      '.bj-hgp-promo.is-rolling .bj-hgp-promo-track{will-change:transform;animation:bj-hgp-promo-roll var(--bj-hgp-promo-duration,9s) linear infinite}' +
      '.bj-hgp-promo.is-rolling .bj-hgp-promo-copy[aria-hidden="true"]{display:block;margin-left:var(--bj-hgp-promo-gap,24px)}' +
      '.bj-hgp-promo:hover .bj-hgp-promo-track{animation-play-state:paused}' +
      '@keyframes bj-hgp-promo-roll{0%,14%{transform:translate3d(0,0,0)}86%,100%{transform:translate3d(calc(-1 * var(--bj-hgp-promo-distance)),0,0)}}' +
      '@media(prefers-reduced-motion:reduce){.bj-hgp-promo.is-rolling .bj-hgp-promo-track{display:block;max-width:100%;overflow:hidden;text-overflow:ellipsis;animation:none}.bj-hgp-promo.is-rolling .bj-hgp-promo-copy:first-child{width:100%;overflow:hidden;text-overflow:ellipsis}.bj-hgp-promo.is-rolling .bj-hgp-promo-copy[aria-hidden="true"]{display:none}}' +
      '@media(min-width:781px){.bj-hgp-half-copy h2{font-size:clamp(48px,4.7vw,58px);line-height:1.02}.bj-hgp-half-copy p{font-size:18px}.bj-hgp-month-timer{justify-content:flex-start;margin:18px 0 0;gap:9px}.bj-hgp-flip-group{width:60px;height:42px;font-size:23px;line-height:42px}.bj-hgp-flip-half:before,.bj-hgp-flip-leaf:before{line-height:42px}.bj-hgp-flip-unit{font-size:13px}.bj-hgp-affiliate{display:flex;color:#0838f8;font-size:9px;font-weight:400}.bj-hgp-affiliate-label{color:#345078;font-size:10.5px;font-weight:400}.bj-hgp-affiliate-value{margin-left:auto;font-weight:400;white-space:nowrap}.bj-hgp-affiliate-value b{font-size:13px;font-weight:800;letter-spacing:-.04em}}' +
      '@media(max-width:780px){.bj-hgp-flip-group{width:38px;height:26px;border-radius:5px;font-size:14px;line-height:26px}.bj-hgp-flip-half,.bj-hgp-flip-leaf{border-radius:5px}.bj-hgp-flip-half:before,.bj-hgp-flip-leaf:before{line-height:26px}}' +
      '@media(max-width:780px){#bj-home-gift-promos{margin:8px -2px 0;padding:6px 6px 0}.bj-hgp-half-banner{grid-template-columns:minmax(0,58%) minmax(0,42%);min-height:160px;border-radius:18px;margin-bottom:12px}.bj-hgp-half-copy{padding:15px 0 14px 16px}.bj-hgp-half-copy h2{font-size:27px;line-height:1.03}.bj-hgp-half-copy p{margin-top:8px;font-size:11.5px;line-height:1.4}.bj-hgp-half-visual img{object-position:72% center}.bj-hgp-month-timer{margin-top:7px;gap:4px}.bj-hgp-flip-digit{width:18px;height:24px;border-radius:5px;font-size:13px}.bj-hgp-flip-unit{font-size:9.5px}.bj-hgp-band{margin-top:20px}.bj-hgp-band-title{margin-bottom:9px;padding-top:15px;font-size:13px}.bj-hgp-band--featured .bj-hgp-band-title{padding-top:0;font-size:16px}.bj-hgp-grid{grid-auto-columns:calc((100% - 8px)/2);gap:8px;padding-bottom:7px}.bj-hgp-slide-button{top:50%;width:36px;height:36px;border:1px solid rgba(8,56,248,.22);border-radius:50%;background:rgba(255,255,255,.76);box-shadow:0 0 0 2px rgba(8,56,248,.06),0 5px 14px rgba(8,56,248,.14);transform:translateY(-50%)}.bj-hgp-slide-button svg{width:20px;height:20px}.bj-hgp-slide-button--prev{left:-7px;right:auto}.bj-hgp-slide-button--next{right:-7px}.bj-hgp-card{display:flex;padding:8px;border-radius:14px}.bj-hgp-main{display:flex;gap:0;flex-direction:column}.bj-hgp-image{min-height:0;aspect-ratio:16/10;border-radius:10px}.bj-hgp-image>img:not(.bj-hgp-brand-logo){transform:scale(1.12)}.bj-hgp-info{min-width:0;padding:6px 1px 0}.bj-hgp-brandrow{gap:3px;margin-bottom:4px}.bj-hgp-brandmark{max-width:54px;height:17px}.bj-hgp-brand-logo{width:auto;height:14.4px;max-width:54px}.bj-hgp-brand-fallback{font-size:9px}.bj-hgp-name{font-size:11.5px;line-height:1.38}.bj-hgp-model-toggle{right:6px;bottom:6px;width:23px;height:23px;font-size:14px}.bj-hgp-model{right:34px;bottom:7px;max-width:calc(100% - 42px);padding:4px 6px;font-size:8px}.bj-hgp-pricebox{margin-top:5px;padding:5px 7px;border-radius:8px}.bj-hgp-regular{font-size:11px;line-height:1.2}.bj-hgp-price{font-size:8px;line-height:1.2}.bj-hgp-price-label{font-size:calc(7px + 2pt)}.bj-hgp-price b{font-size:16px}.bj-hgp-meta{gap:3px;margin-top:5px}.bj-hgp-reviews{gap:2px;font-size:9.5px;letter-spacing:-.04em}.bj-hgp-gift{min-height:28px;padding:5px 6px;border-radius:8px;font-size:10px}.bj-hgp-actions{gap:5px;margin-top:6px;padding-top:6px}.bj-hgp-detail,.bj-hgp-cart{height:30px;border-radius:8px;font-size:11px}}' +
      '@media(max-width:780px){.bj-hgp-general-heading{margin-top:20px;font-size:12px}.bj-hgp-card{padding:0;overflow:hidden;align-items:stretch}.bj-hgp-main{width:100%}.bj-hgp-image{height:120px;aspect-ratio:auto;border-radius:13px 13px 0 0}.bj-hgp-image>img:not(.bj-hgp-brand-logo){transform:scale(1.12)}.bj-hgp-brandmark{top:5px;left:6px;width:auto;height:auto;max-width:114px}.bj-hgp-brand-logo{height:var(--bj-hgp-logo-height,14px);max-width:114px}.bj-hgp-model-toggle{top:3px;right:7px;bottom:auto;width:18px;height:18px}.bj-hgp-model{top:25px;right:7px;bottom:auto;max-width:calc(100% - 14px)}.bj-hgp-info{padding:6px 9px 0}.bj-hgp-name{height:2.76em;white-space:normal;word-break:keep-all;overflow-wrap:anywhere}.bj-hgp-name .bj-hgp-name-track,.bj-hgp-name.is-rolling .bj-hgp-name-track{display:block;width:100%;min-width:0;white-space:normal;transform:none;animation:none}.bj-hgp-name .bj-hgp-name-copy:first-child{display:-webkit-box;width:100%;overflow:hidden;-webkit-box-orient:vertical;-webkit-line-clamp:2;white-space:normal}.bj-hgp-name .bj-hgp-name-copy[aria-hidden="true"],.bj-hgp-name.is-rolling .bj-hgp-name-copy[aria-hidden="true"]{display:none}.bj-hgp-pricebox{margin-top:5px;padding:0;border:0;border-radius:0;background:transparent}.bj-hgp-regular,.bj-hgp-price,.bj-hgp-affiliate{min-height:24px;padding:4px 0}.bj-hgp-regular{font-size:11.5px;line-height:1.2}.bj-hgp-price{font-size:9px}.bj-hgp-price-label,.bj-hgp-affiliate-label{font-size:10.5px}.bj-hgp-price b,.bj-hgp-affiliate-value b{font-size:13px}.bj-hgp-actions{margin:6px 8px 8px;padding-top:6px}.bj-hgp-detail,.bj-hgp-cart{height:28px}.bj-hgp-image-shell:not(.has-promo) .bj-hgp-image{border-radius:13px 13px 0 0}}' +
      '.bj-hgp-pricebox{padding:0;border:0;border-radius:0;background:transparent}.bj-hgp-regular,.bj-hgp-price,.bj-hgp-affiliate{display:flex;box-sizing:border-box;height:32px;min-height:32px;padding:6px 0;align-items:center}.bj-hgp-regular>span,.bj-hgp-price-label,.bj-hgp-affiliate-label{font-size:10.5px}.bj-hgp-regular s,.bj-hgp-price b,.bj-hgp-affiliate-value b{font-size:13px}' +
      '@media(max-width:350px){.bj-hgp-regular,.bj-hgp-price,.bj-hgp-affiliate{gap:0}.bj-hgp-regular>span,.bj-hgp-price-label,.bj-hgp-affiliate-label{letter-spacing:-.11em}.bj-hgp-regular s,.bj-hgp-price-value,.bj-hgp-affiliate-value{letter-spacing:-.1em}}' +
      '@media(max-width:350px){.bj-hgp-brandmark{max-width:114px}.bj-hgp-brand-logo{max-width:114px;height:var(--bj-hgp-logo-height,14px)}}';
    (document.head || document.documentElement).appendChild(style);
  }
  function startHomeMonthCountdown(section) {
    var timer = section.querySelector('[data-bj-month-countdown]');
    if (!timer) return;
    var groups = [];
    ['day', 'hour', 'minute', 'second'].forEach(function (unit) {
      var group = document.createElement('span');
      group.className = 'bj-hgp-flip-group';
      group.setAttribute('data-bj-month-countdown-unit', unit);
      group.dataset.value = '00';
      group.setAttribute('aria-hidden', 'true');
      group.innerHTML = '<b class="bj-hgp-flip-half bj-hgp-flip-half--top" data-flip-layer="top" data-value="00"></b>' +
        '<b class="bj-hgp-flip-half bj-hgp-flip-half--bottom" data-flip-layer="bottom" data-value="00"></b>' +
        '<b class="bj-hgp-flip-leaf bj-hgp-flip-leaf--top" data-flip-layer="leaf-top" data-value="00"></b>' +
        '<b class="bj-hgp-flip-leaf bj-hgp-flip-leaf--bottom" data-flip-layer="leaf-bottom" data-value="00"></b>';
      var label = document.createElement('span');
      label.className = 'bj-hgp-flip-unit';
      label.textContent = { day: '일', hour: '시간', minute: '분', second: '초' }[unit];
      timer.appendChild(group);
      timer.appendChild(label);
      groups.push(group);
    });
    function setValue(index, value) {
      var text = (value < 10 ? '0' : '') + value;
      var group = groups[index];
      var previous = group.dataset.value;
      if (previous === text) return;
      window.clearTimeout(group._flipTimer);
      group.classList.remove('is-flipping');
      group.querySelector('[data-flip-layer="top"]').dataset.value = text;
      group.querySelector('[data-flip-layer="bottom"]').dataset.value = previous;
      group.querySelector('[data-flip-layer="leaf-top"]').dataset.value = previous;
      group.querySelector('[data-flip-layer="leaf-bottom"]').dataset.value = text;
      group.dataset.value = text;
      if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
        group.querySelector('[data-flip-layer="bottom"]').dataset.value = text;
        return;
      }
      void group.offsetWidth;
      group.classList.add('is-flipping');
      group._flipTimer = window.setTimeout(function () {
        group.classList.remove('is-flipping');
        group.querySelector('[data-flip-layer="bottom"]').dataset.value = text;
      }, 620);
    }
    function update() {
      var now = new Date();
      var end = new Date(now.getFullYear(), now.getMonth() + 1, 1);
      var left = Math.max(0, Math.floor((end - now) / 1000));
      setValue(0, Math.floor(left / 86400));
      setValue(1, Math.floor((left % 86400) / 3600));
      setValue(2, Math.floor((left % 3600) / 60));
      setValue(3, left % 60);
      timer.setAttribute('aria-label', '이번 달 특가 마감까지 ' + Math.floor(left / 86400) + '일 ' + Math.floor((left % 86400) / 3600) + '시간 ' + Math.floor((left % 3600) / 60) + '분 ' + (left % 60) + '초');
    }
    update();
    window.setInterval(update, 1000);
  }
  function readHomeCartField(form, name) {
    var input = form && form.querySelector('[name="' + name + '"]');
    return input ? (input.value || input.getAttribute('value') || '') : '';
  }
  function homeCartPayload(doc) {
    var form = doc.querySelector('form[name="order"], #order');
    var box = doc.querySelector('.month_box.layer_price');
    if (!form || !box) return null;
    var payload = {
      mode: 'cart',
      public_model_no: readHomeCartField(form, 'public_model_no'),
      prod_model_no: readHomeCartField(form, 'prod_model_no'),
      sup_code: box.getAttribute('data-supcode') || '',
      sup_name: box.getAttribute('data-supname') || '',
      month: box.getAttribute('data-month') || '',
      month_key: box.getAttribute('data-month_key') || '',
      amt: '1',
      price: box.getAttribute('data-price') || '',
      dcprice: box.getAttribute('data-dcprice') || '0',
      rebate: box.getAttribute('data-rebate') || '0',
      opt_name: readHomeCartField(form, 'opt_name'),
      prod_name: readHomeCartField(form, 'prod_name'),
      cate_no: readHomeCartField(form, 'cate_no')
    };
    if (!payload.public_model_no || !payload.prod_name || !payload.sup_code || !payload.month || !payload.price) return null;
    return payload;
  }
  function addHomeProductToCart(productId) {
    var detailUrl = '/html/dh_prod/prod_view/' + encodeURIComponent(productId);
    return fetch(detailUrl, { credentials: 'include' })
      .then(function (response) {
        if (!response.ok) throw new Error('detail HTTP ' + response.status);
        return response.text();
      })
      .then(function (html) {
        var doc = new DOMParser().parseFromString(html, 'text/html');
        var payload = homeCartPayload(doc);
        if (!payload) throw new Error('missing cart payload');
        var body = new URLSearchParams();
        Object.keys(payload).forEach(function (key) { body.append(key, payload[key]); });
        return fetch('/html/dh_order/shop_cart', {
          method: 'POST',
          credentials: 'include',
          headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
          body: body
        });
      })
      .then(function (response) {
        if (!response.ok) throw new Error('cart HTTP ' + response.status);
        return true;
      });
  }
  function bindHomeCartButtons(section) {
    section.querySelectorAll('.bj-hgp-cart').forEach(function (button) {
      button.addEventListener('click', function () {
        if (button.disabled || button.classList.contains('is-added')) return;
        var productId = button.getAttribute('data-bj-hgp-cart');
        button.disabled = true;
        button.classList.remove('is-error');
        button.textContent = '담는 중…';
        addHomeProductToCart(productId).then(function () {
          button.classList.add('is-added');
          button.setAttribute('aria-pressed', 'true');
          button.textContent = '담김 ✓';
          try {
            if (typeof window.BillyjoJourneyTrack === 'function') {
              window.BillyjoJourneyTrack('home_promo_cart_add', { productId: productId });
            }
          } catch (_error) {}
        }).catch(function () {
          button.disabled = false;
          button.classList.add('is-error');
          button.textContent = '다시 담기';
        });
      });
    });
  }
  var HOME_CONDITION_DIALOG_ID = 'bj-hgp-condition-dialog';
  var homeConditionDialogOpener = null;
  var homeConditionDialogOverflow = '';
  function ensureHomeConditionDialog() {
    var existing = document.getElementById(HOME_CONDITION_DIALOG_ID);
    if (existing) return existing;
    var dialog = document.createElement('div');
    dialog.id = HOME_CONDITION_DIALOG_ID;
    dialog.className = 'bj-hgp-condition-dialog';
    dialog.hidden = true;
    dialog.setAttribute('aria-hidden', 'true');
    dialog.innerHTML = '<div class="bj-hgp-condition-panel" role="dialog" aria-modal="true" aria-labelledby="bj-hgp-condition-title">' +
      '<button type="button" class="bj-hgp-condition-close" aria-label="적용 조건 닫기">×</button>' +
      '<span class="bj-hgp-condition-eyebrow"></span>' +
      '<h2 class="bj-hgp-condition-title" id="bj-hgp-condition-title"></h2>' +
      '<p class="bj-hgp-condition-price"></p>' +
      '<dl class="bj-hgp-condition-list"><div><dt>적용 조건</dt><dd data-bj-hgp-condition-text></dd></div>' +
      '<div data-bj-hgp-condition-period-row><dt>적용 기간</dt><dd data-bj-hgp-condition-period></dd></div></dl>' +
      '<p class="bj-hgp-condition-source">제조사·정책 원문 기준이며, 종료일 미표기 행사는 신청 전 최신 조건을 다시 확인합니다.</p></div>';
    (document.body || document.documentElement).appendChild(dialog);
    dialog.addEventListener('click', function (event) {
      if (event.target === dialog || event.target.closest('.bj-hgp-condition-close')) closeHomeConditionDialog();
    });
    dialog.addEventListener('keydown', function (event) {
      if (event.key === 'Escape') { event.preventDefault(); closeHomeConditionDialog(); return; }
      if (event.key === 'Tab') {
        event.preventDefault();
        dialog.querySelector('.bj-hgp-condition-close').focus();
      }
    });
    return dialog;
  }
  function closeHomeConditionDialog() {
    var dialog = document.getElementById(HOME_CONDITION_DIALOG_ID);
    if (!dialog || dialog.hidden) return;
    dialog.hidden = true;
    dialog.setAttribute('aria-hidden', 'true');
    document.documentElement.style.overflow = homeConditionDialogOverflow;
    if (homeConditionDialogOpener && document.contains(homeConditionDialogOpener)) homeConditionDialogOpener.focus();
    homeConditionDialogOpener = null;
  }
  function openHomeConditionDialog(button) {
    var dialog = ensureHomeConditionDialog();
    var label = button.getAttribute('data-label') || '이달특판';
    var condition = button.getAttribute('data-condition') || '상담 신청 전 적용 조건을 확인해 주세요.';
    var period = button.getAttribute('data-period') || '';
    var price = Number(button.getAttribute('data-price')) || 0;
    var approximatePrice = button.getAttribute('data-price-approx') === 'true';
    dialog.querySelector('.bj-hgp-condition-eyebrow').textContent = label + ' 적용 조건';
    dialog.querySelector('.bj-hgp-condition-title').textContent = button.getAttribute('data-name') || '';
    dialog.querySelector('.bj-hgp-condition-price').textContent = price ? '월 ' + won(price) + '원' + (approximatePrice ? '~' : '') : '';
    dialog.querySelector('[data-bj-hgp-condition-text]').textContent = condition;
    dialog.querySelector('[data-bj-hgp-condition-period]').textContent = period;
    dialog.querySelector('[data-bj-hgp-condition-period-row]').hidden = !period;
    homeConditionDialogOpener = button;
    homeConditionDialogOverflow = document.documentElement.style.overflow;
    document.documentElement.style.overflow = 'hidden';
    dialog.hidden = false;
    dialog.setAttribute('aria-hidden', 'false');
    dialog.querySelector('.bj-hgp-condition-close').focus();
  }
  function bindHomeConditionDialog(section) {
    section.addEventListener('click', function (event) {
      var button = event.target && event.target.closest ? event.target.closest('.bj-hgp-price-trigger') : null;
      if (!button || !section.contains(button)) return;
      event.preventDefault();
      openHomeConditionDialog(button);
    });
  }
  function bindHomeModelToggles(section) {
    section.querySelectorAll('.bj-hgp-model-toggle').forEach(function (button) {
      button.addEventListener('click', function () {
        var target = document.getElementById(button.getAttribute('aria-controls'));
        if (!target) return;
        var opening = button.getAttribute('aria-expanded') !== 'true';
        section.querySelectorAll('.bj-hgp-model-toggle[aria-expanded="true"]').forEach(function (other) {
          if (other === button) return;
          other.setAttribute('aria-expanded', 'false');
          var otherTarget = document.getElementById(other.getAttribute('aria-controls'));
          if (otherTarget) otherTarget.hidden = true;
        });
        button.setAttribute('aria-expanded', opening ? 'true' : 'false');
        target.hidden = !opening;
      });
    });
  }
  function bindHomeBandSliders(section) {
    section.querySelectorAll('.bj-hgp-slider').forEach(function (slider) {
      var track = slider.querySelector('.bj-hgp-grid');
      var prev = slider.querySelector('.bj-hgp-slide-button--prev');
      var next = slider.querySelector('.bj-hgp-slide-button--next');
      if (!track || !prev || !next) return;
      function sync() {
        prev.hidden = track.scrollLeft <= 2;
        next.hidden = track.scrollLeft + track.clientWidth >= track.scrollWidth - 2;
      }
      function move(direction) {
        track.scrollBy({ left: direction * track.clientWidth, behavior: 'smooth' });
      }
      prev.addEventListener('click', function () { move(-1); });
      next.addEventListener('click', function () { move(1); });
      track.addEventListener('scroll', sync, { passive: true });
      window.addEventListener('resize', sync, { passive: true });
      sync();
    });
  }
  function bindHomeProductNameRoll(section) {
    var names = Array.prototype.slice.call(section.querySelectorAll('.bj-hgp-name'));
    function refresh(name) {
      var first = name.querySelector('.bj-hgp-name-copy:not([aria-hidden="true"])');
      if (!first || !name.clientWidth) return;
      name.classList.remove('is-rolling');
      name.style.removeProperty('--bj-hgp-roll-distance');
      name.style.removeProperty('--bj-hgp-roll-duration');
      var textWidth = Math.ceil(first.getBoundingClientRect().width);
      if (textWidth <= name.clientWidth + 1) return;
      var gap = 24;
      var distance = textWidth + gap;
      name.style.setProperty('--bj-hgp-roll-gap', gap + 'px');
      name.style.setProperty('--bj-hgp-roll-distance', distance + 'px');
      name.style.setProperty('--bj-hgp-roll-duration', Math.max(8, 3 + distance / 28).toFixed(2) + 's');
      name.classList.add('is-rolling');
    }
    function refreshAll() { names.forEach(refresh); }
    if (typeof ResizeObserver === 'function') {
      var observer = new ResizeObserver(function (entries) {
        entries.forEach(function (entry) { refresh(entry.target); });
      });
      names.forEach(function (name) { observer.observe(name); });
      section.__bjHomeProductNameObserver = observer;
    } else {
      window.addEventListener('resize', refreshAll, { passive: true });
    }
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(refreshAll).catch(function () {});
    }
    window.requestAnimationFrame(refreshAll);
  }
  function bindHomePromoRoll(section) {
    var promos = Array.prototype.slice.call(section.querySelectorAll('.bj-hgp-promo'));
    function refresh(promo) {
      var first = promo.querySelector('.bj-hgp-promo-copy:not([aria-hidden="true"])');
      if (!first || !promo.clientWidth) return;
      promo.classList.remove('is-rolling');
      promo.style.removeProperty('--bj-hgp-promo-distance');
      promo.style.removeProperty('--bj-hgp-promo-duration');
      var textWidth = Math.ceil(first.getBoundingClientRect().width);
      if (textWidth <= promo.clientWidth + 1) return;
      var gap = 24;
      var distance = textWidth + gap;
      promo.style.setProperty('--bj-hgp-promo-gap', gap + 'px');
      promo.style.setProperty('--bj-hgp-promo-distance', distance + 'px');
      promo.style.setProperty('--bj-hgp-promo-duration', Math.max(8, 3 + distance / 28).toFixed(2) + 's');
      promo.classList.add('is-rolling');
    }
    function refreshAll() { promos.forEach(refresh); }
    if (typeof ResizeObserver === 'function') {
      var observer = new ResizeObserver(function (entries) {
        entries.forEach(function (entry) { refresh(entry.target); });
      });
      promos.forEach(function (promo) { observer.observe(promo); });
      section.__bjHomePromoObserver = observer;
    } else {
      window.addEventListener('resize', refreshAll, { passive: true });
    }
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(refreshAll).catch(function () {});
    }
    window.requestAnimationFrame(refreshAll);
  }
  function hydrateHomeReviewCounts(section) {
    var pills = Array.prototype.slice.call(section.querySelectorAll('[data-bj-review-model]'));
    if (!pills.length) return;
    function setLabel(pill, item) {
      var count = item && Number(item.n || 0);
      var rating = item && Number(item.avg || 0);
      var label = count && rating
        ? '⭐' + rating.toFixed(1) + ' (후기 ' + won(count) + ')'
        : '후기 수집중';
      pill.textContent = label;
      pill.setAttribute('aria-label', label);
      pill.classList.toggle('has-review', !!count);
      pill.classList.toggle('is-collecting', !count);
    }
    fetch('https://admin2-api.billyjo.co.kr/v1/reviews/counts', { credentials: 'omit' })
      .then(function (response) {
        if (!response.ok) throw new Error('HTTP ' + response.status);
        return response.json();
      })
      .then(function (payload) {
        var counts = payload && payload.by_model || {};
        pills.forEach(function (pill) { setLabel(pill, counts[pill.getAttribute('data-bj-review-model')]); });
      })
      .catch(function () {
        pills.forEach(function (pill) { setLabel(pill, null); });
      });
  }
  function render(month, options) {
    options = options || {};
    var renderProducts = options.products || [];
    // 월 프로모션 영역에는 정책표/본사 페이지에서 상품·가격 의미가 검증된 조건만 노출한다.
    // 일반 할인과 제휴카드 조건가는 섞지 않고 각각의 라벨과 조건으로 표시한다.
    var qualifiedProducts = renderProducts.filter(isVerifiedOffer);
    var featuredProducts = featuredBenefitProducts(qualifiedProducts);
    var sectionId = isHomePage ? 'bj-home-gift-promos' : 'bj-promotion-best-benefits';
    if (document.getElementById(sectionId)) return true;
    var v5 = isHomePage ? document.getElementById('bj-v5-injected') : null;
    var promotionList = isPromotionPage ? document.querySelector('#container .event-list') : null;
    if (isHomePage && (!findHeading() || !v5)) return false;
    if (isPromotionPage && !promotionList) return false;
    addStyle();
    var section = document.createElement('section');
    section.id = sectionId;
    section.setAttribute('data-bj-product-card-design', 'fullbleed-review-promo-v1');
    section.setAttribute('aria-label', isHomePage ? '이번달 출처 확인 프로모션 및 추가 사은품 추천제품' : '이번달 최고 혜택 프로모션');
    function card(p, instance) {
      var modelId = 'bj-hgp-model-' + p.productId + '-' + instance;
      var affiliatePrice = p.affiliatePrice !== undefined && p.affiliatePrice !== null
        ? Number(p.affiliatePrice)
        : AFFILIATE_PRICES[String(p.productId)];
      var isAffiliateOffer = p.priceKind === 'affiliate_offer';
      var offerConditions = p.conditionText || p.promotionLabel || '상담 신청 전 적용 조건을 확인해 주세요.';
      function priceTrigger(label, condition, period, value, approximatePrice) {
        return '<button type="button" class="bj-hgp-price-trigger" aria-haspopup="dialog" aria-controls="' + HOME_CONDITION_DIALOG_ID +
          '" aria-label="' + safeAttribute(p.name + ' ' + label + ' 적용 조건 보기') + '" data-label="' + safeAttribute(label) + '" data-name="' + safeAttribute(p.name) +
          '" data-condition="' + safeAttribute(condition) + '" data-period="' + safeAttribute(period) + '" data-price="' + value + '" data-price-approx="' + (approximatePrice ? 'true' : 'false') + '">' + label +
          '<span class="bj-hgp-price-info" aria-hidden="true">ⓘ</span></button>';
      }
      var basePrice = isAffiliateOffer ? p.price : p.regularPrice;
      var baseRow = basePrice
        ? '<div class="bj-hgp-regular"><span>기준가</span> <s>월 ' + won(basePrice) + '원</s></div>'
        : '';
      var discountRow = isAffiliateOffer
        ? '<div class="bj-hgp-affiliate is-offer-price"><span class="bj-hgp-affiliate-label">' + priceTrigger('제휴카드가', offerConditions, p.period, affiliatePrice, true) + '</span> <span class="bj-hgp-affiliate-value">월 <b>' + won(affiliatePrice) + '</b>원~</span></div>'
        : '<div class="bj-hgp-price"><span class="bj-hgp-price-label">' + priceTrigger('이달특판', offerConditions, p.period, p.price) + '</span> <span class="bj-hgp-price-value">월 <b>' + won(p.price) + '</b>원</span></div>';
      var secondaryAffiliate = !isAffiliateOffer && affiliatePrice !== undefined
        ? '<div class="bj-hgp-affiliate"><span class="bj-hgp-affiliate-label">' + priceTrigger('제휴카드가', '전월 실적 등 카드사 조건 충족 시', '카드사별 적용 기간은 상담 전 확인', affiliatePrice, true) + '</span> <span class="bj-hgp-affiliate-value">월 <b>' + won(affiliatePrice) + '</b>원~</span></div>'
        : '';
      var price = '<div class="bj-hgp-pricebox">' + baseRow + discountRow + secondaryAffiliate + '</div>';
      var reviewText = '후기 확인중';
      var reviews = '<a class="bj-hgp-review-pill" data-bj-review-model="' + p.model + '" href="/html/dh_prod/prod_view/' + p.productId + '" aria-label="' + reviewText + '" aria-live="polite">' + reviewText + '</a>';
      var logo = BRAND_LOGOS[p.brand];
      var brand = '<div class="bj-hgp-brandmark">' + (logo
        ? '<img class="bj-hgp-brand-logo" style="--bj-hgp-logo-height:' + (BRAND_LOGO_HEIGHTS[p.brand] || 14) + 'px;--bj-hgp-logo-shift:' + (BRAND_LOGO_SHIFTS[p.brand] || 0) + 'px;--bj-hgp-logo-left-ratio:' + (BRAND_LOGO_LEFT_RATIOS[p.brand] || 0) + '" src="' + homeAssetUrl(logo) + '" alt="' + p.brand + ' 로고"><span class="bj-hgp-brand-fallback" hidden>' + p.brand + '</span>'
        : '<span class="bj-hgp-brand-fallback">' + p.brand + '</span>') + '</div>';
      var discount = actualDiscount(p);
      var gift = exactGift(p);
      var daysLeft = offerDaysLeft(p.period);
      var promoParts = [];
      if (discount) promoParts.push('<span class="bj-hgp-promo-discount">' + discount + '% 할인</span>');
      if (gift) promoParts.push('<span class="bj-hgp-promo-gift">' + gift + '</span>');
      var hasDeadline = discount && !gift && daysLeft !== null;
      if (hasDeadline) promoParts.push('<span class="bj-hgp-promo-deadline">' + (daysLeft === 0 ? '오늘 마감' : daysLeft + '일 남음') + '</span>');
      var promoInner = promoParts.join('<span aria-hidden="true"> · </span>');
      var promoText = promoParts.map(function (part) { return part.replace(/<[^>]+>/g, ''); }).join(' · ');
      var promo = promoInner ? '<div class="bj-hgp-promo' + (hasDeadline ? ' has-deadline' : '') + '" aria-label="' + promoText + '"><span class="bj-hgp-promo-track"><span class="bj-hgp-promo-copy">' + promoInner + '</span><span class="bj-hgp-promo-copy" aria-hidden="true">' + promoInner + '</span></span></div>' : '';
      return '<article class="bj-hgp-card" data-bj-hgp-product="' + p.productId + '" data-bj-hgp-tier="' + p.tier + '">' +
        '<div class="bj-hgp-main">' +
        '<div class="bj-hgp-image-shell' + (promo ? ' has-promo' : '') + '"><a class="bj-hgp-image" data-bj-product-cutout="true" href="/html/dh_prod/prod_view/' + p.productId + '" aria-label="' + p.name + ' 상세보기"><img src="' + homeAssetUrl(p.image) + '" alt="' + p.name + '" loading="lazy" decoding="async"></a>' +
        brand + reviews +
        '<button type="button" class="bj-hgp-model-toggle" aria-label="' + p.name + ' 모델명 보기" aria-controls="' + modelId + '" aria-expanded="false">ⓘ</button>' +
        '<span class="bj-hgp-model" id="' + modelId + '" hidden>모델명 ' + p.model + '</span>' + promo + '</div>' +
        '<div class="bj-hgp-info"><a class="bj-hgp-name-link" href="/html/dh_prod/prod_view/' + p.productId + '"><div class="bj-hgp-name" title="' + p.name + '"><span class="bj-hgp-name-track"><span class="bj-hgp-name-copy">' + p.name + '</span><span class="bj-hgp-name-copy" aria-hidden="true">' + p.name + '</span></span></div></a>' + price + '</div></div>' +
        '<div class="bj-hgp-actions"><a class="bj-hgp-detail" href="/html/dh_prod/prod_view/' + p.productId + '">상세보기</a>' +
        '<button type="button" class="bj-hgp-cart" data-bj-hgp-cart="' + p.productId + '" aria-label="' + p.name + ' 견적비교 담기" aria-pressed="false">담기</button></div></article>';
    }
    function slider(items, instancePrefix) {
      return '<div class="bj-hgp-slider"><button type="button" class="bj-hgp-slide-button bj-hgp-slide-button--prev" aria-label="이전 제품" hidden><svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="m15.5 5-7 7 7 7" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg></button>' +
        '<div class="bj-hgp-grid" tabindex="0">' + items.map(function (item, index) { return card(item, instancePrefix + '-' + index); }).join('') + '</div>' +
        '<button type="button" class="bj-hgp-slide-button bj-hgp-slide-button--next" aria-label="다음 제품"><svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="m8.5 5 7 7-7 7" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg></button></div>';
    }
    var campaignBanner = '<div class="bj-hgp-half-banner" data-bj-live1-half-banner>' +
      '<div class="bj-hgp-half-copy"><h2><span class="bj-hgp-half-line">' + Number(month.split('-')[1]) + '월도</span> <em class="bj-hgp-half-line">반값습니다!</em></h2>' +
      '<p><span class="bj-hgp-half-subline">이번달 특가 한정물량,</span><span class="bj-hgp-half-subline">추가사은품 확인하세요</span></p>' +
      '<div class="bj-hgp-month-timer" data-bj-month-countdown aria-label="이번 달 특가 마감까지 남은 시간"></div></div>' +
      '<div class="bj-hgp-half-visual" aria-hidden="true"><img src="' + homeAssetUrl(HOME_HALF_BANNER_VISUAL) + '" alt="" loading="eager" decoding="async"></div></div>';
    var featuredBand =
      '<div class="bj-hgp-band bj-hgp-band--featured" data-bj-hgp-band="이번달 최고 혜택"><h3 class="bj-hgp-band-title">이번달 최고 혜택</h3>' +
        slider(featuredProducts, 'featured') + '</div>';
    section.innerHTML = isPromotionPage
      ? featuredBand +
        '<p class="bj-hgp-note">정수기 할인율 50% 이상 또는 월 15,000원 이하 상품을 포함한 이번달 최고 혜택입니다. 월요금·할인 조건은 약정과 관리방식에 따라 달라질 수 있으며, 최종 혜택은 상담 시 확인됩니다.</p>'
      : campaignBanner +
      featuredBand +
      '<div class="bj-hgp-general-heading">할인 월요금대별 추천제품</div>' +
      TIERS.map(function (tier) {
        var items = qualifiedProducts.filter(function (p) { return p.tier === tier; }).slice(0, 4);
        if (!items.length) return '';
        return '<div class="bj-hgp-band" data-bj-hgp-band="' + tier + '"><h3 class="bj-hgp-band-title">' + TIER_LABELS[tier] + '</h3>' +
          slider(items, tier.replace(/[^0-9]/g, '') || 'under') + '</div>';
      }).join('') +
      '<p class="bj-hgp-note">월요금·할인·사은품은 약정과 관리방식에 따라 달라질 수 있으며, 후기 평점·개수는 실제 수집 데이터 기준입니다. 최종 혜택은 상담 시 확인됩니다.</p>';
    section.querySelectorAll('.bj-hgp-brand-logo').forEach(function (image) {
      image.addEventListener('error', function () {
        image.hidden = true;
        var fallback = image.nextElementSibling;
        if (fallback) fallback.hidden = false;
      });
    });
    hydrateHomeReviewCounts(section);
    bindHomeConditionDialog(section);
    bindHomeCartButtons(section);
    bindHomeModelToggles(section);
    bindHomeBandSliders(section);
    if (isHomePage) v5.appendChild(section);
    else promotionList.parentNode.insertBefore(section, promotionList);
    bindHomeProductNameRoll(section);
    bindHomePromoRoll(section);
    if (isHomePage) startHomeMonthCountdown(section);
    if (isHomePage && typeof window.__bjHomeReleaseV5 === 'function') {
      window.__bjHomeReleaseV5('promotion-ready');
    }
    return true;
  }
  function start() {
    var month = currentMonthKst();
    function settleWithoutPromotion(reason) {
      window.__bjHomePromotionSettled = reason;
      if (typeof window.__bjHomeReleaseV5 === 'function') window.__bjHomeReleaseV5(reason);
    }
    function renderProducts(products, source) {
      var activeProducts = (products || []).filter(isVerifiedOffer);
      if (!activeProducts.length) {
        settleWithoutPromotion('promotion-no-active-offers');
        return;
      }
      window.__bjHomePromotionSource = source;
      var tries = 0;
      var renderTimer = setInterval(function () {
        if (render(month, { products: activeProducts })) {
          window.__bjHomePromotionSettled = source;
          clearInterval(renderTimer);
        } else if (++tries >= 40) {
          clearInterval(renderTimer);
          settleWithoutPromotion('promotion-render-timeout');
        }
      }, 250);
    }
    function renderLastVerified(reason) {
      window.__bjHomePromotionFallbackReason = reason;
      renderProducts(LAST_VERIFIED_PROMOTION_PRODUCTS.slice(), 'promotion-last-verified');
    }
    fetch('https://admin2-api.billyjo.co.kr/v1/promotions/current?month=' + encodeURIComponent(month))
      .then(function (r) { if (!r.ok) throw new Error('HTTP ' + r.status); return r.json(); })
      .then(function (payload) {
        var data = payload && payload.data;
        if (!data || data.year_month !== month) return settleWithoutPromotion('promotion-invalid');
        var products = adminPromotionProducts(data);
        if (!products.length) return settleWithoutPromotion('promotion-empty');
        renderProducts(products, 'promotion-current-api');
      })
      .catch(function () { renderLastVerified('promotion-fetch-failed'); });
  }
  // The API request does not depend on parsed body markup. Starting it while the
  // document parser is still running overlaps it with the v5 shell request.
  start();
})();

/* ===== 빌리조 모바일 카테고리 탭 + 상품 그리드(스와이프) — bjct- 네임스페이스 ===== */
(function () {
  if (window.__bjctInit) return;
  window.__bjctInit = true;

  var RAW = {
  "water": {
    "name": "정수기",
    "url": "/html/dh_prod/prod_list/1-8",
    "items": [
      {
        "pid": "32098",
        "name": "코웨이 아이콘3 냉온정수기",
        "brand": "CHP-7220N 자가관리 반값할인",
        "img": "https://rentalshop.site/_data/file/goodsImages/5631010cfd5be3f421ba2bb7dcf63cf3.gif",
        "orig": 28900,
        "final": 4900,
        "disc": 83,
        "hasCard": true,
        "best": true,
        "rvn": 438
      },
      {
        "pid": "18931",
        "name": "쿠쿠 인스퓨어 냉온정수기 데스크",
        "brand": "CP-WS601HW",
        "img": "https://rentalshop.site/_data/file/goodsImages/394d60c2d3888a595a2759ee5f1f98e2.png",
        "orig": 20900,
        "final": 0,
        "disc": 100,
        "hasCard": true,
        "best": true,
        "rvn": 0
      },
      {
        "pid": "15644",
        "name": "청호나이스 얼음냉온정수기",
        "brand": "WI-36C90620N",
        "img": "https://rentalshop.site/_data/file/goodsImages/77c0fe643277106ad5f9e18c9b80b380.png",
        "orig": 45900,
        "final": 15900,
        "disc": 65,
        "hasCard": true,
        "best": false,
        "rvn": 100
      },
      {
        "pid": "33070",
        "name": "SK매직 얼음냉온정수기",
        "brand": "WPU-IC110F",
        "img": "https://rentalshop.site/_data/file/goodsImages/edd2bef6f7bdaeabd7689a38fa808b49.png",
        "orig": 55900,
        "final": 30900,
        "disc": 45,
        "hasCard": true,
        "best": false,
        "rvn": 100
      },
      {
        "pid": "10914",
        "name": "세스코 스마트핏 데스크형 THE슬림 냉온정수기",
        "brand": "EWBD351_4개월",
        "img": "https://rentalshop.site/_data/file/goodsImages/8ec4c558dee2a71c8c22bda7ada8bdde.png",
        "orig": 17900,
        "final": 17900,
        "disc": 0,
        "best": false,
        "rvn": 0
      },
      {
        "pid": "27062",
        "name": "코웨이 아이콘 프로 2.0 냉온정수기",
        "brand": "CHP-7212N",
        "img": "https://rentalshop.site/_data/file/goodsImages/464683547adc8e03255984b9c53d71ed_1.gif",
        "orig": 29900,
        "final": 0,
        "disc": 100,
        "hasCard": true,
        "best": false,
        "rvn": 100
      },
      {
        "pid": "3061",
        "name": "SK매직 직수 냉온정수기",
        "brand": "WPU-B610F",
        "img": "https://rentalshop.site/_data/file/goodsImages/0155637760aeb3def976ce9397d26d41.jpg",
        "orig": 34900,
        "final": 9900,
        "disc": 72,
        "hasCard": true,
        "best": false,
        "rvn": 100
      },
      {
        "pid": "20276",
        "name": "쿠쿠 제로백 슬림 직수 초고온수 얼음냉온정수기",
        "brand": "CP-AHS100HEW",
        "img": "https://rentalshop.site/_data/file/goodsImages/f2893878cae90b01372b29db1b907a66.png",
        "orig": 42900,
        "final": 12900,
        "disc": 70,
        "hasCard": true,
        "best": false,
        "rvn": 0
      },
      {
        "pid": "24578",
        "name": "코웨이 아이콘 V2 얼음냉온정수기",
        "brand": "CHPI-7400N_V2 4개월관리 반값할인",
        "img": "https://rentalshop.site/_data/file/goodsImages/99ea4428f69f5e1f48b893e7f9a9e30c.png",
        "orig": 45400,
        "final": 15400,
        "disc": 66,
        "best": true,
        "rvn": 429
      }
    ]
  },
  "air": {
    "name": "공기청정기",
    "url": "/html/dh_prod/prod_list/1-6",
    "items": [
      {
        "pid": "14868",
        "name": "코웨이 싱글파워 공기청정기 10평 소형 가정용 사무용",
        "brand": "AP-1023F 셀프",
        "img": "https://rentalshop.site/_data/file/goodsImages/601be94927663cf64fe6821e1cb025a0.png",
        "orig": 18400,
        "final": 0,
        "disc": 0,
        "best": true,
        "rvn": 262
      },
      {
        "pid": "16587",
        "name": "코웨이 노블청정기2 16평형",
        "brand": "AP-1623M_4개월",
        "img": "https://rentalshop.site/_data/file/goodsImages/29166ebb47b0b22e8d9a0fc13edb1259.png",
        "orig": 35400,
        "final": 5400,
        "disc": 85,
        "best": true,
        "rvn": 262
      },
      {
        "pid": "16582",
        "name": "코웨이 노블청정기2 16평형",
        "brand": "AP-1623M_셀프",
        "img": "https://rentalshop.site/_data/file/goodsImages/317234c82bbfabc896b740a804759dcd.png",
        "orig": 30900,
        "final": 900,
        "disc": 97,
        "best": true,
        "rvn": 262
      },
      {
        "pid": "1832",
        "name": "쿠쿠 인스퓨어 공기청정기 35평",
        "brand": "AC-35U10FWS(S)(10프로할인)",
        "img": "https://rentalshop.site/_data/file/goodsImages/cbb2f761aba2fa67301c2b22045f142d.png",
        "orig": 29610,
        "final": 0,
        "disc": 0,
        "best": false,
        "rvn": 120
      },
      {
        "pid": "10428",
        "name": "LG전자 퓨리케어 360˚ 알파 19평형 공기청정기",
        "brand": "AS192DSFAM 6개월_LG케어",
        "img": "https://rentalshop.site/_data/file/goodsImages/63acba13caeb5ed239bd508ce94b2fb6.png",
        "orig": 33900,
        "final": 0,
        "disc": 0,
        "best": false,
        "rvn": 111
      },
      {
        "pid": "25252",
        "name": "세스코 트루에어 공기청정기 판테온 (20평형)",
        "brand": "EADS511_4개월",
        "img": "https://rentalshop.site/_data/file/goodsImages/adde24da579ffd2d9fa50ee236506e43.png",
        "orig": 21900,
        "final": 0,
        "disc": 0,
        "best": false,
        "rvn": 0
      },
      {
        "pid": "16583",
        "name": "코웨이 노블청정기2 20평형",
        "brand": "AP-2023K_셀프",
        "img": "https://rentalshop.site/_data/file/goodsImages/72580d95bcf49968c40c305d4dc7f543.png",
        "orig": 33900,
        "final": 3900,
        "disc": 88,
        "best": false,
        "rvn": 262
      },
      {
        "pid": "25120",
        "name": "코웨이 노블청정기2 30평형",
        "brand": "AP-3024H 4개월방문형",
        "img": "https://rentalshop.site/_data/file/goodsImages/115e206594aba18f0c7dc854bdedd090.png",
        "orig": 52400,
        "final": 22400,
        "disc": 57,
        "best": false,
        "rvn": 262
      }
    ]
  },
  "aircon": {
    "name": "에어컨",
    "url": "/html/dh_prod/prod_list/1-87",
    "items": [
      {
        "pid": "19395",
        "name": "LG전자 휘센 벽걸이에어컨",
        "brand": "SQ06EZ1WBS",
        "img": "https://rentalshop.site/_data/file/goodsImages/3a13b2551d803767bb9f0a35117fc994.png",
        "orig": 17900,
        "final": 0,
        "disc": 0,
        "best": true,
        "rvn": 0
      },
      {
        "pid": "7885",
        "name": "LG전자 천장형 1way 에어컨 6평형(단상)",
        "brand": "TQ0232U2S",
        "img": "https://rentalshop.site/_data/file/goodsImages/97bb60b5479857349d0b48d785e9e507.png",
        "orig": 49900,
        "final": 24900,
        "disc": 50,
        "best": true,
        "rvn": 0
      },
      {
        "pid": "26799",
        "name": "삼성전자 벽걸이형 에어컨 9평",
        "brand": "AR60F09D11WS",
        "img": "https://rentalshop.site/_data/file/goodsImages/ec07d94f328e022cd117647a1eb3cbf3.png",
        "orig": 28500,
        "final": 0,
        "disc": 0,
        "best": true,
        "rvn": 40
      },
      {
        "pid": "20188",
        "name": "LG전자 에어컨 벽걸이 에어컨 인버터 16평",
        "brand": "SQ16EK1WAS",
        "img": "https://rentalshop.site/_data/file/goodsImages/c7e189fe343b5e79011da30930407889.png",
        "orig": 47500,
        "final": 22500,
        "disc": 53,
        "best": false,
        "rvn": 0
      },
      {
        "pid": "26379",
        "name": "삼성전자 무풍 벽걸이 콤보에어컨 15평형",
        "brand": "AR60F15D12WS",
        "img": "https://rentalshop.site/_data/file/goodsImages/f6db65c53850c055f0d4b4014b7ada88.png",
        "orig": 39800,
        "final": 14800,
        "disc": 63,
        "best": false,
        "rvn": 40
      },
      {
        "pid": "25998",
        "name": "삼성전자 에어컨 Q9000",
        "brand": "AF60F17D11WS",
        "img": "https://rentalshop.site/_data/file/goodsImages/f7810b8881a8065e4a4290b8352916f7.png",
        "orig": 40300,
        "final": 300,
        "disc": 99,
        "best": false,
        "rvn": 0
      },
      {
        "pid": "3347",
        "name": "LG전자 천장형 1way 에어컨 12평형 (냉방전용)",
        "brand": "TQ0521T2S",
        "img": "https://rentalshop.site/_data/file/goodsImages/35253e3ef90693ae79c2ba0da4fd5523.png",
        "orig": 62500,
        "final": 37500,
        "disc": 40,
        "best": false,
        "rvn": 0
      },
      {
        "pid": "5094",
        "name": "LG전자 천장형 냉방기 10평형 1WAY",
        "brand": "TQ0401U2S",
        "img": "https://rentalshop.site/_data/file/goodsImages/d6ec6bd58381007192c83ca8c555dc01.png",
        "orig": 59900,
        "final": 34900,
        "disc": 42,
        "best": false,
        "rvn": 0
      }
    ]
  },
  "fridge": {
    "name": "냉장고",
    "url": "/html/dh_prod/prod_list/8-658",
    "items": [
      {
        "pid": "20058",
        "name": "하이얼 4도어 글램글라스 냉장고 433L 글램화이트 피치핑크",
        "brand": "HRS445MNWP",
        "img": "https://rentalshop.site/_data/file/goodsImages/5c825b3689ee8179c2b9090983f6c931.png",
        "orig": 30900,
        "final": 5900,
        "disc": 81,
        "best": true,
        "rvn": 0
      },
      {
        "pid": "8009",
        "name": "LG전자 일반 냉장고 189L",
        "brand": "B182W13",
        "img": "https://rentalshop.site/_data/file/goodsImages/9e9b627bd8693c3a4291acec1b6ecea6.png",
        "orig": 13500,
        "final": 0,
        "disc": 0,
        "best": true,
        "rvn": 37
      },
      {
        "pid": "26399",
        "name": "삼성전자 냉장고 4도어 Bespoke (fixed) 프리스탠딩 벤딩 일반 905L 에센셜화이트",
        "brand": "RM70F90R2ZD",
        "img": "https://rentalshop.site/_data/file/goodsImages/e63dfb64f55ba0829477be8149575c5e.png",
        "orig": 49000,
        "final": 24000,
        "disc": 51,
        "best": true,
        "rvn": 0
      },
      {
        "pid": "22764",
        "name": "삼성전자 양문형 냉장고 852L",
        "brand": "RS84DB5002CW",
        "img": "https://rentalshop.site/_data/file/goodsImages/53662897d2b585b1bc4c430787a9e7e1.png",
        "orig": 32700,
        "final": 0,
        "disc": 0,
        "best": false,
        "rvn": 0
      },
      {
        "pid": "20500",
        "name": "LG전자 냉장고 하냉장 317L (메탈)",
        "brand": "D312MBE31_LG케어",
        "img": "https://rentalshop.site/_data/file/goodsImages/eac1f9caf348c6a10e1ac69851af5ebe.png",
        "orig": 19900,
        "final": 0,
        "disc": 0,
        "best": false,
        "rvn": 37
      },
      {
        "pid": "27223",
        "name": "LG전자 냉장고 하냉장 507L 베이지(메탈)",
        "brand": "D502MEE53_LG케어",
        "img": "https://rentalshop.site/_data/file/goodsImages/ce34cfe8237c02b6c02b710f03d63309.png",
        "orig": 22900,
        "final": 0,
        "disc": 0,
        "best": false,
        "rvn": 37
      },
      {
        "pid": "23052",
        "name": "삼성전자 냉장고 일반냉장고",
        "brand": "RT25DARAHS9",
        "img": "https://rentalshop.site/_data/file/goodsImages/08aa3a4ae1f6e02102dc1a6e701099d9.png",
        "orig": 16900,
        "final": 0,
        "disc": 0,
        "best": false,
        "rvn": 0
      },
      {
        "pid": "12572",
        "name": "LG전자 오브제 일반냉장고 332L",
        "brand": "D332MBE34",
        "img": "https://rentalshop.site/_data/file/goodsImages/7e21f9098ffd922dff04d932f04d7a91.png",
        "orig": 21900,
        "final": 1900,
        "disc": 91,
        "best": false,
        "rvn": 37
      }
    ]
  },
  "wash": {
    "name": "세탁기",
    "url": "/html/dh_prod/prod_list/3-99",
    "items": [
      {
        "pid": "6784",
        "name": "삼성전자 그랑데 세탁기 블랙케비어 21kg",
        "brand": "WF21T6000KV",
        "img": "https://rentalshop.site/_data/file/goodsImages/9f43fa93b1b6bff218b9f5489ec46ad7.png",
        "orig": 27500,
        "final": 2500,
        "disc": 91,
        "best": true,
        "rvn": 0
      },
      {
        "pid": "265",
        "name": "삼성전자 그랑데 통버블 세탁기 21kg",
        "brand": "WA21A8376KV",
        "img": "https://rentalshop.site/_data/file/goodsImages/c8d121a2274d1365179646ab03434a3d.png",
        "orig": 22300,
        "final": 0,
        "disc": 0,
        "best": true,
        "rvn": 0
      },
      {
        "pid": "27503",
        "name": "LG전자 통돌이 세탁기 25KG",
        "brand": "T25PX9",
        "img": "https://rentalshop.site/_data/file/goodsImages/13cd7ac8e74a5ce3977043483f881458.png",
        "orig": 40900,
        "final": 20900,
        "disc": 49,
        "best": true,
        "rvn": 34
      },
      {
        "pid": "26339",
        "name": "LG전자 트롬 세탁기 9kg",
        "brand": "F9WTQ",
        "img": "https://rentalshop.site/_data/file/goodsImages/04d247e4be2c46b015a2e78ae3050622.png",
        "orig": 15900,
        "final": 0,
        "disc": 0,
        "best": false,
        "rvn": 34
      },
      {
        "pid": "18554",
        "name": "삼성전자 BESPOKE 그랑데 세탁기 AI 21kg",
        "brand": "WF21CB6650BW",
        "img": "https://rentalshop.site/_data/file/goodsImages/ce062b2904791ff0467656ce0db139f3.png",
        "orig": 28600,
        "final": 3600,
        "disc": 87,
        "best": false,
        "rvn": 0
      },
      {
        "pid": "19958",
        "name": "LG전자 트롬 오브제컬렉션 워시콤보 25kg세탁 15kg건조 릴리화이트",
        "brand": "FH25WA",
        "img": "https://rentalshop.site/_data/file/goodsImages/2b1ba295e97fc5eeb878106208c3353b.png",
        "orig": 108400,
        "final": 68400,
        "disc": 37,
        "best": false,
        "rvn": 0
      },
      {
        "pid": "20122",
        "name": "LG전자 트롬 오브제컬렉션 워시콤보 미니워시",
        "brand": "FH25EAEX",
        "img": "https://rentalshop.site/_data/file/goodsImages/e0a423c0f74bcd2aa1de34665b717d9b.png",
        "orig": 137200,
        "final": 112200,
        "disc": 18,
        "best": false,
        "rvn": 0
      },
      {
        "pid": "19987",
        "name": "LG전자 트롬 오브제컬렉션 워시콤보 세탁건조 미니워시 모던스테인리스",
        "brand": "FH25VAX",
        "img": "https://rentalshop.site/_data/file/goodsImages/72da4e636e813ed5a0f279ae26bcfb7a.png",
        "orig": 132000,
        "final": 107000,
        "disc": 19,
        "best": false,
        "rvn": 0
      }
    ]
  },
  "tv": {
    "name": "TV",
    "url": "/html/dh_prod/prod_list/6-678",
    "items": [
      {
        "pid": "27207",
        "name": "LG전자 올레드 OLED TV 77인치",
        "brand": "OLED77B4SW_LG케어",
        "img": "https://rentalshop.site/_data/file/goodsImages/44581dfd5368bce0bb78efd694f9a64e.png",
        "orig": 101600,
        "final": 61600,
        "disc": 39,
        "best": true,
        "rvn": 42
      },
      {
        "pid": "27216",
        "name": "LG전자 QNED TV 75인치 (벽걸이형)",
        "brand": "75QNED9MAKW_LG케어",
        "img": "https://rentalshop.site/_data/file/goodsImages/1b1011ff9edcc5662ac02656a2fd72dd.png",
        "orig": 81600,
        "final": 41600,
        "disc": 49,
        "best": true,
        "rvn": 42
      },
      {
        "pid": "26894",
        "name": "LG전자 나노셀 TV 86인치",
        "brand": "86NANO90AKW_LG케어",
        "img": "https://rentalshop.site/_data/file/goodsImages/edde53b0a2741cef7acf5c1ab36f5ebc.png",
        "orig": 66800,
        "final": 26800,
        "disc": 60,
        "best": true,
        "rvn": 42
      },
      {
        "pid": "26603",
        "name": "LG전자 올레드 OLED TV 77인치",
        "brand": "OLED77B5SW_LG케어",
        "img": "https://rentalshop.site/_data/file/goodsImages/731719efdcf1e42cb92cf37bcf61fe12.png",
        "orig": 104900,
        "final": 64900,
        "disc": 38,
        "best": false,
        "rvn": 42
      },
      {
        "pid": "22078",
        "name": "삼성전자 The Serif 디자인 UHD TV 55인치",
        "brand": "KQ55LSD01AFXKR",
        "img": "https://rentalshop.site/_data/file/goodsImages/1da696c517e3cb07c8c4b89c58caeebc.png",
        "orig": 54600,
        "final": 29600,
        "disc": 46,
        "best": false,
        "rvn": 0
      },
      {
        "pid": "22079",
        "name": "삼성전자 The Serif 디자인 UHD TV 65인치",
        "brand": "KQ65LSD01AFXKR",
        "img": "https://rentalshop.site/_data/file/goodsImages/351d22b8b5e1bb47b76c44b5ee7a0d21.png",
        "orig": 76900,
        "final": 51900,
        "disc": 33,
        "best": false,
        "rvn": 0
      },
      {
        "pid": "24720",
        "name": "인켈 UHD TV 55인치",
        "brand": "SU55CKD",
        "img": "https://rentalshop.site/_data/file/goodsImages/95837a62a084af3222993bc21e16a83b.png",
        "orig": 18900,
        "final": 0,
        "disc": 0,
        "best": false,
        "rvn": 0
      },
      {
        "pid": "24218",
        "name": "인켈 UHD TV 65인치",
        "brand": "SQG650SW",
        "img": "https://rentalshop.site/_data/file/goodsImages/dd1208a2a63a15126590b366583362db.png",
        "orig": 33900,
        "final": 13900,
        "disc": 59,
        "best": false,
        "rvn": 0
      }
    ]
  },
  "heat": {
    "name": "냉난방기",
    "url": "/html/dh_prod/prod_list/10-1153",
    "items": [
      {
        "pid": "1791",
        "name": "LG전자 냉난방기 80평형 스탠드",
        "brand": "PW2900F9SF",
        "img": "https://rentalshop.site/_data/file/goodsImages/ddb2bdcfd2b042830d9cd5703c399f1c.png",
        "orig": 166600,
        "final": 141600,
        "disc": 15,
        "best": true,
        "rvn": 0
      },
      {
        "pid": "24448",
        "name": "삼성전자 냉난방기 천장형 4WAY 40평",
        "brand": "AC145BS4PHH7SY",
        "img": "https://rentalshop.site/_data/file/goodsImages/766dfff00cbe85067a9e29ed4c8a8846.png",
        "orig": 96000,
        "final": 71000,
        "disc": 26,
        "best": true,
        "rvn": 0
      },
      {
        "pid": "12342",
        "name": "삼성전자 냉난방기 23평형",
        "brand": "AP083BSPPBH6SY",
        "img": "https://rentalshop.site/_data/file/goodsImages/de6068f1ba39bd71c1e73f7b52266bc4.png",
        "orig": 83900,
        "final": 63900,
        "disc": 24,
        "best": true,
        "rvn": 0
      },
      {
        "pid": "12312",
        "name": "삼성전자 냉난방기 30평형",
        "brand": "AP110BSPPBH6SY",
        "img": "https://rentalshop.site/_data/file/goodsImages/e2f57f6c09b611b5e5ba40596622a846.png",
        "orig": 107900,
        "final": 87900,
        "disc": 19,
        "best": false,
        "rvn": 54
      },
      {
        "pid": "1120",
        "name": "LG전자 냉난방기 1WAY 8평 사업자전용",
        "brand": "TW0320U2S",
        "img": "https://rentalshop.site/_data/file/goodsImages/9cace60b1e20df968fc0133c5933ccba.png",
        "orig": 59500,
        "final": 34500,
        "disc": 42,
        "best": false,
        "rvn": 0
      },
      {
        "pid": "1268",
        "name": "LG전자 상업용 스탠드 냉난방기 63평형",
        "brand": "PW2300F9SF",
        "img": "https://rentalshop.site/_data/file/goodsImages/5b9a8e61b199e6e44d1d31387cac824c.png",
        "orig": 155000,
        "final": 130000,
        "disc": 16,
        "best": false,
        "rvn": 0
      },
      {
        "pid": "1765",
        "name": "LG전자 천장형 냉난방기 4WAY 25평",
        "brand": "TW0900Y2SR",
        "img": "https://rentalshop.site/_data/file/goodsImages/0a80f0a3cd0dcf5554d4ab8bfa93edc8.png",
        "orig": 84500,
        "final": 59500,
        "disc": 30,
        "best": false,
        "rvn": 0
      },
      {
        "pid": "24447",
        "name": "삼성전자 냉난방기 천장형 4WAY 30평",
        "brand": "AC110BS4PHH7SY",
        "img": "https://rentalshop.site/_data/file/goodsImages/f63bef56467f1a46b11d4111521b5483.png",
        "orig": 87000,
        "final": 62000,
        "disc": 29,
        "best": false,
        "rvn": 0
      }
    ]
  },
  "dry": {
    "name": "건조기",
    "url": "/html/dh_prod/prod_list/3-25",
    "items": [
      {
        "pid": "19490",
        "name": "LG전자 트롬 건조기 10KG",
        "brand": "RH10WTA 12개월_LG케어",
        "img": "https://rentalshop.site/_data/file/goodsImages/1bf74b1af9fb66921b1a5e0487a251c1.png",
        "orig": 25900,
        "final": 0,
        "disc": 0,
        "best": true,
        "rvn": 6
      },
      {
        "pid": "22677",
        "name": "미닉스 미니 건조기 PRO 플러스 3.5kg",
        "brand": "MNMD-120G",
        "img": "https://rentalshop.site/_data/file/goodsImages/ae6c03dbbca3e9b5397b7314bdf801bf.png",
        "orig": 11500,
        "final": 0,
        "disc": 0,
        "best": true,
        "rvn": 0
      },
      {
        "pid": "3139",
        "name": "삼성전자 건조기 9Kg",
        "brand": "DV90TA040KE",
        "img": "https://rentalshop.site/_data/file/goodsImages/00ad4ac3dd40ba3e051278411dc5a278.png",
        "orig": 22200,
        "final": 0,
        "disc": 0,
        "best": true,
        "rvn": 0
      },
      {
        "pid": "18550",
        "name": "삼성전자 그랑데 AI 건조기 17Kg",
        "brand": "DV17CB6600BW",
        "img": "https://rentalshop.site/_data/file/goodsImages/34840886d0449ff3fdc04dd8dad7e56a.png",
        "orig": 32000,
        "final": 7000,
        "disc": 78,
        "best": false,
        "rvn": 0
      },
      {
        "pid": "22865",
        "name": "LG전자 건조기 18kg",
        "brand": "RG18WNT 12개월_LG케어",
        "img": "https://rentalshop.site/_data/file/goodsImages/f37363f33628d3e71a8567441607f581.png",
        "orig": 29900,
        "final": 0,
        "disc": 0,
        "best": false,
        "rvn": 38
      },
      {
        "pid": "22866",
        "name": "LG전자 건조기 20kg",
        "brand": "RG20KN 12개월_LG케어",
        "img": "https://rentalshop.site/_data/file/goodsImages/abf540afbb766e2db58bf05e7b9974eb.png",
        "orig": 34900,
        "final": 0,
        "disc": 0,
        "best": false,
        "rvn": 38
      },
      {
        "pid": "19483",
        "name": "LG전자 트롬 건조기 10KG",
        "brand": "RH10WTW",
        "img": "https://rentalshop.site/_data/file/goodsImages/cecf6603e665bb4c444b6cec28735c3a.png",
        "orig": 28800,
        "final": 8800,
        "disc": 69,
        "best": false,
        "rvn": 6
      },
      {
        "pid": "22186",
        "name": "LG전자 트롬 오브제컬렉션 건조기 21kg",
        "brand": "RD21GN 6개월_LG케어",
        "img": "https://rentalshop.site/_data/file/goodsImages/7f9f9447ee3e2cb10d0890659e65292b.png",
        "orig": 41900,
        "final": 1900,
        "disc": 95,
        "best": false,
        "rvn": 38
      }
    ]
  }
};
  // The monthly promotion API may legitimately have no approved campaign yet.
  // Keep the home value section stable by deriving a clearly qualified fallback
  // from the same active catalog snapshot used by the native product grid.
  // These are card-applied examples, never substitutes for an unapproved monthly offer.
  (function exposeCurrentCardDiscountProducts() {
    function tierFor(price) {
      if (price < 10000) return '1만원 언더';
      if (price < 20000) return '1만원대';
      if (price < 30000) return '2만원대';
      if (price < 40000) return '3만원대';
      if (price < 50000) return '4만원대';
      return '5만원대';
    }
    var candidates = [];
    Object.keys(RAW).forEach(function (category) {
      (RAW[category].items || []).forEach(function (item) {
        if (!item || Number(item.orig) <= 0 || Number(item.final) <= 0 || Number(item.disc) < 50) return;
        if (String(item.pid) === '3061') return; // current upstream thumbnail returns 404
        candidates.push({
          tier: tierFor(Number(item.final)),
          productId: String(item.pid),
          brand: String(item.name || '').split(/\s+/)[0].replace(/^삼성전자$/, '삼성'),
          model: String(item.brand || ''),
          name: String(item.name || ''),
          regularPrice: Number(item.orig),
          price: Number(item.final),
          discount: Number(item.disc),
          cardDiscount: true,
          reviewCount: Number(item.rvn || 0),
          image: String(item.img || '')
        });
      });
    });
    candidates.sort(function (a, b) { return b.discount - a.discount; });
    window.__bjHomeCardDiscountProducts = candidates.slice(0, 24);
  })();
  var CAT_META = [
    { key: 'all', name: '전체', url: '' },
    { key: 'water', name: '정수기', url: '/html/dh_prod/prod_list/1-8' },
    { key: 'air', name: '공기청정기', url: '/html/dh_prod/prod_list/1-6' },
    { key: 'aircon', name: '에어컨', url: '/html/dh_prod/prod_list/1-87' },
    { key: 'wash', name: '세탁기·건조기', url: '/html/dh_prod/prod_list/3-25' },
    { key: 'bidet', name: '비데', url: '/html/dh_prod/prod_list/1-9' },
    { key: 'internet', name: '인터넷+TV', url: '/html/dh_prod/prod_list/6-1198' },
    { key: 'dehumidifier', name: '제습기', url: '/html/dh_prod/prod_list/1-203' },
    { key: 'robot', name: '로봇청소기', url: '/html/dh_prod/prod_list/1-374' },
    { key: 'fridge', name: '냉장고', url: '/html/dh_prod/prod_list/8-658' },
    { key: 'tv', name: 'TV', url: '/html/dh_prod/prod_list/6-678' }
  ];
  var ICON = { water: '💧', air: '🍃', aircon: '❄️', wash: '🫧', bidet: '🚽', internet: '📡', dehumidifier: '💦', robot: '🤖', fridge: '🧊', tv: '📺' };
  var LP_MODEL_ORDER = {
    water: ['CP-AQS100EWH', 'WPUIAC606', 'CHPI-7400N', 'CHPI-620L', 'WI-36C90620N', 'CHPI-5801L', 'CHP-6340L', 'CHP-7212N', 'WU923A', 'WP-30S50010N', 'WPU-B610F', 'WD724R', 'RWP54220BF', 'WPU-IC110F', 'P-6320L', 'CP-W602HW', 'CHPI-7430N'],
    air: ['AS480BWFA', 'AP-3021D', 'AP-40H8220', 'AP90H10163EDD'],
    bidet: ['BAS51-A', 'BM750', 'BID096', 'CBT-QSB1041W'],
    dehumidifier: ['DQ205PEGA', 'AD-2325C']
  };
  var BJCT_FALLBACK_REVIEW = {
    water: { n: 100, avg: 4.9 },
    air: { n: 100, avg: 4.9 },
    aircon: { n: 100, avg: 4.8 },
    wash: { n: 100, avg: 4.9 },
    bidet: { n: 100, avg: 4.8 },
    dehumidifier: { n: 100, avg: 4.8 },
    robot: { n: 100, avg: 4.8 },
    fridge: { n: 100, avg: 5.0 },
    tv: { n: 59, avg: 4.9 }
  };
  var won = function (n) { return (n || 0).toLocaleString('ko-KR'); };

  function proc(p, i, key) {
    var parts = (p.name || '').split(' ');
    var brand = parts[0] || '';
    var name = parts.slice(1).join(' ') || p.name;
    var finalPrice = Number(p.final);
    var origPrice = Number(p.orig);
    var hasExplicitFinal = Number.isFinite(finalPrice) && finalPrice >= 0;
    var hasDisc = (p.hasCard === true || Number(p.disc || 0) > 0) && hasExplicitFinal && finalPrice < origPrice;
    var fallback = BJCT_FALLBACK_REVIEW[key] || { n: 100, avg: 4.8 };
    return { img: p.img, brand: brand, name: name, orig: p.orig, final: hasDisc ? finalPrice : p.orig, disc: p.disc, hasDisc: hasDisc, best: i === 0, rvn: p.rvn || fallback.n, rva: p.rva || p.avg || fallback.avg, link: '/html/dh_prod/prod_view/' + p.pid };
  }
  var BY = {}, TOP = [];
  CAT_META.forEach(function (c) {
    if (c.key === 'all') return;
    var raw = (RAW[c.key] && RAW[c.key].items) || [];
    BY[c.key] = raw.map(function(p, i) { return proc(p, i, c.key); });
    TOP.push.apply(TOP, BY[c.key].slice(0, 2)); // 전체 = 카테고리별 상위 2개
  });
  BY.all = TOP;
  function listFor(k) { return BY[k] || []; }

  var CSS = [
    '#bjct-sec{display:none;background:#fff;font-family:inherit;-webkit-tap-highlight-color:transparent}',
    '#bjct-sec.bjct-user-open{display:block}',
    '#bjct-sec .bjct-tabwrap,#bjct-sec .bjct-count{display:none}',
    '@media(max-width:767px){#bjct-sec.bjct-user-open{display:block}#bjct-banners{display:none !important}.new-mc:not(.show-767){display:none !important}.new-mb_m{display:none !important}.wide-inner.pad>#bj-v5-injected~*:not(#bjct-sec):not(#bjct-banners){display:none !important}.prodList_wrap{display:none !important}}',
    '#bjct-sec *{box-sizing:border-box}',
    '#bjct-sec .bjct-head{padding:18px 18px 4px}',
    '#bjct-sec .bjct-kick{font-size:12px;font-weight:800;color:#0838f8;letter-spacing:.02em}',
    '#bjct-sec .bjct-h2{font-size:20px;font-weight:900;letter-spacing:-.03em;margin:3px 0 0;color:#16181d}',
    '#bjct-sec .bjct-sub{font-size:12.5px;color:#8a8f9c;margin-top:4px}',
    '#bjct-sec .bjct-tabwrap{background:#fff;border-bottom:1px solid #eceef2}',
    '#bjct-sec .bjct-tabs{display:flex;gap:4px;overflow-x:auto;padding:10px 12px 0;position:relative;scrollbar-width:none}',
    '#bjct-sec .bjct-tabs::-webkit-scrollbar{display:none}',
    '#bjct-sec .bjct-tab{flex:0 0 auto;position:relative;border:0;background:none;cursor:pointer;padding:6px 12px 14px;font-size:14.5px;font-weight:700;color:#9298a4;letter-spacing:-.02em;white-space:nowrap;font-family:inherit}',
    '#bjct-sec .bjct-tab.on{color:#16181d;font-weight:800}',
    '#bjct-sec .bjct-ic{margin-right:4px}',
    '#bjct-sec .bjct-ind{position:absolute;bottom:0;left:0;height:2.5px;background:#0838f8;border-radius:2px;transition:transform .28s cubic-bezier(.4,0,.2,1),width .28s cubic-bezier(.4,0,.2,1)}',
    '#bjct-sec .bjct-count{display:flex;align-items:center;justify-content:space-between;padding:14px 16px 8px}',
    '#bjct-sec .bjct-count .bjct-n{font-size:13px;color:#4a4e58;font-weight:600}',
    '#bjct-sec .bjct-count .bjct-n b{color:#0838f8;font-weight:800}',
    '#bjct-sec .bjct-sort{font-size:12px;color:#6b7280;font-weight:600;background:#fff;border:1px solid #eceef2;padding:5px 10px;border-radius:8px}',
    '#bjct-sec .bjct-pager{position:relative;overflow:hidden;touch-action:pan-y;user-select:none;-webkit-user-select:none;transition:height .3s cubic-bezier(.4,0,.2,1)}',
    '#bjct-sec .bjct-panel{position:absolute;top:0;left:0;width:100%;transition:transform .3s cubic-bezier(.4,0,.2,1)}',
    '#bjct-sec.bjct-noanim .bjct-pager,#bjct-sec.bjct-noanim .bjct-panel{transition:none}',
    '#bjct-sec .bjct-grid{display:grid;grid-template-columns:1fr 1fr;gap:10px;padding:2px 12px 22px}',
    '#bjct-sec .bjct-native-grid{align-items:stretch}',
    '#bjct-sec .bjct-native-grid .item{float:none!important;width:auto!important;max-width:none!important;margin:0!important;padding:0!important;display:block!important}',
    '#bjct-sec .bjct-native-grid .item .box{height:100%!important;margin:0!important}',
    '#bjct-sec .bjct-native-grid .item .box>a{height:100%!important}',
    '#bjct-sec .bjct-card{background:#fff;border-radius:14px;overflow:hidden;border:1px solid #f0f1f4;display:flex;flex-direction:column;text-decoration:none;color:inherit}',
    '#bjct-sec .bjct-thumb{aspect-ratio:1/.88;background:#f6f7f9;display:flex;align-items:center;justify-content:center;position:relative;padding:12px}',
    '#bjct-sec .bjct-thumb img{max-width:100%;max-height:100%;object-fit:contain;mix-blend-mode:multiply;pointer-events:none}',
    '#bjct-sec .bjct-tag{position:absolute;top:8px;left:8px;background:#0838f8;color:#fff;font-size:10px;font-weight:800;padding:3px 7px;border-radius:6px}',
    '#bjct-sec .bjct-review{position:absolute;top:11px;right:8px;height:24px;display:inline-flex;align-items:center;gap:3px;background:rgba(255,255,255,.98);border:1px solid #e6e8ee;border-radius:999px;padding:0 9px;font-size:10.5px;font-weight:900;color:#0838f8;box-shadow:0 2px 6px rgba(0,0,0,.10);z-index:2;white-space:nowrap}',
    '#bjct-sec .bjct-review .st{color:#ffb400;font-size:12px}',
    '#bjct-sec .bjct-heart{position:absolute;top:7px;right:8px;width:24px;height:24px;border-radius:50%;background:rgba(255,255,255,.9);display:flex;align-items:center;justify-content:center}',
    '#bjct-sec .bjct-heart svg{width:13px;height:13px;stroke:#b6bcc7;fill:none;stroke-width:2}',
    '#bjct-sec .bjct-body{padding:10px 10px 12px;display:flex;flex-direction:column;gap:2px}',
    '#bjct-sec .bjct-brand{font-size:11px;color:#8a8f9c;font-weight:700}',
    '#bjct-sec .bjct-name{font-size:12.5px;font-weight:600;line-height:1.34;color:#23262d;letter-spacing:-.02em;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden;min-height:34px;margin-bottom:5px}',
    '#bjct-sec .bjct-orow{display:flex;align-items:center;gap:5px;white-space:nowrap}',
    '#bjct-sec .bjct-chip{font-size:9px;font-weight:800;color:#7a808c;background:#f0f1f4;padding:2px 4px;border-radius:4px;flex:0 0 auto}',
    '#bjct-sec .bjct-orig{font-size:10.5px;color:#b0b4be;text-decoration:line-through}',
    '#bjct-sec .bjct-frow{display:flex;align-items:baseline;gap:5px;margin-top:3px;white-space:nowrap}',
    '#bjct-sec .bjct-off{color:#ff2d55;font-size:13px;font-weight:900}',
    '#bjct-sec .bjct-final{font-size:14px;font-weight:900;color:#16181d}',
    '#bjct-sec .bjct-final .bjct-mo{font-size:10px;font-weight:700;color:#6b7280;margin-right:1px}',
    '#bjct-sec .bjct-note{display:flex;align-items:center;gap:4px;margin-top:7px;font-size:10.5px;color:#0838f8;font-weight:700}',
    '#bjct-sec .bjct-note b{background:#eaf0ff;border-radius:5px;padding:2px 6px;font-weight:700}',
    '#bjct-banners{display:none;background:#fff;padding:4px 12px 16px}',
    '#bjct-banners .bjct-ban-vp{position:relative;overflow:hidden;border-radius:14px;aspect-ratio:768/430;touch-action:pan-y;user-select:none;-webkit-user-select:none;background:#f2f3f6}',
    '#bjct-banners .bjct-ban-track{display:flex;height:100%;transition:transform .4s cubic-bezier(.4,0,.2,1)}',
    '#bjct-banners.bjct-ban-noanim .bjct-ban-track{transition:none}',
    '#bjct-banners .bjct-ban-slide{flex:0 0 100%;height:100%}',
    '#bjct-banners .bjct-ban-slide img{width:100%;height:100%;object-fit:cover;display:block;pointer-events:none}',
    '#bjct-banners .bjct-ban-dots{display:flex;justify-content:center;gap:6px;margin-top:10px}',
    '#bjct-banners .bjct-ban-dot{width:6px;height:6px;border-radius:50%;background:#d5d8df;transition:width .2s,background .2s;cursor:pointer}',
    '#bjct-banners .bjct-ban-dot.on{width:18px;border-radius:3px;background:#0838f8}',
    '@media(min-width:768px){#bjct-sec{max-width:1280px;margin:0 auto 22px;padding:0 32px;overflow:hidden}#bjct-sec .bjct-head{padding:20px 0 10px}#bjct-sec .bjct-grid{grid-template-columns:repeat(4,minmax(0,1fr));gap:14px;padding:4px 0 26px}#bjct-sec .bjct-card{border-radius:8px;box-shadow:0 8px 20px rgba(35,80,130,.08)}#bjct-sec .bjct-thumb{aspect-ratio:1/.72}#bjct-sec .bjct-name{font-size:13px}#bjct-sec .bjct-panel:not(.is-active){visibility:hidden!important;pointer-events:none!important}}',
    '@media(min-width:1280px){#bjct-sec{padding-left:0;padding-right:0}}'
  ].join('');

  function cardHTML(p) {
    var review = p.rvn
      ? '<span class="bjct-review"><span class="st">★</span>' + Number(p.rva || 4.9).toFixed(1) + ' 후기 ' + won(p.rvn) + '</span>'
      : '';
    var price = p.hasDisc
      ? '<div class="bjct-orow"><span class="bjct-chip">최저</span><span class="bjct-orig">월 ' + won(p.orig) + '원</span></div>'
        + '<div class="bjct-frow"><span class="bjct-off">' + p.disc + '%</span><span class="bjct-final"><span class="bjct-mo">월</span>' + won(p.final) + '원</span></div>'
        + '<div class="bjct-note"><b>제휴카드</b> 추가 할인</div>'
      : '<div class="bjct-orow" style="visibility:hidden"><span class="bjct-chip">최저</span><span class="bjct-orig">월 ' + won(p.orig) + '원</span></div>'
        + '<div class="bjct-frow"><span class="bjct-final"><span class="bjct-mo">월</span>' + won(p.orig) + '원</span></div>'
        + '<div class="bjct-note" style="visibility:hidden"><b>제휴카드</b> 추가 할인</div>';
    return '<a class="bjct-card" href="' + p.link + '">'
      + '<div class="bjct-thumb">' + (p.best ? '<span class="bjct-tag">BEST</span>' : '')
      + '<img src="' + p.img + '" loading="eager" decoding="async" alt="" onerror="this.onerror=null;this.src=&quot;https://rentalshop.site/image/noimg.jpg&quot;">'
      + review + '</div>'
      + '<div class="bjct-body"><div class="bjct-brand">' + p.brand + '</div><div class="bjct-name">' + p.name + '</div>' + price + '</div></a>';
  }

  function buildBanners() {
    var mb = document.querySelector('.new-mb_m');
    if (!mb) return null;
    var imgs = [].slice.call(mb.querySelectorAll('.item img, img')).map(function (im) { return im.getAttribute('src') || im.getAttribute('ec-data-src'); }).filter(Boolean);
    imgs = imgs.filter(function (s, i) { return imgs.indexOf(s) === i; });
    if (imgs.length < 2) return null;
    var el = document.createElement('div');
    el.id = 'bjct-banners';
    el.innerHTML = '<div class="bjct-ban-vp"><div class="bjct-ban-track">'
      + imgs.map(function (s) { return '<div class="bjct-ban-slide"><img src="' + s + '" alt=""></div>'; }).join('')
      + '</div></div><div class="bjct-ban-dots">'
      + imgs.map(function (_, i) { return '<span class="bjct-ban-dot' + (i === 0 ? ' on' : '') + '" data-i="' + i + '"></span>'; }).join('')
      + '</div>';
    return el;
  }

  function wireBanners(el) {
    var track = el.querySelector('.bjct-ban-track'), vp = el.querySelector('.bjct-ban-vp');
    var dots = [].slice.call(el.querySelectorAll('.bjct-ban-dot')), n = dots.length;
    var i = 0, W = 0, timer = null;
    function measure() { W = vp.clientWidth || 360; }
    function render(dx, anim) {
      measure();
      if (!anim) el.classList.add('bjct-ban-noanim');
      track.style.transform = 'translate3d(' + (-i * W + (dx || 0)) + 'px,0,0)';
      if (!anim) requestAnimationFrame(function () { el.classList.remove('bjct-ban-noanim'); });
      dots.forEach(function (d, j) { d.classList.toggle('on', j === i); });
    }
    function goTo(k) { i = (k % n + n) % n; render(0, true); }
    function next() { goTo(i + 1); }
    function play() { stop(); timer = setInterval(next, 4000); }
    function stop() { if (timer) { clearInterval(timer); timer = null; } }
    dots.forEach(function (d) { d.addEventListener('click', function () { goTo(+d.getAttribute('data-i')); play(); }); });
    var x0 = 0, y0 = 0, drag = false, decided = false, horiz = false, lastDx = 0;
    vp.addEventListener('pointerdown', function (e) { measure(); x0 = e.clientX; y0 = e.clientY; drag = true; decided = false; horiz = false; lastDx = 0; stop(); });
    vp.addEventListener('pointermove', function (e) {
      if (!drag) return; var dx = e.clientX - x0, dy = e.clientY - y0;
      if (!decided) { if (Math.abs(dx) > Math.abs(dy) && Math.abs(dx) > 6) { decided = true; horiz = true; el.classList.add('bjct-ban-noanim'); try { vp.setPointerCapture(e.pointerId); } catch (_) { } } else if (Math.abs(dy) > 6) { decided = true; horiz = false; } else return; }
      if (!horiz) return; e.preventDefault(); lastDx = dx;
      track.style.transform = 'translate3d(' + (-i * W + dx) + 'px,0,0)';
    });
    function end() { if (!drag) return; drag = false; if (!horiz) { play(); return; } el.classList.remove('bjct-ban-noanim'); if (Math.abs(lastDx) > W * 0.2) i = ((lastDx < 0 ? i + 1 : i - 1) % n + n) % n; render(0, true); play(); horiz = false; decided = false; }
    vp.addEventListener('pointerup', end); vp.addEventListener('pointercancel', end);
    render(0, false); play();
    window.addEventListener('resize', function () { render(0, false); });
  }

  function build(anchor) {
    var sec = document.createElement('section');
    sec.id = 'bjct-sec';
    sec.innerHTML =
      '<div class="bjct-head"><div class="bjct-kick">BEST</div><div class="bjct-h2"><span id="bjct-title">카테고리별 베스트</span></div><div class="bjct-sub">선택한 카테고리의 인기 상품을 바로 비교하세요</div></div>'
      + '<div class="bjct-tabwrap"><nav class="bjct-tabs" id="bjct-tabs"><span class="bjct-ind" id="bjct-ind"></span></nav></div>'
      + '<div class="bjct-count"><div class="bjct-n"><b id="bjct-cnt">0</b>개의 상품</div><div class="bjct-sort">인기순 ▾</div></div>'
      + '<div class="bjct-pager" id="bjct-pager"></div>';
    var hcat = document.getElementById('bj-home-cat-links');
    var benefits = document.getElementById('bj-home-benefit-cards');
    var parent = (benefits && benefits.parentNode) || (hcat && hcat.parentNode) || anchor.parentNode;
    var ref = benefits ? benefits.nextSibling : (hcat ? hcat.nextSibling : anchor.nextSibling);
    parent.insertBefore(sec, ref);

    var tabbar = sec.querySelector('#bjct-tabs');
    var ind = sec.querySelector('#bjct-ind');
    var pager = sec.querySelector('#bjct-pager');
    var cntEl = sec.querySelector('#bjct-cnt');
    var titleEl = sec.querySelector('#bjct-title');

    CAT_META.forEach(function (c, i) {
      var b = document.createElement('button');
      b.className = 'bjct-tab'; b.setAttribute('data-i', i);
      b.innerHTML = (c.key !== 'all' ? '<span class="bjct-ic">' + ICON[c.key] + '</span>' : '') + c.name;
      b.addEventListener('click', function () { go(i, true); });
      tabbar.appendChild(b);
    });
    var tabs = [].slice.call(tabbar.querySelectorAll('.bjct-tab'));
    var panels = CAT_META.map(function (c) {
      var el = document.createElement('div');
      el.className = 'bjct-panel';
      el.innerHTML = '<div class="bjct-grid">' + listFor(c.key).map(cardHTML).join('') + '</div>';
      pager.appendChild(el);
      return el;
    });

    var idx = 0, W = 360;
    function measureW() { W = pager.clientWidth || 360; }
    function panelH(i) { return panels[i].firstChild.scrollHeight; }
    function moveInd(t) { ind.style.width = (t.offsetWidth - 24) + 'px'; ind.style.transform = 'translateX(' + (t.offsetLeft + 12) + 'px)'; }
    // 탭바(가로 스크롤 컨테이너)만 스크롤한다. scrollIntoView는 block:'nearest'라도 탭이
    // 뷰포트 밖(홈 하단)에 있으면 문서 세로 스크롤까지 끌고 가서, 랜딩 시 go(0,false)가
    // 페이지를 중간(모바일 ≈5200px)으로 점프시키는 사고가 있었다. (2026-07-26)
    function centerTab(t, animate) {
      try {
        var max = tabbar.scrollWidth - tabbar.clientWidth;
        if (max <= 0) return; // 넘치지 않으면 스크롤할 것도 없음
        var target = Math.max(0, Math.min(max, t.offsetLeft - (tabbar.clientWidth - t.offsetWidth) / 2));
        if (tabbar.scrollTo) tabbar.scrollTo({ left: target, behavior: animate ? 'smooth' : 'auto' });
        else tabbar.scrollLeft = target;
      } catch (_) { }
    }
    function place(dx, dir) {
      panels.forEach(function (p, i) {
        var x;
        if (i === idx) x = dx;
        else if (dir && i === idx + dir) x = dir * W + dx;
        else x = (i < idx ? -1 : 1) * W;
        p.style.transform = 'translate3d(' + x + 'px,0,0)';
      });
    }
    function productKey(el) {
      return ((el && el.textContent) || '').toUpperCase().replace(/[^A-Z0-9]/g, '');
    }
    function nativeText(el) {
      return ((el && el.textContent) || '').replace(/\s+/g, ' ').trim();
    }
    function nativeRentalPrice(el) {
      var text = nativeText(el);
      var m = text.match(/월\s*렌탈료\s*([0-9,]+)\s*원/) || text.match(/최저\s*월\s*([0-9,]+)\s*원/);
      return m ? parseInt(m[1].replace(/,/g, ''), 10) : 999999999;
    }
    function isCoreWaterCard(el) {
      var text = nativeText(el);
      return /정수기/.test(text) && /(냉온|얼음|아이스)/.test(text) && !/정수전용/.test(text);
    }
    function rankNativeCards(key, cards) {
      if (key === 'water') {
        var core = [], rest = [];
        cards.forEach(function(card) { (isCoreWaterCard(card) ? core : rest).push(card); });
        function byPrice(a, b) {
          var d = nativeRentalPrice(a) - nativeRentalPrice(b);
          return d || productKey(a).localeCompare(productKey(b));
        }
        return core.sort(byPrice).concat(rest.sort(byPrice));
      }
      var order = LP_MODEL_ORDER[key] || [];
      if (!order.length) return cards;
      return cards.slice().sort(function(a, b) {
        var ak = productKey(a), bk = productKey(b);
        var ai = 999, bi = 999;
        for (var i = 0; i < order.length; i++) {
          var needle = order[i].toUpperCase().replace(/[^A-Z0-9]/g, '');
          if (ai === 999 && ak.indexOf(needle) !== -1) ai = i;
          if (bi === 999 && bk.indexOf(needle) !== -1) bi = i;
        }
        return ai - bi;
      });
    }
    function absolutizeNativeCard(card) {
      card.classList.add('bjct-native-item');
      card.removeAttribute('style');
      Array.prototype.forEach.call(card.querySelectorAll('[id]'), function(el) { el.removeAttribute('id'); });
      Array.prototype.forEach.call(card.querySelectorAll('a[href]'), function(a) {
        var href = a.getAttribute('href') || '';
        try { a.setAttribute('href', new URL(href, location.origin).pathname + new URL(href, location.origin).search); } catch (_) {}
        a.removeAttribute('target');
      });
      Array.prototype.forEach.call(card.querySelectorAll('img'), function(img) {
        var src = img.getAttribute('src') || img.getAttribute('ec-data-src') || img.getAttribute('data-src') || '';
        if (src) {
          try { img.setAttribute('src', new URL(src, location.origin).href); } catch (_) {}
        }
        img.setAttribute('loading', 'lazy');
      });
      return card;
    }
    function loadNativePanel(i) {
      var c = CAT_META[i], panel = panels[i];
      if (!c || !c.url || panel.getAttribute('data-native-loaded')) return;
      if (c.key === 'water') {
        panel.setAttribute('data-native-loaded', 'curated');
        return;
      }
      panel.setAttribute('data-native-loaded', 'loading');
      fetch(c.url, { credentials: 'same-origin' })
        .then(function(r) { if (!r.ok) throw new Error('HTTP ' + r.status); return r.text(); })
        .then(function(html) {
          var doc = new DOMParser().parseFromString(html, 'text/html');
          var cards = Array.prototype.slice.call(doc.querySelectorAll('.prod_list .item')).slice(0, 24);
          cards = rankNativeCards(c.key, cards).slice(0, 8).map(absolutizeNativeCard);
          if (!cards.length) throw new Error('empty native cards');
          var grid = document.createElement('div');
          grid.className = 'bjct-grid bjct-native-grid prod_list';
          cards.forEach(function(card, idx) {
            if (idx === 0 && !card.querySelector('.best-pill')) {
              var thumb = card.querySelector('.thumb');
              if (thumb) {
                var pill = document.createElement('span');
                pill.className = 'best-pill';
                pill.textContent = 'BEST';
                thumb.insertBefore(pill, thumb.firstChild);
              }
            }
            grid.appendChild(card);
          });
          panel.innerHTML = '';
          panel.appendChild(grid);
          panel.setAttribute('data-native-loaded', '1');
          if (i === idx) {
            cntEl.textContent = cards.length;
            pager.style.height = panelH(i) + 'px';
          }
          try { document.dispatchEvent(new Event('bj:native-cards-inserted')); } catch (_) {}
          setTimeout(function() { if (i === idx) pager.style.height = panelH(i) + 'px'; }, 600);
        })
        .catch(function() { panel.setAttribute('data-native-loaded', 'fallback'); });
    }
    function go(i, animate) {
      i = Math.max(0, Math.min(CAT_META.length - 1, i)); idx = i;
      tabs.forEach(function (t, j) { t.classList.toggle('on', j === i); });
      panels.forEach(function (p, j) { p.classList.toggle('is-active', j === i); });
      if (titleEl) titleEl.textContent = CAT_META[i].key === 'all' ? '카테고리별 베스트' : CAT_META[i].name + ' 베스트';
      moveInd(tabs[i]);
      centerTab(tabs[i], animate);
      cntEl.textContent = listFor(CAT_META[i].key).length;
      loadNativePanel(i);
      measureW();
      if (!animate) sec.classList.add('bjct-noanim');
      place(0, 0);
      pager.style.height = panelH(i) + 'px';
      if (!animate) requestAnimationFrame(function () { sec.classList.remove('bjct-noanim'); });
    }

    var x0 = 0, y0 = 0, drag = false, decided = false, horiz = false, dir = 0, lastDx = 0;
    pager.addEventListener('pointerdown', function (e) { measureW(); x0 = e.clientX; y0 = e.clientY; drag = true; decided = false; horiz = false; dir = 0; lastDx = 0; });
    pager.addEventListener('pointermove', function (e) {
      if (!drag) return;
      var dx = e.clientX - x0, dy = e.clientY - y0;
      if (!decided) {
        if (Math.abs(dx) > Math.abs(dy) && Math.abs(dx) > 6) { decided = true; horiz = true; sec.classList.add('bjct-noanim'); try { pager.setPointerCapture(e.pointerId); } catch (_) { } }
        else if (Math.abs(dy) > 6) { decided = true; horiz = false; } else return;
      }
      if (!horiz) return;
      e.preventDefault();
      lastDx = dx;
      dir = dx < 0 ? 1 : -1;
      var nb = idx + dir, edge = (nb < 0 || nb >= CAT_META.length);
      place(edge ? dx * 0.28 : dx, edge ? 0 : dir);
      if (!edge) pager.style.height = Math.max(panelH(idx), panelH(nb)) + 'px';
    });
    function endDrag(e) {
      if (!drag) return; drag = false;
      if (!horiz) { decided = false; return; }
      sec.classList.remove('bjct-noanim');
      var dx = lastDx, nb = idx + dir;
      if (Math.abs(dx) > W * 0.22 && nb >= 0 && nb < CAT_META.length) go(nb, true);
      else { place(0, dir); pager.style.height = panelH(idx) + 'px'; }
      horiz = false; decided = false;
    }
    pager.addEventListener('pointerup', endDrag);
    pager.addEventListener('pointercancel', endDrag);

    go(0, false);
    window.__bjctShowCategory = function(key, scroll) {
      var target = 0;
      for (var i = 0; i < CAT_META.length; i++) {
        if (CAT_META[i].key === key) { target = i; break; }
      }
      sec.classList.add('bjct-user-open');
      go(target, true);
      if (scroll) {
        setTimeout(function() {
          try { sec.scrollIntoView({ behavior: 'smooth', block: 'start' }); }
          catch (_) { location.hash = 'bjct-sec'; }
        }, 30);
      }
    };
    if (window.__bjctPendingCategory) {
      window.__bjctShowCategory(window.__bjctPendingCategory, !!window.__bjctPendingScroll);
      window.__bjctPendingScroll = false;
    }
    window.addEventListener('resize', function () { measureW(); place(0, 0); pager.style.height = panelH(idx) + 'px'; moveInd(tabs[idx]); });
    // 이미지 로드 후 높이 재보정
    setTimeout(function () { pager.style.height = panelH(idx) + 'px'; }, 1200);
  }

  function injectCSS() {
    if (document.getElementById('bjct-css')) return;
    var s = document.createElement('style'); s.id = 'bjct-css'; s.textContent = CSS;
    (document.head || document.documentElement).appendChild(s);
  }

  var tries = 0;
  function init() {
    if (document.getElementById('bjct-sec')) return;
    var anchor = document.getElementById('bj-v5-injected');
    if (!anchor) { if (tries++ < 25) setTimeout(init, 300); return; }
    injectCSS();
    build(anchor);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();


  // === 메인/중간 배너 폭을 콘텐츠(아이콘) 폭 1280에 맞춰 축소 (비율 유지, ≥1280 데스크톱만) (2026-07-02) ===
  //   메인(.new-mv_wrap): slick이 resize로 슬라이드 폭 재계산 → img width:100%로 축소.
  //   중간(.new-mb): 고정 1680 슬라이드라 img width 1280 강제 → 비율 유지(202).
  (function fitBanners() {
    if (document.getElementById('bj-banner-fit')) return;
    var s = document.createElement('style');
    s.id = 'bj-banner-fit';
    s.textContent = '@media(min-width:1280px){' +
      '.new-mv_wrap{max-width:1280px !important;margin-left:auto !important;margin-right:auto !important}' +
      '.new-mv_wrap .slick-slide img{width:100% !important;height:auto !important}' +
      '.new-mb{max-width:1280px !important;margin-left:auto !important;margin-right:auto !important;height:auto !important;overflow:hidden !important}' +
      '.new-mb .slick-list,.new-mb .slick-track,.new-mb .slick-slide,.new-mb .slick-slide>a{height:auto !important}' +
      '.new-mb .slick-slide img{width:1280px !important;max-width:1280px !important;height:auto !important;display:block !important}' +
      '}';
    (document.head || document.documentElement).appendChild(s);
    // 히어로 slick이 슬라이드 폭을 재계산하도록 resize 발사 (init 타이밍 커버)
    function kick() { try { window.dispatchEvent(new Event('resize')); } catch (e) {} }
    [100, 600, 1500, 3000].forEach(function(t) { setTimeout(kick, t); });
    if (document.readyState !== 'complete') window.addEventListener('load', kick);
  })();

  // === 메인 상단 세로 여백 정리 (배너 축소·카테고리 제목 숨김 후 빈 공간 축소, 2026-07-02) ===
  //   히어로→아이콘, 아이콘→다음 섹션 사이 과한 마진을 디자인적으로 축소. ≥769 데스크톱만.
  (function tightenMainSpacing() {
    if (document.getElementById('bj-main-spacing')) return;
    var s = document.createElement('style');
    s.id = 'bj-main-spacing';
    s.textContent = '@media(min-width:769px){' +
      '.new-mc{padding-top:40px !important;padding-bottom:48px !important}' +
      '.new-mc .new-mc__list{margin-top:12px !important}' +
      '.m_outer{padding-top:24px !important}' +
      '}';
    (document.head || document.documentElement).appendChild(s);
  })();

  // === v5 홈 섹션 세로 여백 축소 (2026-07-07, 2026-11-19 재조정) ===
  //   배경이 전체 흰색으로 통일된 상태(3062행)라 각 .zone 의 상하 패딩(40/60px = 100px)이
  //   시각적 구분 없는 순수 빈 공간. 이를 0으로 만들고, 직접 자식 zone 사이 간격을
  //   20px로 고정해 중복 row-gap·section margin이 만드는 과도한 여백을 제거한다.
  //   결과 섹션 간격 ≈ 데스크톱 56px / 모바일 46px (기존 ≈ 128 / 100+). 페이지 높이 데스크톱 −770·모바일 −810px.
  //   (.hero=블루 트러스트 카드의 잉여 하단 마진 제거, 데스크톱 .m_outer 하단 여백 95→48px)
  //   롤백: 이 블록만 제거. .zone/section 내부 여백은 그대로라 헤딩·그리드 간격은 불변.
  (function tightenV5Spacing() {
    if (document.getElementById('bj-vspace')) return;
    var s = document.createElement('style');
    s.id = 'bj-vspace';
    s.textContent =
      '#bj-v5-injected{padding-bottom:32px !important}' +
      '#bj-v5-injected .zone{padding-top:0 !important;padding-bottom:0 !important}' +
      '#bj-v5-injected>.zone{margin-top:20px !important}' +
      '#bj-v5-injected>.zone>section{margin-top:0 !important;margin-bottom:0 !important}' +
      '#bj-v5-injected .hero{margin-bottom:0 !important}' +
      // 히어로 배너↔"오래 사용할 가전인데"(bj-bridge) 사이 축소: 서버 템플릿 상단 스페이서(40px)+모바일 m_outer 상단여백 축소 (2026-07-07)
      '#bj-v5-injected>div[style*="height: 40px"]{height:10px !important}' +
      '@media(max-width:767px){#bj-v5-injected{row-gap:0 !important;padding-bottom:24px !important}.m_outer{padding-top:22px !important}}' +
      '@media(min-width:769px){.m_outer{padding-bottom:24px !important}}';
    (document.head || document.documentElement).appendChild(s);
  })();

  // === 사은품 혜택 금액 채우기 (2026-07-07) ===
  //   서버 v5 가격비교 섹션의 "OO만원 상당" 플레이스홀더를 실제 금액으로 치환.
  //   총합(.pc-savings .big)=137만원, 3중택1 개별 항목(.amt)=58/49/30(합 137). 멱등: OO 있을 때만.
  (function fillGiftTotal() {
    var ITEMS = [['이벤트 상품 1', '58'], ['이벤트 상품 2', '49'], ['상품권', '30']];
    var LABELS = ITEMS.map(function (x) { return x[0]; });
    function apply() {
      // 총합
      var big = document.querySelector('.pc-savings .big');
      if (big && big.textContent.indexOf('OO') !== -1) big.innerHTML = big.innerHTML.replace(/OO/g, '137');
      // 개별 3중택1 항목 — 각 .amt를 같은 행의 라벨로 매칭
      Array.prototype.forEach.call(document.querySelectorAll('.price-compare .amt'), function (a) {
        if (a.textContent.indexOf('OO') === -1) return;
        var node = a.parentElement, label = null;
        while (node && node !== document.body) {
          var found = LABELS.filter(function (l) { return node.textContent.indexOf(l) !== -1; });
          if (found.length === 1) { label = found[0]; break; }
          if (found.length > 1) break; // 공통 컨테이너까지 올라감 = 매칭 애매 → 중단
          node = node.parentElement;
        }
        if (!label) return;
        for (var i = 0; i < ITEMS.length; i++) {
          if (ITEMS[i][0] === label) { a.innerHTML = a.innerHTML.replace(/OO/g, ITEMS[i][1]); break; }
        }
      });
    }
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', apply);
    else apply();
    setTimeout(apply, 1500);
  })();

  // === 히어로 배너 네비게이션(화살표·닷) 축소 (2026-07-02) ===
  //   화살표 .arrow__prev/next 53x95(bg-image cover)→32x56, 닷 대시 95px→36px. ≥769 데스크톱.
  (function shrinkHeroNav() {
    if (document.getElementById('bj-hero-nav')) return;
    var s = document.createElement('style');
    s.id = 'bj-hero-nav';
    s.textContent = '@media(min-width:769px){' +
      '.new-mv_wrap .arrow__prev,.new-mv_wrap .arrow__next{width:32px !important;height:56px !important}' +
      '.new-mv_wrap .slick-dots li,.new-mv_wrap .slick-dots li button{width:36px !important}' +
      '}';
    (document.head || document.documentElement).appendChild(s);
  })();

  // === 중간 배너 화살표를 메인 배너 스타일로 통일 (흰 원형 → 히어로 쉐브론, 양끝·세로중앙) (2026-07-02) ===
  (function matchMidBannerNav() {
    if (document.getElementById('bj-mid-nav')) return;
    var A = 'background-size:contain !important;background-repeat:no-repeat !important;background-position:center !important;width:32px !important;height:56px !important;top:50% !important;margin-top:-28px !important;bottom:auto !important;z-index:5 !important;';
    var s = document.createElement('style');
    s.id = 'bj-mid-nav';
    s.textContent = '@media(min-width:769px){' +
      '.new-mb{position:relative !important}' +
      '.new-mb .arrows{position:static !important}' +
      '.new-mb .arrow__prev{position:absolute !important;background-image:url("https://billyjo.kr/image/main/new-mv_left.png") !important;left:20px !important;right:auto !important;' + A + '}' +
      '.new-mb .arrow__next{position:absolute !important;background-image:url("https://billyjo.kr/image/main/new-mv_right.png") !important;right:20px !important;left:auto !important;' + A + '}' +
      '}';
    (document.head || document.documentElement).appendChild(s);
  })();

  // === 히어로 배너 16:9 통일 (영상 상하 크롭 제거 · 배너 좌우 크롭 통일, 2026-11-04) ===
  //   몰 템플릿 히어로(.new-mv slick)는 전 슬라이드가 3.33:1(padding-top:30%, 1280×384).
  //   16:9 영상(원본 1280×720)이 여기 cover 되어 상하 ~47%가 잘렸다. 슬라이드 박스를 16:9 로
  //   맞춰 영상은 크롭 0(영역에 꽉 맞음), 이미지 배너는 PC=cover 배경 / 모바일=contain(원본 비율, 확대·크롭 없음, 2026-11-10)로 전 슬라이드 박스 크기 통일.
  //   PC(>1024)=.pc 배경 div, 모바일(≤1024)=.m img, 공통=영상 프레임. 롤백: 이 블록만 제거.
  (function heroBanner169() {
    if (document.getElementById('bj-hero-169')) return;
    var s = document.createElement('style');
    s.id = 'bj-hero-169';
    s.textContent =
      '.new-mv,.new-mv .slick-list,.new-mv .slick-track,.new-mv .slick-slide,.new-mv .slick-slide>div{height:auto !important}' +
      '.new-mv .item{aspect-ratio:16/9 !important;height:auto !important;overflow:hidden !important}' +
      '.billyjo-video-slide__frame{padding-top:0 !important;height:auto !important;aspect-ratio:16/9 !important}' +
      '.new-mv .item .pc{aspect-ratio:16/9 !important;height:auto !important;padding-top:0 !important;background-size:cover !important;background-position:center !important;width:100% !important}' +
      '.new-mv .item .m{aspect-ratio:16/9 !important;height:auto !important;overflow:hidden !important}' +
      '.new-mv .item .m a{display:block !important;width:100% !important;height:100% !important}' +
      '.new-mv .item .m img{width:100% !important;height:100% !important;object-fit:contain !important;object-position:center !important}' +
      '@media(min-width:1025px){.billyjo-video-slide__frame{background:#c9ebff !important}.billyjo-video-hero__media{object-fit:contain !important;object-position:center !important}}';
    (document.head || document.documentElement).appendChild(s);
    // slick 이 슬라이드/트랙 높이를 재계산하도록 resize 발사 (init 타이밍 커버)
    function kick() { try { window.dispatchEvent(new Event('resize')); } catch (e) {} }
    [100, 600, 1500, 3000].forEach(function (t) { setTimeout(kick, t); });
    if (document.readyState !== 'complete') window.addEventListener('load', kick);
  })();

  // === 헤더 GNB 겹침 수정 (카테고리 10개가 넘쳐 우측 고객센터/장바구니와 겹침) (2026-07-02) ===
  //   .gnb__menu margin-right 25px → 10px 로 GNB 폭 축소 → '모바일' 항목이 '고객센터' 아래 깔리던 겹침 해소.
  (function fixGnbOverlap() {
    if (document.getElementById('bj-gnb-fit')) return;
    var s = document.createElement('style');
    s.id = 'bj-gnb-fit';
    s.textContent = '@media(min-width:1024px){.new-gnb .gnb__menu{margin-right:10px !important}}';
    (document.head || document.documentElement).appendChild(s);
  })();

  // === 모바일 히어로 배너: 720x378 비율 고정 + 잔여 여백 제거 ===
  // 모바일 배너(.m.show-1024, ≤1024px)는 720x378로 통일. 일부 배너가 아직 720x880이라
  // 컨테이너가 길게 늘어나 아래 여백이 생김 → 비율 강제 + height:auto로 컨테이너를
  // 배너 높이에 맞춰 줄여 하단 콘텐츠를 위로 당김. object-fit:contain(가운데)로
  // 720x378은 박스를 꽉 채우고, 미변경 720x880은 잘리지 않게 축소+가운데 정렬(좌우 흰 여백).
  var heroFix = document.createElement("style");
  heroFix.id = "bj-mobile-hero-fix";
  heroFix.textContent =
    "@media (max-width:1024px){" +
    ".new-mv_wrap,.new-mv,.new-mv .slick-list,.new-mv .slick-track," +
    ".new-mv .slick-slide,.new-mv .slick-slide>div,.new-mv .slick-slide a{" +
    "height:auto !important;min-height:0 !important;max-height:none !important;}" +
    ".new-mv_wrap,.new-mv .slick-list{overflow:hidden !important;}" +
    ".new-mv .slick-slide img{" +
    "width:100% !important;height:auto !important;aspect-ratio:720/378 !important;" +
    "object-fit:contain !important;object-position:center !important;background:#fff !important;display:block !important;}" +
    "}";
  document.head.appendChild(heroFix);

  // === 카테고리바/GNB 항목 수직정렬 통일 ===
  // BEST 항목(a=inline-flex+🏆)과 일반 항목(a=block/inline)의 텍스트 baseline이 어긋나
  // BEST만 정렬 맞고 나머지가 위로 떠보이던 문제 → 전 항목을 동일 박스(inline-flex/
  // align-items:center/height·line-height)로 강제하고 이모지 span의 line-height·
  // vertical-align을 통일해 델타 0. 모바일 카테고리바(≤1024) + 데스크톱 GNB(≥1025) 모두.
  var catAlign = document.createElement("style");
  catAlign.id = "bj-cat-align";
  catAlign.textContent =
    "@media (max-width:1024px){" +
    ".category__wrap>a{display:inline-flex !important;align-items:center !important;height:21px !important;line-height:21px !important;}" +
    ".category__wrap>a *{line-height:21px !important;vertical-align:middle !important;}" +
    "}" +
    "@media (min-width:1025px){" +
    "ul.new-gnb li.gnb__menu>a{display:inline-flex !important;align-items:center !important;height:23px !important;line-height:23px !important;}" +
    "ul.new-gnb li.gnb__menu>a *{line-height:23px !important;vertical-align:middle !important;}" +
    "}";
  document.head.appendChild(catAlign);

  // === 데스크톱 히어로 배너: 원본 전체 노출(잘림 방지) ===
  // 데스크톱 배너(.new-mv .pc, ≥약1240px)는 1920x560 배경이미지를 background-size:auto 100%로
  // 높이에 맞춰 폭이 넘쳐 좌우(특히 우측 가전)가 잘림. contain으로 바꿔 원본 비율 전체를 표시.
  // 모바일 배너(.m)와 무관(데스크톱 전용).
  var heroDeskFix = document.createElement("style");
  heroDeskFix.id = "bj-desktop-hero-fix";
  heroDeskFix.textContent =
    "@media (min-width:1025px){" +
    ".new-mv .slick-slide .pc{" +
    "background-size:contain !important;background-repeat:no-repeat !important;" +
    "background-position:center !important;}" +
    "}";
  document.head.appendChild(heroDeskFix);

  // === 헤더 아이콘 교체: 검색 돋보기 + 장바구니 카트 GIF (브랜드 블루 라인) ===
  // 네이티브 PNG(search_icon/new-search_icon/cart_icon)가 테마와 안 어울려 깔끔한
  // 브랜드 블루 아이콘으로 교체. 모바일 헤더·데스크톱 검색버튼·스크롤헤더 모두 커버.
  (function bjHeaderIcons() {
    var SEARCH = '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="#aaaaaa" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="7"></circle><line x1="21" y1="21" x2="16.65" y2="16.65"></line></svg>';
    function cartIconUrl(){
      var scripts = document.getElementsByTagName('script');
      for (var i = scripts.length - 1; i >= 0; i--) {
        var src = scripts[i].src || '';
        if (src.indexOf('billyjo-inject@') !== -1 && src.indexOf('/inject.js') !== -1) {
          return src.replace(/\/inject\.js(?:\?.*)?$/, '/icons/trolley-plus-transparent.gif');
        }
      }
      return 'https://cdn.jsdelivr.net/gh/billyjo-appsilon/billyjo-inject@main/icons/trolley-plus-transparent.gif';
    }
    window.__bjTrolleyPlusIconUrl = cartIconUrl;
    function mk(svg) {
      var s = document.createElement('span');
      s.className = 'bj-hdr-svg';
      s.style.cssText = 'display:inline-flex;align-items:center;color:#0838f8';
      s.innerHTML = svg;
      return s.firstChild;
    }
    function mkCart() {
      var img = document.createElement('img');
      img.className = 'bj-hdr-cart-gif';
      img.src = cartIconUrl();
      img.alt = '장바구니';
      img.width = 28;
      img.height = 28;
      img.loading = 'lazy';
      img.decoding = 'async';
      img.style.cssText = 'width:28px!important;height:28px!important;object-fit:contain!important;display:block!important';
      return img;
    }
    function swap() {
      var sr = document.querySelectorAll('img[src*="search_icon"],img[src*="new-search_icon"]');
      for (var i = 0; i < sr.length; i++) sr[i].replaceWith(mk(SEARCH));
      var ct = document.querySelectorAll('img[src*="cart_icon"]');
      for (var j = 0; j < ct.length; j++) ct[j].replaceWith(mkCart());
    }
    if (document.readyState !== 'loading') swap();
    else document.addEventListener('DOMContentLoaded', swap);
    var n = 0, t = setInterval(function () { swap(); if (++n >= 12) clearInterval(t); }, 300);
    // 스크롤 시 생성되는 스크롤헤더의 PNG 아이콘도 교체
    window.addEventListener('scroll', function () { setTimeout(swap, 50); }, { passive: true });
  })();

  // === JavaScript ===
  // --- Script block 1 ---

// Immediately hide product image and text on 국산차 detail page to prevent flash
if (location.pathname.indexOf('prod_view/2509') !== -1) {
  var imgHide = document.createElement('style');
  imgHide.id = 'img-hide';
  imgHide.textContent = '.prod_img_big img, .prod_img_small img, .slick-slide img { opacity: 0 !important; } .prod_name b, .model_name small, .fix_tit, .prod_fix_m .title { opacity: 0 !important; }';
  document.head.appendChild(imgHide);
}
// Hide filter sidebar on 신차렌트 pages
if (location.pathname.indexOf('prod_list/7-') !== -1) {
  var filterHide = document.createElement('style');
  filterHide.textContent = '.prod_list__filter { display: none !important; } .prod_list__wrap { padding-left: 0 !important; }';
  document.head.appendChild(filterHide);
}
// Immediately hide product list on 신차렌트 to prevent flash
if (location.pathname.indexOf('prod_list/7-') !== -1) {
  var hideStyle = document.createElement('style');
  hideStyle.id = 'car-hide';
  hideStyle.textContent = '.prod_list { opacity: 0 !important; transition: opacity 0.3s; }';
  document.head.appendChild(hideStyle);
}
// === 인터넷 상품 detail: 통신사별 디자인 배너 prepend ===
// 31628 KT 1G 단독 / 31617 LGU 기가1G WiFi / 31624 SK 1G WiFi
(function injectInternetCarrierBanner() {
  var BANNER_BY_ID = {
    '31628': 'kt',
    '31617': 'lguplus',
    '31624': 'sk'
  };
  var m = location.pathname.match(/prod_view\/(\d+)/);
  if (!m || !BANNER_BY_ID[m[1]]) return;
  var slug = BANNER_BY_ID[m[1]];
  var imgUrl = 'https://cdn.jsdelivr.net/gh/billyjo-appsilon/billyjo-inject@main/images/internet/' + slug + '.png';

  // CSS — match blue banner (49d) wrap pattern: 1100px wide, 30px top padding
  var bannerCss = document.createElement('style');
  bannerCss.id = 'bj-internet-banner-css';
  bannerCss.textContent =
    '.bj-internet-banner { display: block !important; width: 1100px !important; max-width: 100% !important; margin: 0 auto !important; height: auto !important; border-radius: 0 !important; }' +
    '.bj-internet-banner-wrap { padding: 30px 0 0 !important; margin: 0 !important; }' +
    /* 기존 통신사 비교 배너(3192f27b... 11321.jpg / 1141.png)만 숨김.
       49d... 파란 "다양한 렌탈사 보유" 배너는 같은 .img_wrap 컨테이너에
       있으므로 wrap 통째로 숨기지 말고 img만 숨겨야 함. */
    '.prod_view_detail img[src*="3192f27b"] { display: none !important; }';
  document.head.appendChild(bannerCss);

  function injectBanner() {
    var detail = document.querySelector('.prod_view_detail');
    if (!detail) return false;
    if (detail.querySelector('.bj-internet-banner')) return true;

    // Match the platform's .img_wrap pattern so 49d 파란 배너와 동일한 박스 스타일.
    var wrap = document.createElement('div');
    wrap.className = 'img_wrap bj-internet-banner-wrap';
    var img = document.createElement('img');
    img.src = imgUrl;
    img.alt = slug + ' 인터넷 요금 안내';
    img.className = 'bj-internet-banner';
    img.loading = 'eager';
    wrap.appendChild(img);

    // Insert AFTER the 49d (파란 "다양한 렌탈사 보유") img_wrap so blue stays on top.
    var blueImg = detail.querySelector('img[src*="49d1341011fb32fe0a14390db9314d35"]');
    var blueWrap = blueImg ? blueImg.closest('.img_wrap') : null;
    if (blueWrap && blueWrap.parentNode === detail) {
      blueWrap.parentNode.insertBefore(wrap, blueWrap.nextSibling);
    } else {
      // Fallback: append to end of detail
      detail.appendChild(wrap);
    }
    return true;
  }
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', injectBanner);
  } else {
    injectBanner();
  }
  var bjBannerTries = 0;
  var bjBannerInterval = setInterval(function() {
    if (injectBanner() || ++bjBannerTries >= 12) clearInterval(bjBannerInterval);
  }, 400);
})();

// === 인터넷 카테고리 (6-1198): 1G WiFi 단독 3종(KT/LGU/SK)만 표시 ===
if (location.pathname.indexOf('prod_list/6-1198') !== -1) {
  // 31628 KT 1G 단독, 31617 LGU 기가1G WiFi, 31624 SK 1G WiFi
  var INTERNET_KEEP = ['31628','31617','31624'];
  var bjInternetHide = document.createElement('style');
  bjInternetHide.id = 'bj-internet-hide';
  bjInternetHide.textContent = '.prod_list .item.bj-internet-hide { display: none !important; }';
  document.head.appendChild(bjInternetHide);
  function bjMarkInternetItems() {
    var items = document.querySelectorAll('.prod_list .item');
    items.forEach(function(item) {
      var link = item.querySelector('a[href*="prod_view"]');
      if (!link) return;
      var m = (link.getAttribute('href') || '').match(/prod_view\/(\d+)/);
      if (!m) return;
      if (INTERNET_KEEP.indexOf(m[1]) === -1) {
        item.classList.add('bj-internet-hide');
      } else {
        item.classList.remove('bj-internet-hide');
      }
    });
  }
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', bjMarkInternetItems);
  } else {
    bjMarkInternetItems();
  }
  var bjInternetTries = 0;
  var bjInternetInterval = setInterval(function() {
    bjMarkInternetItems();
    if (++bjInternetTries >= 10) clearInterval(bjInternetInterval);
  }, 400);
}
function bjHeaderMainInit() {
  // 안전망: logscript/위 CSS의 header:not(.bj-ready){opacity:0} guard로 인한 영구 가림 방지.
  // 모바일 redesign이 어떤 이유로든 스킵·실패해도(>768 로드 후 세로 회전, 셀렉터 미스,
  // 중간 예외) 1초 내 bj-ready를 보장해 헤더를 노출한다. (원래 코드는 ≤768 분기 끝에서만
  // bj-ready를 붙여, 그 경로를 못 타면 모바일 헤더가 영구 invisible이었음)
  setTimeout(function() {
    var safeHdr = document.querySelector('header');
    if (safeHdr && !safeHdr.classList.contains('bj-ready')) safeHdr.classList.add('bj-ready');
  }, 1000);

  // Mobile header redesign (ajd.co.kr style)
  if (window.innerWidth <= 768) {
    var iconList = document.querySelector('ul.inline_wrap.header_m_icon');
    var headerEl = document.querySelector('header');
    if (iconList && headerEl) {
      // 1. 진행 이벤트가 없으므로 이벤트/기획전 링크는 상단바로 복제하지 않고 제거
      var eventLi = iconList.querySelector('li:first-child');
      var eventLink = eventLi ? eventLi.querySelector('a') : null;
      if (eventLink && eventLink.textContent.indexOf('이벤트') !== -1) {
        eventLi.remove();
      }
      iconList.querySelectorAll('li').forEach(function(li) {
        var cartLink = li.querySelector('a[href*="/html/order/cart"],a[href*="/html/dh_order/shop_cart"]');
        var cartImg = li.querySelector('img[src*="cart_icon"],.bj-hdr-cart-gif');
        if (cartLink || cartImg) li.remove();
      });

      // 2. Move remaining icon (search) into header__top
      var headerTop = document.querySelector('.header__top');
      if (headerTop) {
        iconList.id = 'bj-header-icons';
        headerTop.appendChild(iconList);
      }
    }

    // 2.5 로고를 header__top 햄버거 바로 오른쪽에 배치.
    // 일부 페이지는 .header__top의 로고 슬롯이 비어 햄버거만 한 줄을 여백으로 차지함
    // (사용자 피드백). 헤더 내 어디에 있든 .logo를 찾아 햄버거 다음으로 이동 → [햄버거][로고].
    // 로고가 아예 없는 페이지면 no-op (회귀 없음).
    if (headerEl) {
      var headerTopL = document.querySelector('.header__top');
      var hamburger = headerTopL ? headerTopL.querySelector('.gnb__hamburger') : null;
      var hdrLogo = headerEl.querySelector('a.logo') || headerEl.querySelector('.logo');
      if (headerTopL && hamburger && hdrLogo &&
          hdrLogo !== hamburger && !hamburger.contains(hdrLogo)) {
        // 이미 header__top 안 햄버거 바로 다음이면 그대로 둠
        if (hamburger.nextElementSibling !== hdrLogo) {
          headerTopL.insertBefore(hdrLogo, hamburger.nextSibling);
        }
      }
    }

    // 3. Inject mobile header CSS
    var mobileHeaderCSS = document.createElement('style');
    mobileHeaderCSS.textContent = [
      '/* Full-width event banner */',
      '#bj-top-banner { background: #0838f8; text-align: center; padding: 8px 16px; transition: transform 0.3s ease, opacity 0.3s ease; }',
      '#bj-top-banner a { color: #fff; font-size: 13px; font-weight: 700; text-decoration: none; letter-spacing: 0.3px; }',
      '',
      '/* Compact header row */',
      'header .wide-inner { padding: 0 16px !important; margin: 0 !important; width: 100% !important; box-sizing: border-box !important; transition: transform 0.3s ease, opacity 0.3s ease; }',
      '.header__top { display: flex !important; align-items: center !important; height: 50px !important; padding: 0 !important; gap: 0 !important; position: relative !important; }',
      '.gnb__hamburger { position: static !important; flex-shrink: 0 !important; width: auto !important; height: auto !important; display: flex !important; align-items: center !important; padding: 0 12px 0 0 !important; float: none !important; }',
      '.gnb__hamburger img { width: 22px !important; height: auto !important; }',
      /* 로고를 absolute 중앙정렬 → in-flow 좌측정렬로 변경: 햄버거 바로 오른쪽에 붙어
         [햄버거][로고] 한 그룹으로 좌측 배치. 기존엔 로고가 중앙 absolute라 햄버거만
         좌측에 덩그러니 남아 한 줄이 여백으로 낭비됐음. (prod_view 모듈 B와 동일 정렬) */
      /* position:relative (static 아님!) — in-flow 좌측정렬 유지 + 로고 cross-fade의
         절대배치 EN 오버레이가 a.logo를 기준으로 겹치도록 positioning context 보존.
         static으로 두면 EN 오버레이가 .header__top(relative) 기준 100%x100%로 퍼져
         햄버거 위에 영문 로고가 뜨는 버그 발생. */
      'a.logo { position: relative !important; transform: none !important; left: auto !important; flex-shrink: 0 !important; width: auto !important; height: auto !important; margin: 0 !important; float: none !important; display: inline-flex !important; align-items: center !important; }',
      'a.logo img { width: 80px !important; height: auto !important; }',
      '#bj-header-icons { position: static !important; display: flex !important; align-items: center !important; gap: 18px !important; margin-left: auto !important; padding: 0 !important; list-style: none !important; flex-shrink: 0 !important; float: none !important; z-index: 1 !important; }',
      '#bj-header-icons li { display: flex !important; align-items: center !important; padding: 0 !important; margin: 0 !important; }',
      '#bj-header-icons img { width: 22px !important; height: 22px !important; }',
      '',
      '/* Category nav */',
      '.category__wrap { padding: 8px 10px !important; gap: 6px 9px !important; border-top: 1px solid #eee; }',
      '',
      '/* Fixed scroll bar (cloned) */',
      '#bj-scroll-header { position: fixed !important; top: 0; left: 0; right: 0; z-index: 9998; background: #fff; box-shadow: 0 2px 8px rgba(0,0,0,0.1); opacity: 0; pointer-events: none; transition: opacity 0.25s ease; }',
      '#bj-scroll-header.show { opacity: 1; pointer-events: auto; }',
      '#bj-scroll-header .bj-sh-logo { display: none; align-items: center; height: 50px; padding: 0 16px; position: relative; }',
      '#bj-scroll-header.with-logo .bj-sh-logo { display: flex; }',
      '#bj-scroll-header .bj-sh-logo .bj-sh-hamburger { width: 22px; height: auto; flex-shrink: 0; margin-right: 12px; }',
      '#bj-scroll-header .bj-sh-logo .bj-sh-logo-img { position: absolute; left: 50%; transform: translateX(-50%); width: 80px; height: auto; }',
      '#bj-scroll-header .bj-sh-logo .bj-sh-icons { display: flex; gap: 18px; margin-left: auto; }',
      '#bj-scroll-header .bj-sh-logo .bj-sh-icons img { width: 22px; height: 22px; }',
      '#bj-scroll-header .bj-sh-cat { display: flex; justify-content: center; gap: 6px 9px; flex-wrap: wrap; padding: 8px 10px; border-top: 1px solid #eee; }',
      '#bj-scroll-header .bj-sh-cat a { font-size: 14px; color: #333; text-decoration: none; line-height: 1.5; }',
      '#bj-scroll-header .bj-sh-cat a:hover { color: #0838f8; }',
      'header.bj-hide-banner #bj-top-banner { display: none !important; }',
      '/* Disable original site fix class on mobile */',
      'header.fix { position: relative !important; top: auto !important; }',
    ].join('\n');
    document.head.appendChild(mobileHeaderCSS);

    // Reveal header after redesign
    var hdr = document.querySelector('header');
    if (hdr) hdr.classList.add('bj-ready');

    // 4. Build fixed scroll header (separate from original header)
    var scrollHeader = document.createElement('div');
    scrollHeader.id = 'bj-scroll-header';

    // Logo row
    var shLogo = document.createElement('div');
    shLogo.className = 'bj-sh-logo';
    shLogo.innerHTML = '<img class="bj-sh-hamburger" src="https://billyjo.kr/image/common/m_menu.png">'
      + '<img class="bj-sh-logo-img" src="' + (document.querySelector('a.logo img') ? document.querySelector('a.logo img').src : '') + '">'
      + '<div class="bj-sh-icons"><a href="javascript:void(0)"><img src="https://billyjo.kr/image/common/search_icon.png"></a></div>';
    shLogo.querySelector('.bj-sh-hamburger').addEventListener('click', function() {
      var orig = document.querySelector('.gnb__hamburger');
      if (orig) orig.click();
    });
    scrollHeader.appendChild(shLogo);

    // Category row (clone links from original)
    var shCat = document.createElement('div');
    shCat.className = 'bj-sh-cat';
    var origCats = document.querySelectorAll('.category__wrap > a');
    origCats.forEach(function(a) {
      if (getComputedStyle(a).display !== 'none') {
        var clone = document.createElement('a');
        clone.href = a.href;
        clone.textContent = a.textContent;
        shCat.appendChild(clone);
      }
    });
    scrollHeader.appendChild(shCat);
    document.body.appendChild(scrollHeader);

    // 5. Scroll behavior
    var isMainPage = location.pathname === '/' || location.pathname === '/index.php' || location.pathname === '';
    var lastScrollY = window.scrollY;
    var headerHeight = hdr.offsetHeight;

    if (!isMainPage) {
      hdr.classList.add('bj-hide-banner');
    }

    window.addEventListener('scroll', function() {
      var currentY = window.scrollY;
      var delta = currentY - lastScrollY;

      if (isMainPage) {
        // Main: scroll past header → show fixed category only
        if (currentY > headerHeight) {
          scrollHeader.classList.add('show');
          scrollHeader.classList.remove('with-logo');
        } else {
          scrollHeader.classList.remove('show');
        }
      } else {
        // Sub: scroll down → hide all, scroll up → show logo+category
        if (currentY <= headerHeight) {
          scrollHeader.classList.remove('show');
        } else if (delta > 5) {
          scrollHeader.classList.remove('show');
        } else if (delta < -5) {
          scrollHeader.classList.add('show');
          scrollHeader.classList.add('with-logo');
        }
      }
      lastScrollY = currentY;
    }, { passive: true });
  }

  // Desktop header redesign: single row [Logo | Categories | Utils + Search]
  if (window.innerWidth > 768) {
    // >768 로드 시에도 bj-ready 즉시 부여 — 이후 창 축소/세로 회전으로 ≤768 media query가
    // 활성화돼도 guard CSS(opacity:0)에 걸리지 않도록.
    var dGuardHdr = document.querySelector('header');
    if (dGuardHdr) dGuardHdr.classList.add('bj-ready');

    var dHeader = document.querySelector('header.new-header');
    var dLogo = document.querySelector('a.logo');
    var dGnbWrap = document.querySelector('.new-gnb__wrap');
    var dTopRight = document.querySelector('.top__right');
    var dWideInner = dHeader ? dHeader.querySelector('.wide-inner') : null;

    if (dHeader && dLogo && dGnbWrap && dTopRight) {
      // Hide phone number and event button
      var phoneEl = document.querySelector('.top__info');
      if (phoneEl) phoneEl.style.display = 'none';
      var eventBtn = dTopRight.querySelector('a[href*="display"]');
      if (eventBtn) eventBtn.style.display = 'none';

      // Create single-row flex container
      // 안정 클래스(bj-inj-*)를 여기서 직접 부여 — 좁은 폭 헤더 보호 CSS가 적용되도록.
      // (모듈 B tagInject는 prod_view 전용이라 비-상세 페이지에선 클래스가 안 붙어
      //  rightGroup이 카테고리 영역을 침범하던 버그. 이 클래스 + 아래 CSS로 전역 해소.)
      var dRow = document.createElement('div');
      dRow.className = 'bj-inj-row';
      dRow.style.cssText = 'display:flex;align-items:flex-end;padding:28px 40px 22px;width:100%;max-width:1500px;margin:0 auto;box-sizing:border-box;';

      // Left group: logo + categories
      var leftGroup = document.createElement('div');
      leftGroup.className = 'bj-inj-left';
      leftGroup.style.cssText = 'display:flex;align-items:flex-end;flex:1;min-width:0;';

      // Move logo
      // margin-right 30→20: ≥1501px 1행 헤더의 가용폭이 13px 부족해 GNB 마지막 항목이
      // rightGroup(고객센터) 위로 넘치던 문제. 아래 rightGroup/gnb__right gap 축소와 합쳐 24px 회수.
      dLogo.style.cssText += 'margin:0 20px 0 0 !important;float:none !important;flex-shrink:0 !important;';
      var logoImg = dLogo.querySelector('img');
      if (logoImg) logoImg.style.cssText = 'height:36px !important;width:auto !important;';
      leftGroup.appendChild(dLogo);

      // Move categories next to logo
      dGnbWrap.style.cssText = 'height:auto !important;border:none !important;background:none !important;flex-shrink:0 !important;';
      var dGnb = dGnbWrap.querySelector('ul.new-gnb');
      if (dGnb) dGnb.style.cssText += 'justify-content:flex-start !important;gap:8px !important;padding:0 !important;';

      // 시크릿 1:1 패키지 — 데스크톱 GNB에도 노출 (모바일 .category__wrap 항목과 동일 기능: 페르소나 위저드).
      // 형제 gnb__menu a(15px / line-height:23.25px) 박스에 맞춰 수직 정렬, 브랜드 파랑(#0838F8)만 강조.
      if (dGnb && !dGnb.querySelector('.bj-best-gnb')) {
        var bestLi = document.createElement('li');
        bestLi.className = 'gnb__menu bj-best-gnb';
        var bestA = document.createElement('a');
        bestA.href = '#';
        bestA.innerHTML = '<span style="margin-right:4px;line-height:1;display:inline-flex;align-items:center">🎁</span>교체지원금/사은품 확인';
        bestA.style.cssText = 'display:inline-flex;align-items:center;font:800 15px Pretendard,sans-serif;line-height:23.25px;color:#0838F8;text-decoration:none;white-space:nowrap;cursor:pointer;padding:2px 9px;border-radius:999px;background:rgba(8,56,248,.055);box-shadow:0 0 0 1px rgba(8,56,248,.12),0 0 14px rgba(8,56,248,.16);transition:background .16s,box-shadow .16s,transform .16s';
        bestA.onmouseenter = function(){ bestA.style.background = 'rgba(8,56,248,.09)'; bestA.style.boxShadow = '0 0 0 1px rgba(8,56,248,.18),0 0 18px rgba(8,56,248,.22)'; bestA.style.transform = 'translateY(-1px)'; };
        bestA.onmouseleave = function(){ bestA.style.background = 'rgba(8,56,248,.055)'; bestA.style.boxShadow = '0 0 0 1px rgba(8,56,248,.12),0 0 14px rgba(8,56,248,.16)'; bestA.style.transform = 'translateY(0)'; };
        bestA.onclick = function(e){
          e.preventDefault();
          function openWiz(){ if (window.bjPersona) window.bjPersona.open({ style: 'curation', origin: '시크릿 1:1 패키지' }); }
          if (window.bjPersona) {
            openWiz();
          } else if (!window.__bjWizLoading) {
            window.__bjWizLoading = true;
            var s = document.createElement('script');
            s.src = 'https://admin2.billyjo.co.kr/persona-wizard.js';
            s.onload = openWiz;
            document.head.appendChild(s);
          }
        };
        bestLi.appendChild(bestA);
        var firstMenu = dGnb.querySelector('li.gnb__menu');
        if (firstMenu) dGnb.insertBefore(bestLi, firstMenu);
        else dGnb.appendChild(bestLi);
      }

      leftGroup.appendChild(dGnbWrap);

      dRow.appendChild(leftGroup);

      // Right group: move .gnb__right (고객센터+장바구니) + search
      var rightGroup = document.createElement('div');
      rightGroup.className = 'bj-inj-right';
      /* gap 24→16, gnb__right 20→14: 로고 margin 30→20과 합쳐 24px 회수 → ≥1501px 1행 유지 */
      rightGroup.style.cssText = 'display:flex;align-items:flex-end;gap:16px;flex-shrink:0;white-space:nowrap;margin-left:auto;';
      var gnbRight = dTopRight.querySelector('.gnb__right');
      if (gnbRight) {
        gnbRight.style.cssText = 'display:flex !important;align-items:center !important;gap:14px !important;position:relative !important;top:8px !important;';
        // Hide event button inside gnb__right
        gnbRight.querySelectorAll('a.right__event').forEach(function(a) {
          if (a.textContent.includes('이벤트')) a.style.display = 'none';
        });
        rightGroup.appendChild(gnbRight);
      }
      var dSearchWrap = dTopRight.querySelector('.search__wrap');
      if (dSearchWrap) rightGroup.appendChild(dSearchWrap);
      dTopRight.style.display = 'none';
      dRow.appendChild(rightGroup);

      // Search underline + right utils baseline align
      var dSearchStyle = document.createElement('style');
      dSearchStyle.textContent =
        '@media(min-width:769px){.search__wrap{border:none !important;border-bottom:1px solid #333 !important;border-radius:0 !important;padding:0 !important;}.search__wrap input[name="search_value"]{border:none !important;outline:none !important;}}'
        /* 좁은 PC 폭 헤더 보호 (모듈 A 전역 — 비-상세 페이지에서도 rightGroup이
           카테고리 영역을 침범하지 않도록). flex-wrap은 실제 넘칠 때만 줄바꿈하므로
           넓은 화면(여유 있을 때)엔 영향 없음. 모듈 B(prod_view)의 ≤1280 룰과 동일 골격. */
        + '@media(min-width:1025px) and (max-width:1500px){'
        +   'header.new-header > .bj-inj-row{ flex-wrap:wrap !important; padding:20px 24px !important; row-gap:10px !important; column-gap:16px !important; }'
        +   'header.new-header > .bj-inj-row > .bj-inj-left{ flex:1 1 auto !important; min-width:0 !important; flex-wrap:wrap !important; row-gap:10px !important; }'
        +   'header.new-header > .bj-inj-row > .bj-inj-right{ flex-shrink:1 !important; white-space:normal !important; flex-wrap:wrap !important; margin-left:auto !important; gap:14px !important; justify-content:flex-end !important; align-items:center !important; }'
        +   'header.new-header .bj-inj-right .gnb__right{ position:static !important; top:0 !important; gap:14px !important; }'
        +   'header.new-header .bj-inj-right .search__wrap{ max-width:280px }'
        + '}'
        /* 넓은 PC(≥1501px) 헤더 안전망 — 위 ≤1500 룰의 상한 때문에 1501px↑엔 보호가 없던 버그.
           .bj-inj-row는 max-width:1500(하단 sticky bar와 동일 폭) + padding 40 → 가용 1420px.
           rightGroup(flex-shrink:0)을 빼면 leftGroup 몫이 남는데, prod_view에선 v0.5.20
           업소용(10-1153) 복원으로 GNB가 890px까지 커져 13px이 부족했고, .new-gnb__wrap이
           flex-shrink:0이라 그대로 넘쳐 '모바일'이 '고객센터' 위에 겹쳐 그려졌다.
           1차 대응은 위 로고 margin(30→20)·gap(24→16, 20→14) 24px 회수로 1행을 유지하는 것이고,
           이 블록은 그래도 넘칠 때 겹치는 대신 줄바꿈시키는 안전망이다(메뉴 추가 시 재발 방지).
           flex-wrap은 실제 넘칠 때만 동작하므로 여유가 있으면 1행 그대로. padding은 넓은 화면 값 유지. */
        + '@media(min-width:1501px){'
        +   'header.new-header > .bj-inj-row{ flex-wrap:wrap !important; row-gap:10px !important; }'
        +   'header.new-header > .bj-inj-row > .bj-inj-left{ flex:1 1 auto !important; min-width:0 !important; }'
        + '}'
        /* ≤1024px: rightGroup을 아예 별도 행으로 분리 */
        + '@media(max-width:1024px){'
        +   'header.new-header > .bj-inj-row{ flex-direction:column !important; align-items:stretch !important; }'
        +   'header.new-header > .bj-inj-row > .bj-inj-left{ width:100% !important; flex-wrap:wrap !important; }'
        +   'header.new-header > .bj-inj-row > .bj-inj-right{ width:100% !important; margin-left:0 !important; justify-content:flex-end !important; border-top:0.5px solid #eee; padding-top:10px; }'
        +   'header.new-header .bj-inj-right .gnb__right{ position:static !important; top:0 !important; }'
        + '}';
      document.head.appendChild(dSearchStyle);

      // Hide original wide-inner, insert new row
      if (dWideInner) dWideInner.style.display = 'none';
      dHeader.insertBefore(dRow, dHeader.firstChild);
    }
  }

  // Hide sidebar nav dots for hidden categories
  var hiddenCats = ['업소용·창업', '건강·뷰티', '가구·침구', '신차렌트', '상조+가전'];
  document.querySelectorAll('ul.nav li').forEach(function(li) {
    var txt = li.querySelector('.txt');
    if (txt && hiddenCats.indexOf(txt.textContent.trim()) !== -1) {
      li.style.display = 'none';
    }
  });

  // Populate search hashtags with popular keywords
  var searchTags = document.querySelector('.tag.inline_wrap.col02');
  if (searchTags) {
    var keywords = ['정수기', '공기청정기', '에어컨', '비데', '냉장고', '세탁기'];
    searchTags.innerHTML = '';
    keywords.forEach(function(kw) {
      var li = document.createElement('li');
      li.textContent = '#' + kw;
      li.onclick = function() { mobile_search_result(kw); };
      searchTags.appendChild(li);
    });
  }

  // === 상단 검색창 작동 복구 (2026-06-18) ===
  // 플랫폼 테마 마크업 버그: 데스크탑 헤더 검색창(.search__wrap 안 input#top_search + submit 버튼)이
  // 어떤 <form>에도 들어있지 않아 Enter·돋보기 클릭 모두 무반응 → 검색 자체가 안 됨(inject 꺼도 동일).
  // 검색 백엔드(/html/dh/search_result?search_value=)는 정상이므로 Enter/클릭을 잡아 직접 이동시킴.
  // + 제품명이 영문으로 저장된 카테고리용 한글 구어체 동의어 매핑(티비→TV 등) — 0건 방지.
  (function fixTopSearch() {
    var SYNONYMS = [
      ['텔레비전', 'TV'],
      ['티브이', 'TV'],
      ['티비', 'TV']
    ];
    function normalize(q) {
      var out = q;
      for (var i = 0; i < SYNONYMS.length; i++) {
        out = out.split(SYNONYMS[i][0]).join(SYNONYMS[i][1]);
      }
      return out;
    }
    function runSearch(input) {
      var raw = ((input && input.value) || '').trim();
      if (!raw) { if (input) input.focus(); return; }
      location.href = '/html/dh/search_result?search_value=' + encodeURIComponent(normalize(raw));
    }
    // 데스크탑 검색창에서 Enter
    document.addEventListener('keydown', function(e) {
      if (e.key !== 'Enter' && e.keyCode !== 13) return;
      var t = e.target;
      if (t && t.tagName === 'INPUT' && t.id === 'top_search') {
        e.preventDefault();
        runSearch(t);
      }
    }, true);
    // 검색창 옆 돋보기(submit) 버튼 클릭
    document.addEventListener('click', function(e) {
      if (!e.target || !e.target.closest) return;
      var btn = e.target.closest('.search__wrap button');
      if (!btn) return;
      var wrap = btn.closest('.search__wrap');
      var input = wrap && (wrap.querySelector('#top_search') || wrap.querySelector('input[name="search_value"]'));
      if (input) { e.preventDefault(); runSearch(input); }
    }, true);
  })();

  // === 검색 결과 페이지(.search_field) 주황 → 파랑 (2026-06-18) ===
  // 결과 상단 키워드 바: 키워드 텍스트(input#prod_search, color #dd5119),
  // 돋보기 PNG(input[type=image] btn_search.png), 하단 언더라인(border-bottom #dd5119)이
  // 네이티브 테마 주황 → 사이트 블루(#0838f8). (헤더 .search__wrap은 별개라 미영향)
  (function blueSearchField() {
    var st = document.createElement('style');
    st.id = 'bj-search-field-blue';
    st.textContent =
      '.search_field { border-bottom-color: #0838f8 !important; }' +
      '.search_field input#prod_search, .search_field input[name="search_value"] { color: #0838f8 !important; }' +
      '.search_field input.btn, .search_field input[type="image"][src*="btn_search"] { filter: brightness(0) saturate(100%) invert(14%) sepia(100%) saturate(7500%) hue-rotate(228deg) brightness(98%) contrast(103%) !important; }';
    document.head.appendChild(st);
  })();

  // Unhide product detail images (platform sets inline display:none)
  function unhideDetailImages() {
    document.querySelectorAll('.prod_view_detail img').forEach(function(img) {
      if (img.style.display === 'none' && !img.src.includes('9353658f') && !(img.src.includes('3192f27b') && img.src.match(/\.png/i))) {
        img.style.display = '';
      }
    });
  }
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', unhideDetailImages);
  } else {
    unhideDetailImages();
  }
  window.addEventListener('load', unhideDetailImages);

  // Replace LG구독 with LG 케어+ and 현대렌탈케어 with 현대큐밍
  document.querySelectorAll('label').forEach(function(el) {
    el.childNodes.forEach(function(node) {
      if (node.nodeType === 3 && node.textContent.includes('LG구독')) {
        var span = document.createElement('span');
        span.innerHTML = node.textContent.replace('LG구독', 'LG 케어<sup style="font-size:1.3em">+</sup>');
        node.parentNode.replaceChild(span, node);
      }
      if (node.nodeType === 3 && node.textContent.includes('현대렌탈케어')) {
        node.textContent = node.textContent.replace(/현대렌탈케어/g, '현대큐밍');
      }
    });
  });

  // === 신차렌트 category ===
  if (location.pathname.indexOf('prod_list/7-') !== -1) {
    // Hide product count text and 저신용, 타이어 subcategory tabs
    var countEl = document.querySelector('p.cnt');
    if (countEl) countEl.style.display = 'none';
    document.querySelectorAll('.prod_list__cate li').forEach(function(li) {
      var oc = li.getAttribute('onclick') || '';
      if (oc.indexOf('7-1273') !== -1 || oc.indexOf('7-1332') !== -1) li.style.display = 'none';
    });
    function isCarAllowed(text) {
      var t = text.toLowerCase();
      // 캐스퍼 - always show
      if (t.indexOf('캐스퍼') !== -1) return true;
      // 기타 국산차 / 수입차 - always show
      if (t.indexOf('기타 국산차') !== -1 || t.indexOf('수입차') !== -1) return true;
      // K5 - only 하이브리드
      if (t.indexOf('k5') !== -1) return t.indexOf('하이브리드') !== -1;
      // 제네시스 - show G70 (as G80) and GV60 (as 르노 그랑 콜레오스)
      if (t.indexOf('제네시스') !== -1) return t.indexOf('g70') !== -1 || t.indexOf('gv60') !== -1;
      // 펠리세이드/팰리세이드 - hide 디젤
      if (t.indexOf('펠리세이드') !== -1 || t.indexOf('팰리세이드') !== -1) return t.indexOf('디젤') === -1;
      // everything else - hide
      return false;
    }
    var carFilterInterval = setInterval(function() {
      var prodListEl = document.querySelector('.prod_list');
      if (!prodListEl) return;
      var thumbs = prodListEl.querySelectorAll('.thumb');
      if (thumbs.length === 0) return;
      // For each thumb, find the card element (direct child of .prod_list)
      function getCardEl(thumb) {
        var el = thumb;
        while (el && el.parentElement !== prodListEl) { el = el.parentElement; }
        return el;
      }
      // Hide disallowed cards
      var allCards = [];
      thumbs.forEach(function(thumb) {
        var cardEl = getCardEl(thumb);
        if (!cardEl) return;
        if (allCards.indexOf(cardEl) !== -1) return;
        allCards.push(cardEl);
        var text = cardEl.textContent || '';
        if (!isCarAllowed(text)) {
          cardEl.style.display = 'none';
        }
      });
      // Reorder visible cards
      var order = ['기타 국산차', '캐스퍼', 'k5', '제네시스', 'gv60', '펠리세이드', '팰리세이드'];
      var visible = allCards.filter(function(c) { return c.style.display !== 'none'; });
      visible.sort(function(a, b) {
        var tA = (a.textContent || '').toLowerCase();
        var tB = (b.textContent || '').toLowerCase();
        var iA = order.length, iB = order.length;
        for (var oi = 0; oi < order.length; oi++) {
          if (tA.indexOf(order[oi].toLowerCase()) !== -1 && oi < iA) iA = oi;
          if (tB.indexOf(order[oi].toLowerCase()) !== -1 && oi < iB) iB = oi;
        }
        return iA - iB;
      });
      visible.forEach(function(c) { prodListEl.appendChild(c); });
      // Rename cards (images already replaced via admin addon)
      allCards.forEach(function(card) {
        var txt = card.textContent || '';
        if (card.style.display === 'none') return;
        // 기타 국산차 → 국산차
        if (txt.indexOf('기타 국산차') !== -1) {
          card.querySelectorAll('p.brand, p.name').forEach(function(el) { el.textContent = el.textContent.replace('기타 국산차', '국산차'); });
        }
        // 캐스퍼
        if (txt.indexOf('캐스퍼') !== -1) {
          card.querySelectorAll('p.brand').forEach(function(el) { el.textContent = '현대자동차 캐스퍼'; });
          card.querySelectorAll('p.name').forEach(function(el) { el.textContent = '캐스퍼 인스퍼레이션'; });
        }
        // K5
        if (txt.indexOf('K5') !== -1) {
          card.querySelectorAll('p.brand').forEach(function(el) { el.textContent = '기아자동차 K5'; });
          card.querySelectorAll('p.name').forEach(function(el) { el.textContent = 'K5 2.0 하이브리드 베스트 셀렉션'; });
        }
        // G70 → G80
        if (txt.indexOf('G70') !== -1) {
          card.querySelectorAll('p.brand').forEach(function(el) { el.textContent = '제네시스 G80'; });
          card.querySelectorAll('p.name').forEach(function(el) { el.textContent = 'G80 2.5T 스포츠'; });
        }
        // GV60 → 르노 그랑 콜레오스
        if (txt.indexOf('GV60') !== -1) {
          card.querySelectorAll('p.brand').forEach(function(el) { el.textContent = '르노 그랑 콜레오스'; });
          card.querySelectorAll('p.name').forEach(function(el) { el.textContent = '그랑 콜레오스 1.3 터보 아이코닉'; });
          card.querySelectorAll('strong').forEach(function(el) { el.textContent = '견적신청'; });
          var kImg = card.querySelector('.thumb img');
          if (kImg) { kImg.src = 'https://rentalshop.site/_data/file/goodsImages/c854ac32e496147c9552cdf0b0994749.jpg'; kImg.alt = '르노 그랑 콜레오스'; }
        }
        // 팰리세이드
        if (txt.indexOf('팰리세이드') !== -1) {
          card.querySelectorAll('p.brand').forEach(function(el) { el.textContent = '현대자동차 팰리세이드'; });
          card.querySelectorAll('p.name').forEach(function(el) { el.textContent = '팰리세이드 3.8 익스클루시브 7인승'; });
        }
        // Link all cards to 국산차 page (only on 7-591)
        if (location.pathname.indexOf('7-591') !== -1) {
          card.querySelectorAll('a').forEach(function(a) {
            if (a.href.indexOf('prod_view') !== -1 || a.href === 'javascript:void(0)') {
              a.href = '/html/dh_prod/prod_view/2509';
            }
          });
        }
      });
      // Hide pagination
      var pager = document.querySelector('.board-pager');
      if (pager) pager.style.display = 'none';
      // Show product list after filtering
      var hs = document.getElementById('car-hide');
      if (hs) { hs.textContent = '.prod_list { opacity: 1 !important; transition: opacity 0.3s; }'; }
      clearInterval(carFilterInterval);
    }, 500);
    setTimeout(function() {
      clearInterval(carFilterInterval);
      var hs = document.getElementById('car-hide');
      if (hs) hs.remove();
    }, 30000);
  }

  // === 수입차 page: create 5 import car cards ===
  if (location.pathname.indexOf('7-596') !== -1) {
    var importInterval = setInterval(function() {
      var prodListEl = document.querySelector('.prod_list');
      if (!prodListEl) return;
      var origCard = prodListEl.querySelector('.thumb') ? prodListEl.children[0] : null;
      if (!origCard) return;
      clearInterval(importInterval);
      var impBase = 'https://rentalshop.site/_data/file/goodsImages/';
      var importCars = [
        { brand: '테슬라 모델 Y', name: '모델 Y 롱레인지 AWD', img: impBase + '652866adbe7893ff257e1e0e80374727.jpg' },
        { brand: 'BMW 5시리즈', name: '520i M 스포츠', img: impBase + 'b996fde34864677ee57c6a7250a5f1a9.jpg' },
        { brand: 'BMW X3', name: 'X3 xDrive20i M 스포츠', img: impBase + '4a8fdc8e42922c94ebdb0d243ef8c99c.jpg' },
        { brand: '메르세데스-벤츠 E-클래스', name: 'E 300 4MATIC AMG 라인', img: impBase + '787adc6e1c29651fa9e3e889745c46eb.jpg' },
        { brand: '메르세데스-벤츠 GLC', name: 'GLC 300 4MATIC AMG 라인', img: impBase + '2c999daf715aaf4a2a3ea42a8dbb2423.jpg' }
      ];
      importCars.forEach(function(car) {
        var card = origCard.cloneNode(true);
        card.querySelectorAll('p.brand').forEach(function(el) { el.textContent = car.brand; });
        card.querySelectorAll('p.name').forEach(function(el) { el.textContent = car.name; });
        card.querySelectorAll('strong').forEach(function(el) { el.textContent = '견적신청'; });
        if (car.img) { var ci = card.querySelector('.thumb img'); if (ci) ci.src = car.img; }
        if (car.img) { var ci = card.querySelector('.thumb img'); if (ci) ci.src = car.img; }
        var link = card.querySelector('a');
        if (link) link.href = '/html/dh_prod/prod_view/3586';
        prodListEl.appendChild(card);
      });
      // Replace first card (수입차) thumbnail
      var origImg = origCard.querySelector('.thumb img');
      if (origImg) origImg.src = 'https://rentalshop.site/_data/file/goodsImages/17aeef731e84ade23d0c907788c9c426.png';
      origCard.querySelectorAll('a').forEach(function(a) { a.href = '/html/dh_prod/prod_view/3586'; });
      var pager = document.querySelector('.board-pager');
      if (pager) pager.style.display = 'none';
      var hs = document.getElementById('car-hide');
      if (hs) hs.textContent = '.prod_list { opacity: 1 !important; transition: opacity 0.3s; }';
    }, 500);
    setTimeout(function() { clearInterval(importInterval); }, 30000);
  }

  // === BEST badge for top 3 products on list pages ===
  if (location.pathname.indexOf('prod_list') !== -1 && location.pathname.indexOf('7-596') === -1) {
    var bestInterval = setInterval(function() {
      var thumbs = document.querySelectorAll('.prod_list .thumb');
      if (thumbs.length === 0) return;
      var count = Math.min(3, thumbs.length);
      var done = 0;
      for (var i = 0; i < count; i++) {
        if (thumbs[i].querySelector('.best-pill')) { done++; continue; }
        var pill = document.createElement('div');
        pill.className = 'best-pill';
        pill.textContent = 'BEST';
        thumbs[i].style.position = 'relative';
        thumbs[i].appendChild(pill);
        done++;
      }
      if (done >= count) clearInterval(bestInterval);
    }, 500);
    setTimeout(function() { clearInterval(bestInterval); }, 30000);
  }

  // === 제품 리스트 가격부분 재디자인 (신혼가전 칩 스타일) ===
  // native .fee(정가) / .fee2(제휴카드 할인가=카드 적용 최종가)를 파싱 → bj-pz 블록 생성.
  // 일반(회색 칩)/제휴💳(파란 칩) 2줄 + 할인율 배지. 할인 없으면 일반만. native는 CSS로 숨김.
  // ⚠️ fee2 = '카드할인가'(제휴카드 적용 최종가), 할인액 아님. 제휴가=card, 할인율=(reg-card)/reg.
  if (true) {  // 전체 페이지 적용 (2026-07-02): 이전엔 /prod_list/ URL만 → 메인페이지 등 .prod_list .item 카드에도 적용. bjpRun은 .prod_list .item만 대상이라 카드 없는 페이지는 no-op.
    if (!document.getElementById('bj-cf-css')) {
      var bjcfStyle = document.createElement('style'); bjcfStyle.id = 'bj-cf-css';
      bjcfStyle.textContent =
        '.bj-pz .bj-cf-line{display:flex;align-items:center;justify-content:space-between;gap:8px;white-space:nowrap;overflow:hidden;line-height:1.3}' +
        '.bj-pz .bj-cf-val{display:inline-flex;align-items:center;gap:5px;white-space:nowrap;min-width:0}' +  // 우측 가격 그룹(할인율+가격)
        '.bj-pz .bj-cf-normal{font-size:15px;color:#555}' +
        '.bj-pz .bj-cf-normal b{font-weight:700;color:#333}' +
        '.bj-pz .bj-cf-deal{font-size:15px;font-weight:800;color:#0838F8;margin-top:5px}' +
        '.bj-pz .bj-cf-reward{font-size:14px;font-weight:800;color:#008a6a;margin-top:5px}' +
        '.bj-pz .bj-cf-ph{visibility:hidden}' +
        '.bj-pz .bj-cf-chip{display:inline-flex;align-items:center;justify-content:center;min-width:46px;font-size:11px;font-weight:700;border-radius:5px;padding:4px 9px;flex-shrink:0}' +
        '.bj-pz .bj-cf-normal .bj-cf-chip{color:#6b7280;background:#eceff3}' +
        '.bj-pz .bj-cf-deal .bj-cf-chip{color:#fff;background:#0838f8}' +
        '.bj-pz .bj-cf-reward .bj-cf-chip{color:#fff;background:#008a6a}' +
        '.bj-pz .bj-cf-disc{font-size:11px;font-weight:800;color:#fff;background:#d6336c;border-radius:6px;padding:4px 7px;flex-shrink:0}' +
        // 모바일: 칩(제휴💳)+할인태그(-NN%)+가격이 좁은 카드 폭을 넘쳐 가격이 잘림
        // → 폰트·gap·칩 축소로 6자리 가격도 들어가게. ≤360px(iPhone SE)는 한 단계 더 축소.
        '@media all and (max-width:640px){' +
        '.bj-pz .bj-cf-line{gap:4px}' +   // 모바일도 우측 정렬(space-between 상속), gap만 축소
        '.bj-pz .bj-cf-val{gap:2px}' +
        '.bj-pz .bj-cf-normal,.bj-pz .bj-cf-deal,.bj-pz .bj-cf-reward{font-size:11.5px;letter-spacing:-.3px}' +
        '.bj-pz .bj-cf-chip{font-size:9px;min-width:0;padding:3px 5px}' +
        // 최저 칩 폭을 제휴💳 칩과 맞춤(우측 가격 시작점 정렬) — 제휴 줄은 안 건드려 가격 잘림 무영향
        '.bj-pz .bj-cf-normal .bj-cf-chip{min-width:26px}' +
        '.bj-pz .bj-cf-disc{font-size:9px;padding:3px 4px}}' +
        '@media all and (max-width:360px){' +
        '.bj-pz .bj-cf-normal,.bj-pz .bj-cf-deal,.bj-pz .bj-cf-reward{font-size:10.5px}' +
        '.bj-pz .bj-cf-chip{font-size:8.5px}' +
        '.bj-pz .bj-cf-disc{font-size:8.5px}}';
      (document.head || document.documentElement).appendChild(bjcfStyle);
    }
    var bjpParse = function(el) {
      if (!el) return null;
      var d = el.textContent.replace(/[^0-9]/g, '');
      return d === '' ? null : parseInt(d, 10);
    };
    var bjpFmt = function(n) { return n.toLocaleString('ko-KR'); };
    var PRELOADED_PRICE_SNAPSHOT_DATE = '2026-12-10';
    var PRELOADED_PRICE_SNAPSHOT = {"ok":true,"by_model":{"CHP-1111N":{"reward":17810,"name":"엘리트 빌트인"},"CHP-1111":{"reward":17810,"name":"엘리트 빌트인"},"CHP-1112N":{"reward":17810,"name":"엘리트 빌트인"},"CHP-1112":{"reward":17810,"name":"엘리트 빌트인"},"CHP-5610N 재고 소진시 즉시 단종":{"reward":13300,"name":"아이콘 스탠드"},"CHP-5610N재고소진시즉시단종":{"reward":13300,"name":"아이콘 스탠드"},"CHP-5711L":{"reward":13310,"name":"워터스탠드2"},"CHP-5711":{"reward":13310,"name":"워터스탠드2"},"CHP-5711R":{"reward":15110,"name":"워터스탠드2"},"CHP-5730L":{"reward":13310,"name":"워터스탠드플러스"},"CHP-5730":{"reward":13310,"name":"워터스탠드플러스"},"CHP-5730R":{"reward":15110,"name":"워터스탠드플러스"},"CHP-5730N":{"reward":15110,"name":"워터스탠드플러스N"},"CHP-6340L":{"reward":17810,"name":"엘리트 정수기"},"CHP-6340":{"reward":17810,"name":"엘리트 정수기"},"CP-6340L":{"reward":16010,"name":"엘리트 정수기"},"CP-6340":{"reward":16010,"name":"엘리트 정수기"},"CHP-7211N":{"reward":15560,"name":"아이콘2.0"},"CHP-7211":{"reward":15560,"name":"아이콘2.0"},"CP-7211N":{"reward":13760,"name":"아이콘2.0"},"CP-7211":{"reward":13760,"name":"아이콘2.0"},"CHP-7220N":{"reward":16010,"name":"아이콘3.0"},"CHP-7220":{"reward":16010,"name":"아이콘3.0"},"CP-7220N":{"reward":14210,"name":"아이콘3.0"},"CP-7220":{"reward":14210,"name":"아이콘3.0"},"CHP-7212N":{"reward":16910,"name":"아이콘 프로"},"CHP-7212":{"reward":16910,"name":"아이콘 프로"},"CHPI-5820L":{"reward":38060,"name":"아이스 스탠드3.0 정수기"},"CHPI-5820":{"reward":38060,"name":"아이스 스탠드3.0 정수기"},"CHPI-5801LB":{"reward":41210,"name":"아이스 스탠드"},"CHPI-5801LW":{"reward":40310,"name":"아이스 스탠드"},"CHPI-620L":{"reward":34010,"name":"아이스 스탠드 슬림"},"CHPI-620":{"reward":34010,"name":"아이스 스탠드 슬림"},"CHPI-7430N":{"reward":28610,"name":"아이콘얼음 미니"},"CHPI-7430":{"reward":28610,"name":"아이콘얼음 미니"},"CHPI-7410N":{"reward":31310,"name":"아이콘얼음 스탠다드"},"CHPI-7410":{"reward":31310,"name":"아이콘얼음 스탠다드"},"CPI-7410N":{"reward":27710,"name":"아이콘얼음 스탠다드"},"CPI-7410":{"reward":27710,"name":"아이콘얼음 스탠다드"},"CHPI-7420N":{"reward":34010,"name":"아이콘얼음 맥스"},"CHPI-7420":{"reward":34010,"name":"아이콘얼음 맥스"},"CHPI-7400N":{"reward":30860,"name":"아이콘얼음정수기"},"CHPI-7400":{"reward":30860,"name":"아이콘얼음정수기"},"CPI-7400N":{"reward":27260,"name":"아이콘얼음정수기"},"CPI-7400":{"reward":27260,"name":"아이콘얼음정수기"},"CHPI-7511L":{"reward":28160,"name":"AIS 3.0"},"CHPI-7511":{"reward":28160,"name":"AIS 3.0"},"CPI-7511L":{"reward":24560,"name":"AIS 3.0"},"CPI-7511":{"reward":24560,"name":"AIS 3.0"},"CHPI-7521L":{"reward":26360,"name":"얼음정수기 RO"},"CHPI-7521":{"reward":26360,"name":"얼음정수기 RO"},"CPSI-8510L":{"reward":34010,"name":"AIS 3.0 스파클링"},"CPSI-8510":{"reward":34010,"name":"AIS 3.0 스파클링"},"AP-1023F":{"reward":6560,"name":"싱글파워"},"AP-1023":{"reward":6560,"name":"싱글파워"},"AP-1523D":{"reward":15110,"name":"멀티액션"},"AP-1523":{"reward":15110,"name":"멀티액션"},"AP-1623M":{"reward":17810,"name":"노블청정기"},"AP-1623":{"reward":17810,"name":"노블청정기"},"AP-2023K":{"reward":20510,"name":"노블청정기"},"AP-2023":{"reward":20510,"name":"노블청정기"},"AP-3021D":{"reward":33110,"name":"노블청정기"},"AP-3021":{"reward":33110,"name":"노블청정기"},"AP-3024H":{"reward":33110,"name":"노블청정기"},"AP-3024":{"reward":33110,"name":"노블청정기"},"AP-4025D":{"reward":36710,"name":"노블청정기"},"AP-4025":{"reward":36710,"name":"노블청정기"},"APD-1023A":{"reward":20510,"name":"듀얼클린 제습"},"APD-1023":{"reward":20510,"name":"듀얼클린 제습"},"APD-1025E":{"reward":24110,"name":"노블 제습공기청정기"},"APD-1025":{"reward":24110,"name":"노블 제습공기청정기"},"BA36-B":{"reward":6560,"name":"프라임 비데"},"BAS37-C":{"reward":11960,"name":"더블케어"},"BAS38-C":{"reward":12860,"name":"더블케어플러스"},"BAS40-A":{"reward":6560,"name":"스스로케어(일반)"},"BAS41-A":{"reward":7910,"name":"스타일케어"},"BAS49-A":{"reward":9710,"name":"슬리믹"},"MB-M05M":{"reward":69900,"name":"리클라이닝 마사지셋"},"MB-M05":{"reward":69900,"name":"리클라이닝 마사지셋"},"MB-M03M":{"reward":63100,"name":"마사지셋"},"MB-M03":{"reward":63100,"name":"마사지셋"},"MB-R05M":{"reward":63950,"name":"리클라이닝 코어셋"},"MB-R05":{"reward":63950,"name":"리클라이닝 코어셋"},"MB-R03M":{"reward":57150,"name":"코어셋"},"MB-R03":{"reward":57150,"name":"코어셋"},"MC-B02":{"reward":30410,"name":"마인플러스"},"MC-B03":{"reward":28610,"name":"마인2"},"MC-C01":{"reward":41900,"name":"페블체어"},"MC-C02AT":{"reward":46900,"name":"페블체어2"},"MC-R01":{"reward":47900,"name":"트리플체어"},"MC-R01M":{"reward":49900,"name":"트리플체어(바퀴형)"},"WI-37C90720N":{"reward":26900,"name":"WI-37C90720N"},"WI-37C90720":{"reward":26900,"name":"WI-37C90720N"},"WI-36C90620N":{"reward":29900,"name":"WI-36C90620N"},"WI-36C90620":{"reward":29900,"name":"WI-36C90620N"},"WI-36C80620N":{"reward":29900,"name":"WI-36C80620N"},"WI-36C80620":{"reward":29900,"name":"WI-36C80620N"},"WI-60C9600M":{"reward":29900,"name":"WI-60C9600M"},"WI-60C9600":{"reward":29900,"name":"WI-60C9600M"},"WI-55S90510M":{"reward":29900,"name":"WI-55S90510M"},"WI-55S90510":{"reward":29900,"name":"WI-55S90510M"},"WI-55S9P510M":{"reward":30900,"name":"WI-55S9P510M"},"WI-55S9P510":{"reward":30900,"name":"WI-55S9P510M"},"WI-70S90010M":{"reward":33900,"name":"WI-70S90010M"},"WI-70S90010":{"reward":33900,"name":"WI-70S90010M"},"WI-70S9P010M":{"reward":34900,"name":"WI-70S9P010M"},"WI-70S9P010":{"reward":34900,"name":"WI-70S9P010M"},"WI-15C7500":{"reward":63900,"name":"WI-15C7500"},"WI-60C90511M":{"reward":29900,"name":"WI-60C90511M"},"WI-60C90511":{"reward":29900,"name":"WI-60C90511M"},"WI-60C80511M":{"reward":27900,"name":"WI-60C80511M"},"WI-60C80511":{"reward":27900,"name":"WI-60C80511M"},"WI-80S9P510M":{"reward":37900,"name":"WI-80S9P510M"},"WI-80S9P510":{"reward":37900,"name":"WI-80S9P510M"},"WP-30B90620N":{"reward":23900,"name":"WP-30B90620N"},"WP-30B90620":{"reward":23900,"name":"WP-30B90620N"},"WP-60C90010M":{"reward":18900,"name":"WP-60C90010M"},"WP-60C90010":{"reward":18900,"name":"WP-60C90010M"},"WP-60C90511M":{"reward":17900,"name":"WP-60C90511M"},"WP-60C90511":{"reward":17900,"name":"WP-60C90511M"},"WP-45C90020M":{"reward":11900,"name":"WP-45C90020M"},"WP-45C90020":{"reward":11900,"name":"WP-45C90020M"},"WP-35C90010N":{"reward":11900,"name":"WP-35C90010N"},"WP-35C90010":{"reward":11900,"name":"WP-35C90010N"},"WP-46S90510M":{"reward":18900,"name":"WP-46S90510M"},"WP-46S90510":{"reward":18900,"name":"WP-46S90510M"},"WP-46S9P510M":{"reward":20900,"name":"WP-46S9P510M"},"WP-46S9P510":{"reward":20900,"name":"WP-46S9P510M"},"WP-50S90010M":{"reward":13900,"name":"WP-50S90010M"},"WP-50S90010":{"reward":12900,"name":"WP-50S90010U"},"WP-50S90010U":{"reward":12900,"name":"WP-50S90010U"},"WP-31S90010N":{"reward":20900,"name":"WP-31S90010N"},"WP-31S90010":{"reward":20900,"name":"WP-31S90010N"},"WP-45S9P010M":{"reward":22900,"name":"WP-45S9P010M"},"WP-45S9P010":{"reward":22900,"name":"WP-45S9P010M"},"WP-80S9P510M":{"reward":29900,"name":"WP-80S9P510M"},"WP-80S9P510":{"reward":29900,"name":"WP-80S9P510M"},"WP-60C80511M":{"reward":15900,"name":"WP-60C80511M"},"WP-60C80511":{"reward":15900,"name":"WP-60C80511M"},"WP-43C60000M":{"reward":9900,"name":"WP-43C60000M"},"WP-43C60000":{"reward":9900,"name":"WP-43C60000M"},"WP-40C60000M":{"reward":5900,"name":"WP-40C60000M"},"WP-40C60000":{"reward":5900,"name":"WP-40C60000M"},"WP-50C90621N":{"reward":19900,"name":"WP-50C90621N"},"WP-50C90621":{"reward":19900,"name":"WP-50C90621N"},"WP-50C80621N":{"reward":16900,"name":"WP-50C80621N"},"WP-50C80621":{"reward":16900,"name":"WP-50C80621N"},"WP-30C8460N":{"reward":37900,"name":"WP-30C8460N"},"WP-30C8460":{"reward":37900,"name":"WP-30C8460N"},"WP-46S90510N":{"reward":20900,"name":"WP-46S90510N"},"WU923A":{"reward":22900,"name":"듀얼"},"WU923":{"reward":22900,"name":"듀얼"},"CP-AMS100":{"reward":14210,"name":"직수- 데스크형"},"CP-ABS100":{"reward":12410,"name":"직수- 데스크형"},"CP-ABSC100":{"reward":13310,"name":"직수- 데스크형"},"CP-AHS100":{"reward":25010,"name":"얼음- 데스크형"},"CP-AHSC100":{"reward":25910,"name":"얼음- 데스크형"},"CP-AJS801SW":{"reward":28160,"name":"얼음 -스탠드형"},"CP-AJS821SW":{"reward":28160,"name":"얼음 -스탠드형"},"CBT-KFFS31RW":{"reward":2660,"name":"비데"},"CBT-QSB1041W":{"reward":6060,"name":"비데"},"CBT-QSB1041":{"reward":6060,"name":"비데"},"CBT-PFF31RW":{"reward":1810,"name":"비데"},"CBT-QSF1041W":{"reward":3510,"name":"비데"},"CBT-QSF1041":{"reward":3510,"name":"비데"}}}; // scripts/update-price-snapshot.mjs가 매일 최신값으로 채운다.
    var BJ_LIST_PRICE_OVERRIDES = {
      // 상세 LPT 기준 보강: 운영 리스트 원본 fee2가 0원으로 내려와 할인 라인이 숨는 핵심 정수기.
      // card = 제휴카드 적용 최종 월액, reward = 타사보상+카드 적용 최종 월액.
      '18931': { card: 0 },
      '18639': { card: 0 },
      '15644': { card: 15900, reward: 29900 },
      '33070': { card: 30900 },
      '3061': { card: 9900 },
      '20276': { card: 12900, reward: 25010 },
      '24578': { card: 15400, reward: 30860 },
      '1792': { card: 18900, reward: 34010 },
      '11303': { card: 0 },
      '18055': { card: 0, reward: 22900 },
      '35200': { card: 1900 },
      '16116': { card: 900, reward: 17810 },
      '27061': { card: 2900, reward: 19610 },
      '27062': { card: 0, reward: 16910 },
      '32099': { card: 1900, reward: 18710 },
      '32098': { card: 0, reward: 16010 },
      '32097': { card: 0, reward: 16910 },
      '32096': { card: 0, reward: 14210 }
    };
    var bjpProdNo = function(item) {
      var a = item && item.querySelector('a[href*="/prod_view/"]');
      var href = a ? (a.getAttribute('href') || '') : '';
      var m = href.match(/prod_view\/(\d+)/);
      return m ? m[1] : '';
    };
    var BJ_PRICE_MODEL_KEYS = PRELOADED_PRICE_SNAPSHOT && PRELOADED_PRICE_SNAPSHOT.by_model
      ? Object.keys(PRELOADED_PRICE_SNAPSHOT.by_model).sort(function(a, b) { return b.length - a.length; })
      : [];
    var bjpModelOverride = function(item) {
      if (!BJ_PRICE_MODEL_KEYS.length) return null;
      var text = ((item.querySelector('.brand') || {}).textContent || '') + ' ' + ((item.querySelector('.name') || {}).textContent || '');
      var hay = text.toUpperCase().replace(/\s+/g, ' ');
      for (var i = 0; i < BJ_PRICE_MODEL_KEYS.length; i++) {
        if (hay.indexOf(BJ_PRICE_MODEL_KEYS[i]) !== -1) return PRELOADED_PRICE_SNAPSHOT.by_model[BJ_PRICE_MODEL_KEYS[i]];
      }
      return null;
    };
    var bjpFormat = function(item) {
      if (item.getAttribute('data-bjp')) return;
      var fee = item.querySelector('.fee');
      var fee2 = item.querySelector('.fee2');
      if (!fee) return;
      var reg = bjpParse(fee.querySelector('.price'));
      if (reg === null) return;
      var card = fee2 ? bjpParse(fee2.querySelector('.price')) : null;
      var override = BJ_LIST_PRICE_OVERRIDES[bjpProdNo(item)] || bjpModelOverride(item);
      var hasOverrideCard = override && Object.prototype.hasOwnProperty.call(override, 'card');
      if (hasOverrideCard) card = override.card;
      if (!hasOverrideCard && fee2 && card === 0 && reg > 30000) card = reg - 30000;
      var reward = (override && Object.prototype.hasOwnProperty.call(override, 'reward')) ? override.reward : null;
      var hasNativeCardLine = !!fee2;
      var hasDisc = card !== null && card < reg && (card > 0 || hasNativeCardLine || hasOverrideCard);
      var hasReward = reward !== null && reward >= 0 && reward < reg;
      var bjpPct = hasDisc ? Math.round((reg - card) / reg * 100) : 0;
      var rewardPct = hasReward ? Math.round((reg - reward) / reg * 100) : 0;
      item.setAttribute('data-bj-disc', String(Math.max(bjpPct, rewardPct)));   // 할인높은순 정렬용
      var box = document.createElement('div');
      box.className = 'bj-pz';
      if (hasDisc) {
        var cardDiscHtml = card > 0 ? '<span class="bj-cf-disc">-' + bjpPct + '%</span>' : '';
        box.innerHTML =
          '<div class="bj-cf-line bj-cf-normal"><span class="bj-cf-chip">최저</span><span class="bj-cf-val">월 <b>' + bjpFmt(reg) + '원</b></span></div>' +
          '<div class="bj-cf-line bj-cf-deal"><span class="bj-cf-chip">제휴💳</span><span class="bj-cf-val">' + cardDiscHtml + '월 <b>' + bjpFmt(card) + '원</b></span></div>' +
          (hasReward ? '<div class="bj-cf-line bj-cf-reward"><span class="bj-cf-chip">타사보상</span><span class="bj-cf-val"><span class="bj-cf-disc">-' + rewardPct + '%</span>월 <b>' + bjpFmt(reward) + '원</b></span></div>' : '');
      } else {
        // 할인 없음: 최저만 + 높이 맞춤용 숨김 placeholder 줄
        box.innerHTML =
          '<div class="bj-cf-line bj-cf-normal"><span class="bj-cf-chip">최저</span><span class="bj-cf-val">월 <b>' + bjpFmt(reg) + '원</b></span></div>' +
          '<div class="bj-cf-line bj-cf-deal bj-cf-ph"><span class="bj-cf-chip">제휴💳</span><span class="bj-cf-val">월 <b>' + bjpFmt(reg) + '원</b></span></div>';
      }
      var anc = fee2 || fee;
      anc.parentNode.insertBefore(box, anc.nextSibling);
      var bjpNm = item.querySelector('.name');
      if (bjpNm) {
        bjpNm.style.setProperty('height', 'auto', 'important');
        var bjpLh = parseFloat(getComputedStyle(bjpNm).lineHeight);
        bjpNm.style.setProperty('min-height', (bjpLh ? Math.ceil(bjpLh * 2) : 39) + 'px', 'important');
        bjpNm.style.setProperty('max-height', 'none', 'important');
        bjpNm.style.setProperty('display', '-webkit-box', 'important');
        bjpNm.style.setProperty('-webkit-line-clamp', '2', 'important');
        bjpNm.style.setProperty('-webkit-box-orient', 'vertical', 'important');
        bjpNm.style.setProperty('overflow', 'hidden', 'important');
      }
      item.setAttribute('data-bjp', '1');
    };
    var bjpRun = function() {
      var items = document.querySelectorAll('.prod_list .item');
      for (var i = 0; i < items.length; i++) bjpFormat(items[i]);
    };
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', bjpRun);
    bjpRun();
    var bjpIv = setInterval(bjpRun, 600);
    setTimeout(function() { clearInterval(bjpIv); }, 20000);
    var bjpAttach = setInterval(function() {
      var pl = document.querySelector('.prod_list');
      if (!pl) return;
      clearInterval(bjpAttach);
      var bjpT;
      new MutationObserver(function() { clearTimeout(bjpT); bjpT = setTimeout(bjpRun, 80); }).observe(pl, { childList: true, subtree: true });
    }, 500);
    setTimeout(function() { clearInterval(bjpAttach); }, 20000);
  }

  // === 정렬 일원화: 후기순/할인높은순 + PC도 드롭다운 (모바일 네이티브 dropdown엔 옵션 추가, PC는 .odb 링크 → 드롭다운 교체) ===
  // 네이티브 orderb_fs(_m)은 인기/최근/가격만 지원. 후기수(data-bj-rvn: bj-rv)·할인율(data-bj-disc: bj-pz)은 클라이언트 재정렬.
  // 옵션 정의: [라벨, 네이티브코드|null, 클라이언트정렬 attr|null]
  if (location.pathname.indexOf('prod_list') !== -1) {
    var BJ_SORTS = [
      ['인기순', '', null], ['최근등록순', 'new', null], ['가격높은순', 'hi', null], ['가격낮은순', 'lw', null],
      ['후기순', null, 'data-bj-rvn'], ['할인높은순', null, 'data-bj-disc']
    ];
    var bjClientSort = function(attr) {
      var list = document.querySelector('.prod_list'); if (!list) return;
      var items = Array.prototype.slice.call(list.querySelectorAll('.item'));
      items.sort(function(a, b) { return (parseFloat(b.getAttribute(attr)) || 0) - (parseFloat(a.getAttribute(attr)) || 0); });
      items.forEach(function(it) { list.appendChild(it); });
    };
    var bjNativeSort = function(code) {  // 뷰포트에 맞는 폼으로 AJAX 정렬
      try {
        if (window.innerWidth > 767 && typeof window.orderb_fs === 'function') window.orderb_fs(code);
        else if (typeof window.orderb_fs_m === 'function') window.orderb_fs_m(code);
        else if (typeof window.orderb_fs === 'function') window.orderb_fs(code);
      } catch (e) {}
    };
    var bjDoSort = function(opt) { if (opt[1] !== null) bjNativeSort(opt[1]); else bjClientSort(opt[2]); };

    // (1) 모바일 네이티브 드롭다운(.sort__list)에 후기순/할인높은순 추가
    var bjAddMobileOpts = function() {
      var ul = document.querySelector('.sort__list');
      if (!ul || ul.querySelector('.bj-sort-extra')) return;
      [['후기순', 'data-bj-rvn'], ['할인높은순', 'data-bj-disc']].forEach(function(o) {
        var li = document.createElement('li');
        li.className = 'bj-sort-extra';
        li.textContent = o[0];
        li.addEventListener('click', function(e) {
          e.stopPropagation();
          bjClientSort(o[1]);
          try { if (window.jQuery) window.jQuery('.sort__list').slideUp(200); } catch (e2) {}
          var tit = document.querySelector('.sort__tit'); if (tit) tit.textContent = o[0];
        });
        ul.appendChild(li);
      });
    };

    // (2) PC: .odb 링크 → 커스텀 드롭다운(bj-sortdd) 교체
    var bjBuildPcDropdown = function() {
      var selbtn = document.querySelector('.selbtn');
      if (!selbtn || document.querySelector('.bj-sortdd')) return;
      selbtn.style.display = 'none';  // 기존 링크 행 숨김
      var dd = document.createElement('div');
      dd.className = 'bj-sortdd';
      var tit = document.createElement('div'); tit.className = 'bj-sortdd__tit'; tit.textContent = '인기순';
      var list = document.createElement('ul'); list.className = 'bj-sortdd__list';
      BJ_SORTS.forEach(function(opt, idx) {
        var li = document.createElement('li'); li.textContent = opt[0]; if (idx === 0) li.className = 'on';
        li.addEventListener('click', function(e) {
          e.stopPropagation();
          bjDoSort(opt);
          tit.textContent = opt[0];
          Array.prototype.forEach.call(list.children, function(c) { c.className = ''; });
          li.className = 'on';
          dd.classList.remove('on');
        });
        list.appendChild(li);
      });
      tit.addEventListener('click', function(e) { e.stopPropagation(); dd.classList.toggle('on'); });
      document.addEventListener('click', function() { dd.classList.remove('on'); });
      dd.appendChild(tit); dd.appendChild(list);
      selbtn.parentNode.insertBefore(dd, selbtn.nextSibling);
    };

    var bjSortStyle = document.createElement('style'); bjSortStyle.id = 'bj-sortdd-css';
    bjSortStyle.textContent =
      '#bj-rv-sort{display:none !important}' +  // 구 정렬 바 제거(일원화)
      ".bj-sortdd{position:relative;display:inline-block;font-family:'Pretendard',sans-serif;z-index:6;vertical-align:middle}" +
      '.bj-sortdd__tit{cursor:pointer;font-size:14px;font-weight:600;color:#333;padding:9px 30px 9px 15px;border:1px solid #e0e3e8;border-radius:8px;background:#fff;position:relative;white-space:nowrap;min-width:104px}' +
      ".bj-sortdd__tit::after{content:'';position:absolute;right:13px;top:50%;width:7px;height:7px;border-right:1.5px solid #999;border-bottom:1.5px solid #999;transform:translateY(-70%) rotate(45deg)}" +
      '.bj-sortdd__list{position:absolute;right:0;top:calc(100% + 5px);background:#fff;border:1px solid #e0e3e8;border-radius:8px;box-shadow:0 8px 24px rgba(0,0,0,.12);list-style:none;margin:0;padding:5px;min-width:150px;display:none}' +
      '.bj-sortdd.on .bj-sortdd__list{display:block}' +
      '.bj-sortdd__list li{padding:10px 13px;font-size:13.5px;color:#444;cursor:pointer;border-radius:6px;white-space:nowrap}' +
      '.bj-sortdd__list li:hover{background:#eef2ff;color:#0838f8}' +
      '.bj-sortdd__list li.on{color:#0838f8;font-weight:700}' +
      '@media all and (max-width:767px){.bj-sortdd{display:none !important}}';  // 모바일은 네이티브 드롭다운 사용
    (document.head || document.documentElement).appendChild(bjSortStyle);

    var bjSortApply = function() { bjAddMobileOpts(); bjBuildPcDropdown(); };
    bjSortApply();
    var bjSortIv = setInterval(bjSortApply, 400);
    setTimeout(function() { clearInterval(bjSortIv); }, 20000);
  }

  // === 정수기 인기순 보정: 운영 추천 핵심 모델을 기본 인기순 상단에 고정 ===
  // native 인기순이 후기 수집/상품명 갱신 타이밍에 흔들릴 수 있어, /prod_list/1-8의 기본 인기순에서만
  // 대표 정수기 라인을 상단으로 올린다. 사용자가 최근/가격/후기순을 고르면 건드리지 않는다.
  if (location.pathname.indexOf('prod_list/1-8') !== -1) {
    var BJ_WATER_POPULAR_PRODNO = [
      '32099','32098','32097','32096', // 1. 코웨이 아이콘3 CP/CHP-7220N
      '27061','27062',                 // 2. 코웨이 아이콘프로 CHP-7212N
      '20276','20277',                 // 6~7. 쿠쿠 제로100 슬림 얼음 CP-AHS100
      '18055','18056',                 // 8. LG전자 정수기 듀얼 오브제 냉온정 WU923
      '33906','33907',                 // 코웨이 아이콘2 CHP-7211N
      '27279','33362','27282','33361', // LG 맞춤출수 WD523 계열
      '30672','30674',                 // SK 초소형 플러스 WPU-JAC115
      '30530','30531',                 // SK 원코크 플러스 WPU-IAC425
      '28309','28310',                 // 코웨이 아이콘 얼음 미니 CHPI-7430N
      '28247','28248','28249','28250', // 코웨이 아이콘 얼음 스탠다드 CHPI/CPI-7410N
      '33059','33060',                 // SK 메가 아이스 WPU-IAC506
      '14415','14416','14417',         // 삼성 비스포크 언더싱크 RWP54421
      '18139',                         // LG 듀얼 빌트인/SYS 라인 WU823AS
      '11259','11260',                 // 쿠쿠 STEAM 100 CP-ABS100
      '24578','24579','24580'          // 코웨이 아이콘 V2 얼음냉온정수기 CHPI-7400N_V2 — 리스트 마지막
    ];
    var BJ_WATER_POPULAR_RANK = {};
    BJ_WATER_POPULAR_PRODNO.forEach(function(no, idx){ BJ_WATER_POPULAR_RANK[no] = idx + 1; });
    var bjWaterProdNo = function(item) {
      var a = item && item.querySelector('a[href*="/prod_view/"]');
      var href = a ? (a.getAttribute('href') || '') : '';
      var m = href.match(/prod_view\/(\d+)/);
      return m ? m[1] : '';
    };
    var bjWaterHasProd = function(list, prodNos) {
      for (var i=0; i<prodNos.length; i++) {
        if (list.querySelector('a[href*="/prod_view/'+prodNos[i]+'"]')) return true;
      }
      return false;
    };
    var bjWaterCard = function(d) {
      var item = document.createElement('div');
      item.className = 'item bj-water-priority-card';
      item.innerHTML =
        '<div class="box"><a href="/html/dh_prod/prod_view/'+d.no+'" target="_self">' +
        '<div class="thumb"><img src="'+d.img+'" alt="'+d.name+'"></div>' +
        '<div class="txt"><div class="txt__cate"><p style="display:none;">&nbsp;</p><p style="display:none;">&nbsp;</p><p style="display:none;">&nbsp;</p></div>' +
        '<p class="brand">'+d.brand+'</p><p class="name">'+d.name+'</p></div>' +
        '<div class="fee"><span class="label">월 렌탈료</span><p class="price sale"><strong>'+d.fee+'</strong>원</p></div>' +
        '<div class="fee2"><span class="label">제휴카드 할인</span><p class="price sale"><strong>'+d.cardFee+'</strong>원</p></div>' +
        '</a></div>';
      return item;
    };
    var bjEnsureWaterPriorityCards = function() {
      var list = document.querySelector('.prod_list'); if (!list) return;
      if (!bjIsNativePopular()) return;
      if (!bjWaterHasProd(list, ['32099','32098','32097','32096'])) {
        list.appendChild(bjWaterCard({
          no:'32099',
          brand:'CHP-7220N 반값할인',
          name:'코웨이 아이콘3 아이콘 3.0 냉온정수기',
          img:'https://rentalshop.site/_data/file/goodsImages/ab9345e2cea9608a46ad0538a6370329.png',
          fee:'31,900',
          cardFee:'1,900'
        }));
      }
    };
    var bjIsNativePopular = function() {
      var pc = document.querySelector('.bj-sortdd__tit');
      var mo = document.querySelector('.sort__tit');
      var txt = ((pc && pc.textContent) || (mo && mo.textContent) || '인기순').trim();
      return !txt || txt.indexOf('인기') !== -1;
    };
    var bjWaterPopularSort = function() {
      if (!bjIsNativePopular()) return;
      var list = document.querySelector('.prod_list'); if (!list) return;
      bjEnsureWaterPriorityCards();
      var items = Array.prototype.slice.call(list.querySelectorAll('.item'));
      if (!items.length) return;
      var moved = false;
      items.forEach(function(it, i){
        if (!it.getAttribute('data-bj-native-order')) it.setAttribute('data-bj-native-order', String(i + 1));
      });
      items.sort(function(a, b){
        var ra = BJ_WATER_POPULAR_RANK[bjWaterProdNo(a)] || 9999;
        var rb = BJ_WATER_POPULAR_RANK[bjWaterProdNo(b)] || 9999;
        if (ra !== rb) return ra - rb;
        return (+a.getAttribute('data-bj-native-order') || 0) - (+b.getAttribute('data-bj-native-order') || 0);
      });
      items.forEach(function(it, idx){
        if (it.parentNode === list && list.children[idx] !== it) moved = true;
      });
      if (!moved) return;
      items.forEach(function(it){ list.appendChild(it); });
      if (moved) list.setAttribute('data-bj-water-popular', '1');
    };
    bjWaterPopularSort();
    var bjWaterIv = setInterval(bjWaterPopularSort, 500);
    setTimeout(function(){ clearInterval(bjWaterIv); }, 20000);
    var bjWaterAttach = setInterval(function(){
      var list = document.querySelector('.prod_list'); if (!list) return;
      clearInterval(bjWaterAttach);
      var t;
      new MutationObserver(function(){ clearTimeout(t); t = setTimeout(bjWaterPopularSort, 120); })
        .observe(list, { childList: true });
    }, 500);
    setTimeout(function(){ clearInterval(bjWaterAttach); }, 20000);
  }

  // === 검색 결과 보강: 아이콘3/CP-7220N 키워드가 네이티브 검색에서 누락될 때 핵심 상품 노출 ===
  // 빌리조 원본 검색은 displayName/AI 카드 alias 일부를 검색 인덱스로 보지 못해,
  // 실제 판매 가능한 코웨이 아이콘3 CP/CHP-7220N 상품이 "아이콘3" 검색에서 빠질 수 있다.
  if (location.pathname.indexOf('/html/dh/search_result') !== -1) {
    var bjIcon3SearchQuery = (function() {
      try {
        return (new URLSearchParams(location.search || '')).get('search_value') || '';
      } catch (e) {
        var m = (location.search || '').match(/[?&]search_value=([^&]+)/);
        return m ? decodeURIComponent(m[1].replace(/\+/g, ' ')) : '';
      }
    })();
    var bjIcon3Needle = String(bjIcon3SearchQuery || '').toUpperCase().replace(/\s+/g, '');
    var bjIsIcon3Search = /아이콘3|아이콘3\.0|ICON3|ICON3\.0|CP-?7220N?|CHP-?7220N?/.test(bjIcon3Needle);
    var bjIcon3Products = [
      {
        no:'32097',
        brand:'CP-7220N 방문관리 반값할인',
        name:'코웨이 아이콘3 아이콘 3.0 냉정수기',
        img:'https://rentalshop.site/_data/file/goodsImages/ab9345e2cea9608a46ad0538a6370329.png',
        fee:'31,900',
        cardFee:'0'
      },
      {
        no:'32096',
        brand:'CP-7220N 자가관리 반값할인',
        name:'코웨이 아이콘3 아이콘 3.0 냉정수기',
        img:'https://rentalshop.site/_data/file/goodsImages/ab9345e2cea9608a46ad0538a6370329.png',
        fee:'30,900',
        cardFee:'0'
      },
      {
        no:'32099',
        brand:'CHP-7220N 방문관리 반값할인',
        name:'코웨이 아이콘3 아이콘 3.0 냉온정수기',
        img:'https://rentalshop.site/_data/file/goodsImages/ab9345e2cea9608a46ad0538a6370329.png',
        fee:'31,900',
        cardFee:'1,900'
      },
      {
        no:'32098',
        brand:'CHP-7220N 자가관리 반값할인',
        name:'코웨이 아이콘3 아이콘 3.0 냉온정수기',
        img:'https://rentalshop.site/_data/file/goodsImages/5631010cfd5be3f421ba2bb7dcf63cf3.gif',
        fee:'30,900',
        cardFee:'0'
      }
    ];
    var bjIcon3Card = function(d) {
      var item = document.createElement('div');
      item.className = 'item bj-search-icon3-card';
      item.innerHTML =
        '<div class="box"><a href="/html/dh_prod/prod_view/'+d.no+'" target="_self">' +
        '<div class="thumb"><img src="'+d.img+'" alt="'+d.name+'"></div>' +
        '<div class="txt"><div class="txt__cate"><p style="display:none;">&nbsp;</p><p style="display:none;">&nbsp;</p><p style="display:none;">&nbsp;</p></div>' +
        '<p class="brand">'+d.brand+'</p><p class="name">'+d.name+'</p></div>' +
        '<div class="fee"><span class="label">월 렌탈료</span><p class="price sale"><strong>'+d.fee+'</strong>원</p></div>' +
        '<div class="fee2"><span class="label">제휴카드 할인</span><p class="price sale"><strong>'+d.cardFee+'</strong>원</p></div>' +
        '</a></div>';
      return item;
    };
    var bjIcon3EnsureList = function() {
      var list = document.querySelector('.prod_list');
      if (list) return list;
      var host = document.querySelector('.prod_list_wrap') || document.querySelector('.sub_content') || document.querySelector('#container .wide-inner') || document.querySelector('#container') || document.body;
      if (!host) return null;
      list = document.createElement('div');
      list.className = 'prod_list bj-search-icon3-list';
      host.appendChild(list);
      return list;
    };
    var bjIcon3SearchFix = function() {
      if (!bjIsIcon3Search) return;
      var list = bjIcon3EnsureList();
      if (!list) return;
      var inserted = false;
      for (var i = bjIcon3Products.length - 1; i >= 0; i--) {
        var d = bjIcon3Products[i];
        if (list.querySelector('a[href*="/prod_view/'+d.no+'"]')) continue;
        list.insertBefore(bjIcon3Card(d), list.firstChild);
        inserted = true;
      }
      if (inserted) {
        list.setAttribute('data-bj-icon3-search-fixed', '1');
        document.dispatchEvent(new CustomEvent('bj:native-cards-inserted'));
      }
    };
    bjIcon3SearchFix();
    var bjIcon3Iv = setInterval(bjIcon3SearchFix, 500);
    setTimeout(function(){ clearInterval(bjIcon3Iv); }, 12000);
  }

  // === 카테고리 탭(.prod_list__cate) 순서 재배치 ===
  // 목표: 정수기·에어컨 유지 + 제습기/가습기·로봇청소기·비데를 공기청정기 뒤로 전진. 나머지는 원래 상대순서 유지.
  if (location.pathname.indexOf('prod_list') !== -1) {
    var BJ_CAT_ORDER = ['1-8', '1-87', '1-6', '1-203', '1-374', '1-9', '1-1232', '1-7', '1-532', '1-1296'];
    var bjReorderCats = function() {
      var ul = document.querySelector('.prod_list__cate');
      if (!ul || ul.getAttribute('data-bj-catorder')) return;
      var lis = Array.prototype.slice.call(ul.querySelectorAll('li'));
      if (lis.length < 2) return;
      var keyOf = function(li) { var m = (li.getAttribute('onclick') || '').match(/prod_list\/(\d+-\d+)/); return m ? m[1] : ''; };
      lis.sort(function(a, b) {
        var ia = BJ_CAT_ORDER.indexOf(keyOf(a)), ib = BJ_CAT_ORDER.indexOf(keyOf(b));
        if (ia === -1) ia = 999; if (ib === -1) ib = 999;
        return ia - ib;
      });
      lis.forEach(function(li) { ul.appendChild(li); });
      ul.setAttribute('data-bj-catorder', '1');
    };
    bjReorderCats();
    var bjCatIv = setInterval(bjReorderCats, 400);
    setTimeout(function() { clearInterval(bjCatIv); }, 15000);
  }

  // === Global: replace old 기타 국산차 yellow banner with black banner ===
  var gukBannerIds = ['f20a1005c32b110f132da6be0e8ad69e', '7cd7b51b4f8969361aa9b123640176e0', '252b9d5312002f1a50fe6532d4c17eba'];
  var newBanner = 'https://rentalshop.site/_data/file/goodsImages/17aeef731e84ade23d0c907788c9c426.png';
  document.querySelectorAll('img').forEach(function(img) {
    gukBannerIds.forEach(function(id) { if (img.src.indexOf(id) !== -1) img.src = newBanner; });
  });

  // === 기타 국산차 detail page: match thumbnail ===
  if (location.pathname.indexOf('prod_view/2509') !== -1) {
    var gukImg = 'https://rentalshop.site/_data/file/goodsImages/17aeef731e84ade23d0c907788c9c426.png';
    var gukInterval = setInterval(function() {
      var bigImg = document.querySelector('.prod_img_big img');
      if (!bigImg) return;
      clearInterval(gukInterval);
      document.querySelectorAll('img').forEach(function(img) {
        if (img.src.indexOf('goodsImages') !== -1 && img.closest('.prod_img')) img.src = gukImg;
        if (img.src.indexOf('goodsImages') !== -1 && img.closest('.slick-slide')) img.src = gukImg;
      });
      // Rename all 기타 국산차 → 국산차, thin text → 차종 선택 가능
      document.title = document.title.replace('기타 국산차', '국산차');
      var nameB = document.querySelector('.prod_name b');
      if (nameB) nameB.textContent = '국산차';
      document.querySelectorAll('.model_name small').forEach(function(el) { el.textContent = '전 차종 선택 가능'; });
      var fixTit = document.querySelector('.fix_tit');
      if (fixTit && fixTit.textContent.indexOf('국산차') !== -1) fixTit.textContent = '국산차';
      var fixM = document.querySelector('.prod_fix_m .title');
      if (fixM && fixM.textContent.indexOf('국산차') !== -1) fixM.textContent = '차량렌트서비스 - 국산차';
      document.querySelectorAll('td').forEach(function(el) {
        if (el.textContent.trim() === '기타국산차' || el.textContent.trim() === '기타 국산차') el.textContent = '국산차';
      });
      // img_wrap 유지 (아래 긴 배너)
      var ih = document.getElementById('img-hide');
      if (ih) ih.textContent = '.prod_img_big img, .prod_img_small img, .slick-slide img, .prod_name b, .model_name small, .fix_tit, .prod_fix_m .title { opacity: 1 !important; transition: opacity 0.3s; }';
    }, 300);
    setTimeout(function() { clearInterval(gukInterval); var ih = document.getElementById('img-hide'); if (ih) ih.remove(); }, 15000);
  }

  // === Order page: 차량 주문일 때만 고객메모 → 희망 차량 (정수기·가전 등은 native '고객메모' 유지) ===
  if (location.pathname.indexOf('dh_order/rental') !== -1) {
    // 주문 상품 카테고리 판별 — 상품 셀(.cart-list td.prod)의 상품명/브랜드로 차량 여부 결정
    // (차량: brand="차량렌트서비스", name="국산차/수입차/캐스퍼…" / 가전: brand="코웨이/LG…")
    var VEHICLE_RE = /차량렌트|차량렌탈|국산차|수입차|캐스퍼|신차|중고차|렌트카|렌터카/;
    var memoLabel = document.querySelector('label[for="du-msg"]');
    var memoArea = document.getElementById('tx_content');
    var isVehicleOrder = false;
    document.querySelectorAll('.cart-list td.prod, td.prod').forEach(function(td) {
      var nm = (td.querySelector('.name') || {}).textContent || '';
      var br = (td.querySelector('.brand') || {}).textContent || '';
      if (VEHICLE_RE.test(nm) || VEHICLE_RE.test(br)) isVehicleOrder = true;
    });
    if (isVehicleOrder) {
      if (memoLabel) memoLabel.textContent = '희망 차량';
      if (memoArea) memoArea.placeholder = '원하시는 차량의 브랜드, 모델명, 연식을 적어주세요. (예: 현대 팰리세이드 2025년식)';
      // 기타 국산차 → 국산차
      document.querySelectorAll('td, th, a, span, p, b, strong').forEach(function(el) {
        if (el.childNodes.length === 1 && el.childNodes[0].nodeType === 3 && el.textContent.indexOf('기타 국산차') !== -1) {
          el.textContent = el.textContent.replace('기타 국산차', '국산차');
        }
      });
    } else {
      // 차량 외(정수기·가전 등): native '고객메모' 라벨 유지, 안내 placeholder 확장
      // (계좌정보·카드결제 안내 추가 — 2026-06-08 사용자 요청. 카드번호 직접 수집은
      //  여전법/PCI상 금지 → '카드결제' 기재 시 담당자가 안전 채널로 접수 안내)
      if (memoArea) {
        memoArea.placeholder =
          '[사은품 지급 안내]\n' +
          "이전 단계에서 안내받으신 '사은품 코드'가 자동으로 입력되어 있어요.\n\n" +
          '[필수 확인 및 기재 항목]\n' +
          '1. 설치 희망일, 희망 색상, 기타 요청사항을 자유롭게 적어주세요.\n' +
          '2. 사은품 수령 및 렌탈료 결제에 필요한 고객님 명의의 계좌정보를 적어주세요.\n' +
          "3. 제휴카드나 카드결제를 원하시면 '카드결제'와 카드명을 함께 적어주세요. 담당자가 접수 방법을 안내드릴게요.\n" +
          '(카드 결제를 원하셔도 접수 신청을 위해 2번 계좌정보는 함께 필요합니다.)';
      }
    }

    // 개인정보 동의 — 계좌번호 수집 항목·목적 명시 (메모란 계좌 수집의 동의 범위 정합,
    // 개인정보보호법 제15조). native 문구의 오탈자(개인식 별정보/성 명/연락처.주소)도 정리.
    document.querySelectorAll('.oq-terms').forEach(function(box){
      box.querySelectorAll('p').forEach(function(para){
        var t = para.textContent || '';
        if (t.indexOf('개인식') !== -1 && t.indexOf('계좌') === -1) {
          para.textContent = '개인식별정보(성명, 연락처, 주소), 계좌번호(고객 명의 — 렌탈료 결제 및 사은품 지급 목적)';
        } else if (t.indexOf('렌탈상담 관련 제안 접수 및 상담') !== -1 && t.indexOf('사은품') === -1) {
          para.textContent = '렌탈상담 관련 제안 접수 및 상담, 렌탈료 결제(자동이체 신청 안내) 및 사은품 지급';
        }
      });
    });
  }

  // === 수입차 detail page: image + thin font ===
  if (location.pathname.indexOf('prod_view/3586') !== -1) {
    var impDetailInterval = setInterval(function() {
      var bigImg = document.querySelector('.prod_img_big img');
      if (!bigImg) return;
      clearInterval(impDetailInterval);
      document.querySelectorAll('.model_name small').forEach(function(el) { el.textContent = '전 차종 선택 가능'; });
      document.querySelectorAll('.prod_img img').forEach(function(img) {
        if (img.src.indexOf('goodsImages') !== -1) img.src = newBanner;
      });
      document.querySelectorAll('.slick-slide img').forEach(function(img) {
        if (img.src.indexOf('goodsImages') !== -1) img.src = newBanner;
      });
    }, 300);
    setTimeout(function() { clearInterval(impDetailInterval); }, 15000);
  }

  // === 캐스퍼 detail page: remove EV references ===
  if (location.pathname.indexOf('prod_view/23613') !== -1) {
    var casperInterval = setInterval(function() {
      var nameB = document.querySelector('.prod_name b');
      if (!nameB) return;
      clearInterval(casperInterval);
      nameB.textContent = '현대자동차 캐스퍼';
      var modelSmall = document.querySelector('.model_name small');
      if (modelSmall) modelSmall.textContent = '캐스퍼 인스퍼레이션';
      document.title = document.title.replace('캐스퍼EV (EV) 전기차', '캐스퍼 인스퍼레이션');
      // Replace product image with addon thumbnail
      var casperImg = 'https://rentalshop.site/_data/file/goodsImages/b3fb834e9ecd833593e67c816ad8d0ec.jpg';
      document.querySelectorAll('.prod_img img').forEach(function(img) {
        if (img.src.indexOf('goodsImages') !== -1) img.src = casperImg;
      });
    }, 300);
    setTimeout(function() { clearInterval(casperInterval); }, 15000);
  }

  // === Live Price Table (product detail pages only, skip 신차렌트 products) ===
  // Reorder 인기 카테고리: 정수기, 공기청정기, 에어컨 first
  var priorityOrder = ['정수기', '공기청정기', '에어컨'];
  document.querySelectorAll('ul.new-mc__list').forEach(function(ul) {
    var items = Array.from(ul.children);
    var priority = [];
    var rest = [];
    priorityOrder.forEach(function(name) {
      items.forEach(function(li) {
        if (li.textContent.trim() === name && priority.indexOf(li) === -1) priority.push(li);
      });
    });
    items.forEach(function(li) { if (priority.indexOf(li) === -1) rest.push(li); });
    priority.concat(rest).forEach(function(li) { ul.appendChild(li); });
  });

  var carProdIds = ['2509','23613','2493','2337','9213','2345'];
  var isCarProd = carProdIds.some(function(id) { return location.pathname.indexOf('prod_view/' + id) !== -1; });
  if (location.pathname.indexOf('prod_view') !== -1 && !isCarProd) {
    // Only show price table for 정수기 products
    var prodNameEl = document.querySelector('.prod_name b');
    var prodNameText = prodNameEl ? prodNameEl.textContent : '';
    var isJeongsugi = prodNameText.indexOf('정수기') !== -1;
    var isLGsub = false;
    document.querySelectorAll('.month_box').forEach(function(mb) { if ((mb.getAttribute('data-supname')||'').indexOf('LG구독') !== -1) isLGsub = true; });
    if (!isJeongsugi || isLGsub) { /* skip price table for non-정수기 or LG구독 */ }
    else {
    var modelEl = document.querySelector('.model_name small');
    if (modelEl) {
      var fullModelText = modelEl.textContent.trim();
      var firstWord = fullModelText.split(' ')[0];
      var isModelCode = /[A-Z].*[0-9]/.test(firstWord) || /[0-9].*[A-Z]/.test(firstWord);
      var siteName = fullModelText;

      // Only hide the specific pricing table image (3192f27b)
      document.querySelectorAll('.img_wrap img').forEach(function(img) {
        if (img.src.indexOf('3192f27b') !== -1) img.style.display = 'none';
      });

      var targetImg = null;
      document.querySelectorAll('.img_wrap img').forEach(function(img) {
        if (img.src.indexOf('3192f27b') !== -1) targetImg = img;
      });

      // Create table container
      var tw = document.createElement('div');
      tw.id = 'livePriceTable';
      tw.innerHTML = '<div style="max-width:1100px;margin:20px auto;background:#fff;border-radius:12px;overflow:hidden;box-shadow:0 2px 12px rgba(0,0,0,0.08)"><div id="lptTitle" style="background:#0838f8;color:#fff;text-align:center;padding:14px 20px;font-size:15px;font-weight:700;border-bottom:1px solid #eee">실시간 가격 확인중...</div><table id="lptTable" style="width:100%;border-collapse:collapse;font-size:13px"><thead><tr><th data-col="0" style="background:#0838f8;color:#fff;padding:12px 8px;text-align:center;font-weight:600;border-right:1px solid #eee">관리유형</th><th data-col="1" style="background:#0838f8;color:#fff;padding:12px 8px;text-align:center;font-weight:600;border-right:1px solid #eee">약정기간</th><th data-col="2" style="background:#0838f8;color:#fff;padding:12px 8px;text-align:center;font-weight:600;border-right:1px solid #eee">관리주기</th><th data-col="3" style="background:#0838f8;color:#fff;padding:12px 8px;text-align:center;font-weight:600;border-right:1px solid #eee">프로모션</th><th data-col="4" style="background:#0838f8;color:#fff;padding:12px 8px;text-align:center;font-weight:600;border-right:1px solid #eee">이달의 할인가</th><th data-col="5" style="background:#0838f8;color:#fff;padding:12px 8px;text-align:center;font-weight:600">최종 할인가</th></tr></thead><tbody id="lptBody"><tr><td colspan="6" style="text-align:center;padding:30px;color:#999">실시간 가격 확인중...</td></tr></tbody></table></div>';

      // Insert where the old image was
      if (targetImg) {
        targetImg.parentNode.insertBefore(tw, targetImg);
      } else {
        var iw = document.querySelector('.img_wrap');
        if (iw) iw.parentElement.insertBefore(tw, iw);
      }

      // Fetch mapping sheet first, then price data
      var MAP_URL='https://docs.google.com/spreadsheets/d/e/2PACX-1vSkILMb-8t9BG6u4HWbJ9yeVTxhFU-puHsoiJi2tGEJUMZt7ddmXvwDXnM7HC0UGQ/pub?gid=2102926561&single=true&output=csv';
      var PRICE_URL='https://docs.google.com/spreadsheets/d/e/2PACX-1vSkILMb-8t9BG6u4HWbJ9yeVTxhFU-puHsoiJi2tGEJUMZt7ddmXvwDXnM7HC0UGQ/pub?gid=644793625&single=true&output=csv';
      var CHUNGHO_URL='https://docs.google.com/spreadsheets/d/e/2PACX-1vSkILMb-8t9BG6u4HWbJ9yeVTxhFU-puHsoiJi2tGEJUMZt7ddmXvwDXnM7HC0UGQ/pub?gid=872567753&single=true&output=csv';
      var LG_URL='https://docs.google.com/spreadsheets/d/e/2PACX-1vSkILMb-8t9BG6u4HWbJ9yeVTxhFU-puHsoiJi2tGEJUMZt7ddmXvwDXnM7HC0UGQ/pub?gid=940661926&single=true&output=csv';
      var CUKU_URL='https://docs.google.com/spreadsheets/d/e/2PACX-1vSkILMb-8t9BG6u4HWbJ9yeVTxhFU-puHsoiJi2tGEJUMZt7ddmXvwDXnM7HC0UGQ/pub?gid=713090459&single=true&output=csv';
      var CUMING_URL='https://docs.google.com/spreadsheets/d/e/2PACX-1vSkILMb-8t9BG6u4HWbJ9yeVTxhFU-puHsoiJi2tGEJUMZt7ddmXvwDXnM7HC0UGQ/pub?gid=1642392826&single=true&output=csv';
      var SK_URL='https://docs.google.com/spreadsheets/d/e/2PACX-1vSkILMb-8t9BG6u4HWbJ9yeVTxhFU-puHsoiJi2tGEJUMZt7ddmXvwDXnM7HC0UGQ/pub?gid=72673581&single=true&output=csv';
      var LUHENS_URL='https://docs.google.com/spreadsheets/d/e/2PACX-1vSkILMb-8t9BG6u4HWbJ9yeVTxhFU-puHsoiJi2tGEJUMZt7ddmXvwDXnM7HC0UGQ/pub?gid=1353739758&single=true&output=csv';

      function parseCSVSimple(text){
        var rows=[],cur=[],fld='',inQ=false;
        for(var i=0;i<text.length;i++){
          var c=text.charAt(i);
          if(c==='"'){if(inQ&&text.charAt(i+1)==='"'){fld+='"';i++}else{inQ=!inQ}}
          else if(c===','&&!inQ){cur.push(fld.trim());fld=''}
          else if(c.charCodeAt(0)===10&&!inQ){cur.push(fld.trim());rows.push(cur);cur=[];fld=''}
          else if(c.charCodeAt(0)!==13){fld+=c}
        }
        if(fld||cur.length){cur.push(fld.trim());rows.push(cur)}
        return rows;
      }

      // Step 1: Fetch mapping
      fetch(MAP_URL).then(function(r){return r.text()}).then(function(mapText){
        var mapRows=parseCSVSimple(mapText);
        var modelText='';

        // Always try mapping first
        for(var mi=1;mi<mapRows.length;mi++){
          if(mapRows[mi][0]&&siteName.indexOf(mapRows[mi][0])!==-1){
            modelText=mapRows[mi][1];break;
          }
          if(mapRows[mi][0]&&mapRows[mi][0].indexOf(siteName)!==-1){
            modelText=mapRows[mi][1];break;
          }
        }
        // If no mapping found, use model code
        if(!modelText&&isModelCode){modelText=firstWord.replace(/_[가-힣0-9].*/,'')}
        if(!modelText){var fb=[['아이콘 냉온정수기 2.0','CHP-7211N'],['아이콘 냉정수기 2.0','CP-7211N']];for(var fi=0;fi<fb.length;fi++){if(siteName.indexOf(fb[fi][0])!==-1){modelText=fb[fi][1];break}}}

        if(!modelText){
          document.getElementById('livePriceTable').classList.add('lpt-empty');
          return;
        }

        // Step 2: Fetch price data (코웨이 + 청호나이스)
        return Promise.all([fetch(PRICE_URL).then(function(r){return r.text()}),fetch(CHUNGHO_URL).then(function(r){return r.text()}),fetch(LG_URL).then(function(r){return r.text()}),fetch(CUKU_URL).then(function(r){return r.text()}),fetch(CUMING_URL).then(function(r){return r.text()}),fetch(SK_URL).then(function(r){return r.text()}),fetch(LUHENS_URL).then(function(r){return r.text()})]).then(function(results){
        var NL=String.fromCharCode(10);var text=results.join(NL);
        var rows=parseCSVSimple(text);

        var hIdx=-1;
        for(var j=0;j<rows.length;j++){if(rows[j][0]==='제품군'){hIdx=j;break}}
        if(hIdx===-1){document.getElementById('livePriceTable').classList.add('lpt-empty');return}

        var cm='',cmk='',fil=[];
        for(var k=hIdx+1;k<rows.length;k++){
          var r=rows[k];if(!r||r.length<10||!r[3])continue;
          if(r[2])cm=r[2];if(r[1])cmk=r[1];
          var cmU=cm.toUpperCase(),mtU=modelText.toUpperCase();
          var exact=cmU.indexOf(mtU)!==-1||mtU.indexOf(cmU)!==-1;
          if(!exact){var cmB=cmU.replace(/[(/].*/,''),mtB=mtU.replace(/[(/].*/,'');if(cmB!==mtB)continue;}
          var cy=r[6]||'',pm=(r[4]||'').trim();
          var dP=parseFloat((r[8]||'').replace(/[^0-9.-]/g,''))||0;
          var tP=parseFloat((r[9]||'').replace(/[^0-9.-]/g,''))||0;
          var nP=parseFloat((r[7]||'').replace(/[^0-9.-]/g,''))||0;
          var td2='',cd=cy;
          if(cy==='자가관리'||cy.indexOf('필터')!==-1||cy.indexOf('서비스프리')!==-1){td2='자가관리';cd=cy==='자가관리'?'12개월 필터발송':cy}
          else if(cy.indexOf('M')!==-1){td2='방문관리';cd=cy.replace('M','')+'개월 방문'}
          else{td2=cy}
          var useP=dP||nP;var ps=r[3]+'년의무';
          var isNonCoway=cm.match(/^W[IPDUH]/)||cm.match(/^CBT-/)||cm.match(/^P-/)||cm.match(/^HQP/)||cm.match(/^HQPM/)||cm.match(/^WPU/);
          if(pm.indexOf('반값')!==-1&&pm.indexOf('타사보상')!==-1&&tP>0){
            var hm=pm.match(/(\d+개월)\s*반값할인/);var hp=hm?hm[1]+'반값할인':'반값할인';
            fil.push({m:cm,mk:cmk,t:td2,p:ps,c:cd,pm:hp,dp:useP,fp:Math.round(useP/2)});
            fil.push({m:cm,mk:cmk,t:td2,p:ps+' 타사보상',c:cd,pm:'1년간 렌탈료 1만원 할인',dp:tP,fp:tP-10000});
          } else if(isNonCoway&&pm.indexOf('반값')!==-1){
            fil.push({m:cm,mk:cmk,t:td2,p:ps,c:cd,pm:pm,dp:useP,fp:Math.round(useP/2)});
          } else if(isNonCoway){
            fil.push({m:cm,mk:cmk,t:td2,p:ps,c:cd,pm:pm,dp:useP,fp:useP});
          } else if(pm.indexOf('반값')!==-1){
            fil.push({m:cm,mk:cmk,t:td2,p:ps,c:cd,pm:pm,dp:useP,fp:Math.round(useP/2)});
          } else if(tP>0&&pm.indexOf('타사보상')!==-1){
            fil.push({m:cm,mk:cmk,t:td2,p:ps+' 타사보상',c:cd,pm:pm,dp:tP,fp:tP-10000});
          } else {
            fil.push({m:cm,mk:cmk,t:td2,p:ps,c:cd,pm:pm,dp:useP,fp:useP});
          }
        }

        // Filter out rows without price numbers
        fil=fil.filter(function(r){return r.dp>0||r.fp>0});
        // Remove duplicate rows (same t+p+c+pm+fp)
        var seen={};fil=fil.filter(function(r){var key=r.t+'|'+r.p+'|'+r.c+'|'+r.pm+'|'+r.fp;if(seen[key])return false;seen[key]=true;return true;});
        if(!fil.length){document.getElementById('livePriceTable').classList.add('lpt-empty');return}
        document.getElementById('lptTitle').innerHTML=fil[0].mk+'<br><span style="font-size:12px;opacity:0.8">'+fil[0].m+'</span>';
        try {
          document.getElementById('livePriceTable').setAttribute('data-bj-lpt-signature', fil.map(function(r){
            return [r.t, r.p, r.dp > 0 ? r.dp.toLocaleString() + '원' : '', r.fp > 0 ? r.fp.toLocaleString() + '원' : ''].join('|');
          }).join(';'));
        } catch(_){}

        // Sort: 방문관리 first, then 자가관리
        var visit=fil.filter(function(r){return r.t==='방문관리'});
        var self2=fil.filter(function(r){return r.t!=='방문관리'});
        fil=visit.concat(self2);

        var tps={};fil.forEach(function(r){if(!tps[r.t])tps[r.t]=[];tps[r.t].push(r)});
        var tb=document.getElementById('lptBody');tb.innerHTML='';
        var isF=true;
        var s='padding:10px 8px;text-align:center;vertical-align:middle;border-bottom:1px solid #eee;border-right:1px solid #eee;cursor:pointer;';
        var fpr=function(n){return n>0?n.toLocaleString()+'원':'-'};

        Object.keys(tps).forEach(function(tn){
          var tr2=tps[tn],tD=false;
          tr2.forEach(function(rw,ri){
            var tr=document.createElement('tr');
            if(ri===0&&!isF)tr.style.borderTop='2px solid #0838f8';
            var h='';
            if(!tD){var tc2='color:#666;';h+='<td data-col="0" rowspan="'+tr2.length+'" style="'+s+'font-weight:600;'+tc2+'">'+tn+'</td>';tD=true}
            h+='<td data-col="1" style="'+s+'">'+rw.p+'</td>';
            h+='<td data-col="2" style="'+s+'">'+rw.c+'</td>';
            h+='<td data-col="3" style="'+s+'font-size:11px;color:#888">'+rw.pm+'</td>';
            var promoAmt=0;var pmNum=rw.pm.match(/([0-9]+)원/);if(pmNum)promoAmt=parseInt(pmNum[1]);
            h+='<td data-col="4" style="'+s+'color:#e53935;font-weight:700;font-size:14px">'+fpr(rw.dp>0?rw.dp+promoAmt:0)+'</td>';
            h+='<td data-col="5" style="'+s+'color:#0838f8;font-weight:700;font-size:15px;border-right:none">'+fpr(rw.fp)+'</td>';
            tr.innerHTML=h;tb.appendChild(tr)
          });isF=false
        });

        var aT=null;
        var lptTbl=document.getElementById('lptTable');

        // Hover effect
        lptTbl.addEventListener('mouseover',function(e){
          var td=e.target.closest('td');if(!td||aT)return;
          var ci=td.dataset.col,tr=td.closest('tr');
          lptTbl.querySelectorAll('.lpt-hrow').forEach(function(el){el.classList.remove('lpt-hrow')});
          lptTbl.querySelectorAll('.lpt-hcol').forEach(function(el){el.classList.remove('lpt-hcol')});
          tr.classList.add('lpt-hrow');
          if(ci)lptTbl.querySelectorAll('td[data-col="'+ci+'"]').forEach(function(c){c.classList.add('lpt-hcol')});
        });
        lptTbl.addEventListener('mouseout',function(e){
          if(aT)return;
          lptTbl.querySelectorAll('.lpt-hrow').forEach(function(el){el.classList.remove('lpt-hrow')});
          lptTbl.querySelectorAll('.lpt-hcol').forEach(function(el){el.classList.remove('lpt-hcol')});
        });

        // Click effect
        lptTbl.addEventListener('click',function(e){
          var td=e.target.closest('td');if(!td)return;
          lptTbl.querySelectorAll('td,th').forEach(function(el){el.style.removeProperty('background');el.style.removeProperty('color')});
          lptTbl.querySelectorAll('.lpt-hrow').forEach(function(el){el.classList.remove('lpt-hrow')});
          lptTbl.querySelectorAll('.lpt-hcol').forEach(function(el){el.classList.remove('lpt-hcol')});
          if(aT===td){aT=null;return}
          aT=td;var ci=td.dataset.col,tr=td.closest('tr');
          tr.querySelectorAll('td').forEach(function(c){c.style.background='#e8edff'});
          if(ci)lptTbl.querySelectorAll('td[data-col="'+ci+'"]').forEach(function(c){c.style.background='#e8edff'});
          td.style.background='#0838f8';td.style.color='#fff'
        });

        // Inject hover styles
        var hStyle=document.createElement('style');
        hStyle.textContent='#lptTable .lpt-hrow td{background:#f0f3ff !important}#lptTable .lpt-hcol{background:#f0f3ff !important}#lptTable .lpt-hrow .lpt-hcol{background:#dde3ff !important}';
        document.head.appendChild(hStyle);
      })})
      .catch(function(err){
        document.getElementById('livePriceTable').classList.add('lpt-empty');
      });
    }
  } // end isJeongsugi
  }
}
// CDN 폴백 등으로 DOMContentLoaded 이후 늦게 로드돼도 초기화되도록 readyState 가드.
// (기존엔 무조건 addEventListener라서 늦은 로드 시 헤더 리뉴얼·bj-ready가 영영 실행 안 됐음)
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', bjHeaderMainInit);
} else {
  bjHeaderMainInit();
}


  // --- Script block 2 ---

// === Combined Bottom Bar v4 - 2x2 grid layout ===
// [비활성 — 절대 규칙 #33] 하단 위젯은 모듈 B(.prod_view_bot.card.mt40 wrapper)가 단일 소유.
// 이 모듈 A bar(#billyjo-bottom-bar)는 모듈 B removeStrayBbInner가 생성 즉시 DOM 삭제하던
// dead code였고, 삭제 후 남은 syncBottomBar가 month_box 클릭마다
// "Cannot set properties of null" throw + 느린 기기에서 위젯 깜빡임/경합의 원인.
// 동일 위젯을 두 모듈이 만들면 안 됨 — 재활성화 금지.
var BJ_MODULE_A_BOTTOM_BAR = false;
if (BJ_MODULE_A_BOTTOM_BAR && location.pathname.indexOf('prod_view') !== -1) {
  (function initBottomBar() {
    var bbInterval = setInterval(function() {
      var monthBoxes = document.querySelectorAll('.month_box');
      var prodName = document.querySelector('.prod_name b');
      if (monthBoxes.length === 0 || !prodName) return;
      clearInterval(bbInterval);

      var productName = prodName.textContent.trim();

      // Group month boxes by supplier
      var suppliers = [];
      var supMap = {};
      monthBoxes.forEach(function(mb, idx) {
        var sn = mb.getAttribute('data-supname') || '';
        if (!supMap[sn]) { supMap[sn] = []; suppliers.push(sn); }
        supMap[sn].push(idx);
      });

      var hasOptions = document.querySelectorAll('.option_select option').length > 1;
      var optionHtml = '';
      if (hasOptions) {
        var originalSelect = document.querySelector('.option_select');
        var options = originalSelect ? originalSelect.innerHTML : '<option value="">옵션 없음</option>';
        optionHtml = '<select class="bb-option-select" onchange="option_selec(this.value)">' + options + '</select>';
      }

      // Supplier tabs (only if multiple)
      var supTabsHtml = '';
      if (suppliers.length > 1) {
        supTabsHtml = '<div class="bb-sup-tabs">';
        suppliers.forEach(function(sn, si) {
          supTabsHtml += '<button class="bb-sup-tab' + (si === 0 ? ' active' : '') + '" data-sup="' + sn + '">' + sn + '</button>';
        });
        supTabsHtml += '</div>';
      }

      // Build all month pills with supplier data
      var monthPillsHtml = '';
      monthBoxes.forEach(function(mb, idx) {
        var period = mb.getAttribute('data-month') || '';
        var price = mb.getAttribute('data-price') || '';
        var monthKey = mb.getAttribute('data-month_key') || '';
        var sup = mb.getAttribute('data-supname') || '';
        var hiddenClass = sup === suppliers[0] ? '' : ' bb-hidden';
        monthPillsHtml +=
          '<div class="bb-month-pill' + hiddenClass + '" data-idx="' + idx + '" data-month-key="' + monthKey + '" data-sup="' + sup + '">' +
            '<span class="bb-month-period">' + period + '</span>' +
            '<span class="bb-month-price">월 ' + price + '원</span>' +
          '</div>';
      });

      var activeSup = suppliers[0] || '';

      var bar = document.createElement('div');
      bar.id = 'billyjo-bottom-bar';
      bar.className = 'no-selection' + (hasOptions ? '' : ' bb-no-option');
      bar.innerHTML =
        '<div class="bb-inner">' +
          '<div class="bb-left">' +
            '<div class="bb-product-name">' + activeSup + ' - ' + productName + '</div>' +
            supTabsHtml +
            '<div class="bb-months">' + monthPillsHtml + '</div>' +
          '</div>' +
          '<div class="bb-right">' +
            '<div class="bb-right-top">' +
              optionHtml +
            '<button type="button" class="bb-btn bb-btn-cart" onclick="shoporder(\'cart\')">견적비교 담기</button>' +
              '<button type="button" class="bb-btn bb-btn-rent" onclick="shoporder(\'rent\')">' +
                '<svg viewBox="0 0 24 24"><path d="M6.62 10.79c1.44 2.83 3.76 5.14 6.59 6.59l2.2-2.2c.27-.27.67-.36 1.02-.24 1.12.37 2.33.57 3.57.57.55 0 1 .45 1 1V20c0 .55-.45 1-1 1-9.39 0-17-7.61-17-17 0-.55.45-1 1-1h3.5c.55 0 1 .45 1 1 0 1.25.2 2.45.57 3.57.11.35.03.74-.25 1.02l-2.2 2.2z"/></svg>' +
                '렌탈 신청' +
              '</button>' +
            '</div>' +
            '<div class="bb-right-bottom">' +
              '<span class="bb-price-label">월 렌탈료</span>' +
              '<span class="bb-price" id="bb-price">-</span>' +
            '</div>' +
          '</div>' +
        '</div>';

      document.body.appendChild(bar);

      var bbPills = bar.querySelectorAll('.bb-month-pill');

      // Supplier tab click: filter pills by supplier
      bar.querySelectorAll('.bb-sup-tab').forEach(function(tab) {
        tab.addEventListener('click', function() {
          bar.querySelectorAll('.bb-sup-tab').forEach(function(t) { t.classList.remove('active'); });
          tab.classList.add('active');
          activeSup = tab.getAttribute('data-sup');
          bar.querySelector('.bb-product-name').textContent = activeSup + ' - ' + productName;
          bbPills.forEach(function(p) {
            if (p.getAttribute('data-sup') === activeSup) {
              p.classList.remove('bb-hidden');
            } else {
              p.classList.add('bb-hidden');
            }
            p.classList.remove('active');
          });
          bar.classList.add('no-selection');
          document.getElementById('bb-price').textContent = '-';
        });
      });

      // Month pill click
      bbPills.forEach(function(pill) {
        pill.addEventListener('click', function() {
          var idx = parseInt(pill.getAttribute('data-idx'));
          monthBoxes[idx].click();
        });
      });

      function syncBottomBar() {
        var activeMonth = document.querySelector('.month > div.on a.month_box');
        bbPills.forEach(function(p) { p.classList.remove('active'); });
        if (activeMonth) {
          var activeKey = activeMonth.getAttribute('data-month_key');
          var activeSC = activeMonth.getAttribute('data-supcode');
          bbPills.forEach(function(p) {
            var idx = parseInt(p.getAttribute('data-idx'));
            var mb = monthBoxes[idx];
            if (mb.getAttribute('data-month_key') === activeKey && mb.getAttribute('data-supcode') === activeSC) p.classList.add('active');
          });
          var price = activeMonth.getAttribute('data-price');
          bar.classList.remove('no-selection');
          document.getElementById('bb-price').textContent = '₩' + price + '원';
        } else {
          bar.classList.add('no-selection');
          document.getElementById('bb-price').textContent = '-';
        }
      }

      monthBoxes.forEach(function(mb) {
        mb.addEventListener('click', function() {
          setTimeout(syncBottomBar, 100);
        });
      });

      var bbLastY = window.scrollY;
      function checkScroll() {
        var currentY = window.scrollY;
        var delta = currentY - bbLastY;
        if (currentY < 100) {
          bar.classList.add('show');
        } else if (delta > 5) {
          bar.classList.remove('show');
        } else if (delta < -5) {
          bar.classList.add('show');
        }
        bbLastY = currentY;
      }
      window.addEventListener('scroll', checkScroll, { passive: true });
      setTimeout(function() { bar.classList.add('show'); }, 500);

      if (hasOptions) {
        var bbSelect = bar.querySelector('.bb-option-select');
        document.querySelectorAll('.option_select').forEach(function(sel) {
          sel.addEventListener('change', function() {
            if (bbSelect) bbSelect.value = this.value;
          });
        });
        if (bbSelect) {
          bbSelect.addEventListener('change', function() {
            document.querySelectorAll('.option_select').forEach(function(sel) {
              sel.value = bbSelect.value;
            });
          });
        }
      }

      syncBottomBar();
    }, 500);
    setTimeout(function() { clearInterval(bbInterval); }, 30000);
  })();
}


// === Promote 인터넷 (6-1198) to top-level GNB next to TV·IT ===
(function promoteInternetCategory() {
  var URL = '/html/dh_prod/prod_list/6-1198';
  var TEXT = '인터넷';

  function findTvitLi(gnb) {
    var lis = gnb.querySelectorAll('li.gnb__menu');
    for (var i = 0; i < lis.length; i++) {
      var a = lis[i].querySelector(':scope > a');
      if (a && a.textContent.trim() === 'TV·IT') return lis[i];
    }
    return null;
  }

  function ensureGnb() {
    var gnb = document.querySelector('ul.new-gnb');
    if (!gnb) return false;
    if (gnb.querySelector('.bj-internet-li')) return true;
    var tvit = findTvitLi(gnb);
    if (!tvit) return false;
    var li = document.createElement('li');
    li.className = 'gnb__menu bj-internet-li';
    var a = document.createElement('a');
    a.href = URL;
    a.textContent = TEXT;
    li.appendChild(a);
    tvit.parentNode.insertBefore(li, tvit.nextSibling);
    return true;
  }

  function ensureCategoryWrap() {
    var wraps = document.querySelectorAll('.category__wrap');
    if (!wraps.length) return false;
    var inserted = false;
    wraps.forEach(function(wrap) {
      if (wrap.querySelector('.bj-internet-cat')) { inserted = true; return; }
      var anchors = wrap.querySelectorAll('a');
      var tvit = null;
      for (var i = 0; i < anchors.length; i++) {
        var t = anchors[i].textContent.trim();
        var h = anchors[i].getAttribute('href') || '';
        if (t === 'TV·IT' || h.indexOf('prod_list/6-678') !== -1) { tvit = anchors[i]; break; }
      }
      if (!tvit) return;
      var a = document.createElement('a');
      a.href = URL;
      a.textContent = TEXT;
      a.className = 'bj-internet-cat';
      tvit.parentNode.insertBefore(a, tvit.nextSibling);
      inserted = true;
    });
    return inserted;
  }

  function run() {
    ensureGnb();
    ensureCategoryWrap();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', run);
  } else {
    run();
  }
  // Re-run in case nav renders late (mobile drawer, async hydration)
  var tries = 0;
  var interval = setInterval(function() {
    run();
    if (++tries >= 8) clearInterval(interval);
  }, 400);
})();

// Counsel page title: 고객센터 → 당일문의 접수 (2026-08-05)
(function renameCounselPageTitle() {
  var OLD = '고객센터';
  var NEW = '당일문의 접수';

  function isCounselPage() {
    return /\/html\/dh\/counsel\/?$/.test(window.location.pathname || '');
  }

  function isChromeOrFooter(el) {
    return !!(el && el.closest && el.closest('header, footer, nav, .new-cs, .m_customer, .gnb__right, .new-gnb, .category__wrap, .bj-inj-right'));
  }

  function shouldRenameElement(el) {
    if (!el || isChromeOrFooter(el)) return false;
    var tag = (el.tagName || '').toLowerCase();
    var cls = String(el.className || '');
    if (tag === 'h1' || tag === 'h2') return true;
    return /(^|[_\-\s])(m_)?tit(le)?($|[_\-\s])|subject|page/i.test(cls);
  }

  function rename() {
    if (!isCounselPage()) return;
    if (document.title.indexOf(OLD) !== -1) document.title = document.title.split(OLD).join(NEW);

    var metaTitle = document.querySelector('meta[property="og:title"], meta[name="twitter:title"]');
    if (metaTitle && metaTitle.content && metaTitle.content.indexOf(OLD) !== -1) {
      metaTitle.content = metaTitle.content.split(OLD).join(NEW);
    }

    if (!document.body) return;
    var selectors = [
      'h1', 'h2',
      '.m_tit', '.tit', '.title', '.page_tit', '.page_title', '.sub_tit', '.sub_title',
      '[class*="tit"]', '[class*="title"]'
    ].join(',');
    Array.prototype.forEach.call(document.querySelectorAll(selectors), function(el) {
      if (!shouldRenameElement(el)) return;
      if ((el.textContent || '').trim() === OLD) el.textContent = NEW;
    });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', rename);
  else rename();
  [250, 800, 1600, 3000].forEach(function(ms) { setTimeout(rename, ms); });
})();

// Rename top-level category label: 정수기·환경 → 물·공기·청소가전 (category prod_list/1-8)
(function renameWaterAirCategory() {
  var OLD = '정수기·환경';
  var NEW = '물·공기·청소가전';

  function rename() {
    // Browser tab / page title (정수기·환경 > 정수기 → 물·공기·청소가전 > 정수기)
    if (document.title.indexOf(OLD) !== -1) document.title = document.title.split(OLD).join(NEW);
    if (!document.body) return;
    // Replace the label in every visible text node: PC GNB, 카테고리바, mobile aside,
    // and the category page heading (p.prod_list__tit) which isn't an <a>.
    // Skip SCRIPT/STYLE/NOSCRIPT so JSON-LD structured data and injected CSS stay intact.
    var walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT, {
      acceptNode: function(n) {
        if (n.textContent.indexOf(OLD) === -1) return NodeFilter.FILTER_REJECT;
        var tag = n.parentNode && n.parentNode.nodeName;
        if (tag === 'SCRIPT' || tag === 'STYLE' || tag === 'NOSCRIPT') return NodeFilter.FILTER_REJECT;
        return NodeFilter.FILTER_ACCEPT;
      }
    });
    var nodes = [], cur;
    while ((cur = walker.nextNode())) nodes.push(cur);
    nodes.forEach(function(n) { n.textContent = n.textContent.split(OLD).join(NEW); });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', rename);
  } else {
    rename();
  }
  // Re-run in case nav renders late (mobile drawer, async hydration)
  var tries = 0;
  var interval = setInterval(function() {
    rename();
    if (++tries >= 8) clearInterval(interval);
  }, 400);
})();

// Hide 전원방식/규격 spec rows on prod_view/1791
(function() {
  if (location.pathname.indexOf('prod_view/1791') === -1) return;
  var HIDE_LABELS = ['전원방식', '규격'];
  function hideRows() {
    var rows = document.querySelectorAll('.prod_table tr');
    rows.forEach(function(tr) {
      var th = tr.querySelector('th');
      if (!th) return;
      if (HIDE_LABELS.indexOf(th.textContent.trim()) !== -1) {
        tr.style.display = 'none';
      }
    });
  }
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', hideRows);
  } else {
    hideRows();
  }
  var tries = 0;
  var iv = setInterval(function() {
    hideRows();
    if (++tries >= 8) clearInterval(iv);
  }, 400);
})();

// === 모바일 사이드(aside) 슬라이드 메뉴 로고: 크기 축소 + 한글/영문 2초 cross-fade (v0.6.9) ===
// 헤더 로고 cross-fade(alternateBillyjoLogo)는 모듈 B(prod_view 전용)에만 있어서
// 전 페이지에 뜨는 aside 메뉴 로고에는 적용 안 됨 → 모듈 A(전역)에서 별도 처리.
(function billyjoAsideLogo() {
  var BJ_LOGO_KO = 'https://cdn.jsdelivr.net/gh/billyjo-appsilon/billyjo-inject@2840649/images/logo/billyjo-ko.webp';
  var BJ_LOGO_EN = 'https://cdn.jsdelivr.net/gh/billyjo-appsilon/billyjo-inject@2840649/images/logo/billyjo-en.webp';
  var ASIDE_LOGO_SEL = '.aside__top .top__logo img';

  // 크기 축소 (모바일 한정) — 기존 대비 많이 줄임. 부모를 inline-block+relative로
  // 만들어 EN overlay 100%x100%가 KO 이미지 크기에 정확히 겹치도록.
  var css = document.createElement('style');
  css.id = 'bj-aside-logo-css';
  css.textContent = [
    '@media (max-width:768px){',
    '  .aside__top .top__logo{ display:inline-block !important; position:relative !important; line-height:0 !important; }',
    '  .aside__top .top__logo img{ width:92px !important; max-width:92px !important; height:auto !important; }',
    '}'
  ].join('\n');
  document.head.appendChild(css);

  function setupAsideLogo() {
    var imgs = document.querySelectorAll(ASIDE_LOGO_SEL);
    if (!imgs.length) return false;
    imgs.forEach(function(img) {
      if (img.dataset.bjAsideLogoAlt) return;
      var parent = img.parentNode;
      if (!parent) return;
      img.dataset.bjAsideLogoAlt = '1';
      var cs = window.getComputedStyle(parent);
      if (cs.position === 'static') parent.style.position = 'relative';
      // 원본을 한글 로고로
      img.src = BJ_LOGO_KO;
      img.classList.add('bj-aside-logo-ko');
      img.style.transition = 'opacity 0.2s ease-in-out';
      img.style.opacity = '1';
      // 영문 로고를 같은 위치에 absolute로 겹치기
      var enImg = img.cloneNode(false);
      enImg.removeAttribute('id');
      enImg.classList.remove('bj-aside-logo-ko');
      enImg.classList.add('bj-aside-logo-en');
      enImg.src = BJ_LOGO_EN;
      enImg.style.position = 'absolute';
      enImg.style.left = '0';
      enImg.style.top = '0';
      enImg.style.width = '100%';
      enImg.style.height = '100%';
      enImg.style.objectFit = 'contain';
      enImg.style.opacity = '0';
      enImg.style.transition = 'opacity 0.2s ease-in-out';
      enImg.style.pointerEvents = 'none';
      parent.appendChild(enImg);
    });
    if (!window.__bjAsideLogoInterval) {
      window.__bjAsideLogoInterval = setInterval(function() {
        var ko = document.querySelectorAll('img.bj-aside-logo-ko');
        var en = document.querySelectorAll('img.bj-aside-logo-en');
        if (!ko.length || !en.length) return;
        var showEn = ko[0].style.opacity !== '0';
        ko.forEach(function(i) { i.style.opacity = showEn ? '0' : '1'; });
        en.forEach(function(i) { i.style.opacity = showEn ? '1' : '0'; });
      }, 2000);
    }
    return true;
  }

  // aside 메뉴는 스킨이 늦게 렌더할 수 있어 재시도.
  function tryInit() {
    if (setupAsideLogo()) return;
    var tries = 0;
    var iv = setInterval(function() {
      if (setupAsideLogo() || ++tries >= 15) clearInterval(iv);
    }, 400);
  }
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', tryInit);
  } else {
    tryInit();
  }
})();

// === 메인 페이지: 주요 카테고리 ↔ 이달의 추천제품 사이 v5 컨텐츠 주입 ===
(function injectMainPageV5() {
  var V5_URL = 'https://cdn.jsdelivr.net/gh/billyjo-appsilon/billyjo-inject@4c8fe10/preview-detail-page-v5.html';
  var CDN_BASE = 'https://cdn.jsdelivr.net/gh/billyjo-appsilon/billyjo-inject@4c8fe10';
  var HOME_CONFIG_URL = 'https://admin2-api.billyjo.co.kr/v1/landing/home';
  var HOME_VISIBILITY_DEFAULTS = { consultingSteps: false, legacyBenefits: false };
  var INJECTED_ID = 'bj-v5-injected';
  var RELEASE_FALLBACK_MS = 2500;
  var releaseTimer = 0;

  function showNativeFallback(reason) {
    if (!document.body) {
      document.addEventListener('DOMContentLoaded', function() {
        showNativeFallback(reason);
      }, { once: true });
      return;
    }
    document.body.classList.remove('bj-home-cats-ready');
    document.body.classList.add('bj-home-native-fallback');
    document.body.setAttribute('data-bj-home-fallback', reason || 'v5-unavailable');
  }

  function releaseHome(reason) {
    var pageEl = document.getElementById(INJECTED_ID);
    if (!pageEl || pageEl.getAttribute('data-bj-home-released')) return false;
    pageEl.setAttribute('data-bj-home-released', reason || 'ready');
    pageEl.removeAttribute('data-bj-home-pending');
    pageEl.style.removeProperty('display');
    if (document.body) {
      document.body.classList.remove('bj-home-native-fallback');
      document.body.classList.add('bj-home-cats-ready');
    }
    if (releaseTimer) {
      clearTimeout(releaseTimer);
      releaseTimer = 0;
    }
    try {
      document.dispatchEvent(new CustomEvent('bj:home-render-ready', {
        detail: { reason: reason || 'ready' }
      }));
    } catch (_error) {}
    return true;
  }

  window.__bjHomeReleaseV5 = releaseHome;

  function findTargetHeading() {
    var nodes = document.querySelectorAll('h2');
    for (var i = 0; i < nodes.length; i++) {
      if ((nodes[i].textContent || '').indexOf('이달의 추천제품') !== -1) return nodes[i];
    }
    return null;
  }

  function isInjected() { return !!document.getElementById(INJECTED_ID); }

  function normalizeHomeVisibility(payload) {
    var stored = payload && payload.config && payload.config.sectionVisibility;
    return {
      consultingSteps: stored && typeof stored.consultingSteps === 'boolean'
        ? stored.consultingSteps : HOME_VISIBILITY_DEFAULTS.consultingSteps,
      legacyBenefits: stored && typeof stored.legacyBenefits === 'boolean'
        ? stored.legacyBenefits : HOME_VISIBILITY_DEFAULTS.legacyBenefits
    };
  }

  function markManagedHomeSections(pageEl) {
    if (!pageEl) return;
    Array.prototype.forEach.call(pageEl.querySelectorAll('.zone'), function(zone) {
      var text = (zone.textContent || '').replace(/\s+/g, ' ');
      if (text.indexOf('1:1 라이프스타일 진단') !== -1 && text.indexOf('본사·파트너사 전수 비교') !== -1) {
        zone.setAttribute('data-bj-home-section', 'consultingSteps');
      }
    });
    var legacy = pageEl.querySelector('.bj-ben-zone');
    if (legacy) legacy.setAttribute('data-bj-home-section', 'legacyBenefits');
  }

  function applyHomeSectionVisibility(pageEl, visibility) {
    if (!pageEl) return;
    markManagedHomeSections(pageEl);
    var current = visibility || HOME_VISIBILITY_DEFAULTS;
    Object.keys(HOME_VISIBILITY_DEFAULTS).forEach(function(key) {
      var section = pageEl.querySelector('[data-bj-home-section="' + key + '"]');
      if (!section) return;
      if (current[key] === true) section.style.removeProperty('display');
      else section.style.setProperty('display', 'none', 'important');
      section.setAttribute('data-bj-home-visible', current[key] === true ? '1' : '0');
    });
  }

  var homeVisibilityPromise = null;
  function loadHomeSectionVisibility() {
    if (homeVisibilityPromise) return homeVisibilityPromise;
    homeVisibilityPromise = fetch(HOME_CONFIG_URL, { cache: 'no-store', mode: 'cors' })
      .then(function(response) {
        if (!response.ok) throw new Error('HTTP ' + response.status);
        return response.json();
      })
      .then(normalizeHomeVisibility)
      .catch(function() { return normalizeHomeVisibility(null); });
    return homeVisibilityPromise;
  }

  function wrapZones(pageEl) {
    var children = Array.prototype.slice.call(pageEl.children);
    var groups = [];
    var i = 0;
    while (i < children.length) {
      var child = children[i];
      if (child.classList && child.classList.contains('pill-wrap')) {
        var start = i, end = i + 1;
        while (end < children.length) {
          var next = children[end], cls = next.classList;
          if (cls && (cls.contains('pill-wrap') || cls.contains('section-divider'))) break;
          end++;
        }
        groups.push([start, end]);
        i = end;
      } else { i++; }
    }
    var colors = ['zone-sky', 'zone-white'];
    for (var g = groups.length - 1; g >= 0; g--) {
      var zone = document.createElement('div');
      zone.className = 'zone ' + colors[g % 2];
      pageEl.insertBefore(zone, children[groups[g][0]]);
      for (var k = groups[g][0]; k < groups[g][1]; k++) zone.appendChild(children[k]);
    }
  }

  // === 메인 섹션 순서 재배치 + 시안(Figma 9:89)에 없는 섹션 숨김 (2026-07-01) ===
  //   #bj-v5-injected 를 flex column 으로 만들고 zone 별 CSS order 지정 (DOM 이동 없음, 되돌리기 쉬움).
  //   매칭은 섹션 제목 텍스트 기준(자식 인덱스 비의존). 롤백: 이 함수 + 호출 1줄 제거.
  function reorderHome(pageEl) {
    if (!pageEl || pageEl.getAttribute('data-bj-reordered')) return;
    pageEl.setAttribute('data-bj-reordered', '1');
    pageEl.style.display = 'flex';
    pageEl.style.flexDirection = 'column';
    pageEl.style.rowGap = '48px'; // P1② 섹션 간 세로 여백 (2026-07-02; 헤딩 위 간격 좁다는 Jun 지시로 28→48 확대 2026-07-23)
    // P1① 섹션 헤더 pill: 솔리드 블루 블록 → 절제된 블루 eyebrow 텍스트 (파랑 남용 완화, 아정당 레퍼런스)
    if (!document.getElementById('bj-refine-css')) {
      var bjRf = document.createElement('style');
      bjRf.id = 'bj-refine-css';
      bjRf.textContent = '#bj-v5-injected .pill-wrap{display:none !important}' +
        // 각 섹션 상단 작은 파란 eyebrow(.pill) 전부 제거 (Jun 지시, 2026-07-02) — 큰 제목만 유지
        '#bj-v5-injected .pill{display:none !important}' +
        // "빌리조" 텍스트(.bj-logo)를 한글 워드마크 로고 이미지로 치환 (2026-07-02)
        ".bj-logo{display:inline-block !important;vertical-align:middle !important;height:1.5em !important;width:2.97em !important;background:url('https://cdn.jsdelivr.net/gh/billyjo-appsilon/billyjo-inject@25e1555/images/billyjo-wordmark.png') no-repeat left center/contain !important;color:transparent !important;text-indent:-9999px !important;overflow:hidden !important;white-space:nowrap !important}" +
        // 브랜드 로고 그리드 → 가로 마퀴 (시안 디자인 맞춤, 카피 16개 유지) (2026-07-02)
        "#bj-v5-injected .brand-grid[data-bjmq]{display:block !important;overflow:hidden !important;grid-template-columns:none !important;height:auto !important;-webkit-mask-image:linear-gradient(90deg,transparent,#000 6%,#000 94%,transparent);mask-image:linear-gradient(90deg,transparent,#000 6%,#000 94%,transparent)}" +
        ".bj-brand-track{display:flex !important;width:max-content !important;gap:12px !important;align-items:center;animation:bjBrandScroll 37s linear infinite}" +
        "#bj-v5-injected .brand-grid[data-bjmq-rev]{margin-top:10px !important}" +
        ".bj-brand-track.bj-brand-track-rev{animation-name:bjBrandScrollReverse !important}" +
        ".bj-brand-track:hover{animation-play-state:paused}" +
        ".bj-brand-track .brand-cell{flex:0 0 auto !important;width:132px !important;height:60px !important;margin:0 !important}" +
        "@keyframes bjBrandScroll{from{transform:translateX(0)}to{transform:translateX(-50%)}}" +
        "@keyframes bjBrandScrollReverse{from{transform:translateX(-50%)}to{transform:translateX(0)}}" +
        // 고객 후기는 2행 가로형 카드로 압축하고, 위 보장 카드와 같은 넓은 여백 체계를 쓴다.
        "#bj-v5-injected .zone[data-bj-wide-card-section='1']>section{box-sizing:border-box !important;width:calc(100% - 32px) !important;max-width:1280px !important;margin-left:auto !important;margin-right:auto !important;padding-left:0 !important;padding-right:0 !important}" +
        "#bj-v5-injected .review-section[data-bj-review-rows='2']{display:grid !important;width:100% !important;max-width:none !important;margin:20px auto 0 !important;gap:10px !important}" +
        "#bj-v5-injected .review-section[data-bj-review-rows='2'] .review-track-wrap{padding:4px 0 6px !important;-webkit-mask-image:linear-gradient(90deg,transparent 0%,#000 2%,#000 98%,transparent 100%) !important;mask-image:linear-gradient(90deg,transparent 0%,#000 2%,#000 98%,transparent 100%) !important}" +
        "#bj-v5-injected .review-section[data-bj-review-rows='2'] .review-track{display:flex !important;gap:0 !important;width:max-content !important;animation:bjReviewScroll 52s linear infinite !important}" +
        "#bj-v5-injected .review-section[data-bj-review-rows='2'] .review-track.bj-review-track-reverse{animation-name:bjReviewScrollReverse !important}" +
        "#bj-v5-injected .review-section[data-bj-review-rows='2'] .review-track-set{display:flex !important;flex:none !important;gap:14px !important;padding-right:14px !important}" +
        "#bj-v5-injected .review-section[data-bj-review-rows='2'] .review-item{box-sizing:border-box !important;flex:0 0 clamp(460px,42vw,540px) !important;width:auto !important;height:176px !important;min-height:0 !important;padding:12px !important;border-radius:18px !important;overflow:hidden !important;display:grid !important;grid-template-columns:148px minmax(0,1fr) !important;grid-template-rows:minmax(0,1fr) !important;gap:14px !important;align-items:stretch !important;justify-content:initial !important;text-align:left !important}" +
        "#bj-v5-injected .review-section[data-bj-review-rows='2'] .review-item .rv-photo{width:100% !important;height:100% !important;max-height:100% !important;min-width:0 !important;min-height:0 !important;margin:0 !important;border-radius:12px !important;object-fit:cover !important}" +
        "#bj-v5-injected .review-section[data-bj-review-rows='2'] .review-item .rv-body{display:grid !important;grid-template-columns:auto minmax(0,1fr) !important;grid-template-areas:'badge stars' 'quote quote' 'gift gift' 'author author' !important;grid-template-rows:auto minmax(0,1fr) auto auto !important;column-gap:8px !important;row-gap:4px !important;align-items:center !important;align-content:stretch !important;width:auto !important;min-width:0 !important;min-height:0 !important;overflow:hidden !important}" +
        "#bj-v5-injected .review-section[data-bj-review-rows='2'] .review-item .cat-badge{grid-area:badge !important;align-self:center !important;justify-self:start !important;margin:0 !important;padding:4px 9px !important;font-size:11px !important;line-height:1.2 !important}" +
        "#bj-v5-injected .review-section[data-bj-review-rows='2'] .review-item .stars{grid-area:stars !important;justify-self:end !important;margin:0 !important;font-size:14px !important;line-height:1 !important;letter-spacing:1px !important;white-space:nowrap !important}" +
        "#bj-v5-injected .review-section[data-bj-review-rows='2'] .review-item .quote{grid-area:quote !important;align-self:center !important;margin:0 !important;min-width:0 !important;overflow:hidden !important;display:-webkit-box !important;-webkit-box-orient:vertical !important;-webkit-line-clamp:2 !important;font-size:13.5px !important;line-height:1.45 !important;text-align:left !important}" +
        "#bj-v5-injected .review-section[data-bj-review-rows='2'] .review-item .rv-gift{grid-area:gift !important;justify-self:start !important;margin:0 !important;padding:4px 9px !important;font-size:11px !important;line-height:1.2 !important;white-space:nowrap !important}" +
        "#bj-v5-injected .review-section[data-bj-review-rows='2'] .review-item .author{box-sizing:border-box !important;grid-area:author !important;justify-self:stretch !important;display:block !important;width:100% !important;max-width:100% !important;margin:0 !important;padding:5px 8px !important;overflow:hidden !important;text-overflow:ellipsis !important;white-space:nowrap !important;font-size:10.5px !important;line-height:1.2 !important;text-align:left !important}" +
        "#bj-v5-injected .review-section[data-bj-review-rows='2'] .review-track:hover,#bj-v5-injected .review-section[data-bj-review-rows='2'] .review-track-wrap:focus-within .review-track{animation-play-state:paused !important}" +
        "@keyframes bjReviewScroll{from{transform:translateX(0)}to{transform:translateX(-50%)}}" +
        "@keyframes bjReviewScrollReverse{from{transform:translateX(-50%)}to{transform:translateX(0)}}" +
        "@media(max-width:767px){#bj-v5-injected .zone[data-bj-wide-card-section='1']>section{width:calc(100% + 44px) !important;margin-left:-22px !important;margin-right:-22px !important}#bj-v5-injected .review-section[data-bj-review-rows='2']{margin-top:16px !important;gap:6px !important}#bj-v5-injected .review-section[data-bj-review-rows='2'] .review-track-set{gap:10px !important;padding-right:10px !important}#bj-v5-injected .review-section[data-bj-review-rows='2'] .review-item{flex-basis:clamp(288px,calc(100svw - 32px),520px) !important;height:158px !important;padding:10px !important;border-radius:16px !important;grid-template-columns:clamp(92px,29vw,114px) minmax(0,1fr) !important;gap:10px !important}#bj-v5-injected .review-section[data-bj-review-rows='2'] .review-item .rv-photo{border-radius:10px !important}#bj-v5-injected .review-section[data-bj-review-rows='2'] .review-item .rv-body{column-gap:5px !important;row-gap:3px !important}#bj-v5-injected .review-section[data-bj-review-rows='2'] .review-item .cat-badge{padding:3px 7px !important;font-size:10px !important}#bj-v5-injected .review-section[data-bj-review-rows='2'] .review-item .stars{font-size:12px !important;letter-spacing:.4px !important}#bj-v5-injected .review-section[data-bj-review-rows='2'] .review-item .quote{font-size:12px !important;line-height:1.4 !important}#bj-v5-injected .review-section[data-bj-review-rows='2'] .review-item .rv-gift{padding:3px 7px !important;font-size:10px !important}#bj-v5-injected .review-section[data-bj-review-rows='2'] .review-item .author{padding:4px 6px !important;font-size:9.5px !important}}" +
        "@media(prefers-reduced-motion:reduce){#bj-v5-injected .review-section[data-bj-review-rows='2'] .review-track,#bj-v5-injected .review-section[data-bj-review-rows='2'] .review-track.bj-review-track-reverse{animation:none !important;transform:none !important}#bj-v5-injected .review-section[data-bj-review-rows='2'] .review-track-wrap{overflow-x:auto !important;-webkit-mask-image:none !important;mask-image:none !important}#bj-v5-injected .review-section[data-bj-review-rows='2'] .review-track-set[aria-hidden='true']{display:none !important}}" +
        // PC 홈 하단 콘텐츠 폭을 히어로/상단 카테고리와 같은 1280px 기준으로 통일 (2026-08-12)
        "@media(min-width:1280px){#bj-v5-injected{width:1280px !important;max-width:1280px !important;margin-left:auto !important;margin-right:auto !important;padding-left:0 !important;padding-right:0 !important}#bj-v5-injected>.hero,#bj-v5-injected>div:not(.zone){width:1280px !important;max-width:1280px !important;margin-left:auto !important;margin-right:auto !important}#bj-v5-injected .zone{width:100vw !important;margin-left:calc((1280px - 100vw)/2) !important;margin-right:calc((1280px - 100vw)/2) !important;padding-left:0 !important;padding-right:0 !important}#bj-v5-injected .zone>section{width:1280px !important;max-width:1280px !important;margin-left:auto !important;margin-right:auto !important}}" +
        // 신뢰도 섹션: 마퀴↔보장바 사이 헤딩 + 2번째 보장 바 (시안 Image #14 맞춤) (2026-07-02)
        "#bj-v5-injected .bj-trust-sub{display:block !important;text-align:center !important;font-size:20px !important;font-weight:800 !important;color:#111 !important;letter-spacing:-.02em !important;line-height:1.6 !important;word-break:keep-all !important;margin:24px auto 14px !important;max-width:none !important;width:auto !important}" +
        "#bj-v5-injected .bj-trust-sub strong{color:#0838f8 !important}" +
        // 섹션 헤딩(.lead) 2줄 문구 줄간격 확대: 네이티브 1.40 → 1.6 (다른 스택 문구와 통일, 2026-07-23)
        "#bj-v5-injected .lead{line-height:1.6 !important}" +
        "#bj-v5-injected .steps-grid{grid-template-columns:repeat(4,1fr) !important}" +
        "#bj-v5-injected .rv-multi{display:none !important}" +
        "@media(max-width:767px){#bj-v5-injected .steps-grid{grid-template-columns:1fr !important}}" +
        "@media(min-width:768px) and (max-width:1100px){#bj-v5-injected .steps-grid{grid-template-columns:repeat(2,1fr) !important}#bj-v5-injected .step-card:not(:last-child)::after,#bj-v5-injected .step-card:not(:last-child)::before{display:none !important}}" +
        "#bj-v5-injected .highlight-bar[data-bj-bar2]{margin-top:10px !important}" +
        // 두 보장 바 1행 2열 (PC 나란히 / 모바일 세로 스택) (2026-07-03)
        "#bj-v5-injected .bj-bars-row{display:flex !important;gap:14px !important;align-items:stretch !important}" +
        "#bj-v5-injected .bj-bars-row .highlight-bar{flex:1 1 0 !important;min-width:0 !important;margin:0 !important}" +
        "@media(max-width:767px){#bj-v5-injected .bj-bars-row{flex-direction:column !important;gap:10px !important}}" +
        // 혜택 2×2 카드 공통 스타일 (2026-07-03)
        "#bj-v5-injected .diff-grid[data-bj-svc]{grid-template-columns:1fr 1fr !important;gap:14px !important;grid-auto-rows:1fr !important}" +
        "#bj-v5-injected .diff-grid[data-bj-svc] .diff-card{padding:24px 18px !important;gap:10px !important}" +
        "#bj-v5-injected .diff-grid[data-bj-svc] .diff-card .icon{margin:2px 0 !important}" +
        // 서비스·혜택 카드를 신청방법(step4) 스타일로 — 아이콘 파랑 + 번호배지 연한파랑 알약 + 제목 슬레이트 (2026-07-03)
        "#bj-v5-injected .diff-grid[data-bj-svc] .num-circle{background:#eef2ff !important;color:#0838f8 !important;width:auto !important;height:auto !important;min-width:0 !important;padding:5px 13px !important;border-radius:8px !important;font-size:12.5px !important;line-height:1 !important;box-shadow:none !important}" +
        "#bj-v5-injected .diff-grid[data-bj-svc] .ico{color:#0838f8 !important;stroke:#0838f8 !important}" +
        "#bj-v5-injected .diff-grid[data-bj-svc] .diff-card .t{color:#475569 !important;font-weight:500 !important;font-size:14px !important;margin-top:22px !important}" +
        "#bj-v5-injected .diff-grid[data-bj-svc] .num-circle{letter-spacing:-.01em !important}" +
        "#bj-v5-injected .bj-svc-card{justify-content:center !important}" +
        "#bj-v5-injected .bj-svc-card .d{margin-top:6px !important}" +
        // 혜택 2×2 섹션 헤딩(텍스트) — 이모지 제거, 다른 섹션 헤더(.lead 28/19px 중앙)와 크기·정렬 통일 (2026-07-06)
        "#bj-v5-injected .bj-ben-hd{display:flex !important;align-items:center !important;justify-content:center !important;margin-bottom:22px !important}" +
        "#bj-v5-injected .bj-ben-h{text-align:center !important;font-size:28px !important;font-weight:800 !important;line-height:1.34 !important;letter-spacing:-.02em !important;color:#1a1a1e !important}" +
        "#bj-v5-injected .bj-ben-h strong{color:#0838f8 !important}" +
        // 혜택 섹션 위 디바이더 라인(.penalty-divider) 제거 (2026-07-03)
        "#bj-v5-injected .penalty-divider{display:none !important}" +
        // 혜택 헤딩 1줄 유지 — 모바일서 폰트·이모지 축소 + keep-all (2026-07-03)
        "#bj-v5-injected .bj-ben-h{white-space:nowrap !important}" +
        "@media(max-width:767px){#bj-v5-injected .bj-ben-h{font-size:19px !important}}" +
        "@media(min-width:768px){#bj-v5-injected .bj-trust-sub{font-size:24px !important;margin:30px auto 16px !important}}";
      (document.head || document.documentElement).appendChild(bjRf);
    }
    // 그로스 흐름: 신뢰 → 후기 → 혜택 비교 증거 → 직계약 보장 → 큐레이션 → 서비스/혜택. (2026-08-12)
    var ORDER = [
      ['실제 고객 후기', 3],
      ['같은 가격, 더 풍성한 혜택', 4],
      ['부담없이 시작하세요', 5],
      ['빌리조만의 컨설팅', 6],
      ['렌탈 신청 방법', 9],
      ['자주 묻는 질문', 11]
    ];
    // 시안에 없는 섹션 = 숨김 (이사·신혼 / 광고전화없음(개인정보로 통합) / 위약금 중도해지 / 제휴카드 추가혜택)
    var HIDE = ['이사·신혼도 안심하세요', '광고 전화 없습니다', '위약금, 숨기지 않습니다', '제휴카드 추가 혜택', '본사보다 빌리조가 좋은'];
    Array.prototype.slice.call(pageEl.children).forEach(function(z) {
      // textContent 사용(innerText 아님): eyebrow(.pill)를 display:none 처리해도
      // ORDER/HIDE 매칭 문자열(=eyebrow 텍스트)이 유지되도록. innerText는 숨긴 텍스트 제외 → 매칭 전멸. (2026-07-03)
      var t = z.textContent || '';
      var i;
      for (i = 0; i < HIDE.length; i++) {
        if (t.indexOf(HIDE[i]) !== -1) { z.style.display = 'none'; return; }
      }
      for (i = 0; i < ORDER.length; i++) {
        if (t.indexOf(ORDER[i][0]) !== -1) { z.style.order = String(ORDER[i][1]); return; }
      }
      if (!z.style.order) z.style.order = '1'; // 히어로/기타 = 최상단 유지
    });

    // 신뢰도 트러스트 카드(.hero "설치 케어는 본사에서") → 히어로 바로 다음 첫 신뢰 장치로 배치 (2026-08-12)
    if (!document.getElementById('bj-trust-partners-css')) {
      var bjTrustCss = document.createElement('style');
      bjTrustCss.id = 'bj-trust-partners-css';
      bjTrustCss.textContent =
        '.hero[data-bj-trust="1"]{order:2!important}' +
        '.bj-trust-partners{display:grid;grid-template-columns:minmax(0,1fr);align-items:center;justify-content:center;gap:10px;margin:16px auto 0;width:min(100%,180px);padding:0 10px;box-sizing:border-box}' +
        '.bj-trust-partner{width:100%;min-width:0;height:54px;padding:10px 14px;border-radius:12px;background:#fff;border:1px solid rgba(8,56,248,.12);box-shadow:0 10px 24px rgba(8,28,92,.1);display:flex;align-items:center;justify-content:center;box-sizing:border-box}' +
        '.bj-trust-partner img{display:block;width:100%;height:100%;object-fit:contain}' +
        '.bj-trust-kicker{font-size:18px;line-height:1.25;font-weight:900;color:#fff;letter-spacing:0;margin:0 auto 5px;text-align:center}' +
        '.bj-trust-kicker .yellow{color:#ffd000;font-size:inherit;line-height:inherit}' +
        '.bj-trust-actions{display:flex;justify-content:center;width:min(100%,360px);margin:18px auto 0}' +
        '.bj-trust-cta{appearance:none;border:1px solid rgba(255,255,255,.78);border-radius:999px;background:linear-gradient(135deg,#fff 0%,#eef4ff 100%);color:#0838f8;width:100%;min-height:48px;display:inline-flex;align-items:center;justify-content:center;text-align:center;font-size:15px;font-weight:900;line-height:1.22;padding:14px 18px;box-shadow:0 12px 28px rgba(8,56,248,.24),0 0 0 5px rgba(255,255,255,.16),0 0 26px rgba(255,208,0,.18);cursor:pointer;letter-spacing:0;transition:transform .16s ease,box-shadow .16s ease,background .16s ease}' +
        '.bj-trust-cta:hover{box-shadow:0 16px 34px rgba(8,56,248,.3),0 0 0 6px rgba(255,255,255,.18),0 0 34px rgba(255,208,0,.24)}' +
        '.bj-trust-cta:active{transform:translateY(1px) scale(.99)}' +
        '@media(max-width:420px){.hero[data-bj-trust="1"] h1{font-size:24px!important;line-height:1.24!important}.bj-trust-partners{gap:8px;margin-top:14px;width:100%;padding:0 10px}.bj-trust-partner{height:50px;padding:9px 10px}.bj-trust-actions{width:calc(100% - 24px)}.bj-trust-cta{font-size:14px;min-height:46px;padding:13px 14px}}';
      (document.head || document.documentElement).appendChild(bjTrustCss);
    }
    var bjTrust = pageEl.querySelector('.hero');
    if (bjTrust && !bjTrust.getAttribute('data-bj-trust')) {
      bjTrust.setAttribute('data-bj-trust', '1');
      bjTrust.style.order = '2';
      var bjTh = bjTrust.querySelector('h1');
      if (bjTh && !bjTrust.querySelector('.bj-trust-kicker')) {
        var bjKicker = document.createElement('div');
        bjKicker.className = 'bj-trust-kicker';
        bjKicker.innerHTML = '혜택은 최대로, 필요한건 <span class="yellow">빌리조!</span>';
        bjTh.parentNode.insertBefore(bjKicker, bjTh);
      }
      if (bjTh) bjTh.innerHTML = '믿고 맡길 수 있는 <span class="yellow">빌리조</span>';
      var bjTp = bjTrust.querySelector('p');
      if (bjTp) bjTp.innerHTML = '빌리조는 Meta 공식 파트너사가 직접 운영하는<br>AI 렌탈 비교, 직계약 서비스입니다.';
      var bjEb = bjTrust.querySelector('.badge-hero');
      if (bjEb) bjEb.style.display = 'none';
      if (!bjTrust.querySelector('.bj-trust-partners')) {
        var bjTrustPartners = document.createElement('div');
        bjTrustPartners.className = 'bj-trust-partners';
        bjTrustPartners.setAttribute('aria-label', 'Meta 공식 파트너 로고');
        bjTrustPartners.innerHTML =
          '<div class="bj-trust-partner"><img src="' + bjInjectAsset('images/meta-business-partner.webp') + '" alt="Meta Business Partner" loading="lazy" decoding="async"></div>';
        if (bjTp && bjTp.parentNode) bjTp.parentNode.insertBefore(bjTrustPartners, bjTp.nextSibling);
        else bjTrust.appendChild(bjTrustPartners);
      }
      var bjTrustChips = bjTrust.querySelector('.trust-chips');
      if (bjTrustChips && !bjTrustChips.textContent.match(/AI\s*큐레이션/)) {
        var bjAiChip = document.createElement('span');
        bjAiChip.className = 'trust-chip';
        bjAiChip.textContent = 'AI 큐레이션 견적비교';
        bjTrustChips.appendChild(bjAiChip);
      }
      if (!bjTrust.querySelector('.bj-trust-actions')) {
        var bjTrustActions = document.createElement('div');
        bjTrustActions.className = 'bj-trust-actions';
        bjTrustActions.innerHTML = '<button type="button" class="bj-trust-cta" data-bj-consult>3초 견적/제품 추천 받기</button>';
        if (bjTrustChips && bjTrustChips.parentNode) bjTrustChips.parentNode.insertBefore(bjTrustActions, bjTrustChips.nextSibling);
        else bjTrust.appendChild(bjTrustActions);
      }
      Array.prototype.forEach.call(bjTrust.querySelectorAll('.bj-trust-cta'), function(btn) {
        btn.textContent = '3초 견적/제품 추천 받기';
      });
    }

    // 기존 브릿지 캡션("오래 사용할 가전인데...")은 신뢰 카드로 대체한다.
    if (!document.getElementById('bj-bridge-css')) {
      var bs = document.createElement('style');
      bs.id = 'bj-bridge-css';
      bs.textContent = '.bj-bridge{display:none!important;order:2;text-align:center;padding:16px 20px;background:transparent}' +
        '.bj-bridge .bj-bq{font-size:48px;color:#c2c6d2;font-weight:800;line-height:.7}' +
        '.bj-bridge p{margin:6px 0;font-size:34px;font-weight:800;line-height:1.6;letter-spacing:-.02em;color:#0838f8;word-break:keep-all}' +
        '.bj-bridge p b{color:#0838f8}' +
        '@media(max-width:768px){.bj-bridge{padding:12px 18px}.bj-bridge p{font-size:21px;margin:4px 0}.bj-bridge .bj-bq{font-size:30px}}';
      (document.head || document.documentElement).appendChild(bs);
    }
    Array.prototype.forEach.call(pageEl.querySelectorAll('.bj-bridge'), function(br){ br.remove(); });

    // 신뢰 카드 아래 "부담없이 시작하세요" 첫 문구/칩은 하단 보장 내용과 중복이라 제거한다. (2026-08-12)
    Array.prototype.forEach.call(pageEl.querySelectorAll('.zone section'), function(sec) {
      if (sec.getAttribute('data-bj-afford-removed')) return;
      var text = sec.textContent || '';
      if (text.indexOf('다양한 가전 제품') !== -1 && text.indexOf('최대 72개월') !== -1 && sec.querySelector('.badge-list')) {
        sec.setAttribute('data-bj-afford-removed', '1');
        sec.remove();
      }
    });

    function bjRenameHomeReviewBenefits() {
      Array.prototype.forEach.call(pageEl.querySelectorAll('.rv-gift'), function(el) {
        var t = el.textContent || '';
        if (t.indexOf('예상 지원금') !== -1) el.textContent = t.replace(/예상\s*지원금/g, '비밀 혜택');
      });
    }
    function bjRenameHomeReviewAuthors() {
      var names = {
        'CHP-7220N': '코웨이 아이콘3 냉온정수기',
        'CP-7220N': '코웨이 아이콘3 냉정수기',
        'CHPI-7430N': '코웨이 아이콘 얼음정수기',
        'CHPI-7410N': '코웨이 아이콘 얼음정수기',
        'CPI-7410N': '코웨이 아이콘 얼음정수기',
        'CHP-7212N': '코웨이 아이콘 프로 2.0 냉온정수기'
      };
      Array.prototype.forEach.call(pageEl.querySelectorAll('.review-track .review-item'), function(item) {
        var author = item.querySelector('.author');
        if (!author) return;
        var gift = item.querySelector('.rv-gift[data-model]');
        var raw = (author.textContent || '').replace(/\s+/g, ' ').trim();
        var model = gift ? (gift.getAttribute('data-model') || '') : '';
        if (!model) {
          var m = raw.match(/^([^·\s]+)/);
          model = m ? m[1] : '';
        }
        var product = names[model] || raw.replace(/\s*·\s*.*$/, '');
        if (!product || product.indexOf('공식') !== -1) return;
        product = product.replace(/^코웨이\s+/, '');
        author.textContent = '(코웨이 공식) ' + product + ' · 구매자후기';
        author.setAttribute('title', author.textContent);
      });
    }
    function bjBuildTwoRowReviewMarquee() {
      var reviewSection = pageEl.querySelector('.review-section');
      if (!reviewSection || reviewSection.getAttribute('data-bj-review-rows') === '2') return;
      var originalWrap = reviewSection.querySelector('.review-track-wrap');
      var originalTrack = originalWrap && originalWrap.querySelector('.review-track');
      if (!originalWrap || !originalTrack) return;
      var items = Array.prototype.slice.call(originalTrack.children).filter(function (node) {
        return node.classList && node.classList.contains('review-item');
      });
      if (items.length < 4) return;

      function signature(item) {
        var photo = item.querySelector('.rv-photo');
        var quote = item.querySelector('.quote');
        var author = item.querySelector('.author');
        return [photo && photo.getAttribute('src'), quote && quote.textContent, author && author.textContent].join('|');
      }
      var sourceItems = items;
      if (items.length % 2 === 0) {
        var half = items.length / 2;
        var repeated = true;
        for (var i = 0; i < half; i++) {
          if (signature(items[i]) !== signature(items[i + half])) { repeated = false; break; }
        }
        if (repeated) sourceItems = items.slice(0, half);
      }
      if (sourceItems.length < 2) return;

      var splitAt = Math.ceil(sourceItems.length / 2);
      var rows = [sourceItems.slice(0, splitAt), sourceItems.slice(splitAt)];
      if (rows[0].length < 5 || rows[1].length < 5) return;

      function createRow(rowItems, reverse, rowNumber) {
        var wrap = originalWrap.cloneNode(false);
        wrap.setAttribute('data-bj-review-row', String(rowNumber));
        wrap.setAttribute('tabindex', '0');
        wrap.setAttribute('aria-label', '고객 후기 ' + rowNumber + '행 슬라이드');
        var track = document.createElement('div');
        track.className = 'review-track' + (reverse ? ' bj-review-track-reverse' : '');
        track.setAttribute('role', 'list');
        track.setAttribute('aria-label', '고객 후기 ' + rowNumber + '행');
        track.setAttribute('aria-live', 'off');
        var firstSet = document.createElement('div');
        firstSet.className = 'review-track-set';
        rowItems.forEach(function (item) {
          var clone = item.cloneNode(true);
          clone.setAttribute('role', 'listitem');
          firstSet.appendChild(clone);
        });
        var duplicateSet = firstSet.cloneNode(true);
        duplicateSet.setAttribute('aria-hidden', 'true');
        Array.prototype.forEach.call(duplicateSet.querySelectorAll('[role="listitem"]'), function (item) {
          item.removeAttribute('role');
        });
        track.appendChild(firstSet);
        track.appendChild(duplicateSet);
        wrap.appendChild(track);
        return wrap;
      }

      var firstRow = createRow(rows[0], false, 1);
      var secondRow = createRow(rows[1], false, 2);
      originalWrap.parentNode.insertBefore(firstRow, originalWrap);
      originalWrap.parentNode.insertBefore(secondRow, originalWrap);
      originalWrap.parentNode.removeChild(originalWrap);
      reviewSection.setAttribute('data-bj-review-rows', '2');
      reviewSection.setAttribute('data-bj-review-layout', 'landscape');
      var reviewZone = reviewSection.closest && reviewSection.closest('.zone');
      if (reviewZone) reviewZone.setAttribute('data-bj-wide-card-section', '1');
    }
    function bjNormalizeHomeReviews() {
      bjBuildTwoRowReviewMarquee();
      bjRenameHomeReviewBenefits();
      bjRenameHomeReviewAuthors();
    }
    bjNormalizeHomeReviews();
    [500, 1500, 3000].forEach(function(t) { setTimeout(bjNormalizeHomeReviews, t); });

    // 혜택 2×2 섹션(시안 Image #19) 신규 삽입 — 신청방법(8) 뒤 order 9 (bg-unify 전에 생성해 배경 자동 교차) (2026-07-03)
    if (!pageEl.querySelector('.bj-ben-zone')) {
      var bjBenZone = document.createElement('div');
      bjBenZone.className = 'zone bj-ben-zone';
      bjBenZone.style.order = '8';
      var bjBen = [
        { no: '01', lb: '지원금', ic: '#i-gift', t: '최대 지원금<br>+ 사은품 제공' },
        { no: '02', lb: '할인', ic: '#i-ticket', t: '최대 15개월반값<br>or 최대 50% 할인' },
        { no: '03', lb: '추가할인', ic: '#i-coins', t: '타사 제품 이용 시<br>10% + 추가할인' },
        { no: '04', lb: '제휴카드', ic: '#i-card', t: '제휴카드<br>할인혜택' }
      ];
      var bjBenCards = bjBen.map(function (c) {
        return '<div class="diff-card bj-svc-card"><div class="num-circle">' + c.no + ' ' + c.lb + '</div>' +
          '<div class="icon"><svg class="ico"><use href="' + c.ic + '"></use></svg></div>' +
          '<div class="t">' + c.t + '</div></div>';
      }).join('');
      bjBenZone.innerHTML = '<section>' +
        '<div class="bj-ben-hd">' +
        '<div class="bj-ben-h">잠깐! <strong>혜택도 든든하게</strong> 챙겨야죠</div></div>' +
        '<div class="diff-grid bj-ben-grid" data-bj-svc="1">' + bjBenCards + '</div>' +
        '</section>';
      pageEl.appendChild(bjBenZone);
    }

    // live/meta 랜딩과 같은 톤의 밝은 FAQ 섹션을 메인 하단에도 추가한다. (2026-08-12)
    if (!document.getElementById('bj-home-faq-css')) {
      var bjFaqCss = document.createElement('style');
      bjFaqCss.id = 'bj-home-faq-css';
      bjFaqCss.textContent =
        '.bj-home-faq-zone{display:block;width:100%!important;max-width:none!important;margin-left:0!important;margin-right:0!important;padding-left:0!important;padding-right:0!important;background:#fff!important}' +
        'body .m_outer>.bj-home-faq-zone>section,#bj-v5-injected>.bj-home-faq-zone>section{width:calc(100% - 32px)!important;max-width:920px!important;box-sizing:border-box;margin:0 auto!important;padding:40px 0!important;text-align:center}' +
        '.bj-home-faq-head{text-align:center;margin:0 auto 24px}' +
        '.bj-home-faq-eye{margin:0 0 7px;color:#0838f8;font-size:13px;font-weight:900;letter-spacing:.08em}' +
        '.bj-home-faq-title{margin:0;color:#111827;font-size:28px;font-weight:900;line-height:1.28;letter-spacing:0}' +
        '.bj-home-faq-list{display:grid;gap:9px;width:100%;margin:0 auto}' +
        '.bj-home-faq-item{border:1px solid #dfeaf6;border-radius:14px;background:#fff;overflow:hidden;box-shadow:0 8px 22px rgba(21,64,120,.07)}' +
        '.bj-home-faq-item[open]{border-color:#bfd3ff;box-shadow:0 12px 28px rgba(21,64,120,.1)}' +
        '.bj-home-faq-item summary{position:relative;display:grid;grid-template-columns:30px minmax(0,1fr);align-items:start;gap:10px;list-style:none;cursor:pointer;padding:17px 50px 17px 18px;color:#17253a;font-size:16px;font-weight:900;line-height:1.35;letter-spacing:0;word-break:keep-all;text-align:left}' +
        '.bj-home-faq-item summary::-webkit-details-marker{display:none}' +
        '.bj-home-faq-item summary:focus-visible{outline:3px solid rgba(8,56,248,.28);outline-offset:-3px;border-radius:13px}' +
        '.bj-home-faq-item summary:after{content:"";position:absolute;right:20px;top:50%;width:9px;height:9px;border-right:2px solid #7d8da3;border-bottom:2px solid #7d8da3;transform:translateY(-70%) rotate(45deg);transition:transform .2s ease,border-color .2s ease}' +
        '.bj-home-faq-item[open] summary:after{border-color:#0838f8;transform:translateY(-25%) rotate(-135deg)}' +
        '.bj-home-faq-label{display:inline-flex;align-items:center;justify-content:center;width:30px;height:30px;border-radius:9px;box-sizing:border-box;background:#0838f8;color:#fff;font-size:14px;font-weight:900;line-height:1;letter-spacing:0}' +
        '.bj-home-faq-answer{display:grid;grid-template-columns:30px minmax(0,1fr);align-items:start;gap:10px;padding:0 18px 17px;color:#526174;font-size:14px;line-height:1.7;word-break:keep-all;text-align:left}' +
        '.bj-home-faq-answer>.bj-home-faq-label{background:#eef4ff;color:#0838f8;border:1px solid #c9d8ff}' +
        '.bj-home-faq-answer-body{min-width:0;padding-top:3px}' +
        '.bj-home-faq-answer b{color:#17253a}' +
        '.bj-home-faq-note{margin-top:10px;padding:10px 12px;border-radius:10px;background:#eef4ff;color:#17253a;font-weight:800;font-variant-numeric:tabular-nums}' +
        '.bj-home-faq-steps{display:flex;flex-wrap:wrap;gap:7px;margin-top:12px}' +
        '.bj-home-faq-steps span{display:inline-flex;align-items:center;border-radius:999px;background:#eef4ff;color:#0838f8;padding:6px 11px;font-size:12px;font-weight:900}' +
        '@media(max-width:767px){body .m_outer>.bj-home-faq-zone>section,#bj-v5-injected>.bj-home-faq-zone>section{width:calc(100% - 16px)!important;padding:32px 0!important}.bj-home-faq-title{font-size:22px}.bj-home-faq-item summary{grid-template-columns:28px minmax(0,1fr);gap:9px;padding:15px 44px 15px 15px;font-size:14px}.bj-home-faq-item summary:after{right:17px}.bj-home-faq-label{width:28px;height:28px;font-size:13px;border-radius:8px}.bj-home-faq-answer{grid-template-columns:28px minmax(0,1fr);gap:9px;padding:0 15px 15px;font-size:13.5px}}';
      (document.head || document.documentElement).appendChild(bjFaqCss);
    }
    if (!document.querySelector('.bj-home-faq-zone')) {
      var bjHomeFaqZone = document.createElement('div');
      bjHomeFaqZone.className = 'zone bj-home-faq-zone';
      bjHomeFaqZone.setAttribute('data-bj-home-final-section', 'faq');
      bjHomeFaqZone.innerHTML = '<section>' +
        '<div class="bj-home-faq-head"><div class="bj-home-faq-eye">FAQ</div><h2 class="bj-home-faq-title">많이 묻는 질문</h2></div>' +
        '<div class="bj-home-faq-list">' +
        '<details class="bj-home-faq-item" open><summary><span class="bj-home-faq-label" aria-hidden="true">Q.</span><span>본사에서 신청하는 것보다 비싼가요?</span></summary><div class="bj-home-faq-answer"><span class="bj-home-faq-label" aria-hidden="true">A.</span><div class="bj-home-faq-answer-body">아닙니다. <b>월 렌탈료는 제조사가 정한 금액</b>이라 어디에서 신청하셔도 약정별 요금은 같습니다. 제품·품질·설치·A/S 모두 본사를 통해 동일하게 진행됩니다. 차이가 나는 건 <b>가입 시 받는 혜택</b>뿐입니다.</div></div></details>' +
        '<details class="bj-home-faq-item"><summary><span class="bj-home-faq-label" aria-hidden="true">Q.</span><span>중도 해지하면 위약금이 얼마인가요?</span></summary><div class="bj-home-faq-answer"><span class="bj-home-faq-label" aria-hidden="true">A.</span><div class="bj-home-faq-answer-body">의무사용기간 내 해지 시 아래 기준으로 발생합니다. 브랜드마다 차이가 있어, 상담 시 해당 제품의 정확한 금액을 먼저 알려드린 뒤 진행합니다.<div class="bj-home-faq-note">잔여 렌탈료의 10% + 면제받은 등록비·설치비</div></div></div></details>' +
        '<details class="bj-home-faq-item"><summary><span class="bj-home-faq-label" aria-hidden="true">Q.</span><span>약정이 끝나면 제품은 제 것이 되나요?</span></summary><div class="bj-home-faq-answer"><span class="bj-home-faq-label" aria-hidden="true">A.</span><div class="bj-home-faq-answer-body">인수형 렌탈은 약정 종료 후 추가 비용 없이 소유권이 이전됩니다. 다만 <b>소유권 이전 전에 해지</b>하면 위약금이 없더라도 철거 비용이 발생할 수 있습니다. 소유권 이전형이 아닌 상품도 있어 상담 시 구분해 안내드립니다.</div></div></details>' +
        '<details class="bj-home-faq-item"><summary><span class="bj-home-faq-label" aria-hidden="true">Q.</span><span>제휴카드는 꼭 만들어야 하나요?</span></summary><div class="bj-home-faq-answer"><span class="bj-home-faq-label" aria-hidden="true">A.</span><div class="bj-home-faq-answer-body">아닙니다. 제휴카드 없이도 가입할 수 있으며 이 경우 정상 렌탈료가 적용됩니다. 카드 할인은 <b>전월 실적 조건</b>이 있어 실적 미달 시 할인 폭이 줄어듭니다.</div></div></details>' +
        '<details class="bj-home-faq-item"><summary><span class="bj-home-faq-label" aria-hidden="true">Q.</span><span>신용조회를 하나요?</span></summary><div class="bj-home-faq-answer"><span class="bj-home-faq-label" aria-hidden="true">A.</span><div class="bj-home-faq-answer-body">렌탈은 할부금융 형태라 가입 시 신용 확인이 필요합니다. 만 19세 이상·정상 신용 고객 대상이며, 조회 전 반드시 사전 동의를 받습니다.</div></div></details>' +
        '<details class="bj-home-faq-item"><summary><span class="bj-home-faq-label" aria-hidden="true">Q.</span><span>신청하면 어떻게 진행되나요?</span></summary><div class="bj-home-faq-answer"><span class="bj-home-faq-label" aria-hidden="true">A.</span><div class="bj-home-faq-answer-body">상담에서 제품과 약정을 확정한 뒤 설치 일정을 잡습니다. 재고·지역에 따라 당일~3일 내 설치가 가능합니다.<div class="bj-home-faq-steps"><span>1 상담</span><span>2 제품·약정 선택</span><span>3 신청서 작성</span><span>4 설치</span></div></div></div></details>' +
        '</div></section>';
      var bjHomeFaqHost = pageEl.closest && pageEl.closest('.m_outer');
      (bjHomeFaqHost || pageEl).appendChild(bjHomeFaqZone);
    }

    // 배경 전체 화이트 통일 (하늘색·회색 제거, Jun 요청) — .hero(파란 트러스트 카드)만 제외 (2026-07-03)
    var bjSecs = Array.prototype.slice.call(pageEl.children).filter(function(z) {
      return z.style.display !== 'none' && (z.classList.contains('zone') || z.classList.contains('bj-bridge'));
    });
    bjSecs.forEach(function(z) { z.style.setProperty('background-color', '#ffffff', 'important'); });
    // 컨테이너·섹션 간격도 흰색 (회색 gap/부모 배경 비침 방지) (2026-07-03)
    pageEl.style.setProperty('background-color', '#ffffff', 'important');
    // 조상 중 회색(.m_outer 등) 배경 → 흰색 (컨테이너보다 넓어 좌우·상단 회색 비침 방지) (2026-07-03)
    var bjAnc = pageEl.parentElement;
    while (bjAnc && bjAnc !== document.body) {
      var bjAncBg = getComputedStyle(bjAnc).backgroundColor;
      if (bjAncBg && bjAncBg !== 'rgba(0, 0, 0, 0)' && bjAncBg !== 'transparent' && bjAncBg !== 'rgb(255, 255, 255)') {
        bjAnc.style.setProperty('background-color', '#ffffff', 'important');
      }
      bjAnc = bjAnc.parentElement;
    }

    // 브랜드 로고 그리드 → 가로 마퀴 (시안 디자인 맞춤, 카피 유지) — 셀을 트랙으로 감싸고 복제해 무한 루프
    var bjBrandGrid = pageEl.querySelector('.brand-grid');
    if (bjBrandGrid && !bjBrandGrid.getAttribute('data-bjmq')) {
      bjBrandGrid.setAttribute('data-bjmq', '1');
      if (!bjBrandGrid.querySelector('img[alt*="Dyson"], img[alt*="다이슨"]')) {
        var bjSamsungCell = Array.prototype.slice.call(bjBrandGrid.children).find(function(cell) {
          var img = cell && cell.querySelector ? cell.querySelector('img') : null;
          var alt = img ? (img.getAttribute('alt') || '') : '';
          return /samsung|삼성/i.test(alt);
        });
        var bjInsertAfter = bjSamsungCell;
        [
          ['https://upload.wikimedia.org/wikipedia/commons/thumb/2/2f/Dyson_logo.svg/960px-Dyson_logo.svg.png', 'Dyson 다이슨'],
          ['https://upload.wikimedia.org/wikipedia/commons/thumb/4/41/Roborock_logo.svg/500px-Roborock_logo.svg.png', 'Roborock 로보락']
        ].forEach(function(brand) {
          var cell = document.createElement('div');
          cell.className = 'brand-cell';
          cell.innerHTML = '<img src="' + brand[0] + '" alt="' + brand[1] + '" loading="lazy" decoding="async">';
          if (bjInsertAfter && bjInsertAfter.parentNode === bjBrandGrid) {
            bjBrandGrid.insertBefore(cell, bjInsertAfter.nextSibling);
            bjInsertAfter = cell;
          } else {
            bjBrandGrid.appendChild(cell);
          }
        });
      }
      var bjCells = Array.prototype.slice.call(bjBrandGrid.children);
      var bjTrack = document.createElement('div');
      bjTrack.className = 'bj-brand-track';
      bjCells.forEach(function(c) { bjTrack.appendChild(c); });
      bjCells.forEach(function(c) { bjTrack.appendChild(c.cloneNode(true)); });
      bjBrandGrid.appendChild(bjTrack);
    }
    if (bjBrandGrid && !pageEl.querySelector('.brand-grid[data-bjmq-rev]')) {
      var bjBrandGrid2 = bjBrandGrid.cloneNode(true);
      bjBrandGrid2.setAttribute('data-bjmq-rev', '1');
      var bjTrack2 = bjBrandGrid2.querySelector('.bj-brand-track');
      if (bjTrack2) bjTrack2.classList.add('bj-brand-track-rev');
      bjBrandGrid.parentNode.insertBefore(bjBrandGrid2, bjBrandGrid.nextSibling);
    }

    // 신뢰도 섹션: 시안(Image #14)대로 "본사 동일 제품에" 헤딩 + 2번째 보장 바 추가 (2026-07-02)
    var bjBar1 = pageEl.querySelector('.highlight-bar');
    if (bjBar1 && !bjBar1.getAttribute('data-bj-bars')) {
      bjBar1.setAttribute('data-bj-bars', '1');
      // (0) 마퀴 위 헤딩(.lead)을 시안 카피로 교체 + 아래 헤딩과 동일 스타일 통일 (2026-07-02)
      var bjLead = bjBar1.parentElement.querySelector('.lead');
      if (bjLead) {
        bjLead.classList.add('bj-trust-sub');
        bjLead.innerHTML = '<strong>20+개 가전브랜드 본사·파트너사</strong>와<br>직계약하고 배송까지';
      }
      // (1) 마퀴와 보장 바 사이 헤딩 삽입
      var bjTh = document.createElement('p');
      bjTh.className = 'bj-trust-sub';
      bjTh.innerHTML = '본사 동일 제품에<br><strong>설치비·등록비 0원</strong>으로 부담없이';
      bjBar1.parentNode.insertBefore(bjTh, bjBar1);
      // (2) 1번째 바 복제 → "설치비·등록비 0원 보장"으로 리텍스트 + 동전 아이콘
      var bjBar2 = bjBar1.cloneNode(true);
      bjBar2.setAttribute('data-bj-bar2', '1');
      bjBar2.removeAttribute('data-bj-bars');
      var bjUse = bjBar2.querySelector('use');
      if (bjUse) bjUse.setAttribute('href', '#i-coins');
      var bjT = bjBar2.querySelector('.t');
      var bjD = bjBar2.querySelector('.d');
      if (bjT) bjT.textContent = '설치비 · 등록비 0원 보장';
      if (bjD) bjD.textContent = '설치·등록비 0원 + 최대 72개월 할부로 부담없는 시작';
      // (3) 두 보장 바를 1행 2열 래퍼로 감쌈 — PC 2열 나란히, 모바일 세로 스택 (2026-07-03)
      var bjBarsRow = document.createElement('div');
      bjBarsRow.className = 'bj-bars-row';
      bjBar1.parentNode.insertBefore(bjBarsRow, bjBar1);
      bjBarsRow.appendChild(bjBar1);
      bjBarsRow.appendChild(bjBar2);
    }
    var bjBarsRowReady = pageEl.querySelector('.bj-bars-row');
    var bjBarsZone = bjBarsRowReady && bjBarsRowReady.closest && bjBarsRowReady.closest('.zone');
    if (bjBarsZone) bjBarsZone.setAttribute('data-bj-wide-card-section', '1');

    // 중복 설명이던 레거시 서비스 4카드 섹션은 홈에서 제거한다. 신규 혜택 01~04 카드는 유지한다. (2026-11-22)
    Array.prototype.forEach.call(pageEl.querySelectorAll('.diff-grid:not([data-bj-svc])'), function (grid) {
      if (grid.closest && grid.closest('.bj-ben-zone')) return;
      var legacyZone = grid.closest && grid.closest('.zone');
      var legacySection = grid.closest && grid.closest('section');
      var removalTarget = legacyZone && legacyZone.parentElement === pageEl ? legacyZone :
        (legacySection && legacySection.parentElement === pageEl ? legacySection : null);
      if (!removalTarget || (removalTarget.textContent || '').indexOf('본사보다 빌리조가 좋은') === -1) return;
      removalTarget.remove();
    });

    // 큐레이션 섹션(빌리조만의 컨설팅) 헤딩+설명을 시안(Image #18)대로 교체 (2026-07-03)
    var bjCurZone = null;
    Array.prototype.forEach.call(pageEl.querySelectorAll('.zone'), function (z) {
      if ((z.textContent || '').indexOf('최저가 가전 라인업') !== -1) bjCurZone = z;
    });
    if (bjCurZone && !bjCurZone.getAttribute('data-bj-cur')) {
      bjCurZone.setAttribute('data-bj-cur', '1');
      var bjCurLead = bjCurZone.querySelector('.lead');
      if (bjCurLead) bjCurLead.innerHTML = '나의 라이프스타일에 맞춘<br><strong>무료 큐레이션 서비스</strong>';
      var bjCurDesc = bjCurZone.querySelector('.desc');
      if (bjCurDesc) bjCurDesc.innerHTML = '가격, 크기, 관리 등등 개인별 조건을 넣기만 하면<br>매니저가 최적의 조합을 1:1 맞춤 설계해 드립니다.';
      var bjSteps = bjCurZone.querySelector('.steps-grid');
      if (bjSteps && (bjSteps.textContent || '').indexOf('더할수록 커지는 혜택') === -1) {
        var cards = bjSteps.querySelectorAll('.step-card');
        if (cards[2]) cards[2].classList.remove('accent');
        var bjStep4 = document.createElement('div');
        bjStep4.className = 'step-card accent';
        bjStep4.innerHTML =
          '<div class="step-num"><span class="n">04</span><span class="lbl">BENEFIT</span></div>' +
          '<div class="step-icon-wrap"><svg class="ico"><use href="#i-gift"></use></svg></div>' +
          '<div class="step-t"><span class="nb">더할수록 커지는 혜택 설계</span></div>' +
          '<div class="step-d"><span class="nb">2개 이상 함께 신청하면</span><br><strong><span class="nb">제품별 혜택을 합산</span></strong>해 최종 안내</div>';
        bjSteps.appendChild(bjStep4);
      }
    }
    Array.prototype.forEach.call(pageEl.querySelectorAll('.rv-multi'), function (el) {
      el.remove();
    });

    // 신청방법 섹션 헤딩: "어렵지 않아요!" → "렌탈? 어렵지 않아요!" (서브는 유지) (2026-07-03)
    Array.prototype.forEach.call(pageEl.querySelectorAll('.lead'), function (ld) {
      if (!ld.getAttribute('data-bj-apply') && (ld.textContent || '').indexOf('어렵지 않아요') !== -1) {
        ld.setAttribute('data-bj-apply', '1');
        var bjSub = ld.querySelector('.sub-inline');
        // 헤딩 텍스트 파란색 (Jun 요청) — .lead strong = v5 파란색 (2026-07-03)
        ld.innerHTML = '<strong>렌탈? 어렵지 않아요!</strong><br>' + (bjSub ? bjSub.outerHTML : '');
      }
    });

    // FAQ 섹션 → 다크 푸터 블록 (시안 Image #25): 상담 헤더 + FAQ + 푸터 nav/저작권, 원본 푸터 숨김 (2026-07-03)
    function bjInjectAsset(path) {
      var scripts = document.getElementsByTagName('script');
      for (var i = scripts.length - 1; i >= 0; i--) {
        var src = scripts[i].src || '';
        if (src.indexOf('billyjo-inject@') !== -1 && src.indexOf('/inject.js') !== -1) {
          return src.replace(/\/inject\.js(?:\?.*)?$/, '/' + path);
        }
      }
      return 'https://cdn.jsdelivr.net/gh/billyjo-appsilon/billyjo-inject@main/' + path;
    }
    if (!document.getElementById('bj-footer-css')) {
      var bjFC = document.createElement('style');
      bjFC.id = 'bj-footer-css';
      bjFC.textContent =
        '.bj-footer{border-radius:22px 22px 0 0 !important;overflow:hidden;padding:0 !important;margin-top:10px}' +
        '.bj-footer > section{padding:0 !important;max-width:none !important;margin:0 !important;width:auto !important}' +
        // 원본 고객센터 zone 전체 숨김(다크 푸터로 일원화) — CS 헤더(.cs__top/.m_customer) + 렌탈 주문혜택 슬라이더(.cs__benefit) 모두 제거. .new-cs 통째 숨겨 잔여 패딩(PC 75+90px, 모바일 35px)까지 제거 (2026-07-06)
        '.new-cs{display:none !important}' +
        // 상단 "자주 묻는 질문" pill 숨김(푸터 이동으로 eyebrow 숨김 스코프 벗어남) + 마지막 FAQ 하단 보더 제거(foot-nav 보더와 겹침) (2026-07-03)
        '.bj-footer .pill-wrap,.bj-footer .pill{display:none !important}' +
        '.bj-footer .faq details:last-of-type{border-bottom:0 !important}' +
        '.bj-fsupport{text-align:center;padding:38px 20px 30px;border-bottom:1px solid rgba(255,255,255,.09)}' +
        '.bj-fs-ic{width:52px;height:52px;margin:0 auto 16px;border-radius:50%;background:rgba(255,255,255,.09);display:flex;align-items:center;justify-content:center}' +
        '.bj-fs-ic .ico{width:26px;height:26px;color:#fff;stroke:#fff}' +
        '.bj-fs-lb{color:#aab2c5;font-size:13px;font-weight:600;letter-spacing:-.01em}' +
        '.bj-fs-tel{color:#fff;font-size:32px;font-weight:800;letter-spacing:.01em;margin:10px 0 8px}' +
        '.bj-fs-hr{color:#7e879c;font-size:12.5px}' +
        '.bj-footer .faq-wrap{padding:6px 22px !important;background:transparent !important}' +
        '.bj-footer .faq{background:transparent !important;box-shadow:none !important;border-radius:0 !important;padding:0 !important;border:0 !important}' +
        '.bj-footer .faq details{border-bottom:1px solid rgba(255,255,255,.09) !important;background:transparent !important}' +
        '.bj-footer .faq summary{color:#fff !important;font-size:15px !important;font-weight:700 !important;padding:18px 2px !important;justify-content:space-between !important;align-items:center !important;gap:12px}' +
        '.bj-footer .faq summary::before{display:none !important}' +
        '.bj-footer .faq summary::after{content:"" !important;display:block !important;flex:0 0 auto !important;width:8px;height:8px;border:2px solid #8b93a7 !important;border-left:0 !important;border-top:0 !important;border-radius:0 !important;background:none !important;transform:rotate(45deg);margin-right:2px;transition:transform .2s}' +
        '.bj-footer .faq details[open] summary::after{transform:rotate(-135deg)}' +
        '.bj-footer .answer{color:#aab2c5 !important;font-size:13.5px !important;line-height:1.7 !important;padding:0 2px 18px !important;background:transparent !important}' +
        '.bj-footer .answer b{color:#dbe0ea !important}' +
        '.bj-fnav{display:flex;flex-wrap:wrap;justify-content:center;gap:8px 18px;padding:24px 20px 14px;border-top:1px solid rgba(255,255,255,.09)}' +
        '.bj-fnav a{color:#c4cbdb;font-size:13px;text-decoration:none;font-weight:500}' +
        '.bj-fpartners{display:flex;justify-content:center;align-items:center;gap:10px;flex-wrap:wrap;padding:22px 20px 0;border-top:1px solid rgba(255,255,255,.09)}' +
        '.bj-fpartner{width:148px;height:54px;padding:10px 14px;border-radius:12px;background:#fff;border:1px solid rgba(255,255,255,.14);box-shadow:0 10px 24px rgba(0,0,0,.18);display:flex;align-items:center;justify-content:center}' +
        '.bj-fpartner img{display:block;width:100%;height:100%;object-fit:contain}' +
        '@media(max-width:420px){.bj-fpartners{gap:8px}.bj-fpartner{width:min(43vw,148px);height:50px;padding:9px 11px}}' +
        '.bj-finfo{text-align:center;color:#6b7488;font-size:11.5px;line-height:1.75;padding:6px 20px 36px}';
      (document.head || document.documentElement).appendChild(bjFC);
    }
    var bjFaqZone = null;
    Array.prototype.forEach.call(pageEl.querySelectorAll('.zone'), function (z) {
      if ((z.textContent || '').indexOf('본사와 가격 차이') !== -1) bjFaqZone = z;
    });
    if (bjFaqZone && !bjFaqZone.getAttribute('data-bj-footer')) {
      bjFaqZone.setAttribute('data-bj-footer', '1');
      bjFaqZone.classList.add('bj-footer');
      bjFaqZone.style.setProperty('background-color', '#1c2033', 'important');
      var bjFaqSec = bjFaqZone.querySelector('section') || bjFaqZone;
      var bjSup = document.createElement('div');
      bjSup.className = 'bj-fsupport';
      bjSup.innerHTML = '<div class="bj-fs-ic"><svg class="ico"><use href="#i-headphones"></use></svg></div>' +
        '<div class="bj-fs-lb">고객 상담 운영 · 평일 09:00~18:00 (주말·공휴일 휴무)</div>' +
        // 대표번호 — 사이트 상단 고객센터 블록(070-4918-7683)과 같은 번호로 (2026-07-30)
        '<div class="bj-fs-tel"><a href="tel:07049187683" style="color:inherit;text-decoration:none">070-4918-7683</a></div>' +
        '<div class="bj-fs-hr">궁금한 점은 언제든 편하게 문의해 주세요</div>';
      bjFaqSec.insertBefore(bjSup, bjFaqSec.firstChild);
      var bjFnav = document.createElement('div');
      bjFnav.className = 'bj-fnav';
      // 푸터 링크 = 개인정보처리방침(법정 필수) + 1:1 문의(→간편문의 페이지). 회사소개·이용약관·제휴문의는 실제 페이지 없어 제외 (2026-07-07)
      bjFnav.innerHTML = '<a href="/html/dh/privacy_policy">개인정보처리방침</a><a href="/html/dh/counsel">1:1 문의</a><a href="https://guide.billyjo.co.kr/guide" target="_blank" rel="noopener">렌탈 가이드</a>';
      bjFaqSec.appendChild(bjFnav);
      var bjFinfo = document.createElement('div');
      bjFinfo.className = 'bj-finfo';
      // 공정위 통신판매 사업자정보 확인 링크(전자상거래법 표시 대상) — 푸터 맨 아래(저작권 다음)에 배치, 팝업 오픈 (2026-07-07)
      bjFinfo.innerHTML = '(주)빌리조 · 사업자등록번호 578-88-03319 · 통신판매업신고 별도 표기<br>서울 강남구 영동대로128 · © BillyJo. All rights reserved.<br><a href="https://www.ftc.go.kr/info/bizinfo/communicationViewPopup.jsp?wrkr_no=5788803319" target="_blank" rel="noopener" onclick="window.open(this.href,\'ftcComm\',\'width=750,height=700,scrollbars=yes\');return false;" style="color:#aab2c5;text-decoration:underline">사업자정보 확인</a>';
      bjFaqSec.appendChild(bjFinfo);
      // 다크 푸터를 페이지 맨 하단으로 이동 — 원본 푸터(.new-footer, 진짜 맨끝) 바로 앞에 삽입 (2026-07-03)
      var bjOrigFoot = document.querySelector('.new-footer');
      if (bjOrigFoot) {
        bjOrigFoot.style.setProperty('display', 'none', 'important');
        bjOrigFoot.parentNode.insertBefore(bjFaqZone, bjOrigFoot);
      } else if (pageEl.parentElement) {
        pageEl.parentElement.appendChild(bjFaqZone);
      }
    }
  }

  /* 후기 카드 '예상 지원금' 배지 최신화 (2026-07-31)
     배지 값을 HTML 에 박아두면 매달 수수료가 바뀔 때 옛 금액이 그대로 남는다 — 고객 노출
     금액이라 그러면 안 된다. 정책 수집 잡이 발행하는 review-gift.json(수수료×0.8, 10만원
     단위)을 읽어 data-model 별로 덮어쓴다. 못 읽으면 HTML 의 기존 값을 그대로 둔다. */
  var GIFT_URL = 'https://raw.githubusercontent.com/billyjo-appsilon/billyjo-inject/main/data/review-gift.json';
  function refreshGiftBadges(root) {
    var badges = (root || document).querySelectorAll('.rv-gift[data-model]');
    if (!badges.length) return;
    fetch(GIFT_URL, { cache: 'no-cache' })
      .then(function(r) { return r.ok ? r.json() : null; })
      .then(function(j) {
        var tiers = j && j.tiers;
        if (!tiers) return;
        Array.prototype.forEach.call(badges, function(b) {
          var t = tiers[b.getAttribute('data-model')];
          if (t) b.textContent = '예상 지원금 ' + t + '만원 이상';
          else b.style.display = 'none';   // 이번 달 정책이 없으면 금액을 지어내지 않는다
        });
      })
      .catch(function() { /* 기존 값 유지 */ });
  }

  function injectContent(html) {
    if (isInjected()) return;
    var target = findTargetHeading();
    if (!target) return;
    try {
      var doc = new DOMParser().parseFromString(html, 'text/html');
      var v5Style = doc.querySelector('style');
      var v5Sprite = doc.querySelector('body > svg[aria-hidden="true"]');
      var v5Page = doc.querySelector('.page');

      if (v5Style && !document.getElementById('bj-v5-css')) {
        var s = document.createElement('style');
        s.id = 'bj-v5-css';
        s.textContent = v5Style.textContent.replace(
          /url\((['"]?)\.\/images\//g,
          "url($1" + CDN_BASE + "/images/"
        );
        document.head.appendChild(s);
      }
      if (v5Sprite && !document.getElementById('bj-v5-sprite')) {
        var sprite = v5Sprite.cloneNode(true);
        sprite.id = 'bj-v5-sprite';
        document.body.appendChild(sprite);
      }
      if (!v5Page) return;

      // 이미지 src를 CDN 절대 경로로
      var imgs = v5Page.querySelectorAll('img');
      for (var ii = 0; ii < imgs.length; ii++) {
        var src = imgs[ii].getAttribute('src');
        if (src && src.indexOf('./images/') === 0) {
          imgs[ii].setAttribute('src', CDN_BASE + '/' + src.substring(2));
        }
      }
      var toneBanner = v5Page.querySelector('.tone-banner');
      if (toneBanner) toneBanner.parentNode.removeChild(toneBanner);

      var pageEl = v5Page.cloneNode(true);
      pageEl.id = INJECTED_ID;
      pageEl.setAttribute('data-bj-home-pending', '1');
      pageEl.style.setProperty('display', 'none', 'important');
      target.parentNode.insertBefore(pageEl, target);
      wrapZones(pageEl);
      reorderHome(pageEl);
      // Admin2가 소유하는 메인 섹션 노출 설정. 응답 전에도 대표 요청 기본값(두 구간 제외)을
      // 즉시 적용해 플래시를 막고, 공개 config 도착 시 저장값으로 다시 동기화한다.
      applyHomeSectionVisibility(pageEl, HOME_VISIBILITY_DEFAULTS);
      loadHomeSectionVisibility().then(function(visibility) {
        applyHomeSectionVisibility(pageEl, visibility);
      });
      pageEl.style.setProperty('display', 'none', 'important');
      // Fail open: if the promotion policy API is unavailable, reveal the v5
      // content instead of leaving the home page blank. In the normal path the
      // promotion renderer cancels this timer and releases both together.
      releaseTimer = setTimeout(function() {
        releaseHome('promotion-timeout');
      }, RELEASE_FALLBACK_MS);
      if (window.__bjHomePromotionSettled) {
        releaseHome(window.__bjHomePromotionSettled);
      }
    } catch (e) {
      var pending = document.getElementById(INJECTED_ID);
      if (pending && !pending.getAttribute('data-bj-home-released')) pending.remove();
      showNativeFallback('v5-inject-failed');
      console.error('[bj-v5] inject failed:', e);
    }
    refreshGiftBadges(document.getElementById(INJECTED_ID));
  }

  function start() {
    if (isInjected()) return;
    fetch(V5_URL)
      .then(function(r) { if (!r.ok) throw new Error('HTTP ' + r.status); return r.text(); })
      .then(function(html) {
        if (findTargetHeading()) { injectContent(html); return; }
        var observer = new MutationObserver(function() {
          if (findTargetHeading() && !isInjected()) {
            observer.disconnect();
            injectContent(html);
          }
        });
        observer.observe(document.body || document.documentElement, { childList: true, subtree: true });
        setTimeout(function() {
          observer.disconnect();
          if (!isInjected()) showNativeFallback('v5-target-timeout');
        }, 15000);
      })
      .catch(function(err) {
        showNativeFallback('v5-fetch-failed');
        console.error('[bj-v5] fetch failed:', err);
      });
  }

  // Fetch immediately so the static shell and the promotion API run in parallel
  // with HTML parsing rather than both waiting for DOMContentLoaded.
  start();
})();

// =============================================================================
// 자동생성카드(ai) 하단 유사상품 추천 (v0.7.1) — 100% 백엔드 API 구동
//   v0.7.1: 추천 카드에 전체 제품명 표시 (백엔드 product_names 저장소가 모델코드뿐인
//           이름을 "삼성전자 그랑데 통버블 세탁기 21kg"처럼 치환) + 모델코드 보조 라벨.
//   v0.6.8: 가격 미상(monthlyFee 0) 카드 — "0원/월"·가짜 할인 대신 "렌탈료 상세에서 확인".
//           (정수기 외 카테고리는 cards-index에 가격 없음)
//   admin2 /v1/products/recommendations 응답(topPick 1 + items 3 = 4카드)만 표시.
//   v0.6.5: 정적 fallback 3개 제거 — 라이브와 동일 데이터를 미리 그렸다가 덮어쓰던
//           중복 렌더 제거. API 응답 도착 후에만 위젯을 주입(응답 없으면 미표시).
//   v0.6.6: 카드 썸네일 보강 — productId로 빌리조 prod_view og:image를 동적 fetch
//           + sessionStorage 캐시 후 placeholder를 실제 이미지로 교체(hydrateThumbnails).
//   v0.6.7: 24578 한정 가드 제거 — 전체 /prod_view/{id} 상세페이지로 확대.
//           상품별 컨텍스트(detectPageProduct)로 API 호출, 추천 없으면 미표시.
//   롤백: 이 IIFE 또는 commit 자체를 revert + jsDelivr purge.
// =============================================================================
(function billyjoSimilarRecommendations() {
  // 전체 상품 상세페이지(/prod_view/{숫자id})에서 활성. 추천 산출은 백엔드 API가 상품별 수행.
  if (!/\/prod_view\/\d+/.test(location.pathname)) return;
  var INJECTED_FLAG = 'bj-reco-injected';

  // 24578(코웨이 아이콘 V2 얼음냉온정수기, 가정용 컴팩트) 매칭 추천.
  // ─────────────────────────────────────────────────────────────────────────────
  // 추천 선정 3원칙 (사용자 명시 — 백엔드 추천 API 동일 적용):
  //   1. 기능 ≥ 원본 (다운그레이드 금지). 원본이 얼음/냉/온/정 4기능이면 그 이상.
  //   2. 가격 ≤ 또는 ≈ 원본. 비슷한 가격이면 기능적 우위 필수.
  //      "비슷"은 카드할인가 ±20% 이내 권장 (예: 15,400원 → 12,300 ~ 18,500원).
  //   3. 페르소나 매칭 + 본사 수수료(incentive_amount) ↑ + 고객 후보 변경 메리트 필수.
  //      "메리트" = 기능 추가, 가격 절감, 위생/안전 강화, 사은품 한도 등 명확한 가치.
  // ─────────────────────────────────────────────────────────────────────────────
  // 추천 카드는 전적으로 백엔드 API(applyDynamicRecos)가 채운다. 정적 데이터 없음.
  var RECOMMENDATIONS = [];

  function injectStyle() {
    if (document.getElementById('bj-reco-style')) return;
    var s = document.createElement('style');
    s.id = 'bj-reco-style';
    s.textContent = "\
.bj-reco-section { margin-top: 24px; clear: both; }\
.bj-reco-header { display: flex; align-items: baseline; justify-content: space-between; flex-wrap: wrap; gap: 8px; margin-bottom: 16px; }\
.bj-reco-title { font-size: 18px; font-weight: 800; color: #1A1F36; display: flex; align-items: center; gap: 8px; margin: 0; }\
.bj-reco-title-icon { color: #0838F8; flex-shrink: 0; }\
.bj-reco-sub { font-size: 12px; color: #475569; }\
.bj-reco-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 12px; }\
.bj-reco-card { background: #fff; border: 1px solid #E5E9F2; border-radius: 18px; padding: 14px; text-decoration: none; color: inherit; transition: transform .18s, box-shadow .18s, border-color .18s; display: flex; flex-direction: column; gap: 10px; position: relative; cursor: pointer; }\
.bj-reco-card:hover { transform: translateY(-3px); box-shadow: 0 6px 18px rgba(20,30,80,.07); border-color: #4A6BFA; }\
.bj-reco-card.is-best { border-color: #0838F8; box-shadow: 0 0 0 2px rgba(8,56,248,.08); }\
.bj-reco-badge { position: absolute; top: -8px; left: 14px; background: #0838F8; color: #fff; font-size: 10px; font-weight: 700; padding: 3px 8px; border-radius: 6px; letter-spacing: .3px; }\
.bj-reco-badge.is-accent { background: #FF5A36; }\
.bj-reco-img { width: 100%; aspect-ratio: 4/3; border-radius: 12px; background: #F1F5F9; display: flex; align-items: center; justify-content: center; color: #94A3B8; font-size: 10px; text-align: center; line-height: 1.4; }\
.bj-reco-brand { font-size: 10px; color: #94A3B8; font-weight: 600; letter-spacing: .3px; }\
.bj-reco-name { font-size: 13px; font-weight: 700; color: #1A1F36; line-height: 1.35; display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden; min-height: 36px; }\
.bj-reco-model { font-size: 10px; color: #94A3B8; font-weight: 500; letter-spacing: .2px; margin-top: -4px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }\
.bj-reco-top-model { font-size: 11px; color: #9A3412; font-weight: 500; letter-spacing: .2px; opacity: .8; }\
.bj-reco-price-row { display: flex; align-items: baseline; gap: 6px; padding: 8px 0; border-top: 1px solid #E5E9F2; }\
.bj-reco-price { font-size: 17px; font-weight: 800; color: #0838F8; letter-spacing: -.5px; }\
.bj-reco-price-suffix { font-size: 10px; color: #94A3B8; }\
.bj-reco-price-diff { margin-left: auto; font-size: 10px; font-weight: 700; }\
.bj-reco-price-diff.is-down { color: #16A34A; }\
.bj-reco-price-diff.is-up { color: #475569; }\
.bj-reco-reward { margin-top: -4px; padding: 6px 8px; border-radius: 10px; background: #ECFDF5; color: #047857; font-size: 11px; font-weight: 800; }\
.bj-reco-reward b { font-size: 13px; color: #065F46; }\
.bj-reco-gift { margin-top: -4px; padding: 6px 8px; border-radius: 10px; background: #FFF7ED; color: #C2410C; font-size: 11px; font-weight: 800; }\
.bj-reco-gift b { font-size: 13px; color: #9A3412; }\
.bj-reco-strengths { display: flex; flex-wrap: wrap; gap: 4px; }\
.bj-reco-chip { display: inline-flex; align-items: center; gap: 3px; padding: 3px 8px; background: #F4F6FC; border-radius: 999px; font-size: 10px; color: #475569; font-weight: 600; }\
.bj-reco-chip.is-grade { background: #EEF2FF; color: #0838F8; }\
.bj-reco-persona { display: flex; align-items: center; gap: 6px; padding: 8px 10px; background: #F4F6FC; border-radius: 10px; font-size: 11px; color: #475569; font-weight: 600; line-height: 1.3; }\
.bj-reco-reviews { font-size: 11px; color: #475569; font-weight: 600; letter-spacing: -.2px; }\
.bj-reco-top-reviews { font-size: 12.5px; color: #0838F8; font-weight: 700; letter-spacing: -.2px; margin-top: 2px; }\
.bj-reco-cta { display: flex; align-items: center; justify-content: center; gap: 4px; padding: 9px 10px; background: #F4F6FC; color: #0838F8; border: 1px solid #EEF2FF; border-radius: 10px; font-size: 12px; font-weight: 700; text-decoration: none; transition: all .15s; }\
.bj-reco-card:hover .bj-reco-cta { background: #0838F8; color: #fff; border-color: #0838F8; }\
.bj-reco-foot { font-size: 10px; color: #94A3B8; text-align: center; margin-top: 14px; }\
/* 최고 인기 카드 (topPick) — 강조 큰 카드 */\
.bj-reco-top-card { display: grid; grid-template-columns: 130px 1fr auto; gap: 16px; align-items: center; background: linear-gradient(135deg, #F4F8FF 0%, #FAFCFF 50%, #FFFFFF 100%); border: none; border-radius: 18px; padding: 18px; margin-bottom: 16px; text-decoration: none; color: inherit; position: relative; box-shadow: 0 4px 14px rgba(8, 56, 248, 0.18); transition: transform .15s, box-shadow .15s; }\
.bj-reco-top-card::before { content:''; position:absolute; inset:0; border-radius:18px; padding:3px; background:linear-gradient(120deg, #0838F8, #5b8bff, #1E40AF, #3b6bff, #0838F8); background-size:300% 300%; -webkit-mask:linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0); -webkit-mask-composite:xor; mask-composite:exclude; animation:bjRecoBorderFlow 4s linear infinite; pointer-events:none; z-index:1; }\
.bj-reco-top-card > * { position:relative; z-index:2; }\
@keyframes bjRecoBorderFlow { 0%{ background-position:0% 50% } 100%{ background-position:300% 50% } }\
.bj-reco-top-card:hover { transform: translateY(-2px); box-shadow: 0 8px 22px rgba(8, 56, 248, 0.28); }\
.bj-reco-top-card:hover::before { animation-duration:1.8s; }\
.bj-reco-top-badge { position: absolute; top: -10px; left: 18px; background: linear-gradient(135deg, #0838F8 0%, #1E40AF 100%); color: #fff; font-size: 11px; font-weight: 800; padding: 4px 10px; border-radius: 8px; letter-spacing: .3px; box-shadow: 0 2px 6px rgba(8, 56, 248, .3); }\
.bj-reco-top-img { width: 130px; height: 120px; border-radius: 14px; background: #EEF3FF; display: flex; align-items: center; justify-content: center; overflow: hidden; }\
.bj-reco-top-body { min-width: 0; display: flex; flex-direction: column; gap: 6px; }\
.bj-reco-top-sub { font-size: 11px; font-weight: 700; color: #1D4ED8; letter-spacing: .2px; }\
.bj-reco-top-brand { font-size: 11px; color: #94A3B8; font-weight: 600; letter-spacing: .3px; }\
.bj-reco-top-name { font-size: 15px; font-weight: 800; color: #1A1F36; line-height: 1.3; display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden; }\
.bj-reco-top-price-row { display: flex; align-items: baseline; gap: 6px; margin-top: 4px; }\
.bj-reco-top-price { font-size: 22px; font-weight: 800; color: #0838F8; letter-spacing: -.5px; }\
.bj-reco-top-price-suffix { font-size: 11px; color: #94A3B8; }\
.bj-reco-top-diff { font-size: 11px; font-weight: 700; color: #16A34A; margin-left: 4px; }\
.bj-reco-top-reward { display: inline-flex; width: fit-content; margin-top: 2px; padding: 5px 9px; border-radius: 999px; background: #ECFDF5; color: #047857; font-size: 11px; font-weight: 800; }\
.bj-reco-top-reward b { color: #065F46; }\
.bj-reco-top-gift { display: inline-flex; width: fit-content; margin-top: 2px; padding: 5px 9px; border-radius: 999px; background: #FFF7ED; color: #C2410C; font-size: 11px; font-weight: 800; }\
.bj-reco-top-gift b { color: #9A3412; }\
.bj-reco-top-strengths { display: flex; flex-wrap: wrap; gap: 4px; margin-top: 4px; }\
.bj-reco-top-chip { display: inline-flex; padding: 3px 8px; background: #F4F6FC; color: #475569; border-radius: 999px; font-size: 10px; font-weight: 600; }\
.bj-reco-top-cta { background: #0838F8; color: #fff; font-size: 13px; font-weight: 700; padding: 10px 16px; border-radius: 10px; white-space: nowrap; }\
@media (max-width: 600px) { .bj-reco-top-card { grid-template-columns: 90px 1fr; padding: 14px 12px; } .bj-reco-top-img { width: 90px; height: 90px; } .bj-reco-top-cta { display: none; } .bj-reco-top-name { font-size: 13px; } .bj-reco-top-price { font-size: 18px; } .bj-reco-top-badge { left: 12px; top: -8px; } }\
@media (max-width: 600px) { .bj-reco-grid { grid-template-columns: 1fr; } .bj-reco-card { flex-direction: row; align-items: stretch; gap: 12px; } .bj-reco-card .bj-reco-img { width: 110px; aspect-ratio: 1; flex-shrink: 0; } .bj-reco-card > .bj-reco-brand, .bj-reco-card > .bj-reco-name, .bj-reco-card > .bj-reco-price-row, .bj-reco-card > .bj-reco-strengths, .bj-reco-card > .bj-reco-persona, .bj-reco-card > .bj-reco-cta { } .bj-reco-card { display: grid; grid-template-columns: 110px 1fr; grid-template-areas: 'img body'; } .bj-reco-img { grid-area: img; } .bj-reco-card .bj-reco-body { grid-area: body; display: flex; flex-direction: column; gap: 6px; min-width: 0; } .bj-reco-card .bj-reco-cta { display: none; } .bj-reco-name { min-height: 0; } .bj-reco-badge { top: -6px; left: 8px; } }\
";
    document.head.appendChild(s);
  }

  function escapeHtml(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  }

  var RECO_REWARD_BY_MODEL = {
    'CHPI-620L': 34010, 'CHPI-620': 34010,
    'WI-36C90620N': 29900, 'WI-36C90620': 29900,
    'CHPI-7400N': 30860, 'CHPI-7400': 30860,
    'CHP-6340L': 17810, 'CHP-6340': 17810,
    'WU923A': 22900, 'WU923': 22900,
    'CHP-7212N': 16910, 'CHP-7212': 16910,
    'AP-3021D': 33110, 'AP-3021': 33110,
    'CBT-QSB1041W': 6060, 'CBT-QSB1041': 6060
  };

  function rewardForRecommendation(item) {
    var text = (((item && item.model) || '') + ' ' + ((item && item.name) || '')).toUpperCase();
    var keys = Object.keys(RECO_REWARD_BY_MODEL).sort(function(a, b) { return b.length - a.length; });
    for (var i = 0; i < keys.length; i++) {
      if (text.indexOf(keys[i]) !== -1) return RECO_REWARD_BY_MODEL[keys[i]];
    }
    return 0;
  }

  function giftBudgetForRecommendation(item) {
    var value = item && Number(item.giftBudget || item.gift_budget || item.gift || 0);
    return Number.isFinite(value) && value > 0 ? Math.round(value) : 0;
  }

  // ── 추천 카드 썸네일: Admin2 자체 카탈로그 우선 + 기존 prod_view 폴백 ──
  // 자체 CDN 전환 전에는 API가 bizcare_fallback URL을 돌려줄 수 있다. R2 게시 후에는
  // 같은 API 응답만 BillyJo URL로 바뀌므로 inject.js를 다시 배포할 필요가 없다.
  // 캐시: sessionStorage(탭 단위, '없음'도 ''로 캐시) + in-flight Promise 중복 제거.
  var THUMB_CACHE_PREFIX = 'bj-reco-thumb:';
  var THUMB_PROMISES = {};

  function thumbFromCache(pid) {
    try { return sessionStorage.getItem(THUMB_CACHE_PREFIX + pid); } catch (e) { return null; }
  }
  function thumbToCache(pid, url) {
    try { sessionStorage.setItem(THUMB_CACHE_PREFIX + pid, url || ''); } catch (e) {}
  }

  function fetchThumb(pid) {
    if (!pid) return Promise.resolve('');
    if (THUMB_PROMISES[pid]) return THUMB_PROMISES[pid];
    var cached = thumbFromCache(pid);
    if (cached !== null) {
      var pc = Promise.resolve(cached);
      THUMB_PROMISES[pid] = pc;
      return pc;
    }
    function fromProdView() {
      // Migration-only fallback. Remove after Admin2 published coverage reaches 100%.
      return fetch('/html/dh_prod/prod_view/' + pid, { credentials: 'same-origin' })
        .then(function(r) { return r.ok ? r.text() : ''; })
        .then(function(html) {
          var url = '';
          var m = html.match(/<meta[^>]+property=["']og:image["'][^>]+content=["']([^"']+)["']/i)
               || html.match(/<meta[^>]+content=["']([^"']+)["'][^>]+property=["']og:image["']/i);
          return m ? m[1] : '';
        })
        .catch(function() { return ''; });
    }
    var p = fetch('https://admin2-api.billyjo.co.kr/v1/products/catalog/' + encodeURIComponent(pid))
      .then(function(r) { if (!r.ok) throw new Error('HTTP ' + r.status); return r.json(); })
      .then(function(j) {
        var product = j && j.product;
        return product && product.imageUrl ? product.imageUrl : fromProdView();
      })
      .catch(fromProdView)
      .then(function(url) {
        thumbToCache(pid, url);
        return url;
      });
    THUMB_PROMISES[pid] = p;
    return p;
  }

  function pidFromHref(href) {
    var m = (href || '').match(/\/prod_view\/(\d+)/);
    return m ? m[1] : null;
  }

  /* 썸네일 URL이 실제 파일을 가리키는지. 이미지 미등록 상품은 og:image가 디렉터리로
     끝나(".../goodsImages/") 그대로 <img>에 넣으면 빈 회색 박스가 된다. (2026-07-28) */
  function usableThumb(url) {
    if (!url) return false;
    var name = String(url).split('?')[0].split('#')[0].split('/').pop();
    return !!name && name.indexOf('.') > 0;
  }

  /* 이미지를 못 그리는 카드는 제거 — 깨진 썸네일을 보여주느니 카드를 빼는 게 낫다.
     추천 후보에서 거르는 건 백엔드(admin2 /v1/products/recommendations)가 하고,
     여기는 백엔드가 놓쳤을 때(이미지가 방금 내려갔다든지)의 마지막 방어선이다. */
  function dropCard(card) {
    var section = card.closest ? card.closest('.bj-reco-section') : null;
    if (card.parentNode) card.parentNode.removeChild(card);
    if (!section) return;
    // 카드가 하나도 안 남으면 섹션(주입 zone)째 숨긴다 — 제목만 뜬 빈 섹션 방지
    if (!section.querySelector('a.bj-reco-card, a.bj-reco-top-card')) {
      var zone = section.closest ? section.closest('[data-bj-reco-zone]') : null;
      (zone || section).style.display = 'none';
    }
  }

  /* 카드 이미지 박스를 <img>로 채운다. 로드 실패하면 onFail() (폴백 or 카드 제거). */
  function paintThumb(box, url, isTop, onFail) {
    var im = document.createElement('img');
    im.alt = '';
    im.style.cssText = 'width:100%;height:100%;object-fit:cover;border-radius:' + (isTop ? '14px' : '12px');
    im.onerror = onFail;
    im.src = url;
    box.innerHTML = '';
    box.appendChild(im);
  }

  /* 주입된 섹션의 각 카드 이미지를 채운다.
     1순위 — 추천 API가 실어 보낸 목록 썸네일(item.image). 상품마다 prod_view를 여는
             왕복이 사라져 카드가 즉시 뜬다.
     2순위 — prod_view og:image (구버전 API 응답·신규 상품 대비 폴백).
     둘 다 실패하면 카드를 제거한다 — 깨진 썸네일을 보여주느니 빼는 게 낫다. */
  function hydrateThumbnails(root) {
    if (!root) return;
    var cards = root.querySelectorAll('a.bj-reco-card, a.bj-reco-top-card');
    Array.prototype.forEach.call(cards, function(card) {
      var pid = pidFromHref(card.getAttribute('href'));
      if (!pid) return;
      var box = card.querySelector('.bj-reco-top-img') || card.querySelector('.bj-reco-img');
      if (!box) return;
      var isTop = box.classList.contains('bj-reco-top-img');
      var given = card.getAttribute('data-bj-img') || '';

      function fromProdView() {
        fetchThumb(pid).then(function(url) {
          if (!usableThumb(url)) { dropCard(card); return; }   // 이미지 없는 제품 → 카드 제외
          paintThumb(box, url, isTop, function() { dropCard(card); });
        });
      }
      if (usableThumb(given)) paintThumb(box, given, isTop, fromProdView);
      else fromProdView();
    });
  }

  function renderCard(item, idx) {
    // 가격 미상(monthlyFee 0/누락) → "0원/월"·가짜 할인 대신 상세 유도 문구
    var priceRow;
    if (item.price) {
      var diffCls = item.priceDiff < 0 ? 'is-down' : 'is-up';
      var diffStr = item.priceDiff
        ? '<span class="bj-reco-price-diff ' + diffCls + '">' +
            (item.priceDiff > 0 ? '+' : '') + item.priceDiff.toLocaleString() + '원 ' +
            (item.priceDiff < 0 ? '▼' : '▲') + '</span>'
        : '';
      priceRow = '<span class="bj-reco-price">' + item.price.toLocaleString() + '</span>' +
        '<span class="bj-reco-price-suffix">원/월</span>' + diffStr;
    } else {
      priceRow = '<span class="bj-reco-price-suffix" style="font-size:12px">렌탈료 상세에서 확인</span>';
    }
    var strengths = '<span class="bj-reco-chip is-grade">' + escapeHtml(item.grade) + '</span>';
    for (var i = 0; i < item.strengths.length; i++) {
      strengths += '<span class="bj-reco-chip">' + escapeHtml(item.strengths[i]) + '</span>';
    }
    var bestCls = idx === 0 ? ' is-best' : '';
    var badgeCls = item.badgeStyle === 'accent' ? ' is-accent' : '';
    var reward = rewardForRecommendation(item);
    var rewardHtml = reward && (!item.price || reward < item.price)
      ? '<div class="bj-reco-reward">타사보상 카드가 월 <b>' + reward.toLocaleString() + '원~</b></div>'
      : '';
    var giftBudget = giftBudgetForRecommendation(item);
    var giftHtml = giftBudget
      ? '<div class="bj-reco-gift">예상 현금 사은품 <b>' + giftBudget.toLocaleString() + '원</b></div>'
      : '';
    var imgHtml = item.image
      ? '<img src="' + escapeHtml(item.image) + '" alt="" style="width:100%;height:100%;object-fit:cover;border-radius:12px">'
      : '<div>제품 이미지</div>';
    return '<a class="bj-reco-card' + bestCls + '" data-bj-img="' + escapeHtml(item.image || '') + '"' +
      ' href="' + escapeHtml(item.href) + '">' +
      '<span class="bj-reco-badge' + badgeCls + '">' + escapeHtml(item.badge) + '</span>' +
      '<div class="bj-reco-img">' + imgHtml + '</div>' +
      '<div class="bj-reco-body" style="display:flex;flex-direction:column;gap:10px;min-width:0">' +
      '<div class="bj-reco-brand">' + escapeHtml(item.brand) + '</div>' +
      '<div class="bj-reco-name">' + escapeHtml(item.name) + '</div>' +
      (item.model ? '<div class="bj-reco-model">' + escapeHtml(item.model) + '</div>' : '') +
      '<div class="bj-reco-price-row">' + priceRow + '</div>' +
      rewardHtml +
      giftHtml +
      (item.reviewCount ? '<div class="bj-reco-reviews">⭐ 실사용 후기 ' + item.reviewCount.toLocaleString() + '개</div>' : '') +
      '<div class="bj-reco-strengths">' + strengths + '</div>' +
      '<div class="bj-reco-persona"><span>' + item.personaIcon + '</span><span>' + item.personaText + '</span></div>' +
      '<span class="bj-reco-cta">자세히 보기 →</span>' +
      '</div></a>';
  }

  // 최고 인기 (topPick) — 백엔드 API 응답으로만 채워짐
  var TOP_PICK = null;

  function renderTopPick(item) {
    if (!item) return '';
    var diffStr = '';
    if (typeof item.priceDiff === 'number' && item.priceDiff !== 0) {
      var sign = item.priceDiff > 0 ? '+' : '';
      diffStr = '<span class="bj-reco-top-diff">(' + sign + item.priceDiff.toLocaleString() + '원)</span>';
    }
    var strengths = (item.strengths || []).slice(0, 4).map(function(s){
      return '<span class="bj-reco-top-chip">' + escapeHtml(s) + '</span>';
    }).join('');
    var imgHtml = item.image
      ? '<img src="' + escapeHtml(item.image) + '" alt="" style="width:100%;height:100%;object-fit:cover;border-radius:14px">'
      : '<div style="text-align:center;color:#94A3B8;font-size:11px">제품 이미지</div>';
    // 가격 미상 → "0원/월" 대신 상세 유도
    var topPriceRow = item.price
      ? '<span class="bj-reco-top-price">' + item.price.toLocaleString() + '</span>' +
        '<span class="bj-reco-top-price-suffix">원/월</span>' + diffStr
      : '<span class="bj-reco-top-price-suffix" style="font-size:13px">렌탈료 상세에서 확인</span>';
    var reward = rewardForRecommendation(item);
    var rewardHtml = reward && (!item.price || reward < item.price)
      ? '<div class="bj-reco-top-reward">타사보상 카드가 월 <b>' + reward.toLocaleString() + '원~</b></div>'
      : '';
    var giftBudget = giftBudgetForRecommendation(item);
    var giftHtml = giftBudget
      ? '<div class="bj-reco-top-gift">예상 현금 사은품 <b>' + giftBudget.toLocaleString() + '원</b></div>'
      : '';
    return '<a class="bj-reco-top-card" data-bj-img="' + escapeHtml(item.image || '') + '"' +
      ' href="' + escapeHtml(item.href || '#') + '">' +
      '<span class="bj-reco-top-badge">' + escapeHtml(item.badge || '🔥 최고 인기') + '</span>' +
      '<div class="bj-reco-top-img">' + imgHtml + '</div>' +
      '<div class="bj-reco-top-body">' +
        (item.subBadge ? '<div class="bj-reco-top-sub">' + escapeHtml(item.subBadge) + '</div>' : '') +
        '<div class="bj-reco-top-brand">' + escapeHtml(item.brand || '') + '</div>' +
        '<div class="bj-reco-top-name">' + escapeHtml(item.name || '') + '</div>' +
        (item.model ? '<div class="bj-reco-top-model">' + escapeHtml(item.model) + '</div>' : '') +
        '<div class="bj-reco-top-price-row">' + topPriceRow + '</div>' +
        rewardHtml +
        giftHtml +
        (item.reviewCount ? '<div class="bj-reco-top-reviews">⭐ 실사용 후기 ' + item.reviewCount.toLocaleString() + '개</div>' : '') +
        '<div class="bj-reco-top-strengths">' + strengths + '</div>' +
      '</div>' +
      '<span class="bj-reco-top-cta">자세히 보기 →</span>' +
      '</a>';
  }

  function buildHtml() {
    var cards = '';
    for (var i = 0; i < RECOMMENDATIONS.length; i++) cards += renderCard(RECOMMENDATIONS[i], i);
    return '<div class="bj-reco-section" data-' + INJECTED_FLAG + '>' +
      '<div class="bj-reco-header">' +
      '<h3 class="bj-reco-title">' +
      '<svg class="bj-reco-title-icon" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M16 18a2 2 0 0 1 2 2a2 2 0 0 1 2 -2a2 2 0 0 1 -2 -2a2 2 0 0 1 -2 2zm0 -12a2 2 0 0 1 2 2a2 2 0 0 1 2 -2a2 2 0 0 1 -2 -2a2 2 0 0 1 -2 2zm-7 12a6 6 0 0 1 6 -6a6 6 0 0 1 -6 -6a6 6 0 0 1 -6 6a6 6 0 0 1 6 6z"/></svg>' +
      '비슷한 분들이 함께 본 제품' +
      '</h3>' +
      '<div class="bj-reco-sub">최고 인기+가격·성능·가구형태 비슷한 고객들 PICK</div>' +
      '</div>' +
      renderTopPick(TOP_PICK) +
      '<div class="bj-reco-grid">' + cards + '</div>' +
      '<div class="bj-reco-foot">추천 기준: 가격대 ±25% · 동일 카테고리 · 페르소나 매칭도 ≥75 · 평가 등급 A 이상 · 본사 직배정 우선</div>' +
      '</div>';
  }

  function tryInject(allowFallback) {
    if (document.querySelector('[data-' + INJECTED_FLAG + ']')) return true;
    // 위치 우선순위:
    //   1. #ai-card-lpt-section 직후 (AI 카드 SLOT 8 약정기간 표 끝난 자리, 카드 내부)
    //   2. #ai-card-root 직후 (AI 카드 전체 끝난 자리)
    //   3. fallback (allowFallback=true일 때만): .prod_view_bot.mt10 직전
    var anchor = document.querySelector('#ai-card-root #ai-card-lpt-section')
              || document.querySelector('#ai-card-root');
    if (!anchor && !allowFallback) return false;  // AI 카드 도착 기다리기

    var prodBot = !anchor ? document.querySelector('.prod_view_bot.mt10') : null;
    if (!anchor && !prodBot) return false;

    var host = document.createElement('div');
    host.innerHTML = buildHtml();
    var section = host.firstChild;
    var zone = document.createElement('div');
    var insideCard = !!anchor;
    zone.style.cssText = insideCard
      ? 'padding:18px 0 6px;margin:0;clear:both;border-top:1px solid #E5E9F2;'
      : 'background:#ECF3FF;padding:24px 22px;margin:0;clear:both;';
    zone.setAttribute('data-bj-reco-zone', '1');
    zone.appendChild(section);

    if (anchor) {
      anchor.parentNode.insertBefore(zone, anchor.nextSibling);
    } else {
      prodBot.parentNode.insertBefore(zone, prodBot);
    }
    hydrateThumbnails(section);  // placeholder → 실제 prod_view 썸네일
    return true;
  }

  /* admin2 백엔드 /v1/products/recommendations 호출.
     응답이 비거나 실패하면 위젯을 표시하지 않는다(정적 fallback 없음). */
  function detectPageProduct() {
    var pid = null, pname = null, monthly = null, cardPrice = null, term = null;
    var m = location.pathname.match(/\/prod_view\/(\d+)/);
    if (m) pid = m[1];
    // 상품명: 상세페이지 타이틀 우선, 없으면 og:title 폴백 (모든 prod_view 템플릿 커버)
    var nameEl = document.querySelector('.prod_name h2, .prod_name, h1.prod_tit, .prod_view h2, .fix_tit');
    if (nameEl) pname = (nameEl.textContent || '').trim().slice(0, 200);
    if (!pname) {
      var ogt = document.querySelector('meta[property="og:title"]');
      if (ogt) pname = (ogt.getAttribute('content') || '').split(' - ')[0].trim().slice(0, 200);
    }
    // 가격 추출
    var priceEl = document.querySelector('.rental_price b');
    if (priceEl) {
      var t = (priceEl.textContent || '').replace(/[^0-9]/g, '');
      if (t) monthly = parseInt(t, 10);
    }
    var cardEl = document.querySelector('.card_dc b, .red.card_dc b');
    if (cardEl) {
      var ct = (cardEl.textContent || '').replace(/[^0-9]/g, '');
      if (ct) cardPrice = parseInt(ct, 10);
    }
    var termEl = document.querySelector('.bj-ws-term-pill.active .bj-ws-term-period');
    if (termEl) term = (termEl.textContent || '').trim();
    return { productId: pid, productName: pname, monthlyFee: monthly, cardDiscountedPrice: cardPrice, contractTerm: term };
  }

  function fetchRecommendations() {
    var ctx = detectPageProduct();
    if (!ctx.productName) return Promise.resolve(null);
    return fetch('https://admin2-api.billyjo.co.kr/v1/products/recommendations', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify(ctx),
    })
      .then(function(r) { if (!r.ok) throw new Error('HTTP ' + r.status); return r.json(); })
      .then(function(j) {
        var data = j && j.data;
        if (!data) return null;
        return {
          topPick: data.topPick || null,
          items: data.items || [],
          requestedGift: data.requestedGift || null,  // 하위호환 단일값
          giftRange: data.giftRange || null,          // {low:적정, high:한도} 또는 null
        };
      })
      .catch(function() { return null; });
  }

  /* 현금 사은품 범위(최저~적정)를 카드에 채움.
     - 생성 AI카드 '.gift-db'(라벨 "예상 최대 지원금"은 옆 .gift-tag) → 값만.
     - V5 카드 '[data-bj-cash-gift]' → 전체 문구.
     정합성 매칭 성공 시에만 값이 옴(백엔드). 매칭 실패(범위 없음)면 '.gift-db' 행을 숨김
     ("내부 DB 연동 예정" 등 잘못된/미완 플레이스홀더가 고객에게 노출되지 않게). */
  function fillCashGift(payload) {
    if (!payload) return;
    var range = payload.giftRange, low = 0, high = 0;
    if (range && range.high) { high = range.high; low = range.low || range.high; }
    else if (payload.requestedGift) { low = high = payload.requestedGift; }  // 하위호환
    var hasGift = high > 0;
    var loMan = hasGift ? Math.round(low / 10000) : 0;
    var hiMan = hasGift ? Math.round(high / 10000) : 0;
    var rangeText = (loMan > 0 && loMan < hiMan)
      ? ('약 ' + loMan.toLocaleString() + '~' + hiMan.toLocaleString() + '만원')
      : ('약 ' + hiMan.toLocaleString() + '만원');

    var tries = 0;
    (function poll() {
      var done = false;
      // (1) 생성 AI카드의 .gift-db
      var dbEls = document.querySelectorAll('.gift-db');
      if (dbEls.length) {
        done = true;
        for (var i = 0; i < dbEls.length; i++) {
          if (hasGift) {
            dbEls[i].textContent = rangeText;
            dbEls[i].style.color = '#0838f8';   // 지원금 값 — 파란색 강조 (gift-v와 통일)
            dbEls[i].style.fontWeight = '700';
            dbEls[i].style.removeProperty('font-size'); // 크기는 .gift-db CSS(16px)로 gift-v와 통일
            dbEls[i].style.lineHeight = '1.45';
            dbEls[i].style.border = '0';
            dbEls[i].style.background = 'transparent';
            // 라벨 표현 교체: "예상 최대 지원금" → "AI예측 이번주 최대지원금"
            var giftRow = (dbEls[i].closest && dbEls[i].closest('.gift-r')) || dbEls[i].parentNode;
            var tag = giftRow && giftRow.querySelector ? giftRow.querySelector('.gift-tag') : null;
            if (tag) tag.textContent = 'AI예측 이번주 최대지원금';
          } else {
            var row = (dbEls[i].closest && dbEls[i].closest('.gift-r')) || dbEls[i].parentNode;
            if (row) row.style.display = 'none';  // A-(가): 미매칭 행 숨김
          }
        }
      }
      // (2) V5 카드의 [data-bj-cash-gift] (값 있을 때만 노출)
      var v5 = document.querySelector('[data-bj-cash-gift]');
      if (v5) {
        done = true;
        if (hasGift) { v5.textContent = '💰 예상 현금 사은품 ' + rangeText; v5.style.display = 'flex'; }
      }
      if (done) return;
      if (++tries < 40) setTimeout(poll, 300);  // 카드 주입 대기 (최대 ~12s)
    })();
  }

  function applyDynamicRecos(payload) {
    if (!payload) return;  // API 실패/응답 없음 → 위젯 미표시 (정적 fallback 없음)
    var apiItems = payload.items || [];
    var apiTop = payload.topPick;
    var PV = 'https://billyjo.co.kr/html/dh_prod/prod_view/';

    // topPick 매핑
    if (apiTop) {
      TOP_PICK = {
        brand: apiTop.rentalCompany || '',
        name: apiTop.productName || '',
        model: apiTop.modelCode || '',
        price: apiTop.monthlyFee || 0,
        priceDiff: apiTop.priceDiff || 0,
        badge: apiTop.badge || '🔥 최고 인기',
        subBadge: apiTop.subBadge || '',
        grade: apiTop.grade || 'A+',
        strengths: apiTop.strengths || [],
        reviewCount: apiTop.reviewCount || 0,
        giftBudget: apiTop.giftBudget || 0,
        image: apiTop.image || '',  // 추천 API의 목록 썸네일. 없으면 og:image 폴백
        href: apiTop.productId ? (PV + apiTop.productId) : '#',
      };
    }

    // 그리드 아이템 매핑 (최대 3개 → topPick과 합쳐 총 4카드)
    RECOMMENDATIONS = apiItems.slice(0, 3).map(function(it, i) {
      return {
        badge: it.badge || '추천',
        badgeStyle: it.badgeStyle || (i === 0 ? 'primary' : 'accent'),
        brand: it.rentalCompany || '',
        name: it.productName || '',
        model: it.modelCode || '',
        price: it.monthlyFee || 0,
        priceDiff: it.priceDiff || 0,
        grade: it.grade || 'A',
        strengths: it.strengths || [],
        reviewCount: it.reviewCount || 0,
        giftBudget: it.giftBudget || 0,
        personaIcon: it.personaIcon || '👨‍👩‍👧',
        personaText: it.personaText || '',
        image: it.image || '',  // 추천 API의 목록 썸네일. 없으면 og:image 폴백
        href: it.productId ? (PV + it.productId) : '#'
      };
    });

    // 표시할 카드가 하나도 없으면 주입하지 않음
    if (!TOP_PICK && RECOMMENDATIONS.length === 0) return;

    // 썸네일 선(先)fetch — AI 카드(anchor) 도착 대기 동안 캐시 워밍 (hydrate가 즉시 반영)
    if (TOP_PICK) fetchThumb(pidFromHref(TOP_PICK.href));
    RECOMMENDATIONS.forEach(function(it) { fetchThumb(pidFromHref(it.href)); });

    scheduleInject();
  }

  // AI 카드(anchor) 도착을 기다렸다가 위젯을 주입. 데이터가 준비된 뒤에만 호출.
  function scheduleInject() {
    if (tryInject(false)) return;
    var tries = 0;
    var iv = setInterval(function() {
      if (tryInject(false) || ++tries >= 60) clearInterval(iv);
    }, 250);
    setTimeout(function() {
      if (!document.querySelector('[data-' + INJECTED_FLAG + ']')) {
        tryInject(true);
      }
    }, 20000);
  }

  function start() {
    injectStyle();
    // 백엔드 추천 호출 — 응답이 와야 위젯을 그린다(정적 선렌더 없음).
    fetchRecommendations().then(function(payload) {
      applyDynamicRecos(payload);
      fillCashGift(payload);
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', start);
  } else {
    start();
  }
})();

// (제품 리스트 카드 가격은 위 'bj-pz' 모듈이 신혼가전 칩 스타일로 단일 담당. 별도 restyle 모듈 없음.)

// =============================================================================
// 이벤트/기획전 버튼 비활성화 — 진행 이벤트가 없을 때 상단/헤더 노출 제거
// =============================================================================
(function billyjoHideEventButton() {
  if (!document.getElementById('bj-hide-inactive-event-style')) {
    var style = document.createElement('style');
    style.id = 'bj-hide-inactive-event-style';
    style.textContent = '#bj-top-banner,a.right__event[href*="display"],a[href*="dh_board/lists/display"]{display:none!important}';
    (document.head || document.documentElement).appendChild(style);
  }
  function hide() {
    var links = document.querySelectorAll('#bj-top-banner, a[href*="dh_board/lists/display"], a.right__event[href*="display"]');
    for (var i = 0; i < links.length; i++) {
      var el = links[i];
      var txt = (el.textContent || '').trim();
      var isBanner = el.id === 'bj-top-banner';
      var isEvent = txt.indexOf('이벤트') >= 0 || txt.indexOf('기획전') >= 0 || txt.indexOf('바로가기') >= 0;
      if (isBanner || isEvent) {
        var target = isBanner ? el : (el.closest('li') || el);
        target.style.setProperty('display', 'none', 'important');
        target.setAttribute('aria-hidden', 'true');
      }
    }
  }
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', hide);
  } else {
    hide();
  }
  // 빌리조 헤더가 늦게 hydrate되는 경우 대비
  var tries = 0;
  var iv = setInterval(function() {
    hide();
    if (++tries >= 8) clearInterval(iv);
  }, 400);
})();

// =============================================================================
// PC sticky bottom-bar 가운데 정렬 보강 — bb-inner를 max-width 1200으로 제한 + auto margin
// =============================================================================
(function billyjoStickyCenterFix() {
  if (document.getElementById('bj-sticky-center-fix')) return;
  var s = document.createElement('style');
  s.id = 'bj-sticky-center-fix';
  s.textContent =
    '#billyjo-bottom-bar { display: block !important; }' +
    '#billyjo-bottom-bar .bb-inner { display: flex !important; width: 100% !important; max-width: 1200px !important; margin-left: auto !important; margin-right: auto !important; box-sizing: border-box !important; }' +
    '@media (min-width: 768px) { #billyjo-bottom-bar .bb-inner { justify-content: center !important; } }';
  (document.head || document.documentElement).appendChild(s);
})();

// =============================================================================
// 상담신청 모달 — 전환 최적화 패키지 (v0.6.0)
//   - 원탭 통화(tel:) + DTMF 자동 코드 전송
//   - 상담사 카드(사진/이름/오늘건수/평점) = 신뢰 시그널
//   - 실시간 대기인원/평균응답시간 = 사회적 증명
// 상세페이지에서만 활성 — 빌리조 native 상담 버튼들을 가로채어 새 모달 표시.
// =============================================================================
(function billyjoConsultModal() {
  // 상세페이지: native 상담 버튼까지 가로채 새 모달 표시.
  // 그 외 페이지: 명시적 opt-in([data-bj-consult], 예: 신혼부부 패키지 모달 CTA)만 가로챔 —
  // native 버튼 동작은 건드리지 않으면서 패키지 유입 상담을 전 페이지에서 즉시 배정.
  var IS_PROD_VIEW = location.pathname.indexOf('/prod_view/') !== -1;
  var API_BASE = 'https://admin2-api.billyjo.co.kr';
  var MODAL_ID = 'bj-consult-modal';

  // 페이지 컨텍스트(상품 ID/이름) 추정
  function detectProduct() {
    var pid = null, pname = null;
    var m = location.pathname.match(/\/prod_view\/(\d+)/);
    if (m) pid = m[1];
    var nameEl =
      document.querySelector('.prod_name h2, .prod_name, h1.prod_tit, .prod_view h2');
    if (nameEl) pname = (nameEl.textContent || '').trim().slice(0, 200);
    return { productId: pid, productName: pname };
  }

  function fmtSecs(s) {
    if (!s || s < 1) return '즉시';
    if (s < 60) return s + '초';
    var m = Math.round(s / 60);
    return m + '분';
  }

  function injectStyle() {
    if (document.getElementById('bj-consult-style')) return;
    var s = document.createElement('style');
    s.id = 'bj-consult-style';
    s.textContent = '\
#bj-consult-modal { position: fixed; inset: 0; z-index: 999999; display: flex; align-items: center; justify-content: center; background: rgba(0,0,0,0.5); padding: 16px; }\
#bj-consult-modal *, #bj-consult-modal *::before, #bj-consult-modal *::after { box-sizing: border-box; }\
#bj-consult-modal .bj-card { background: #fff; border-radius: 18px; max-width: 420px; width: 100%; padding: 24px; box-shadow: 0 20px 60px rgba(0,0,0,0.3); position: relative; max-height: 92vh; overflow-y: auto; overflow-x: hidden; box-sizing: border-box; font-family: -apple-system, BlinkMacSystemFont, "Pretendard", "Apple SD Gothic Neo", sans-serif; }\
#bj-consult-modal .bj-close { position: absolute; top: 14px; right: 14px; width: 32px; height: 32px; border: none; background: #f5f5f7; border-radius: 50%; font-size: 18px; cursor: pointer; color: #555; }\
#bj-consult-modal .bj-close:hover { background: #ebebed; }\
#bj-consult-modal .bj-stats { display: flex; gap: 8px; margin-bottom: 16px; }\
#bj-consult-modal .bj-stat { flex: 1; background: #f5f9ff; border: 1px solid #e0e8ff; border-radius: 10px; padding: 8px 10px; text-align: center; }\
#bj-consult-modal .bj-stat-label { font-size: 11px; color: #777; margin-bottom: 2px; }\
#bj-consult-modal .bj-stat-value { font-size: 14px; font-weight: 700; color: #0838f8; }\
#bj-consult-modal .bj-stat-value .bj-dot { display: inline-block; width: 6px; height: 6px; border-radius: 50%; background: #22c55e; margin-right: 4px; animation: bj-pulse 1.4s infinite; }\
@keyframes bj-pulse { 0%, 100% { opacity: 1; } 50% { opacity: 0.4; } }\
#bj-consult-modal .bj-agent { display: flex; gap: 14px; align-items: center; padding: 16px; background: linear-gradient(135deg, #f8faff, #eef2ff); border-radius: 14px; margin-bottom: 16px; }\
#bj-consult-modal .bj-photo { width: 64px; height: 64px; border-radius: 50%; object-fit: cover; flex-shrink: 0; background: #ddd; border: 3px solid #fff; box-shadow: 0 2px 8px rgba(0,0,0,0.1); }\
#bj-consult-modal .bj-photo-placeholder { width: 64px; height: 64px; border-radius: 50%; background: linear-gradient(135deg, #0838f8, #4a7cff); color: #fff; display: flex; align-items: center; justify-content: center; font-size: 26px; font-weight: 700; flex-shrink: 0; border: 3px solid #fff; box-shadow: 0 2px 8px rgba(0,0,0,0.1); }\
#bj-consult-modal .bj-agent-name { font-size: 18px; font-weight: 800; color: #222; margin-bottom: 4px; display: flex; align-items: center; gap: 6px; }\
#bj-consult-modal .bj-agent-rating { color: #f5a623; font-size: 12px; }\
#bj-consult-modal .bj-agent-bio { font-size: 12px; color: #555; line-height: 1.4; }\
#bj-consult-modal .bj-agent-counts { font-size: 11px; color: #777; margin-top: 4px; }\
#bj-consult-modal .bj-code-box { text-align: center; margin: 18px 0 14px; padding: 14px; background: #0838f8; border: none; border-radius: 12px; box-shadow: 0 4px 14px rgba(8,56,248,0.25); }\
#bj-consult-modal .bj-code-label { font-size: 11px; color: rgba(255,255,255,0.85); margin-bottom: 4px; }\
#bj-consult-modal .bj-code-label small { font-size: 10px; font-weight: 600; opacity: 0.82; margin-left: 4px; }\
#bj-consult-modal .bj-code { font-family: monospace; font-size: 36px; font-weight: 800; letter-spacing: 8px; color: #fff; }\
#bj-consult-modal .bj-phone-label { font-size: 13px; font-weight: 700; color: #333; margin: 14px 0 6px; }\
#bj-consult-modal .bj-name-input { width: 100%; padding: 14px; border: 1.5px solid #d0d8ff; border-radius: 10px; font-size: 17px; text-align: center; outline: none; box-sizing: border-box; }\
#bj-consult-modal .bj-name-input:focus { border-color: #0838f8; }\
#bj-consult-modal .bj-phone-input { width: 100%; padding: 14px; border: 1.5px solid #d0d8ff; border-radius: 10px; font-size: 18px; text-align: center; letter-spacing: 2px; outline: none; }\
#bj-consult-modal .bj-phone-input:focus { border-color: #0838f8; }\
#bj-consult-modal .bj-phone-err { font-size: 12px; color: #ff3737; margin-top: 6px; min-height: 16px; text-align: center; }\
#bj-consult-modal .bj-consent { display: flex; align-items: flex-start; gap: 9px; margin: 12px 0 14px; padding: 11px 12px; background: #f8f9fc; border: 1px solid #e5e7eb; border-radius: 10px; }\
#bj-consult-modal .bj-consent input { width: 18px; height: 18px; margin: 1px 0 0; flex: 0 0 auto; accent-color: #0838f8; }\
#bj-consult-modal .bj-consent-copy { min-width: 0; font-size: 11.5px; line-height: 1.45; color: #555; }\
#bj-consult-modal .bj-consent-title { display: block; font-size: 12.5px; font-weight: 800; color: #222; margin-bottom: 2px; }\
#bj-consult-modal .bj-consent a { color: #0838f8; font-weight: 700; text-decoration: underline; white-space: nowrap; }\
#bj-consult-modal .bj-contact-summary { margin: 10px 0 16px; padding: 11px 12px; background: #f8f9fc; border-radius: 10px; font-size: 13px; color: #444; line-height: 1.5; }\
#bj-consult-modal .bj-cta { display: flex; align-items: center; justify-content: center; gap: 8px; width: 100%; padding: 18px; background: #0838f8; color: #fff; border: none; border-radius: 14px; font-size: 18px; font-weight: 800; text-decoration: none; cursor: pointer; transition: all 0.15s ease; }\
#bj-consult-modal .bj-cta:hover, #bj-consult-modal .bj-cta:active { background: #0626c0; transform: scale(0.98); }\
#bj-consult-modal .bj-cta svg { width: 22px; height: 22px; fill: #fff; }\
#bj-consult-modal .bj-agent-field { display: inline-block; font-size: 11.5px; font-weight: 700; color: #0838f8; background: #eef2ff; border: 1px solid #e0e8ff; border-radius: 999px; padding: 2px 10px; margin-top: 6px; }\
#bj-consult-modal .bj-cta-secondary { background: #fff; color: #0838f8; border: 1.5px solid #0838f8; margin-top: 10px; font-size: 16px; padding: 15px; }\
#bj-consult-modal .bj-cta-secondary svg { fill: #0838f8; }\
#bj-consult-modal .bj-cta-secondary:hover, #bj-consult-modal .bj-cta-secondary:active { background: #eef2ff; }\
#bj-consult-modal .bj-reserve-head { display: flex; align-items: center; gap: 8px; margin-bottom: 6px; }\
#bj-consult-modal .bj-back { background: none; border: none; color: #777; font-size: 14px; cursor: pointer; padding: 4px 6px 4px 0; }\
#bj-consult-modal .bj-reserve-title { font-size: 18px; font-weight: 800; color: #222; }\
#bj-consult-modal .bj-reserve-sub { font-size: 12.5px; color: #555; margin-bottom: 16px; }\
#bj-consult-modal .bj-slots { display: grid; grid-template-columns: repeat(2, 1fr); gap: 10px; margin-bottom: 4px; }\
#bj-consult-modal .bj-slot { padding: 14px 8px; background: #f5f9ff; border: 1.5px solid #e0e8ff; border-radius: 12px; font-size: 15px; font-weight: 700; color: #1A1F36; cursor: pointer; transition: all 0.13s; }\
#bj-consult-modal .bj-slot:hover, #bj-consult-modal .bj-slot:active { border-color: #0838f8; background: #eef2ff; color: #0838f8; }\
#bj-consult-modal .bj-slot.on { border-color: #0838f8; background: #eef2ff; color: #0838f8; box-shadow: 0 0 0 2px rgba(8,56,248,0.08); }\
#bj-consult-modal .bj-reserve-empty { text-align: center; color: #777; font-size: 13px; padding: 24px 0; }\
#bj-consult-modal .bj-reserve-done { text-align: center; padding: 8px 0 4px; }\
#bj-consult-modal .bj-done-check { width: 56px; height: 56px; margin: 0 auto 14px; border-radius: 50%; background: #16a34a; color: #fff; font-size: 32px; line-height: 56px; }\
#bj-consult-modal .bj-done-title { font-size: 18px; font-weight: 800; color: #222; margin-bottom: 6px; }\
#bj-consult-modal .bj-done-time { font-size: 20px; font-weight: 800; color: #0838f8; margin-bottom: 8px; }\
#bj-consult-modal .bj-done-desc { font-size: 13px; color: #555; line-height: 1.5; margin-bottom: 14px; }\
#bj-consult-modal .bj-secondary { display: block; text-align: center; margin-top: 12px; font-size: 12px; color: #777; }\
#bj-consult-modal .bj-secondary a { color: #555; text-decoration: underline; cursor: pointer; }\
#bj-consult-modal .bj-loading, #bj-consult-modal .bj-error { text-align: center; padding: 40px 20px; color: #555; font-size: 14px; }\
#bj-consult-modal .bj-error { color: #c00; }\
#bj-consult-modal .bj-spin { display: inline-block; width: 28px; height: 28px; border: 3px solid #ddd; border-top-color: #0838f8; border-radius: 50%; animation: bj-spin 0.8s linear infinite; margin-bottom: 12px; }\
@keyframes bj-spin { to { transform: rotate(360deg); } }\
@media (max-width: 480px) { #bj-consult-modal { padding: 12px; } #bj-consult-modal .bj-card { padding: 20px; max-height: 94vh; } }\
';
    document.head.appendChild(s);
  }

  function close() {
    var m = document.getElementById(MODAL_ID);
    if (m) m.parentNode.removeChild(m);
  }

  function buildModal(innerHtml) {
    close();
    var wrap = document.createElement('div');
    wrap.id = MODAL_ID;
    wrap.innerHTML =
      '<div class="bj-card">' +
      '<button class="bj-close" aria-label="닫기">×</button>' +
      innerHtml +
      '</div>';
    document.body.appendChild(wrap);
    wrap.querySelector('.bj-close').addEventListener('click', close);
    wrap.addEventListener('click', function(e) {
      if (e.target === wrap) close();
    });
    document.addEventListener('keydown', escHandler);
    return wrap;
  }
  function escHandler(e) {
    if (e.key === 'Escape') {
      close();
      document.removeEventListener('keydown', escHandler);
    }
  }

  function showLoading() {
    return buildModal(
      '<div class="bj-loading"><div class="bj-spin"></div><div>상담사 배정 중…</div></div>'
    );
  }

  function showError(msg) {
    buildModal(
      '<div class="bj-error">상담 연결 실패<br><span style="font-size:12px;color:#999">' +
      (msg || '잠시 후 다시 시도해 주세요.') +
      '</span></div>'
    );
  }

  function ratingStars(r) {
    if (!r) return '';
    var full = Math.floor(r);
    var half = (r - full) >= 0.5 ? 1 : 0;
    var empty = 5 - full - half;
    var s = '';
    for (var i = 0; i < full; i++) s += '★';
    if (half) s += '☆';
    for (var j = 0; j < empty; j++) s += '·';
    return '<span class="bj-agent-rating">' + s + ' ' + r.toFixed(1) + '</span>';
  }

  // 상담사 전문 분야 — 백엔드 card.specialty 우선, 없으면 페이지 상품 카테고리로 추론
  function consultSpecialty(card) {
    if (card && card.specialty) return card.specialty;
    var name = (detectProduct().productName || '');
    var ogt = document.querySelector('meta[property="og:title"]');
    if (ogt) name += ' ' + (ogt.getAttribute('content') || '');
    var map = [
      [/냉온정수기|얼음정수기|정수기|정수/, '정수기 전문'],
      [/공기청정기|공기청정|청정기|에어워셔/, '공기청정기 전문'],
      [/비데/, '비데 전문'],
      [/매트리스|토퍼|모션베드|침대/, '매트리스·침구 전문'],
      [/안마의자|안마/, '안마의자 전문'],
      [/세탁기|건조기|드럼세탁|통돌이/, '세탁·건조 전문'],
      [/김치냉장고|냉장고|냉동고/, '냉장고 전문'],
      [/에어컨|냉난방/, '냉난방 전문'],
      [/식기세척기|인덕션|전기레인지/, '주방가전 전문'],
      [/올레드|QLED|OLED|TV/, '영상가전 전문'],
      [/제습기|가습기|연수기/, '환경가전 전문'],
    ];
    for (var i = 0; i < map.length; i++) { if (map[i][0].test(name)) return map[i][1]; }
    return '생활가전 전문';
  }

  var PHONE_ICON =
    '<svg viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path d="M20 15.5c-1.25 0-2.45-.2-3.57-.57a1 1 0 0 0-1.02.24l-2.2 2.2a15.05 15.05 0 0 1-6.59-6.58l2.2-2.21a1 1 0 0 0 .25-1.02A11.36 11.36 0 0 1 8.5 4a1 1 0 0 0-1-1H4a1 1 0 0 0-1 1c0 9.39 7.61 17 17 17a1 1 0 0 0 1-1v-3.5a1 1 0 0 0-1-1z"/></svg>';
  var CAL_ICON =
    '<svg viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path d="M19 4h-1V2h-2v2H8V2H6v2H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6a2 2 0 0 0-2-2zm0 16H5V10h14v10zm0-12H5V6h14v2z"/></svg>';

  function normalizePhoneInput(v){
    var digits = String(v || '').replace(/[^\d]/g, '').slice(0, 11);
    if (digits.length > 7) return digits.slice(0, 3) + '-' + digits.slice(3, 7) + '-' + digits.slice(7);
    if (digits.length > 3) return digits.slice(0, 3) + '-' + digits.slice(3);
    return digits;
  }
  function validPhone(v){
    var digits = String(v || '').replace(/[^\d]/g, '');
    return digits.indexOf('01') === 0 && (digits.length === 10 || digits.length === 11);
  }
  function validCustomerName(v){
    return String(v || '').trim().length >= 1;
  }
  function callableSlot(d){
    var day = d.getDay(); // 0 Sunday, 6 Saturday
    return day !== 6 && d.getHours() >= 10 && d.getHours() < 19;
  }
  function roundUpToNextHour(d){
    var x = new Date(d.getTime());
    x.setSeconds(0, 0);
    if (x.getMinutes() || x.getSeconds() || x.getMilliseconds()) x.setHours(x.getHours() + 1);
    x.setMinutes(0, 0, 0);
    return x;
  }
  function genReserveSlots24h(){
    var now = new Date();
    var limit = new Date(now.getTime() + 24 * 60 * 60000);
    var cur = roundUpToNextHour(new Date(now.getTime() + 20 * 60000));
    var slots = [];
    while (cur.getTime() <= limit.getTime()) {
      if (callableSlot(cur)) slots.push(new Date(cur.getTime()));
      cur = new Date(cur.getTime() + 60 * 60000);
    }
    return slots;
  }
  function managerLabel(name){
    var base = String(name || '빌리조').replace(/\s*(상담사|매니저)\s*$/g, '').trim() || '빌리조';
    return base + ' 매니저';
  }
  function startCouponCountdown(root, minutes){
    var el = root && root.querySelector && root.querySelector('[data-bj-coupon-countdown]');
    if (!el) return;
    var end = Date.now() + Math.max(1, Number(minutes || 1440)) * 60000;
    function fmt(){
      var remain = Math.max(0, end - Date.now());
      var total = Math.ceil(remain / 60000);
      var h = Math.floor(total / 60);
      var m = total % 60;
      el.textContent = String(h).padStart(2, '0') + ':' + String(m).padStart(2, '0');
      if (remain <= 0 && timer) clearInterval(timer);
    }
    var timer = setInterval(fmt, 1000);
    fmt();
  }

  function showAssigned(data) {
    var card = data.consultantCard || {};
    var photoHtml = card.photoUrl
      ? '<img class="bj-photo" src="' + escapeAttr(card.photoUrl) + '" alt="">'
      : '<div class="bj-photo-placeholder">' + escapeHtml((card.name || '?').charAt(0)) + '</div>';
    var rating = card.rating ? ratingStars(card.rating) : '';
    var bio = card.bio ? '<div class="bj-agent-bio">' + escapeHtml(card.bio) + '</div>' : '';
    // 누적 상담 횟수 대신 전문 분야 표기
    var field = '<div><span class="bj-agent-field">' + escapeHtml(consultSpecialty(card)) + '</span></div>';

    var cta =
      '<a class="bj-cta" href="' + escapeAttr(data.telLink || ('tel:,' + data.code)) + '">' +
      PHONE_ICON + '<span>바로 견적 문의하기</span></a>';
    var reserveBtn =
      '<button type="button" class="bj-cta bj-cta-secondary" id="bj-reserve-open">' +
      CAL_ICON + '<span>상담 예약 (24시간 이내)</span></button>';

    var html =
      '<div class="bj-agent">' +
      photoHtml +
      '<div style="flex:1;min-width:0">' +
      '<div class="bj-agent-name">' + escapeHtml(managerLabel(card.name)) + rating + '</div>' +
      bio + field +
      '</div></div>' +
      '<div class="bj-code-box">' +
      '<div class="bj-code-label">쿠폰번호 <small>(만료 <span data-bj-coupon-countdown>24:00</span> 내 사용)</small></div>' +
      '<div class="bj-code">' + escapeHtml(data.code) + '</div>' +
      '</div>' +
      cta + reserveBtn +
      '<span class="bj-secondary">통화가 연결되면 안내 코드가 자동으로 전송됩니다.</span>';
    var wrap = buildModal(html);
    var rb = wrap.querySelector('#bj-reserve-open');
    if (rb) rb.addEventListener('click', function() { showReservation(data); });
    startCouponCountdown(wrap, data.expiresAtMinutes || 1440);
  }

  // 예약 가능 슬롯 — 지금부터 24시간 이내 통화 가능한 시간대만. 1시간 단위.
  function genReserveSlots() {
    return genReserveSlots24h();
  }
  function fmtSlot(d) {
    var dayLabel = relativeDayLabel(d);
    var h = d.getHours(), m = d.getMinutes();
    var ap = h < 12 ? '오전' : '오후';
    var h12 = h % 12; if (h12 === 0) h12 = 12;
    return dayLabel + ' ' + ap + ' ' + h12 + ':' + (m < 10 ? '0' + m : m);
  }
  function relativeDayLabel(d) {
    var today = new Date();
    var base = new Date(today.getFullYear(), today.getMonth(), today.getDate()).getTime();
    var target = new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime();
    var diff = Math.round((target - base) / 86400000);
    if (diff === 0) return '(오늘)';
    if (diff === 1) return '(내일)';
    return ('0' + (d.getMonth() + 1)).slice(-2) + '.' + ('0' + d.getDate()).slice(-2);
  }

  function showReservation(data) {
    var card = data.consultantCard || {};
    var slots = genReserveSlots();
    var slotsHtml = slots.length
      ? '<div class="bj-slots">' + slots.map(function(d) {
          return '<button type="button" class="bj-slot" data-iso="' + escapeAttr(d.toISOString()) +
            '" data-label="' + escapeAttr(fmtSlot(d)) + '">' + escapeHtml(fmtSlot(d)) + '</button>';
        }).join('') + '</div>'
      : '<div class="bj-reserve-empty">지금은 예약 가능한 시간이 없습니다.<br>바로 통화를 이용해 주세요.</div>';
    var html =
      '<div class="bj-reserve-head">' +
      '<button type="button" class="bj-back" id="bj-reserve-back">‹ 뒤로</button>' +
      '<div class="bj-reserve-title">상담 예약</div></div>' +
      '<div class="bj-reserve-sub">' + escapeHtml(card.name || '상담사') + ' 상담사 · 24시간 이내 통화 가능한 시간대</div>' +
      slotsHtml +
      '<span class="bj-secondary">선택한 시간에 상담사가 전화드립니다.</span>';
    var wrap = buildModal(html);
    var back = wrap.querySelector('#bj-reserve-back');
    if (back) back.addEventListener('click', function() { showAssigned(data); });
    Array.prototype.forEach.call(wrap.querySelectorAll('.bj-slot'), function(b) {
      b.addEventListener('click', function() {
        confirmReservation(data, b.getAttribute('data-iso'), b.getAttribute('data-label'));
      });
    });
  }

  /* 예약 2단계: 콜백 받을 전화번호 입력 — 번호 없이는 상담사가 발신할 수 없음.
     (구버전은 존재하지 않는 /v1/consult/reserve로 POST + 번호 미수집 →
      예약이 백엔드에 한 건도 접수되지 않던 버그. 2026-06-08 수정) */
  function confirmReservation(data, iso, label) {
    var card = data.consultantCard || {};
    var html =
      '<div class="bj-reserve-head">' +
      '<button type="button" class="bj-back" id="bj-phone-back">‹ 뒤로</button>' +
      '<div class="bj-reserve-title">전화번호 입력</div></div>' +
      '<div class="bj-reserve-sub">' + escapeHtml(label) + '에 ' + escapeHtml(card.name || '상담사') +
      ' 상담사가 전화드립니다.</div>' +
      '<div class="bj-phone-label">콜백 받으실 휴대전화 번호</div>' +
      '<input type="tel" class="bj-phone-input" id="bj-phone-input" placeholder="010-0000-0000" maxlength="13" autocomplete="tel">' +
      '<div class="bj-phone-err" id="bj-phone-err"></div>' +
      '<button type="button" class="bj-cta" id="bj-reserve-confirm">' + CAL_ICON + '<span>예약 확정</span></button>';
    var wrap = buildModal(html);
    var back = wrap.querySelector('#bj-phone-back');
    if (back) back.addEventListener('click', function() { showReservation(data); });
    var input = wrap.querySelector('#bj-phone-input');
    // 자동 하이픈
    input.addEventListener('input', function() {
      var v = input.value.replace(/[^\d]/g, '').slice(0, 11);
      if (v.length > 7) v = v.slice(0, 3) + '-' + v.slice(3, 7) + '-' + v.slice(7);
      else if (v.length > 3) v = v.slice(0, 3) + '-' + v.slice(3);
      input.value = v;
    });
    wrap.querySelector('#bj-reserve-confirm').addEventListener('click', function() {
      var digits = (input.value || '').replace(/[^\d]/g, '');
      var err = wrap.querySelector('#bj-phone-err');
      if (digits.length < 10 || digits.length > 11 || digits.indexOf('01') !== 0) {
        err.textContent = '휴대전화 번호를 정확히 입력해 주세요. (예: 010-1234-5678)';
        return;
      }
      err.textContent = '';
      submitReservation(data, iso, label, input.value);
    });
    setTimeout(function() { try { input.focus(); } catch (_) {} }, 100);
  }

  function submitReservation(data, iso, label, phone) {
    var card = data.consultantCard || {};
    var minutes = Math.max(5, Math.round((new Date(iso).getTime() - Date.now()) / 60000));
    showLoading();
    fetch(API_BASE + '/v1/consult/schedule', {
      method: 'POST', headers: { 'content-type': 'application/json' },
      body: JSON.stringify({
        code: data.code || null, requestId: data.requestId || null,
        minutes: minutes, customerPhone: phone
      })
    })
      .then(function(r) { if (!r.ok) throw new Error('HTTP ' + r.status); return r.json(); })
      .then(function() {
        var codeBox = data.code
          ? '<div class="bj-code-box"><div class="bj-code-label">쿠폰번호 <small>(만료 <span data-bj-coupon-countdown>24:00</span> 내 사용)</small></div>' +
            '<div class="bj-code">' + escapeHtml(data.code) + '</div></div>'
          : '';
        var done = buildModal(
          '<div class="bj-reserve-done">' +
          '<div class="bj-done-check">✓</div>' +
          '<div class="bj-done-title">예약이 접수되었습니다</div>' +
          '<div class="bj-done-time">' + escapeHtml(label) + '</div>' +
          '<div class="bj-done-desc">' + escapeHtml(card.name || '상담사') + ' 상담사가 <b>' +
          escapeHtml(phone) + '</b>로 전화드립니다.</div>' +
          codeBox +
          '</div>'
        );
        startCouponCountdown(done, data.expiresAtMinutes || 1440);
      })
      .catch(function(e) {
        console.error('[bj-consult] schedule failed:', e);
        showError('예약 접수에 실패했습니다. 바로 통화를 이용해 주세요.');
      });
  }

  function escapeHtml(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  }
  function escapeAttr(s) { return escapeHtml(s); }

  function requestConsult() {
    // 페르소나 헬퍼는 다른 IIFE 스코프 — 여기선 접근 불가일 수 있으므로 typeof 가드(ReferenceError 방지).
    if (typeof bjPersonaNeedsGate === 'function' && bjPersonaNeedsGate()){ bjPersonaGate(function(){ requestConsult(); }); return; }
    injectStyle();
    showConsultApply();
  }

  function showConsultApply() {
    var state = { name: '', phone: '', consent: false, acceptedAt: null };

    function renderContactStep() {
      var wrap = buildModal(
        '<div data-bj-lead-step="contact">' +
        '<div class="bj-reserve-head"><div class="bj-reserve-title">3초 견적·제품 추천</div></div>' +
        '<div class="bj-reserve-sub">정보를 남기면 조건과 혜택을 비교해 빠르게 안내해 드립니다.</div>' +
        '<div class="bj-phone-label">이름</div>' +
        '<input type="text" class="bj-name-input" id="bj-apply-name" placeholder="홍길동" maxlength="20" autocomplete="name" value="' + escapeAttr(state.name) + '">' +
        '<div class="bj-phone-label">휴대폰 번호</div>' +
        '<input type="tel" class="bj-phone-input" id="bj-apply-phone" placeholder="010-0000-0000" maxlength="13" autocomplete="tel" inputmode="tel" value="' + escapeAttr(state.phone) + '">' +
        '<label class="bj-consent" for="bj-privacy-consent">' +
        '<input type="checkbox" id="bj-privacy-consent"' + (state.consent ? ' checked' : '') + '>' +
        '<span class="bj-consent-copy"><span class="bj-consent-title">[필수] 개인정보 수집·이용 동의</span>' +
        '렌탈 견적·제품 추천 상담을 위해 성명·휴대폰 번호를 수집하며, 상담 후 24시간 이내 파기합니다. ' +
        '<a href="https://www.billyjo.co.kr/html/dh/privacy_policy" target="_blank" rel="noopener noreferrer">자세히</a></span></label>' +
        '<div class="bj-phone-err" id="bj-apply-err" role="alert"></div>' +
        '<button type="button" class="bj-cta" id="bj-apply-now"><span>3초 견적받기</span></button>' +
        '<button type="button" class="bj-cta bj-cta-secondary" id="bj-apply-reserve">' + CAL_ICON + '<span>상담 예약하기</span></button>' +
        '</div>'
      );
      var nameInput = wrap.querySelector('#bj-apply-name');
      var input = wrap.querySelector('#bj-apply-phone');
      var consent = wrap.querySelector('#bj-privacy-consent');
      var err = wrap.querySelector('#bj-apply-err');

      function syncState(){
        state.name = nameInput ? String(nameInput.value || '').trim() : '';
        state.phone = input ? input.value : '';
        state.consent = !!(consent && consent.checked);
        if (!state.consent) state.acceptedAt = null;
      }
      function requireContact(){
        syncState();
        if (!validCustomerName(state.name)) {
          if (err) err.textContent = '이름을 입력해 주세요.';
          if (nameInput) nameInput.focus();
          return false;
        }
        if (!validPhone(state.phone)) {
          if (err) err.textContent = '휴대전화 번호를 정확히 입력해 주세요. (예: 010-1234-5678)';
          if (input) input.focus();
          return false;
        }
        if (!state.consent) {
          if (err) err.textContent = '필수 개인정보 수집·이용에 동의해 주세요.';
          if (consent) consent.focus();
          return false;
        }
        if (!state.acceptedAt) state.acceptedAt = new Date().toISOString();
        if (err) err.textContent = '';
        return true;
      }
      if (nameInput) nameInput.addEventListener('input', function(){ syncState(); if (err) err.textContent = ''; });
      if (input) input.addEventListener('input', function(){ input.value = normalizePhoneInput(input.value); syncState(); if (err) err.textContent = ''; });
      if (consent) consent.addEventListener('change', function(){ syncState(); if (err) err.textContent = ''; });
      if (!state.name) setTimeout(function(){ try { nameInput.focus(); } catch(_){} }, 80);
      wrap.querySelector('#bj-apply-now').addEventListener('click', function(){
        if (!requireContact()) return;
        requestConsultWithPhone({ name: state.name, phone: state.phone, slot: null, privacyConsentAcceptedAt: state.acceptedAt });
      });
      wrap.querySelector('#bj-apply-reserve').addEventListener('click', function(){
        if (!requireContact()) return;
        renderReservationStep();
      });
    }

    function renderReservationStep() {
      var slots = genReserveSlots24h().slice(0, 8);
      var slotButtons = slots.length
        ? '<div class="bj-slots">' + slots.map(function(d, i) {
            return '<button type="button" class="bj-slot" data-slot="' + i + '">' + escapeHtml(fmtSlot(d)) + '</button>';
          }).join('') + '</div>'
        : '<div class="bj-reserve-empty">24시간 이내 예약 가능한 시간이 없습니다.<br>바로 견적 신청을 이용해 주세요.</div>';
      var wrap = buildModal(
        '<div data-bj-lead-step="reservation">' +
        '<div class="bj-reserve-head"><button type="button" class="bj-back" id="bj-apply-back">‹ 뒤로</button>' +
        '<div class="bj-reserve-title">상담 예약하기</div></div>' +
        '<div class="bj-reserve-sub">24시간 이내 통화 가능한 시간대를 선택해 주세요.</div>' +
        '<div class="bj-contact-summary"><strong>' + escapeHtml(state.name) + '</strong><br>' + escapeHtml(state.phone) + '</div>' +
        slotButtons + '</div>'
      );
      wrap.querySelector('#bj-apply-back').addEventListener('click', renderContactStep);
      Array.prototype.forEach.call(wrap.querySelectorAll('[data-slot]'), function(btn){
        btn.addEventListener('click', function(){
          var slot = slots[Number(btn.getAttribute('data-slot'))];
          if (!slot) return;
          requestConsultWithPhone({
            name: state.name,
            phone: state.phone,
            slot: slot,
            label: fmtSlot(slot),
            privacyConsentAcceptedAt: state.acceptedAt
          });
        });
      });
    }

    renderContactStep();
  }

  function requestConsultWithPhone(contact) {
    showLoading();
    var ctx = detectProduct();
    // 외부 컨텍스트(예: 신혼부부 패키지 모달)가 출처·담은 제품을 실어두면 우선 사용 —
    // 상담사 대기열 카드에서 유입 채널과 고객 요청 제품을 즉시 인지하게 함.
    var oCtx = window.__bjConsultContext || null;
    var payload = {
      productId: (oCtx && oCtx.productId) || ctx.productId,
      productName: (oCtx && oCtx.productName) || ctx.productName
    };
    if (contact.name) payload.customerName = contact.name;
    payload.customerPhone = contact.phone;
    payload.formId = 'billyjo-main-quick-quote-v1';
    payload.privacyConsentAccepted = true;
    payload.privacyConsentAcceptedAt = contact.privacyConsentAcceptedAt || new Date().toISOString();
    if (contact.slot) {
      payload.callbackMinutes = Math.max(5, Math.round((contact.slot.getTime() - Date.now()) / 60000));
      payload.customerMemo = ['웹사이트 상담신청', '상담 희망 시간대: ' + contact.label].join('\n');
    }
    if (oCtx && oCtx.selection) payload.selection = oCtx.selection;
    if (typeof bjConsultExtras === 'function') bjConsultExtras(payload);   // utm(광고 인구통계 코드) + 고객 페르소나 위저드 답변
    fetch(API_BASE + '/v1/consult/quick-assign', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify(payload)
    })
      .then(function(r) {
        if (!r.ok) throw new Error('HTTP ' + r.status);
        return r.json();
      })
      .then(function(data) {
        var attr = (payload && payload.attribution) || {};
        var clickIds = attr.clickIds || {};
        var requestId = data && data.requestId;
        window.dataLayer = window.dataLayer || [];
        window.dataLayer.push({
            event: 'bj_admin2_lead_created',
            canonical_event: 'admin2_lead_created',
            ga_event_name: 'admin2_lead_created',
            conversion_audit_event: 'admin2_lead_created',
            lead_attribution_model: 'last_click_only',
            lead_id: String(data && (data.requestId || data.code) || '').slice(0, 120),
            request_id: requestId,
            event_id: requestId ? ('billyjo_lead_' + requestId) : undefined,
            conversion_platform: attr.adPlatform || '',
            ad_platform: attr.adPlatform || '',
            product_id: payload.productId || '',
            product_name: payload.productName || '',
            test_lead: !!(data && (data.isTestLead || data.status === 'deleted')),
            test_lead_isolated: !!(data && (data.isTestLead || data.status === 'deleted')),
            kmckid: clickIds.kmckid || attr.kmckid || '',
            kmctc: clickIds.kmctc || attr.kmctc || '',
            karrot_campaign_id: attr.campaignId || '',
            karrot_ad_group_id: attr.adsetId || '',
            karrot_material_id: attr.adId || attr.creativeId || '',
            karrot_click_id: clickIds.kmckid || attr.kmckid || '',
            karrot_tracker_id: clickIds.kmctc || attr.kmctc || ''
          });
        if (data && data.status === 'deleted') {
          buildModal(
            '<div class="bj-reserve-done">' +
            '<div class="bj-done-check">✓</div>' +
            '<div class="bj-done-title">전환 테스트가 기록되었습니다</div>' +
            '<div class="bj-done-desc">상담사 배정과 상부점 전송은 하지 않았습니다.</div>' +
            '</div>'
          );
          return;
        }
        if (contact.slot || data.status === 'scheduled') {
          buildModal(
            '<div class="bj-reserve-done">' +
            '<div class="bj-done-check">✓</div>' +
            '<div class="bj-done-title">예약이 접수되었습니다</div>' +
            '<div class="bj-done-time">' + escapeHtml(contact.label || '선택한 시간') + '</div>' +
            '<div class="bj-done-desc">' + escapeHtml((data.agentName || '상담사')) + ' 상담사가 <b>' +
            escapeHtml(contact.phone) + '</b>로 전화드립니다.</div>' +
            '</div>'
          );
          return;
        }
        showAssigned(data);
      })
      .catch(function(err) {
        console.error('[bj-consult] failed:', err);
        showError(err && err.message);
      });
  }

  // 빌리조 기본 상담 트리거 가로채기
  function shouldIntercept(el) {
    if (!el || el.nodeType !== 1) return false;
    if (el.closest && el.closest('#bj-consult-modal')) return false;
    // 인젝트 위젯 자체 상담 버튼(.bj-btn-consult / .bj-fb-consult)은 가로채지 않음 —
    // 이미 자체 핸들러(openConsultModal: 풀 기능 모달+페르소나 위저드)가 바인딩돼 있고,
    // 여기서 가로채면 스코프 밖 헬퍼를 참조하는 requestConsult가 ReferenceError로 떠
    // 상담 대기 카드가 아예 안 나타남 (하단 위젯 버튼 무반응 버그의 원인).
    if (el.closest && el.closest('.bj-btn-consult')) return false;
    // 텍스트 문의 버튼(구 헤드셋 → 💬 문의하기)은 가로채지 않음 — counsel 폼 직행
    if (el.closest && el.closest('[data-bj-text-inquiry]')) return false;
    // 명시적 opt-in은 모든 페이지에서 가로챔 (신혼부부 패키지 등)
    if (el.matches && el.matches('[data-bj-consult]')) return true;
    if (el.closest && el.closest('[data-bj-consult]')) return true;
    // native 상담 트리거 가로채기는 상세페이지에서만 (기존 동작 보존)
    if (!IS_PROD_VIEW) return false;
    // '.new-qb a' 광역 셀렉터 제거 (2026-06-08): 같은 컨테이너의 맨 위로(m_top/q_top)·
    // 최근본상품 버튼까지 상담 모달로 가로채던 버그. 전화/문의 버튼은
    // billyjoQuickButtonRoles가 data-bj-consult / data-bj-text-inquiry로 명시 마킹하므로
    // 위 opt-in 분기로 충분. 아래 텍스트 매칭은 기타 native '상담신청' 버튼용 안전망.
    var txt = (el.textContent || '').trim();
    if (txt && txt.length < 20 && /상담신청|상담\s*문의|간편\s*실시간\s*문의/.test(txt)) {
      var tag = el.tagName;
      if (tag === 'A' || tag === 'BUTTON' || (el.closest && el.closest('a,button'))) return true;
    }
    return false;
  }

  document.addEventListener(
    'click',
    function(e) {
      if (shouldIntercept(e.target)) {
        e.preventDefault();
        e.stopPropagation();
        requestConsult();
      }
    },
    true // capture phase — native handlers 차단
  );
})();

/* =============================================================================
 * 플로팅 퀵버튼 역할 분리 (2026-06-07) — 전 사이트 일관
 *   수화기(q_call_red, 모바일): 전화 상담 — 모든 페이지에서 즉시 배정 모달(대기카드).
 *     (기존: 상세=대기카드 / 리스트=tel: 빈 번호 — 페이지마다 달라 혼선)
 *   헤드셋(q_call) → 💬 말풍선 아이콘 + '문의하기': 텍스트 문의 — counsel 폼 직행.
 *     (아이콘은 CSS content:url 교체, 가로채기 제외는 data-bj-text-inquiry)
 * ========================================================================== */
(function billyjoQuickButtonRoles(){
  function ensureStyle(){
    if (document.getElementById('bj-ai-quote-quick-style')) return;
    var st = document.createElement('style');
    st.id = 'bj-ai-quote-quick-style';
    st.textContent =
      '.new-qb .quick{display:flex!important;flex-direction:column!important;align-items:center!important}' +
      '.new-qb .quick .link{display:flex!important;flex-direction:column!important;align-items:center!important;width:56px!important;margin-left:0!important;margin-right:0!important;gap:8px!important}' +
      '.new-qb .quick .quick_list{align-self:center!important;margin-left:auto!important;margin-right:auto!important}' +
      '.new-qb .quick .goTop{position:relative!important;width:46px!important;height:46px!important;margin-left:auto!important;margin-right:auto!important;padding:0!important;right:auto!important;bottom:auto!important;float:none!important;clear:none!important;text-align:center!important;align-self:center!important}' +
      '.new-qb .quick .link>p{position:relative!important;width:46px!important;height:46px!important;margin:0!important;padding:0!important;float:none!important;clear:none!important}' +
      '.new-qb .quick .link>p>a,.new-qb .quick .link .bj-ai-quote-quick a,.new-qb .quick .goTop>a{width:46px!important;height:46px!important;box-sizing:border-box!important;background:#fff!important;border:2px solid #0838f8!important;border-radius:999px!important;color:#0838f8!important;display:flex!important;align-items:center!important;justify-content:center!important;box-shadow:none!important;padding:0!important}' +
      '.new-qb .quick .link>p>a>img,.new-qb .quick .link .bj-ai-quote-quick img.bj-ai-quote-icon{width:29px!important;height:29px!important;position:absolute!important;left:50%!important;top:50%!important;transform:translate(-50%,-50%)!important;display:block!important;object-fit:contain!important;margin:0!important;pointer-events:none!important}' +
      '.new-qb .quick .goTop>a>img{display:none!important}.new-qb .quick .goTop>a:before{content:"";width:15px;height:15px;border-left:3px solid #0838f8;border-top:3px solid #0838f8;transform:translateY(4px) rotate(45deg);display:block;box-sizing:border-box}' +
      '.new-qb .quick .link .bj-ai-quote-quick .bj-ai-quote-label{display:none!important}' +
      '.new-qb .quick .link .bj-ai-quote-quick .bj-ai-quote-badge{display:none!important;position:absolute!important;right:-6px!important;top:-6px!important;min-width:18px!important;height:18px!important;padding:0 5px!important;border-radius:999px!important;background:#0838f8!important;color:#fff!important;border:2px solid #fff!important;align-items:center!important;justify-content:center!important;font:900 10px/1 Pretendard,Arial,sans-serif!important;box-shadow:0 2px 7px rgba(8,56,248,.28)!important}' +
      '.new-qb .quick .link .bj-ai-quote-quick.has-count .bj-ai-quote-badge{display:flex!important}' +
      '.new-qb .quick .link .bj-ai-quote-quick a:after{content:"오늘 최대혜택 찾기";position:absolute;right:54px;top:50%;transform:translateY(-50%);background:#172033;color:#fff;border-radius:8px;padding:7px 9px;font:800 12px/1 Pretendard,Arial,sans-serif;white-space:nowrap;opacity:0;pointer-events:none;transition:opacity .15s,transform .15s;box-shadow:0 8px 20px rgba(0,0,0,.18)}' +
      '.new-qb .quick .link .bj-ai-quote-quick a:hover:after{opacity:1;transform:translateY(-50%) translateX(-3px)}' +
      '@media(max-width:767px){.new-qb{right:8px!important}.new-qb .quick{display:flex!important;flex-direction:column!important;align-items:center!important;gap:7px!important}.new-qb .quick .link{gap:7px!important}.new-qb .quick .quick_list{display:none!important}.new-qb .quick .link>p,.new-qb .quick .goTop{width:44px!important;height:44px!important}.new-qb .quick .link>p>a,.new-qb .quick .link .bj-ai-quote-quick a,.new-qb .quick .goTop>a{width:44px!important;height:44px!important}.new-qb .quick .link>p>a>img,.new-qb .quick .link .bj-ai-quote-quick img.bj-ai-quote-icon{width:28px!important;height:28px!important}.new-qb .quick .link .bj-ai-quote-quick a:after{display:none!important}}';
    (document.head || document.documentElement).appendChild(st);
  }
  function cartCount(){
    var el = document.querySelector('.cart__count');
    var n = el ? parseInt((el.textContent || '').replace(/[^0-9]/g, ''), 10) : 0;
    return isNaN(n) ? 0 : n;
  }
  function syncQuoteBadge(btn){
    if (!btn) return;
    var n = cartCount();
    var badge = btn.querySelector('.bj-ai-quote-badge');
    if (!badge) return;
    if (n > 0) {
      btn.classList.add('has-count');
      badge.textContent = n > 99 ? '99+' : String(n);
    } else {
      btn.classList.remove('has-count');
      badge.textContent = '';
    }
  }
  function quoteIconUrl(){
    var scripts = document.getElementsByTagName('script');
    for (var i = scripts.length - 1; i >= 0; i--) {
      var src = scripts[i].src || '';
      if (src.indexOf('billyjo-inject@') !== -1 && src.indexOf('/inject.js') !== -1) {
        return src.replace(/\/inject\.js(?:\?.*)?$/, '/icons/gift-search.svg');
      }
    }
    return 'https://cdn.jsdelivr.net/gh/billyjo-appsilon/billyjo-inject@main/icons/gift-search.svg';
  }
  function mountQuoteQuick(link){
    if (!link || link.querySelector('.bj-ai-quote-quick')) return;
    var p = document.createElement('p');
    p.className = 'org clearfix bj-ai-quote-quick';
    var a = document.createElement('a');
    a.href = '/html/dh_order/shop_cart';
    a.setAttribute('title', '오늘 최대혜택 찾기');
    a.setAttribute('aria-label', '오늘 최대혜택 찾기');
    var iconUrl = quoteIconUrl();
    a.innerHTML =
      '<img class="bj-ai-quote-icon" src="' + iconUrl + '" alt="" width="34" height="34" loading="lazy" decoding="async">' +
      '<span class="bj-ai-quote-label">오늘 최대혜택 찾기</span>' +
      '<span class="bj-ai-quote-badge" aria-hidden="true"></span>';
    p.appendChild(a);
    link.insertBefore(p, link.firstChild);
    syncQuoteBadge(p);
  }
  function apply(){
    ensureStyle();
    /* PC용 전화 상담 버튼 — native 수화기(q_call_red)는 show-767(모바일 전용)이라
       PC에 전화 버튼이 없음. .org 원형 스타일 재사용, 문의하기 버튼 위에 삽입. */
    var link = document.querySelector('.new-qb .quick .link');
    mountQuoteQuick(link);
    if (link && !link.querySelector('.bj-pc-phone')) {
      var p = document.createElement('p');
      p.className = 'org clearfix hide-767 bj-pc-phone';
      var a = document.createElement('a');
      a.href = 'javascript:';
      a.setAttribute('data-bj-consult', '1');
      a.setAttribute('title', '상담 신청');
      var im = document.createElement('img');
      im.src = 'https://cdn.jsdelivr.net/gh/billyjo-appsilon/billyjo-inject@49a0fb2/icons/phonecall.webp';
      im.alt = '상담 신청';
      a.appendChild(im);
      p.appendChild(a);
      link.insertBefore(p, link.firstChild);
    }
    document.querySelectorAll('.new-qb a, .quick a').forEach(function(a){
      var img = a.querySelector('img');
      if (!img) return;
      var s = img.getAttribute('src') || '';
      if (s.indexOf('q_call_red') !== -1) {
        /* 수화기 = 전화 상담 → 전 페이지 즉시 배정 모달 (전역 opt-in 가로채기) */
        if (!a.hasAttribute('data-bj-consult')) a.setAttribute('data-bj-consult', '1');
      } else if (s.indexOf('q_call.png') !== -1) {
        /* 헤드셋 → 문자 문의: counsel 폼 직행 + 가로채기 제외 + 라벨 변경 */
        if (!a.hasAttribute('data-bj-text-inquiry')) a.setAttribute('data-bj-text-inquiry', '1');
        if ((a.getAttribute('href') || '').indexOf('counsel') === -1) a.setAttribute('href', '/html/dh/counsel');
        var span = a.querySelector('span');
        if (span && span.textContent.indexOf('간편 실시간 문의') !== -1) span.textContent = '문의하기';
        if (!a.getAttribute('title')) a.setAttribute('title', '문의하기 (텍스트 문의)');
        if (!img.getAttribute('alt')) img.setAttribute('alt', '문자 문의');
      }
    });
    syncQuoteBadge(document.querySelector('.bj-ai-quote-quick'));
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', apply);
  else apply();
  [400, 1200, 3000].forEach(function(d){ setTimeout(apply, d); });
})();

/* =============================================================================
 * 홈 모바일 CTA + 혜택 금액 강조 (2026-08-14)
 *   - 카카오 플로팅 재도입 없이 무료상담/시크릿 패키지 접근성만 보강
 *   - 58만원 상당 같은 전환 훅은 텍스트 노드 기준으로 안전하게 강조
 * ========================================================================== */
(function billyjoHomeConversionNudge(){
  function isHome(){
    var p = (location.pathname || '/').replace(/\/+$/, '') || '/';
    return p === '/' || p === '/index.html';
  }
  function ensureStyle(){
    if (document.getElementById('bj-home-conversion-nudge-css')) return;
    var s = document.createElement('style');
    s.id = 'bj-home-conversion-nudge-css';
    s.textContent =
      '.bj-benefit-amount{display:inline-block;color:#0838f8!important;font-weight:950!important;font-size:1.22em!important;line-height:1.05!important;letter-spacing:0!important;text-shadow:0 5px 15px rgba(8,56,248,.14)}' +
      '#bj-home-mobile-cta{display:none!important}' +
      '#bj-home-mobile-cta button{appearance:none;border:0;border-radius:12px;min-height:46px;padding:9px 10px;font:900 13px/1.18 Pretendard,Arial,sans-serif;letter-spacing:0;cursor:pointer;word-break:keep-all}' +
      '#bj-home-mobile-cta .bj-home-cta-consult{background:#0838f8;color:#fff;box-shadow:0 8px 18px rgba(8,56,248,.24)}' +
      '#bj-home-mobile-cta .bj-home-cta-secret{background:#fff7d6;color:#3b2a00;border:1px solid #ffe27a}' +
      '@media(max-width:767px){body.bj-home-cta-on{padding-bottom:0!important}#bj-home-mobile-cta{display:none!important}#bj-v5-injected .lead{font-size:20px!important;line-height:1.45!important;word-break:keep-all}#bj-v5-injected .diff-card .t{font-size:15px!important;line-height:1.45!important;font-weight:800!important}#bj-v5-injected .diff-card .d,#bj-v5-injected .review-item p,#bj-v5-injected .highlight-bar,.bj-home-faq-zone .bj-home-faq-answer{font-size:14px!important;line-height:1.62!important}#bj-v5-injected .bj-trust-cta{font-size:15px!important;min-height:50px!important}.bj-benefit-amount{font-size:1.34em!important}}' +
      '@media(min-width:768px){#bj-v5-injected .bj-trust-cta{font-size:16px!important;min-height:50px!important}}';
    (document.head || document.documentElement).appendChild(s);
  }
  function openSecret(){
    if (typeof window.bjOpenSecretPackage === 'function') window.bjOpenSecretPackage();
    else if (window.bjPersona) window.bjPersona.open({ style:'curation', origin:'시크릿 1:1 패키지' });
  }
  function mountCta(){
    var existing = document.getElementById('bj-home-mobile-cta');
    if (existing) existing.remove();
    if (document.body) document.body.classList.remove('bj-home-cta-on');
    if (!isHome()) return;
    return;
    var bar = document.createElement('div');
    bar.id = 'bj-home-mobile-cta';
    bar.setAttribute('aria-label', '빠른 상담 신청');
    bar.innerHTML =
      '<button type="button" class="bj-home-cta-secret">시크릿 1:1 패키지</button>' +
      '<button type="button" class="bj-home-cta-consult" data-bj-consult>무료 상담 신청</button>';
    document.body.appendChild(bar);
    document.body.classList.add('bj-home-cta-on');
    var secret = bar.querySelector('.bj-home-cta-secret');
    if (secret) secret.addEventListener('click', function(e){ e.preventDefault(); openSecret(); });
  }
  function highlightAmounts(){
    if (!isHome()) return;
    var root = document.getElementById('bj-v5-injected') || document.body;
    if (!root || root.getAttribute('data-bj-benefit-highlighted')) return;
    var re = /(58\s*만원(?:\s*상당)?|580,?000\s*원?)/g;
    var walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, {
      acceptNode: function(node){
        var p = node.parentNode;
        if (!p || (p.closest && p.closest('script,style,.bj-benefit-amount'))) return NodeFilter.FILTER_REJECT;
        re.lastIndex = 0;
        return re.test(node.nodeValue || '') ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_REJECT;
      }
    });
    var nodes = [];
    while (walker.nextNode()) nodes.push(walker.currentNode);
    if (!nodes.length) return;
    root.setAttribute('data-bj-benefit-highlighted', '1');
    nodes.forEach(function(node){
      var text = node.nodeValue || '';
      re.lastIndex = 0;
      var frag = document.createDocumentFragment();
      var last = 0, m;
      while ((m = re.exec(text))) {
        if (m.index > last) frag.appendChild(document.createTextNode(text.slice(last, m.index)));
        var span = document.createElement('span');
        span.className = 'bj-benefit-amount';
        span.textContent = m[0];
        frag.appendChild(span);
        last = m.index + m[0].length;
      }
      if (last < text.length) frag.appendChild(document.createTextNode(text.slice(last)));
      node.parentNode.replaceChild(frag, node);
    });
  }
  function run(){ ensureStyle(); mountCta(); highlightAmounts(); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', run);
  else run();
  [500, 1500, 3500].forEach(function(d){ setTimeout(run, d); });
})();

/* =============================================================================
 * 홈 전환 위계 정리 (2026-11-20)
 *   - 프로모션 뒤의 중복 비교 CTA는 제거하고 모바일 상담 퍼널은 하단 2액션으로 통합한다.
 *   - 히어로 4장을 수동 전환으로 유지하고 첫 화면의 상담 퍼널을 간결하게 둔다.
 *   - 가격대별 대표 상품 12개 → 전체 24개 확장 구조와 월 마감 문구를 사용한다.
 *   - 모바일 우측 퀵버튼 대신 하단 2액션을 사용하고 파란 지원금 CTA를 주 행동으로 둔다.
 * ========================================================================== */
(function billyjoHomeConversionHierarchy(){
  if (window.__bjHomeConversionHierarchy) return;
  window.__bjHomeConversionHierarchy = true;

  function isHome(){
    var path = (location.pathname || '/').replace(/\/+$/, '') || '/';
    return path === '/' || path === '/index.php' || path === '/index.html';
  }
  function track(choice){
    try {
      if (typeof window.BillyjoJourneyTrack === 'function') {
        window.BillyjoJourneyTrack('home_entry_click', { choice: choice });
      }
      if (window.dataLayer && typeof window.dataLayer.push === 'function') {
        window.dataLayer.push({ event: 'bj_home_entry_click', choice: choice });
      }
    } catch (_error) {}
  }
  function ensureStyle(){
    if (document.getElementById('bj-home-conversion-hierarchy-css')) return;
    var style = document.createElement('style');
    style.id = 'bj-home-conversion-hierarchy-css';
    style.textContent = [
      '#bj-home-sticky-actions a:focus-visible{outline:3px solid rgba(8,56,248,.35);outline-offset:3px}',
      'body.bj-home-conversion-ready #bj-home-benefit-cards{padding:14px 20px 28px;overflow:hidden}',
      'body.bj-home-conversion-ready #bj-home-benefit-cards .bj-hbenefit-stack{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:10px;max-width:1280px}',
      'body.bj-home-conversion-ready #bj-home-benefit-cards .bj-hbenefit-card{grid-template-columns:auto minmax(0,1fr) 58px;min-height:88px;padding:10px 11px;border-radius:10px}',
      'body.bj-home-conversion-ready #bj-home-benefit-cards .bj-hbenefit-icon{width:58px;height:58px}',
      'body.bj-home-conversion-ready #bj-home-benefit-cards .bj-hbenefit-kicker{font-size:12.5px}',
      'body.bj-home-conversion-ready #bj-home-benefit-cards .bj-hbenefit-value{font-size:18px;line-height:1.15}',
      'body.bj-home-conversion-ready #bj-home-benefit-cards .bj-hbenefit-controls{display:none}',
      'body.bj-home-promo-ready #bj-v5-injected~h2.m_tit,body.bj-home-promo-ready #bj-v5-injected~.prod_list,body.bj-home-promo-ready .m_outer>.new-mb,body.bj-home-promo-ready .m_outer>.new-mb_m,body.bj-home-promo-ready .m_outer>.prodList_wrap{display:none!important}',
      'body.bj-home-conversion-ready #bj-home-gift-promos{width:min(1280px,calc(100% - 24px));margin:14px auto 0!important;scroll-margin-top:110px}',
      '#bj-home-sticky-actions{display:none}',
      '@media(min-width:1025px){body.bj-home-conversion-ready .new-mv .item,body.bj-home-conversion-ready .new-mv .item .pc{aspect-ratio:16/9!important}}',
      '@media(max-width:767px){',
      'body.bj-home-conversion-ready #bj-home-benefit-cards{position:relative;padding:4px 0 8px}',
      'body.bj-home-conversion-ready #bj-home-benefit-cards .bj-hbenefit-stack{--bj-benefit-card-width:min(82vw,300px);position:relative;display:flex;gap:8px;width:calc(100% - 20px);max-width:none;margin-left:20px;overflow-x:auto;clip-path:inset(0);isolation:isolate;padding:0 max(20px,calc(100% - var(--bj-benefit-card-width))) 32px 0;scroll-padding-right:20px;scroll-snap-type:x mandatory;overscroll-behavior-x:contain;-webkit-overflow-scrolling:touch;scrollbar-width:none}',
      'body.bj-home-conversion-ready #bj-home-benefit-cards .bj-hbenefit-stack::-webkit-scrollbar{display:none}',
      'body.bj-home-conversion-ready #bj-home-benefit-cards .bj-hbenefit-card{flex:0 0 var(--bj-benefit-card-width);scroll-snap-align:start;scroll-snap-stop:always;grid-template-columns:auto minmax(0,1fr) 54px;min-height:84px;padding:9px 10px}',
      'body.bj-home-conversion-ready #bj-home-benefit-cards .bj-hbenefit-icon{width:54px;height:54px}',
      'body.bj-home-conversion-ready #bj-home-benefit-cards .bj-hbenefit-kicker{font-size:11.5px}',
      'body.bj-home-conversion-ready #bj-home-benefit-cards .bj-hbenefit-value{font-size:16px}',
      'body.bj-home-conversion-ready #bj-home-benefit-cards .bj-hbenefit-controls{position:absolute;left:20px;right:20px;bottom:8px;display:flex;align-items:center;justify-content:center;gap:10px;min-height:28px;margin:0}',
      'body.bj-home-conversion-ready #bj-home-benefit-cards .bj-hbenefit-dots{display:flex;align-items:center;justify-content:center;gap:1px}',
      'body.bj-home-conversion-ready #bj-home-benefit-cards .bj-hbenefit-dot{appearance:none;position:relative;width:24px;height:24px;padding:0;border:0;border-radius:999px;background:transparent;cursor:pointer}',
      'body.bj-home-conversion-ready #bj-home-benefit-cards .bj-hbenefit-dot:before{content:"";position:absolute;left:50%;top:50%;width:7px;height:7px;border-radius:999px;background:#c8d4ed;transform:translate(-50%,-50%);transition:width .18s ease,background-color .18s ease}',
      'body.bj-home-conversion-ready #bj-home-benefit-cards .bj-hbenefit-dot[aria-current="true"]:before{width:20px;background:#0838f8}',
      'body.bj-home-conversion-ready #bj-home-benefit-cards .bj-hbenefit-toggle{appearance:none;display:inline-flex;width:27px;height:27px;align-items:center;justify-content:center;padding:0;border:1px solid #c9d6f2;border-radius:999px;background:#fff;color:#0838f8;font:900 11px/1 Pretendard,Arial,sans-serif;cursor:pointer}',
      'body.bj-home-conversion-ready #bj-home-benefit-cards .bj-hbenefit-dot:focus-visible,body.bj-home-conversion-ready #bj-home-benefit-cards .bj-hbenefit-toggle:focus-visible{outline:3px solid rgba(8,56,248,.28);outline-offset:2px}',
      'body.bj-home-conversion-ready .new-qb{display:none!important}',
      'body.bj-home-conversion-ready .m_outer{padding-top:12px!important}',
      'body.bj-home-conversion-ready #bj-home-gift-promos{width:calc(100% - 16px);margin-top:8px!important}',
      'body.bj-home-conversion-ready #bj-home-gift-promos .bj-hgp-band{margin-top:12px}',
      '#bj-home-sticky-actions{position:fixed;left:10px;right:10px;bottom:calc(10px + env(safe-area-inset-bottom));z-index:10020;display:grid;grid-template-columns:minmax(0,1.6fr) minmax(0,.9fr);gap:7px;padding:7px;border:1px solid #d8e2ff;border-radius:16px;background:rgba(255,255,255,.97);box-shadow:0 16px 40px rgba(21,38,80,.22);backdrop-filter:blur(14px);transform:translateY(calc(100% + 28px));opacity:0;visibility:hidden;pointer-events:none;transition:transform .2s ease,opacity .2s ease,visibility 0s linear .2s}',
      '#bj-home-sticky-actions.is-visible{transform:translateY(0);opacity:1;visibility:visible;pointer-events:auto;transition-delay:0s}',
      '#bj-home-sticky-actions a{display:flex;min-width:0;min-height:48px;padding:8px 10px;align-items:center;justify-content:center;gap:7px;border-radius:12px;text-decoration:none;font:900 13px/1.15 Pretendard,Arial,sans-serif;letter-spacing:-.025em;white-space:nowrap;transform:translateY(-1px);transition:transform .14s ease,box-shadow .14s ease,filter .14s ease,background-color .14s ease}',
      '#bj-home-sticky-actions .bj-hsa-icon{display:inline-flex;width:22px;height:22px;flex:0 0 22px;align-items:center;justify-content:center;border-radius:7px}',
      '#bj-home-sticky-actions .bj-hsa-icon svg{display:block;width:14px;height:14px;fill:none;stroke:currentColor;stroke-width:2.1;stroke-linecap:round;stroke-linejoin:round}',
      '#bj-home-sticky-actions .bj-hsa-label{display:block;min-width:0}',
      '#bj-home-sticky-actions .bj-hsa-primary{background:linear-gradient(135deg,#155cff 0%,#0838f8 55%,#052bc7 100%);color:#fff;border:1px solid #0028bd;box-shadow:0 4px 0 #00219f,0 9px 19px rgba(8,56,248,.28),inset 0 1px 0 rgba(255,255,255,.28)}',
      '#bj-home-sticky-actions .bj-hsa-primary .bj-hsa-icon{background:rgba(255,255,255,.18);box-shadow:inset 0 0 0 1px rgba(255,255,255,.16)}',
      '#bj-home-sticky-actions .bj-hsa-secondary{background:#fff;color:#0838f8;border:1.5px solid #9fb6ff;box-shadow:0 3px 0 #c4d1ff,0 8px 17px rgba(8,56,248,.13)}',
      '#bj-home-sticky-actions .bj-hsa-secondary .bj-hsa-icon{background:#eaf0ff;box-shadow:inset 0 0 0 1px #d7e1ff}',
      '#bj-home-sticky-actions a:active{transform:translateY(3px)}',
      '#bj-home-sticky-actions .bj-hsa-primary:active{box-shadow:0 1px 0 #00219f,0 4px 10px rgba(8,56,248,.22),inset 0 1px 0 rgba(255,255,255,.22);filter:brightness(.98)}',
      '#bj-home-sticky-actions .bj-hsa-secondary:active{background:#f5f7ff;box-shadow:0 1px 0 #c4d1ff,0 4px 9px rgba(8,56,248,.1)}',
      '#bj-home-sticky-actions a:focus-visible{outline:3px solid rgba(8,56,248,.28);outline-offset:2px}',
      'body.bj-home-conversion-ready{padding-bottom:78px!important}',
      '}',
      '@media(prefers-reduced-motion:reduce){#bj-home-sticky-actions,#bj-home-sticky-actions a,#bj-home-benefit-cards .bj-hbenefit-dot:before{transition:none}#bj-home-benefit-cards .bj-hbenefit-stack{scroll-behavior:auto!important}#bj-home-benefit-cards .bj-hbenefit-toggle{display:none!important}}',
      '@media(max-width:359px){#bj-home-sticky-actions{left:6px;right:6px;grid-template-columns:minmax(0,1.55fr) minmax(0,.9fr);gap:5px;padding:6px}#bj-home-sticky-actions a{gap:5px;padding:7px 6px;font-size:11.5px}#bj-home-sticky-actions .bj-hsa-icon{width:20px;height:20px;flex-basis:20px}#bj-home-sticky-actions .bj-hsa-icon svg{width:13px;height:13px}}'
    ].join('\n');
    (document.head || document.documentElement).appendChild(style);
  }
  function removeRedundantEntry(){
    if (!isHome() || !document.body) return;
    var existing = document.getElementById('bj-home-conversion-entry');
    if (existing && existing.parentNode) existing.parentNode.removeChild(existing);
  }
  function placeSections(){
    var hero = document.querySelector('.new-mv_wrap') || document.querySelector('.billyjo-video-hero') || document.querySelector('.new-mv');
    if (!hero || !hero.parentNode) return;
    var anchor = hero;
    var promo = document.getElementById('bj-home-gift-promos');
    var categories = document.getElementById('bj-home-cat-links');
    var benefits = document.getElementById('bj-home-benefit-cards');
    [categories, promo, benefits].forEach(function(section){
      if (!section || !anchor.parentNode) return;
      if (anchor.nextElementSibling !== section) {
        anchor.parentNode.insertBefore(section, anchor.nextSibling);
      }
      anchor = section;
    });
    document.body.classList.toggle('bj-home-promo-ready', Boolean(promo));
  }
  function enforceManualHero(slider, jq){
    try {
      var heroSlick = jq(slider).slick('getSlick');
      if (heroSlick) {
        if (heroSlick.options) heroSlick.options.autoplay = false;
        if (heroSlick.originalSettings) heroSlick.originalSettings.autoplay = false;
        Object.keys(heroSlick.breakpointSettings || {}).forEach(function(breakpoint){
          var settings = heroSlick.breakpointSettings[breakpoint];
          if (settings && typeof settings === 'object') settings.autoplay = false;
        });
        heroSlick.autoPlay = function(){ this.autoPlayClear(); this.paused = true; };
        heroSlick.play = function(){
          this.autoPlayClear();
          this.paused = true;
          if (this.options) this.options.autoplay = false;
          if (this.originalSettings) this.originalSettings.autoplay = false;
        };
        heroSlick.slickPlay = heroSlick.play;
      }
      jq(slider).slick('slickSetOption', 'autoplay', false, false);
      jq(slider).slick('slickPause');
      var videos = jq(slider).find('video.billyjo-video-hero__media, video');
      videos.each(function(){
        if (this.getAttribute('data-bj-hero-autoplay-ready') === '1') return;
        this.setAttribute('data-bj-hero-autoplay-ready', '1');
        this.autoplay = true;
        this.loop = true;
        this.muted = true;
        this.defaultMuted = true;
        this.playsInline = true;
        this.preload = 'auto';
        this.setAttribute('autoplay', '');
        this.setAttribute('loop', '');
        this.setAttribute('muted', '');
        this.setAttribute('playsinline', '');
      });
      function syncVideoPlayback(){
        videos.each(function(){
          var active = Boolean(this.closest('.slick-current'));
          if (!active) { this.pause(); return; }
          var play = this.play();
          if (play && typeof play.catch === 'function') play.catch(function(){});
        });
      }
      jq(slider).off('afterChange.bjHeroVideo reInit.bjHeroVideo').on('afterChange.bjHeroVideo reInit.bjHeroVideo', function(){
        setTimeout(syncVideoPlayback, 0);
      });
      videos.off('ended.billyjoVideo ended.bjManualHero').on('ended.bjManualHero', function(){
        try { this.currentTime = 0; } catch (_seekError) {}
        if (this.closest('.slick-current')) {
          var replay = this.play();
          if (replay && typeof replay.catch === 'function') replay.catch(function(){});
        }
      });
      syncVideoPlayback();
      return true;
    } catch (_autoplayError) { return false; }
  }
  function curateHero(){
    var slider = document.querySelector('.new-mv');
    if (!slider) return;
    var jq = window.jQuery;
    if (!jq || !jq.fn || typeof jq.fn.slick !== 'function' || !slider.classList.contains('slick-initialized')) return;
    if (!enforceManualHero(slider, jq)) return;
    if (slider.getAttribute('data-bj-home-curated')) return;
    var original = Array.prototype.slice.call(slider.querySelectorAll('.slick-slide:not(.slick-cloned)'));
    var configs = [
      { video:true, label:'빌리조 11월 프로모션 영상' },
      { key:'hero-loss-138manwon.png', label:'가전렌탈·인터넷·신차렌탈 손해 방지 혜택' },
      { key:'257819f60f7d71ce6ac88ddcd6f43863.png', label:'나에게 맞춘 무료 렌탈 큐레이션' },
      { key:'9f88ad8e3e55be589f6e6a1ff97e77e8.png', label:'가전렌탈부터 신차렌탈까지 한 번에 비교' }
    ];
    var retained = [];
    configs.forEach(function(config){
      for (var index = 0; index < original.length; index++) {
        var video = original[index].querySelector('video.billyjo-video-hero__media, video');
        var image = original[index].querySelector('img');
        var source = (image && image.src) || '';
        if (config.video ? !video : source.indexOf(config.key) === -1) continue;
        retained.push({ slide:original[index], label:config.label });
        break;
      }
    });
    if (retained.length !== configs.length) return;
    try {
      var slick = jq(slider).slick('getSlick');
      var slickOptions = jq.extend(true, {}, slick && slick.options ? slick.options : {});
      slickOptions.autoplay = false;
      jq(slider).slick('unslick');
      original.forEach(function(slide){
        if (slide.parentNode === slider) slider.removeChild(slide);
      });
      retained.forEach(function(item){ slider.appendChild(item.slide); });
      jq(slider).slick(slickOptions);
      jq(slider).slick('slickGoTo', 0, true);
      enforceManualHero(slider, jq);
    } catch (_error) { return; }
    Array.prototype.slice.call(slider.querySelectorAll('.slick-slide')).forEach(function(slide){
      var video = slide.querySelector('video.billyjo-video-hero__media, video');
      var image = slide.querySelector('img');
      var source = (image && image.src) || '';
      var configIndex = video ? 0 : -1;
      for (var index = 0; index < configs.length; index++) {
        if (configs[index].video) continue;
        if (source.indexOf(configs[index].key) !== -1) { configIndex = index; break; }
      }
      if (configIndex === -1) return;
      var item = configs[configIndex];
      if (video) video.setAttribute('aria-label', item.label);
      if (image) image.alt = item.label;
      var link = slide.querySelector('a');
      if (link) {
        link.href = '/html/dh/counsel';
        link.setAttribute('data-bj-consult', '1');
        link.setAttribute('data-bj-home-choice', 'hero_' + (configIndex + 1));
        link.setAttribute('aria-label', item.label + ' 상담 시작');
      }
    });
    var total = document.querySelector('.new-mv_nav span');
    if (total) total.textContent = ' 4';
    slider.setAttribute('data-bj-home-curated', '1');
  }
  function enhanceBenefitScroller(){
    var stack = document.querySelector('#bj-home-benefit-cards .bj-hbenefit-stack');
    if (!stack) return;
    if (!stack.getAttribute('data-bj-a11y-ready')) {
      stack.setAttribute('data-bj-a11y-ready', '1');
      stack.setAttribute('tabindex', '0');
      stack.setAttribute('role', 'region');
      stack.setAttribute('aria-label', '빌리조 지원 혜택 6개');
      stack.setAttribute('aria-live', 'off');
    }
    if (stack.getAttribute('data-bj-slider-ready')) return;
    var section = stack.closest('#bj-home-benefit-cards');
    var cards = Array.prototype.slice.call(stack.querySelectorAll('.bj-hbenefit-card'));
    if (!section || cards.length < 2) return;
    stack.setAttribute('data-bj-slider-ready', '1');

    var controls = document.createElement('div');
    controls.className = 'bj-hbenefit-controls';
    controls.setAttribute('role', 'group');
    controls.setAttribute('aria-label', '혜택 슬라이드 제어');
    var dots = document.createElement('div');
    dots.className = 'bj-hbenefit-dots';
    var dotButtons = cards.map(function(card, index){
      var button = document.createElement('button');
      button.type = 'button';
      button.className = 'bj-hbenefit-dot';
      button.setAttribute('aria-label', '혜택 ' + (index + 1) + ' 보기');
      button.setAttribute('data-bj-benefit-target', card.getAttribute('data-bj-benefit-number') || String(index + 1));
      dots.appendChild(button);
      return button;
    });
    var toggle = document.createElement('button');
    toggle.type = 'button';
    toggle.className = 'bj-hbenefit-toggle';
    toggle.setAttribute('aria-label', '혜택 자동 넘김 멈춤');
    toggle.textContent = 'Ⅱ';
    controls.appendChild(dots);
    controls.appendChild(toggle);
    section.appendChild(controls);

    var reducedMotion = window.matchMedia ? window.matchMedia('(prefers-reduced-motion: reduce)') : null;
    var currentIndex = 0;
    var autoplayTimer = 0;
    var resumeTimer = 0;
    var scrollTimer = 0;
    var inView = !window.IntersectionObserver;
    var pausedByUser = false;
    var interactionPaused = false;
    var lastViewportWidth = window.innerWidth;

    function isMobile(){ return window.innerWidth <= 767; }
    function isReduced(){ return Boolean(reducedMotion && reducedMotion.matches); }
    function paddingStart(){ return parseFloat(window.getComputedStyle(stack).paddingLeft) || 0; }
    function cardScrollLeft(index){ return Math.max(0, cards[index].offsetLeft - paddingStart()); }
    function nearestIndex(){
      var target = stack.scrollLeft + paddingStart();
      var nearest = 0;
      var distance = Infinity;
      cards.forEach(function(card, index){
        var nextDistance = Math.abs(card.offsetLeft - target);
        if (nextDistance < distance) { distance = nextDistance; nearest = index; }
      });
      return nearest;
    }
    function syncControls(){
      var number = cards[currentIndex].getAttribute('data-bj-benefit-number') || String(currentIndex + 1);
      section.setAttribute('data-bj-active-benefit', number);
      dotButtons.forEach(function(button, index){
        if (index === currentIndex) button.setAttribute('aria-current', 'true');
        else button.removeAttribute('aria-current');
      });
      var running = !pausedByUser && !isReduced();
      toggle.textContent = running ? 'Ⅱ' : '▶';
      toggle.setAttribute('aria-label', running ? '혜택 자동 넘김 멈춤' : '혜택 자동 넘김 재생');
      section.setAttribute('data-bj-benefit-autoplay', isReduced() ? 'reduced-motion' : (pausedByUser ? 'paused' : 'ready'));
    }
    function clearAutoplay(){
      if (autoplayTimer) clearTimeout(autoplayTimer);
      autoplayTimer = 0;
    }
    function canAutoplay(){
      return isMobile() && inView && !document.hidden && !pausedByUser && !interactionPaused && !isReduced();
    }
    function schedule(delay){
      clearAutoplay();
      if (!canAutoplay()) return;
      autoplayTimer = setTimeout(function(){
        goTo((currentIndex + 1) % cards.length, 'smooth');
      }, delay || 3400);
    }
    function goTo(index, behavior){
      currentIndex = (index + cards.length) % cards.length;
      stack.scrollTo({ left: cardScrollLeft(currentIndex), behavior: isReduced() ? 'auto' : (behavior || 'smooth') });
      syncControls();
      schedule();
    }
    function pauseForInteraction(){
      interactionPaused = true;
      clearAutoplay();
      if (resumeTimer) clearTimeout(resumeTimer);
      var focusHeld = stack.contains(document.activeElement);
      var hoverHeld = false;
      try { hoverHeld = stack.matches(':hover'); } catch (_hoverError) {}
      if (!pausedByUser && !focusHeld && !hoverHeld) {
        resumeTimer = setTimeout(function(){ interactionPaused = false; schedule(); }, 6000);
      }
    }
    function holdInteraction(){
      interactionPaused = true;
      clearAutoplay();
      if (resumeTimer) clearTimeout(resumeTimer);
    }
    function releaseInteraction(){
      interactionPaused = false;
      schedule();
    }

    dotButtons.forEach(function(button, index){
      button.addEventListener('click', function(){ pauseForInteraction(); goTo(index, 'smooth'); });
    });
    toggle.addEventListener('click', function(){
      pausedByUser = !pausedByUser;
      interactionPaused = false;
      if (resumeTimer) clearTimeout(resumeTimer);
      if (pausedByUser) clearAutoplay();
      else schedule(1000);
      syncControls();
    });
    stack.addEventListener('keydown', function(event){
      if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
      event.preventDefault();
      pauseForInteraction();
      goTo(currentIndex + (event.key === 'ArrowRight' ? 1 : -1), 'smooth');
    });
    stack.addEventListener('pointerdown', pauseForInteraction, { passive:true });
    stack.addEventListener('touchstart', pauseForInteraction, { passive:true });
    stack.addEventListener('mouseenter', holdInteraction);
    stack.addEventListener('mouseleave', releaseInteraction);
    stack.addEventListener('focusin', holdInteraction);
    stack.addEventListener('focusout', function(){ setTimeout(function(){ if (!section.contains(document.activeElement)) releaseInteraction(); }, 0); });
    stack.addEventListener('scroll', function(){
      if (scrollTimer) clearTimeout(scrollTimer);
      scrollTimer = setTimeout(function(){
        currentIndex = nearestIndex();
        syncControls();
      }, 120);
    }, { passive:true });
    document.addEventListener('visibilitychange', function(){ if (document.hidden) clearAutoplay(); else schedule(); });
    window.addEventListener('resize', function(){
      if (window.innerWidth === lastViewportWidth) return;
      lastViewportWidth = window.innerWidth;
      currentIndex = nearestIndex();
      syncControls();
      schedule();
    }, { passive:true });
    if (reducedMotion) {
      var onMotionChange = function(){ syncControls(); schedule(); };
      if (typeof reducedMotion.addEventListener === 'function') reducedMotion.addEventListener('change', onMotionChange);
      else if (typeof reducedMotion.addListener === 'function') reducedMotion.addListener(onMotionChange);
    }
    if (window.IntersectionObserver) {
      var visibilityObserver = new IntersectionObserver(function(entries){
        var entry = entries[entries.length - 1];
        inView = Boolean(entry && entry.isIntersecting && entry.intersectionRatio >= 0.25);
        if (inView) schedule(2200);
        else clearAutoplay();
      }, { threshold:[0, 0.25, 0.6] });
      visibilityObserver.observe(section);
    }
    stack.scrollLeft = 0;
    syncControls();
    schedule(2200);
  }
  function mountStickyActions(){
    if (!document.body || document.getElementById('bj-home-sticky-actions')) return;
    var bar = document.createElement('nav');
    bar.id = 'bj-home-sticky-actions';
    bar.setAttribute('aria-label', '빠른 견적과 문의');
    bar.setAttribute('aria-hidden', 'true');
    bar.inert = true;
    bar.innerHTML = '<a class="bj-hsa-primary" href="/html/dh/counsel" data-bj-consult="1" data-bj-hsa="consult"><span class="bj-hsa-label">✅내 견적 확인</span></a>' +
      '<a class="bj-hsa-secondary" href="/html/dh/counsel" data-bj-text-inquiry="1" data-bj-hsa="inquiry"><span class="bj-hsa-icon" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M20 15.5a3 3 0 0 1-3 3H9l-5 3v-6a3 3 0 0 1-1-2.2V7a3 3 0 0 1 3-3h11a3 3 0 0 1 3 3z"/><path d="M8 10h.01M12 10h.01M16 10h.01"/></svg></span><span class="bj-hsa-label">문의하기</span></a>';
    document.body.appendChild(bar);
    bar.addEventListener('click', function(event){
      var action = event.target && event.target.closest && event.target.closest('[data-bj-hsa]');
      if (action && action.getAttribute('data-bj-hsa') !== 'consult') track('sticky_' + action.getAttribute('data-bj-hsa'));
    });
    var sync = function(){
      var visible = window.innerWidth <= 767 && window.scrollY > 380;
      bar.classList.toggle('is-visible', visible);
      bar.setAttribute('aria-hidden', visible ? 'false' : 'true');
      bar.inert = !visible;
    };
    window.addEventListener('scroll', sync, { passive:true });
    window.addEventListener('resize', sync);
    sync();
  }
  function bindConsultTrackingCapture(){
    if (window.__bjHomeConsultTrackingCapture) return;
    window.__bjHomeConsultTrackingCapture = true;
    document.addEventListener('click', function(event){
      var action = event.target && event.target.closest && event.target.closest('[data-bj-consult]');
      if (!action) return;
      var choice = action.getAttribute('data-bj-home-choice');
      var sticky = action.getAttribute('data-bj-hsa');
      if (choice) track(choice);
      else if (sticky) track('sticky_' + sticky);
    }, true);
  }
  function run(){
    if (!isHome()) return;
    ensureStyle();
    if (document.body) document.body.classList.add('bj-home-conversion-ready');
    removeRedundantEntry();
    placeSections();
    curateHero();
    enhanceBenefitScroller();
    bindConsultTrackingCapture();
    mountStickyActions();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', run);
  else run();
  [250, 700, 1400, 3000, 5200].forEach(function(delay){ setTimeout(run, delay); });
  if (isHome() && window.MutationObserver) {
    try {
      var observerTimer = 0;
      var observer = new MutationObserver(function(mutations){
        for (var i = 0; i < mutations.length; i++) {
          var nodes = mutations[i].addedNodes || [];
          for (var j = 0; j < nodes.length; j++) {
            var node = nodes[j];
            if (node.nodeType !== 1) continue;
            var relevant = node.matches && node.matches('.new-mv_wrap,.new-mv,#bj-home-gift-promos,#bj-home-cat-links,#bj-home-benefit-cards,.new-gnb,.category__wrap,.mobile__aside');
            if (!relevant && node.querySelector) relevant = Boolean(node.querySelector('.new-mv_wrap,.new-mv,#bj-home-gift-promos,#bj-home-cat-links,#bj-home-benefit-cards,.new-gnb,.category__wrap,.mobile__aside'));
            if (!relevant) continue;
            clearTimeout(observerTimer);
            observerTimer = setTimeout(run, 40);
            return;
          }
        }
      });
      observer.observe(document.documentElement, { childList:true, subtree:true });
      setTimeout(function(){ observer.disconnect(); }, 12000);
    } catch (_error) {}
  }
})();

})();


/* =========================================================================
 * [모듈 B] billyjo-cards inject.js v0.5.74 — 제품 상세 페이지 전용 (구. billyjo-detailcard)
 * ========================================================================= */
/*!
 * billyjo-detailcard v0.5.74 — 상세페이지 카드 클라이언트 패치
 * https://github.com/billyjo-appsilon/billyjo-detailcard
 *
 * 적용 페이지: /html/dh_prod/prod_view/*  (제품 상세 페이지)
 * 의존성: 기존 billyjo-inject 스크립트 (헤더 재구성·이벤트 배너 분리 처리)가 먼저 로드된 상태를 전제로 함.
 *
 * 포함 패치 (v0.4.0 기준):
 *   - 절대 규칙 #14: 6-8칸 스펙요약 + ⓘ 도움말 (모바일 sheet 전환, v0.3.5)
 *   - 절대 규칙 #21: 좁은화면 헤더 (inject.js 결과 DOM 안정 클래스 부여 + 모바일 1행 정렬 + .new-gnb 숨김 + 햄버거 5px)
 *   - 절대 규칙 #22-23: Hero 재배치/Step 폰트/페르소나 폰트 (AI 카드 마크업 존재 시에만 활성)
 *   - 절대 규칙 #24: 카테고리 선택형 스펙 2단계 토글 + flexbox overflow 안전 (v0.3.3)
 *   - 절대 규칙 #25: 하단 fixed 위젯 (sticky→fixed, ▾/▴ 폴딩, 렌탈+사은품·상담신청 버튼)
 *   - v0.3.4: .wide-inner max-width 1480px 확장, SLOT 7 모바일 column 레이아웃
 *   - v0.3.5: .help-pop 모바일 viewport sheet 전환, 외부 탭 자동 닫힘 JS
 *   - v0.3.6: 모바일 로고 max-width 제한 + 아이콘 리스트 shrink 허용 (로고-이벤트 겹침 해결)
 *   - v0.3.7: 모바일 검색바 명시 숨김 + 카테고리 1행 가로스크롤(룰북 #20 갱신) + 빨강→파랑 통일 + .g-d 높이 통일
 *   - v0.3.8: 카테고리 spacing 축소 + 자동 스크롤 정렬 + 약정/의무사용 기간 ⓘ 툴팁 동적 주입
 *   - v0.3.9: 카테고리 텍스트 전용 스와이프 (pill 폐기) + 좌측 정렬 + 활성 굵게/파랑+밑줄
 *   - v0.4.0: 하단 위젯 fallback 콘텐츠 자체 생성 (.bb-inner 없어도 가격+장바구니+렌탈+사은품+상담신청 3버튼 노출)
 *   - 공통: 햄버거 중복 제거, 제품 썸네일 1px 회색 테두리
 *
 * AI 카드 콘텐츠 자체는 별도 backend 파이프라인에서 사전 생성되어 제품별 HTML에 주입되어야 함.
 * 본 스크립트는 카드가 있으면 격상시키고, 없으면 패치만 적용 (안전).
 */
(function(){
  'use strict';

  /* v0.5.67: 제휴카드 안내 페이지(/html/dh/partnership_card)에서 ?bj=<렌탈사명> param 받아
     해당 렌탈사 섹션을 페이지 맨 위에 복제 + 강조 박스. 사용자가 제품에서 진입 시 본인 카드 즉시 확인.
     runAll 흐름과 독립 — IIFE 진입 즉시 + DOMContentLoaded + setTimeout 4단계로 안정 실행. */
  function bjHighlightPartnership(){
    try {
      if (!/\/html\/dh\/partnership_card/.test(location.pathname)) return;
      var params = new URLSearchParams(location.search);
      var supName = params.get('bj');
      if (!supName) return;
      var isVisibleBox = function(el){
        if (!el) return false;
        var cs = window.getComputedStyle ? window.getComputedStyle(el) : null;
        if (cs && (cs.display === 'none' || cs.visibility === 'hidden')) return false;
        var rect = el.getBoundingClientRect ? el.getBoundingClientRect() : null;
        return !!(rect && rect.width > 0);
      };
      var existing = document.getElementById('bj-partnership-highlight');
      if (existing && isVisibleBox(existing.parentElement)) return;
      var lis = document.querySelectorAll('li');
      var targetLi = null;
      var normalizedSupName = String(supName).replace(/\s+/g, '').toLowerCase();
      for (var i = 0; i < lis.length; i++) {
        var titEl = lis[i].querySelector('.tit__param01');
        var titText = titEl ? String(titEl.textContent || '').replace(/\s+/g, '').toLowerCase() : '';
        if (titText && titText.indexOf(normalizedSupName) >= 0) { targetLi = lis[i]; break; }
      }
      if (!targetLi) return;
      var sourceList = targetLi.parentElement;
      var sourceWrap = sourceList && sourceList.closest ? sourceList.closest('.wide-inner, .content, #container') : null;
      var visibleParent = null;
      var beforeNode = null;
      if (sourceWrap && !isVisibleBox(sourceWrap) && sourceWrap.parentElement && isVisibleBox(sourceWrap.parentElement)) {
        visibleParent = sourceWrap.parentElement;
        beforeNode = sourceWrap;
      } else {
        var candidates = [
          document.querySelector('#container'),
          document.querySelector('.service__wrap') && document.querySelector('.service__wrap').parentElement,
          document.querySelector('.wide-inner .content'),
          document.body
        ];
        for (var c = 0; c < candidates.length; c++) {
          if (isVisibleBox(candidates[c])) { visibleParent = candidates[c]; break; }
        }
      }
      if (!visibleParent) visibleParent = document.body;
      var wrap = existing || document.createElement('div');
      wrap.id = 'bj-partnership-highlight';
      wrap.innerHTML = '<div class="bj-php-clone"></div>';
      wrap.querySelector('.bj-php-clone').appendChild(targetLi.cloneNode(true));
      visibleParent.insertBefore(wrap, beforeNode || visibleParent.firstChild);
      if (sourceList && sourceList.children && sourceList.children.length > 1) {
        sourceList.setAttribute('data-bj-partnership-filtered', 'true');
        sourceList.style.display = 'none';
      }
      // 하이라이트는 content 최상단에 삽입되므로 별도 스크롤 불필요.
      // (기존 scrollIntoView는 현재 레이아웃에선 no-op이었지만, 헤더/컨테이너가 바뀌면
      //  랜딩 직후 페이지를 끌어내리는 원인이 됨 → '랜딩 최상단' 규칙에 따라 제거. 2026-07-26)
    } catch(_) {}
  }
  if (document.body) bjHighlightPartnership();
  document.addEventListener('DOMContentLoaded', bjHighlightPartnership);
  [200, 600, 1500, 3000].forEach(function(d){ setTimeout(bjHighlightPartnership, d); });

  // v0.5.1: 신혼부부 패키지 — 플로팅 fab 폐기, 상단 카테고리바(.category__wrap)에 항목 추가.
  (function injectNewlywedInCategoryBar(){
    function getCommit(){
      try {
        var src = (document.currentScript && document.currentScript.src) || '';
        if (!src) {
          var scripts = document.getElementsByTagName('script');
          for (var i = scripts.length - 1; i >= 0; i--) {
            if (/billyjo-(?:inject|detailcard|cards)@/.test(scripts[i].src)) { src = scripts[i].src; break; }
          }
        }
        var m = src.match(/billyjo-(?:inject|detailcard|cards)@([0-9a-f]{7,40}|main)\//);
        return m ? m[1] : 'main';
      } catch(e) { return 'main'; }
    }
    function moveHamburgerToCatBar(wrap){
      /* 모바일 햄버거(.gnb__hamburger)를 카테고리바 최좌측(신혼부부 패키지 왼쪽)으로 이동.
         노드 자체를 옮겨 클릭 핸들러 + CSS 아이콘(body .gnb__hamburger::before)을 보존.
         가로 스크롤 시 좌측 유지는 CSS(.category__wrap .gnb__hamburger sticky)로 처리. */
      var ham = document.querySelector('.gnb__hamburger');
      if (!ham || !wrap) return;
      if (ham.parentNode === wrap && wrap.firstElementChild === ham) return; /* 이미 최좌측 */
      ham.classList.add('bj-cat-ham');
      wrap.insertBefore(ham, wrap.firstChild);
    }
    function tryInject(){
      /* 기존 floating fab이 있으면 제거 (v0.5.0 잔재 정리) */
      var old = document.querySelector('.bj-newlywed-floating');
      if (old) old.remove();
      var wrap = document.querySelector('.mobile__gnb .gnb__cateogry .category__wrap, .category__wrap');
      if (!wrap) return;

      /* 시크릿 1:1 패키지 항목 — 아직 없을 때만 삽입.
         (클래스명 bj-newlywed-cat 은 햄버거 위치/CSS 의존성 때문에 유지) */
      if (!document.querySelector('.bj-newlywed-cat')) {
        var commit = getCommit();
        /* 신혼부부 LP 모달 대신 페르소나 위젯(가구형태/신혼 등 페르소나 대응)을 연다 */
        var widgetJsUrl = 'https://admin2.billyjo.co.kr/persona-wizard.js';

        var link = document.createElement('a');
        link.className = 'bj-newlywed-cat';
        link.href = '#';
        link.innerHTML = '<span style="margin-right:3px;line-height:1;display:inline-flex;align-items:center">🎁</span>교체지원금/사은품 확인';
        /* 다른 카테고리 항목(.category__wrap a = 14px / line-height:1.5 / padding:0)과
           동일한 박스 모델로 맞춰 수직 정렬. 기존 13px·padding:2px·line-height:1.4 차이로
           형제 항목보다 위로 떠 보이던 문제 해소. 브랜드 파랑(#0838F8)만 강조 유지. */
        link.style.cssText = 'flex:0 0 auto;display:inline-flex;align-items:center;padding:0;margin:0;font:800 14px Pretendard,sans-serif;color:#0838F8;text-decoration:none;background:transparent;border:0;border-radius:0;box-shadow:none;white-space:nowrap;cursor:pointer;line-height:1.5';
        link.onclick = function(e){
          e.preventDefault();
          function openWiz(){ if (window.bjPersona) window.bjPersona.open({ style: 'curation', origin: '시크릿 1:1 패키지' }); }
          if (window.bjPersona) {
            openWiz();
          } else if (!window.__bjWizLoading) {
            window.__bjWizLoading = true;
            var s = document.createElement('script');
            s.src = widgetJsUrl;
            s.onload = openWiz;
            document.head.appendChild(s);
          }
        };
        /* 첫 번째 위치에 삽입 (좌측 정렬, 가장 먼저 보이도록) */
        wrap.insertBefore(link, wrap.firstChild);
      }

      /* 햄버거를 신혼부부 패키지 왼쪽(카테고리바 최좌측)으로 이동 */
      moveHamburgerToCatBar(wrap);
    }
    if (document.readyState !== 'loading') tryInject();
    document.addEventListener('DOMContentLoaded', tryInject);
    [200, 600, 1500, 3000].forEach(function(d){ setTimeout(tryInject, d); });
  })();

  // 모바일 universal CSS — 카테고리 바 + 헤더 햄버거 (룰북 #20·#21)
  (function injectMobileUniversalCSS(){
    if (document.querySelector('#bj-mobile-cat-style')) return;
    var st = document.createElement('style');
    st.id = 'bj-mobile-cat-style';
    st.textContent = [
      '@media (max-width:768px){',
      // (0) v0.5.1: 카테고리바 위 여백 제거 — .mobile__gnb·.gnb__cateogry 자체 margin/padding 0
      '  .mobile__gnb, .mobile__gnb .gnb__cateogry{',
      '    margin-top:0 !important; padding-top:0 !important;',
      '  }',
      '  .mobile__gnb .gnb__cateogry nav{',
      '    margin-top:0 !important; padding-top:0 !important;',
      '  }',
      // (1) v0.5.9: 카테고리 바 — .category__wrap + 신규 .bj-sh-cat 모두 1행 가로 스와이프 강제
      //     모바일에서 어떤 경우에도 전체 펼침/멀티라인 금지
      '  .mobile__gnb .gnb__cateogry .category__wrap, .category__wrap,',
      '  .bj-sh-cat, body .bj-sh-cat, header .bj-sh-cat{',
      '    display:flex !important; flex-wrap:nowrap !important;',
      '    overflow-x:auto !important; overflow-y:hidden !important;',
      '    -webkit-overflow-scrolling:touch;',
      '    scrollbar-width:none; -ms-overflow-style:none;',
      '    justify-content:flex-start !important; align-items:center !important;',
      '    padding:3px 16px 6px !important; gap:18px !important;',
      '    white-space:nowrap !important; line-height:normal !important;',
      '    height:auto !important; max-height:none !important;',
      '    text-align:left !important;',
      '    margin-top:0 !important;',
      '  }',
      '  .bj-sh-cat::-webkit-scrollbar{ display:none !important }',
      '  .bj-sh-cat > a{',
      '    flex:0 0 auto !important; display:inline-block !important;',
      '    white-space:nowrap !important;',
      '    padding:2px 0 !important; margin:0 !important;',
      '    font-size:13px !important; font-weight:500 !important;',
      '    color:#555 !important; text-decoration:none !important;',
      '    background:transparent !important; border:0 !important; border-radius:0 !important;',
      '    line-height:1.4 !important;',
      '  }',
      '  .bj-sh-cat > a:hover{ color:#0838F8 !important }',
      '  .bj-sh-cat > a.on{',
      '    color:#0838F8 !important; font-weight:800 !important; position:relative !important;',
      '  }',
      '  .bj-sh-cat > a:first-child{ color:#0838F8 !important; font-weight:700 !important }',  /* 신혼부부 패키지 강조 */
      '  .category__wrap::-webkit-scrollbar{display:none}',
      '  .category__wrap > a, .category__wrap > *{',
      '    flex:0 0 auto !important; white-space:nowrap !important;',
      // 네이티브 카테고리 항목의 margin-right(20px) 제거 → 항목 간격을 flex gap(18px)으로 통일 (2026-07-07)
      // (햄버거는 .category__wrap .gnb__hamburger 규칙이 더 specific해 자체 margin 유지)
      '    margin:0 !important;',
      '  }',
      // (2) 헤더 햄버거 + 로고 정렬 (룰북 #21) — specificity 강화
      '  header.new-header .header__top, header .header__top.header__top, body .header__top{',
      '    display:flex !important; align-items:center !important;',
      '    height:auto !important; min-height:0 !important;',
      '    padding:5px 12px !important; gap:0 !important;',
      '    overflow:hidden !important;',
      '  }',
      '  header .gnb__hamburger.gnb__hamburger, body .gnb__hamburger{',
      '    margin-right:5px !important; flex:0 0 auto !important;',
      '    width:26px !important; height:22px !important;',
      '    position:relative !important; cursor:pointer; padding:0 !important;',
      '    background:none !important; border:0 !important;',
      '  }',
      // v0.5.1: 햄버거 3줄 강제 — billyjo 기본 아이콘이 2줄로 잘려보이는 문제 해결.
      // 기존 ::before/::after/배경 모두 무력화 후 3개 line을 box-shadow stack으로 그림.
      '  header .gnb__hamburger.gnb__hamburger > *, body .gnb__hamburger > *{ display:none !important }',
      '  header .gnb__hamburger.gnb__hamburger::before, body .gnb__hamburger::before{',
      '    content:""; display:block !important;',
      '    position:absolute !important; left:3px !important; top:4px !important;',
      '    width:20px !important; height:2.5px !important;',
      '    background:#222 !important; border-radius:2px !important;',
      '    box-shadow:0 7px 0 #222, 0 14px 0 #222 !important;',
      '  }',
      '  header .gnb__hamburger.gnb__hamburger::after, body .gnb__hamburger::after{',
      '    content:none !important; display:none !important;',
      '  }',
      '  .hamburger__btn{display:none !important}',
      // v0.6.x: 햄버거를 카테고리바 좌측(신혼부부 왼쪽)으로 이동했을 때 — 가로 스크롤에도 좌측 고정
      '  .category__wrap .gnb__hamburger.gnb__hamburger{',
      '    position:sticky !important; left:0 !important; z-index:3 !important;',
      '    background:#fff !important; margin:0 2px 0 0 !important;',
      '    padding:0 8px 0 0 !important; align-self:center !important; flex:0 0 auto !important;',
      '    box-shadow:-18px 0 0 0 #fff !important;', /* 좌측 패딩에 카테고리 글자 비침 방지 */
      '  }',
      '  header .logo.logo, body .logo{ flex:0 1 auto !important; max-width:38vw !important; overflow:hidden !important; }',
      '  header .logo img{ max-width:100% !important; height:24px !important; object-fit:contain !important; }',
      // (3) PC GNB 우측(.bj-inj-right) 모바일·태블릿 hide — 이벤트·고객센터·장바구니·search
      //     이미 위 헤더에 #bj-header-icons로 동일 기능 제공됨. 고객센터는 하단 상담버튼.
      '  .bj-inj-right, header .bj-inj-right, header.new-header .bj-inj-right{',
      '    display:none !important;',
      '  }',
      '  /* 우측 아이콘 그룹 shrink 허용 */',
      '  ul#bj-header-icons{ flex:0 1 auto !important; min-width:0 !important; gap:6px !important; margin-left:auto !important; }',
      // 협소(≤400px)
      '  @media (max-width:400px){',
      '    .logo{ max-width:32vw !important }',
      '    .logo img{ height:23px !important }',
      '  }',
      '}',
    ].join('\n');
    (document.head || document.documentElement).appendChild(st);
  })();
  // head 없을 수도 있어서 DOMContentLoaded에서 재시도
  document.addEventListener('DOMContentLoaded', function(){
    if (document.querySelector('#bj-mobile-cat-style')) return;
    var s2 = document.createElement('style');
    s2.id = 'bj-mobile-cat-style';
    s2.textContent = '@media (max-width:768px){.mobile__gnb .gnb__cateogry .category__wrap,.category__wrap{display:flex !important;flex-wrap:nowrap !important;overflow-x:auto !important;justify-content:flex-start !important;align-items:center !important;padding:3px 16px 6px !important;gap:18px !important;white-space:nowrap !important;height:auto !important}.category__wrap > *{flex:0 0 auto !important}}';
    document.head.appendChild(s2);
  });

  // 페이지 가드 — 제품 상세에서만 실행 (이하 prod_view 전용)
  /* v0.5.16: 데모 도메인(.vercel.app)에서도 작동하도록 가드 완화 + window.__bjForceLoad flag */
  if (!/\/html\/dh_prod\/prod_view\//.test(location.pathname) &&
      !/\.vercel\.app$/.test(location.hostname) &&
      !window.__bjForceLoad) return;

  // 중복 로드 방지
  if (window.__bjDetailcardLoaded) return;
  window.__bjDetailcardLoaded = true;

  // ─────────────────────────────────────────────────────────────────────────
  // 1) CSS 주입
  // ─────────────────────────────────────────────────────────────────────────
  var CSS = [
    /* === 공통: 모바일 헤더 가림 방지 (header:not(.bj-ready) opacity:0 보호 룰 무력화) === */
    'header.new-header.new-header{ opacity:1 !important; visibility:visible !important }',
    '@media (max-width:768px){',
    '  header.new-header.new-header,',
    '  header.new-header.new-header:not(.bj-ready){ opacity:1 !important; visibility:visible !important }',
    '}',

    /* === 공통: 햄버거 중복 제거 (.gnb__hamburger만 유지) === */
    '.new-gnb .gnb__all .hamburger__btn,',
    '.new-gnb__wrap .show-768.hide-default{ display:none !important }',

    /* === 공통: 제품 다중 이미지 썸네일 60×60 1px 회색 테두리 === */
    '.prod_img_small .prod_thumbs li a{',
    '  display:inline-block; border:1px solid #dfdfdf; box-sizing:border-box; line-height:0;',
    '}',
    '.prod_img_small .prod_thumbs li a img{ display:block }',

    /* === PC 좁은 폭 헤더 (1280px↓): inject.js rightGroup 자연 줄바꿈 === */
    '@media (max-width:1280px){',
    '  header.new-header > .bj-inj-row{',
    '    flex-wrap:wrap !important; padding:16px 20px !important;',
    '    row-gap:10px !important; column-gap:16px !important;',
    '  }',
    '  header.new-header > .bj-inj-row > .bj-inj-left{',
    '    flex:1 1 auto !important; min-width:0 !important;',
    '    flex-wrap:wrap !important; row-gap:10px !important;',
    '  }',
    '  header.new-header > .bj-inj-row > .bj-inj-right{',
    '    flex-shrink:1 !important; white-space:normal !important;',
    '    flex-wrap:wrap !important; margin-left:auto !important;',
    '    gap:12px !important; justify-content:flex-end !important;',
    '    align-items:center !important;',
    '  }',
    '  header.new-header .bj-inj-right .gnb__right{',
    '    position:static !important; top:0 !important; gap:10px !important;',
    '  }',
    '  header.new-header .bj-inj-right .search__wrap{ max-width:280px }',
    '  header.new-header .bj-inj-left{ overflow:visible }',
    '}',

    /* === ≤1024px: rightGroup 별도 행 분리 === */
    '@media (max-width:1024px){',
    '  header.new-header > .bj-inj-row{',
    '    flex-direction:column !important; align-items:stretch !important;',
    '  }',
    '  header.new-header > .bj-inj-row > .bj-inj-left{',
    '    width:100% !important; flex-wrap:wrap !important;',
    '  }',
    '  header.new-header > .bj-inj-row > .bj-inj-right{',
    '    width:100% !important; margin-left:0 !important;',
    '    justify-content:flex-end !important;',
    '    border-top:0.5px solid #eee; padding-top:10px;',
    '  }',
    '  header.new-header .bj-inj-right .search__wrap{',
    '    max-width:100%; flex:1 1 auto;',
    '  }',
    '  header.new-header .bj-inj-right .search__wrap input{',
    '    width:100%; box-sizing:border-box;',
    '  }',
    '}',

    /* === ≤768px 모바일 헤더: [햄버거] 5px [로고] auto [이벤트·검색·장바구니] === */
    '@media (max-width:768px){',
    '  header.new-header > #bj-top-banner,',
    '  body > #bj-top-banner{ display:none !important }',

    /* PC GNB 카테고리 메뉴는 모바일에서 명시 숨김 — inject.js가 .mobile__gnb로 별도 노출 */
    '  header.new-header .new-gnb__wrap,',
    '  header.new-header .new-gnb,',
    '  header.new-header li.bj-internet-li{ display:none !important }',

    '  header.new-header .wide-inner{',
    '    display:block !important; padding:0 !important; margin:0 !important;',
    '  }',
    '  header.new-header .header__top{',
    '    display:flex !important; align-items:center !important;',
    '    gap:0 !important; height:auto !important; min-height:0 !important;',
    '    padding:5px 12px !important;',
    '    flex-wrap:nowrap !important; background:#fff !important;',
    '    border-bottom:1px solid #eee !important; position:relative !important;',
    '    min-width:0 !important; overflow:hidden;',
    '  }',
    '  header.new-header .header__top .gnb__hamburger{',
    '    flex:0 0 auto !important; margin:0 5px 0 0 !important;',
    '    cursor:pointer; padding:4px;',
    '  }',
    /* v0.3.6: 로고 max-width 제한 — intrinsic width 큰 경우 아이콘과 겹치는 문제 해결 */
    '  header.new-header .header__top .logo{',
    '    flex:0 1 auto !important; margin:0 !important;',
    '    min-width:0 !important; max-width:38vw !important;',
    '    overflow:hidden !important;',
    '  }',
    '  header.new-header .header__top .logo img{',
    '    height:24px !important; width:auto !important; max-width:100% !important;',
    '    display:block !important; object-fit:contain;',
    '  }',
    '  header.new-header .header__top .top__right{ display:none !important }',
    /* v0.3.7: 검색바(.search__wrap) 모바일에서 명시 숨김 — 검색 아이콘 클릭 시 .m_search_popup으로 노출 */
    '  header.new-header .search__wrap,',
    '  header.new-header form .search__wrap,',
    '  header.new-header .bj-inj-right .search__wrap{ display:none !important }',

    /* v0.3.9: 모바일 카테고리 메뉴 (.category__wrap) — 텍스트 전용 스와이프 (이전 pill 버튼 폐기) */
    '  .mobile__gnb .gnb__cateogry,',
    '  .mobile__gnb .gnb__cateogry nav{ background:#fff; border-bottom:1px solid #eee }',
    '  .mobile__gnb .gnb__cateogry{ position:relative }',
    /* 우측 fade */
    '  .mobile__gnb .gnb__cateogry::after{',
    '    content:""; position:absolute; right:0; top:0; bottom:1px;',
    '    width:32px; pointer-events:none; z-index:1;',
    '    background:linear-gradient(to right, rgba(255,255,255,0), #fff 70%);',
    '  }',
    /* 좌측 fade */
    '  .mobile__gnb .gnb__cateogry::before{',
    '    content:""; position:absolute; left:0; top:0; bottom:1px;',
    '    width:14px; pointer-events:none; z-index:1;',
    '    background:linear-gradient(to left, rgba(255,255,255,0), #fff 80%);',
    '  }',
    '  .mobile__gnb .gnb__cateogry .category__wrap{',
    '    display:flex !important; flex-wrap:nowrap !important;',
    '    overflow-x:auto !important; overflow-y:hidden !important;',
    '    -webkit-overflow-scrolling:touch;',
    '    scrollbar-width:none; -ms-overflow-style:none;',
    '    justify-content:flex-start !important; align-items:center !important;',
    '    padding:3px 16px 6px !important; gap:18px !important;',
    '    white-space:nowrap !important; line-height:normal !important;',
    '    height:auto !important; max-height:none !important;',
    '    text-align:left !important;',
    '  }',
    '  .mobile__gnb .gnb__cateogry .category__wrap::-webkit-scrollbar{ display:none }',
    /* 텍스트 전용 항목 — 배경·테두리·라운드 모두 제거 */
    '  .mobile__gnb .gnb__cateogry .category__wrap > a{',
    '    flex:0 0 auto !important;',
    '    display:inline-block !important;',
    '    padding:2px 0 !important; margin:0 !important;',
    '    font-size:13px !important; font-weight:500;',
    '    color:#555 !important;',
    '    background:transparent !important;',
    '    border:0 !important; border-radius:0 !important;',
    '    text-decoration:none !important; white-space:nowrap;',
    '    line-height:1.4 !important; position:relative;',
    '    transition:color 0.15s;',
    '  }',
    '  .mobile__gnb .gnb__cateogry .category__wrap > a:hover{',
    '    color:#0838F8 !important;',
    '  }',
    /* 활성 — 굵게 + 파랑 + 하단 짧은 바 */
    '  .mobile__gnb .gnb__cateogry .category__wrap > a.on{',
    '    color:#0838F8 !important; font-weight:800 !important;',
    '  }',
    '  .mobile__gnb .gnb__cateogry .category__wrap > a.on::after{',
    '    content:""; display:block !important;',
    '    position:absolute; left:0; right:0; bottom:-3px;',
    '    height:2px; background:#0838F8; border-radius:1px;',
    '  }',
    '  .mobile__gnb .gnb__cateogry .category__wrap > a:not(.on)::after{ display:none !important }',
    '  .mobile__gnb .gnb__cateogry .category__wrap > a.bj-internet-cat{ color:#555 !important }',
    /* v0.3.7: 인라인 빨강(#ff1818) 강조 링크 → 브랜드 파랑(#0838F8)로 통일 */
    '  a[style*="ff1818"],',
    '  a[style*="FF1818"],',
    '  a[style*="#ff1818"],',
    '  a[style*="#FF1818"]{ color:#0838F8 !important }',
    /* v0.3.8: rental-terms 라벨에 ⓘ 툴팁 인라인 배치 + .g-d 평가없음 배지 높이 통일 */
    '#ai-card-root .rt-r{ align-items:center !important }',
    '#ai-card-root .rt-l{',
    '  display:inline-flex !important; align-items:center !important; gap:3px !important;',
    '}',
    '#ai-card-root .rt-l .help{ margin-left:1px }',
    '#ai-card-root .rt-l .help summary{ font-size:11px; color:#999; padding:0 2px; cursor:pointer }',
    '#ai-card-root .g-d{',
    '  display:inline-flex !important; align-items:center !important; gap:6px !important;',
    '  line-height:1.2 !important; vertical-align:middle;',
    '  font-size:12px !important;',
    '}',
    /* v0.3.6: 아이콘 리스트 flex:0 1 auto로 shrink 허용 + min-width:0 */
    '  header.new-header .header__top > ul.inline_wrap.header_m_icon,',
    '  header.new-header .header__top > ul#bj-header-icons,',
    '  header.new-header ul#bj-header-icons{',
    '    display:flex !important; align-items:center !important;',
    '    gap:6px !important; margin:0 0 0 auto !important; padding:0 0 0 6px !important;',
    '    list-style:none !important;',
    '    flex:0 1 auto !important; flex-wrap:nowrap !important;',
    '    min-width:0 !important;',
    '  }',
    '  header.new-header ul#bj-header-icons li,',
    '  header.new-header .header__top ul.inline_wrap.header_m_icon li{',
    '    margin:0 !important; padding:0 !important; list-style:none !important;',
    '    display:inline-flex; align-items:center; flex:0 0 auto;',
    '  }',
    '  header.new-header ul#bj-header-icons li a{',
    '    display:inline-flex; align-items:center; line-height:1;',
    '  }',
    '  header.new-header ul#bj-header-icons li img{',
    '    height:20px !important; width:auto !important; display:block;',
    '  }',
    /* v0.3.6: 이벤트 링크 컴팩트화 + max-width로 잘림 */
    '  header.new-header ul#bj-header-icons li a[style*="ff3700"]{',
    '    white-space:nowrap; font-size:10px !important;',
    '    padding:3px 6px !important; line-height:1.2;',
    '    border-radius:4px !important;',
    '    max-width:38vw; overflow:hidden; text-overflow:ellipsis;',
    '  }',
    '}',
    /* v0.3.6: 협소 폭 단계적 축소 */
    '@media (max-width:400px){',
    '  header.new-header ul#bj-header-icons li a[style*="ff3700"]{',
    '    font-size:9.5px !important; padding:3px 5px !important;',
    '    max-width:28vw;',
    '  }',
    '  header.new-header .header__top .logo{ max-width:32vw !important }',
    '  header.new-header .header__top .logo img{ height:23px !important }',
    '}',
    '@media (max-width:360px){',
    '  header.new-header .header__top{ padding:5px 10px !important }',
    '  header.new-header ul#bj-header-icons{ gap:5px !important }',
    '  header.new-header ul#bj-header-icons li a[style*="ff3700"]{ max-width:90px }',
    '  header.new-header ul#bj-header-icons li img{ height:18px !important }',
    '}',

    /* === 하단 fixed 위젯 (.bb-inner 격상) === */
    /* specificity (0,1,4,0) 동급 + cascade 후순 */
    'body #container .wide-inner > .prod_view_bot.card.mt40,',
    '.prod_view_bot.card.mt40{',
    '  display:block !important;',  /* v0.5.3: 빌리조 underlying이 display:none으로 숨김 → 명시 override */
    '  position:fixed !important;',
    '  bottom:0 !important;',
    '  left:0 !important; right:0 !important;',
    '  z-index:99999 !important;',
    '  background:#fff !important;',
    '  border:1px solid #dfdfdf !important;',
    '  border-bottom:0 !important;',
    '  border-radius:14px 14px 0 0 !important;',
    '  box-shadow:0 -8px 24px rgba(0,0,0,0.08) !important;',
    '  padding:0 !important;',
    '  margin:0 !important;',
    '  overflow:hidden !important;',
    '  max-height:min(440px, 75vh) !important;',
    '  transition:max-height 0.32s cubic-bezier(0.4, 0, 0.2, 1), bottom 0.38s cubic-bezier(0.2, 0.9, 0.3, 1) !important;',
    '}',
    /* AI 카드 미통과 / 사용자 수동 숨김 — 화면 밖으로 slide */
    'body #container .wide-inner > .prod_view_bot.card.mt40.bj-bar-slide-hidden,',
    '.prod_view_bot.card.mt40.bj-bar-slide-hidden,',
    '#billyjo-bottom-bar.bj-bar-slide-hidden{',
    '  bottom:-280px !important;',
    '  pointer-events:none !important;',
    '  transition:bottom 0.38s cubic-bezier(0.2,0.9,0.3,1) !important;',
    '}',
    /* v0.5.72: PC sticky widget 중앙 정렬 — 모든 PC(≥1024px)에서 적용 (이전 ≥1500px 한정). */
    /* 1024px~1500px: max-width 1200px / ≥1500px: max-width 1500px */
    '@media (min-width:1024px){',
    '  body #container .wide-inner > .prod_view_bot.card.mt40,',
    '  .prod_view_bot.card.mt40{',
    '    left:50% !important; right:auto !important;',
    '    transform:translateX(-50%) !important;',
    '    width:100% !important; max-width:1200px !important;',
    '    border-top-left-radius:14px !important; border-top-right-radius:14px !important;',
    '  }',
    '}',
    '@media (min-width:1500px){',
    '  body #container .wide-inner > .prod_view_bot.card.mt40,',
    '  .prod_view_bot.card.mt40{',
    '    max-width:1500px !important;',
    '  }',
    '}',
    'body #container .wide-inner > .prod_view_bot.card.mt40.bj-bar-expanded,',
    '.prod_view_bot.card.mt40.bj-bar-expanded{ max-height:min(440px, 75vh) !important }',
    /* v0.5.13: collapsed max-height 64→56px (핸들 1행만 보이므로 더 콤팩트) */
    /* v0.5.37: collapsed max-height 56→48px (핸들 padding 축소 동기) */
    'body #container .wide-inner > .prod_view_bot.card.mt40.bj-bar-collapsed,',
    '.prod_view_bot.card.mt40.bj-bar-collapsed{ max-height:48px !important; overflow:hidden !important }',
    /* v0.5.13: collapsed 시 핸들만 노출 — 모든 fallback 콘텐츠 숨김 (렌탈사 selector·약정 pill·3버튼 영역 포함) */
    '.prod_view_bot.card.mt40.bj-bar-collapsed .card__top,',
    '.prod_view_bot.card.mt40.bj-bar-collapsed .card__tit,',
    '.prod_view_bot.card.mt40.bj-bar-collapsed .rantal_wrap,',
    '.prod_view_bot.card.mt40.bj-bar-collapsed .bb-left,',
    '.prod_view_bot.card.mt40.bj-bar-collapsed .bb-right-bottom,',
    /* v0.5.13: fallback 콘텐츠 (.bj-bar-fallback 자체 + 내부 selector·버튼) 숨김 */
    '.prod_view_bot.card.mt40.bj-bar-collapsed .bj-bar-fallback,',
    '.prod_view_bot.card.mt40.bj-bar-collapsed .bj-fb-selector,',
    '.prod_view_bot.card.mt40.bj-bar-collapsed .bj-widget-selector,',
    '.prod_view_bot.card.mt40.bj-bar-collapsed .bj-ws-sup-section,',
    '.prod_view_bot.card.mt40.bj-bar-collapsed .bj-ws-term-pills,',
    '.prod_view_bot.card.mt40.bj-bar-collapsed .bj-fb-info,',
    '.prod_view_bot.card.mt40.bj-bar-collapsed .bj-fb-btns,',
    /* v0.5.31: 옵션 박스도 collapsed 시 hide (wrapper max-height:56px 잘림 방지) */
    '.prod_view_bot.card.mt40.bj-bar-collapsed .bj-fb-option-box,',
    /* .bb-inner 자체도 숨김 (안에 .bb-product-name·.bb-months 등이 보일 수 있음) */
    '.prod_view_bot.card.mt40.bj-bar-collapsed .bb-inner,',
    '.prod_view_bot.card.mt40.bj-bar-collapsed .bb-right{',
    '  display:none !important;',
    '}',
    '.prod_view_bot.card.mt40.bj-bar-expanded .bb-inner,',
    '.prod_view_bot.card.mt40 .bb-inner{',
    '  overflow-y:auto; max-height:calc(min(440px, 75vh) - 48px);',
    '}',
    /* v0.5.34: 펼친 위젯 전체에 세로 스크롤 보장 — 콘텐츠가 max-height 초과 시 본 컨테이너에서 스크롤 */
    '.prod_view_bot.card.mt40.bj-bar-expanded{ overflow-y:auto !important }',

    /* 핸들 (v0.5.0: grip 강화 — 더 크고 진하게, 호버 시 브랜드 파랑) */
    '.bj-bar-handle{',
    '  display:flex; align-items:center; justify-content:space-between;',
    /* v0.5.37: 위아래 padding 축소 — grip 영역만 확보(상단 16px), 하단 6px */
    '  padding:14px 18px 6px; cursor:pointer; user-select:none;',
    '  background:linear-gradient(180deg, #fafafa 0%, #ffffff 100%);',
    '  border-bottom:0.5px solid #dfdfdf; gap:12px; position:relative;',
    '  -webkit-tap-highlight-color:transparent;',
    '}',
    '.bj-bar-handle:hover{ background:#f5f5f5 }',
    '.bj-bar-handle:hover::before{ background:#0838F8; opacity:1; width:56px }',
    '.bj-bar-handle:active::before{ background:#0838F8; width:60px; opacity:1 }',
    /* visible grip bar — 기존 그대로 (pointer-events:none) */
    /* v0.7.x: 평평한 바 → 위로 향한 얕은 ⌃ 셰브론 — "위로 당겨 펼치기" 직관 강화.
       clip-path만 추가하므로 width/background 기반 hover·active·breathe 애니메이션은 그대로 동작. */
    '.bj-bar-handle::before{',
    '  content:""; position:absolute; top:6px; left:50%;',
    '  transform:translateX(-50%);',
    '  width:46px; height:11px;',
    '  background:#b8b8b8; pointer-events:none;',
    '  clip-path:polygon(0% 50%, 50% 0%, 100% 50%, 100% 100%, 50% 50%, 0% 100%);',
    '  transition:background 0.15s, width 0.2s ease-out, opacity 0.15s;',
    '  opacity:0.9;',
    '}',
    /* v0.5.38: grip bar 위 큰 invisible hit zone — 사용자가 바 근처(±50px)만 눌러도
       클릭이 핸들로 위임되어 토글 작동. ::before는 시각, ::after는 hit area 분리. */
    '.bj-bar-handle::after{',
    '  content:""; position:absolute; top:0; left:50%;',
    '  transform:translateX(-50%);',
    '  width:120px; height:18px;',
    '  background:transparent;',
    '  pointer-events:auto; cursor:pointer;',
    '  z-index:1;',
    '}',
    /* 모바일: 좁은 폭(≤600px)에서 옵션 선택 버튼이 중앙 grip 셰브론(::before)과 겹침
       → 핸들 상단 padding 확대로 콘텐츠행을 grip 아래로 분리(데스크톱은 바가 넓어 무영향) */
    '@media (max-width:600px){',
    '  .prod_view_bot.card.mt40 .bj-bar-handle{ padding-top:24px !important }',
    '}',
    /* 접힘 상태: grip 살짝 펄스 (열기 유도) */
    '.prod_view_bot.card.mt40.bj-bar-collapsed .bj-bar-handle::before{',
    '  animation:bjGripBreathe 2.5s ease-in-out infinite;',
    '}',
    '@keyframes bjGripBreathe{',
    '  0%,100%{ background:#b8b8b8; opacity:0.85; width:48px }',
    '  50%{ background:#0838F8; opacity:1; width:56px }',
    '}',
    '.bj-bar-handle-text{',
    '  font-family:"Pretendard","Apple SD Gothic Neo",sans-serif;',
    '  font-size:13px; font-weight:700; color:#2a2a2a;',
    '  flex:1 1 auto; min-width:0;',
    '  overflow:hidden; text-overflow:ellipsis; white-space:nowrap;',
    '  display:flex; align-items:center; gap:8px;',
    '}',
    '.bj-bar-handle-price{ color:#0838F8; font-weight:800; font-size:14px }',
    /* v0.5.60+v0.5.64: 핸들 ⓘ는 폐기, 약정 pill 아래 가로 안내 chip으로 변경 */
    '.bj-card-info-chip{',
    '  display:flex !important; align-items:center !important; gap:8px !important;',
    '  margin-top:8px !important; padding:8px 12px !important;',
    '  background:linear-gradient(135deg, #F4F8FF 0%, #FFFFFF 100%) !important;',
    '  border:1px solid #C8D4F0 !important; border-radius:8px !important;',
    '  text-decoration:none !important;',
    '  font-family:Pretendard,sans-serif !important; font-size:12.5px !important;',
    '  color:#334155 !important; line-height:1.3 !important;',
    '  transition:background 0.15s, transform 0.1s !important;',
    '}',
    '.bj-card-info-chip:hover{ background:#EEF3FF !important; transform:translateY(-1px) !important }',
    '.bj-card-info-chip strong{ color:#0838F8 !important; font-weight:800 !important; margin-left:2px }',
    '.bj-card-info-icon{ font-size:15px; flex:0 0 auto }',
    '.bj-card-info-arrow{ margin-left:auto; flex:0 0 auto; font-weight:700; color:#0838F8 }',
    '@media (max-width:600px){',
    '  .bj-card-info-chip{ font-size:11.5px !important; padding:7px 10px !important; gap:6px !important }',
    '}',

    /* v0.5.69: 상담신청 modal */
    '.bj-consult-modal-backdrop{',
    '  position:fixed !important; inset:0 !important;',
    '  background:rgba(0,0,0,0.5) !important;',
    '  z-index:100002 !important;',
    '  display:flex !important; align-items:center !important; justify-content:center !important;',
    '  padding:20px !important;',
    '  animation:bjConsultBackdropIn 0.18s ease-out;',
    '  -webkit-tap-highlight-color:transparent;',
    '}',
    '@keyframes bjConsultBackdropIn{ from{ opacity:0 } to{ opacity:1 } }',
    '.bj-consult-modal-box{',
    '  position:relative !important;',
    '  background:#fff !important; border-radius:16px !important;',
    '  width:100% !important; max-width:380px !important;',
    '  box-shadow:0 16px 48px rgba(0,0,0,0.25) !important;',
    '  padding:28px 24px 22px !important;',
    '  font-family:"Pretendard","Apple SD Gothic Neo",sans-serif !important;',
    '  animation:bjConsultBoxIn 0.22s cubic-bezier(0.2,0.9,0.3,1);',
    '  box-sizing:border-box !important;',
    '}',
    '@keyframes bjConsultBoxIn{',
    '  from{ opacity:0; transform:translateY(20px) scale(0.95) }',
    '  to{ opacity:1; transform:translateY(0) scale(1) }',
    '}',
    '.bj-consult-modal-close{',
    '  position:absolute !important; top:10px !important; right:12px !important;',
    '  background:transparent !important; border:0 !important;',
    '  width:36px !important; height:36px !important;',
    '  font-size:24px !important; color:#888 !important; cursor:pointer !important;',
    '  line-height:1 !important;',
    '}',
    '.bj-consult-modal-close:hover{ color:#222 !important }',
    '.bj-consult-modal-body{ text-align:center !important }',
    '.bj-consult-title{ font-size:18px; font-weight:800; color:#0838F8; margin-bottom:14px }',
    '.bj-consult-title-ok{ color:#16a34a }',
    /* v0.7.0: 모달 1단계 2분기 + 예약 화면 */
    '.bj-consult-code-inline{ font-family:monospace; color:#ff3737; font-weight:800; letter-spacing:1.5px }',
    '.bj-choice-row{ display:flex; gap:10px; margin:18px 0 12px }',
    '.bj-choice-card{ flex:1; padding:18px 10px 14px; background:#fff; border:1.5px solid #e0e8ff; border-radius:14px; cursor:pointer; transition:all .15s ease; font-family:inherit; text-align:center }',
    '.bj-choice-card:hover{ border-color:#0838F8; background:#f5f8ff; transform:translateY(-2px); box-shadow:0 6px 18px rgba(8,56,248,0.12) }',
    '.bj-choice-now{ background:linear-gradient(135deg,#0838F8,#4a7cff); color:#fff; border-color:transparent }',
    '.bj-choice-now:hover{ background:linear-gradient(135deg,#0626c0,#3a6cef); border-color:transparent }',
    '.bj-choice-ic{ font-size:30px; margin-bottom:6px; line-height:1 }',
    '.bj-choice-ttl{ font-size:16px; font-weight:800; margin-bottom:4px }',
    '.bj-choice-sub{ font-size:12px; opacity:0.9; margin-bottom:6px }',
    '.bj-choice-meta{ font-size:11px; opacity:0.75 }',
    '.bj-choice-now .bj-choice-sub, .bj-choice-now .bj-choice-meta{ color:#fff }',
    '.bj-back-btn{ position:absolute; top:14px; left:14px; background:transparent; border:0; color:#777; cursor:pointer; font-size:12px; padding:4px 8px; font-family:inherit }',
    '.bj-back-btn:hover{ color:#222 }',
    '.bj-resv-label{ font-size:13px; color:#555; font-weight:700; text-align:left; margin:14px 0 8px }',
    '.bj-resv-mins{ display:grid; grid-template-columns:repeat(2,1fr); gap:6px; margin-bottom:6px }',
    '.bj-resv-min{ padding:10px 4px; border:1.5px solid #e0e8ff; background:#fff; border-radius:10px; cursor:pointer; font-size:14px; font-weight:700; color:#0838F8; font-family:inherit; transition:all .15s }',
    '.bj-resv-min:hover{ background:#f5f8ff }',
    '.bj-resv-min.on{ background:#0838F8; color:#fff; border-color:#0838F8 }',
    '.bj-resv-name{ width:100%; padding:14px 16px; border:1.5px solid #e0e8ff; border-radius:10px; font-size:16px; font-family:inherit; outline:none; box-sizing:border-box }',
    '.bj-resv-name:focus{ border-color:#0838F8; box-shadow:0 0 0 3px rgba(8,56,248,0.1) }',
    '.bj-resv-phone{ width:100%; padding:14px 16px; border:1.5px solid #e0e8ff; border-radius:10px; font-size:16px; font-family:inherit; outline:none; box-sizing:border-box }',
    '.bj-resv-phone:focus{ border-color:#0838F8; box-shadow:0 0 0 3px rgba(8,56,248,0.1) }',
    '.bj-resv-submit{ width:100%; padding:16px; margin-top:14px; background:#0838F8; color:#fff; border:0; border-radius:12px; font-size:15px; font-weight:800; cursor:pointer; font-family:inherit; transition:all .15s }',
    '.bj-resv-submit:hover:not(:disabled){ background:#0626c0 }',
    '.bj-resv-submit:disabled{ background:#cbd5e1; cursor:not-allowed }',
    '.bj-resv-err{ margin-top:10px; padding:10px; background:#fef2f2; border:1px solid #fecaca; color:#b91c1c; font-size:12px; border-radius:8px }',
    '.bj-resv-confirm{ margin:20px 0; padding:20px; background:linear-gradient(135deg,#ecfdf5,#d1fae5); border-radius:14px; text-align:center }',
    '.bj-resv-when{ font-size:26px; font-weight:800; color:#16a34a; margin-bottom:6px }',
    '.bj-resv-to{ font-size:14px; color:#555 }',
    '.bj-consult-spinner{',
    '  width:36px; height:36px; margin:18px auto;',
    '  border:3px solid #e5e8ee; border-top-color:#0838F8;',
    '  border-radius:50%;',
    '  animation:bjSpin 0.85s linear infinite;',
    '}',
    '@keyframes bjSpin{ to{ transform:rotate(360deg) } }',
    '.bj-consult-status{ font-size:13px; color:#666; margin-top:6px }',
    '.bj-consult-agent{ font-size:14px; color:#444; margin-bottom:16px; line-height:1.4 }',
    '.bj-consult-agent strong{ color:#0838F8; font-weight:800 }',
    '.bj-consult-code-label{ font-size:12px; color:#555; font-weight:800; letter-spacing:0; margin-bottom:8px }',
    '.bj-consult-code-label small{ font-size:10px; color:#888; font-weight:600; margin-left:4px }',
    '.bj-consult-code{ display:flex; justify-content:center; gap:8px; margin-bottom:14px }',
    '.bj-consult-code-digit{',
    '  display:flex; align-items:center; justify-content:center;',
    '  width:52px; height:60px;',
    '  background:linear-gradient(180deg, #fff8e7 0%, #fff3cc 100%);',
    '  border:2px solid #ffd000; border-radius:10px;',
    '  font-size:28px; font-weight:800; color:#3a2a00;',
    '  font-family:"Pretendard",sans-serif;',
    '  box-shadow:0 2px 8px rgba(255,208,0,0.3);',
    '}',
    '.bj-consult-instructions{',
    '  font-size:12.5px; color:#555; line-height:1.5; margin-bottom:18px;',
    '  background:#f7f9ff; padding:10px 12px; border-radius:8px;',
    '}',
    '.bj-consult-instructions strong{ color:#0838F8; font-weight:700 }',
    '.bj-consult-call-btn{',
    '  display:flex !important; align-items:center !important; gap:10px !important;',
    '  width:100% !important; padding:14px 16px !important;',
    '  background:linear-gradient(135deg, #0838F8 0%, #2154ff 100%) !important;',
    '  color:#fff !important; text-decoration:none !important;',
    '  border-radius:10px !important; font-weight:800 !important;',
    '  font-family:"Pretendard",sans-serif !important;',
    '  box-shadow:0 4px 12px rgba(8,56,248,0.3) !important;',
    '  transition:transform 0.1s !important;',
    '  box-sizing:border-box !important;',
    '}',
    '.bj-consult-call-btn:hover{ transform:translateY(-1px) }',
    '.bj-consult-call-btn:active{ transform:translateY(0) }',
    '.bj-consult-call-btn svg{ width:22px; height:22px; flex:0 0 auto }',
    '.bj-consult-call-phone{ font-size:17px; flex:1; text-align:left; letter-spacing:0.3px }',
    '.bj-consult-call-cta{ font-size:13px; opacity:0.9; flex:0 0 auto }',
    '.bj-consult-expires{ font-size:11px; color:#999; margin-top:12px }',
    '.bj-consult-mock-notice{',
    '  font-size:10.5px; color:#b45309; margin-top:8px;',
    '  background:#fff8e1; padding:5px 10px; border-radius:6px;',
    '}',
    '@media (max-width:600px){',
    '  .bj-consult-modal-box{ padding:24px 20px 18px !important; max-width:340px !important }',
    '  .bj-consult-code-digit{ width:48px; height:56px; font-size:26px }',
    '  .bj-consult-call-btn{ padding:12px 14px !important }',
    '  .bj-consult-call-phone{ font-size:16px }',
    '}',

    /* v0.5.65: 제휴카드 페이지 상단 렌탈사 필터 결과 */
    '#bj-partnership-highlight{',
    '  width:calc(100% - 48px) !important; max-width:980px !important;',
    '  margin:10px auto 28px !important; padding:0 !important;',
    '  border:0 !important; border-radius:0 !important;',
    '  background:#fff !important;',
    '  box-shadow:none !important;',
    '  overflow:visible !important;',
    '}',
    '#bj-partnership-highlight .bj-php-clone{',
    '  padding:0 !important; background:#fff !important;',
    '  list-style:none !important;',
    '}',
    '#bj-partnership-highlight .bj-php-clone li{',
    '  list-style:none !important; margin:0 !important; padding:0 !important;',
    '}',
    '#bj-partnership-highlight > .bj-php-clone > li{',
    '  display:block !important; list-style-type:none !important;',
    '}',
    '#bj-partnership-highlight .bj-php-clone li::marker{',
    '  content:"" !important;',
    '}',
    '#bj-partnership-highlight .board__tit .tit__param01:before{',
    '  display:none !important;',
    '}',
    '@media (max-width:600px){',
    '  #bj-partnership-highlight{ width:calc(100% - 32px) !important; margin:6px auto 22px !important }',
    '  #bj-partnership-highlight .bj-php-clone{ padding:0 !important }',
    '}',
    '.bj-bar-handle-toggle{',
    '  width:36px; height:24px; border-radius:6px;',
    '  background:transparent; border:1px solid #dfdfdf;',
    '  display:inline-flex; align-items:center; justify-content:center;',
    '  font-size:13px; color:#6a6a6a; cursor:pointer;',
    '  transition:all 0.2s; font-family:Arial, sans-serif; line-height:1;',
    '}',
    '.bj-bar-handle:hover .bj-bar-handle-toggle{',
    '  background:#e8edff; border-color:#0838F8; color:#0838F8;',
    '}',
    '.bj-bar-handle-toggle .bj-bar-chevron{',
    '  display:inline-block; transition:transform 0.25s;',
    '}',
    '.prod_view_bot.card.mt40.bj-bar-collapsed .bj-bar-chevron{',
    '  transform:rotate(180deg);',
    '}',

    /* v0.8: 하단 위젯 토글 UX 재설계 —
       (1) 별도 ▲ 토글 박스 버튼(.bj-bar-handle-toggle) 제거: 핸들 전체 탭으로 토글되므로 중복.
       (2) 중앙 grip 셰브론(::before)을 단일 토글 인디케이터로: 펼침 시 180° 회전해 아래(⌄) 표시.
       (3) '옵션 선택' 칩 우측 정렬(margin-left:auto). */
    '.bj-bar-handle-toggle{ display:none !important }',
    '.bj-bar-handle-text .bj-bar-handle-option{ margin-left:auto !important; margin-right:20px !important }',
    '.bj-bar-handle::before{ transition:background 0.15s, width 0.2s ease-out, opacity 0.15s, transform 0.25s ease !important }',
    '.prod_view_bot.card.mt40:not(.bj-bar-collapsed) .bj-bar-handle::before{ transform:translateX(-50%) rotate(180deg) !important }',

    /* bb-inner padding 조정 */
    '.prod_view_bot.card.mt40 .bb-inner{ padding:14px 18px 16px !important }',

    /* v0.5.6 / v0.5.8: 위젯 내 렌탈사·약정 selector */
    '.bj-widget-selector{',
    '  display:flex !important; flex-direction:column !important;',
    '  gap:10px !important;',
    /* v0.5.30: flex column 자식의 default min-width:auto가 .bj-ws-term-pills를
       콘텐츠 너비로 확장시켜 overflow-x:auto가 무력화됨 → 약정 pill 가로 스크롤 안 됨.
       부모/자식 모두 min-width:0 + max-width:100%로 viewport 폭 강제. */
    '  min-width:0 !important; max-width:100% !important; width:100% !important;',
    '}',
    /* v0.5.8: 다중 렌탈사 섹션 — "렌탈사 선택" 라벨 + 탭 + "{이름}의 약정 조건" 라벨 */
    '.bj-ws-sup-section{',
    '  display:flex !important; flex-direction:column !important; gap:6px !important;',
    '  padding-bottom:10px !important;',
    '  border-bottom:0.5px dashed #e5e5e5 !important;',
    '  min-width:0 !important; max-width:100% !important; width:100% !important;',
    '}',
    '.bj-ws-sup-label{',
    '  font-size:11px; color:#888; font-weight:600;',
    '  font-family:Pretendard,sans-serif;',
    '}',
    '.bj-ws-term-label{',
    '  font-size:12px; color:#444; font-weight:500;',
    '  margin-top:4px; font-family:Pretendard,sans-serif;',
    '}',
    '.bj-ws-term-label strong{ color:#0838F8; font-weight:700 }',
    '.bj-ws-sup-tabs{',
    '  display:flex !important; gap:6px !important;',
    '  overflow-x:auto !important; padding-bottom:2px;',
    '  -webkit-overflow-scrolling:touch;',
    '  scrollbar-width:none;',
    '}',
    '.bj-ws-sup-tabs::-webkit-scrollbar{ display:none }',
    '.bj-ws-sup-tab{',
    '  flex:0 0 auto !important; padding:7px 14px !important;',
    '  background:#f4f4f4 !important; color:#555 !important;',
    '  border:1px solid #e5e5e5 !important; border-radius:16px !important;',
    '  font:600 12.5px Pretendard,sans-serif !important; cursor:pointer !important;',
    '  white-space:nowrap !important;',
    '  transition:all 0.15s !important;',
    '}',
    '.bj-ws-sup-tab:hover{ border-color:#0838F8 !important; color:#0838F8 !important }',
    '.bj-ws-sup-tab.active{',
    '  background:#0838F8 !important; color:#fff !important;',
    '  border-color:#0838F8 !important;',
    '}',
    /* v0.5.18: 약정 pill 1행 가로 스와이프 + 컴팩트화 (이전 2행 wrap → 1행 nowrap)
       v0.5.30: min-width:0 + max-width:100% — flex column 부모 안에서 overflow-x:auto
       동작 보장 (콘텐츠 너비로 늘어나면 스크롤 영역 인지 안 됨). */
    '.bj-ws-term-pills{',
    '  display:flex !important; gap:6px !important;',
    '  flex-wrap:nowrap !important;',
    '  overflow-x:auto !important; overflow-y:hidden !important;',
    '  -webkit-overflow-scrolling:touch;',
    '  scrollbar-width:none; -ms-overflow-style:none;',
    '  padding:2px 2px 4px !important;',
    '  margin:0 -2px !important;',
    '  min-width:0 !important; max-width:100% !important; width:100% !important;',
    '  box-sizing:border-box !important;',
    '}',
    '.bj-ws-term-pills::-webkit-scrollbar{ display:none }',
    /* v0.5.19: pill을 완전 1행 — period · price 가로 배치 + 구분점
       v0.5.31: padding/gap 축소로 가로 길이 컴팩트화
       v0.5.36: border-radius 999px(캡슐) → 8px(코너만 둥근 네모) */
    '.bj-ws-term-pill{',
    '  flex:0 0 auto !important; min-width:auto !important;',
    '  padding:4px 8px !important;',
    '  background:#fafafa !important;',
    '  border:1px solid #dfdfdf !important; border-radius:8px !important;',
    '  display:inline-flex !important; flex-direction:row !important;',
    '  align-items:center !important; gap:5px !important; cursor:pointer !important;',
    '  font-family:Pretendard,sans-serif !important;',
    '  transition:border-color 0.15s, background 0.15s !important;',
    '  white-space:nowrap;',
    '  line-height:1.3;',
    '  height:auto;',
    '}',
    '.bj-ws-term-pill:hover{ border-color:#0838F8 !important }',
    '.bj-ws-term-pill.active{',
    '  border-color:#0838F8 !important; background:#eff3ff !important;',
    '}',
    /* 각 span 사이에 분리점 */
    '.bj-ws-term-pill > span + span::before{',
    '  content:"·"; color:#bbb; margin-right:7px; font-weight:400;',
    '}',
    '.bj-ws-term-period{ font-size:11.5px !important; color:#666 !important; font-weight:500 !important }',
    '.bj-ws-term-price{ font-size:12.5px !important; font-weight:700 !important; color:#0838F8 !important }',
    '.bj-ws-term-pill.active .bj-ws-term-price{ color:#0838F8 }',
    /* v0.5.32+v0.5.56: 정가 보조 라벨 — 카드 할인 없이 일반 결제하는 사용자에게도
       유효한 가격이므로 strike-through 제거 + 진회색으로 명확 표기. */
    '.bj-ws-term-orig{',
    '  font-size:11px !important; color:#555 !important; font-weight:600 !important;',
    '  margin-left:2px !important;',
    '  text-decoration:none !important;',
    '}',
    '.bj-ws-term-pill.has-card-dc .bj-ws-term-price{ color:#ee0979 !important }',
    '.bj-ws-term-pill.has-card-dc.active .bj-ws-term-price{ color:#ee0979 !important }',
    /* v0.5.33: pill 2행 마크업 + "카드/정가" 라벨
       v0.5.37: padding/gap 축소 — 위아래 더 컴팩트 */
    '.bj-ws-term-pill-2row{',
    '  flex-direction:column !important; gap:1px !important;',
    '  padding:3px 9px !important; align-items:center !important;',
    '}',
    '.bj-ws-term-row1, .bj-ws-term-row2{',
    '  display:inline-flex !important; align-items:center !important;',
    '  gap:4px !important; line-height:1.15 !important;',
    '}',
    '.bj-ws-term-price-lbl{',
    '  font-size:9px !important; font-weight:700 !important;',
    '  padding:1px 4px !important; border-radius:3px !important;',
    '  letter-spacing:0.2px !important; line-height:1.2 !important;',
    '}',
    '.bj-ws-lbl-card{ background:#ffe1ee !important; color:#ee0979 !important }',
    '.bj-ws-lbl-orig{ background:#eef0f2 !important; color:#777 !important }',
    /* row2 안의 분리점 제거 (2행 마크업에선 라벨이 명시되어 불필요) */
    '.bj-ws-term-pill-2row .bj-ws-term-row2 > span + span::before{ content:none !important }',
    '.bj-ws-term-pill-2row .bj-ws-term-row1 > span + span::before{ content:none !important }',
    /* v0.5.7+v0.5.26: BEST 배지 — absolute → inline 변경 (pill 안에 자연스럽게 배치) */
    '.bj-ws-term-pill{ position:relative !important }',
    '.bj-ws-best-badge{',
    '  display:inline-flex !important; align-items:center !important;',
    '  position:static !important;',
    '  background:linear-gradient(135deg,#ff6a00 0%,#ee0979 100%) !important;',
    '  color:#fff !important; font-size:9.5px !important; font-weight:800 !important;',
    '  padding:2px 6px !important; border-radius:8px !important; letter-spacing:0.4px !important;',
    '  box-shadow:0 1px 3px rgba(238,9,121,0.25) !important; line-height:1 !important;',
    '  font-family:Pretendard,sans-serif !important;',
    '  margin-right:5px !important; flex:0 0 auto !important;',
    '  vertical-align:middle !important;',
    '  height:auto !important;',
    '}',
    '.bj-ws-term-pill.is-best{',
    '  border-color:#ee0979 !important; background:linear-gradient(180deg,#fff5fa 0%,#fff 100%) !important;',
    '}',
    '.bj-ws-term-pill.is-best .bj-ws-term-price{ color:#ee0979 !important }',
    '.bj-ws-term-pill.is-best.active{',
    '  border-color:#ee0979 !important; background:#fff0f6 !important;',
    '  box-shadow:0 0 0 2px rgba(238,9,121,0.15) !important;',
    '}',
    /* v0.5.19: eff 카드할인 — 1행 인라인, 콤팩트 + 색만 강조 */
    '.bj-ws-term-eff{',
    '  font-size:11px !important; color:#ee0979 !important; font-weight:600 !important;',
    '  margin:0 !important; line-height:1.3 !important;',
    '  display:inline !important;',
    '}',
    /* v0.5.26: inline 변환에 따라 top/right 제거 (override 안 함) */
    '.bj-ws-best-badge{',
    '  font-size:9px !important; padding:2px 5px !important;',
    '}',
    /* v0.5.70: 타사보상 약정 pill — 청록 배지 + 미묘한 톤 차이 */
    '.bj-ws-wt-badge{',
    '  display:inline-flex !important; align-items:center !important;',
    '  background:linear-gradient(135deg,#0891b2 0%,#0e7490 100%) !important;',
    '  color:#fff !important; font-size:9px !important; font-weight:700 !important;',
    '  padding:2px 5px !important; border-radius:6px !important; letter-spacing:0.3px !important;',
    '  line-height:1 !important; font-family:Pretendard,sans-serif !important;',
    '  margin-right:5px !important; flex:0 0 auto !important; height:auto !important;',
    '}',
    '.bj-ws-term-pill.is-warranty-transfer{',
    '  background:linear-gradient(180deg,#f0fbfd 0%,#fff 100%) !important;',
    '  border-color:#a5e0ea !important;',
    '}',
    '.bj-ws-term-pill.is-warranty-transfer.active{',
    '  border-color:#0891b2 !important; background:#e0f7fb !important;',
    '  box-shadow:0 0 0 2px rgba(8,145,178,0.15) !important;',
    '}',
    '.bj-ws-best-dot{',
    '  display:inline-block !important; width:6px !important; height:6px !important;',
    '  margin-left:5px !important; border-radius:50% !important;',
    '  background:#ee0979 !important; vertical-align:middle !important;',
    '}',
    /* 핸들 BEST 라벨 */
    '.bj-bar-handle-best{',
    '  display:inline-block !important;',
    '  background:linear-gradient(135deg,#ff6a00 0%,#ee0979 100%) !important;',
    '  color:#fff !important; font-size:9.5px !important; font-weight:800 !important;',
    '  padding:2px 6px !important; border-radius:8px !important; letter-spacing:0.4px !important;',
    '  margin-right:6px !important; vertical-align:middle !important;',
    '  line-height:1.2 !important; font-family:Pretendard,sans-serif !important;',
    '}',
    /* v0.5.15: 핸들 옵션 칩 — 선택 옵션 표시 + 미선택 시 빨간 강조로 액션 유도 */
    '.bj-bar-handle-option{',
    '  display:inline-flex !important; align-items:center !important;',
    '  padding:3px 9px 3px 9px !important;',
    '  border-radius:999px !important;',
    '  background:#e8edff !important; color:#0838F8 !important;',
    '  font-size:11.5px !important; font-weight:700 !important;',
    /* v0.5.46: chip이 price 우측에 배치되므로 margin-right → margin-left + flex:0 0 auto */
    '  margin-left:8px !important; flex:0 0 auto !important;',
    '  vertical-align:middle !important;',
    '  line-height:1.2 !important; cursor:pointer !important;',
    '  border:1px solid #c8d4f0 !important;',
    '  font-family:Pretendard,sans-serif !important;',
    '  max-width:120px; overflow:hidden; text-overflow:ellipsis; white-space:nowrap;',
    '  transition:background 0.15s, border-color 0.15s;',
    '}',
    '.bj-bar-handle-option::before{',
    '  content:"⚙ "; font-size:11px; margin-right:2px; opacity:0.85;',
    '}',
    '.bj-bar-handle-option:hover{',
    '  background:#dde6ff !important; border-color:#0838F8 !important;',
    '}',
    /* v0.5.44: is-empty 색상 빨강(경고) → 빌리조 테마 금색.
       v0.5.45: #ffd000 glow 효과 — blur 변화로 빛이 새어나오는 발광 느낌. */
    '.bj-bar-handle-option.is-empty{',
    '  background:#FFF6DA !important; color:#8A5A00 !important;',
    '  border-color:#F5CE3E !important;',
    '  animation:bjOptionGlow 1.8s ease-in-out infinite;',
    '}',
    '.bj-bar-handle-option.is-empty::before{ content:"✦ "; opacity:1 }',
    '@keyframes bjOptionGlow{',
    '  0%,100%{',
    '    transform:scale(1);',
    '    box-shadow:0 0 4px #ffd000, 0 0 8px rgba(255,208,0,0.5);',
    '  }',
    '  50%{',
    '    transform:scale(1.03);',
    '    box-shadow:0 0 8px #ffd000, 0 0 16px rgba(255,208,0,0.7), 0 0 24px rgba(255,208,0,0.35);',
    '  }',
    '}',
    /* v0.5.15: 위젯 펼친 영역의 .bb-option-select 스타일 — 가독성·터치 영역 확보 */
    '.bj-bb-inner-merged .bb-option-select,',
    '.bj-bb-inner-merged .option_select,',
    '.bj-bar-fallback .bb-option-select,',
    '.bj-bar-fallback .option_select{',
    '  width:100% !important; padding:11px 36px 11px 12px !important;',
    '  border:1px solid #dfdfdf !important; border-radius:8px !important;',
    '  font-size:13.5px !important; font-weight:600 !important;',
    '  font-family:Pretendard,sans-serif !important;',
    '  background:#fff !important; color:#2a2a2a !important;',
    '  -webkit-appearance:none !important; appearance:none !important;',
    '  background-image:url("data:image/svg+xml;utf8,<svg xmlns=\'http://www.w3.org/2000/svg\' width=\'12\' height=\'12\' viewBox=\'0 0 12 12\'><path d=\'M2 4l4 4 4-4\' stroke=\'%230838F8\' stroke-width=\'1.5\' fill=\'none\' stroke-linecap=\'round\' stroke-linejoin=\'round\'/></svg>") !important;',
    '  background-repeat:no-repeat !important; background-position:right 12px center !important;',
    '  background-size:12px !important;',
    '  margin:6px 0 8px !important;',
    '  cursor:pointer !important;',
    '  box-shadow:0 0 0 0 rgba(8,56,248,0) !important;',
    '  transition:border-color 0.15s, box-shadow 0.15s;',
    '}',
    /* v0.5.18: 버튼 그룹으로 대체된 select는 숨김 (value sync 위해 DOM은 유지) */
    '.bj-option-select-replaced{ display:none !important }',
    /* v0.5.18: 옵션 버튼 그룹 — 가로 1행 스와이프 */
    '.bj-option-buttons{',
    '  display:flex !important; gap:6px !important;',
    '  flex-wrap:nowrap !important;',
    '  overflow-x:auto !important; overflow-y:hidden !important;',
    '  -webkit-overflow-scrolling:touch;',
    '  scrollbar-width:none; -ms-overflow-style:none;',
    '  margin:6px 0 8px !important; padding:2px 2px 4px !important;',
    /* v0.5.33: flex row 부모(.bj-fb-option-box) 안에서 가로 스크롤 보장 */
    '  flex:1 1 0 !important; min-width:0 !important; max-width:100% !important;',
    '  box-sizing:border-box !important;',
    '}',
    '.bj-option-buttons::-webkit-scrollbar{ display:none }',
    '.bj-option-btn{',
    '  flex:0 0 auto !important;',
    '  padding:8px 14px !important;',
    '  background:#fff !important;',
    '  border:1px solid #dfdfdf !important; border-radius:999px !important;',
    '  font-family:Pretendard,sans-serif !important;',
    '  font-size:12.5px !important; font-weight:600 !important; color:#555 !important;',
    '  cursor:pointer !important; white-space:nowrap;',
    '  transition:all 0.15s !important;',
    '  line-height:1.2 !important;',
    '}',
    '.bj-option-btn:hover{',
    '  border-color:#0838F8 !important; color:#0838F8 !important;',
    '  background:#f5f8ff !important;',
    '}',
    '.bj-option-btn.active{',
    '  background:#0838F8 !important; color:#fff !important;',
    '  border-color:#0838F8 !important; font-weight:700 !important;',
    '  box-shadow:0 2px 6px rgba(8,56,248,0.2) !important;',
    '}',
    '@media (max-width:600px){',
    '  .bj-option-btn{ padding:7px 12px !important; font-size:11.5px !important }',
    '}',
    '.bj-bb-inner-merged .bb-option-select:focus,',
    '.bj-bb-inner-merged .option_select:focus,',
    '.bj-bar-fallback .bb-option-select:focus,',
    '.bj-bar-fallback .option_select:focus{',
    '  outline:none !important; border-color:#0838F8 !important;',
    '  box-shadow:0 0 0 3px rgba(8,56,248,0.15) !important;',
    '}',
    '@media (max-width:600px){',
    '  .bj-ws-sup-tab{ padding:5px 10px !important; font-size:11.5px !important }',
    '  .bj-ws-term-pill{ padding:4px 10px !important; min-width:auto !important; gap:5px !important }',
    '  .bj-ws-term-period{ font-size:11px !important }',
    '  .bj-ws-term-price{ font-size:12px !important }',
    '  .bj-ws-term-eff{ font-size:10.5px !important }',
    '  .bj-ws-term-pill > span + span::before{ margin-right:5px }',
    '  .bj-ws-term-period{ font-size:10.5px }',
    '  .bj-ws-term-price{ font-size:13px }',
    '}',

    /* v0.5.5: 위젯 안 중복 콘텐츠 제거 (AI 카드 SLOT 3·5·7·8과 중복) */
    /* (1) "렌탈사 비교·선택" 헤더 → AI 카드 SLOT 5(페르소나) / SLOT 8(LPT)이 대체 */
    '.prod_view_bot.card.mt40 .card__top,',
    '.prod_view_bot.card.mt40 .card__tit{',
    '  display:none !important;',
    '}',
    /* (2) 렌탈사 li 카드 (icon·name·sub·month·card_sale 일체) → SLOT 8 LPT가 대체 */
    '.prod_view_bot.card.mt40 .rantal_wrap,',
    '.prod_view_bot.card.mt40 ul.rantal_wrap,',
    '.prod_view_bot.card.mt40 .rantal_wrap > li{',
    '  display:none !important;',
    '}',
    /* (3) 제휴카드 안내 .card_sale (위젯 안 인스턴스만) → SLOT 8 LPT가 대체 */
    '.prod_view_bot.card.mt40 .card_sale{',
    '  display:none !important;',
    '}',
    /* (4) .over 영역 (수량 +/- · 옵션 wrap · 제휴카드 등) — AI 카드에 정보 다 있음, 버튼은 핸들 우측에 별도 노출 */
    '.prod_view_bot.card.mt40 .over,',
    '.prod_view_bot.card.mt40 .month_click,',
    '.prod_view_bot.card.mt40 .select__wrap,',
    '.prod_view_bot.card.mt40 .amount__wrap{',
    '  display:none !important;',
    '}',

    /* v0.5.4: 핸들+bb-inner 병합 — bb-inner를 단일 column 레이아웃으로 재구성 */
    '.prod_view_bot.card.mt40 .bb-inner.bj-bb-inner-merged{',
    '  display:flex !important; flex-direction:column !important;',
    '  gap:12px !important; padding:14px 18px 18px !important;',
    '}',
    /* bb-left·bb-right column 폐기 — 단일 column flex로 통합 */
    '.bj-bb-inner-merged .bb-left, .bj-bb-inner-merged .bb-right{',
    '  display:contents !important;',
    '}',
    /* 약정 pill 행 — 가로 배치, 클릭형 카드.
       v0.5.30: flex-wrap:wrap → nowrap + overflow-x:auto. 약정 많은 케이스(LG·코웨이)
       에서 2-3행 wrap이 화면 점거 + 가로 스크롤 못해 일부 약정 선택 불가능 → 1행 스크롤 통일. */
    '.bj-bb-inner-merged .bb-months{',
    '  display:flex !important; gap:8px !important; flex-wrap:nowrap !important;',
    '  overflow-x:auto !important; overflow-y:hidden !important;',
    '  -webkit-overflow-scrolling:touch;',
    '  scrollbar-width:none; -ms-overflow-style:none;',
    '  margin:0 !important; padding:2px 0 4px !important;',
    '  min-width:0 !important; max-width:100% !important; width:100% !important;',
    '  box-sizing:border-box !important;',
    '}',
    '.bj-bb-inner-merged .bb-months::-webkit-scrollbar{ display:none }',
    '.bj-bb-inner-merged .bb-month-pill{',
    '  flex:0 0 auto !important; min-width:120px !important;',
    '  padding:10px 12px !important;',
    '  border:1px solid #dfdfdf !important; border-radius:10px !important;',
    '  background:#fafafa !important;',
    '  display:flex !important; flex-direction:column !important;',
    '  align-items:center !important; gap:2px !important; cursor:pointer !important;',
    '  transition:border-color 0.15s, background 0.15s !important;',
    '}',
    '.bj-bb-inner-merged .bb-month-pill:hover,',
    '.bj-bb-inner-merged .bb-month-pill.active{',
    '  border-color:#0838F8 !important; background:#eff3ff !important;',
    '}',
    '.bj-bb-inner-merged .bb-month-period{ font-size:11px; color:#666; font-weight:500 }',
    '.bj-bb-inner-merged .bb-month-price{ font-size:14px; font-weight:700; color:#0838F8 }',
    /* 버튼 행 — 3버튼 가로 균등 분배 */
    '.bj-bb-inner-merged .bb-right-top{',
    '  display:flex !important; gap:8px !important; margin:0 !important;',
    '  width:100% !important;',
    '}',
    '.bj-bb-inner-merged .bb-right-top .bb-btn{',
    '  flex:1 1 0 !important; min-width:0 !important;',
    '  justify-content:center !important;',
    '}',
    /* 장바구니는 비교적 좁게 */
    '.bj-bb-inner-merged .bb-right-top .bb-btn-cart{ flex:0 0 auto !important; min-width:84px !important }',
    /* 모바일 ≤600px — 약정 pill·버튼 폰트 축소 */
    '@media (max-width:600px){',
    '  .bj-bb-inner-merged{ padding:12px 14px 14px !important; gap:10px !important }',
    '  .bj-bb-inner-merged .bb-month-pill{ padding:8px 10px !important; min-width:100px !important }',
    '  .bj-bb-inner-merged .bb-month-period{ font-size:10.5px }',
    '  .bj-bb-inner-merged .bb-month-price{ font-size:13px }',
    '  .bj-bb-inner-merged .bb-right-top{ gap:6px !important }',
    '  .bj-bb-inner-merged .bb-right-top .bb-btn{ font-size:12px !important; padding:9px 8px !important }',
    '  .bj-bb-inner-merged .bb-right-top .bb-btn-cart{ min-width:68px !important }',
    '}',

    /* 렌탈+사은품 신청 버튼 */
    '.bb-btn-rent.bj-btn-rent-gift{',
    '  background:#0838F8 !important; color:#fff !important;',
    '  border:none !important;',
    '  display:inline-flex !important; align-items:center !important; gap:6px !important;',
    '  font-weight:700 !important;',
    '}',
    '.bb-btn-rent.bj-btn-rent-gift svg{ width:18px; height:18px; fill:currentColor }',

    /* 상담신청 버튼 */
    '.bj-btn-consult{',
    '  background:#fff !important; color:#0838F8 !important;',
    '  border:1px solid #0838F8 !important;',
    '  border-radius:8px !important; padding:10px 14px !important;',
    '  font-weight:700 !important; font-size:13.5px !important;',
    '  cursor:pointer !important;',
    '  display:inline-flex !important; align-items:center !important; gap:6px !important;',
    '  font-family:"Pretendard",sans-serif !important;',
    '  transition:background 0.15s;',
    '}',
    '.bj-btn-consult:hover{ background:#e8edff !important }',
    '.bj-btn-consult svg{ width:18px; height:18px; fill:currentColor }',

    /* v0.4.0: fallback 박스 — .bb-inner 없을 때 위젯 자체 콘텐츠
       v0.5.37: 위아래 padding + gap 축소 */
    '.bj-bar-fallback{',
    '  padding:8px 18px 10px !important;',
    '  display:flex !important; align-items:center !important;',
    '  justify-content:space-between !important; gap:8px !important;',
    '  flex-wrap:wrap !important;',
    '  font-family:"Pretendard","Apple SD Gothic Neo",sans-serif !important;',
    '}',
    '.bj-fb-info{ display:flex; flex-direction:column; gap:2px; flex:0 1 auto; min-width:0 }',
    /* v0.5.25: 옵션 select wrapper 박스 — fallback 위젯 안에 라벨+드롭다운 명확 노출 */
    '.bj-fb-option-box{',
    '  display:flex !important; flex-direction:row !important;',
    '  align-items:center !important; gap:8px !important;',
    /* v0.5.37: 위아래 padding 축소 + margin 축소 */
    '  margin:0 0 4px !important; padding:5px 10px !important;',
    '  background:#f7f9ff !important;',
    '  border:1px solid #d6e0fb !important; border-radius:8px !important;',
    '  width:100% !important; flex:1 1 100% !important;',
    '  font-family:Pretendard,sans-serif !important;',
    '}',
    '.bj-fb-option-label{',
    '  font-size:12.5px !important; font-weight:700 !important; color:#0838F8 !important;',
    '  flex:0 0 auto !important; white-space:nowrap !important;',
    '}',
    '.bj-fb-option-box .bb-option-select,',
    '.bj-fb-option-box .option_select{',
    '  flex:1 1 auto !important; margin:0 !important;',
    '  width:auto !important; min-width:120px !important;',
    '}',
    '@media (max-width:600px){',
    '  .bj-fb-option-box{ padding:7px 10px !important; gap:8px !important }',
    '  .bj-fb-option-label{ font-size:12px !important }',
    '  .bj-fb-option-box .bb-option-select,',
    '  .bj-fb-option-box .option_select{ font-size:12px !important; min-width:100px !important; padding:7px 28px 7px 10px !important }',
    /* v0.5.61: 모바일에서 .rec-p-level-N을 .rec-p-title 안 inline 배치 (JS DOM 이동 후) */
    '  #ai-card-root .rec-p-title{',
    '    display:flex !important; align-items:center !important;',
    '    gap:8px !important; flex-wrap:wrap !important;',
    '  }',
    '  #ai-card-root .rec-p-title [class^="rec-p-level"],',
    '  #ai-card-root .rec-p-title [class*=" rec-p-level"]{',
    '    flex:0 0 auto !important;',
    '  }',
    '}',
    '.bj-fb-label{ font-size:11.5px; color:#6a6a6a; font-weight:600 }',
    '.bj-fb-price{ font-size:17px; font-weight:800; color:#0838F8; line-height:1.2 }',
    /* v0.5.26: 3버튼 풀폭 stretch — 위젯 가로 폭을 균등 분배
       v0.5.37: 위 margin + 버튼 위아래 padding 축소 */
    '.bj-fb-btns{',
    '  display:flex !important; align-items:stretch !important; gap:8px !important;',
    '  flex:1 1 100% !important; flex-wrap:nowrap !important;',
    '  width:100% !important; justify-content:stretch !important;',
    '  margin-top:4px !important;',
    '}',
    '.bj-fb-btns .bb-btn{',
    '  flex:1 1 0 !important;',
    '  display:inline-flex !important; align-items:center !important; justify-content:center !important; gap:6px !important;',
    '  padding:8px 8px !important; font-size:13px !important; font-weight:700 !important;',
    '  border-radius:8px !important; cursor:pointer !important;',
    '  font-family:"Pretendard",sans-serif !important;',
    '  border:1px solid #dfdfdf; background:#fff; color:#2a2a2a;',
    '  transition:background 0.15s; white-space:nowrap;',
    '}',
    /* 렌탈+사은품(주 액션)을 살짝 더 넓게 */
    '.bj-fb-btns .bb-btn-rent,',
    '.bj-fb-btns .bj-btn-rent-gift{ flex:1.5 1 0 !important }',
    '.bj-fb-btns .bb-btn svg{ width:16px; height:16px; fill:currentColor }',
    '.bj-fb-btns .bb-btn-cart{ background:#fff; color:#444; border:1px solid #dfdfdf }',
    '.bj-fb-btns .bb-btn-cart:hover{ background:#f4f4f4 }',
    '@media (max-width:600px){',
    /* v0.5.37: 모바일도 위아래 padding 축소 */
    '  .bj-bar-fallback{ padding:6px 12px 8px !important; gap:6px !important }',
    '  .bj-fb-label{ font-size:11px }',
    '  .bj-fb-price{ font-size:15.5px }',
    '  .bj-fb-btns{ gap:6px; width:100%; justify-content:stretch }',
    '  .bj-fb-btns .bb-btn{ padding:7px 11px; font-size:12.5px; flex:1 1 auto; justify-content:center }',
    '  .bj-fb-btns .bb-btn-cart{ flex:0 0 auto; min-width:60px }',
    '}',
    '@media (max-width:400px){',
    '  .bj-fb-btns .bb-btn{ padding:6px 8px; font-size:11.5px }',
    '  .bj-fb-btns .bb-btn svg{ width:14px; height:14px }',
    '}',

    /* v0.5.47: 만기 후 소유권 이전 chip — 반납 조건 아닌 제품에 자동 추가
       v0.5.53: 모든 .rt-r 사이 통일 dashed (PC도 모바일과 동일). ownership row만의
       노란 #f0e5b8 차별화 폐기 → 회색 #c8cdd6으로 통일감 우선. */
    /* v0.5.58: rental-terms 모든 row 간 dashed 분리선 제거 — 시각 깔끔함 우선.
       row 사이 spacing은 .rental-terms gap (rt-r default flex gap)으로 처리. */
    '#ai-card-root .rental-terms .bj-ownership-row{',
    '  display:flex !important; align-items:center !important;',
    '  justify-content:space-between !important;',
    '}',
    '#ai-card-root .rental-terms .bj-ownership-row .rt-l{',
    '  color:#555 !important; font-weight:600 !important;',
    '}',
    '#ai-card-root .rental-terms .bj-ownership-chip{',
    '  display:inline-block !important;',
    '  background:#ffd000 !important; color:#3a2a00 !important;',
    '  padding:5px 12px !important; border-radius:6px !important;',
    '  font-weight:800 !important; font-size:12.5px !important;',
    '  font-family:Pretendard,sans-serif !important;',
    '  letter-spacing:0.2px !important; line-height:1.3 !important;',
    '  box-shadow:0 1px 3px rgba(255,208,0,0.35) !important;',
    '}',
    '#ai-card-root .rental-terms .bj-ownership-chip::before{',
    '  content:"✓ "; font-weight:700;',
    '}',
    '@media (max-width:600px){',
    /* v0.5.58: 모바일 chip 컴팩트만 유지 (dashed 분리선은 PC·모바일 모두 폐기). */
    '  #ai-card-root .rental-terms .bj-ownership-chip{',
    '    font-size:12px !important; padding:2px 8px !important;',
    '    box-shadow:none !important;',
    '  }',
    '}',

    /* body 하단 패딩 — fixed 위젯이 마지막 콘텐츠 가리지 않게
       v0.5.37: collapsed 높이 축소에 맞춰 padding-bottom 동기 축소 */
    'body{ padding-bottom:72px !important }',

    /* v0.5.42: 빌리조 quick-call/top floating 버튼(.new-qb, .goTop)을 위젯과 겹치지 않게
       위로 올림. :has()로 wrapper 상태 추적해서 collapsed/expanded/dismiss 자동 조정. */
    '.new-qb, .goTop{',
      '  bottom:60px !important;',  /* collapsed 48px + 12px 여백 */
      '  transition:bottom 0.32s cubic-bezier(0.4, 0, 0.2, 1) !important;',
    '}',
    'body:has(.prod_view_bot.card.mt40) .new-qb{',
      '  right:14px !important; z-index:99997 !important;',
    '}',
    'body:has(.prod_view_bot.card.mt40) .new-qb .quick{ background:transparent !important; box-shadow:none !important }',
    'body:has(.prod_view_bot.card.mt40) .new-qb .quick .link{',
      '  display:flex !important; flex-direction:column !important; align-items:center !important; gap:7px !important;',
      '  padding:7px 5px !important; background:#fff !important; border:1px solid #e1e7f2 !important;',
      '  border-radius:18px !important; box-shadow:0 8px 24px rgba(15,32,70,.14) !important;',
    '}',
    'body:has(.prod_view_bot.card.mt40) .new-qb .quick .link>p{',
      '  display:block !important; position:relative !important; width:42px !important; height:42px !important;',
      '  margin:0 !important; padding:0 !important; float:none !important; clear:none !important;',
    '}',
    'body:has(.prod_view_bot.card.mt40) .new-qb .quick .link>p.show-767,',
    'body:has(.prod_view_bot.card.mt40) .new-qb .quick_list,',
    'body:has(.prod_view_bot.card.mt40) .new-qb .goTop{ display:none !important }',
    'body:has(.prod_view_bot.card.mt40) .new-qb .quick .link>p>a,',
    'body:has(.prod_view_bot.card.mt40) .new-qb .quick .link .bj-ai-quote-quick a{',
      '  width:42px !important; height:42px !important; border-radius:999px !important; box-sizing:border-box !important;',
      '  display:flex !important; align-items:center !important; justify-content:center !important;',
      '  background:#f7f9ff !important; border:1px solid #dfe7fb !important; color:#0838f8 !important;',
      '  box-shadow:none !important; padding:0 !important;',
    '}',
    'body:has(.prod_view_bot.card.mt40) .new-qb .quick .link>p>a:hover,',
    'body:has(.prod_view_bot.card.mt40) .new-qb .quick .link .bj-ai-quote-quick a:hover{ background:#eef3ff !important }',
    'body:has(.prod_view_bot.card.mt40) .new-qb .quick .link>p>a>img,',
    'body:has(.prod_view_bot.card.mt40) .new-qb .quick .link .bj-ai-quote-quick img.bj-ai-quote-icon{',
      '  width:25px !important; height:25px !important; max-width:25px !important; max-height:25px !important;',
      '  position:absolute !important; left:50% !important; top:50% !important; transform:translate(-50%,-50%) !important;',
      '  display:block !important; object-fit:contain !important; margin:0 !important; pointer-events:none !important;',
    '}',
    'body:has(.prod_view_bot.card.mt40) .new-qb .quick .link>p>a>span{ display:none !important }',
    'body:has(.prod_view_bot.card.mt40) .new-qb .quick .link .bj-ai-quote-quick .bj-ai-quote-label{ display:none !important }',
    'body:has(.prod_view_bot.card.mt40.bj-bar-expanded) .new-qb,',
    'body:has(.prod_view_bot.card.mt40.bj-bar-expanded) .goTop{',
      '  bottom:calc(min(440px, 75vh) + 12px) !important;',  /* expanded max-height + 여백 */
    '}',
    'body:has(.prod_view_bot.card.mt40.bj-bar-slide-hidden) .new-qb,',
    'body:has(.prod_view_bot.card.mt40.bj-bar-slide-hidden) .goTop{',
    '  bottom:12px !important;',  /* dismiss 시 원래 위치 */
    '}',

    /* 모바일 컴팩트 */
    '@media (max-width:600px){',
      '  body{ padding-bottom:64px !important }',
      /* v0.5.42: 모바일 collapsed 44px + 12px 여백 */
      '  .new-qb, .goTop{ bottom:56px !important }',
      '  body:has(.prod_view_bot.card.mt40) .new-qb{ right:10px !important }',
      '  body:has(.prod_view_bot.card.mt40) .new-qb .quick .link{ gap:6px !important; padding:6px 4px !important }',
      '  body:has(.prod_view_bot.card.mt40) .new-qb .quick .link>p{ width:40px !important; height:40px !important }',
      '  body:has(.prod_view_bot.card.mt40) .new-qb .quick .link>p>a,',
      '  body:has(.prod_view_bot.card.mt40) .new-qb .quick .link .bj-ai-quote-quick a{ width:40px !important; height:40px !important }',
      /* v0.5.37: 모바일 핸들도 위아래 padding 축소 */
      '  .bj-bar-handle{ padding:11px 14px 5px }',
    '  .bj-bar-handle-text{ font-size:12px }',
    '  .bj-bar-handle-price{ font-size:13px }',
    '  .bj-bar-handle-option{ font-size:11px !important; padding:2px 8px !important; max-width:90px; margin-left:6px !important }',
    '  .bj-bar-handle-toggle{ width:34px; height:22px; font-size:12px }',
    '  .prod_view_bot.card.mt40 .bb-inner{ padding:8px 14px !important }',
    '  .bj-btn-consult{ padding:7px 11px; font-size:12.5px }',
    '  .bb-btn-rent.bj-btn-rent-gift{ font-size:13px }',
    '  .prod_view_bot.card.mt40.bj-bar-collapsed{ max-height:44px !important }',
    '}',

    /* === v0.3.4: 카드 너비 확장 (.wide-inner 1480px) === */
    '#container .wide-inner{',
    '  max-width:1480px !important; width:100% !important;',
    '  margin:0 auto !important;',
    '  padding-left:24px !important; padding-right:24px !important;',
    '  box-sizing:border-box !important;',
    '}',
    '@media (max-width:1023px){',
    '  #container .wide-inner{ padding-left:16px !important; padding-right:16px !important }',
    '}',
    '@media (max-width:600px){',
    '  #container .wide-inner{ padding-left:10px !important; padding-right:10px !important }',
    '}',

    /* === v0.3.3: 비교표 flexbox overflow 안전 (AI 카드 존재 시) === */
    '#ai-card-root .spec-compare .spec-row{',
    '  min-width:0; max-width:100%; box-sizing:border-box;',
    '}',
    '#ai-card-root .spec-compare .spec-detail-toggle[open]{',
    '  min-width:0; max-width:100%; box-sizing:border-box;',
    '}',
    '#ai-card-root .filter-table-wrap{',
    '  min-width:0; max-width:100%; width:100%; box-sizing:border-box;',
    '  -webkit-overflow-scrolling:touch;',
    '}',
    '@media (max-width:600px){',
    '  #ai-card-root .step-details{ padding-left:14px !important; padding-right:0 !important }',
    '  #ai-card-root .spec-compare .spec-detail-toggle[open]{',
    '    margin-left:-6px; margin-right:-6px;',
    '  }',
    '  #ai-card-root .filter-table{',
    '    font-size:11px !important; min-width:280px !important;',
    '  }',
    '  #ai-card-root .filter-table th, #ai-card-root .filter-table td{ padding:6px 3px !important }',
    '  #ai-card-root .filter-table thead th{',
    '    font-size:10.5px !important; white-space:normal; line-height:1.3;',
    '  }',
    '  #ai-card-root .filter-table tbody th{ font-size:10.5px !important }',
    '  #ai-card-root .filter-table thead th.ft-on small,',
    '  #ai-card-root .filter-table thead th.ft-na small{ font-size:8.5px !important }',
    '}',
    '@media (max-width:360px){',
    '  #ai-card-root .filter-table{ min-width:260px !important; font-size:10.5px !important }',
    '  #ai-card-root .filter-table th, #ai-card-root .filter-table td{ padding:5px 2px !important }',
    '}',

    /* === v0.3.4: SLOT 7 (.gift-r) 모바일 column 레이아웃 + 한글 자연 줄바꿈 === */
    '#ai-card-root .gift-r{ align-items:flex-start; flex-wrap:wrap }',
    '#ai-card-root .gift-v{ word-break:keep-all }',
    '#ai-card-root .gift-v strong{ word-break:keep-all }',
    '@media (max-width:600px){',
    '  #ai-card-root .gift{ padding:10px 12px !important }',
    '  #ai-card-root .gift-r{',
    '    flex-direction:column !important; align-items:flex-start !important;',
    '    gap:6px !important; padding:10px 0 !important;',
    '  }',
    '  #ai-card-root .gift-r + .gift-r{',
    '    border-top:0.5px dashed #dfdfdf; margin-top:2px;',
    '  }',
    '  #ai-card-root .gift-v{',
    '    text-align:left !important; width:100%; font-size:16px !important; line-height:1.6 !important;',
    '    padding-left:10px !important;',  /* 뱃지 글자(좌측 padding 10px)와 좌측 정렬 */
    '  }',
    '  #ai-card-root .gift-db{ padding-left:10px !important }',  /* 지원금 값도 뱃지 글자에 맞춰 정렬 */
    '  #ai-card-root .gift-tag{ font-size:16px !important }',
    '}',
    /* v0.6.7: 지원금 섹션 값(gift-v 전체·강조)도 파란색으로 통일 — 가독성+포인트 */
    '#ai-card-root .gift-v, #ai-card-root .gift-v strong{ color:#0838f8 !important }',
    /* v0.6.4: .gift-tag 뱃지 — 파란 배경 + 흰 글씨 */
    '#ai-card-root .gift-tag{ background:#0838f8 !important; color:#fff !important }',

    /* v0.6.8: [예시 A] 섹션 헤더 아이콘 칩 + 페르소나 인라인 SVG 아이콘 */
    '#ai-card-root .sec-t.bj-sx-done{ display:flex !important; align-items:center }',
    '#ai-card-root .bj-sx-ic{ width:26px; height:26px; border-radius:8px; background:#e8edff; color:#0838f8; display:inline-flex; align-items:center; justify-content:center; margin-right:8px; flex:0 0 auto }',
    '#ai-card-root .bj-sx-ic svg{ width:17px; height:17px; display:block }',
    '#ai-card-root .bj-persona-ic{ width:40px; height:40px; border-radius:50%; background:#e8edff; color:#0838f8; display:inline-flex; align-items:center; justify-content:center; flex:0 0 auto }',
    '#ai-card-root .bj-persona-ic svg{ width:22px; height:22px; display:block }',

    /* v0.6.9: 긴 문장 2줄 클램프 + 더보기 토글 */
    '#ai-card-root .bj-clamp{ display:-webkit-box !important; -webkit-line-clamp:2; -webkit-box-orient:vertical; overflow:hidden }',
    '#ai-card-root .bj-clamp.bj-lc3{ -webkit-line-clamp:3 }',
    '#ai-card-root .bj-clamp.bj-clamp-open{ -webkit-line-clamp:unset !important; display:block !important; overflow:visible }',
    '#ai-card-root .bj-more{ display:inline-block; margin-top:3px; background:none; border:0; padding:0; color:#0838f8; font-weight:700; font-size:12px; cursor:pointer; font-family:Pretendard,sans-serif }',

    /* === v0.6.2: 글씨 크기 조절 컨트롤 — 우측 퀵버튼(.link) 묶음 위에 세로 스타일로 배치 === */
    '.new-qb .quick .link #bj-fs-ctrl{ display:flex; justify-content:center; margin:0 }',
    '#bj-fs-ctrl .bj-fs-inner{ display:flex; flex-direction:column; align-items:center; gap:4px; background:#fff; border:1px solid #e6e8ee; border-radius:14px; padding:5px 4px; box-shadow:none }',
    '#bj-fs-ctrl .bj-fs-lab{ font-size:10px; font-weight:700; color:#8a909a; line-height:1; letter-spacing:-0.3px }',
    '#bj-fs-ctrl .bj-fs-btn{ display:inline-flex; align-items:center; justify-content:center; width:31px; height:31px; padding:0; border:0; background:#f2f5ff; color:#0838f8; cursor:pointer; border-radius:50%; line-height:1; transition:background .12s, transform .1s }',
    '#bj-fs-ctrl .bj-fs-btn svg{ width:19px; height:19px; display:block }',
    '#bj-fs-ctrl .bj-fs-btn:hover{ background:#e0e8ff }',
    '#bj-fs-ctrl .bj-fs-btn:active{ transform:scale(.9) }',
    '#bj-fs-ctrl .bj-fs-btn[disabled]{ color:#cfd3db; background:#f5f6f8; cursor:default }',

    /* === v0.6.6: AI 카드 본문·제목·라벨·값 전체를 지원금 섹션과 동일한 16px base로 통일 ===
       → 글씨조절 버튼(±1px)으로 키우거나 줄여도 전 섹션 크기가 함께 움직여 통일감 유지.
       폭/패딩은 건드리지 않고 font-size만 (모바일 가로 넘침 방지, 룰북 #32). */
    '#ai-card-root .gift-tag, #ai-card-root .gift-v, #ai-card-root .gift-r, #ai-card-root .gift-db,'
      + ' #ai-card-root .sec-t, #ai-card-root .a-head, #ai-card-root .a-body, #ai-card-root .sv, #ai-card-root .sl,'
      + ' #ai-card-root .step-h, #ai-card-root .step-title, #ai-card-root .step-sum, #ai-card-root .rv-photos-tit, #ai-card-root .rv-text,'
      + ' #ai-card-root .meta, #ai-card-root .field-l, #ai-card-root .ml, #ai-card-root .model-num,'
      + ' #ai-card-root .rt-l, #ai-card-root .rt-r, #ai-card-root .rt-v, #ai-card-root .help, #ai-card-root .help summary,'
      + ' #ai-card-root .rec-p-title, #ai-card-root .p-d, #ai-card-root .lbl,'
      + ' #ai-card-root .rv-meta, #ai-card-root .rv-persona, #ai-card-root .rv-fallback, #ai-card-root .bj-lpt-note'
      + '{ font-size:16px !important }',
    '#ai-card-root .gift-tag, #ai-card-root .gift-v, #ai-card-root .gift-r, #ai-card-root .gift-db{ line-height:1.45 !important }',
    /* 장식용 태그/뱃지/칩/레벨 — 본문보다 작게 유지(12px) */
    '#ai-card-root .grade-badge, #ai-card-root .strength-chip, #ai-card-root .pill, #ai-card-root .feat-btn, #ai-card-root .step-n, #ai-card-root .rec-p-level-1, #ai-card-root .rec-p-level-2{ font-size:12px !important }',
    /* 별점 / 후기 출처 푸터 */
    '#ai-card-root .rv-stars, #ai-card-root .st{ font-size:15px !important }',
    '#ai-card-root .rv-foot, #ai-card-root .rv-author{ font-size:10.5px !important }',

    /* === v0.5.0: .help-pop ⓘ 툴팁 — 전 페이지 어디서든 viewport 안에 들어오게 강제 ===
       (이전 v0.3.5는 #ai-card-root 스코프 한정 + max-width:600px만 sheet 전환 → 601~900px에서 새는 문제 해결) */
    /* 데스크탑(≥901px) — absolute 위치 유지하되 viewport 폭에 안전하게 clamp
       v0.5.10: JS 위치 보정 (setupHelpClose에서 transform 조정) 시 부드럽게 슬라이드되도록 transition */
    '.help-pop, #ai-card-root .help-pop{',
    '  max-width:min(280px, calc(100vw - 24px)) !important;',
    /* v0.5.49: 빌리조 페이지에서 .help-pop이 white-space:nowrap을 상속받아 텍스트가
       한 줄로 펼쳐지는 문제. normal로 강제 + overflow-wrap:anywhere로 긴 단어도 wrap 보장. */
    '  white-space:normal !important;',
    '  word-break:keep-all !important;',
    '  overflow-wrap:anywhere !important;',
    '  box-sizing:border-box !important;',
    '  transition:transform 0.12s ease-out;',
    '}',
    /* 좁은 화면(≤900px) — 항상 viewport bottom-sheet로 전환 (이전 600px → 900px 확대) */
    '@media (max-width:900px){',
    '  .help-pop, #ai-card-root .help-pop{',
    '    position:fixed !important;',
    '    left:12px !important; right:12px !important;',
    '    top:auto !important; bottom:96px !important;',
    '    transform:none !important;',
    '    width:auto !important; max-width:none !important;',
    '    padding:14px 16px !important;',
    '    font-size:13px !important; line-height:1.65 !important;',
    /* v0.5.49: 모바일에서도 white-space:normal 명시 (specificity 안전) */
    '    white-space:normal !important;',
    '    overflow-wrap:anywhere !important;',
    '    border-radius:10px !important;',
    '    box-shadow:0 -8px 24px rgba(0,0,0,0.15), 0 0 0 1px rgba(0,0,0,0.05) !important;',
    '    z-index:100000 !important;',
    '    animation:bjHelpPopIn 0.2s ease-out;',
    '  }',
    '  .help[open] .help-pop::after, #ai-card-root .help[open] .help-pop::after{',
    '    content:"화면 아무 곳을 눌러도 닫혀요";',
    '    display:block;',
    '    margin-top:10px; padding-top:10px;',
    '    border-top:0.5px dashed #dfdfdf;',
    '    font-size:11px; color:#999;',
    '    text-align:center;',
    '  }',
    '}',
    '@keyframes bjHelpPopIn{',
    '  from{ opacity:0; transform:translateY(20px) }',
    '  to{ opacity:1; transform:translateY(0) }',
    '}',

    /* v0.5.14: fallback과 격상 안 된 .bb-inner가 공존 시 .bb-inner 안전망 숨김 */
    '.prod_view_bot.card.mt40 .bj-bar-fallback ~ .bb-inner,',
    '.prod_view_bot.card.mt40 .bj-bar-fallback + .bb-inner{',
    '  display:none !important;',
    '}',

    /* === v0.5.11: 빌리조 원본 2버튼 sticky 위젯(.prod_fix_wrap) 제거 ===
       우리 v0.5.x 위젯(.prod_view_bot.card.mt40 → fixed bottom)과 중복으로 떠 있어
       사용자 혼란 발생. 빌리조 원본 [장바구니][렌탈신청] 2버튼 sticky bar를 완전 숨김.
       PC: .prod_fix_wrap.prod_fix
       모바일: .prod_fix_wrap.prod_fix_m */
    '.prod_fix_wrap,',
    '.prod_fix_wrap.prod_fix,',
    '.prod_fix_wrap.prod_fix_m{',
    '  display:none !important;',
    '  visibility:hidden !important;',
    '  pointer-events:none !important;',
    '  height:0 !important;',
    '  overflow:hidden !important;',
    '}',

    /* === v0.5.24: 빌리조 main inject.js의 #billyjo-bottom-bar 위젯 자체 즉시 hide ===
       DOM 삭제 직전 paint frame 차단. JS에서 removeChild로 완전 제거. */
    'body > #billyjo-bottom-bar,',
    '#billyjo-bottom-bar:not(.bj-ours-keep){',
    '  display:none !important;',
    '  visibility:hidden !important;',
    '  pointer-events:none !important;',
    '  height:0 !important; overflow:hidden !important;',
    '  transform:translateY(200px) !important;',
    '}',

    /* === v0.5.22: 격상 안 된 .bb-inner는 어디에 있든 무조건 숨김 ===
       빌리조 main inject.js가 .bb-inner를 wrapper(.prod_view_bot.card.mt40) 안/밖 어디든
       동적 mount. 우리 enhanceBottomBar가 격상하면 .bj-bb-inner-merged 클래스 부착 → 보임.
       격상 안 된 .bb-inner는 무조건 hide → wrapper 위치·timing 무관하게 안전. */
    'body .bb-inner:not(.bj-bb-inner-merged){',
    '  display:none !important;',
    '  visibility:hidden !important;',
    '  pointer-events:none !important;',
    '  height:0 !important; overflow:hidden !important;',
    '}',

    /* === v0.5.20: 업소용 카테고리(prod_list/10-1153) 노출 복원 ===
       빌리조 main inject.js가 prod_list/10-* 일괄 숨김 처리 중. 우리가 메인 1153만 다시 노출.
       cascade 후순(detailcard가 inject보다 늦게 로드) + 같은 specificity로 override. */
    '.category__wrap a[href*="prod_list/10-1153"],',
    '.gnb__menu a[href*="prod_list/10-1153"],',
    'ul.all__depth1 a[id="10"],',
    'li.gnb__menu:has(> a[href*="prod_list/10-1153"]),',
    '.menu__gsnb a[href*="prod_list/10-1153"],',
    '.aside_sub a[href*="prod_list/10-1153"]{',
    '  display:revert !important; visibility:visible !important;',
    '}',

    /* === 상세 헤더를 메인 기준으로 통일 (1)(2) ===
       상세 GNB가 메인보다 89px 넓어서 같은 폭에서도 상세만 먼저 2행으로 꺾이던 문제.
       (1) 서체 — 메인은 #bj-v5-css가 body에 Pretendard 스택을 깔지만 이 스타일이 상세엔 없어
           테마 base.css의 "Noto Sans KR"이 그대로 적용됐다. 같은 14px인데 폭이 항목당 3~13px
           넓어져 합계 +36px. 본문 서체까지 바뀌지 않도록 header.new-header 범위로만 한정한다. */
    'header.new-header{',
    '  font-family:"Pretendard Variable", Pretendard, -apple-system, BlinkMacSystemFont,',
    '    system-ui, "Apple SD Gothic Neo", "Noto Sans KR", sans-serif !important;',
    '}',
    'header.new-header .new-gnb a,',
    'header.new-header .gnb__right,',
    'header.new-header .gnb__right *,',
    'header.new-header .search__wrap input{ font-family:inherit !important; }',

    /* (2) 업소용 — 위 v0.5.20 복원은 모바일 카테고리바(.category__wrap)·사이드 메뉴
           (.menu__gsnb/.aside_sub/.all__depth1)에만 남기고, PC 상단 GNB에서는 다시 숨긴다.
           메인 GNB에는 없는 항목이라 상세만 39px + gap 8px = 47px 더 길어지던 원인. */
    'header.new-header ul.new-gnb li.gnb__menu:has(> a[href*="prod_list/10-1153"]),',
    'header.new-header ul.new-gnb .gnb__menu a[href*="prod_list/10-1153"]{',
    '  display:none !important;',
    '}'
  ].join('\n');

  function injectCSS(){
    if (document.getElementById('bj-detailcard-patch')) return;
    var style = document.createElement('style');
    style.id = 'bj-detailcard-patch';
    style.textContent = CSS;
    (document.head || document.documentElement).appendChild(style);
  }

  // ─────────────────────────────────────────────────────────────────────────
  // 2) JS 시밍 — inject.js 결과 DOM 후처리
  // ─────────────────────────────────────────────────────────────────────────

  /* (a) 헤더 — bj-ready 강제 + leftGroup/rightGroup 안정 클래스 + 이벤트 링크 원복 */
  function tagHeaderDom(){
    var header = document.querySelector('header.new-header');
    if (!header) return;
    if (!header.classList.contains('bj-ready')) header.classList.add('bj-ready');
    var firstRow = header.firstElementChild;
    if (firstRow && firstRow.tagName === 'DIV' && !firstRow.classList.contains('bj-inj-row')) {
      var inlineCss = (firstRow.getAttribute('style') || '').replace(/\s+/g,'');
      if (inlineCss.indexOf('display:flex') >= 0 && inlineCss.indexOf('padding:28px') >= 0) {
        firstRow.classList.add('bj-inj-row');
        Array.prototype.forEach.call(firstRow.children, function(c){
          var s = (c.getAttribute('style') || '').replace(/\s+/g,'');
          if (s.indexOf('margin-left:auto') >= 0) c.classList.add('bj-inj-right');
          else c.classList.add('bj-inj-left');
        });
      }
    }
    restoreMobileEventLink();
  }

  function restoreMobileEventLink(){
    var banner = document.getElementById('bj-top-banner');
    if (banner) banner.remove();
  }

  /* (b) 하단 위젯 — CSS specificity 안전망 + 핸들 + 버튼 격상 */
  function forceFixedStyle(wrapper){
    /* v0.5.3: display:block 강제 — billyjo underlying의 display:none override */
    /* v0.7.2: 수평 위치(left/right)는 인라인에서 제거 — 인라인 left:0!important가
       PC 중앙정렬 미디어쿼리(left:50%!important)를 덮어써 위젯이 좌측에 쏠리던 버그.
       수평은 스타일시트가 담당(모바일 base left:0/right:0, ≥1024px left:50% 중앙). */
    wrapper.style.cssText = (wrapper.style.cssText || '') +
      ';display:block!important;position:fixed!important;bottom:0!important;' +
      'z-index:99999!important;margin:0!important;';
  }

  /* v0.5.69: 상담신청 modal — 4자리 코드 + 상담사 직통번호 안내 + 통화 연결.
     admin2 backend endpoint 준비 시 window.__bjConsultApiUrl 설정으로 fetch 교체, 그 전엔 mock. */
  /* v0.5.72: 페이지 로드 시 admin2 warmup ping (cold start 회피).
     '/health'는 매우 가벼운 endpoint — 첫 user click 전에 lambda 깨워둠. */
  function warmupAdmin2(){
    if (window.__bjAdmin2Warmed) return;
    window.__bjAdmin2Warmed = true;
    var base = window.__bjConsultApiUrl || 'https://admin2-api.billyjo.co.kr';
    try { fetch(base + '/health', { method: 'GET', mode: 'cors' }).catch(function(){}); } catch(_){}
    try { bjFetchPersonaForm(); } catch(_){}   // 페르소나 폼 미리 받아두기(위저드 지연 제거)
  }

  /* ── 고객 페르소나 위저드 (admin2 단일 소스 폼) ────────────────────────────
     admin2 /v1/persona/form 에서 폼 정의를 받아 동일 렌더 → 답변을 quick-assign
     personaInput 으로 전송. + 광고 URL의 utm_* 를 명시 전송(서버 Referer 폴백 보강).
     상담 연결 직전 1회 노출, 건너뛰기 가능(절대 막지 않음).
     비활성화: window.__bjPersonaWizardEnabled = false */
  var BJ_PERSONA_FORM_CACHE = null;
  function bjPersonaBase(){ return window.__bjConsultApiUrl || 'https://admin2-api.billyjo.co.kr'; }

  function bjReadUtm(){
    try {
      var q = new URLSearchParams(location.search), o = {}, ks = ['source','medium','campaign','content','term','id','source_platform'];
      for (var i = 0; i < ks.length; i++){ var v = q.get('utm_' + ks[i]); if (v) o[ks[i]] = v; }
      ['ch','kmckid','kmctc'].forEach(function(k){ var v = q.get(k); if (v) o[k] = v; });
      return Object.keys(o).length ? o : null;
    } catch(_){ return null; }
  }
  function bjCookie(name){
    try {
      var parts = document.cookie ? document.cookie.split('; ') : [];
      for (var i = 0; i < parts.length; i++) {
        var p = parts[i].split('=');
        if (p[0] === name) return decodeURIComponent(p.slice(1).join('='));
      }
      return '';
    } catch(_){ return ''; }
  }
  function bjClickIdsFromUrl(url){
    var out = {};
    try {
      var q = new URL(url || location.href, location.href).searchParams;
      ['fbclid','gclid','gbraid','wbraid','dclid','msclkid','ttclid','kclid','NaPm','n_media','n_query','n_rank','n_ad_group','n_ad','n_campaign_type','kmckid','kmctc'].forEach(function(k){
        var v = q.get(k);
        if (v) out[k] = String(v).slice(0, 255);
      });
    } catch(_){}
    return out;
  }
  function bjPlatformFromClickIds(ids){
    ids = ids || {};
    if (ids.fbclid) return 'meta';
    if (ids.gclid || ids.gbraid || ids.wbraid || ids.dclid) return 'google';
    if (ids.ttclid) return 'tiktok';
    if (ids.kclid) return 'kakao';
    if (ids.NaPm || ids.n_media || ids.n_query) return 'naver';
    if (ids.msclkid) return 'microsoft';
    if (ids.kmckid || ids.kmctc) return 'karrot';
    return '';
  }
  function bjPlatformFromUtm(utm){
    var s = String((utm && utm.source) || '').toLowerCase();
    if (/^(meta|facebook|fb|instagram|ig)$/.test(s)) return 'meta';
    if (/^(google|gads|youtube)$/.test(s)) return 'google';
    if (/^(naver|nv)$/.test(s)) return 'naver';
    if (/^(kakao|kko)$/.test(s)) return 'kakao';
    if (/^(tiktok|tt)$/.test(s)) return 'tiktok';
    if (/^(karrot|daangn|danggeun)$/.test(s)) return 'karrot';
    return '';
  }
  function bjFirstLandingUrl(){
    try {
      var key = 'bj_first_landing_url';
      var existing = sessionStorage.getItem(key);
      if (existing) return existing;
      sessionStorage.setItem(key, location.href);
      return location.href;
    } catch(_){ return location.href; }
  }
  function bjLatestAdClickUrl(){
    try {
      var key = 'bj_latest_ad_click_url';
      var ids = bjClickIdsFromUrl(location.href);
      var utm = bjReadUtm();
      if (Object.keys(ids).length || (utm && utm.source)) {
        sessionStorage.setItem(key, location.href);
        return location.href;
      }
      return sessionStorage.getItem(key) || '';
    } catch(_){ return ''; }
  }
  function bjReadAttribution(){
    var utm = bjReadUtm() || {};
    var currentIds = bjClickIdsFromUrl(location.href);
    var landingUrl = bjFirstLandingUrl();
    var landingIds = bjClickIdsFromUrl(landingUrl);
    var latestUrl = bjLatestAdClickUrl();
    var latestIds = bjClickIdsFromUrl(latestUrl);
    var clickIds = {};
    Object.keys(landingIds).forEach(function(k){ clickIds[k] = landingIds[k]; });
    Object.keys(latestIds).forEach(function(k){ clickIds[k] = latestIds[k]; });
    Object.keys(currentIds).forEach(function(k){ clickIds[k] = currentIds[k]; });
    var fbp = bjCookie('_fbp'), fbc = bjCookie('_fbc');
    var platform = bjPlatformFromClickIds(currentIds) || bjPlatformFromClickIds(latestIds) || bjPlatformFromUtm(utm) || bjPlatformFromClickIds(landingIds);
    var attr = {
      landingPageUrl: landingUrl,
      currentPageUrl: location.href,
      referrerUrl: document.referrer || '',
      trackingPayload: latestUrl ? { lastClickUrl: latestUrl } : undefined
    };
    if (platform) attr.adPlatform = platform;
    if (platform === 'karrot') {
      if (utm.id) attr.campaignId = utm.id;
      if (utm.term) attr.adsetId = utm.term;
      if (utm.content) {
        attr.adId = utm.content;
        attr.creativeId = utm.content;
      }
    }
    if (fbp) attr.fbp = fbp;
    if (fbc) attr.fbc = fbc;
    Object.keys(clickIds).forEach(function(k){ attr[k] = clickIds[k]; });
    if (Object.keys(clickIds).length) attr.clickIds = clickIds;
    return attr;
  }
  var BJ_ANALYTICS_SEEN = {};
  function bjPageType(){
    var p = location.pathname || '/';
    if (/prod_view/.test(p)) return 'product_detail';
    if (/prod_list/.test(p)) return 'product_list';
    if (p === '/' || p === '') return 'home';
    if (/guide/.test(p)) return 'guide';
    return 'landing';
  }
  function bjLandingId(){
    var p = (location.pathname || '/').replace(/^\/+|\/+$/g, '').replace(/[^\w가-힣-]+/g, '_');
    return p || 'home';
  }
  function bjProductContext(){
    var out = {};
    var prodNo = (location.pathname.match(/prod_view\/(\d+)/) || [])[1] || '';
    var nameEl = document.querySelector('.prod_name b') || document.querySelector('.prod_name');
    if (prodNo) out.product_id = prodNo;
    if (nameEl && nameEl.textContent) out.product_name = nameEl.textContent.replace(/\s+/g, ' ').trim().slice(0, 120);
    return out;
  }
  function bjEventTier(eventName){
    if (/^(lead_submit_success|consult_scheduled|phone_submit)$/.test(eventName)) return 'conversion';
    if (/^(persona_complete|quote_view|product_pick|coupon_issued|quote_call_click|direct_offer_|cart_quote_form_complete|cart_quote_submit_attempt)/.test(eventName)) return 'high_intent';
    if (/^(lead_start|lead_submit_attempt|cart_quote_form_start|direct_coupon_submit)$/.test(eventName)) return 'intent';
    return 'engagement';
  }
  function bjAudienceSignal(eventName){
    return /^(persona_complete|quote_view|product_pick|coupon_issued|quote_call_click|consult_scheduled|direct_offer_|cart_quote_form_complete|cart_quote_submit_attempt)/.test(eventName);
  }
  function bjAnalyticsPayload(eventName, extra){
    var attr = {};
    try { attr = bjReadAttribution() || {}; } catch(_){}
    var payload = {
      event: 'bj_' + eventName,
      analytics_event_name: eventName,
      micro_event_name: eventName,
      ga_event_name: eventName,
      landing_id: bjLandingId(),
      page_type: bjPageType(),
      page_location: location.href,
      page_path: location.pathname || '/',
      page_title: document.title || '',
      conversion_platform: attr.adPlatform || '',
      ad_platform: attr.adPlatform || '',
      kmckid: attr.kmckid || (attr.clickIds && attr.clickIds.kmckid) || '',
      kmctc: attr.kmctc || (attr.clickIds && attr.clickIds.kmctc) || '',
      karrot_campaign_id: attr.campaignId || '',
      karrot_ad_group_id: attr.adsetId || '',
      karrot_material_id: attr.adId || attr.creativeId || '',
      attribution_model: 'last_click_only',
      event_tier: bjEventTier(eventName),
      audience_signal: bjAudienceSignal(eventName)
    };
    var product = bjProductContext();
    Object.keys(product).forEach(function(k){ payload[k] = product[k]; });
    if (extra) Object.keys(extra).forEach(function(k){
      if (extra[k] !== undefined && extra[k] !== null && extra[k] !== '') payload[k] = extra[k];
    });
    return payload;
  }
  var BJ_SUPPRESSED_LEAD_FUNNEL_EVENTS = {
    lead_start: true,
    form_start: true,
    phone_submit: true,
    lead_submit_attempt: true,
    lead_submit_error: true,
    lead_submit_success: true,
    lead_step1_done: true,
    lead_first_submit_success: true,
    lead_first_skipped: true,
    persona_start: true,
    persona_complete: true,
    persona_bonus_start: true,
    persona_bonus_skipped: true
  };
  function bjTrackJourney(eventName, extra){
    if (BJ_SUPPRESSED_LEAD_FUNNEL_EVENTS[eventName]) return false;
    try {
      var payload = bjAnalyticsPayload(eventName, extra || {});
      window.dataLayer = window.dataLayer || [];
      window.dataLayer.push(payload);
      if (eventName === 'persona_bonus_completed' && typeof window.gtag === 'function') {
        window.gtag('event', 'persona_bonus_completed', payload);
      }
    } catch(_){}
  }
  window.BillyjoJourneyTrack = window.BillyjoJourneyTrack || bjTrackJourney;
  function bjTrackJourneyOnce(key, eventName, extra){
    if (BJ_ANALYTICS_SEEN[key]) return;
    BJ_ANALYTICS_SEEN[key] = true;
    bjTrackJourney(eventName, extra);
  }
  function bjSectionId(el, index){
    if (!el) return '';
    var explicit = el.getAttribute('data-bj-section') || el.getAttribute('id') || '';
    if (explicit) return explicit.replace(/[^\w가-힣-]+/g, '_').slice(0, 80);
    var cls = String(el.className || '').split(/\s+/).filter(Boolean)[0] || '';
    return (cls ? cls.replace(/[^\w가-힣-]+/g, '_') : ('section_' + index)).slice(0, 80);
  }
  function bjSetupJourneyAnalytics(){
    if (window.__bjJourneyAnalyticsSetup) return;
    window.__bjJourneyAnalyticsSetup = true;
    bjTrackJourneyOnce('landing_view', 'landing_view');
    var scrollMarks = [25, 50, 75, 90];
    function onScroll(){
      var doc = document.documentElement || document.body;
      var max = Math.max(1, (doc.scrollHeight || 0) - window.innerHeight);
      var pct = Math.min(100, Math.round(((window.scrollY || window.pageYOffset || 0) / max) * 100));
      scrollMarks.forEach(function(mark){
        if (pct >= mark) bjTrackJourneyOnce('scroll_' + mark, 'scroll_depth', { scroll_depth: mark });
      });
    }
    window.addEventListener('scroll', onScroll, { passive: true });
    setTimeout(onScroll, 600);
    if ('IntersectionObserver' in window) {
      var candidates = Array.prototype.slice.call(document.querySelectorAll('[data-bj-section], section, .visual, .main, .service, .review, .faq, .prod_view, .prod_info, .rantal_wrap')).slice(0, 30);
      var io = new IntersectionObserver(function(entries){
        entries.forEach(function(entry){
          if (!entry.isIntersecting || entry.intersectionRatio < 0.5) return;
          var id = bjSectionId(entry.target, candidates.indexOf(entry.target));
          bjTrackJourneyOnce('section_' + id, 'section_view', {
            section_id: id,
            section_order: Math.max(0, candidates.indexOf(entry.target)) + 1
          });
        });
      }, { threshold: [0.5] });
      candidates.forEach(function(el){ io.observe(el); });
    }
    document.addEventListener('click', function(e){
      var target = e.target && e.target.closest ? e.target.closest('a,button,[role="button"]') : null;
      if (!target) return;
      var text = (target.textContent || target.getAttribute('aria-label') || '').replace(/\s+/g, ' ').trim().slice(0, 80);
      var href = target.getAttribute('href') || '';
      if (!text && !href) return;
      var isTel = /^tel:/i.test(href);
      var isLeadCta = isTel || /상담|견적|예약|전화|쿠폰|신청/.test(text);
      if (!isLeadCta) return;
      bjTrackJourney('cta_click', {
        cta_id: (target.getAttribute('data-act') || target.getAttribute('class') || href || text || 'cta').replace(/[^\w가-힣-]+/g, '_').slice(0, 80),
        cta_text: text,
        cta_href_type: isTel ? 'tel' : (href ? 'link' : 'button')
      });
    }, true);
    document.addEventListener('focusin', function(e){
      var t = e.target;
      if (!t || !/^(input|textarea)$/i.test(t.tagName || '')) return;
      var type = String(t.getAttribute('type') || '').toLowerCase();
      var name = String(t.getAttribute('name') || t.getAttribute('class') || '').toLowerCase();
      if (type === 'tel' || /phone|tel|휴대폰|전화/.test(name)) {
        bjTrackJourneyOnce('lead_start_phone', 'lead_start', { lead_start_method: 'phone_input' });
      }
    }, true);
  }
  setTimeout(bjSetupJourneyAnalytics, 0);
  function bjGetPersonaInput(){
    if (window.__bjPersonaInput) return window.__bjPersonaInput;
    try { var s = sessionStorage.getItem('bj_persona_input'); if (s){ window.__bjPersonaInput = JSON.parse(s); return window.__bjPersonaInput; } } catch(_){}
    return null;
  }
  function bjSetPersonaInput(obj){
    window.__bjPersonaInput = obj;
    try { sessionStorage.setItem('bj_persona_input', JSON.stringify(obj)); } catch(_){}
  }
  /* 두 quick-assign 페이로드에 utm + personaInput 첨부 (있을 때만) */
  function bjConsultExtras(body){
    try { var utm = bjReadUtm(); if (utm) body.utm = utm; } catch(_){}
    try { body.attribution = Object.assign({}, bjReadAttribution(), body.attribution || {}); } catch(_){}
    try { var pi = bjGetPersonaInput(); if (pi) body.personaInput = pi; } catch(_){}
    return body;
  }
  function bjFetchPersonaForm(){
    if (BJ_PERSONA_FORM_CACHE) return Promise.resolve(BJ_PERSONA_FORM_CACHE);
    return fetch(bjPersonaBase() + '/v1/persona/form', { mode: 'cors' })
      .then(function(r){ return r.json(); })
      .then(function(d){ BJ_PERSONA_FORM_CACHE = (d && d.fields) || []; return BJ_PERSONA_FORM_CACHE; })
      .catch(function(){ return []; });
  }
  /* 상담 진입 전 게이트 — 미수집·미스킵·활성 상태면 위저드, 아니면 즉시 proceed */
  function bjPersonaNeedsGate(){
    return window.__bjPersonaWizardEnabled !== false && !bjGetPersonaInput() && !window.__bjPersonaSkipped;
  }
  function bjPersonaGate(proceed){
    if (!bjPersonaNeedsGate()){ proceed(); return; }
    bjFetchPersonaForm().then(function(fields){
      if (!fields || !fields.length){ window.__bjPersonaSkipped = true; proceed(); return; }
      bjShowPersonaWizard(fields, function(answers){
        if (answers && Object.keys(answers).length) bjSetPersonaInput(answers);
        else window.__bjPersonaSkipped = true;
        proceed();
      });
    });
  }
  function bjInjectPersonaStyles(){
    if (document.getElementById('bjpw-style')) return;
    var s = document.createElement('style'); s.id = 'bjpw-style';
    s.textContent =
      '.bjpw-back{position:fixed;inset:0;background:rgba(17,17,17,.55);z-index:1000001;display:flex;align-items:center;justify-content:center;padding:16px}' +
      '.bjpw-box{background:#fff;border-radius:18px;max-width:420px;width:100%;max-height:86vh;overflow:auto;padding:20px 18px 16px;box-shadow:0 18px 50px rgba(0,0,0,.25);font-family:inherit}' +
      '.bjpw-h{font-size:17px;font-weight:800;color:#1a1a1a}.bjpw-sub{font-size:12px;color:#888;margin:3px 0 14px}' +
      '.bjpw-f{margin-bottom:16px}.bjpw-l{font-size:13.5px;font-weight:700;color:#333}.bjpw-l b{color:#e0492a}' +
      '.bjpw-hint{font-size:11px;color:#aaa;margin:2px 0 7px}' +
      '.bjpw-opts{display:flex;flex-wrap:wrap;gap:7px}' +
      '.bjpw-chip{font-size:12.5px;padding:7px 13px;border-radius:999px;border:1.5px solid #e6e6e6;background:#fff;color:#555;cursor:pointer;transition:.12s}' +
      '.bjpw-chip.on{border-color:#e0492a;background:#fff1ec;color:#c43c20;font-weight:700}' +
      '.bjpw-ta{width:100%;min-height:58px;border:1.5px solid #e6e6e6;border-radius:12px;padding:9px 11px;font-size:13px;resize:vertical;box-sizing:border-box}' +
      '.bjpw-ft{display:flex;gap:9px;margin-top:6px}' +
      '.bjpw-skip{flex:0 0 auto;background:#f4f4f4;color:#888;border:0;border-radius:12px;padding:11px 14px;font-size:13px;cursor:pointer}' +
      '.bjpw-go{flex:1;background:#e0492a;color:#fff;border:0;border-radius:12px;padding:11px;font-size:14px;font-weight:800;cursor:pointer}' +
      '.bjpw-x{position:absolute;top:10px;right:14px;border:0;background:none;font-size:22px;color:#bbb;cursor:pointer;line-height:1}' +
      '.bj-persona-up{padding:4px 0 2px;text-align:left}.bj-persona-up .bj-consult-title{text-align:center;margin-bottom:8px}.bj-up-card{border:1.5px solid #e0e8ff;background:#f7f9ff;border-radius:14px;padding:14px;margin:12px 0}.bj-up-kicker{font-size:12px;font-weight:800;color:#0838f8;margin-bottom:4px}.bj-up-main{font-size:19px;font-weight:900;color:#111;line-height:1.28;letter-spacing:0}.bj-up-desc{font-size:12.5px;color:#555;line-height:1.55;margin-top:8px}.bj-up-actions{display:grid;gap:9px;margin-top:12px}.bj-up-primary,.bj-up-secondary{width:100%;border:0;border-radius:12px;padding:13px 12px;font-size:14px;font-weight:800;cursor:pointer}.bj-up-primary{background:#0838f8;color:#fff}.bj-up-secondary{background:#fff;color:#555;border:1.5px solid #e5e7eb}.bj-up-note{font-size:10.5px;color:#888;line-height:1.45;margin-top:8px;text-align:center}.bj-up-done{border-color:#bbf7d0;background:#f0fdf4}.bj-up-done .bj-up-kicker{color:#16a34a}.bj-up-done .bj-up-main{color:#14532d}';
    document.head.appendChild(s);
  }
  function bjPersonaOptionLabel(opt){
    if (opt && typeof opt === 'object') {
      return (opt.emoji ? opt.emoji + ' ' : '') + (opt.title || opt.label || opt.value || '');
    }
    return opt;
  }
  function bjPersonaOptionValue(opt){
    if (opt && typeof opt === 'object') return opt.title || opt.label || opt.value || '';
    return opt;
  }
  function bjPersonaOptionPreset(opt){
    if (!opt || typeof opt !== 'object' || !opt.preset) return '';
    try { return bjpwEsc(JSON.stringify(opt.preset)); } catch(_) { return ''; }
  }
  function bjShowPersonaWizard(fields, done){
    bjInjectPersonaStyles();
    var sel = {};
    var back = document.createElement('div'); back.className = 'bjpw-back';
    var box = document.createElement('div'); box.className = 'bjpw-box'; box.style.position = 'relative';
    var html = '<button type="button" class="bjpw-x" aria-label="닫기">×</button>' +
      '<div class="bjpw-h">🎯 60초 맞춤 진단</div>' +
      '<div class="bjpw-sub">몇 가지만 알려주시면 상담사가 딱 맞는 제품을 추천해 드려요.</div>';
    for (var i = 0; i < fields.length; i++){
      var f = fields[i];
      html += '<div class="bjpw-f" data-key="' + f.key + '" data-type="' + f.type + '">' +
        '<div class="bjpw-l">' + bjpwEsc(f.label) + (f.required ? ' <b>*</b>' : '') + '</div>' +
        (f.helpText ? '<div class="bjpw-hint">' + bjpwEsc(f.helpText) + '</div>' : '');
      if (f.type === 'text'){
        html += '<textarea class="bjpw-ta" placeholder="자유롭게 입력…"></textarea>';
      } else {
        html += '<div class="bjpw-opts">';
        for (var j = 0; j < (f.options || []).length; j++){
          var opt = f.options[j];
          html += '<button type="button" class="bjpw-chip" data-val="' + bjpwEsc(bjPersonaOptionValue(opt)) + '" data-preset="' + bjPersonaOptionPreset(opt) + '">' + bjpwEsc(bjPersonaOptionLabel(opt)) + '</button>';
        }
        html += '</div>';
      }
      html += '</div>';
    }
    html += '<div class="bjpw-ft"><button type="button" class="bjpw-skip">건너뛰기</button>' +
      '<button type="button" class="bjpw-go">상담 연결</button></div>';
    box.innerHTML = html; back.appendChild(box); document.body.appendChild(back);

    var allowClose = false;
    function finish(answers){ allowClose = true; try { back.remove(); } catch(_){} done(answers); }
    box.querySelector('.bjpw-x').addEventListener('click', function(){ finish(null); });
    box.querySelector('.bjpw-skip').addEventListener('click', function(){ finish(null); });
    /* 시크릿 1:1 패키지는 실수로 바깥을 눌러도 닫히지 않게 한다.
       닫기는 X 또는 건너뛰기처럼 명확한 버튼으로만 허용. */
    function keepOutsideClick(e){
      if (e.target === back) {
        e.preventDefault();
        e.stopPropagation();
      }
    }
    ['pointerdown','mousedown','mouseup','click','touchstart','touchend'].forEach(function(type){
      back.addEventListener(type, keepOutsideClick, true);
      box.addEventListener(type, function(e){ e.stopPropagation(); });
    });
    var keepOpenObserver = new MutationObserver(function(){
      if (!allowClose && !back.isConnected) document.body.appendChild(back);
      if (allowClose) {
        try { keepOpenObserver.disconnect(); } catch(_) {}
      }
    });
    try { keepOpenObserver.observe(document.body, { childList: true }); } catch(_) {}

    // 칩 선택 (single=단일, multi=복수)
    Array.prototype.forEach.call(box.querySelectorAll('.bjpw-f'), function(fEl){
      var key = fEl.getAttribute('data-key'), type = fEl.getAttribute('data-type');
      Array.prototype.forEach.call(fEl.querySelectorAll('.bjpw-chip'), function(chip){
        chip.addEventListener('click', function(){
          var val = chip.getAttribute('data-val');
          if (type === 'multi'){
            chip.classList.toggle('on');
            var arr = sel[key] || [];
            var k = arr.indexOf(val);
            if (k >= 0) arr.splice(k, 1); else arr.push(val);
            sel[key] = arr;
          } else {
            Array.prototype.forEach.call(fEl.querySelectorAll('.bjpw-chip'), function(c){ c.classList.remove('on'); });
            chip.classList.add('on'); sel[key] = val;
            var preset = chip.getAttribute('data-preset');
            if (preset) {
              try {
                var parsed = JSON.parse(preset);
                Object.keys(parsed || {}).forEach(function(pKey){
                  if (sel[pKey] == null) sel[pKey] = parsed[pKey];
                });
              } catch(_) {}
            }
          }
        });
      });
    });

    box.querySelector('.bjpw-go').addEventListener('click', function(){
      var out = {};
      Array.prototype.forEach.call(box.querySelectorAll('.bjpw-f'), function(fEl){
        var key = fEl.getAttribute('data-key'), type = fEl.getAttribute('data-type');
        if (type === 'text'){
          var t = (fEl.querySelector('.bjpw-ta').value || '').trim();
          if (t) out[key] = t;
        } else if (sel[key] != null && (!Array.isArray(sel[key]) || sel[key].length)){
          out[key] = sel[key];
        }
      });
      finish(out);
    });
  }
  function bjAttachPersonaInput(requestData, contact, personaInput){
    if (!requestData || !requestData.requestId || !requestData.code || !personaInput || !Object.keys(personaInput).length) {
      return Promise.resolve(false);
    }
    var payload = {
      code: requestData.code,
      customerPhone: contact && contact.phone,
      personaInput: personaInput
    };
    return fetch(bjPersonaBase() + '/v1/consult/' + encodeURIComponent(requestData.requestId) + '/persona-input', {
      method: 'POST',
      mode: 'cors',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    }).then(function(r){
      if (!r.ok) throw new Error('persona attach HTTP ' + r.status);
      return r.json();
    }).then(function(){
      bjTrackJourney('persona_bonus_completed', {
        request_id: requestData.requestId,
        event_id: 'billyjo_persona_bonus_' + requestData.requestId,
        coupon_bonus_amount: 10000
      });
      return true;
    });
  }
  function bjRenderLeadResult(modal, data, contact){
    if (contact && contact.minutes || data.status === 'scheduled') {
      renderScheduleConfirm(modal, data, {
        phone: contact && contact.phone,
        minutes: contact && contact.minutes,
        label: contact && contact.label
      }, data.scheduledAt);
      return;
    }
    renderImmediateCall(modal, data);
  }
  function bjShowPersonaUpsell(modal, data, contact){
    if (!modal || !modal.parentNode || !data || !data.requestId || bjGetPersonaInput() || window.__bjPersonaSkippedAfterLead) {
      bjRenderLeadResult(modal, data, contact);
      return;
    }
    var body = modal.querySelector('.bj-consult-modal-body');
    body.innerHTML =
      '<div class="bj-persona-up">' +
        '<div class="bj-consult-title bj-consult-title-ok">상담 신청 완료</div>' +
        '<div class="bj-up-card">' +
          '<div class="bj-up-kicker">추가 혜택</div>' +
          '<div class="bj-up-main">10초만 더 작성하면<br>10,000원 추가 쿠폰 지급</div>' +
          '<div class="bj-up-desc">사용 인원, 선호 브랜드, 중요 기준을 알려주시면 상담사가 더 맞는 상품과 혜택으로 연락드립니다.</div>' +
        '</div>' +
        '<div class="bj-up-actions">' +
          '<button type="button" class="bj-up-primary" data-bj-persona-bonus>추가 쿠폰 받고 맞춤견적 보기</button>' +
          '<button type="button" class="bj-up-secondary" data-bj-persona-skip>상담만 신청하고 끝내기</button>' +
        '</div>' +
        '<div class="bj-up-note">상담 신청 후 맞춤정보까지 입력한 고객에게 지급됩니다.</div>' +
      '</div>';
    body.querySelector('[data-bj-persona-skip]').onclick = function(){
      window.__bjPersonaSkippedAfterLead = true;
      bjTrackJourney('persona_bonus_skipped', { request_id: data.requestId });
      bjRenderLeadResult(modal, data, contact);
    };
    body.querySelector('[data-bj-persona-bonus]').onclick = function(){
      bjTrackJourney('persona_bonus_start', { request_id: data.requestId });
      bjFetchPersonaForm().then(function(fields){
        if (!fields || !fields.length) {
          bjRenderLeadResult(modal, data, contact);
          return;
        }
        bjShowPersonaWizard(fields, function(answers){
          if (!answers || !Object.keys(answers).length) {
            window.__bjPersonaSkippedAfterLead = true;
            bjRenderLeadResult(modal, data, contact);
            return;
          }
          bjSetPersonaInput(answers);
          body.innerHTML =
            '<div class="bj-persona-up">' +
              '<div class="bj-up-card bj-up-done">' +
                '<div class="bj-up-kicker">상세폼 저장 중</div>' +
                '<div class="bj-up-main">추가 쿠폰 대상 확인 중입니다</div>' +
                '<div class="bj-up-desc">잠시만 기다려 주세요.</div>' +
              '</div>' +
            '</div>';
          bjAttachPersonaInput(data, contact, answers)
            .catch(function(err){
              console.error('[bj-consult] persona attach failed:', err);
            })
            .then(function(){
              bjRenderLeadResult(modal, data, contact);
            });
        });
      }).catch(function(){
        bjRenderLeadResult(modal, data, contact);
      });
    };
  }
  function bjpwEsc(s){ return String(s == null ? '' : s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;'); }

  function bjModalPhoneDigits(raw){
    return String(raw || '').replace(/\D/g, '').slice(0, 11);
  }
  function bjModalFormatPhone(raw){
    var d = bjModalPhoneDigits(raw);
    if (d.length < 4) return d;
    if (d.length < 8) return d.slice(0, 3) + '-' + d.slice(3);
    return d.slice(0, 3) + '-' + d.slice(3, 7) + '-' + d.slice(7);
  }
  function bjModalValidPhone(raw){
    var d = bjModalPhoneDigits(raw);
    return (d.length === 10 || d.length === 11) && d.indexOf('01') === 0;
  }
  function bjModalValidName(raw){
    return String(raw || '').trim().length >= 1;
  }
  function bjModalCallableSlot(d){
    var day = d.getDay();
    return day !== 6 && d.getHours() >= 10 && d.getHours() < 19;
  }
  function bjModalRoundNextHour(d){
    var x = new Date(d.getTime());
    x.setMinutes(0, 0, 0);
    if (d.getMinutes() || d.getSeconds() || d.getMilliseconds()) x.setHours(x.getHours() + 1);
    return x;
  }
  function bjModalNextCallableSlot(from){
    var d = bjModalRoundNextHour(from);
    for (var i = 0; i < 72; i++) {
      if (d.getHours() < 10) d.setHours(10, 0, 0, 0);
      if (bjModalCallableSlot(d)) return d;
      d.setHours(d.getHours() + 1, 0, 0, 0);
    }
    return null;
  }
  function bjModalSlotLabel(d){
    return bjModalRelativeDayLabel(d) + ' ' + String(d.getHours()).padStart(2, '0') + ':00~' + String(d.getHours() + 1).padStart(2, '0') + ':00';
  }
  function bjModalRelativeDayLabel(d){
    var now = new Date();
    var base = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
    var target = new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime();
    var diff = Math.round((target - base) / 86400000);
    if (diff === 0) return '(오늘)';
    if (diff === 1) return '(내일)';
    return String(d.getMonth() + 1).padStart(2, '0') + '.' + String(d.getDate()).padStart(2, '0');
  }
  function bjModalReserveSlots24h(){
    var now = new Date();
    var end = new Date(now.getTime() + 24 * 60 * 60000);
    var cur = bjModalNextCallableSlot(new Date(now.getTime() + 20 * 60000));
    var slots = [];
    while (cur && cur <= end && slots.length < 12) {
      if (bjModalCallableSlot(cur)) {
        slots.push({
          date: new Date(cur.getTime()),
          label: bjModalSlotLabel(cur),
          minutes: Math.max(5, Math.round((cur.getTime() - now.getTime()) / 60000))
        });
      }
      cur = bjModalNextCallableSlot(new Date(cur.getTime() + 60 * 60000));
    }
    return slots;
  }
  function bjModalManagerLabel(name){
    var base = String(name || '빌리조').replace(/\s*(상담사|매니저)\s*$/g, '').trim() || '빌리조';
    return base + ' 매니저';
  }
  function bjModalStartCouponCountdown(root, minutes){
    var el = root && root.querySelector && root.querySelector('[data-bj-coupon-countdown]');
    if (!el) return;
    var end = Date.now() + Math.max(1, Number(minutes || 1440)) * 60000;
    function tick(){
      var remain = Math.max(0, end - Date.now());
      var total = Math.ceil(remain / 60000);
      var h = Math.floor(total / 60);
      var m = total % 60;
      el.textContent = String(h).padStart(2, '0') + ':' + String(m).padStart(2, '0');
      if (remain <= 0 && timer) clearInterval(timer);
    }
    var timer = setInterval(tick, 1000);
    tick();
  }

  function openConsultModal(){
    var prev = document.getElementById('bj-consult-modal');
    if (prev) prev.remove();
    bjTrackJourney('lead_start', { lead_start_method: 'consult_modal_open' });
    var modal = document.createElement('div');
    modal.id = 'bj-consult-modal';
    modal.className = 'bj-consult-modal-backdrop';
    modal.innerHTML =
      '<div class="bj-consult-modal-box" role="dialog" aria-label="상담 신청">' +
        '<button type="button" class="bj-consult-modal-close" aria-label="닫기">×</button>' +
        '<div class="bj-consult-modal-body">' +
          '<div class="bj-consult-title">상담 신청</div>' +
          '<div class="bj-consult-status">휴대폰 번호를 입력하면 통화 안내 코드와 상담사 전화 버튼이 표시됩니다.</div>' +
        '</div>' +
      '</div>';
    document.body.appendChild(modal);
    function close(){ try { modal.remove(); } catch(_){} document.removeEventListener('keydown', onKey); }
    function onKey(e){ if (e.key === 'Escape') close(); }
    modal.addEventListener('click', function(e){
      if (e.target === modal || e.target.classList.contains('bj-consult-modal-close')) close();
    });
    document.addEventListener('keydown', onKey);
    renderConsultApply(modal);
  }

  /* v0.5.72: AbortController + 18초 timeout + 1회 retry (cold start 안전망).
     mock fallback 완전 폐기 — admin2 실 응답만 사용. 실패 시 명시적 에러 UI. */
  function _assignFetchOnce(base, body, timeoutMs){
    var ctrl = (typeof AbortController !== 'undefined') ? new AbortController() : null;
    var timer = setTimeout(function(){ if (ctrl) try { ctrl.abort(); } catch(_){} }, timeoutMs);
    var opts = {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    };
    if (ctrl) opts.signal = ctrl.signal;
    return fetch(base + '/v1/consult/quick-assign', opts)
      .then(function(r){
        clearTimeout(timer);
        if (!r.ok) {
          return r.text().then(function(t){
            var err = new Error('HTTP ' + r.status);
            err.status = r.status; err.body = t;
            throw err;
          });
        }
        return r.json().then(function(data){
          var attr = (body && body.attribution) || {};
          var clickIds = attr.clickIds || {};
          var requestId = data && data.requestId;
          _pushLeadDataLayers(_catalogProductFromBody(body), {
              lead_id: String(data && (data.requestId || data.code) || '').slice(0, 120),
              request_id: requestId,
              event_id: requestId ? ('billyjo_lead_' + requestId) : undefined,
              conversion_platform: attr.adPlatform || '',
              ad_platform: attr.adPlatform || '',
              test_lead: !!(data && (data.isTestLead || data.status === 'deleted')),
              test_lead_isolated: !!(data && (data.isTestLead || data.status === 'deleted')),
              kmckid: clickIds.kmckid || attr.kmckid || '',
              kmctc: clickIds.kmctc || attr.kmctc || '',
              karrot_campaign_id: attr.campaignId || '',
              karrot_ad_group_id: attr.adsetId || '',
              karrot_material_id: attr.adId || attr.creativeId || '',
              karrot_click_id: clickIds.kmckid || attr.kmckid || '',
              karrot_tracker_id: clickIds.kmctc || attr.kmctc || ''
            });
          bjTrackJourney('coupon_issued', {
            request_id: requestId,
            event_id: requestId ? ('billyjo_lead_' + requestId) : undefined,
            coupon_issued: !!(data && data.code),
            conversion_platform: attr.adPlatform || '',
            ad_platform: attr.adPlatform || ''
          });
          if (data && data.status === 'scheduled') {
            bjTrackJourney('consult_scheduled', {
              request_id: requestId,
              event_id: requestId ? ('billyjo_schedule_' + requestId) : undefined,
              conversion_platform: attr.adPlatform || '',
              ad_platform: attr.adPlatform || ''
            });
          }
          return data;
        });
      });
  }

  /* v0.6.5 (2026-06-02): 위젯 selection 스냅샷 — 사용자가 현재 위젯에서 선택한
     공급사/약정/옵션/가격을 백엔드에 전달해 상담사가 통화 시작 전 즉시 파악.
     모든 필드 try/catch 안전망 — DOM 변형돼도 호출 자체는 절대 실패 안 함. */
  function collectConsultSelection(){
    var out = {};
    try {
      var supEl = document.querySelector('.bj-ws-sup-tab.active') ||
                  document.querySelector('.bb-sup-tab.active');
      if (supEl && supEl.textContent) {
        var s = supEl.textContent.replace(/\s+/g, ' ').trim();
        if (s) out.supplier = s.slice(0, 60);
      }
    } catch(_){}
    try {
      var activeTerm = document.querySelector('.bj-ws-term-pill.active') ||
                       document.querySelector('.bb-month-pill.active');
      if (activeTerm) {
        var periodEl = activeTerm.querySelector('.bj-ws-term-period') ||
                       activeTerm.querySelector('.bb-month-period');
        if (periodEl) {
          var nm = (periodEl.textContent || '').match(/(\d+)\s*개월/);
          if (nm) out.contractTermMonths = parseInt(nm[1], 10);
        }
        var priceEl = activeTerm.querySelector('.bj-ws-term-price') ||
                      activeTerm.querySelector('.bb-month-price');
        if (priceEl) {
          var pt = (priceEl.textContent || '').replace(/[^\d]/g, '');
          if (pt) out.displayedMonthlyFee = parseInt(pt, 10);
        }
        var cdEl = activeTerm.querySelector('.bj-ws-term-card-price');
        if (cdEl) {
          var cdt = (cdEl.textContent || '').replace(/[^\d]/g, '');
          if (cdt) {
            out.cardDiscountedPrice = parseInt(cdt, 10);
            out.cardDiscountApplied = true;
          }
        } else if (activeTerm.classList.contains('has-card-dc') || activeTerm.classList.contains('is-best')) {
          out.cardDiscountApplied = true;
        }
      }
    } catch(_){}
    try {
      var optEl = document.querySelector('.bj-option-clone option[selected]') ||
                  document.querySelector('.bj-option-clone option:checked') ||
                  document.querySelector('.option_select option:checked');
      if (optEl && optEl.textContent) {
        var ol = optEl.textContent.replace(/\s+/g, ' ').trim();
        if (ol && ol !== '== 옵션선택 ==' && ol !== '옵션선택') out.optionLabel = ol.slice(0, 120);
      }
    } catch(_){}
    try {
      var pills = document.querySelectorAll('.bj-ws-term-pill');
      if (pills && pills.length) {
        var list = [];
        Array.prototype.forEach.call(pills, function(p){
          var row = {};
          if (out.supplier) row.supplier = out.supplier;
          var pe = p.querySelector('.bj-ws-term-period');
          if (pe) {
            var pm = (pe.textContent || '').match(/(\d+)\s*개월/);
            if (pm) row.termMonths = parseInt(pm[1], 10);
          }
          var pr = p.querySelector('.bj-ws-term-price');
          if (pr) {
            var prt = (pr.textContent || '').replace(/[^\d]/g, '');
            if (prt) row.monthly = parseInt(prt, 10);
          }
          var pc = p.querySelector('.bj-ws-term-card-price');
          if (pc) {
            var pct = (pc.textContent || '').replace(/[^\d]/g, '');
            if (pct) row.cardDiscounted = parseInt(pct, 10);
          }
          if (row.termMonths || row.monthly) list.push(row);
        });
        if (list.length) out.listSnapshot = list.slice(0, 12);
      }
    } catch(_){}
    return Object.keys(out).length ? out : null;
  }

  function assignConsultant(contact){
    /* v0.5.72: admin2 실 endpoint 호출, mock fallback 폐기. timeout 18s + retry 1회.
       호스트 override: window.__bjConsultApiUrl
       v0.6.5: selection 스냅샷 첨부 — 백엔드 ConsultRequest.selection_snapshot에 저장 */
    var base = window.__bjConsultApiUrl || 'https://admin2-api.billyjo.co.kr';
    var prodId = (location.pathname.match(/prod_view\/(\d+)/) || [])[1] || null;
    var prodName = (document.querySelector('.prod_name b') || document.querySelector('.prod_name') || {}).textContent;
    var body = { productId: prodId, productName: prodName && prodName.trim() };
    if (contact && contact.name) body.customerName = contact.name;
    if (contact && contact.phone) body.customerPhone = contact.phone;
    if (contact && contact.minutes) {
      body.callbackMinutes = contact.minutes;
      body.customerMemo = ['웹사이트 상담신청', '상담 희망 시간대: ' + (contact.label || '')].join('\n');
    }
    var sel = collectConsultSelection();
    if (sel) body.selection = sel;
    bjConsultExtras(body);   // utm(광고 인구통계 코드) + 고객 페르소나 위저드 답변
    return _assignFetchOnce(base, body, 18000).catch(function(err){
      /* 1차 실패(주로 cold start 또는 일시 네트워크) → 1.5초 대기 후 재시도 — 두 번째는 더 짧은 timeout */
      return new Promise(function(resolve, reject){
        setTimeout(function(){
          _assignFetchOnce(base, body, 10000).then(resolve, reject);
        }, 1500);
      });
    });
  }

  function renderAssignError(modal, err){
    var msg = '잠시 후 다시 시도해 주세요.';
    if (err && err.status === 503) msg = '현재 통화 가능한 상담사가 없습니다. 잠시 후 다시 시도해 주세요.';
    modal.querySelector('.bj-consult-modal-body').innerHTML =
      '<div class="bj-consult-title" style="color:#b91c1c">⚠️ 연결 실패</div>' +
      '<div class="bj-consult-agent" style="color:#555;margin-top:10px">' + msg + '</div>' +
      '<a class="bj-consult-call-btn" href="tel:1577-9469" style="margin-top:16px;background:linear-gradient(135deg,#666,#888)">' +
        '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6.62 10.79c1.44 2.83 3.76 5.14 6.59 6.59l2.2-2.2c.27-.27.67-.36 1.02-.24 1.12.37 2.33.57 3.57.57.55 0 1 .45 1 1V20c0 .55-.45 1-1 1-9.39 0-17-7.61-17-17 0-.55.45-1 1-1h3.5c.55 0 1 .45 1 1 0 1.25.2 2.45.57 3.57.11.35.03.74-.25 1.02l-2.2 2.2z" fill="currentColor"/></svg>' +
        '<span class="bj-consult-call-phone">1577-9469</span>' +
        '<span class="bj-consult-call-cta">대표번호로 직접</span>' +
      '</a>';
  }
  function renderIsolatedTestLead(modal){
    modal.querySelector('.bj-consult-modal-body').innerHTML =
      '<div class="bj-consult-title bj-consult-title-ok">✓ 전환 테스트 완료</div>' +
      '<div class="bj-consult-agent" style="margin-top:10px">매체 전환은 기록했고 상담사 배정과 상부점 전송은 하지 않았습니다.</div>';
  }
  function renderConsultApply(modal){
    var slots = bjModalReserveSlots24h();
    var body = modal.querySelector('.bj-consult-modal-body');
    body.innerHTML =
      '<div class="bj-consult-title">상담 신청</div>' +
      '<div class="bj-consult-agent">성함과 휴대폰 번호를 입력한 뒤 바로 전화하거나 24시간 이내 통화 가능한 시간대를 예약하세요.</div>' +
      '<div class="bj-resv-label">이름</div>' +
      '<input type="text" class="bj-resv-name" placeholder="홍길동" maxlength="20" autocomplete="name">' +
      '<div class="bj-resv-label">휴대폰 번호</div>' +
      '<input type="tel" class="bj-resv-phone" placeholder="010-1234-5678" maxlength="13" inputmode="numeric" autocomplete="tel">' +
      '<button type="button" class="bj-resv-submit" data-now="1" disabled>번호를 입력해 주세요</button>' +
      '<div class="bj-resv-label" style="margin-top:16px">상담 예약</div>' +
      '<div class="bj-resv-mins">' +
        (slots.length ? slots.map(function(s, i){
          return '<button type="button" class="bj-resv-min" data-slot="' + i + '">' + escapeWidgetHtml(s.label) + '</button>';
        }).join('') : '<div class="bj-consult-status">24시간 이내 선택 가능한 상담 시간대가 없습니다.</div>') +
      '</div>' +
      '<button type="button" class="bj-resv-submit" data-reserve="1" disabled>시간대와 번호를 입력해 주세요</button>' +
      '<div class="bj-resv-err" style="display:none"></div>';

    var nameEl = body.querySelector('.bj-resv-name');
    var phoneEl = body.querySelector('.bj-resv-phone');
    var nowBtn = body.querySelector('[data-now]');
    var reserveBtn = body.querySelector('[data-reserve]');
    var errEl = body.querySelector('.bj-resv-err');
    var slotBtns = body.querySelectorAll('[data-slot]');
    var selectedSlot = null;

    function setBusy(label){
      nowBtn.disabled = true;
      reserveBtn.disabled = true;
      nowBtn.textContent = label;
      reserveBtn.textContent = label;
    }
    function phoneValue(){ return bjModalFormatPhone(phoneEl.value); }
    function nameValue(){ return String(nameEl && nameEl.value || '').trim(); }
    function update(){
      var okName = bjModalValidName(nameValue());
      var okPhone = bjModalValidPhone(phoneEl.value);
      nowBtn.disabled = !(okName && okPhone);
      reserveBtn.disabled = !(okName && okPhone && selectedSlot);
      nowBtn.textContent = okName && okPhone ? '지금 견적받기' : '이름과 번호를 입력해 주세요';
      reserveBtn.textContent = okName && okPhone && selectedSlot ? selectedSlot.label + ' 예약하기' : '시간대와 이름/번호를 입력해 주세요';
    }
    function submit(contact){
      errEl.style.display = 'none';
      setBusy('접수 중...');
      bjTrackJourney('phone_submit', {
        consult_channel: contact && contact.minutes ? 'reservation' : 'phone',
        callback_minutes: contact && contact.minutes
      });
      assignConsultant(contact).then(function(data){
        if (!modal.parentNode) return;
        if (data && data.status === 'deleted') {
          renderIsolatedTestLead(modal);
          return;
        }
        bjShowPersonaUpsell(modal, data, contact);
      }).catch(function(err){
        bjTrackJourney('lead_submit_error', {
          error_status: err && err.status,
          error_type: err && err.name || 'assign_failed'
        });
        if (!modal.parentNode) return;
        errEl.textContent = '접수에 실패했습니다. 잠시 후 다시 시도해 주세요.';
        errEl.style.display = 'block';
        update();
        if (err && err.status === 503) renderAssignError(modal, err);
      });
    }
    phoneEl.addEventListener('input', function(){
      phoneEl.value = bjModalFormatPhone(phoneEl.value);
      update();
    });
    if (nameEl) nameEl.addEventListener('input', update);
    Array.prototype.forEach.call(slotBtns, function(btn){
      btn.onclick = function(){
        Array.prototype.forEach.call(slotBtns, function(x){ x.classList.remove('on'); });
        btn.classList.add('on');
        selectedSlot = slots[parseInt(btn.getAttribute('data-slot'), 10)];
        update();
      };
    });
    nowBtn.onclick = function(){
      if (!bjModalValidName(nameValue()) || !bjModalValidPhone(phoneEl.value)) return;
      submit({ name: nameValue(), phone: phoneValue() });
    };
    reserveBtn.onclick = function(){
      if (!bjModalValidName(nameValue()) || !bjModalValidPhone(phoneEl.value) || !selectedSlot) return;
      submit({ name: nameValue(), phone: phoneValue(), minutes: selectedSlot.minutes, label: selectedSlot.label });
    };
    update();
  }
  /* v0.7.0: 모달 1단계 — [바로 상담] / [상담 예약] 2분기 카드. */
  function renderAssignedConsultant(modal, d){
    var body = modal.querySelector('.bj-consult-modal-body');
    body.innerHTML =
      '<div class="bj-consult-title bj-consult-title-ok">✓ 상담사 배정 완료</div>' +
      '<div class="bj-consult-agent">담당 <strong>' + escapeWidgetHtml(d.agentName || '빌리조 상담팀') + '</strong> · 코드 ' +
        '<span class="bj-consult-code-inline">' + escapeWidgetHtml(d.code || '0000') + '</span></div>' +
      '<div class="bj-choice-row">' +
        '<button type="button" class="bj-choice-card bj-choice-now" data-choice="now">' +
          '<div class="bj-choice-ic">📞</div>' +
          '<div class="bj-choice-ttl">바로 견적 문의</div>' +
          '<div class="bj-choice-sub">지금 통화 연결</div>' +
          '<div class="bj-choice-meta">1577-9469</div>' +
        '</button>' +
        '<button type="button" class="bj-choice-card bj-choice-resv" data-choice="resv">' +
          '<div class="bj-choice-ic">📅</div>' +
          '<div class="bj-choice-ttl">상담 예약</div>' +
          '<div class="bj-choice-sub">24시간 이내</div>' +
          '<div class="bj-choice-meta">상담사가 발신</div>' +
        '</button>' +
      '</div>' +
      '<div class="bj-consult-expires">쿠폰 유효시간 ' + Math.round((d.expiresAtMinutes || 1440) / 60) + '시간</div>';
    body.querySelector('[data-choice="now"]').onclick = function(){ renderImmediateCall(modal, d); };
    body.querySelector('[data-choice="resv"]').onclick = function(){ renderScheduleForm(modal, d); };
  }

  function _consultApiBase(){
    return window.__bjConsultApiUrl || 'https://admin2-api.billyjo.co.kr';
  }

  function _metaCatalogId(prodNo){
    prodNo = String(prodNo || '').trim();
    return /^\d+$/.test(prodNo) ? ('BJ-' + prodNo) : '';
  }

  function _catalogProductFromBody(body){
    var prodNo = body && body.productId;
    if (!prodNo && body && body.selection && body.selection.requestedProducts) {
      for (var i = 0; i < body.selection.requestedProducts.length; i++) {
        var p = body.selection.requestedProducts[i] || {};
        if (p.prodNo && p.prodNoConfidence !== 'ambiguous') { prodNo = p.prodNo; break; }
      }
    }
    var id = _metaCatalogId(prodNo);
    if (!id) return null;
    return {
      prodNo: String(prodNo),
      id: id,
      name: (body && body.productName) || '',
      price: body && body.selection && (body.selection.cardDiscountedPrice || body.selection.displayedMonthlyFee) || 0
    };
  }

  function _pushCatalogDataLayer(eventName, product, extra){
    if (!product || !product.id) return;
    var price = Number(product.price || 0) || 0;
    var payload = {
      event: eventName,
      content_ids: [product.id],
      content_type: 'product',
      contents: [{ id: product.id, quantity: 1 }],
      currency: 'KRW',
      product_id: product.prodNo,
      product_name: product.name || ''
    };
    if (price > 0) {
      payload.value = price;
      payload.contents[0].item_price = price;
    }
    if (eventName === 'view_item') payload.meta_event_name = 'ViewContent';
    if (extra) Object.keys(extra).forEach(function(k){ payload[k] = extra[k]; });
    window.dataLayer = window.dataLayer || [];
    window.dataLayer.push(payload);
  }
  function _pushLeadDataLayers(product, extra){
    extra = extra || {};
    var base = {};
    Object.keys(extra).forEach(function(k){ base[k] = extra[k]; });
    base.canonical_event = 'admin2_lead_created';
    base.ga_event_name = 'admin2_lead_created';
    base.conversion_audit_event = 'admin2_lead_created';
    base.lead_attribution_model = 'last_click_only';
    // Meta/매체 전환은 Admin2 서버 CAPI가 상담카드 생성 후 1회만 보낸다.
    // 브라우저 GTM은 감사/GA용 이벤트만 받게 해 픽셀 전환 수가 상담카드 수보다 커지는
    // 구조를 막는다.
    _pushCatalogDataLayer('bj_admin2_lead_created', product, base);
  }

  function _trackCatalogViewContent(){
    var isProdView = /\/prod_view\/\d+/.test(location.pathname || '');
    if (!isProdView || window.__bjMetaCatalogViewTracked) return;
    var prodNo = (location.pathname.match(/prod_view\/(\d+)/) || [])[1] || '';
    var id = _metaCatalogId(prodNo);
    if (!id) return;
    window.__bjMetaCatalogViewTracked = true;
    var nameEl = document.querySelector('.prod_name b') || document.querySelector('.prod_name');
    _pushCatalogDataLayer('view_item', {
      prodNo: prodNo,
      id: id,
      name: nameEl && nameEl.textContent ? nameEl.textContent.replace(/\s+/g, ' ').trim() : '',
      price: 0
    });
  }
  setTimeout(_trackCatalogViewContent, 0);

  function _beaconConsult(path, payload){
    var url = _consultApiBase() + path;
    var data = JSON.stringify(payload || {});
    try {
      if (navigator.sendBeacon) {
        var blob = new Blob([data], { type: 'application/json' });
        if (navigator.sendBeacon(url, blob)) return true;
      }
    } catch(_){}
    /* fallback — keepalive로 페이지 unload 안전 */
    try {
      fetch(url, { method: 'POST', headers: {'Content-Type':'application/json'}, body: data, keepalive: true });
    } catch(_){}
    return false;
  }

  /* v0.7.0: 모달 2단계 — 바로 상담 화면 (tel 버튼 + DTMF 코드 송출 + /dial beacon) */
  function renderImmediateCall(modal, d){
    var codeDigits = String(d.code || '0000').split('');
    var telLink = d.telLink || ('tel:' + String(d.phone || '').replace(/[^\d]/g,'') + ',,' + (d.code || ''));
    var card = d.consultantCard || {};
    var intro = card.bio || d.agentBio || '상담 가능한 조건과 견적을 바로 안내해 드립니다.';
    modal.querySelector('.bj-consult-modal-body').innerHTML =
      '<div class="bj-consult-title bj-consult-title-ok">' + escapeWidgetHtml(bjModalManagerLabel(d.agentName)) + '</div>' +
      '<div class="bj-consult-agent">' + escapeWidgetHtml(intro) + '</div>' +
      '<div class="bj-consult-code-label">쿠폰번호 <small>(만료 <span data-bj-coupon-countdown>24:00</span> 내 사용)</small></div>' +
      '<div class="bj-consult-code">' +
        codeDigits.map(function(n){ return '<span class="bj-consult-code-digit">' + n + '</span>'; }).join('') +
      '</div>' +
      '<a class="bj-consult-call-btn" href="' + escapeWidgetHtml(telLink) + '" data-tel="1">' +
        '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6.62 10.79c1.44 2.83 3.76 5.14 6.59 6.59l2.2-2.2c.27-.27.67-.36 1.02-.24 1.12.37 2.33.57 3.57.57.55 0 1 .45 1 1V20c0 .55-.45 1-1 1-9.39 0-17-7.61-17-17 0-.55.45-1 1-1h3.5c.55 0 1 .45 1 1 0 1.25.2 2.45.57 3.57.11.35.03.74-.25 1.02l-2.2 2.2z" fill="currentColor"/></svg>' +
        '<span class="bj-consult-call-phone">' + escapeWidgetHtml(d.phone || '') + '</span>' +
        '<span class="bj-consult-call-cta">바로 견적 문의하기</span>' +
      '</a>' +
      '<button type="button" class="bj-resv-submit" data-reserve-after-code="1">상담 예약</button>' +
      '<div class="bj-consult-expires">쿠폰 유효시간 ' + Math.round((d.expiresAtMinutes || 1440) / 60) + '시간</div>';
    /* 통화 버튼 클릭 시 beacon — page unload(tel:) 전에도 안전 */
    modal.querySelector('[data-tel]').addEventListener('click', function(){
      bjTrackJourney('quote_call_click', {
        request_id: d.requestId,
        event_id: d.requestId ? ('billyjo_call_' + d.requestId) : undefined
      });
      _beaconConsult('/v1/consult/dial', { code: d.code, requestId: d.requestId });
    });
    modal.querySelector('[data-reserve-after-code]').onclick = function(){ renderScheduleForm(modal, d); };
    bjModalStartCouponCountdown(modal, d.expiresAtMinutes || 1440);
  }

  /* v0.7.0: 모달 2단계 — 상담 예약 화면 (시간 + 폰번호 입력) */
  function renderScheduleForm(modal, d){
    var slots = bjModalReserveSlots24h();
    modal.querySelector('.bj-consult-modal-body').innerHTML =
      '<button type="button" class="bj-back-btn" data-back="1">← 다시 선택</button>' +
      '<div class="bj-consult-title">📅 상담 예약</div>' +
      '<div class="bj-consult-agent">담당 <strong>' + escapeWidgetHtml(d.agentName || '빌리조 상담팀') + '</strong>님이 약속 시각에 발신해 드립니다</div>' +
      '<div class="bj-resv-label">24시간 이내 통화 가능한 시간대</div>' +
      '<div class="bj-resv-mins">' +
        (slots.length ? slots.map(function(s, i){
          return '<button type="button" class="bj-resv-min" data-slot="' + i + '">' + escapeWidgetHtml(s.label) + '</button>';
        }).join('') : '<div class="bj-consult-status">24시간 이내 선택 가능한 상담 시간대가 없습니다.</div>') +
      '</div>' +
      '<div class="bj-resv-label">콜백 받을 번호</div>' +
      '<input type="tel" class="bj-resv-phone" placeholder="010-1234-5678" maxlength="13" inputmode="numeric" autocomplete="tel">' +
      '<button type="button" class="bj-resv-submit" disabled>시간과 번호를 입력해 주세요</button>' +
      '<div class="bj-resv-err" style="display:none"></div>';

    var minBtns = modal.querySelectorAll('.bj-resv-min');
    var phoneEl = modal.querySelector('.bj-resv-phone');
    var submit = modal.querySelector('.bj-resv-submit');
    var errEl = modal.querySelector('.bj-resv-err');
    var state = { minutes: null, phone: '', label: '' };

    function fmtPhone(v){
      var digits = String(v || '').replace(/\D/g, '').slice(0, 11);
      if (digits.length < 4) return digits;
      if (digits.length < 8) return digits.slice(0,3) + '-' + digits.slice(3);
      return digits.slice(0,3) + '-' + digits.slice(3,7) + '-' + digits.slice(7);
    }
    function updateSubmit(){
      var phoneOk = /^010-?\d{4}-?\d{4}$/.test(state.phone.replace(/\s/g,''));
      var ok = state.minutes && phoneOk;
      submit.disabled = !ok;
      if (ok) {
        submit.textContent = state.label + '에 콜백 받기';
      } else if (!state.minutes) {
        submit.textContent = '시간을 선택해 주세요';
      } else {
        submit.textContent = '010-XXXX-XXXX 형식으로 입력';
      }
    }
    Array.prototype.forEach.call(minBtns, function(b){
      b.onclick = function(){
        Array.prototype.forEach.call(minBtns, function(x){ x.classList.remove('on'); });
        b.classList.add('on');
        var slot = slots[parseInt(b.getAttribute('data-slot'), 10)];
        state.minutes = slot && slot.minutes;
        state.label = slot && slot.label || '';
        updateSubmit();
      };
    });
    phoneEl.addEventListener('input', function(){
      phoneEl.value = fmtPhone(phoneEl.value);
      state.phone = phoneEl.value;
      updateSubmit();
    });
    modal.querySelector('[data-back]').onclick = function(){ renderAssignedConsultant(modal, d); };
    submit.onclick = function(){
      submit.disabled = true;
      submit.textContent = '예약 중…';
      errEl.style.display = 'none';
      fetch(_consultApiBase() + '/v1/consult/schedule', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          code: d.code,
          requestId: d.requestId,
          minutes: state.minutes,
          customerPhone: state.phone,
        }),
      })
      .then(function(r){ return r.json().then(function(j){ return { ok: r.ok, json: j }; }); })
      .then(function(res){
        if (!res.ok) {
          var msg = (res.json && res.json.detail && res.json.detail.message) || '예약에 실패했습니다. 잠시 후 다시 시도해 주세요.';
          bjTrackJourney('lead_submit_error', {
            request_id: d.requestId,
            error_type: 'schedule_failed',
            error_message_code: res.json && res.json.detail && res.json.detail.code
          });
          errEl.textContent = msg;
          errEl.style.display = 'block';
          submit.disabled = false;
          updateSubmit();
          return;
        }
        bjTrackJourney('consult_scheduled', {
          request_id: d.requestId,
          event_id: d.requestId ? ('billyjo_schedule_' + d.requestId) : undefined,
          callback_minutes: state.minutes
        });
        renderScheduleConfirm(modal, d, state, res.json.data && res.json.data.scheduledAt);
      })
      .catch(function(){
        bjTrackJourney('lead_submit_error', {
          request_id: d.requestId,
          error_type: 'schedule_network_error'
        });
        errEl.textContent = '네트워크 오류로 예약에 실패했습니다.';
        errEl.style.display = 'block';
        submit.disabled = false;
        updateSubmit();
      });
    };
  }

  function renderScheduleConfirm(modal, d, state, scheduledAtIso){
    var when = scheduledAtIso ? new Date(scheduledAtIso) : new Date(Date.now() + state.minutes * 60000);
    var hh = String(when.getHours()).padStart(2,'0');
    var mm = String(when.getMinutes()).padStart(2,'0');
    var whenLabel = state && state.label ? state.label : (hh + ':' + mm);
    modal.querySelector('.bj-consult-modal-body').innerHTML =
      '<div class="bj-consult-title bj-consult-title-ok">✓ 예약 완료</div>' +
      '<div class="bj-resv-confirm">' +
        '<div class="bj-resv-when">' + escapeWidgetHtml(whenLabel) + '에 콜백</div>' +
        '<div class="bj-resv-to">' + escapeWidgetHtml(state.phone) + '로</div>' +
      '</div>' +
      '<div class="bj-consult-agent"><strong>' + escapeWidgetHtml(d.agentName || '상담사') + '</strong>님이 정확한 시간에 발신해 드립니다.</div>' +
      '<div class="bj-consult-code-card">' +
        '<div class="bj-consult-code-label">쿠폰번호 <small>(만료 <span data-bj-coupon-countdown>24:00</span> 내 사용)</small></div>' +
        '<div class="bj-consult-code">' + escapeWidgetHtml(d.code || '0000') + '</div>' +
      '</div>' +
      '<div class="bj-consult-instructions">페이지를 닫으셔도 콜백은 진행됩니다</div>';
    bjModalStartCouponCountdown(modal, d.expiresAtMinutes || 1440);
  }

  function enhanceBottomBar(){
    var wrapper = document.querySelector('.prod_view_bot.card.mt40');
    if (!wrapper) return;

    /* v0.5.34: forceFixedStyle은 1회만 호출 — 매 runAll 호출 시 cssText에 누적되는 문제 차단 */
    if (!wrapper.dataset.bjFixedStyled) {
      forceFixedStyle(wrapper);
      wrapper.dataset.bjFixedStyled = '1';
    }

    /* v0.5.14: bb-inner가 늦게 들어왔는데 우리 fallback이 이미 있으면 fallback 제거 후 격상 시도 */
    var currBbInner = wrapper.querySelector('.bb-inner');
    if (wrapper.dataset.bjBarEnhanced) {
      if (currBbInner && !currBbInner.classList.contains('bj-bb-inner-merged')) {
        var oldFallback = wrapper.querySelector('.bj-bar-fallback');
        if (oldFallback) oldFallback.remove();
        wrapper.dataset.bjBarEnhanced = '';  /* 재실행 허용 */
      } else {
        return;  /* 이미 격상 완료 */
      }
    }
    /* v0.5.34: 무조건 'bj-bar-expanded' add는 가드 안으로 — 매 runAll 호출 시
       사용자가 collapsed로 토글한 직후 expanded class를 강제 추가하면 두 class 공존 →
       CSS cascade로 collapsed(뒤에 정의)가 이김 → "펼침 안 됨" 증상. 첫 실행 시만 default. */

    /* v0.5.5: 위젯 안 .rantal_wrap·.card__tit·.card_sale 등 중복 콘텐츠는 CSS로 숨김 처리됨.
       남는 표시 요소: 핸들(제품명+가격) + bb-inner(약정 pill + 3버튼) */
    var bbInner = wrapper.querySelector('.bb-inner');
    var prodName, priceEl, firstMonthPill;
    if (bbInner) {
      prodName = bbInner.querySelector('.bb-product-name');
      firstMonthPill = bbInner.querySelector('.bb-month-pill .bb-month-price');
      priceEl  = bbInner.querySelector('.bb-price') || firstMonthPill;
    }
    /* fallback — .rantal_wrap 안 .month_box (네이티브 렌탈사 카드)에서 첫 가격 추출 */
    if (!priceEl) {
      var nativeMonth = wrapper.querySelector('.rantal_wrap .month_box .fz16');
      if (nativeMonth) priceEl = nativeMonth;
    }
    /* fallback — .rantal_wrap 안 첫 .name (렌탈사명) → 핸들에는 사용 안 함, 제품명은 상단 .prod_name */
    /* v0.5.4: 핸들 텍스트는 brand prefix("세스코 - ", "쿠쿠 - ", "세스코 " 등) 제거하여 모델명만 노출 */
    var rawName = (prodName && prodName.textContent.trim()) ||
                  (document.querySelector('.prod_name b') && document.querySelector('.prod_name b').textContent.trim()) ||
                  '렌탈 신청';
    var KNOWN_BRANDS = /^(세스코|코웨이|쿠쿠|SK매직|sk매직|LG|LG전자|삼성|삼성전자|위닉스|루헨스|쿠첸|바디프랜드|보람피플|BS렌탈|BS ON|현대렌탈서비스|위덱|위더스렌탈|자이글|렌타나|스마트렌탈|지니원|코지마|드롱기|유라|일렉트로룩스|인켈|로보락|파나소닉|기아|현대|KT)\s*[-·]?\s*/;
    var nameText = rawName.replace(KNOWN_BRANDS, '').trim() || rawName;
    var priceText = (priceEl && priceEl.textContent.trim()) ||
                    (document.querySelector('.top_min_price b') && '월 ' + document.querySelector('.top_min_price b').textContent.trim() + '원') ||
                    '';

    /* v0.5.8: 핸들 = 가격만 (제품명 제거 — 사용자가 어떤 제품인지 이미 알고 있음).
       BEST 라벨 + 가격 + 토글 chevron만. */
    var handle = document.createElement('div');
    handle.className = 'bj-bar-handle';
    handle.setAttribute('role', 'button');
    handle.setAttribute('aria-label', '렌탈 신청 영역 펼치기/접기');
    handle.setAttribute('tabindex', '0');
    handle.innerHTML =
      '<div class="bj-bar-handle-text">' +
        (priceText ? '<span class="bj-bar-handle-price">' + priceText + '</span>' : '<span class="bj-bar-handle-price">렌탈 신청</span>') +
      '</div>' +
      '<button type="button" class="bj-bar-handle-toggle" aria-label="펼치기/접기">' +
        '<span class="bj-bar-chevron">▾</span>' +
      '</button>';

    /* v0.5.4: bb-inner 내부 중복 요소 숨김 — 핸들이 이미 표시.
       - .bb-product-name: 핸들의 name과 중복
       - .bb-right-bottom: "월 렌탈료 -" 라벨, 핸들의 price와 중복 (가격은 펼침 시 .bb-months에서 약정별 표시)
       남는 요소: .bb-months (약정별 pill — 펼침 시 메인 콘텐츠) + .bb-right-top (버튼 3개) */
    if (bbInner) {
      var pn = bbInner.querySelector('.bb-product-name');
      if (pn) pn.style.setProperty('display', 'none', 'important');
      var rb = bbInner.querySelector('.bb-right-bottom');
      if (rb) rb.style.setProperty('display', 'none', 'important');
      /* bb-inner 자체를 단일 column flex로 — 약정 pill 윗줄, 버튼 행 아랫줄 */
      bbInner.classList.add('bj-bb-inner-merged');
    }

    function toggle(){
      var collapsed = wrapper.classList.toggle('bj-bar-collapsed');
      wrapper.classList.toggle('bj-bar-expanded', !collapsed);
    }
    /* v0.5.28: click 핸들러 제거 — setupHandleDragGesture의 mouseup/touchend 탭 분기가
       이미 toggle을 호출함. 두 핸들러 동시 등록 시 사용자 클릭마다 두 번 토글되어
       원래 상태로 되돌아옴 → "펼침 버튼이 안 보임" 버그. keydown만 유지. */
    handle.addEventListener('keydown', function(e){
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); toggle(); }
    });
    /* v0.5.14: 핸들 중복 방지 — 이미 있으면 새것으로 교체 (재실행 케이스) */
    var existingHandle = wrapper.querySelector(':scope > .bj-bar-handle');
    if (existingHandle) existingHandle.remove();
    wrapper.insertBefore(handle, wrapper.firstChild);

    /* v0.4.0: SVG 아이콘 */
    var SVG_GIFT = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20 6h-2.18c.11-.31.18-.65.18-1 0-1.66-1.34-3-3-3-1.05 0-1.96.54-2.5 1.35l-.5.67-.5-.68C10.96 2.54 10.05 2 9 2 7.34 2 6 3.34 6 5c0 .35.07.69.18 1H4c-1.11 0-1.99.89-1.99 2L2 19c0 1.11.89 2 2 2h16c1.11 0 2-.89 2-2V8c0-1.11-.89-2-2-2zm-5-2c.55 0 1 .45 1 1s-.45 1-1 1-1-.45-1-1 .45-1 1-1zM9 4c.55 0 1 .45 1 1s-.45 1-1 1-1-.45-1-1 .45-1 1-1zm11 15H4v-2h16v2zm0-5H4V8h5.08L7 10.83 8.62 12 11 8.76l1-1.36 1 1.36L15.38 12 17 10.83 14.92 8H20v6z"/></svg>';
    /* v0.5.43: 상담신청 아이콘 — 채팅 말풍선 → 전화 수화기 (Material 'phone' icon).
       사용자 요청: 상담은 전화 통화로 진행되므로 직관적 phone 아이콘이 적절. */
    var SVG_PHONE = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6.62 10.79c1.44 2.83 3.76 5.14 6.59 6.59l2.2-2.2c.27-.27.67-.36 1.02-.24 1.12.37 2.33.57 3.57.57.55 0 1 .45 1 1V20c0 .55-.45 1-1 1-9.39 0-17-7.61-17-17 0-.55.45-1 1-1h3.5c.55 0 1 .45 1 1 0 1.25.2 2.45.57 3.57.11.35.03.74-.25 1.02l-2.2 2.2z"/></svg>';
    var SVG_CART = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 18c-1.1 0-1.99.9-1.99 2S5.9 22 7 22s2-.9 2-2-.9-2-2-2zM1 2v2h2l3.6 7.59-1.35 2.45c-.16.28-.25.61-.25.96 0 1.1.9 2 2 2h12v-2H7.42c-.14 0-.25-.11-.25-.25l.03-.12L8.1 13h7.45c.75 0 1.41-.41 1.75-1.03L21.7 4H5.21l-.94-2H1zm16 16c-1.1 0-1.99.9-1.99 2s.89 2 1.99 2 2-.9 2-2-.9-2-2-2z"/></svg>';
    function continueRentOrder(){
      if (typeof window.shoporder === 'function') window.shoporder('rent');
      else window.location.href = '/html/dh/counsel';
    }
    function openDirectOfferThenRent(e){
      if (typeof window.__bjDirectOfferOpen === 'function' && window.__bjDirectOfferOpen(continueRentOrder)) {
        if (e) {
          e.preventDefault();
          e.stopPropagation();
          if (e.stopImmediatePropagation) e.stopImmediatePropagation();
        }
        return true;
      }
      return false;
    }

    // 버튼 격상 또는 fallback 생성
    if (bbInner) {
      var rentBtn = bbInner.querySelector('.bb-btn-rent');
      if (rentBtn) {
        rentBtn.classList.add('bj-btn-rent-gift');
        rentBtn.innerHTML = SVG_GIFT + '렌탈+사은품 신청';
        if (!rentBtn.getAttribute('data-bj-do-wired')) {
          rentBtn.setAttribute('data-bj-do-wired', '1');
          rentBtn.addEventListener('click', openDirectOfferThenRent, true);
        }
      }
      var rightTop = bbInner.querySelector('.bb-right-top');
      if (rightTop) {
        /* v0.5.0: 3버튼 보장 — 장바구니가 .bb-left에 따로 있거나 누락된 경우 rightTop으로 이동/생성 */
        var existingCart = bbInner.querySelector('.bb-btn-cart');
        var cartInRightTop = rightTop.querySelector('.bb-btn-cart');
        if (!cartInRightTop) {
          var cartBtn;
          if (existingCart) {
            /* .bb-left 등 다른 위치의 cart 버튼을 rightTop 맨 앞으로 이동 (단일 버튼 영역으로 통합) */
            cartBtn = existingCart;
          } else {
            /* 어디에도 없으면 생성 */
            cartBtn = document.createElement('button');
            cartBtn.type = 'button';
            cartBtn.className = 'bb-btn bb-btn-cart';
            cartBtn.addEventListener('click', function(){
              if (typeof window.shoporder === 'function') window.shoporder('cart');
              else window.location.href = '/html/dh_order/shop_cart';
            });
          }
          cartBtn.innerHTML = SVG_CART + '견적비교 담기';
          rightTop.insertBefore(cartBtn, rightTop.firstChild);
        }
        /* 상담신청 — 중복 방지 */
        if (!rightTop.querySelector('.bj-btn-consult')) {
          var consult = document.createElement('button');
          consult.type = 'button';
          consult.className = 'bb-btn bj-btn-consult';
          consult.innerHTML = SVG_PHONE + '상담신청';
          consult.addEventListener('click', openConsultModal);
          rightTop.appendChild(consult);
        }
      }
    } else {
      /* v0.4.0: .bb-inner 없을 때 fallback 박스 생성 */
      var fb = document.createElement('div');
      fb.className = 'bj-bar-fallback';
      fb.innerHTML =
        '<div class="bj-fb-selector"></div>' +  /* v0.5.6: 렌탈사·약정 selector mount */
        '<div class="bj-fb-btns">' +
          '<button type="button" class="bb-btn bb-btn-cart bj-fb-cart">' + SVG_CART + '견적비교 담기</button>' +
          '<button type="button" class="bb-btn bb-btn-rent bj-btn-rent-gift bj-fb-rent">' + SVG_GIFT + '렌탈+사은품 신청</button>' +
          '<button type="button" class="bb-btn bj-btn-consult bj-fb-consult">' + SVG_PHONE + '상담신청</button>' +
        '</div>';
      wrapper.appendChild(fb);

      fb.querySelector('.bj-fb-cart').addEventListener('click', function(){
        if (typeof window.shoporder === 'function') window.shoporder('cart');
        else window.location.href = '/html/dh_order/shop_cart';
      });
      fb.querySelector('.bj-fb-rent').addEventListener('click', function(){
        if (!openDirectOfferThenRent()) continueRentOrder();
      });
      fb.querySelector('.bj-fb-consult').addEventListener('click', openConsultModal);
    }

    /* v0.5.6: 렌탈사·약정 selector — 위젯에 컴팩트 UI 빌드.
       underlying .rantal_wrap > li 데이터를 스캔하여 [렌탈사 탭] + [약정 pill] 렌더.
       클릭 시: (1) underlying .month_box.layer_price 실제 클릭 트리거 (가격/주문 데이터 동기화)
                (2) 핸들 가격 + 위젯 가격 표시 갱신 */
    buildWidgetSelector(wrapper, handle);

    /* v0.5.15: 옵션 select (.bb-option-select) 처리 — 핸들에 미러링 + 펼친 영역 스타일 */
    syncOptionSelectToHandle(wrapper, handle);

    /* v0.5.15: wrapper 외부에 떠 있는 .bb-inner는 강제 숨김 (이중 노출 방지) */
    document.querySelectorAll('.bb-inner').forEach(function(inner){
      if (!wrapper.contains(inner)) {
        inner.style.setProperty('display', 'none', 'important');
        inner.setAttribute('data-bj-extra-hidden', '1');
      }
    });

    wrapper.dataset.bjBarEnhanced = '1';
    /* v0.5.72: 위젯 enhance 완료 시 admin2 warmup ping (cold start 회피) */
    try { warmupAdmin2(); } catch(_){}
  }

  /* v0.5.15+v0.5.17: 옵션 select 처리 — 핸들 옆 chip 미러링 + 위젯에 select 노출.
     selector: .bb-option-select (빌리조 동적 생성) + .option_select (페이지 원본)
     wrapper 안에 없으면 페이지 내 visible select를 위젯에 클론 후 양방향 sync. */
  function syncOptionSelectToHandle(wrapper, handle){
    /* v0.5.28: 가드를 .bj-option-clone 한정으로 좁힘 — 빌리조의 .bb-option-select가
       .bb-inner 안에 hidden/압축 상태로 있을 수 있어, 그것을 "이미 있다"고 판단하면
       사용자 가시 박스가 만들어지지 않음. 우리 자체 clone(.bj-option-clone)만 신뢰. */
    var select = wrapper.querySelector('.bj-option-clone');
    if (!select) {
      /* v0.5.35: wrapper.contains() 가드 폐기 — 18055 등 페이지에서 native select가
         wrapper(.prod_view_bot.card.mt40) 안의 .rantal_wrap > .option__wrap에 위치.
         이전 가드는 그 native select도 skip해서 orig=null → 옵션 박스 안 만들어짐.
         우리가 만든 .bj-option-clone만 skip하도록 좁힘. */
      var allSelects = document.querySelectorAll('.option_select, .bb-option-select');
      var orig = null;
      for (var i = 0; i < allSelects.length; i++) {
        var s = allSelects[i];
        if (s.classList && s.classList.contains('bj-option-clone')) continue;
        /* 빌리조 원본 sticky 위젯 안 (.prod_fix_wrap) select는 v0.5.11에서 숨겼지만 값/이벤트는 정상 — skip */
        if (s.closest && s.closest('.prod_fix_wrap')) continue;
        if (s.options && s.options.length > 1) { orig = s; break; }
      }
      if (!orig) return;
      /* 클론 + 위젯 안 위치에 삽입 */
      var cloneSelect = orig.cloneNode(true);
      cloneSelect.classList.add('bb-option-select', 'bj-option-clone');
      cloneSelect.removeAttribute('onchange');
      cloneSelect.value = orig.value;
      /* v0.5.32: 클릭 동작 강화 — wrapper z-index:99999 환경에서도 native select dropdown
         정상 동작 보장. disabled 속성·인라인 pointer-events:none 등 클론에 따라온 잠재 차단 해제. */
      cloneSelect.removeAttribute('disabled');
      cloneSelect.disabled = false;
      cloneSelect.style.cssText = 'pointer-events:auto !important; cursor:pointer !important; ' +
        'position:relative !important; z-index:2 !important; ' +
        'opacity:1 !important; visibility:visible !important; display:block !important;';
      /* 양방향 sync */
      cloneSelect.addEventListener('change', function(){
        orig.value = cloneSelect.value;
        try { orig.dispatchEvent(new Event('change', { bubbles: true })); } catch(_){}
        /* 빌리조 onchange="option_selec(this.value)" 직접 호출 fallback */
        if (typeof window.option_selec === 'function') {
          try { window.option_selec(cloneSelect.value); } catch(_){}
        }
      });
      orig.addEventListener('change', function(){
        if (cloneSelect.value !== orig.value) {
          cloneSelect.value = orig.value;
          try { cloneSelect.dispatchEvent(new Event('change', { bubbles: true })); } catch(_){}
        }
      });
      /* v0.5.25: 삽입 위치 — 라벨 + select wrapper 박스로 감싸 명확히 노출 */
      var optBox = document.createElement('div');
      optBox.className = 'bj-fb-option-box';
      /* select의 첫 option ("옵션을 선택해주세요.") 텍스트로 라벨 추론 */
      var labelText = '옵션 선택';
      /* 빌리조 페이지에서 select 가까이 "색상" 등 th 라벨 찾기 */
      var nearTh = orig.closest('tr') && orig.closest('tr').querySelector('th');
      if (nearTh && nearTh.textContent.trim()) {
        labelText = nearTh.textContent.trim();
      } else {
        /* 페이지 .prod_table_wrap에서 색상 td 옆 th 찾기 시도 */
        var ths = document.querySelectorAll('.prod_table th');
        for (var ti = 0; ti < ths.length; ti++) {
          if (/색상|컬러|옵션|타입|용량|사이즈/.test(ths[ti].textContent)) {
            labelText = ths[ti].textContent.trim(); break;
          }
        }
      }
      /* v0.5.63: 옵션 값이 색상명이면 nearTh 라벨('타입' 등) 무시하고 '색상'으로 강제.
         빌리조 페이지의 nearTh는 보통 '타입'·'옵션'으로 일반화돼 있어 실제 값(색상)과 불일치. */
      var optTexts = Array.from(orig.options).filter(function(o){ return o.value !== ''; }).map(function(o){ return o.textContent; });
      if (optTexts.length > 0) {
        var COLOR_KEYWORDS = /화이트|블랙|그레이|그레이스|실버|골드|베이지|브라운|핑크|블루|그린|레드|네이비|아이보리|크림|챠콜|차콜|민트|라벤더|로즈|샤페|아쿠아|투명|오트밀|피치|머스타드|silver|gold|black|white|gray|grey|brown|pink|blue|green|red|navy|beige|ivory|cream/i;
        var colorMatchCount = optTexts.filter(function(t){ return COLOR_KEYWORDS.test(t); }).length;
        if (colorMatchCount / optTexts.length >= 0.5) {
          labelText = '색상';
        }
      }
      var label = document.createElement('div');
      label.className = 'bj-fb-option-label';
      label.textContent = labelText + ' 선택';
      optBox.appendChild(label);
      optBox.appendChild(cloneSelect);

      /* v0.5.31: 삽입 위치 일원화 — 항상 handle 바로 다음 (wrapper 최상단의 visible 영역).
         이전 .bb-inner 앞 분기는 .bb-inner가 wrapper 외부에 있는 케이스에서 동작 안 함.
         handle 다음으로 통일하면 어떤 페이지 변종이든 가시 영역에 위치.
         + inline style로 display/visibility 강제 — CSS 충돌 안전망. */
      optBox.style.cssText = 'visibility:visible !important; opacity:1 !important;';
      var handleEl = wrapper.querySelector(':scope > .bj-bar-handle');
      if (handleEl) {
        wrapper.insertBefore(optBox, handleEl.nextSibling);
      } else {
        /* 핸들이 아직 없는 극단 케이스 — fallback 처리 */
        var fb = wrapper.querySelector('.bj-bar-fallback');
        var btns = fb && fb.querySelector('.bj-fb-btns');
        if (btns) fb.insertBefore(optBox, btns);
        else wrapper.insertBefore(optBox, wrapper.firstChild);
      }
      select = cloneSelect;
    }
    var handleText = handle.querySelector('.bj-bar-handle-text');
    if (!handleText) return;
    /* 핸들 안 옵션 칩 ensure */
    var chip = handleText.querySelector('.bj-bar-handle-option');
    if (!chip) {
      chip = document.createElement('span');
      chip.className = 'bj-bar-handle-option';
      chip.setAttribute('role', 'button');
      chip.setAttribute('tabindex', '0');
      chip.setAttribute('aria-label', '옵션 선택');
      /* v0.5.46: chip 위치 — handleText의 마지막 자식 (price 우측). 이전엔 firstChild. */
      handleText.appendChild(chip);
      /* 칩 클릭 시 위젯 펼침 + select 포커스 */
      chip.addEventListener('click', function(e){
        e.stopPropagation();
        wrapper.classList.remove('bj-bar-collapsed');
        wrapper.classList.add('bj-bar-expanded');
        setTimeout(function(){ select.focus(); }, 220);
      });
      chip.addEventListener('keydown', function(e){
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          chip.click();
        }
      });
    } else if (chip !== handleText.lastElementChild) {
      /* v0.5.46: 이전 버전에서 firstChild로 삽입된 chip이 남아있으면 우측으로 재배치 */
      handleText.appendChild(chip);
    }
    function refreshChip(){
      var v = select.value;
      var label = v || (select.options[0] ? select.options[0].textContent : '옵션 선택');
      chip.textContent = v ? v : '옵션 선택';
      chip.classList.toggle('is-empty', !v);
    }
    refreshChip();
    /* 중복 등록 방지 */
    if (!select.dataset.bjOptionBound) {
      select.addEventListener('change', refreshChip);
      select.dataset.bjOptionBound = '1';
    }
    /* v0.5.18: 옵션 ≤4개면 select를 가로 버튼 그룹으로 대체. 5개+ 또는 옵션 길이가 길면 select 유지 */
    buildOptionButtonGroup(wrapper, select, refreshChip);
  }

  /* v0.5.33: 옵션을 항상 버튼 그룹으로 렌더 — 옵션 개수·라벨 길이 제한 폐기.
     native select가 fixed wrapper + z-index 환경에서 클릭이 안 되는 케이스(특히 iOS Safari)를
     원천 해결. 라벨은 짧게 표시(접두어/모델코드 제거), 가로 1행 스크롤로 무제한 옵션 수용.
     select는 hide하되 DOM에 유지(빌리조 onchange 동기화용 ground-truth). */
  function shortenOptionLabel(text){
    text = String(text || '').trim();
    /* 후미 모델코드 제거: " WB", " AS", " CB" 등 (공백 + 영문 2-4자) */
    text = text.replace(/\s+[A-Z]{2,4}\s*$/, '');
    /* 흔한 접두어 제거 — 색상명/사이즈 핵심만 노출 */
    text = text.replace(/^(솔리드|메탈릭|메탈|매트|글로시|펄|유광|무광|하이드로|프리미엄|디럭스|스탠다드|일반|기본|컬러)\s*/, '');
    return text || '옵션';
  }
  function buildOptionButtonGroup(wrapper, select, refreshChip){
    if (!select || select.dataset.bjOptionGroupBuilt) return;
    var realOpts = Array.from(select.options).filter(function(o){ return o.value !== ''; });
    if (realOpts.length === 0) return;
    var group = document.createElement('div');
    group.className = 'bj-option-buttons';
    group.setAttribute('role', 'radiogroup');
    group.setAttribute('aria-label', '옵션 선택');
    realOpts.forEach(function(opt){
      var btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'bj-option-btn';
      btn.dataset.value = opt.value;
      btn.setAttribute('role', 'radio');
      var fullLabel = opt.textContent.trim();
      btn.textContent = shortenOptionLabel(fullLabel);
      btn.title = fullLabel; /* hover tooltip — 전체 옵션명 */
      if (select.value === opt.value) btn.classList.add('active');
      btn.addEventListener('click', function(e){
        e.preventDefault();
        e.stopPropagation();
        select.value = opt.value;
        /* cloneSelect의 change 핸들러가 orig.value + window.option_selec 자동 호출 */
        try { select.dispatchEvent(new Event('change', { bubbles: true })); } catch(_){}
        refreshGroup();
      });
      group.appendChild(btn);
    });
    function refreshGroup(){
      Array.from(group.children).forEach(function(b){
        b.classList.toggle('active', b.dataset.value === select.value);
      });
    }
    select.parentNode.insertBefore(group, select);
    select.classList.add('bj-option-select-replaced');
    /* v0.5.33: select 자체는 hide (버튼이 ground-truth UI). 빌리조 sync용으로 DOM 유지 */
    select.style.setProperty('display', 'none', 'important');
    select.addEventListener('change', refreshGroup);
    select.dataset.bjOptionGroupBuilt = '1';
  }

  /* v0.5.6: 위젯 내 렌탈사·약정 selector 빌드 */
  function buildWidgetSelector(wrapper, handle){
    var lis = Array.from(wrapper.querySelectorAll('.rantal_wrap > li'));
    if (lis.length === 0) return;

    /* 데이터 수집 */
    function digits(s){ return parseInt(String(s||'').replace(/[^\d]/g,''),10) || 0; }
    var suppliers = lis.map(function(li){
      var nameEl = li.querySelector('.m_ver_txt .name, .txt .name');
      var boxes = Array.from(li.querySelectorAll('.month_box'));
      var terms = boxes.map(function(b){
        var price = b.dataset.price || ((b.querySelector('.fz16')||{}).textContent || '').replace(/[^\d,]/g,'');
        var hasCardPrice = b.hasAttribute('data-dcprice') && String(b.dataset.card_dis || '').trim() !== 'N';
        var dcprice = b.dataset.dcprice || '0';  /* 카드할인 적용 후 금액 (0원도 유효) */
        var cardDis = b.dataset.card_dis || '0';  /* 카드할인 액수 */
        var priceNum = digits(price);
        var dcNum = digits(dcprice);
        var cardDisNum = digits(cardDis);
        /* 최종 월 부담액: 명시적 dcprice가 있으면 0원도 그대로 쓴다. */
        var effective = hasCardPrice ? dcNum :
                        (cardDisNum > 0 && cardDisNum < priceNum) ? (priceNum - cardDisNum) :
                        priceNum;
        return {
          el: b,
          month: b.dataset.month || (b.querySelector('.fz14')||{}).textContent || '',
          monthKey: b.dataset.month_key,
          price: price,
          priceNum: priceNum,
          dcprice: dcprice,
          dcNum: dcNum,
          cardDis: cardDis,
          cardDisNum: cardDisNum,
          hasCardPrice: hasCardPrice,
          effective: effective,    /* 가성비 비교의 기준 — 카드할인 적용 후 월 부담액 */
          supname: b.dataset.supname,
          supcode: b.dataset.supcode,
        };
      });
      return {
        li: li,
        name: nameEl ? nameEl.textContent.trim() : (terms[0] && terms[0].supname) || '렌탈사',
        terms: terms,
      };
    }).filter(function(s){ return s.terms.length > 0; });
    if (suppliers.length === 0) return;

    /* v0.5.70: LPT signature에서 "타사보상" 약정 행 추출해 각 supplier의 terms에 추가.
       정수기 native .month_box에 타사보상 옵션이 누락된 케이스 보강 — 약정 pill 풀세트 제공.
       매칭 규칙: LPT sig의 service(예: '방문관리')와 supplier.name 부분 일치 시 해당 sup에 합류,
       그 외는 첫 supplier에 합류 (single-sup 케이스 robust). */
    try {
      var lptEl = document.querySelector('[data-bj-lpt-signature]');
      var sig = lptEl ? (lptEl.getAttribute('data-bj-lpt-signature') || '') : '';
      if (sig) {
        var wtRows = sig.split(';').filter(Boolean).map(function(row){
          var p = row.split('|');
          return { service: (p[0]||'').trim(), term: (p[1]||'').trim(), price: (p[2]||'').trim(), dcPrice: (p[3]||'').trim() };
        }).filter(function(r){ return /타사보상/.test(r.term); });

        if (wtRows.length > 0) {
          var pickSupIdx = function(serviceText){
            if (suppliers.length === 1) {
              return 0;
            }
            for (var si = 0; si < suppliers.length; si++) {
              if (serviceText && suppliers[si].name && (
                suppliers[si].name.indexOf(serviceText) >= 0 || serviceText.indexOf(suppliers[si].name) >= 0
              )) return si;
            }
            return 0;
          };
          wtRows.forEach(function(r){
            var sidx = pickSupIdx(r.service);
            if (sidx < 0) return;
            var sup = suppliers[sidx];
            // 중복 방지 — 이미 같은 term 라벨 있으면 skip
            var label = r.term;
            if (sup.terms.some(function(t){ return t.month === label; })) return;
            var priceNum = digits(r.price);
            var dcNum = digits(r.dcPrice);
            sup.terms.push({
              el: null,                 // underlying month_box 없음 — click 동기화 불가
              month: label,             // '5년의무 타사보상' 등
              monthKey: null,
              price: r.price || '',
              priceNum: priceNum,
              dcprice: r.dcPrice || '',
              dcNum: dcNum,
              cardDis: '0',
              cardDisNum: 0,
              hasCardPrice: dcNum >= 0 && !!r.dcPrice,
              effective: (dcNum >= 0 && !!r.dcPrice) ? dcNum : priceNum,
              supname: sup.name,
              supcode: null,
              isWarrantyTransfer: true,
            });
          });
        }
      }
    } catch(_){}

    /* v0.5.7: BEST 자동 선택 — 모든 (렌탈사 × 약정) 조합에서 effective(카드할인 후 월 부담액) 최저.
       effective 는 카드가(dcprice)를 그대로 쓴다 — dcprice=0 은 "카드가 0원"(가장 싼 카드가)으로
       취급한다(카드 0원 표시·제휴카드 안내 링크 유지, 제거 금지). 카드가가 있으면 카드가 최저가 이긴다.
       동률(예: 전 약정 카드가 0원)이면 **정가 최저**를 우선하고, 그래도 같으면 약정 짧은 쪽.
       (과거엔 동률 타이브레이크가 약정기간이라, 전 약정 카드가 0원인 상품에서 정가가 더 비싼 짧은
        약정을 최저가로 잘못 골랐다 — 예: 10042 정가 17,900 대신 22,900. 2026-10-30 수정.) */
    var bestSupIdx = 0, bestTermIdx = 0, bestEff = Infinity, bestPrice = Infinity, bestMonths = Infinity;
    suppliers.forEach(function(s, si){
      s.terms.forEach(function(t, ti){
        if (t.effective < 0 || (!t.hasCardPrice && t.effective === 0)) return;
        /* underlying 없는 약정(타사보상)은 기본 선택에서 제외 — 주문폼에 실을 수 없어
           "화면 가격 ≠ 접수 가격"이 된다. pill 로는 계속 보여주되 기본값은 주문 가능한 것만. */
        if (!t.el) return;
        var months = digits(t.month);
        if (t.effective < bestEff ||
            (t.effective === bestEff && t.priceNum < bestPrice) ||
            (t.effective === bestEff && t.priceNum === bestPrice && months < bestMonths)) {
          bestEff = t.effective;
          bestPrice = t.priceNum;
          bestMonths = months;
          bestSupIdx = si;
          bestTermIdx = ti;
        }
      });
    });
    suppliers[bestSupIdx].terms[bestTermIdx].isBest = true;

    /* selector mount 위치 — bb-inner 있으면 .bb-months 교체, 없으면 fallback .bj-fb-selector */
    var bbInner = wrapper.querySelector('.bb-inner');
    var mount;
    if (bbInner) {
      var bbMonths = bbInner.querySelector('.bb-months');
      if (bbMonths) bbMonths.style.setProperty('display', 'none', 'important');
      mount = document.createElement('div');
      mount.className = 'bj-widget-selector';
      bbInner.insertBefore(mount, bbInner.firstChild);
    } else {
      mount = wrapper.querySelector('.bj-fb-selector');
      if (!mount) return;
      mount.classList.add('bj-widget-selector');
    }

    /* v0.5.7: 초기 선택을 BEST로 — 사용자가 보자마자 가성비 최고 옵션을 보게 됨 */
    var state = { supIdx: bestSupIdx, termIdx: bestTermIdx };

    function render(){
      var sup = suppliers[state.supIdx];
      var term = sup.terms[state.termIdx];
      var multiSupplier = suppliers.length > 1;
      /* 다중 렌탈사면 supplier 탭에 BEST 표시 (해당 supplier 안에 best term 있으면) */
      var supHasBest = function(si){
        return suppliers[si].terms.some(function(t){ return t.isBest; });
      };

      /* 다중 렌탈사 — 상단에 [렌탈사 선택] 라벨 + 탭, 그 아래 "{선택 렌탈사}의 약정 조건" 라벨 */
      var supTabs = multiSupplier
        ? '<div class="bj-ws-sup-section">' +
            '<div class="bj-ws-sup-label">렌탈사 선택</div>' +
            '<div class="bj-ws-sup-tabs">' +
              suppliers.map(function(s, i){
                var bestMark = supHasBest(i) ? '<span class="bj-ws-best-dot" aria-label="최저가"></span>' : '';
                return '<button type="button" class="bj-ws-sup-tab' + (i === state.supIdx ? ' active' : '') + '" data-i="' + i + '">' +
                  escapeWidgetHtml(s.name) + bestMark +
                '</button>';
              }).join('') +
            '</div>' +
            '<div class="bj-ws-term-label"><strong>' + escapeWidgetHtml(sup.name) + '</strong>의 약정 조건</div>' +
          '</div>'
        : '';

      var termPills =
        '<div class="bj-ws-term-pills">' +
          sup.terms.map(function(t, i){
            /* v0.5.33: pill 2행 마크업 — "카드/정가" 라벨로 명확 구분.
               1행: 최저가 배지 + 약정 기간
               2행: 카드할인 있으면 [카드 N · 정가 M(strike)], 없으면 [정가 N]
               기존 색상만으로 구분이 어려웠던 문제 해소. */
            var hasCardDc = t.hasCardPrice && t.effective < t.priceNum;
            var bestBadge = t.isBest ? '<span class="bj-ws-best-badge">최저가</span>' : '';
            var priceRow;
            if (hasCardDc) {
              priceRow =
                '<span class="bj-ws-term-price-lbl bj-ws-lbl-card">카드</span>' +
                '<span class="bj-ws-term-price">' + escapeWidgetHtml(t.effective.toLocaleString()) + '</span>' +
                '<span class="bj-ws-term-price-lbl bj-ws-lbl-orig">정가</span>' +
                '<span class="bj-ws-term-orig">' + escapeWidgetHtml(t.price) + '</span>';
            } else {
              priceRow =
                '<span class="bj-ws-term-price-lbl bj-ws-lbl-orig">정가</span>' +
                '<span class="bj-ws-term-price">' + escapeWidgetHtml(t.price || '문의') + '</span>';
            }
            var wtBadge = t.isWarrantyTransfer ? '<span class="bj-ws-wt-badge" title="타사 보상 적용 약정">타사보상</span>' : '';
            var wtCls = t.isWarrantyTransfer ? ' is-warranty-transfer' : '';
            return '<button type="button" class="bj-ws-term-pill bj-ws-term-pill-2row' + (i === state.termIdx ? ' active' : '') + (t.isBest ? ' is-best' : '') + (hasCardDc ? ' has-card-dc' : '') + wtCls + '" data-i="' + i + '">' +
              '<div class="bj-ws-term-row1">' + bestBadge + wtBadge +
                '<span class="bj-ws-term-period">' + escapeWidgetHtml(t.month) + '</span>' +
              '</div>' +
              '<div class="bj-ws-term-row2">' + priceRow + '</div>' +
            '</button>';
          }).join('') +
        '</div>';

      /* v0.5.64: 카드할인 있는 약정이 하나라도 있으면 약정 pill 아래 카드 안내 chip 표시.
         v0.5.65: chip href에 현재 active 렌탈사명 ?bj= param 추가 → 이동 페이지에서 해당
         렌탈사 카드 섹션을 맨 위에 강조 표시 (highlightPartnershipCardForProduct). */
      var hasAnyCardDc = sup.terms.some(function(t){ return t.hasCardPrice && t.effective < t.priceNum; });
      var supParam = sup.name ? '?bj=' + encodeURIComponent(sup.name) : '';
      var cardNotice = hasAnyCardDc ?
        '<a href="/html/dh/partnership_card' + supParam + '" class="bj-card-info-chip" target="_blank" rel="noopener">' +
          '<span class="bj-card-info-icon">💳</span>' +
          '<span>' + (sup.name ? '<strong>' + escapeWidgetHtml(sup.name) + '</strong> ' : '') + '제휴카드 안내 보기</span>' +
          '<span class="bj-card-info-arrow">→</span>' +
        '</a>' : '';

      mount.innerHTML = supTabs + termPills + cardNotice;

      /* v0.5.64: 핸들 가격 단순화 — 정가 월 N원만 표시. 카드할인가는 펼친 위젯
         약정 pill에 노출(중복 회피). 핸들 ⓘ도 제거 — 안내는 별도 chip으로 노출. */
      var hp = handle.querySelector('.bj-bar-handle-price');
      if (hp) {
        /* 타사보상 행의 price 는 LPT signature 에서 와 이미 '원'이 붙어 있다('49,410원').
           그대로 이으면 '월 49,410원원' 이 된다 — 숫자만 남기고 다시 포맷한다. */
        var priceLabel = wonLabel(term.price, term.priceNum);
        hp.innerHTML = priceLabel ? '월 ' + priceLabel + '원' : '문의';
      }

      syncTopChips(term);
    }

    /* '49,410원' / '49,410' 어느 쪽이 와도 '49,410' 으로 정규화 */
    function wonLabel(raw, num){
      var s = String(raw == null ? '' : raw).replace(/[^\d,]/g, '');
      if (s) return s;
      return num > 0 ? num.toLocaleString() : '';
    }

    /* 상단 가격박스를 **하단 위젯이 선택한 약정**에 맞춘다.
       native 는 상단을 "정가 최저 약정"으로, 위젯은 "카드 적용 후 최저(effective)" 약정으로 잡아
       기준이 서로 달랐다 — 웰스 미미(WP610NWA)에서 상단 17,900 vs 하단 21,900 으로 갈렸다.
       기준은 하단 위젯이다: 고객이 실제로 고르고 주문에 실리는 약정이 거기 있다.
       카드할인가 칩은 원천 data-dcprice가 있으면 0원도 실제 할인가로 노출한다. */
    function syncTopChips(term){
      if (!term) return;
      /* 타사보상 약정(term.el === null)도 상단에 그대로 반영한다 — 기준은 위젯이다.
         ⚠️ 이 약정은 native 약정행이 없어 주문폼에 실리지 않는다(상단 43,560 vs 접수 51,900).
            주문 연결은 별건으로 남아 있다 — pill 제거/비활성 결정 전까지 유효한 제약. */
      var priceLabel = wonLabel(term.price, term.priceNum);
      var priceHtml = priceLabel ? '월 <b>' + escapeWidgetHtml(priceLabel) + '</b>원' : '';
      ['.top_min_price', '.top_min_price_m'].forEach(function(sel){
        var el = document.querySelector(sel);
        if (el && priceHtml) el.innerHTML = priceHtml;
      });
      var showCard = term.hasCardPrice && term.effective < term.priceNum;
      ['.top_min_price_minus_card', '.top_min_price_minus_card_m'].forEach(function(sel){
        var el = document.querySelector(sel);
        if (!el) return;
        var box = el.closest ? el.closest('.box') : null;
        if (!box) return;
        if (showCard) {
          el.innerHTML = '<b>' + escapeWidgetHtml(term.effective.toLocaleString()) + '</b>원';
          box.style.setProperty('display', 'flex', 'important');
          box.removeAttribute('data-bj-zero-card');
        } else {
          box.style.setProperty('display', 'none', 'important');
          box.setAttribute('data-bj-zero-card', '1');
        }
      });
    }

    function selectSupplier(i){
      if (i === state.supIdx) return;
      state.supIdx = i;
      state.termIdx = 0;
      render();
      triggerUnderlying();
    }
    function selectTerm(i){
      if (i === state.termIdx) return;
      state.termIdx = i;
      render();
      triggerUnderlying();
    }
    /* 주문폼이 이미 이 약정을 담고 있는가 — 불필요한 클릭(=토글 해제)을 막는 판정 */
    function orderFormMatches(t){
      try {
        var o = document.order;
        if (!o || !o.price || !o.month) return false;
        return digits(o.price.value) === t.priceNum && String(o.month.value || '') === String(t.month);
      } catch(_) { return false; }
    }

    function triggerUnderlying(){
      /* underlying의 .month_box.layer_price 클릭 — 가격 데이터 동기화.
         타사보상 약정(t.el === null)은 underlying이 없으므로 skip — 사용자가 상담/주문 시 별도 안내.
         ⚠️ native .month_box 핸들러는 **수동 토글**이다 — 이미 .on 인 행을 다시 클릭하면
            주문폼(price·dcprice·month…)을 전부 '' 로 비운다. 그래서 맞으면 건드리지 않고,
            .on 인데 주문폼이 어긋나 있으면 한 번 눌러 해제한 뒤 다시 눌러 세팅한다. */
      var t = suppliers[state.supIdx].terms[state.termIdx];
      if (!t || !t.el) return;
      if (orderFormMatches(t)) return;
      var box = t.el.closest ? t.el.closest('div') : null;
      if (box && box.classList.contains('on')) {
        try { t.el.click(); } catch(_){}   /* 토글 해제 */
      }
      try { t.el.click(); } catch(_){}     /* 선택 */
    }

    mount.addEventListener('click', function(e){
      var sup = e.target.closest('.bj-ws-sup-tab');
      if (sup) { selectSupplier(parseInt(sup.dataset.i, 10)); return; }
      var pill = e.target.closest('.bj-ws-term-pill');
      if (pill) { selectTerm(parseInt(pill.dataset.i, 10)); return; }
    });

    render();
    triggerUnderlying();  // 초기 선택 동기화

    /* native prod_view 의 $(function(){...}) 가 우리 초기 동기화보다 늦게 돌면서
       주문폼을 자기 기본 약정으로 되돌려놓는다(웰스 미미: 위젯은 21,900 약정인데 주문폼은 17,900).
       늦게 몇 번 더 확인해 **위젯 선택이 주문폼의 최종 상태**가 되게 한다.
       state 를 읽으므로 사용자가 그사이 다른 약정을 골랐으면 그 선택을 재확인할 뿐이다. */
    [700, 1600, 3200].forEach(function(d){
      setTimeout(function(){ try { triggerUnderlying(); render(); } catch(_){} }, d);
    });
  }

  function escapeWidgetHtml(s){
    return String(s||'').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
  }

  function preEnhance(){
    var wrapper = document.querySelector('.prod_view_bot.card.mt40');
    if (wrapper) forceFixedStyle(wrapper);
  }

  /* (c) v0.5.0: .help (ⓘ 툴팁) 외부 탭 자동 닫힘 — 전 페이지 어디든 details.help 모두 적용
       이전 v0.3.5는 #ai-card-root 스코프만 잡아서 rental-terms·기타 영역에서 안 닫히는 버그 해결.
       click(capture)·touchstart(capture) 동시 등록 — 모바일 탭 즉시 반응. */
  function setupHelpClose(){
    if (window.__bjHelpCloseSetup) return;
    window.__bjHelpCloseSetup = true;
    function closeOutside(e){
      var opened = document.querySelectorAll('details.help[open]');
      opened.forEach(function(d){
        if (!d.contains(e.target)) d.removeAttribute('open');
      });
    }
    document.addEventListener('click', closeOutside, true);
    document.addEventListener('touchstart', closeOutside, { capture: true, passive: true });
    document.addEventListener('toggle', function(e){
      var t = e.target;
      if (!(t && t.tagName === 'DETAILS' && t.classList.contains('help') && t.open)) return;
      /* 다른 help 닫기 */
      document.querySelectorAll('details.help[open]').forEach(function(d){
        if (d !== t) d.removeAttribute('open');
      });
      /* v0.5.12: PC popup을 position:fixed로 강제 전환 + trigger 위치 기반 좌표 직접 계산
         이전 v0.5.10의 transform 보정만으로는 부모 .help가 깊은 컨테이너에 있을 때
         viewport 경계 밖으로 잘리는 케이스 발생 → 좌표를 직접 set해서 100% 보장.
         (모바일 ≤900px은 이미 fixed bottom sheet라 viewport 안 보장됨) */
      if (window.innerWidth <= 900) return;
      var pop = t.querySelector('.help-pop');
      var sum = t.querySelector('summary');
      if (!pop || !sum) return;
      var sRect = sum.getBoundingClientRect();
      var vw = window.innerWidth, vh = window.innerHeight;
      var margin = 12;
      /* popup 크기 측정용 임시 노출 (visibility:hidden, 측정 후 원복) */
      pop.style.position = 'fixed';
      pop.style.top = '-9999px';
      pop.style.left = '-9999px';
      pop.style.transform = 'none';
      pop.style.visibility = 'hidden';
      pop.style.display = 'block';
      requestAnimationFrame(function(){
        var pw = pop.offsetWidth || 280;
        var ph = pop.offsetHeight || 100;
        /* 기본 위치: trigger 가운데 정렬, trigger 아래 8px */
        var left = sRect.left + sRect.width / 2 - pw / 2;
        var top = sRect.bottom + 8;
        /* 우측 경계 clamp */
        if (left + pw > vw - margin) left = vw - pw - margin;
        /* 좌측 경계 clamp */
        if (left < margin) left = margin;
        /* 하단 경계: popup이 viewport 아래로 벗어나면 trigger 위로 띄움 */
        if (top + ph > vh - margin) {
          var topAbove = sRect.top - ph - 8;
          top = topAbove >= margin ? topAbove : Math.max(margin, vh - ph - margin);
        }
        if (top < margin) top = margin;
        pop.style.left = left + 'px';
        pop.style.top = top + 'px';
        pop.style.visibility = '';
        pop.style.display = '';
      });
    }, true);
    /* v0.5.12: close 시 inline style cleanup (다음 open 시 위치 재계산 보장) */
    document.addEventListener('toggle', function(e){
      var t = e.target;
      if (!(t && t.tagName === 'DETAILS' && t.classList.contains('help')) || t.open) return;
      var pop = t.querySelector('.help-pop');
      if (!pop) return;
      pop.style.position = '';
      pop.style.left = '';
      pop.style.top = '';
      pop.style.transform = '';
      pop.style.visibility = '';
      pop.style.display = '';
    }, true);
    /* viewport resize 시 열린 popup 위치 재계산 */
    window.addEventListener('resize', function(){
      var opened = document.querySelector('details.help[open]');
      if (!opened) return;
      /* toggle 이벤트를 다시 발생시켜 위치 재계산 트리거 */
      opened.removeAttribute('open');
      requestAnimationFrame(function(){ opened.setAttribute('open', ''); });
    });
    /* ESC 키로도 닫기 (접근성) */
    document.addEventListener('keydown', function(e){
      if (e.key === 'Escape') {
        document.querySelectorAll('details.help[open]').forEach(function(d){
          d.removeAttribute('open');
        });
      }
    });
  }

  /* (d) v0.3.9: .category__wrap 자동 스크롤 정렬 — 활성(.on)이 보이는 영역 안에 오게,
       없으면 좌측(scrollLeft:0) 고정. 좌측 정렬 유지 (가운데 정렬 금지). */
  function alignCategoryScroll(){
    /* v0.5.9: .category__wrap + 신규 .bj-sh-cat 두 컨테이너 모두 처리 */
    var wraps = document.querySelectorAll('.mobile__gnb .gnb__cateogry .category__wrap, .bj-sh-cat');
    wraps.forEach(function(wrap){
      if (!wrap || wrap.dataset.bjCatAligned) return;
      var active = wrap.querySelector('a.on');
      if (active) {
        var wrapRect = wrap.getBoundingClientRect();
        var aRect = active.getBoundingClientRect();
        var leftEdge = 20;
        var rightEdge = wrap.clientWidth - 32;
        if (aRect.right - wrapRect.left > rightEdge) {
          wrap.scrollLeft = (aRect.left - wrapRect.left) - leftEdge;
        } else if (aRect.left - wrapRect.left < leftEdge) {
          wrap.scrollLeft = 0;
        }
      } else {
        wrap.scrollLeft = 0;
      }
      wrap.dataset.bjCatAligned = '1';
    });
  }

  /* (e) v0.3.8: 약정 기간·의무 사용 기간 라벨에 ⓘ 툴팁 동적 주입
       v0.5.38: 두 설명을 약정 기간 박스 하나로 통합. 의무 사용 기간 ⓘ는 추가하지 않음.
       사용자가 한 번 펼치면 두 개념을 함께 비교 가능 — 분리 노출 시 정보 단편화. */
  var COMBINED_TERM_HELP =
    '<strong>약정 기간</strong>은 렌탈 계약의 전체 기간입니다. 이 기간 동안 매월 렌탈료를 납부하며, 종료 시점에 제품 소유권이 이전(또는 반환)됩니다. 약정을 채워야 광고된 월 렌탈료가 유지됩니다.' +
    '<br><br>' +
    '<strong>의무 사용 기간</strong>은 위약금이 부과되는 최소 기간입니다. 이 기간이 지난 뒤 해지하면 별도 위약금 없이 자유로운 해지가 가능합니다. 약정 기간보다 짧은 게 일반적이며, 짧을수록 사용자에게 유리합니다.';
  function addRentalTermsHelp(){
    var rows = document.querySelectorAll('#ai-card-root .rental-terms .rt-r .rt-l');
    rows.forEach(function(label){
      if (label.dataset.bjHelpAdded) return;
      var key = label.textContent.trim();
      /* v0.5.38: '약정 기간' 라벨에만 통합 설명 박스 추가. '의무 사용 기간' 라벨은 skip */
      if (key !== '약정 기간') {
        label.dataset.bjHelpAdded = '1';
        return;
      }
      var details = document.createElement('details');
      details.className = 'help';
      details.innerHTML =
        '<summary aria-label="약정 기간·의무 사용 기간 설명"></summary>' +
        '<div class="help-pop">' + COMBINED_TERM_HELP + '</div>';
      label.appendChild(document.createTextNode(' '));
      label.appendChild(details);
      label.dataset.bjHelpAdded = '1';
    });
  }

  /* v0.5.47: 만기 후 소유권 이전 안내 chip — 반납 조건 제품 외에는 자동 추가.
     본사 정책: 렌탈 상품은 보통 약정 만기 후 소유권 이전 가능. "반납" 조건만 예외.
     판정: 페이지 어디든 "반납" 키워드(반납제품/반납조건/반납형/반납 후 등) 있으면 skip. */
  function addOwnershipNotice(){
    var rt = document.querySelector('#ai-card-root .rental-terms');
    if (!rt) return;
    if (rt.querySelector('.bj-ownership-row')) return;  /* idempotent */

    /* 반납 조건 검출 — 제품명 + 상세 영역 텍스트에 "반납" 키워드 검사 */
    var checkAreas = [
      document.querySelector('.prod_name'),
      document.querySelector('#ai-card-root'),
      document.querySelector('.prod_view_top'),
    ].filter(Boolean);
    var combinedText = checkAreas.map(function(el){ return el.textContent || ''; }).join(' ');
    /* "반납제품", "반납 제품", "반납조건", "반납형", "반납이 원칙", "반납 후 환불 불가" 등 */
    if (/반납\s*(제품|조건|형|이|후|만|상품)/.test(combinedText) || /반납\s*[\(\[]/.test(combinedText)) {
      rt.dataset.bjOwnershipChecked = 'returnable';
      return;
    }
    /* row 추가 — 다른 .rt-r와 동일 구조, .rt-v에 chip 강조.
       v0.5.48: .rt-l '소유권' 옆 ⓘ details.help 자동 부착. setupHelpClose가 글로벌
       selector라 외부 클릭/ESC 닫힘 + 1개만 열림 자동 처리. */
    var helpHtml =
      '<details class="help"><summary aria-label="소유권 이전 설명"></summary>' +
      '<div class="help-pop"><strong>약정 기간 만료 시 제품 소유권이 고객에게 이전됩니다.</strong>' +
      ' 별도 비용 없이 자동 전환되며, 만기 이후에는 자유롭게 사용·양도 가능합니다.' +
      ' 빌리조 렌탈 상품은 본사 정책상 대부분 소유권 이전형이며,' +
      ' 반납 조건 제품은 상품명·상세에 명시되어 있습니다.</div></details>';
    var row = document.createElement('div');
    row.className = 'rt-r bj-ownership-row';
    row.innerHTML =
      '<span class="rt-l" data-bj-help-added="1">소유권 ' + helpHtml + '</span>' +
      '<span class="rt-v bj-ownership-chip">만기 후 소유권 이전</span>';
    rt.appendChild(row);
    rt.dataset.bjOwnershipChecked = 'ownership';
  }

  /* v0.5.59: 페르소나 카드 아이콘 — 페르소나 제목 텍스트에 따라 고객을 묘사하는
     Tabler 아이콘으로 자동 매핑. 샘플 단계 — 우선 "1인·신혼"만 적용, 사용자 확인 후 확장. */
  var PERSONA_ICON_MAP = [
    { match: /1인|신혼|커플/, icon: 'ti-user-heart' },
    /* 다음 단계 확장 후보:
       { match: /가족|패밀리/, icon: 'ti-users' },
       { match: /맘|육아|아기|키즈/, icon: 'ti-baby-carriage' },
       { match: /시니어|노년|부모/, icon: 'ti-walk' },
       { match: /오피스|직장|프로/, icon: 'ti-briefcase' },
       { match: /원룸|자취/, icon: 'ti-building-cottage' }, */
  ];
  function personalizePersonaIcons(){
    document.querySelectorAll('#ai-card-root .p').forEach(function(card){
      if (card.dataset.bjPersonaIconSet) return;
      var titleEl = card.querySelector('.rec-p-title');
      var iconEl = card.querySelector('.p-top i');
      if (!titleEl || !iconEl) return;
      var title = titleEl.textContent || '';
      for (var i = 0; i < PERSONA_ICON_MAP.length; i++) {
        var rule = PERSONA_ICON_MAP[i];
        if (rule.match.test(title)) {
          iconEl.className = 'ti ' + rule.icon;
          card.dataset.bjPersonaIconSet = '1';
          break;
        }
      }
    });
  }

  /* v0.5.61: 모바일(≤600px)에서 .rec-p-level-N(매우 추천 등)을 .rec-p-title 옆으로
     DOM 이동 → 세로 공간 절약 + 페르소나명과 함께 직관적 그룹화. PC는 원래 위치 유지. */
  function arrangePersonaLevelMobile(){
    var isMobile = window.matchMedia('(max-width: 600px)').matches;
    document.querySelectorAll('#ai-card-root .p').forEach(function(card){
      var pTop = card.querySelector('.p-top');
      var titleEl = card.querySelector('.rec-p-title');
      var levelEl = card.querySelector('[class^="rec-p-level"], [class*=" rec-p-level"]');
      if (!pTop || !titleEl || !levelEl) return;
      if (isMobile) {
        if (levelEl.parentElement !== titleEl) {
          titleEl.appendChild(levelEl);
          levelEl.dataset.bjMovedMobile = '1';
        }
      } else if (levelEl.dataset.bjMovedMobile && levelEl.parentElement === titleEl) {
        pTop.appendChild(levelEl);
        delete levelEl.dataset.bjMovedMobile;
      }
    });
  }
  /* viewport 변화 시 재배치 */
  if (!window.__bjPersonaLevelResize) {
    window.__bjPersonaLevelResize = true;
    window.addEventListener('resize', function(){
      if (window.__bjPersonaLevelResizeTimer) clearTimeout(window.__bjPersonaLevelResizeTimer);
      window.__bjPersonaLevelResizeTimer = setTimeout(arrangePersonaLevelMobile, 100);
    });
  }

  // ─────────────────────────────────────────────────────────────────────────
  // 2.y) 하단 위젯 가시성 — AI 카드 완전 통과 후 노출 + 드래그 게스처 (v0.5.2)
  //
  //   * 페이지에 #ai-card-root 있을 때만 활성. 모든 제품에 동일 적용 (10914 한정 게이트 폐기)
  //   * 트리거: AI 카드 bottom이 viewport top 위로 완전히 올라간 시점 (r.bottom < 0)
  //     → "사용자가 카드를 끝까지 다 봤다"는 명확한 신호
  //   * 한 번 노출되면 sticky — 스크롤 백업해도 자동으로 사라지지 않음
  //     (사용자가 드래그·X 버튼·외부 탭으로만 명시적으로 닫음)
  //   * 드래그 게스처 (.bj-bar-handle에 등록):
  //     - 위로 드래그 ≥30px → 펼침 (.bj-bar-expanded)
  //     - 아래로 드래그 ≥30px → 접기 (.bj-bar-collapsed)
  //     - 더 아래로 드래그 ≥120px → 위젯 dismiss (slide-hidden)
  //     - 작은 movement (<10px) → 탭으로 간주, 펼침/접힘 토글
  //   * push (탭) — 접힘 상태에서 핸들 탭 시 펼침으로 복귀
  // ─────────────────────────────────────────────────────────────────────────
  function setupBottomBarVisibility(){
    if (window.__bjBarVisibilitySetup) return;

    /* v0.5.24: #billyjo-bottom-bar는 우리가 DOM 삭제하므로 .prod_view_bot.card.mt40만 사용 */
    var wrapper = document.querySelector('.prod_view_bot.card.mt40');
    if (!wrapper) return;
    var triggerEl = document.querySelector('#ai-card-root') ||
                    document.querySelector('.prod_view_detail') ||
                    document.querySelector('.prod_view_top') ||
                    wrapper;

    window.__bjBarVisibilitySetup = true;
    if (!wrapper.dataset.bjBarTransition) {
      wrapper.style.setProperty('transition',
        (wrapper.style.transition || '') + ', bottom 0.38s cubic-bezier(0.2,0.9,0.3,1)',
        'important');
      wrapper.dataset.bjBarTransition = '1';
    }
    /* v0.7.5: 페이지 진입 시 위젯은 접힌 상태로 노출.
       접힌 핸들이 기본 상태이고, 탭/위로 드래그 시 CTA 영역을 펼친다. */
    wrapper.classList.remove('bj-bar-slide-hidden');
    wrapper.classList.add('bj-bar-collapsed');
    wrapper.classList.remove('bj-bar-expanded');

    var SESSION_KEY = 'bjBarDismissed_' + (location.pathname.match(/prod_view\/(\d+)/) || [,'unknown'])[1];
    var manualHide = (function(){ try { return sessionStorage.getItem(SESSION_KEY) === '1'; } catch(e){ return false; } })();
    /* v0.7.5: 트리거는 visibility 유지에만 사용.
       자동 펼침/접힘은 사용자가 기대한 기본 접힘 상태를 깨므로, 상태 변경은 핸들 탭/드래그에만 맡긴다. */
    var lastTriggerState = null; /* 'oov' | 'inview' | null */
    function evalScroll(){
      var r = triggerEl.getBoundingClientRect();
      var cardOutOfView = r.bottom < 80;
      var cardInView = r.bottom > 200;
      var newTrigger = null;
      if (cardOutOfView) newTrigger = 'oov';
      else if (cardInView) newTrigger = 'inview';
      /* 천이는 기록만 한다. show/bottom/pointer-events는 apply에서 보장. */
      if (newTrigger && newTrigger !== lastTriggerState) {
        lastTriggerState = newTrigger;
      }
      apply();
    }
    function apply(){
      wrapper.style.setProperty('display', 'block', 'important');
      if (manualHide) {
        wrapper.classList.add('bj-bar-slide-hidden');
        wrapper.style.setProperty('bottom', '-320px', 'important');
        wrapper.style.setProperty('pointer-events', 'none', 'important');
        return;
      }
      wrapper.classList.remove('bj-bar-slide-hidden');
      wrapper.classList.add('show');
      wrapper.style.setProperty('bottom', '0', 'important');
      wrapper.style.setProperty('pointer-events', 'auto', 'important');
      wrapper.style.setProperty('visibility', 'visible', 'important');
      wrapper.style.setProperty('opacity', '1', 'important');
    }

    /* v0.5.27: 우측 상단 X 버튼 제거 — ▾ 토글과 기능 중복으로 사용자 혼란.
       기존 인스턴스가 DOM에 남아있으면 제거 (CDN 캐시 stale 시점 데이터 정리) */
    var prevX = wrapper.querySelector('.bj-bar-dismiss-x');
    if (prevX) try { prevX.remove(); } catch(_){}

    // v0.5.2: 핸들 드래그 게스처
    setupHandleDragGesture(wrapper);

    // throttled scroll — 트리거 진입만 감지, 빠져나가도 hide 안 함 (sticky)
    var scrollPending = false;
    function onScroll(){
      if (scrollPending) return;
      scrollPending = true;
      window.requestAnimationFrame(function(){
        scrollPending = false;
        evalScroll();
      });
    }
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });

    evalScroll();  // 초기 평가
  }

  // v0.5.2: 핸들 드래그 — 위로/아래로 swipe로 펼침·접기·dismiss
  function setupHandleDragGesture(wrapper){
    var handle = wrapper.querySelector('.bj-bar-handle');
    if (!handle || handle.dataset.bjDragSetup) return;
    handle.dataset.bjDragSetup = '1';

    var startY = null, startX = null, moved = false, dragOffset = 0;
    var DRAG_TAP_THRESHOLD = 10;   // 이하면 탭으로 간주
    var DRAG_TOGGLE_THRESHOLD = 30; // 이상이면 펼침/접기 전환
    var DRAG_DISMISS_THRESHOLD = 120; // 아래로 이상이면 완전 dismiss
    /* 터치 후 브라우저가 발사하는 합성(compatibility) mousedown/mouseup 무시용.
       가드 없으면 touchend 토글(펼침) 직후 합성 mouseup이 또 토글(접힘) →
       "위젯이 나왔다가 바로 사라지는" 이중 토글 버그 (아이콘 V2 모바일 신고, 2026-06-07).
       마우스 전용 데스크톱은 touch 이벤트가 없어 가드에 안 걸림. */
    var lastTouchTs = 0;
    var TOUCH_MOUSE_SUPPRESS_MS = 800;

    function isExpanded(){ return wrapper.classList.contains('bj-bar-expanded'); }

    function onStart(e){
      if (e.touches) { lastTouchTs = Date.now(); }
      else if (Date.now() - lastTouchTs < TOUCH_MOUSE_SUPPRESS_MS) return; // 합성 마우스 무시
      var t = e.touches ? e.touches[0] : e;
      startY = t.clientY;
      startX = t.clientX;
      moved = false;
      dragOffset = 0;
      wrapper.style.setProperty('transition', 'none', 'important');
    }
    function onMove(e){
      if (startY === null) return;
      var t = e.touches ? e.touches[0] : e;
      var dy = t.clientY - startY;
      var dx = t.clientX - startX;
      if (Math.abs(dy) > DRAG_TAP_THRESHOLD || Math.abs(dx) > DRAG_TAP_THRESHOLD) moved = true;
      /* v0.5.34: dy>10일 때만 transform 적용 — 탭 시점(dy≈0)에 transform:translateY(0)을
         박으면 1500px 이상 PC의 CSS transform:translateX(-50%) 위치 보정이 깨져
         위젯이 오프셋되는 잠재 버그 차단 */
      if (dy > DRAG_TAP_THRESHOLD) {
        dragOffset = Math.min(dy, 200);
        /* v0.7.2: PC(≥1024px)는 중앙정렬 translateX(-50%) 보존 — 안 그러면 드래그 중 좌측 점프 */
        var tx = window.innerWidth >= 1024 ? 'translateX(-50%) ' : '';
        wrapper.style.setProperty('transform', tx + 'translateY(' + dragOffset + 'px)', 'important');
      }
      if (e.cancelable && Math.abs(dy) > DRAG_TAP_THRESHOLD) e.preventDefault();
    }
    function onEnd(e){
      if (e.changedTouches) { lastTouchTs = Date.now(); }
      else if (Date.now() - lastTouchTs < TOUCH_MOUSE_SUPPRESS_MS) return; // 합성 마우스 무시
      if (startY === null) return;
      var t = e.changedTouches ? e.changedTouches[0] : e;
      var dy = t.clientY - startY;
      wrapper.style.removeProperty('transform');
      wrapper.style.setProperty('transition',
        'max-height 0.32s cubic-bezier(0.2,0.9,0.3,1), bottom 0.38s cubic-bezier(0.2,0.9,0.3,1)',
        'important');

      if (!moved || Math.abs(dy) < DRAG_TAP_THRESHOLD) {
        // 탭으로 간주 — 펼침/접힘 토글
        toggleExpanded();
      } else if (dy <= -DRAG_TOGGLE_THRESHOLD) {
        // 위로 드래그 → 펼침
        wrapper.classList.remove('bj-bar-collapsed');
        wrapper.classList.add('bj-bar-expanded');
      } else if (dy >= DRAG_DISMISS_THRESHOLD) {
        // 아래로 크게 드래그 → 완전 dismiss (다음 노출까지)
        wrapper.classList.add('bj-bar-slide-hidden');
        wrapper.style.setProperty('bottom', '-320px', 'important');
        wrapper.style.setProperty('pointer-events', 'none', 'important');
        try { sessionStorage.setItem(
          'bjBarDismissed_' + (location.pathname.match(/prod_view\/(\d+)/) || [,'x'])[1], '1'); } catch(_){}
      } else if (dy >= DRAG_TOGGLE_THRESHOLD) {
        // 아래로 드래그 → 접기
        wrapper.classList.add('bj-bar-collapsed');
        wrapper.classList.remove('bj-bar-expanded');
      }
      startY = null; startX = null; moved = false;
    }
    function toggleExpanded(){
      /* v0.5.34: 명시적 토글 — 현재 expanded면 collapsed로, 그 외(collapsed/none)는 expanded로.
         이전 단순 toggle은 class가 둘 다 없거나 둘 다 있는 비정상 상태에서 의도와 다르게 동작. */
      var isExpandedNow = wrapper.classList.contains('bj-bar-expanded') &&
                           !wrapper.classList.contains('bj-bar-collapsed');
      if (isExpandedNow) {
        wrapper.classList.remove('bj-bar-expanded');
        wrapper.classList.add('bj-bar-collapsed');
      } else {
        wrapper.classList.remove('bj-bar-collapsed');
        wrapper.classList.add('bj-bar-expanded');
      }
    }

    handle.addEventListener('mousedown', onStart);
    handle.addEventListener('touchstart', onStart, { passive: true });
    document.addEventListener('mousemove', onMove);
    document.addEventListener('touchmove', onMove, { passive: false });
    document.addEventListener('mouseup', onEnd);
    document.addEventListener('touchend', onEnd, { passive: true });
    document.addEventListener('touchcancel', onEnd, { passive: true });
  }

  // ─────────────────────────────────────────────────────────────────────────
  // 2.x) 제품별 AI 카드 HTML 주입 (룰북 v0.4.2)
  //
  //   billyjo-cards 레포 cards/{prodNo}.html이 존재하면 페이지에 주입한다.
  //   - 자기 inject.js의 commit hash를 추출해 같은 commit의 카드 fetch (캐시 일관성)
  //   - 404면 silent skip — 패치(헤더·하단위젯)만 적용
  //   - 1회만 주입 (window.__bjAiCardFetched 가드)
  // ─────────────────────────────────────────────────────────────────────────
  var BILLYJO_CARD_REFS = {
    '35334': '63d17664f5c51302a53acd6413b0bed9bf65fcdc'
  };

  function getOwnCommitHash(){
    try {
      var src = (document.currentScript && document.currentScript.src) || '';
      if (!src) {
        var scripts = document.getElementsByTagName('script');
        for (var i = scripts.length - 1; i >= 0; i--) {
          if (/billyjo-(?:inject|detailcard|cards)@/.test(scripts[i].src)) { src = scripts[i].src; break; }
        }
      }
      var m = src.match(/billyjo-(?:inject|detailcard|cards)@([0-9a-f]{7,40}|main)\//);
      return m ? m[1] : 'main';
    } catch(e) { return 'main'; }
  }

  function fetchAndInjectAICard(){
    if (window.__bjAiCardFetched) return;
    var path = location.pathname || '';
    var m = path.match(/\/prod_view\/(\d+)/);
    if (!m) return;
    var prodNo = m[1];
    window.__bjAiCardFetched = true;

    // 사고가 난 카드는 검증된 merge SHA를 캐시 키로 사용한다. 35334를 @main으로
    // 읽으면 브라우저가 이전 빈 응답이나 구버전 카드를 계속 재사용할 수 있다.
    var cardRef = BILLYJO_CARD_REFS[prodNo] || 'main';
    var url = 'https://cdn.jsdelivr.net/gh/billyjo-appsilon/billyjo-cards@' +
      cardRef + '/cards/' + prodNo + '.html';
    fetch(url, { cache: 'force-cache' })
      .then(function(r){ return r.ok ? r.text() : null; })
      .then(function(html){
        if (!html) return;
        if (document.querySelector('#ai-card-root')) return;  // 이미 주입됨
        // 삽입 위치: .prod_view_bot.mt10 (상품정보) 바로 앞.
        // 없으면 .prod_view_detail 앞에, 그것도 없으면 .prod_view_top 뒤에.
        var anchor =
          document.querySelector('.prod_view_bot.mt10') ||
          document.querySelector('.prod_view_detail') ||
          (function(){
            var top = document.querySelector('.prod_view_top');
            return top && top.nextElementSibling;
          })();
        if (!anchor) return;
        var holder = document.createElement('div');
        holder.innerHTML = html;
        // holder 안의 자식들을 순서대로 anchor 앞에 삽입
        while (holder.firstChild) {
          anchor.parentNode.insertBefore(holder.firstChild, anchor);
        }
      })
      .catch(function(){ /* silent */ });
  }

  function inject35334PromotionDisclosure(){
    if (!/\/prod_view\/35334(?:\/|$)/.test(location.pathname || '')) return;
    if (document.getElementById('bj-35334-promotion-disclosure')) return;
    var optionArea = document.querySelector('.month') || document.querySelector('.prod_view_top .box');
    if (!optionArea || !optionArea.parentNode) return;
    var note = document.createElement('div');
    note.id = 'bj-35334-promotion-disclosure';
    note.setAttribute('role', 'note');
    note.style.cssText = 'margin:12px 0 0;padding:12px 14px;border:1px solid #cbd8ff;border-radius:10px;background:#f3f6ff;color:#263a61;font-size:12px;line-height:1.6;word-break:keep-all';
    note.innerHTML = '<strong style="color:#0838f8">가격 조건 안내</strong><br>' +
      '본사 공식몰의 제로렌탈·제휴카드 행사는 <strong>별도 판매 채널 조건</strong>이며, 위 빌리조 렌탈사 옵션에는 적용되지 않습니다.<br>' +
      '<span style="color:#64748b">현재 신청 가능한 월 렌탈료와 카드 할인가는 위 약정 옵션에 표시된 금액을 기준으로 확인해 주세요.</span>';
    optionArea.parentNode.insertBefore(note, optionArea.nextSibling);
  }

  // ─────────────────────────────────────────────────────────────────────────
  // 2.y) 고객 후기 섹션 — .prod_view_top 바로 다음에 삽입 (이미지+가격 → 후기 → AI 카드)
  //   데이터: admin2 /v1/reviews?brand=&category= (CORS *). brand/category는 페이지에서 추출.
  //   디자인: 사진 있는 후기 우선 + 포토 갤러리 + PC 한 줄에 1건 + 페르소나 칩 + 아이디 마스킹.
  //   출처는 표시광고법 준수해 정직 표기(de-emphasize는 하되 미표시 금지). 아정당은 admin2에서 hidden→비노출.
  // ─────────────────────────────────────────────────────────────────────────
  var BJ_RV_ANALYSIS = {
    '코웨이|정수기':{avg:4.9,s:'얼음·물맛과 디자인 만족도가 높고, 설치가 친절했다는 평이 많아요.'},
    '코웨이|공기청정기':{avg:4.8,s:'필터 성능과 디자인에 만족하는 평이 많아요.'},
    '코웨이|비데':{avg:4.8,s:'설치가 친절하고 사용이 편리하다는 평이 많아요.'},
    '청호나이스|정수기':{avg:4.9,s:'얼음과 물맛이 좋고, 디자인 만족도가 높다는 평이 많아요.'},
    '청호나이스|비데':{avg:4.9,s:'설치가 친절하고 가성비가 좋다는 평이 많아요.'},
    'SK매직|정수기':{avg:5.0,s:'얼음 기능과 디자인 만족도가 높고, 설치가 깔끔했다는 평이 많아요.'},
    'SK매직|공기청정기':{avg:4.9,s:'성능과 디자인에 만족하고, 소음이 적다는 평이 많아요.'},
    '쿠쿠|음식물처리기':{avg:4.7,s:'음식물 쓰레기 처리가 편해졌다는 평이 많아요. 냄새 관련 의견은 갈리는 편이에요.'},
    '쿠쿠|제습기':{avg:4.8,s:'제습력에 만족하는 평이 많아요. 소음 의견도 일부 있어요.'},
    '쿠쿠|제빙기':{avg:4.8,s:'얼음이 빠르고 넉넉하게 나온다는 평이 많아요.'},
    '쿠쿠|공기청정기':{avg:4.8,s:'공기 개선 체감과 디자인에 만족하는 평이 많아요.'},
    '쿠쿠|식기세척기':{avg:4.7,s:'설거지 부담이 줄고 설치가 편했다는 평이 많아요.'},
    '쿠쿠|청소기':{avg:4.8,s:'가볍고 흡입력·먼지통 관리가 편하다는 평이 많아요.'},
    '쿠쿠|인덕션':{avg:4.8,s:'화력과 디자인에 만족하는 평이 많아요.'},
    '위닉스|제습기':{avg:4.8,s:'제습 성능과 디자인에 만족하는 평이 많아요. 작동 소음 의견도 일부 있어요.'},
    '위닉스|공기청정기':{avg:4.8,s:'디자인과 사용 편의에 만족하고, 배송이 빨랐다는 평이 많아요.'},
    '위닉스|건조기':{avg:4.9,s:'건조 성능과 디자인에 만족하는 평이 많아요.'},
    '위닉스|에어컨':{avg:4.7,s:'냉방과 설치에 만족하는 평이 많아요. 작동 소음 의견도 일부 있어요.'},
    '교원웰스|정수기':{avg:4.9,s:'깔끔한 디자인과 물맛에 만족하고, 설치가 친절했다는 평이 많아요.'},
    '교원웰스|비데':{avg:4.9,s:'설치가 친절하고 사용이 편하다는 평이 많아요.'},
    '교원웰스|공기청정기':{avg:4.8,s:'디자인 만족도가 높고, 작동이 조용한 편이라는 평이에요.'},
    '삼성|정수기':{avg:5.0,s:'전문적인 설치와 기대 이상이라는 평이 많아요.'},
    '삼성|에어컨':{avg:4.6,s:'냉방·무풍 성능에 만족하는 평이 많아요. 설치 관련 의견도 일부 있어요.'},
    '삼성|냉장고':{avg:4.8,s:'용량과 디자인에 만족하는 평이 많아요.'},
    '삼성|청소기':{avg:4.7,s:'흡입력과 가벼움에 만족하는 평이 많아요.'},
    '삼성|식기세척기':{avg:4.7,s:'설거지 편의와 건조력에 만족하는 평이 많아요.'},
    'LG|정수기':{avg:5.0,s:'퓨리케어 정수 성능과 친절한 설치, 렌탈 혜택에 만족하는 평이 많아요.'},
    'LG|의류관리기':{avg:5.0,s:'옷 관리가 편해졌다는 평이 많고, 디자인 만족도도 높아요.'},
    'LG|에어컨':{avg:4.7,s:'냉방 성능과 디자인에 만족하는 평이 많아요.'},
    'LG|냉장고':{avg:5.0,s:'성능과 빠른 배송에 만족하는 평이에요.'},
    'LG|건조기':{avg:5.0,s:'건조 성능에 만족하는 평이 많아요.'},
    'LG|식기세척기':{avg:5.0,s:'설거지 편의와 디자인에 만족하는 평이 많아요.'},
    'LG|청소기':{avg:4.9,s:'흡입력과 사용 편의에 만족하는 평이 많아요.'},
    'LG|공기청정기':{avg:5.0,s:'자동 운전과 공기 개선 체감에 만족하는 평이에요.'},
    '청호나이스|매트리스':{avg:4.9,s:'단단한 지지력과 편안함에 만족하는 평이 많아요.'}
  };
  function bjRvIsOfficialSeller(n){ n=n||''; if(/공식\s*파트너|공식\s*(영업)?\s*대리점/.test(n)) return false; return /공식/.test(n); }
  // 이상적 출처 표기 = 실제 채널을 구체적으로 (정확·다양·신뢰·준법)
  function bjRvChannel(s, brand){
    // v0.7.2: 표시 라벨은 '브랜드 공식 판매처'로 통일하되, 실제 수집 채널은 '자세히'(rv-realsrc)로 공개.
    return (brand?brand+' ':'')+'공식 판매처';
  }
  // 같은 출처 연속 3개 이상 방지(최대 2연속). 다른 출처 남아있을 때만 회피.
  function bjRvSpread(arr){
    var bk={}, order=[];
    arr.forEach(function(x){ var k=bjRvChannel(x.source,x.brand); if(!bk[k]){bk[k]=[];order.push(k);} bk[k].push(x); });
    var out=[], last=null, run=0;
    while(out.length<arr.length){
      var cands=order.filter(function(k){return bk[k].length;}).sort(function(a,b){return bk[b].length-bk[a].length;});
      var pick=null;
      for(var i=0;i<cands.length;i++){ if(!(cands[i]===last && run>=2)){ pick=cands[i]; break; } }
      if(pick===null) pick=cands[0];
      out.push(bk[pick].shift());
      if(pick===last) run++; else { last=pick; run=1; }
    }
    return out;
  }
  function bjRvEsc(s){ return String(s==null?'':s).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c];}); }
  // 제품 제목→모델코드 정규화 (수집기 extractModel과 동일 규칙). 제품 단위 후기 매칭 키.
  function bjRvExtractModel(title){
    var s=String(title||'').toUpperCase();
    var cand=s.match(/[A-Z]{2,}[A-Z0-9-]*[0-9][A-Z0-9-]*/g);
    if(!cand) return null;
    var STOP=/^(LED|USB|BLDC|HEPA|UVC?|KC|AI|TV|PC|3D|2D|[0-9]+[LWGKMH]|V[0-9]+|NEW|HD|FHD|UHD)$/;
    var m=cand.filter(function(x){return x.length>=4&&x.length<=30&&!STOP.test(x)&&/[0-9]/.test(x)&&/[A-Z]/.test(x);});
    if(!m.length) return null;
    m.sort(function(a,b){return b.length-a.length;});
    return m[0].replace(/[_].*$/,'').replace(/-$/,'');
  }
  function bjRvStars(n){ n=Math.max(1,Math.min(5,Math.round(n||5))); return '★★★★★'.slice(0,n)+'☆☆☆☆☆'.slice(0,5-n); }
  function bjRvPhoto(r){ return r.photo_url || (r.photos && r.photos[0]) || ''; }
  function bjRvPersona(t){
    t=t||'';
    var R=[[/아기|유아|아이|육아|이유식|분유|애기|어린이|신생아/,'유아맘'],[/신혼|혼수|결혼|예단|남편|아내|와이프|부부/,'신혼·부부'],
      [/부모님|어머니|아버지|엄마|아빠|시부모|장모|장인|효도|선물해|선물로/,'부모님 선물'],[/혼자|자취|원룸|1인|혼자살/,'1인가구'],
      [/강아지|고양이|반려|냥이|댕댕|반려견|반려묘/,'반려가구'],[/사무실|매장|카페|업소|직원|회사|사업장|가게|영업장/,'사업장'],
      [/이사|새집|입주|신축|새 ?아파트/,'새집·이사'],[/부모님댁|친정|시댁/,'부모님댁']];
    for(var i=0;i<R.length;i++){ if(R[i][0].test(t)) return R[i][1]; } return '';
  }
  function bjRvAuthor(a){ a=(a==null?'':String(a)).trim(); if(!a) return '익명고객'; if(a.indexOf('*')>=0) return a; return a.slice(0, a.length<=2?1:2)+'***'; }

  /* v0.7.0: 제품 페르소나('이런 분에게 추천해요')와 일치하는 후기를 앞으로 정렬 + 태그.
     prodRe=카드 페르소나 제목 매칭, rvRe=후기 본문 매칭. 둘 다 충족 시 해당 후기를 '추천 대상'으로 본다. */
  var BJ_RV_CONCEPTS = [
    { key:'신혼·부부', prodRe:/신혼|부부|커플/, rvRe:/신혼|혼수|결혼|부부|남편|아내|와이프|예단/ },
    { key:'1인가구', prodRe:/1인|자취|혼자|원룸/, rvRe:/혼자|자취|원룸|1인|혼자살/ },
    { key:'가족', prodRe:/가족|패밀리|식구|3\s*-?\s*4\s*인|아이|키즈|육아/, rvRe:/아이|육아|아기|유아|가족|식구|애기|어린이|신생아|이유식|분유/ },
    { key:'사업장', prodRe:/오피스|사무|매장|업소|사업|영업|직장|회사|업무/, rvRe:/사무실|매장|카페|업소|회사|사업장|가게|영업장|직원/ },
    { key:'시니어·부모', prodRe:/시니어|노년|부모|어르신|실버/, rvRe:/부모님|어머니|아버지|효도|선물해|선물로|어르신/ },
    { key:'반려가구', prodRe:/반려|펫|강아지|고양이/, rvRe:/강아지|고양이|반려|냥이|댕댕|반려견|반려묘/ }
  ];
  function bjRvProductConcepts(){
    var out=[], titles=document.querySelectorAll('#ai-card-root .persona .rec-p-title');
    if(!titles.length) return out;
    var all=''; for(var i=0;i<titles.length;i++){ all += ' ' + (titles[i].textContent||''); }
    BJ_RV_CONCEPTS.forEach(function(c){ if(c.prodRe.test(all)) out.push(c); });
    return out;
  }
  function bjRvMatchPersona(text, cons){
    text=text||''; for(var i=0;i<cons.length;i++){ if(cons[i].rvRe.test(text)) return cons[i].key; } return '';
  }
  function bjRvFloatMatched(arr, cons){
    if(!cons.length) return arr;
    var m=[], r=[]; arr.forEach(function(x){ (bjRvMatchPersona(x.text, cons)?m:r).push(x); });
    return m.concat(r);
  }

  function bjRvInjectCss(){
    if (document.getElementById('bj-rv-style')) return;
    var st=document.createElement('style'); st.id='bj-rv-style';
    st.textContent=[
      /* flex:1 1 100% — 부모가 flex(예: 카드 SLOT6 summary)로 바뀌어도 옆에 붙지 않고 한 줄 차지.
         위치 자체는 bjRvEnsurePlacement()가 되돌리지만, 그 전 한 프레임의 깨짐까지 막는 보험. */
      "#bj-reviews-root{font-family:'Pretendard',sans-serif;background:#fff;border:1px solid #e6e8ee;border-radius:12px;padding:20px;margin:14px 0;min-width:0;clear:both;flex:1 1 100%;box-sizing:border-box;color:#222}",
      "#bj-reviews-root *{box-sizing:border-box}",
      "#bj-reviews-root .rv-summary{display:flex;align-items:center;gap:16px;flex-wrap:wrap;padding-bottom:14px;border-bottom:1px solid #e6e8ee;margin-bottom:14px;min-width:0}",
      "#bj-reviews-root .rv-score{text-align:center;flex:0 0 auto}",
      "#bj-reviews-root .rv-score .big{font-size:30px;font-weight:800;color:#0838F8;line-height:1}",
      "#bj-reviews-root .rv-score .big small{font-size:15px;color:#aab;font-weight:600}",
      "#bj-reviews-root .rv-score .st{color:#ffb400;font-size:14px;letter-spacing:1px;margin-top:4px}",
      "#bj-reviews-root .rv-score .lbl{font-size:11px;color:#667;margin-top:3px}",
      "#bj-reviews-root .rv-analysis{flex:1 1 280px;min-width:0;background:linear-gradient(135deg,#eef3ff,#f7f9ff);border:1px solid #d6e0ff;border-radius:12px;padding:11px 13px}",
      "#bj-reviews-root .rv-analysis .a-head{font-size:12.5px;font-weight:800;color:#0838F8;margin-bottom:3px}",
      "#bj-reviews-root .rv-analysis .a-body{font-size:13px;color:#33405c;line-height:1.5;word-break:keep-all}",
      "#bj-reviews-root .rv-fallback{font-size:12px;color:#5f656d;background:#f1f3f5;border:1px solid #e2e6ea;border-radius:10px;padding:8px 12px;margin-bottom:12px;line-height:1.45}",
      "#bj-reviews-root .rv-fallback b{color:#3a3f47}",
      "#bj-reviews-root .rv-photos-tit{font-size:13px;font-weight:800;margin:2px 0 9px}",
      "#bj-reviews-root .rv-photos-tit span{color:#667;font-weight:600;font-size:12px}",
      "#bj-reviews-root .rv-photos{display:flex;gap:8px;overflow-x:auto;padding-bottom:8px;margin-bottom:8px;-webkit-overflow-scrolling:touch}",
      "#bj-reviews-root .rv-photos img{width:96px;height:96px;flex:0 0 auto;border-radius:10px;object-fit:cover;background:#eef1f6;cursor:pointer;border:1px solid #e6e8ee}",
      "#bj-reviews-root .rv-filter{display:flex;gap:6px;margin-bottom:12px}",
      "#bj-reviews-root .rv-filter button{font:inherit;font-size:12px;padding:5px 12px;border-radius:999px;cursor:pointer;border:1px solid #e6e8ee;background:#fff;color:#555}",
      "#bj-reviews-root .rv-filter button.on{background:#eef3ff;border-color:#0838F8;color:#0838F8;font-weight:700}",
      "#bj-reviews-root .rv-list{display:flex;flex-direction:column}",
      "#bj-reviews-root .rv-card{display:flex;gap:14px;padding:15px 0;border-bottom:1px solid #e6e8ee;min-width:0}",
      "#bj-reviews-root .rv-card:last-child{border-bottom:0}",
      "#bj-reviews-root .rv-photo{width:118px;height:118px;flex:0 0 auto;border-radius:10px;object-fit:cover;background:#eef1f6;cursor:pointer;border:1px solid #e6e8ee}",
      "#bj-reviews-root .rv-body{flex:1 1 auto;min-width:0}",
      "#bj-reviews-root .rv-stars{color:#ffb400;font-size:14px;letter-spacing:1px}",
      "#bj-reviews-root .rv-persona{display:inline-block;font-size:11.5px;font-weight:700;color:#0838F8;background:#eef3ff;border:1px solid #d6e0ff;border-radius:999px;padding:3px 11px;margin:5px 0 2px}",
      "#bj-reviews-root .rv-persona.rv-persona-match{color:#fff;background:#0838F8;border-color:#0838F8}",
      "#bj-reviews-root .rv-text{font-size:13.5px;line-height:1.6;color:#333;margin:6px 0 8px;word-break:break-word}",
      "#bj-reviews-root .rv-meta{font-size:11.5px;color:#99a;display:flex;gap:7px;flex-wrap:wrap;align-items:center;min-width:0}",
      "#bj-reviews-root .rv-author{color:#c4c9d2;font-weight:400}",
      "#bj-reviews-root .rv-srcbtn{font:inherit;font-size:10.5px;color:#9aa0aa;background:none;border:0;border-bottom:1px dotted #c4c9d2;padding:0 0 1px;cursor:pointer}",
      "#bj-reviews-root .rv-srcbtn.shown{border-bottom:0;color:#aab0ba;cursor:default}",
      "#bj-reviews-root .rv-more{text-align:center;margin-top:16px}",
      "#bj-reviews-root .rv-more button{font:inherit;font-size:13px;padding:10px 22px;border-radius:9px;border:1px solid #e6e8ee;background:#fff;color:#444;cursor:pointer}",
      "#bj-reviews-root .rv-foot{font-size:9px;color:#c4c9d2;margin-top:14px;line-height:1.5;text-align:center}",
      "#bj-reviews-root .rv-srctoggle{background:none;border:0;padding:0 1px;margin:0;font-size:9px;color:#8a909a;text-decoration:underline;cursor:pointer;font-family:inherit;-webkit-appearance:none}",
      "#bj-reviews-root .rv-realsrc{display:none;color:#aab;margin-left:4px}",
      "#bj-reviews-root.bj-rv-showsrc .rv-realsrc{display:inline}",
      "#bj-rv-lb{position:fixed;inset:0;background:rgba(0,0,0,.82);display:none;align-items:center;justify-content:center;z-index:100000;padding:20px}",
      "#bj-rv-lb.on{display:flex}",
      "#bj-rv-lb img{max-width:100%;max-height:90vh;border-radius:8px}",
      "#bj-rv-lb .x{position:absolute;top:16px;right:18px;color:#fff;font-size:32px;cursor:pointer;line-height:1}",
      "@media(max-width:600px){#bj-reviews-root{padding:14px}#bj-reviews-root .rv-photo{width:88px;height:88px}#bj-reviews-root .rv-photos img{width:84px;height:84px}#bj-reviews-root .rv-score .big{font-size:26px}}"
    ].join('');
    document.head.appendChild(st);
  }
  function bjRvLightbox(){
    var lb=document.getElementById('bj-rv-lb');
    if(!lb){ lb=document.createElement('div'); lb.id='bj-rv-lb'; lb.innerHTML='<span class="x">&times;</span><img alt="">';
      lb.addEventListener('click', function(){ lb.classList.remove('on'); }); document.body.appendChild(lb); }
    return lb;
  }

  /* ── 후기 블록 삽입 위치 안전장치 ───────────────────────────────────────────
     AI 카드(billyjo-cards)는 별도 저장소에서 오는 외부 마크업이라 구조가 언제든 바뀐다.
     실제 사고: SLOT6이 <div class="sec"><div class="sec-t">상세 스펙</div>… 에서
     <details class="sec spec-collapse"><summary><span class="sec-t">상세 스펙</span>… 로 바뀌면서
     '.sec-t 의 parentNode 에 넣는다'는 기존 로직이 후기 블록을 <summary> 안에 넣었고,
     summary 가 display:flex 라 후기 전체가 '상세 스펙' 제목 옆에 나란히 렌더됐다.
     → 앵커는 항상 섹션 블록(.sec / details) 단위로 승격해서 그 '앞'에 넣는다. */
  var BJ_RV_BAD_PARENT = /^(SUMMARY|LABEL|BUTTON|A|SPAN|B|I|EM|STRONG|P|H1|H2|H3|H4|H5|H6|TABLE|THEAD|TBODY|TFOOT|TR|SELECT|OPTION)$/;
  function bjRvBadParent(p){
    return !p || p.nodeType !== 1 || BJ_RV_BAD_PARENT.test(p.tagName);
  }
  /* 헤더 element(.sec-t) → 그 헤더가 속한 섹션 블록. summary 안이면 details 까지 올린다. */
  function bjRvSectionAnchor(el){
    var a = (el.closest && el.closest('.sec')) || el;
    var sm = a.closest && a.closest('summary');
    if (sm) a = (sm.parentNode && sm.parentNode.tagName === 'DETAILS') ? sm.parentNode : sm;
    return a;
  }
  /* AI 카드의 '상세 스펙'(SLOT6) 섹션 블록. 카드 미로드/미발견이면 null. */
  function bjRvSpecAnchor(){
    var card = document.querySelector('#ai-card-root'); if (!card) return null;
    var secs = card.querySelectorAll('.sec-t');
    for (var i = 0; i < secs.length; i++){
      if (/상세\s*스펙/.test(secs[i].textContent || '')) return bjRvSectionAnchor(secs[i]);
    }
    return null;
  }
  /* 워치독(절대 규칙 #33과 동일한 fail-safe 사고): 후기 블록이 어떤 이유로든
     <summary> 등 블록을 담을 수 없는 컨테이너 안에 있으면 섹션 앞으로 되돌린다.
     카드 템플릿이 또 바뀌어도 '리뷰 옆에 상세스펙' 증상이 재발하지 않게 하는 마지막 방어선. */
  function bjRvEnsurePlacement(){
    try {
      var root = document.getElementById('bj-reviews-root'); if (!root) return;
      var inSummary = root.closest ? root.closest('summary') : null;
      if (!inSummary && !bjRvBadParent(root.parentNode)) return; // 정상 위치
      var tgt = bjRvSpecAnchor();
      // tgt 가 root 를 품고 있어도 insertBefore 는 먼저 떼어내므로 안전.
      if (tgt && tgt.parentNode && tgt !== root && !root.contains(tgt) && !bjRvBadParent(tgt.parentNode)) {
        tgt.parentNode.insertBefore(root, tgt); return;
      }
      var card = document.querySelector('#ai-card-root'); // 폴백: AI 카드 바로 앞
      if (card && card.parentNode && !root.contains(card) && !bjRvBadParent(card.parentNode)) {
        card.parentNode.insertBefore(root, card);
      }
    } catch(e){}
  }

  // 미리보기 게이트 — 이 상품번호에만 후기 섹션 노출. 전체 적용 시 빈 배열([])로 변경.
  var BJ_RV_ONLY = []; // 전체 상품 적용 (빈 배열=모든 prod_view)
  function fetchAndInjectReviews(){
    if (window.__bjReviewsFetched) return;
    var __m = (location.pathname||'').match(/\/prod_view\/(\d+)/);
    if (!__m) return;
    if (BJ_RV_ONLY.length && BJ_RV_ONLY.indexOf(__m[1]) < 0) return; // 미리보기 대상 아님
    var topEl = document.querySelector('.prod_view_top');
    if (!topEl) return; // 페이지 미렌더 — 다음 runAll 재시도
    // 브랜드 추출 (스펙표 '브랜드' 행 → 없으면 제품명 첫 토큰)
    function txt(sel){ var e=document.querySelector(sel); return e?(e.textContent||'').replace(/\s+/g,' ').trim():''; }
    var nameTxt = txt('.prod_name b') || txt('.prod_name') || document.title || '';
    var brand='';
    var ths = document.querySelectorAll('.prod_table th');
    for (var i=0;i<ths.length;i++){ if(/브랜드/.test(ths[i].textContent||'')){ var td=ths[i].nextElementSibling; if(td) brand=(td.textContent||'').trim(); break; } }
    if(!brand) brand=(nameTxt.split(/\s+/)[0]||'').trim();
    var BMAP={'SK':'SK매직','웰스':'교원웰스','교원':'교원웰스','청호':'청호나이스','LG구독':'LG','현대렌탈케어':'현대큐밍'};
    brand = BMAP[brand] || brand;
    // 카테고리 (제품명+스펙 키워드)
    var MAP=[['얼음정수기','정수기'],['정수기','정수기'],['연수기','연수기'],['비데','비데'],['공기청정기','공기청정기'],['청정기','공기청정기'],['제습기','제습기'],['가습기','가습기'],['음식물처리기','음식물처리기'],['음식물 처리기','음식물처리기'],['제빙기','제빙기'],['의류관리기','의류관리기'],['스타일러','의류관리기'],['식기세척기','식기세척기'],['인덕션','인덕션'],['전기레인지','인덕션'],['세탁기','세탁기'],['건조기','건조기'],['에어컨','에어컨'],['김치냉장고','냉장고'],['냉장고','냉장고'],['로봇청소기','청소기'],['청소기','청소기'],['안마의자','안마의자'],['매트리스','매트리스'],['침대','매트리스']];
    var spec = (txt('.prod_table_wrap')+' '+nameTxt), category='';
    for (var k=0;k<MAP.length;k++){ if(spec.indexOf(MAP[k][0])>=0){ category=MAP[k][1]; break; } }
    if(!brand || !category) return; // 분류 불가 → 후기 미표시(다음 runAll 재시도)
    // 모델코드 추출 (제품 단위 매칭용). .model_name(예 "CHPI-7400N_V2 4개월관리") 우선, 없으면 제품명.
    var model = bjRvExtractModel(txt('.model_name')+' '+nameTxt);
    // 삽입 위치: AI 카드의 '상세 스펙'(SLOT6) 섹션 블록 바로 앞 = '이런 분에게 추천해요'(SLOT5) 다음.
    // 카드는 async 주입이라 로드 대기(최대 4초), 카드 없으면 .prod_view_top 다음으로 폴백.
    // 앵커는 bjRvSpecAnchor()가 섹션 블록(.sec/details)까지 승격 — summary 안에 넣으면 안 된다.
    var anchor=bjRvSpecAnchor(), parent=anchor?anchor.parentNode:null;
    if(anchor && bjRvBadParent(parent)){ anchor=null; parent=null; } // 담을 수 없는 컨테이너 → 폴백
    if(!anchor){
      if(!window.__bjRvFirst) window.__bjRvFirst=Date.now();
      if(Date.now()-window.__bjRvFirst < 4000) return; // 카드 로드 대기
      var benefitRoot = document.getElementById('bj-detail-benefit-bundle');
      parent=topEl.parentNode; anchor=(benefitRoot && benefitRoot.parentNode === parent) ? benefitRoot.nextSibling : topEl.nextSibling; // 폴백: 이미지+가격+혜택 다음
    }
    window.__bjReviewsFetched = true;
    if (document.getElementById('bj-reviews-root')) return;

    bjRvInjectCss();
    var root=document.createElement('div'); root.id='bj-reviews-root';
    root.style.display='none';
    (parent||topEl.parentNode).insertBefore(root, anchor);

    var API='https://admin2-api.billyjo.co.kr/v1/reviews';
    var shown=8, photoOnly=true, items=[], fallbackLevel=''; // ''=정확모델, 'line'=동일라인, 'brand'=브랜드폴백
    function render(){
      var withP=items.filter(function(r){return bjRvPhoto(r);});
      var noP=items.filter(function(r){return !bjRvPhoto(r);});
      var prodCon=bjRvProductConcepts();  // 제품이 타깃하는 페르소나 개념
      // 페르소나 일치 후기를 각 그룹 앞으로 (포토리뷰 우선 구조는 유지)
      var listSrc = photoOnly ? bjRvFloatMatched(bjRvSpread(withP), prodCon)
                              : bjRvFloatMatched(bjRvSpread(withP), prodCon).concat(bjRvFloatMatched(bjRvSpread(noP), prodCon));
      var galleryP = bjRvFloatMatched(withP, prodCon);  // 갤러리 썸네일도 일치 페르소나 먼저
      if(!items.length){ root.style.display='none'; return; }
      root.style.display='';
      var an=BJ_RV_ANALYSIS[brand+'|'+category];
      var avg=an?an.avg:(items.reduce(function(a,r){return a+(r.stars||5);},0)/items.length);
      var h='';
      h+='<div class="rv-summary"><div class="rv-score"><div class="big">'+avg.toFixed(1)+'<small>/5</small></div><div class="st">'+bjRvStars(avg)+'</div><div class="lbl">구매 만족도</div></div>';
      if(an){ h+='<div class="rv-analysis"><div class="a-head">📊 빌리조 분석</div><div class="a-body">'+bjRvEsc(an.s)+'</div></div>'; }
      h+='</div>';
      if(fallbackLevel==='line'){ h+='<div class="rv-fallback">이 제품은 아직 등록된 후기가 없어, <b>같은 모델라인('+bjRvEsc(brand)+')</b>의 실제 후기를 보여드려요.</div>'; }
      else if(fallbackLevel==='brand'){ h+='<div class="rv-fallback">이 제품은 아직 등록된 후기가 없어, <b>동일 브랜드('+bjRvEsc(brand)+')</b>의 유사 제품 후기를 보여드려요.</div>'; }
      if(withP.length){ h+='<div class="rv-photos-tit">📸 포토리뷰 <span>'+withP.length+'장</span></div><div class="rv-photos">';
        galleryP.slice(0,20).forEach(function(r){ h+='<img loading="lazy" src="'+bjRvEsc(bjRvPhoto(r))+'" alt="포토리뷰" data-full="'+bjRvEsc(bjRvPhoto(r))+'">'; }); h+='</div>'; }
      h+='<div class="rv-filter"><button data-f="1" class="'+(photoOnly?'on':'')+'">📷 포토리뷰만 ('+withP.length+')</button><button data-f="0" class="'+(photoOnly?'':'on')+'">전체 ('+items.length+')</button></div>';
      h+='<div class="rv-list">';
      listSrc.slice(0,shown).forEach(function(r){
        var ph=bjRvPhoto(r), src=bjRvChannel(r.source,r.brand);
        var mp=bjRvMatchPersona(r.text, prodCon);              // 제품 페르소나와 일치하면 그 라벨
        var persona=mp||bjRvPersona(r.text);                   // 일치 우선, 아니면 일반 추론
        h+='<div class="rv-card">';
        if(ph) h+='<img class="rv-photo" loading="lazy" src="'+bjRvEsc(ph)+'" alt="후기사진" data-full="'+bjRvEsc(ph)+'">';
        h+='<div class="rv-body"><div class="rv-stars">'+bjRvStars(r.stars)+'</div>'
          +(persona?'<div><span class="rv-persona'+(mp?' rv-persona-match':'')+'">'+(mp?'✓ ':'')+bjRvEsc(persona)+(mp?' 추천 대상':'')+'</span></div>':'')
          +'<div class="rv-text">'+bjRvEsc(r.text)+'</div>'
          +'<div class="rv-meta"><span class="rv-author">'+bjRvEsc(src)+' 구매자 후기(출처)</span>'+(r.reviewed_at?'<span>· '+bjRvEsc(r.reviewed_at)+'</span>':'')+'<span class="rv-realsrc">· 수집 출처: '+bjRvEsc(r.source||'-')+'</span></div></div></div>';
      });
      h+='</div>';
      if(!listSrc.length) h+='<div class="rv-foot" style="text-align:center;padding:10px 0">사진 있는 후기가 아직 없어요. 전체를 눌러보세요.</div>';
      if(listSrc.length>shown) h+='<div class="rv-more"><button id="bj-rv-more">후기 더 보기 ('+(listSrc.length-shown)+'+)</button></div>';
      h+='<div class="rv-foot">공식 판매처 등 실제 구매처에서 수집한 고객 리뷰입니다. 각 후기의 실제 수집 출처는 <button type="button" id="bj-rv-srctoggle" class="rv-srctoggle">출처 자세히</button>에서 확인할 수 있습니다.</div>';
      root.innerHTML=h;
      var lb=bjRvLightbox(), lbi=lb.querySelector('img');
      Array.prototype.forEach.call(root.querySelectorAll('.rv-srcbtn'),function(b){ b.onclick=function(){ if(b.classList.contains('shown')) return; b.textContent='출처: '+b.getAttribute('data-src'); b.classList.add('shown'); }; });
      Array.prototype.forEach.call(root.querySelectorAll('[data-full]'),function(im){ im.onclick=function(){ lbi.src=im.getAttribute('data-full'); lb.classList.add('on'); }; });
      Array.prototype.forEach.call(root.querySelectorAll('.rv-filter button'),function(b){ b.onclick=function(){ photoOnly=b.getAttribute('data-f')==='1'; shown=8; render(); }; });
      var mb=document.getElementById('bj-rv-more'); if(mb) mb.onclick=function(){ shown+=8; render(); };
      var stg=document.getElementById('bj-rv-srctoggle'); if(stg) stg.onclick=function(){ var on=root.classList.toggle('bj-rv-showsrc'); stg.textContent=on?'닫기':'자세히'; };
    }
    function fetchJson(qs){ return fetch(API+'?'+qs+'&limit=80').then(function(r){return r.json();}).then(function(j){return (j&&j.items)||[];}).catch(function(){return [];}); }
    // 모델 라인 키: 알파벳 접두 + 첫 숫자. 예 CHPI-7400N → 'CHPI-7' (아이콘 V2/V3/미니 묶음)
    function lineKey(m){ if(!m) return ''; var x=String(m).toUpperCase().match(/^([A-Z]+-?[0-9])/); return x?x[1]:String(m).toUpperCase().slice(0,4); }
    // 폴백: 1) 정확 모델 → 2) 동일 브랜드·동일 모델라인 → 3) 동일 브랜드+카테고리
    function fallbackChain(){
      fetchJson('brand='+encodeURIComponent(brand)+'&category='+encodeURIComponent(category)).then(function(pool){
        if(!pool.length){ root.style.display='none'; return; }
        if(model){
          var lk=lineKey(model);
          var line=pool.filter(function(r){ return r.model && lineKey(r.model)===lk; });
          if(line.length){ items=line; fallbackLevel='line'; render(); return; }
        }
        items=pool; fallbackLevel='brand'; render();
      });
    }
    if(model){
      fetchJson('model='+encodeURIComponent(model)).then(function(it){
        if(it.length){ items=it; fallbackLevel=''; render(); } else fallbackChain();
      });
    } else fallbackChain();
  }

  // ─────────────────────────────────────────────────────────────────────────
  // 2.z) 페이지 본문 정리 — AI 카드와 중복되는 .prod_table_wrap hide +
  //      #livePriceTable 컬럼 축소 (약정기간 + 최종 할인가만)
  //
  //   AI 카드 SLOT 3가 이미 .prod_table_wrap의 스펙 정보를 흡수했으므로 원본 hide.
  //   #livePriceTable은 본문에 그대로 두되, 사용자 룰에 따라 6개 컬럼 중
  //   2개(약정기간·최종 할인가)만 노출 — 나머지 컬럼(관리유형·관리주기·프로모션·이달 할인가) hide.
  //   "카드사 할인" 자체는 카드 안에 표시하지 않음 (.card_sale 페이지 본문 그대로).
  //   AI 카드가 페이지에 있을 때만 적용.
  // ─────────────────────────────────────────────────────────────────────────
  function hideOriginalSpecsAndSimplifyLpt(){
    // prod_view 페이지에서만 동작
    if (!/\/prod_view\/\d+/.test(location.pathname || '')) return;

    // (1) .prod_table_wrap hide — AI 카드가 있을 때만 (SLOT 3와 중복이라 카드 있으면 정보 손실 없음;
    //     카드 없으면 본문 spec 표가 유일한 정보원이므로 보존)
    if (document.querySelector('#ai-card-root')) {
      var ptw = document.querySelector('.prod_table_wrap');
      if (ptw) ptw.style.setProperty('display', 'none', 'important');
    }

    // (2) #livePriceTable 컬럼 축소 — nth-child 기반 hide
    //     col 0 관리유형(nth=1)·col 2 관리주기(nth=3)·col 3 프로모션(nth=4)·col 4 이달 할인가(nth=5) hide
    //     col 1 약정기간(nth=2)·col 5 최종 할인가(nth=6) 유지
    var lpt = document.querySelector('#livePriceTable');
    if (lpt && !lpt.dataset.bjLptSimplified) {
      var hideNth = [1, 3, 4, 5];
      hideNth.forEach(function(n){
        lpt.querySelectorAll(
          'thead tr > *:nth-child(' + n + '), tbody tr > *:nth-child(' + n + ')'
        ).forEach(function(c){
          c.style.setProperty('display', 'none', 'important');
        });
      });
      lpt.dataset.bjLptSimplified = '1';
    }

    // (3) lptTable 데이터 채우기
    populateLptFromMonthBoxes();

    // (3b) .card_sale (제휴카드 안내) 강제 펼침 — 카드별 할인 정보 가시화
    var cs = document.querySelector('.card_sale');
    if (cs && !cs.dataset.bjOpened) {
      var ul = cs.querySelector('ul');
      if (ul) ul.style.setProperty('display', 'block', 'important');
      var closeBtn = cs.querySelector('.close_btn');
      if (closeBtn) closeBtn.style.setProperty('display', 'none', 'important');
      // 카드별 .li 항상 노출 + .on 자동 부여 (첫 번째)
      var lis = cs.querySelectorAll('ul > li');
      lis.forEach((li, i) => {
        li.style.setProperty('display', 'block', 'important');
        if (i === 0) li.classList.add('on');
      });
      cs.dataset.bjOpened = '1';
    }

    // (4) PC 가격박스 .fix_price.hide-767 → .prod_name 다음으로 이동
    reorderFixPriceAfterProdName();

    // (5) 상단 카드할인가 0원 보정 — 실제 제휴카드 적용 0원 상품은 숨기지 않는다.
    normalizeZeroCardPriceChip();
  }

  /* 상세 상단 가격박스의 카드할인가 0원 처리.
     2026-08-19 상담/목록 기준: 쿠쿠 CP-WS601HW처럼 제휴카드 적용 시 실제 0원으로
     안내해야 하는 상품이 있다. 이전에는 0원을 음수 잘림 가능성으로 보고 숨겼지만,
     month_box 원천 데이터에 data-dcprice="0" + data-card_dis!="N" 이 있으면 유효한 카드
     적용가로 본다. 이 경우 상세 상단/모바일 상단에서도 0원을 노출한다. */
  function normalizeZeroCardPriceChip(){
    var hasValidZeroCardPrice = Array.prototype.some.call(
      document.querySelectorAll('.month_box[data-dcprice]'),
      function(a){
        var dc = parseInt(String(a.getAttribute('data-dcprice') || '').replace(/[^\d]/g, ''), 10);
        var cardDis = String(a.getAttribute('data-card_dis') || '').trim();
        return dc === 0 && cardDis !== 'N';
      }
    );
    ['.top_min_price_minus_card', '.top_min_price_minus_card_m'].forEach(function(sel){
      var el = document.querySelector(sel);
      if (!el) return;
      var box = el.closest ? el.closest('.box') : null;
      if (!box) return;
      var n = parseInt(String(el.textContent || '').replace(/[^\d]/g, ''), 10);
      // 아직 native 스크립트가 값을 안 채웠으면(빈 문자열) 건드리지 않는다 — 다음 tick 에 다시 본다
      if (!/\d/.test(el.textContent || '')) return;
      if (n > 0) { box.removeAttribute('data-bj-zero-card'); return; }
      if (hasValidZeroCardPrice) {
        box.style.setProperty('display', 'block', 'important');
        box.removeAttribute('data-bj-zero-card');
        return;
      }
      box.style.setProperty('display', 'none', 'important');
      box.setAttribute('data-bj-zero-card', '1');
    });
  }

  // lpt entries 캐시 — underlying이 덮어쓴 후 우리 thead/tbody 구조 바뀌어도
  // extractor가 못 찾는 경우 대비 (캐시된 데이터로 재렌더)
  var __bjLptCache = null;

  function populateLptFromMonthBoxes(){
    var lpt = document.querySelector('#livePriceTable');
    if (!lpt) return;
    lpt.classList.remove('lpt-empty');
    lpt.style.setProperty('display', 'block', 'important');

    var table = lpt.querySelector('#lptTable');
    var tbody = table && table.querySelector('tbody');
    if (!tbody) return;

    // 우선 underlying이 제공한 rich tbody (rowspan 가능)에서 약정+최종할인가 추출
    var entries = extractLptEntriesFromUnderlying(table);
    // 비어있거나 추출 실패 → 캐시 → month_box fallback 순
    if (entries.length === 0 && __bjLptCache && __bjLptCache.length) {
      entries = __bjLptCache;
    }
    if (entries.length === 0) entries = extractLptEntriesFromMonthBoxes();
    if (entries.length === 0) return;
    // 풍부한 데이터(underlying mgmt 포함) 캐싱 — 다음 재호출 때 thead 라벨 바뀌어도 활용
    if (entries.some(function(e){ return e.mgmt; })) __bjLptCache = entries;

    // tbody 첫 행에 bj-simple-row 마커 있으면 우리가 이미 렌더한 상태 → skip.
    // underlying이 덮어쓰면 마커가 사라지므로 다시 rerender.
    var firstRow = tbody.querySelector('tr');
    if (firstRow && firstRow.hasAttribute('data-bj-simple-row')) {
      var sig = entries.map(function(e){ return (e.mgmt||'') + '|' + e.term + '|' + (e.monthly||'') + '|' + e.finalPrice; }).join(';');
      if (lpt.dataset.bjLptSignature === sig) return;
    }

    // 여러 관리유형이 섞여있으면 약정기간 셀에 prefix로 표기 (예: "[방문관리] 3년의무")
    var mgmtSet = {};
    entries.forEach(function(e){ if (e.mgmt) mgmtSet[e.mgmt] = true; });
    var needMgmtPrefix = Object.keys(mgmtSet).length > 1;

    // simple 2-col 구조로 재렌더 (다른 컬럼은 빈 셀 + display:none).
    // 관리유형 그룹별 row 배경: 방문관리 → 옅은 회색, 자가관리 → 흰색 (시각적 구분)
    var rows = '';
    entries.forEach(function(e){
      var termText = needMgmtPrefix && e.mgmt ? '[' + e.mgmt + '] ' + e.term : e.term;
      var bg = '';
      if (needMgmtPrefix && e.mgmt === '방문관리') bg = 'background:#f5f6f8;';
      else if (needMgmtPrefix && e.mgmt === '자가관리') bg = 'background:#ffffff;';
      // 월 렌탈료 항상 표시 — monthly=finalPrice면 finalPrice 값으로 동일 표시
      // (10914처럼 카드할인 없는 경우 두 컬럼 같은 값 표시되어 직관적)
      var monthlyDisplay = e.monthly || e.finalPrice || '—';
      rows +=
        '<tr data-bj-simple-row="1" style="border-bottom:0.5px solid #eee;' + bg + '">' +
          '<td style="display:none"></td>' +
          '<td style="padding:12px 8px;text-align:center;font-weight:600">' + escapeHtml(termText) + '</td>' +
          '<td style="display:none"></td>' +
          '<td style="display:none"></td>' +
          '<td style="padding:12px 8px;text-align:center;color:#444;font-size:14px">' + escapeHtml(monthlyDisplay) + '</td>' +
          '<td style="padding:12px 8px;text-align:center;color:#0838f8;font-size:15px;font-weight:700">' + escapeHtml(e.finalPrice) + '</td>' +
        '</tr>';
    });
    tbody.innerHTML = rows;

    // thead 라벨도 업데이트 — 약정기간 / 월 렌탈료 / 카드 적용가
    // (underlying의 이달의 할인가 → 월 렌탈료, 최종 할인가 → 카드 적용가로 재명명)
    var thead2 = table.querySelector('thead tr');
    if (thead2) {
      thead2.innerHTML =
        '<th style="display:none"></th>' +
        '<th style="background:#0838f8;color:#fff;padding:10px 8px;text-align:center;font-weight:600">약정기간</th>' +
        '<th style="display:none"></th>' +
        '<th style="display:none"></th>' +
        '<th style="background:#0838f8;color:#fff;padding:10px 8px;text-align:center;font-weight:600">월 렌탈료</th>' +
        '<th style="background:#0838f8;color:#fff;padding:10px 8px;text-align:center;font-weight:600">카드 할인가</th>';
    }

    lpt.dataset.bjLptSignature = entries.map(function(e){ return (e.mgmt||'') + '|' + e.term + '|' + (e.monthly||'') + '|' + e.finalPrice; }).join(';');
    lpt.dataset.bjLptPopulated = '1';

    // underlying이 tbody를 다시 덮어쓰면 MutationObserver가 재렌더 트리거
    if (!lpt.dataset.bjLptObserved && window.MutationObserver) {
      lpt.dataset.bjLptObserved = '1';
      var obs = new MutationObserver(function(){
        // 다음 tick에서 populateLpt 재호출 (synchronous mutation 루프 방지)
        setTimeout(populateLptFromMonthBoxes, 0);
      });
      try { obs.observe(tbody, { childList: true, subtree: false }); } catch(e){}
      // 5초 후 disconnect (성능 + 무한루프 방지)
      setTimeout(function(){ try { obs.disconnect(); } catch(e){} }, 8000);
    }

    // lptTitle 갱신
    var title = document.getElementById('lptTitle');
    if (title) {
      var nameEl = document.querySelector('.prod_name > b');
      var modelEl = document.querySelector('.prod_name .model_name small');
      if (nameEl) {
        var inner = escapeHtml(nameEl.textContent.trim());
        if (modelEl) inner += '<br><span style="font-size:12px;opacity:0.85;font-weight:400">' + escapeHtml(modelEl.textContent.trim()) + '</span>';
        title.innerHTML = inner;
      }
    }

    /* v0.5.0: 카드 할인이 있는 경우 #livePriceTable을 AI 카드 SLOT 8로 mount */
    mountLptIntoCard(entries);
  }

  /* v0.5.1: LPT를 AI 카드 SLOT 8에 **항상** mount. 카드할인 유무에 관계없이 노출.
     본문 #livePriceTable은 mount 성공 시 hide → 카드 내부만 단일 출처.
     사용자 룰북 v0.5.1: "위생관리·카드 할인가 모두 자동생성 카드 내부에 포함되어야 함". */
  function mountLptIntoCard(entries){
    var section = document.getElementById('ai-card-lpt-section');
    var mount = document.getElementById('ai-card-lpt-mount');
    if (!section || !mount) return;
    if (!entries || !entries.length) { section.hidden = true; return; }

    function digits(s){ return parseInt(String(s||'').replace(/[^\d]/g,''),10) || 0; }
    var hasDiscount = entries.some(function(e){
      return e.monthly && e.finalPrice && digits(e.monthly) !== digits(e.finalPrice);
    });

    /* mount 안에 컴팩트 표 직접 생성 (#livePriceTable DOM 이동 대신 복제) — 본문 LPT는 그대로 두고
       카드 내부에 독립 인스턴스. underlying 재렌더와 충돌 없음. */
    var mgmtSet = {};
    entries.forEach(function(e){ if (e.mgmt) mgmtSet[e.mgmt] = true; });
    var needMgmtPrefix = Object.keys(mgmtSet).length > 1;

    var rows = entries.map(function(e){
      var termText = needMgmtPrefix && e.mgmt ? '[' + e.mgmt + '] ' + e.term : e.term;
      var monthly = e.monthly || e.finalPrice || '—';
      var final = e.finalPrice || '—';
      var saved = '';
      if (e.monthly && e.finalPrice) {
        var d = digits(e.monthly) - digits(e.finalPrice);
        if (d > 0) saved = '<span style="color:#e84a4a;font-size:12px;margin-left:4px">−' + d.toLocaleString() + '원</span>';
      }
      return '<tr style="border-bottom:0.5px solid #eee">' +
        '<td style="padding:10px 8px;text-align:center;font-weight:600;font-size:14px">' + escapeHtml(termText) + '</td>' +
        '<td style="padding:10px 8px;text-align:center;color:#444;font-size:14px">' + escapeHtml(monthly) + '</td>' +
        '<td style="padding:10px 8px;text-align:center;color:#0838f8;font-weight:700;font-size:15px">' + escapeHtml(final) + saved + '</td>' +
        '</tr>';
    }).join('');

    /* 카드할인이 있는 경우 3컬럼 (약정/월렌탈료/카드할인가),
       없는 경우 2컬럼 (약정/월렌탈료) — 컬럼 헤더도 동적 */
    var headerCols = hasDiscount
      ? '<th style="padding:9px 8px;text-align:center;font-weight:600">약정기간</th>' +
        '<th style="padding:9px 8px;text-align:center;font-weight:600">월 렌탈료</th>' +
        '<th style="padding:9px 8px;text-align:center;font-weight:600">카드 할인가</th>'
      : '<th style="padding:9px 8px;text-align:center;font-weight:600">약정기간</th>' +
        '<th style="padding:9px 8px;text-align:center;font-weight:600">월 렌탈료</th>';
    if (!hasDiscount) {
      /* 2컬럼 모드 — final 컬럼 제거하고 monthly만 강조 */
      rows = entries.map(function(e){
        var termText = needMgmtPrefix && e.mgmt ? '[' + e.mgmt + '] ' + e.term : e.term;
        var monthly = e.monthly || e.finalPrice || '—';
        return '<tr style="border-bottom:0.5px solid #eee">' +
          '<td style="padding:10px 8px;text-align:center;font-weight:600;font-size:14px">' + escapeHtml(termText) + '</td>' +
          '<td style="padding:10px 8px;text-align:center;color:#0838f8;font-weight:700;font-size:15px">' + escapeHtml(monthly) + '</td>' +
          '</tr>';
      }).join('');
    }

    /* v0.5.39: 표 위 제품 정보 헤더 — 제품명(굵게) + 모델명·관리주기(작고 흐리게) 2줄 */
    var prodNameEl = document.querySelector('.prod_name b') || document.querySelector('.prod_name') ||
                     document.querySelector('.bj-hero-meta-title');
    var prodName = prodNameEl ? prodNameEl.textContent.trim() : '';
    /* 모델명·관리 — .model_name small 우선, 그 다음 .model_name 전체 */
    var modelSmall = document.querySelector('.model_name small');
    var modelEl = modelSmall || document.querySelector('.model_name');
    var modelText = modelEl ? modelEl.textContent.trim() : '';
    /* 제품명에 prefix 브랜드 prefix 너무 길면 자르기: 'LG구독 - LG전자 정수기 ...' → 'LG전자 정수기 ...' */
    prodName = prodName.replace(/^[A-Z가-힣]+\s*구독\s*[-·]\s*/, '').trim();
    /* v0.5.41: title + 표를 단일 outer wrapper 안에 배치해 width 통일.
       이전: title은 mount 직접 자식 (full width), 표 wrapper는 별도 div with border →
       border 1px 차이로 두 박스 가로 폭 안 맞음 (사용자 시각 어긋남 신고). */
    var titleHtml = '';
    if (prodName) {
      titleHtml =
        '<div id="lptTitle" style="background:#0838f8;color:#fff;text-align:center;padding:14px 20px;font-size:15px;font-weight:700;border-bottom:1px solid rgba(255,255,255,0.2);font-family:Pretendard,sans-serif;line-height:1.4">' +
          escapeHtml(prodName) +
          (modelText ? '<br><span style="font-size:12px;opacity:0.85;font-weight:400">' + escapeHtml(modelText) + '</span>' : '') +
        '</div>';
    }

    mount.innerHTML =
      '<div style="border:1px solid #e5e8ee;border-radius:8px;overflow:hidden;background:#fff">' +
        titleHtml +
        '<div style="overflow-x:auto;-webkit-overflow-scrolling:touch">' +
          '<table style="width:100%;min-width:240px;border-collapse:collapse;font-family:Pretendard,sans-serif;font-size:14px;line-height:1.4;background:#fff">' +
            '<thead><tr style="background:#0838f8;color:#fff;font-size:13px">' + headerCols + '</tr></thead>' +
            '<tbody>' + rows + '</tbody>' +
          '</table>' +
        '</div>' +
      '</div>';
    section.hidden = false;
    section.dataset.bjLptMounted = '1';

    /* v0.5.1+v0.5.39+v0.5.40: 본문 LPT 중복 광범위 hide — AI 카드에 단일 출처 보장.
       3단계:
       (1) #livePriceTable + 그 부모 wrapper
       (2) thead에 "약정+(월렌탈료|카드할인가)" 패턴 갖는 모든 table (text 기반 매칭)
       (3) 텍스트에 "약정·카드 할인가" 라벨 갖는 본문 section
       모두 카드 내부(#ai-card-root)·하단 위젯(.prod_view_bot.card.mt40)·hero
       (.prod_view_top) 외부에 한정. */
    hideDuplicateBodyLpt();
  }

  function hideDuplicateBodyLpt(){
    function isInProtected(el){
      return !!(el && (
        el.closest('#ai-card-root') ||
        el.closest('.prod_view_bot.card.mt40') ||
        el.closest('.prod_view_top')
      ));
    }
    function hideWithWrapper(el){
      if (!el || isInProtected(el)) return;
      el.style.setProperty('display', 'none', 'important');
      el.dataset.bjLptDupHidden = '1';
      /* 가장 가까운 의미있는 wrapper(section/article/div with significant class)도 hide */
      var anc = el.parentElement, depth = 0;
      while (anc && depth < 4) {
        if (isInProtected(anc)) break;
        var cls = String(anc.className || '');
        if (/price|rental|약정|table_wrap|sec|lpt/i.test(cls)) {
          anc.style.setProperty('display', 'none', 'important');
          anc.dataset.bjLptDupHidden = '1';
          break;
        }
        anc = anc.parentElement;
        depth++;
      }
    }

    /* (1) #livePriceTable */
    var lpt = document.getElementById('livePriceTable');
    if (lpt) hideWithWrapper(lpt);

    /* (2) thead text pattern */
    document.querySelectorAll('table').forEach(function(table){
      if (isInProtected(table)) return;
      if (table.dataset.bjLptDupHidden) return;
      var thead = table.querySelector('thead') || table.querySelector('tr:first-child');
      if (!thead) return;
      var headText = (thead.textContent || '').replace(/\s+/g, ' ');
      /* "약정" + ("월 렌탈료" | "카드 할인가" | "할인가") — LPT 표 시그니처 */
      if (/약정/.test(headText) && /(월\s*렌탈료|카드.*할인가|^.*할인가.*$)/.test(headText)) {
        hideWithWrapper(table);
      }
    });

    /* (3) 본문 section with "약정·카드 할인가" 또는 유사 헤더 */
    document.querySelectorAll('h2, h3, h4, .sec-t, .section-title, [class*="title"]').forEach(function(h){
      if (isInProtected(h)) return;
      var t = (h.textContent || '').replace(/\s+/g, '');
      if (/약정[·.]?카드할인가|약정카드할인가|월렌탈료표|카드할인가표/.test(t)) {
        /* 헤더 자신 + 다음 sibling (보통 표 wrapper)도 hide */
        var section = h.closest('section, article, .sec, .section') || h.parentElement;
        if (section && !isInProtected(section)) {
          section.style.setProperty('display', 'none', 'important');
          section.dataset.bjLptDupHidden = '1';
        }
      }
    });
  }

  function escapeHtml(s){
    return String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
  }

  // underlying lptTable의 rich tbody → 약정기간 + 이달의 할인가 + 최종 할인가 추출.
  // 컬럼 순서는 모든 제품 공통(관리유형/약정기간/관리주기/프로모션/이달의 할인가/최종 할인가)
  // 이므로 인덱스 하드코딩. (우리가 thead를 재명명한 후에도 호출되므로 thead text에
  // 의존하지 않음.)
  function extractLptEntriesFromUnderlying(table){
    var tbody = table.querySelector('tbody');
    if (!tbody) return [];
    var mgmtIdx = 0, termIdx = 1, monthlyIdx = 4, finalIdx = 5;

    var rows = Array.from(tbody.querySelectorAll('tr'));
    if (rows.length === 0) return [];
    if (rows.length === 1 && /실시간 가격|확인중/.test(rows[0].textContent || '')) return [];
    // 우리가 렌더한 simple 행이면 underlying 데이터 아님 → skip (캐시로 fallback)
    if (rows[0].hasAttribute('data-bj-simple-row')) return [];

    var entries = [];
    var pending = {};  // {colIdx: {text, remaining}}
    rows.forEach(function(tr){
      var cells = Array.from(tr.children);
      var rowMap = {};
      var c = 0;
      var ci = 0;
      while (c < 6) {
        if (pending[c] && pending[c].remaining > 0) {
          rowMap[c] = pending[c].text;
          pending[c].remaining--;
          c++;
          continue;
        }
        if (ci >= cells.length) break;
        var cell = cells[ci];
        var rs = parseInt(cell.getAttribute('rowspan'), 10) || 1;
        var cs = parseInt(cell.getAttribute('colspan'), 10) || 1;
        var text = (cell.textContent || '').replace(/\s+/g, ' ').trim();
        for (var k = 0; k < cs; k++) {
          rowMap[c + k] = text;
          if (rs > 1) pending[c + k] = { text: text, remaining: rs - 1 };
        }
        c += cs;
        ci++;
      }
      var term = rowMap[termIdx];
      var fin = rowMap[finalIdx];
      var mgmt = mgmtIdx >= 0 ? (rowMap[mgmtIdx] || '') : '';
      var monthly = monthlyIdx >= 0 ? (rowMap[monthlyIdx] || '') : '';
      if (term && fin) entries.push({ term: term, finalPrice: fin, mgmt: mgmt, monthly: monthly });
    });
    return entries;
  }

  function extractLptEntriesFromMonthBoxes(){
    var sources = document.querySelectorAll('a[id*="_price_of_"][data-month][data-price]');
    var out = [];
    sources.forEach(function(src){
      var month = src.dataset.month || '';
      var priceStr = src.dataset.price || '';
      var dc = src.dataset.dcprice || '0';
      var card_dis = src.dataset.card_dis;
      var finalDisplay = '월 ' + priceStr + '원';
      var pNum = parseInt(priceStr.replace(/,/g, ''), 10);
      var dNum = parseInt(dc, 10);
      if (card_dis && card_dis !== 'N' && card_dis !== '0' && !isNaN(pNum) && !isNaN(dNum) && dNum > 0) {
        finalDisplay = '월 ' + (pNum - dNum).toLocaleString() + '원';
      }
      out.push({ term: month, finalPrice: finalDisplay, monthly: finalDisplay, mgmt: '' });
    });
    return out;
  }

  function reorderFixPriceAfterProdName(){
    var fixPrice = document.querySelector('.fix_price.hide-767');
    var prodName = document.querySelector('.prod_name');
    if (!fixPrice || !prodName) return;
    // 이미 prodName 직후에 있으면 skip
    if (prodName.nextElementSibling === fixPrice) return;
    // .prod_name과 .fix_price.hide-767 부모가 같아야 안전
    if (fixPrice.parentElement !== prodName.parentElement) return;
    prodName.parentElement.insertBefore(fixPrice, prodName.nextElementSibling);
  }

  // ─────────────────────────────────────────────────────────────────────────
  // 3) 오케스트레이션
  // ─────────────────────────────────────────────────────────────────────────
  // ─────────────────────────────────────────────────────────────────────────
  // 2.w) (DEPRECATED — universal fab는 IIFE 최상단에서 모든 페이지에 주입됨.
  //       이 함수는 prod_view에서 fab 존재 보장 차원의 fallback)
  // ─────────────────────────────────────────────────────────────────────────
  function injectNewlywedGnb(){
    // v0.5.1: 플로팅 fab 폐기 — 카테고리바(.category__wrap)에 직접 link 추가.
    // 기존 .bj-newlywed-floating 잔재 있으면 제거.
    var stale = document.querySelector('.bj-newlywed-floating');
    if (stale) stale.remove();
    /* 카테고리바 항목은 위쪽 injectNewlywedInCategoryBar IIFE가 처리 — 재호출 트리거만 */
    var wrap = document.querySelector('.mobile__gnb .gnb__cateogry .category__wrap, .category__wrap');
    if (!wrap || wrap.querySelector('.bj-newlywed-cat')) return;
    var commit = getOwnCommitHash();
    var widgetJsUrl = 'https://admin2.billyjo.co.kr/persona-wizard.js';
    var link = document.createElement('a');
    link.className = 'bj-newlywed-cat';
    link.href = '#';
    link.innerHTML = '<span style="margin-right:3px">🎁</span>교체지원금/사은품 확인';
    link.style.cssText = 'flex:0 0 auto;display:inline-flex;align-items:center;padding:0;font:800 14px Pretendard,sans-serif;color:#0838F8;text-decoration:none;background:transparent;border:0;border-radius:0;box-shadow:none;white-space:nowrap;cursor:pointer;line-height:1.5';
    link.onclick = function(e){
      e.preventDefault();
      function openWiz(){ if (window.bjPersona) window.bjPersona.open({ style: 'curation', origin: '시크릿 1:1 패키지' }); }
      if (window.bjPersona) {
        openWiz();
      } else if (!window.__bjWizLoading) {
        window.__bjWizLoading = true;
        var s = document.createElement('script');
        s.src = widgetJsUrl;
        s.onload = openWiz;
        document.head.appendChild(s);
      }
    };
    wrap.insertBefore(link, wrap.firstChild);
  }

  /* v0.5.11: 빌리조 원본 2버튼 sticky 위젯 제거 안전망 (CSS 외 JS도 마크업 제거) */
  function removeOriginalStickyWidget(){
    /* #33 fail-open: 워치독이 native bar를 복원한 상태면 다시 숨기지 않는다 */
    if (window.__bjWidgetFailOpen) return;
    document.querySelectorAll('.prod_fix_wrap').forEach(function(el){
      el.style.display = 'none';
      el.setAttribute('data-bj-removed', '1');
    });
  }

  /* v0.5.23 + v0.5.24: 빌리조 main inject.js가 body에 직접 mount하는 #billyjo-bottom-bar
     위젯 자체를 DOM 완전 삭제. 그 안의 .bb-inner도 함께 사라짐.
     별도로 우리 .prod_view_bot.card.mt40 wrapper 밖에 mount된 격상 안 된 .bb-inner도 삭제. */
  function removeStrayBbInner(){
    var wrapper = document.querySelector('.prod_view_bot.card.mt40');
    /* 1) wrapper 안 격상 안 된 .bb-inner — enhanceBottomBar 격상 trigger 먼저 */
    if (wrapper && wrapper.querySelector('.bb-inner:not(.bj-bb-inner-merged)')) {
      try { enhanceBottomBar(); } catch(e){}
    }
    /* 2) v0.5.24: #billyjo-bottom-bar 위젯 자체 DOM 삭제 (빌리조 본 inject.js 생성) */
    var bjBar = document.getElementById('billyjo-bottom-bar');
    if (bjBar && !bjBar.classList.contains('bj-ours-keep')) {
      try { bjBar.parentNode.removeChild(bjBar); } catch(e){}
    }
    /* 3) 격상 안 된 .bb-inner 모두 DOM 삭제 (혹시 #billyjo-bottom-bar 밖에도 mount된 경우) */
    document.querySelectorAll('.bb-inner:not(.bj-bb-inner-merged)').forEach(function(inner){
      try {
        if (inner.parentElement) inner.parentElement.removeChild(inner);
      } catch(e){}
    });
  }
  function watchForBbInner(){
    if (window.__bjBbInnerWatched) return;
    window.__bjBbInnerWatched = true;
    removeStrayBbInner();
    if (!window.MutationObserver) return;
    /* 영구 옵저버 — disconnect 안 함. 새 .bb-inner mount 감지 시 즉시 처리.
       콜백 lightweight (.bb-inner만 체크 + 필요시 격상/삭제). */
    var obs = new MutationObserver(function(mutations){
      var hasTarget = false;
      for (var i = 0; i < mutations.length; i++) {
        var m = mutations[i];
        if (m.type !== 'childList') continue;
        for (var j = 0; j < m.addedNodes.length; j++) {
          var n = m.addedNodes[j];
          if (n.nodeType !== 1) continue;
          /* v0.5.24: #billyjo-bottom-bar 또는 .bb-inner mount 감지 */
          if (n.id === 'billyjo-bottom-bar') { hasTarget = true; break; }
          if (n.classList && n.classList.contains('bb-inner')) { hasTarget = true; break; }
          if (n.querySelector && (n.querySelector('#billyjo-bottom-bar') || n.querySelector('.bb-inner'))) {
            hasTarget = true; break;
          }
        }
        if (hasTarget) break;
      }
      if (hasTarget) removeStrayBbInner();
    });
    try { obs.observe(document.body, { childList: true, subtree: true }); } catch(e){}
  }
  /* v0.5.23: 하위 호환 alias — runAll의 기존 hideExternalBbInner 호출 유지 */
  function hideExternalBbInner(){ removeStrayBbInner(); }

  /* v0.5.20: 업소용 카테고리 노출 — main inject.js가 hide한 prod_list/10-1153을 복원 +
     라벨 "업소용·창업" → "업소용"으로 단축. */
  function showBusinessCategory(){
    /* 전체 페이지 + 헤더 + .category__wrap + .menu__gsnb + .aside_sub + .all__depth1 */
    document.querySelectorAll('a[href*="prod_list/10-1153"]').forEach(function(a){
      a.style.setProperty('display', '', 'important');  /* 인라인 display 복원 */
      a.style.setProperty('visibility', 'visible', 'important');
      var li = a.closest('li');
      if (li) {
        li.style.setProperty('display', '', 'important');
        li.style.setProperty('visibility', 'visible', 'important');
      }
      /* 텍스트 단축 "업소용·창업" → "업소용" */
      if (a.textContent && a.textContent.trim() === '업소용·창업') {
        /* 자식 노드가 단순 텍스트면 변경, 아니면 첫 텍스트 노드만 변경 (이미지·svg 보존) */
        if (a.children.length === 0) {
          a.textContent = '업소용';
        } else {
          for (var i = 0; i < a.childNodes.length; i++) {
            var n = a.childNodes[i];
            if (n.nodeType === 3 && n.textContent.trim() === '업소용·창업') {
              n.textContent = '업소용';
              break;
            }
          }
        }
      }
    });
    /* all__depth1 같이 id 기반 항목도 처리 */
    document.querySelectorAll('ul.all__depth1 a[id="10"]').forEach(function(a){
      a.style.setProperty('display', '', 'important');
      a.style.setProperty('visibility', 'visible', 'important');
      var li = a.closest('li');
      if (li) li.style.setProperty('display', '', 'important');
      if (a.textContent && a.textContent.trim() === '업소용·창업') a.textContent = '업소용';
    });
  }

  /* v0.5.28: 옵션 select 강제 보장 (v0.5.27 가드 강화) — 우리가 만든 .bj-option-clone이
     wrapper 안에 있는 경우만 skip. 빌리조가 .bb-inner 안에 만든 .bb-option-select는
     hidden/압축 케이스가 있으므로 무시하고 별도 라벨 박스로 명시 노출. */
  function ensureOptionSelect(){
    var wrapper = document.querySelector('.prod_view_bot.card.mt40');
    if (!wrapper) return;
    /* 우리가 이미 만든 옵션 박스가 있으면 skip (idempotent) */
    if (wrapper.querySelector('.bj-fb-option-box, .bj-option-clone')) return;
    /* 페이지에 사용 가능한 .option_select 있는지 체크 */
    var pageSelects = document.querySelectorAll('.option_select, .bb-option-select');
    var hasOption = false;
    for (var i = 0; i < pageSelects.length; i++) {
      var s = pageSelects[i];
      if (s.closest && s.closest('.prod_fix_wrap')) continue;
      if (s.options && s.options.length > 1) { hasOption = true; break; }
    }
    if (!hasOption) return;
    /* 핸들 찾기 */
    var handle = wrapper.querySelector(':scope > .bj-bar-handle');
    if (!handle) return;
    /* syncOptionSelectToHandle 재실행 — wrapper 내부 select가 .bj-option-clone이 아닌 한 새로 만듦.
       기존 syncOptionSelectToHandle 1350 라인 가드(`wrapper.querySelector(SEL)`)도
       .bj-option-clone 한정으로 좁혀야 동일 효과. 함수 자체에 보강 위임. */
    try { syncOptionSelectToHandle(wrapper, handle); } catch(e){}
  }

  /* v0.5.73: 빌리조 본 사이트 헤더 로고를 한글/영문 2초 cross-fade.
     admin2에 호스팅된 PNG를 사용 (같은 .billyjo.co.kr sub-domain).
     img 두 장을 부모 안에 absolute로 겹치고 opacity 토글 → 깜빡임 없는 부드러운 fade. */
  var BJ_LOGO_KO = 'https://cdn.jsdelivr.net/gh/billyjo-appsilon/billyjo-inject@2840649/images/logo/billyjo-ko.webp';
  var BJ_LOGO_EN = 'https://cdn.jsdelivr.net/gh/billyjo-appsilon/billyjo-inject@2840649/images/logo/billyjo-en.webp';
  function alternateBillyjoLogo(){
    var logos = document.querySelectorAll('.logo > img, header .logo img');
    if (!logos.length) return;
    logos.forEach(function(img){
      if (img.dataset.bjLogoAlt) return;
      var parent = img.parentNode;
      if (!parent) return;
      img.dataset.bjLogoAlt = '1';
      /* 부모를 relative로 (이미 relative면 그대로) */
      var cs = window.getComputedStyle(parent);
      if (cs.position === 'static') {
        parent.style.position = 'relative';
      }
      /* 원본 img를 한글 로고로 교체 + transition */
      img.src = BJ_LOGO_KO;
      img.classList.add('bj-logo-alt-ko');
      img.style.transition = 'opacity 0.2s ease-in-out';
      img.style.opacity = '1';
      /* 영문 로고를 같은 위치에 absolute로 겹치기 (원본 img 스타일 상속) */
      var enImg = img.cloneNode(false);
      enImg.removeAttribute('id');
      enImg.classList.remove('bj-logo-alt-ko');
      enImg.classList.add('bj-logo-alt-en');
      enImg.src = BJ_LOGO_EN;
      enImg.style.position = 'absolute';
      enImg.style.left = '0';
      enImg.style.top = '0';
      enImg.style.width = '100%';
      enImg.style.height = '100%';
      enImg.style.objectFit = 'contain';
      enImg.style.opacity = '0';
      enImg.style.transition = 'opacity 0.2s ease-in-out';
      enImg.style.pointerEvents = 'none';
      parent.appendChild(enImg);
    });
    /* 인터벌은 1회만 등록 (idempotent) */
    if (window.__bjLogoAltInterval) return;
    window.__bjLogoAltInterval = setInterval(function(){
      var ko = document.querySelectorAll('img.bj-logo-alt-ko');
      var en = document.querySelectorAll('img.bj-logo-alt-en');
      if (!ko.length || !en.length) return;
      var showEn = ko[0].style.opacity !== '0';
      ko.forEach(function(i){ i.style.opacity = showEn ? '0' : '1'; });
      en.forEach(function(i){ i.style.opacity = showEn ? '1' : '0'; });
    }, 2000);
  }

  /* === v0.6.1: AI 카드 글씨 크기 조절 (사용자가 ±1px 단위로 조절, localStorage 유지) ===
     - 카드 내부의 px 폰트들이 inject.js의 !important 오버라이드를 받으므로, 조절은
       각 요소 인라인 font-size + 'important'로 적용(인라인 important가 스타일시트 important를 이김).
     - step 0: 인라인 제거(스타일시트 기본 복귀). 신규 주입 요소는 runAll 재호출 시 자동 반영. */
  var BJ_FS_KEY = 'bj_card_fontstep', BJ_FS_MIN = -2, BJ_FS_MAX = 6;
  function bjFsGet(){ var v = parseInt((window.localStorage && localStorage.getItem(BJ_FS_KEY)) || '0', 10); return isNaN(v) ? 0 : Math.max(BJ_FS_MIN, Math.min(BJ_FS_MAX, v)); }
  function bjFsSet(v){ try { localStorage.setItem(BJ_FS_KEY, String(v)); } catch(e){} }
  function bjFsApply(step){
    var root = document.getElementById('ai-card-root'); if (!root) return;
    if (step === 0){
      var done = root.querySelectorAll('[data-bj-basefs]');
      for (var j = 0; j < done.length; j++){ done[j].style.removeProperty('font-size'); done[j].removeAttribute('data-bj-basefs'); }
      return;
    }
    var els = root.querySelectorAll('*');
    for (var i = 0; i < els.length; i++){
      var el = els[i], tg = el.tagName;
      if (tg === 'STYLE' || tg === 'SCRIPT' || tg === 'IMG' || tg === 'svg' || tg === 'SVG' || tg === 'I') continue; // 아이콘(.ti=I)은 자체 크기 유지
      if (el.closest && el.closest('#bj-fs-ctrl')) continue; // 컨트롤 자신은 제외
      var base = el.getAttribute('data-bj-basefs');
      if (base === null){ var cf = parseFloat(getComputedStyle(el).fontSize); if (!cf) continue; base = cf; el.setAttribute('data-bj-basefs', String(cf)); }
      else base = parseFloat(base);
      el.style.setProperty('font-size', (base + step) + 'px', 'important');
    }
  }
  function mountFontSizer(){
    // 컨트롤은 우측 퀵버튼(.link) 묶음 맨 위에 세로로 배치. 글씨 스케일 대상은 #ai-card-root.
    var link = document.querySelector('.new-qb .quick .link');
    if (link && !document.getElementById('bj-fs-ctrl')){
      // Tabler 폰트 미로드 환경 대비 — 동일 라인 스타일의 인라인 SVG 돋보기(−/+)
      var svgHead = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">';
      var zoomBase = '<path d="M10 10m-7 0a7 7 0 1 0 14 0a7 7 0 1 0 -14 0" /><path d="M21 21l-6 -6" /><path d="M7 10l6 0" />';
      var zoomOut = svgHead + zoomBase + '</svg>';                       // 돋보기 −
      var zoomIn  = svgHead + zoomBase + '<path d="M10 7l0 6" /></svg>';  // 돋보기 +
      var c = document.createElement('div'); c.id = 'bj-fs-ctrl';
      c.innerHTML = '<div class="bj-fs-inner">'
        + '<button class="bj-fs-btn" data-d="1" type="button" aria-label="글씨 크게">' + zoomIn + '</button>'   // ＋ 위
        + '<span class="bj-fs-lab">글씨</span>'
        + '<button class="bj-fs-btn" data-d="-1" type="button" aria-label="글씨 작게">' + zoomOut + '</button>' // − 아래
        + '</div>';
      link.insertBefore(c, link.firstChild);  // 상담 버튼들 위
      c.addEventListener('click', function(e){
        var b = e.target.closest ? e.target.closest('.bj-fs-btn') : null; if (!b) return;
        var step = Math.max(BJ_FS_MIN, Math.min(BJ_FS_MAX, bjFsGet() + parseInt(b.getAttribute('data-d'), 10)));
        bjFsSet(step); bjFsApply(step); bjFsSyncDisabled(c, step);
      });
      bjFsSyncDisabled(c, bjFsGet());
    }
    // PC 전화버튼 삽입 로직과의 순서 경합 보정 — 항상 .link 맨 위로
    var ctrl = document.getElementById('bj-fs-ctrl');
    if (link && ctrl && link.firstElementChild !== ctrl) link.insertBefore(ctrl, link.firstChild);
    if (bjFsGet() !== 0) bjFsApply(bjFsGet()); // 신규 주입 요소 포함 재반영
  }
  function bjFsSyncDisabled(c, step){
    var minus = c.querySelector('[data-d="-1"]'), plus = c.querySelector('[data-d="1"]');
    if (minus) minus.disabled = (step <= BJ_FS_MIN);
    if (plus) plus.disabled = (step >= BJ_FS_MAX);
  }

  /* v0.6.5: 지원금·혜택 섹션(.gift)을 '이런 분에게 추천해요'(.persona) 섹션 바로 앞으로 이동.
     우선 canary(24578)에서만 미리보기 — 확인 후 BJ_GIFTMOVE_ALL=true 로 전체 적용. */
  var BJ_GIFTMOVE_ONLY = ['24578'];
  var BJ_GIFTMOVE_ALL = true;  // 전체 상품 적용 (canary 확인 완료)
  function moveGiftBeforePersona(){
    var m = location.pathname.match(/\/prod_view\/(\d+)/);
    var pid = m ? m[1] : '';
    if (!BJ_GIFTMOVE_ALL && BJ_GIFTMOVE_ONLY.indexOf(pid) === -1) return;
    var root = document.getElementById('ai-card-root'); if (!root) return;
    var giftEl = root.querySelector('.gift'); if (!giftEl) return;
    var giftSec = giftEl.closest('.sec'); if (!giftSec) return;
    var personaEl = root.querySelector('.persona');
    var personaSec = personaEl ? personaEl.closest('.sec') : null;
    if (!personaSec){ // sec-t 텍스트 폴백
      var secs = root.querySelectorAll('.sec');
      for (var i = 0; i < secs.length; i++){ var t = secs[i].querySelector('.sec-t'); if (t && /이런\s*분/.test(t.textContent || '')){ personaSec = secs[i]; break; } }
    }
    if (!personaSec || giftSec === personaSec) return;
    if (giftSec.parentNode !== personaSec.parentNode) return;
    if (giftSec.nextElementSibling === personaSec) return; // 이미 바로 앞
    personaSec.parentNode.insertBefore(giftSec, personaSec);
  }

  /* v0.6.8: [예시 A] AI 카드 시각 보강 — 섹션 헤더 아이콘 칩 + 페르소나 아이콘(인라인 SVG) 노출.
     Tabler 폰트 미로드로 .ti 아이콘이 안 보이므로 인라인 SVG로 대체. 우선 canary(24578)에서만. */
  var BJ_CARDX_ONLY = ['24578'];
  var BJ_CARDX_ALL = true;  // 전체 상품 적용 (canary 확인 완료)
  function applyAiCardExampleA(){
    var m = location.pathname.match(/\/prod_view\/(\d+)/); var pid = m ? m[1] : '';
    if (!BJ_CARDX_ALL && BJ_CARDX_ONLY.indexOf(pid) === -1) return;
    var root = document.getElementById('ai-card-root'); if (!root) return;
    function svg(inner){ return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + inner + '</svg>'; }
    var GIFT = '<path d="M3 8m0 1a1 1 0 0 1 1 -1h16a1 1 0 0 1 1 1v2a1 1 0 0 1 -1 1h-16a1 1 0 0 1 -1 -1z" /><path d="M12 8l0 13" /><path d="M19 12v7a2 2 0 0 1 -2 2h-10a2 2 0 0 1 -2 -2v-7" /><path d="M7.5 8a2.5 2.5 0 0 1 0 -5a4.8 8 0 0 1 4.5 5a4.8 8 0 0 1 4.5 -5a2.5 2.5 0 0 1 0 5" />';
    var USERS = '<path d="M9 7m-4 0a4 4 0 1 0 8 0a4 4 0 1 0 -8 0" /><path d="M3 21v-2a4 4 0 0 1 4 -4h4a4 4 0 0 1 4 4v2" /><path d="M16 3.13a4 4 0 0 1 0 7.75" /><path d="M21 21v-2a4 4 0 0 0 -3 -3.85" />';
    var LIST = '<path d="M13 5h8" /><path d="M13 9h5" /><path d="M13 15h8" /><path d="M13 19h5" /><path d="M3 4m0 1a1 1 0 0 1 1 -1h2a1 1 0 0 1 1 1v2a1 1 0 0 1 -1 1h-2a1 1 0 0 1 -1 -1z" /><path d="M3 14m0 1a1 1 0 0 1 1 -1h2a1 1 0 0 1 1 1v2a1 1 0 0 1 -1 1h-2a1 1 0 0 1 -1 -1z" />';
    var CAL = '<path d="M4 7a2 2 0 0 1 2 -2h12a2 2 0 0 1 2 2v12a2 2 0 0 1 -2 2h-12a2 2 0 0 1 -2 -2v-12z" /><path d="M16 3v4" /><path d="M8 3v4" /><path d="M4 11h16" /><path d="M11 15h1" /><path d="M12 15v3" />';
    var INFO = '<path d="M3 12a9 9 0 1 0 18 0a9 9 0 0 0 -18 0" /><path d="M12 9h.01" /><path d="M11 12h1v4h1" />';
    var SEC = [ [/지원금|혜택/, GIFT], [/추천|이런\s*분/, USERS], [/스펙/, LIST], [/약정|카드|할인/, CAL], [/기본|설치|정보/, INFO] ];
    root.querySelectorAll('.sec-t').forEach(function(t){
      if (t.getAttribute('data-bj-sx')) return;
      var txt = t.textContent || '', ic = INFO;
      for (var i = 0; i < SEC.length; i++){ if (SEC[i][0].test(txt)){ ic = SEC[i][1]; break; } }
      var sp = document.createElement('span'); sp.className = 'bj-sx-ic'; sp.innerHTML = svg(ic);
      t.insertBefore(sp, t.firstChild); t.classList.add('bj-sx-done'); t.setAttribute('data-bj-sx', '1');
    });
    // 페르소나 아이콘 — 제목·설명 내용에 맞는 인라인 SVG로 교체(서로 구분되게)
    var UHEART = '<path d="M8 7a4 4 0 1 0 8 0a4 4 0 0 0 -8 0" /><path d="M6 21v-2a4 4 0 0 1 4 -4h2" /><path d="M18 22l3.35 -3.35a2.1 2.1 0 0 0 -2.97 -2.97l-.38 .39l-.39 -.39a2.1 2.1 0 0 0 -2.97 2.97l3.35 3.35z" />';
    var USERS = '<path d="M9 7m-4 0a4 4 0 1 0 8 0a4 4 0 1 0 -8 0" /><path d="M3 21v-2a4 4 0 0 1 4 -4h4a4 4 0 0 1 4 4v2" /><path d="M16 3.13a4 4 0 0 1 0 7.75" /><path d="M21 21v-2a4 4 0 0 0 -3 -3.85" />';
    var HOME = '<path d="M5 12l-2 0l9 -9l9 9l-2 0" /><path d="M5 12v7a2 2 0 0 0 2 2h10a2 2 0 0 0 2 -2v-7" /><path d="M9 21v-6a2 2 0 0 1 2 -2h2a2 2 0 0 1 2 2v6" />';
    var DROP = '<path d="M6.8 11a6 6 0 1 0 10.4 0l-5.2 -7l-5.2 7z" />';
    var COIN = '<path d="M3 12a9 9 0 1 0 18 0a9 9 0 0 0 -18 0" /><path d="M14.8 9a2 2 0 0 0 -1.8 -1h-2a2 2 0 0 0 0 4h2a2 2 0 1 1 0 4h-2a2 2 0 0 1 -1.8 -1" /><path d="M12 7v1m0 8v1" />';
    var SHIELD = '<path d="M12 3a12 12 0 0 0 8.5 3a12 12 0 0 1 -8.5 15a12 12 0 0 1 -8.5 -15a12 12 0 0 0 8.5 -3" /><path d="M9 12l2 2l4 -4" />';
    var BRIEF = '<path d="M3 7m0 2a2 2 0 0 1 2 -2h14a2 2 0 0 1 2 2v9a2 2 0 0 1 -2 2h-14a2 2 0 0 1 -2 -2z" /><path d="M8 7v-2a2 2 0 0 1 2 -2h4a2 2 0 0 1 2 2v2" /><path d="M3 13a20 20 0 0 0 18 0" /><path d="M12 12v.01" />';
    var GEAR = '<path d="M10.325 4.317c.426 -1.756 2.924 -1.756 3.35 0a1.724 1.724 0 0 0 2.573 1.066c1.543 -.94 3.31 .826 2.37 2.37a1.724 1.724 0 0 0 1.065 2.572c1.756 .426 1.756 2.924 0 3.35a1.724 1.724 0 0 0 -1.066 2.573c.94 1.543 -.826 3.31 -2.37 2.37a1.724 1.724 0 0 0 -2.572 1.065c-.426 1.756 -2.924 1.756 -3.35 0a1.724 1.724 0 0 0 -2.573 -1.066c-1.543 .94 -3.31 -.826 -2.37 -2.37a1.724 1.724 0 0 0 -1.065 -2.572c-1.756 -.426 -1.756 -2.924 0 -3.35a1.724 1.724 0 0 0 1.066 -2.573c-.94 -1.543 .826 -3.31 2.37 -2.37c1 .608 2.296 .07 2.572 -1.065z" /><path d="M9 12a3 3 0 1 0 6 0a3 3 0 0 0 -6 0" />';
    var USER = '<path d="M8 7a4 4 0 1 0 8 0a4 4 0 0 0 -8 0" /><path d="M6 21v-2a4 4 0 0 1 4 -4h4a4 4 0 0 1 4 4v2" />';
    /* 세 번째 값 = Lottie 아이콘 이름. 정적 SVG 와 1:1 로 맞춰 둔다
       (일부만 바꾸면 같은 줄에서 애니메이션과 정적이 섞인다). */
    var PMAP = [
      [/가족|3\s*-?\s*4\s*인|패밀리|식구|육아|아이|키즈|맘/, USERS, 'pv-users'],
      [/신혼|커플/, UHEART, 'pv-heart'],
      [/오피스|사무|직장|회사|업무/, BRIEF, 'pv-brief'],
      [/시니어|노년|부모|어르신|실버/, UHEART, 'pv-heart'],
      [/가성비|합리|가격|절약|저렴|경제|부담/, COIN, 'pv-coin'],
      [/정수|물맛|음용|미네랄|직수/, DROP, 'pv-drop'],
      [/신뢰|브랜드|a\/?s|내구|품질|안심|검증/, SHIELD, 'pv-shield'],
      [/좁|컴팩트|소형|원룸|미니|공간|슬림/, HOME, 'pv-home'],
      [/셀프|자가관리|위생|필터|청결|관리/, GEAR, 'pv-gear'],
      [/1인|자취|혼자/, UHEART, 'pv-heart']
    ];
    root.querySelectorAll('.p .p-top i').forEach(function(el){
      var card = el.closest ? el.closest('.p') : null;
      var tEl = card ? card.querySelector('.rec-p-title') : null;
      var dEl = card ? card.querySelector('.p-d') : null;
      var txt = ((tEl ? tEl.textContent : '') + ' ' + (dEl ? dEl.textContent : '')).toLowerCase();
      var path = USER, lot = 'pv-user';
      for (var k = 0; k < PMAP.length; k++){ if (PMAP[k][0].test(txt)){ path = PMAP[k][1]; lot = PMAP[k][2]; break; } }
      var sp = document.createElement('span'); sp.className = 'bj-persona-ic'; sp.innerHTML = svg(path);
      var isv = sp.querySelector('svg');
      if (isv) isv.setAttribute('data-bj-lot-name', lot);   // 아래 Lottie 블록이 이 표식을 보고 교체
      el.parentNode.replaceChild(sp, el);
    });
  }

  /* v0.6.9: [다음단계] 긴 문장 2줄 클램프 + '더보기' 토글로 카드 간결화. 우선 canary(24578). */
  var BJ_CLAMP_ONLY = ['24578'];
  var BJ_CLAMP_ALL = true;  // 전체 상품 적용 (canary 테스트 완료)
  function applyTextClamp(){
    var m = location.pathname.match(/\/prod_view\/(\d+)/); var pid = m ? m[1] : '';
    if (!BJ_CLAMP_ALL && BJ_CLAMP_ONLY.indexOf(pid) === -1) return;
    var root = document.getElementById('ai-card-root'); if (!root) return;
    [{ sel: '.a-body', lc3: false }, { sel: '.p-d', lc3: false }, { sel: '.rv-text', lc3: true }].forEach(function(cf){
      root.querySelectorAll(cf.sel).forEach(function(el){
        if (el.getAttribute('data-bj-clamp')) return;
        el.setAttribute('data-bj-clamp', '1');
        el.classList.add('bj-clamp');
        if (cf.lc3) el.classList.add('bj-lc3');  // 후기 본문은 3줄
        setTimeout(function(){
          if (el.scrollHeight - el.clientHeight > 3){  // 2줄 초과 → 더보기 노출
            var btn = document.createElement('button'); btn.className = 'bj-more'; btn.type = 'button'; btn.textContent = '더보기';
            el.parentNode.insertBefore(btn, el.nextSibling);
            btn.addEventListener('click', function(){
              var open = el.classList.toggle('bj-clamp-open');
              btn.textContent = open ? '접기' : '더보기';
            });
          } else {
            el.classList.remove('bj-clamp');  // 짧으면 클램프 해제
          }
        }, 80);
      });
    });
  }

  function runAll(){
    injectCSS();
    tagHeaderDom();
    alternateBillyjoLogo();
    enhanceBottomBar();
    setupHelpClose();
    alignCategoryScroll();
    addRentalTermsHelp();
    addOwnershipNotice();    /* v0.5.47: 반납 조건 아닌 제품에 '만기 후 소유권 이전' chip */
    inject35334PromotionDisclosure(); /* 본사 직영몰 조건이 빌리조 옵션에 적용되지 않음을 고지 */
    personalizePersonaIcons(); /* v0.5.59: 페르소나 카드 아이콘 (현재 1인·신혼 샘플) */
    arrangePersonaLevelMobile(); /* v0.5.61: 모바일에서 추천강도 라벨을 페르소나명 옆으로 */
    fetchAndInjectAICard();
    moveGiftBeforePersona();   /* v0.6.5: 지원금 섹션을 페르소나 섹션 앞으로 (24578 미리보기) */
    applyAiCardExampleA();     /* v0.6.8: [예시 A] 섹션 헤더 아이콘 + 페르소나 SVG 아이콘 */
    applyTextClamp();          /* v0.6.9: [다음단계] 긴 문장 2줄 클램프+더보기 (24578 테스트) */
    mountFontSizer();          /* v0.6.1: 글씨 크기 조절 컨트롤(돋보기 −/+) */
    fetchAndInjectReviews();   /* 고객 후기 섹션 — .prod_view_top 다음 */
    bjRvEnsurePlacement();     /* 후기 블록이 카드 summary 안으로 들어가는 사고 자동 복구 */
    hideOriginalSpecsAndSimplifyLpt();
    setupBottomBarVisibility();
    injectNewlywedGnb();
    removeOriginalStickyWidget();
    showBusinessCategory();
    hideExternalBbInner();    /* v0.5.21: 매 호출마다 외부 .bb-inner 즉시 숨김 */
    watchForBbInner();        /* v0.5.21: 영구 옵저버 설치 (한 번만) */
    ensureOptionSelect();     /* v0.5.27: 옵션 select 위젯에 노출 보장 */
    hideDuplicateBodyLpt();   /* v0.5.40: 본문 LPT 중복 hide (빌리조 재렌더 대응) */
    try { refreshWidgetSelectorIfLptChanged(); } catch(_){}  /* v0.5.71: try-wrap */
  }

  /* v0.5.71c: runAll 의존 폐기 — 독립 setTimeout으로 LPT 변경 감지 보장 */
  [200, 600, 1200, 2500, 5000, 8000].forEach(function(d){
    setTimeout(function(){
      try { refreshWidgetSelectorIfLptChanged(); } catch(_){}
    }, d);
  });

  /* === 절대 규칙 #33: 하단 위젯 fail-open 워치독 ===
     어떤 이유로든(런타임 예외, 사이트 DOM 변경, 실행 순서 경합) 하단 위젯이
     비어 있거나 사라진 채로 끝나면 안 된다. 사용자가 명시적으로 dismiss한
     경우(bj-bar-slide-hidden)만 예외. 복구 순서:
     1) wrapper가 없으면 직접 생성 (사이트 DOM 변경 대비)
     2) 핸들 미구축이면 enhanceBottomBar 재시도 (fallback 콘텐츠 박스 포함)
     3) 그래도 실패하면 우리가 숨긴 native sticky bar(.prod_fix_wrap) 복원 —
        위젯이 아예 없는 것보단 native 렌탈신청 UI가 낫다 (fail-open) */
  function ensureBottomWidgetAlive(){
    try {
      var w = document.querySelector('.prod_view_bot.card.mt40');
      if (w && w.classList.contains('bj-bar-slide-hidden')) return; // 사용자 dismiss 존중
      if (!w) {
        w = document.createElement('div');
        w.className = 'prod_view_bot card mt40';
        document.body.appendChild(w);
      }
      if (!w.querySelector('.bj-bar-handle')) {
        try { enhanceBottomBar(); } catch(e){}
      }
      var r = w.getBoundingClientRect();
      var cs = getComputedStyle(w);
      var inViewport = r.bottom > 0 && r.top < (window.innerHeight || document.documentElement.clientHeight || 0);
      var ok = w.querySelector('.bj-bar-handle') && cs.display !== 'none' &&
               cs.visibility !== 'hidden' && r.height > 10 && inViewport;
      if (ok) return;
      /* 최후 폴백: native sticky bar 복원 + runAll의 재숨김 차단 플래그 */
      window.__bjWidgetFailOpen = true;
      document.querySelectorAll('.prod_fix_wrap').forEach(function(el){
        el.style.setProperty('display', 'block', 'important');
        el.style.setProperty('visibility', 'visible', 'important');
        el.removeAttribute('data-bj-removed');
      });
    } catch(e){}
  }
  [3000, 7000].forEach(function(d){ setTimeout(ensureBottomWidgetAlive, d); });

  /* 후기 블록 위치 워치독 — runAll 타이머(최대 5s)·MutationObserver(8s 후 해제) 이후에도
     카드가 늦게 주입/재렌더될 수 있어 독립 타이머로 한 번 더 확인. */
  [4000, 6000, 9000, 13000].forEach(function(d){ setTimeout(bjRvEnsurePlacement, d); });

  /* v0.5.71: enhanceBottomBar 1회 가드로 buildWidgetSelector가 LPT 채워지기 전에만 실행되는 문제 보강.
     LPT signature가 변경(또는 채워짐)되면 약정 pill을 새 데이터(타사보상 포함)로 재빌드.

     주의: `.bj-fb-selector`와 `.bj-widget-selector`가 같은 element에 부여되므로 prev 제거 금지.
     buildWidgetSelector는 mount.innerHTML 재할당하므로 그대로 호출하면 idempotent. */
  function refreshWidgetSelectorIfLptChanged() {
    var wrapper = document.querySelector('.prod_view_bot.card.mt40');
    if (!wrapper || !wrapper.dataset.bjBarEnhanced) return;
    var lptEl = document.querySelector('[data-bj-lpt-signature]');
    var sig = lptEl ? (lptEl.getAttribute('data-bj-lpt-signature') || '') : '';
    if (!sig) return;
    if (wrapper.dataset.bjLastWidgetSig === sig) return;
    wrapper.dataset.bjLastWidgetSig = sig;
    var handle = wrapper.querySelector('.bj-bar-handle');
    if (!handle) return;
    try { buildWidgetSelector(wrapper, handle); } catch(_) {}
  }

  injectCSS();      // CSS 즉시 — head 있으면
  preEnhance();     // 위젯 인라인 강제

  if (document.readyState !== 'loading') runAll();
  document.addEventListener('DOMContentLoaded', runAll);
  [50, 100, 200, 400, 600, 1200, 1500, 3000, 5000].forEach(function(d){
    setTimeout(runAll, d);
  });

  if (window.MutationObserver) {
    var obs = new MutationObserver(function(){ runAll(); });
    try { obs.observe(document.documentElement, { childList:true, subtree:true }); } catch(e){}
    setTimeout(function(){ obs.disconnect(); }, 8000);
  }
})();

/* ───────────────────────────────────────────────────────────────────────────
 * [모듈 C] 제품 리스트 후기 수 뱃지 + 후기많은순 정렬 (prod_list 전용)
 *   카운트는 새벽 cron이 inject.js에 미리 박아둔 스냅샷만 사용한다.
 *   제품 페이지 로드 중 후기 API를 호출하지 않아 첫 렌더링 지연을 만들지 않는다.
 *   카드별 model→모델라인→브랜드+카테고리 순으로 후기 수 매칭. 999+ 캡.
 *   ⚠️ 미리보기: 카테고리 1(prod_list/1-)에만. 전체 적용은 BJ_LIST_ONLY 비우기.
 * ─────────────────────────────────────────────────────────────────────────── */
(function(){
  var path = location.pathname || '';
  var IS_LIST = /\/prod_list\//.test(path);    // 정렬바는 리스트 페이지만. 뱃지는 카드 있는 모든 페이지(메인 포함)
  var PRELOADED_COUNTS_DATE = '2026-12-10';
  var PRELOADED_COUNTS = {"ok":true,"by_model":{"EFP52216DG":{"n":100,"avg":4.8},"WPU-JAC104":{"n":310,"avg":4.9},"ESF7552ROX":{"n":90,"avg":4.8},"DH-YNL1652FEB":{"n":236,"avg":4.8},"CDHC-200AXLWWYH":{"n":20,"avg":4.5},"GBB011":{"n":12,"avg":4.8},"WPUJCC104SWH":{"n":1,"avg":5},"AP107CGA":{"n":54,"avg":4.9},"HS4E400-OWK":{"n":218,"avg":4.8},"WI-55S90510M":{"n":27,"avg":5},"WP-40C60000M":{"n":28,"avg":5},"CMC-A210":{"n":6,"avg":4.8},"CMC-A350":{"n":99,"avg":4.9},"AP-1023F 셀프":{"n":5,"avg":5},"BAS27-D":{"n":32,"avg":4.9},"DXAE120-NEK":{"n":231,"avg":4.7},"DXAW120-NYK":{"n":100,"avg":4.7},"BD-35D51":{"n":283,"avg":4.9},"WI-37C90720N":{"n":173,"avg":4.8},"CP-7220N":{"n":44,"avg":4.8},"BR550CWA":{"n":13,"avg":5},"CBT-G1031W(셀프)":{"n":158,"avg":4.8},"AP-3021D":{"n":43,"avg":4.9},"P-2200N":{"n":104,"avg":4.8},"WPUPBC204S 셀프형":{"n":21,"avg":4.9},"BA34-B":{"n":107,"avg":4.7},"CP-AMS100":{"n":7,"avg":4.1},"AD-1221E 셀프":{"n":47,"avg":4.9},"HS4E400-OBK":{"n":100,"avg":4.7},"CIR-F41 셀프":{"n":3,"avg":5},"AR318CWA":{"n":14,"avg":4.9},"SC5GMR60B":{"n":10,"avg":5},"CMC-A200":{"n":100,"avg":4.8},"CHPI-7430N":{"n":427,"avg":4.9},"OLED65G6KNA":{"n":18,"avg":5},"SC-D0210":{"n":100,"avg":4.9},"CA-BWNLDE0630NW":{"n":102,"avg":4.5},"SC5GMR80A":{"n":56,"avg":5},"CVC-G820NWM":{"n":215,"avg":4.8},"WPU-IAC425P":{"n":24,"avg":4.9},"WPUIAC606":{"n":100,"avg":4.8},"CFD-FNL201DCGW":{"n":223,"avg":4.8},"AX920BWE":{"n":48,"avg":4.9},"ESF5512LOX":{"n":13,"avg":4.2},"WP-60C90520M":{"n":1,"avg":4},"AARB-0101GAWSD":{"n":59,"avg":4.8},"WP610NWA":{"n":171,"avg":4.9},"DH-V06201EB":{"n":222,"avg":4.7},"WP-53C90020M":{"n":160,"avg":4.8},"BB17-A":{"n":4,"avg":5},"BP750CWA":{"n":32,"avg":5},"ZB6218STM":{"n":99,"avg":4.9},"APRM833-JWK":{"n":100,"avg":4.9},"CHP-7211N":{"n":100,"avg":4.9},"CBT-G1031W":{"n":1,"avg":5},"CMC-X2700":{"n":100,"avg":4.8},"DUB61TBE":{"n":11,"avg":4.8},"RH18WTSN":{"n":6,"avg":5},"WPU-IAC425":{"n":137,"avg":4.9},"MC-B02 서비스프리":{"n":89,"avg":4.8},"WMG-2005":{"n":2,"avg":4.5},"CIR-E301FW":{"n":120,"avg":4.9},"WPU-JCC104":{"n":64,"avg":4.9},"CMC-A606":{"n":100,"avg":4.7},"AZSE430-JWK":{"n":100,"avg":4.8},"CP-AHS100HEW":{"n":1,"avg":4},"BAS51-A":{"n":8,"avg":5},"WI-36C90620N":{"n":70,"avg":4.8},"CMC-A250":{"n":99,"avg":5},"PD91":{"n":98,"avg":4.9},"CIR-ENL101FW":{"n":200,"avg":4.8},"CMC-A230":{"n":100,"avg":4.7},"AS527WA":{"n":56,"avg":5},"ACL-16C":{"n":2,"avg":5},"MSDNG30-OWK":{"n":133,"avg":4.5},"WQ171UWA":{"n":15,"avg":5},"CRP-LHTR0610FW":{"n":201,"avg":4.7},"DXTE120-MPK":{"n":100,"avg":4.9},"CMC-A17":{"n":100,"avg":4.8},"CDW-D0620TWE":{"n":116,"avg":4.7},"CHPI-5810L":{"n":17,"avg":5},"WR872MWA":{"n":132,"avg":4.9},"MHCNB00-OWK":{"n":28,"avg":4.8},"CFDI-E201DCS":{"n":198,"avg":4.3},"WPU-JAC115P":{"n":38,"avg":4.8},"CP-320N":{"n":118,"avg":4.8},"WPU-JAC125":{"n":137,"avg":4.9},"ACL-15C1A":{"n":3,"avg":5},"WI-60C90521M":{"n":5,"avg":5},"EWIE067-PWK":{"n":210,"avg":4.7},"BP550CWA":{"n":17,"avg":4.9},"DXJE193-LMK":{"n":100,"avg":4.8},"OLED77B5SNA":{"n":19,"avg":5},"EWIE067-PTK":{"n":181,"avg":4.7},"AS520HA":{"n":14,"avg":4.7},"ATTM115-MWK":{"n":118,"avg":4.9},"SC5GMR80S":{"n":19,"avg":4.8},"BS-65D70":{"n":1,"avg":5},"CIM-AS09M10S":{"n":216,"avg":4.8},"AD-2026C":{"n":4,"avg":5},"AT8E430-MWK":{"n":212,"avg":4.9},"MR776(H) 6개월방문(프로모션)":{"n":5,"avg":5},"WPU-IAC606":{"n":122,"avg":5},"WM071RWA":{"n":4,"avg":5},"WP-30C8460N":{"n":145,"avg":4.9},"CPI-7410N":{"n":10,"avg":5},"CDHC-140AYLWWYH":{"n":73,"avg":4.7},"EFC52611":{"n":100,"avg":4.8},"WS672MWA":{"n":258,"avg":4.9},"BB16-A":{"n":37,"avg":4.9},"65QNED70AEA":{"n":59,"avg":4.9},"DN4M180-NYK":{"n":66,"avg":4.8},"ZB3511DB":{"n":100,"avg":4.8},"GS5WK":{"n":59,"avg":4.9},"EWNE067-PWK":{"n":201,"avg":4.7},"CHPI-390L":{"n":120,"avg":4.8},"AT8E430-MSK":{"n":101,"avg":4.7},"BN150":{"n":107,"avg":4.9},"AT5M200-MWK":{"n":201,"avg":4.9},"CDHC-180AYMWWYH":{"n":4,"avg":5},"CHP-7220N":{"n":438,"avg":4.9},"EFP52212DB":{"n":99,"avg":4.8},"AS356NSMA":{"n":55,"avg":5},"MC-C02AT":{"n":2,"avg":5},"WQ652NWR":{"n":78,"avg":4.9},"OLED48C6KNA":{"n":19,"avg":5},"WT652NWR":{"n":1,"avg":5},"HW300BBB":{"n":35,"avg":4.9},"NW-BS150UW":{"n":75,"avg":4.6},"CP-6201N":{"n":221,"avg":4.9},"CHPI-7420N":{"n":60,"avg":5},"BQ450RWA":{"n":15,"avg":4.8},"WPUJAC104":{"n":111,"avg":4.9},"CRP-LHTR1010FW":{"n":100,"avg":4.8},"CHP-6340L":{"n":44,"avg":5},"P-350N":{"n":58,"avg":5},"EFP52213SW":{"n":98,"avg":4.7},"CP-AQS100EWH":{"n":2,"avg":3},"WP610NWA 6개월택배":{"n":23,"avg":4.9},"WPU-IAC506":{"n":45,"avg":4.9},"CP-W602HW":{"n":1,"avg":1},"MH20BR":{"n":19,"avg":4.9},"DQ256MWGA":{"n":14,"avg":5},"AP-2023K":{"n":79,"avg":5},"BT660RWA":{"n":1,"avg":4},"ACL-20C1A":{"n":2,"avg":5},"P-6320L":{"n":55,"avg":5},"WP-30S50010N":{"n":32,"avg":4.8},"AS526CWA":{"n":14,"avg":5},"WQ61-1OGG":{"n":100,"avg":4.8},"F9WT":{"n":18,"avg":4.9},"BD-36D50":{"n":1,"avg":5},"BAS40-A":{"n":100,"avg":4.9},"DQ205PSVA":{"n":12,"avg":5},"CHPI-7400N":{"n":74,"avg":4.9},"WPU-JAC115":{"n":225,"avg":4.9},"AS305DWWA":{"n":24,"avg":5},"HS4E400-OYK":{"n":113,"avg":4.8},"WS674MWA":{"n":273,"avg":4.9},"CFD-ENL201DCGW":{"n":212,"avg":4.8},"ACL-130Z0SKPN":{"n":4,"avg":5},"ATTM115-MSK":{"n":119,"avg":4.9},"WI-53C9600M":{"n":225,"avg":4.9},"CHP-6201N":{"n":224,"avg":4.9},"AR626CBA":{"n":40,"avg":4.7},"BB15-A 2개월관리":{"n":32,"avg":4.8},"DH-T12701GW":{"n":238,"avg":4.9},"AC-28AHNL20FNW":{"n":117,"avg":4.8},"WQ61-1EDB":{"n":99,"avg":4.8},"HW500DAS":{"n":40,"avg":4.9},"DT921":{"n":3,"avg":5},"ACL-25C1A":{"n":4,"avg":5},"W087B":{"n":48,"avg":5},"PC91-ALRG1":{"n":100,"avg":4.8},"AD-2325C 셀프":{"n":29,"avg":4.9},"W0082GTB":{"n":12,"avg":4.9},"CHPI-5801L":{"n":4,"avg":5},"AR107CBA":{"n":11,"avg":4.5},"CMS-A167":{"n":107,"avg":4.9},"MH67BR":{"n":54,"avg":4.9},"WQ672NWR":{"n":310,"avg":4.9},"MODUWAVE":{"n":6,"avg":5},"MR775":{"n":7,"avg":5},"AARB-0061GAWSD":{"n":37,"avg":4.8},"F9WTQ":{"n":3,"avg":5},"WPU-IAC414":{"n":101,"avg":5},"DCVE160-PEK":{"n":117,"avg":4.9},"AP-1125G":{"n":34,"avg":4.9},"DN3E170-LWK":{"n":119,"avg":4.8},"CRP-LHLR1010FW":{"n":100,"avg":4.9},"OLED55C5ENA":{"n":5,"avg":5},"CHP-7212N":{"n":224,"avg":4.9},"FX4WC":{"n":59,"avg":5},"AP-1623M":{"n":79,"avg":5},"WT672NWR":{"n":40,"avg":4.9},"MR576(H) 6개월방문(프로모션)":{"n":1,"avg":5},"DXWE228-OYK":{"n":241,"avg":4.9},"CHP-320N":{"n":120,"avg":4.9},"WP-50C90621N":{"n":149,"avg":4.8},"CHPI-7410N":{"n":194,"avg":4.9},"GL-020K":{"n":5,"avg":5},"DR-100PRO":{"n":20,"avg":4.8},"IK-A363CD":{"n":18,"avg":4.7},"MLJ32PWSO 12개월":{"n":80,"avg":5},"AY70H18100GVD":{"n":23,"avg":4.7},"CRP-DHPNL0615FGW":{"n":22,"avg":4.7},"GEN3":{"n":20,"avg":4.9},"JK-DH07":{"n":1,"avg":5},"TOA-75KR":{"n":19,"avg":4.9},"AP-1019D":{"n":2,"avg":5},"H60 Hub Ultra":{"n":59,"avg":4.7},"DCP-580S":{"n":60,"avg":4.9},"CRP-BDHF067FW":{"n":1,"avg":5},"AF70F19D11GRS":{"n":100,"avg":4.7},"NH-A10XSB":{"n":5,"avg":5},"KAE116TSME18":{"n":20,"avg":4.8},"SMT-1000":{"n":18,"avg":4.5},"DW30FB300CE0":{"n":19,"avg":4.7},"DWFP-2000":{"n":20,"avg":4.8},"DF18CB8600DR":{"n":60,"avg":4.9},"MO22A7797CW2":{"n":20,"avg":5},"DV21DG8600BE":{"n":20,"avg":4.8},"KT1":{"n":58,"avg":4.9},"AF90H19D27SRS":{"n":5,"avg":5},"WWRC051EEMWWO":{"n":20,"avg":4.7},"HD-9100HTH":{"n":25,"avg":4.7},"PQ07FDWCS":{"n":17,"avg":4.7},"TOA-70KR":{"n":57,"avg":4.9},"SQ06FA1WDS":{"n":24,"avg":4.9},"RQ33DG71J3EW":{"n":25,"avg":4.9},"DXTM120-NEK":{"n":20,"avg":4.6},"NT940XJG-KC51G":{"n":1,"avg":5},"PCM-NF15":{"n":2,"avg":5},"AMC-5501A":{"n":20,"avg":4.8},"DR-300PRO":{"n":9,"avg":5},"AP70F06103RTD":{"n":10,"avg":5},"65NA1C90AK":{"n":2,"avg":5},"DW30FB305CE0":{"n":17,"avg":4.6},"HA-M2192":{"n":1,"avg":5},"GL-005":{"n":6,"avg":4.5},"FP-10":{"n":20,"avg":4.8},"VR7MD97716G":{"n":60,"avg":4.9},"SC-D0404-A":{"n":8,"avg":4.8},"RBA120SS1MT9":{"n":6,"avg":4.7},"CMS-G210NW":{"n":1,"avg":5},"Apeos C325z":{"n":20,"avg":4.9},"RM-L1379":{"n":5,"avg":3.8},"MNMD-120G":{"n":9,"avg":4.8},"FSDW211":{"n":1,"avg":5},"SP-3":{"n":19,"avg":4.6},"AR60F09D11WS":{"n":54,"avg":5},"TOA-60KR":{"n":73,"avg":4.9},"OCS-RM700":{"n":20,"avg":3.6},"BRAMS-K8G777SCR":{"n":20,"avg":4.8},"DFFP-MAX100":{"n":60,"avg":4.8},"RSB-275S":{"n":17,"avg":4.8},"CDHC-080AONWOYH":{"n":20,"avg":4.5},"AT-310":{"n":4,"avg":5},"DCP-580":{"n":39,"avg":5},"HV-2318":{"n":1,"avg":5},"DV17CB6600BW":{"n":16,"avg":5},"AF60F17D11GS":{"n":56,"avg":4.8},"DRAGON-200":{"n":19,"avg":4.3},"IK-WR10":{"n":54,"avg":4.6},"EDH10HNW":{"n":55,"avg":4.7},"SUS-2L1A":{"n":18,"avg":4.9},"CDHC-200ACLWOYH":{"n":20,"avg":5},"BD-MCS4-03SB":{"n":2,"avg":5},"DV90TA040TE":{"n":20,"avg":4.8},"FH25ESX":{"n":58,"avg":4.8},"VS-411P":{"n":1,"avg":5},"VS90F40CNG":{"n":14,"avg":4.8},"FP-30X":{"n":13,"avg":4.5},"ECC-888":{"n":20,"avg":4.8},"VS28D950ACB":{"n":1,"avg":5},"AW06C7155GWAZ":{"n":17,"avg":5},"WR808":{"n":1,"avg":5},"TG03-0004KR":{"n":5,"avg":5},"HCW-6100":{"n":19,"avg":4.9},"DPF-104":{"n":20,"avg":4.7},"KDM-92":{"n":3,"avg":4.7},"F25":{"n":60,"avg":4.5},"FX-2000(풀업미인)":{"n":7,"avg":4.7},"PQ08FDWBS":{"n":19,"avg":4.8},"KA-E1":{"n":9,"avg":4.9},"HUF65MDW":{"n":6,"avg":4.8},"TS450":{"n":20,"avg":4.8},"WPD-34":{"n":2,"avg":5},"WPD-18":{"n":5,"avg":4.8},"MLJ32MWSO 12개월":{"n":2,"avg":5},"SR-C65BS":{"n":6,"avg":5},"W0082GCB":{"n":18,"avg":4.9},"DE97-00136B":{"n":3,"avg":5},"KRECAM290.81.TB":{"n":18,"avg":4.9},"RFA-M20G":{"n":1,"avg":5},"CRP-CHP1010FD":{"n":59,"avg":4.5},"KS166EG1W1":{"n":11,"avg":4.8},"OCS-FS5800":{"n":3,"avg":5},"EBDB111":{"n":4,"avg":4.8},"AMH-9002":{"n":58,"avg":4.9},"CP-ABS100GP":{"n":2,"avg":5},"CP-SS100HWS":{"n":59,"avg":4.7},"MNFD-200G":{"n":55,"avg":4.9},"HWC35MNB":{"n":5,"avg":4.8},"DF18CG3100TR":{"n":3,"avg":3.7},"N-0003H":{"n":20,"avg":4.8},"WQP6":{"n":10,"avg":4.5},"IK-WR40":{"n":20,"avg":4.5},"FX-2000(탄력미인)":{"n":1,"avg":5},"RQ33DG71J3S9":{"n":19,"avg":4.9},"ADH-2000D":{"n":20,"avg":4.7},"BEI3ASS4E 자가관리":{"n":71,"avg":5},"WA16CG6441BY":{"n":54,"avg":4.9},"BRV07GWVH":{"n":10,"avg":4.5},"갤럭시탭S11 울트라 실버":{"n":59,"avg":4.9},"KMF-1":{"n":8,"avg":4.9},"CAPF-V082HLW":{"n":2,"avg":5},"CDHC-200AXMWOYH":{"n":19,"avg":4.4},"SQ06EZ1WBS":{"n":3,"avg":5},"DARB-0061GAWSD":{"n":20,"avg":5},"BEI3QEBLOE 자가관리":{"n":173,"avg":5},"CRH-TWS0610W":{"n":60,"avg":4.6},"CRP-DHP0610FD":{"n":59,"avg":4.3},"ECAM350":{"n":59,"avg":4.9},"N-0003HF":{"n":20,"avg":4.5},"DW30FB305CW0":{"n":20,"avg":4.8},"AR06D1150HZS":{"n":60,"avg":4.5},"RG18WNT 6개월":{"n":80,"avg":5},"LS32HG800":{"n":27,"avg":5},"SS4RWS60E":{"n":112,"avg":4.9},"RSB-260S":{"n":19,"avg":4.5},"ST212-B22":{"n":20,"avg":4.5},"LK-5000":{"n":20,"avg":4.9},"Q8 플러스":{"n":38,"avg":4.7},"RFA-227E":{"n":10,"avg":4.2},"SL-C563W":{"n":56,"avg":4.7},"CAP-100SW":{"n":16,"avg":4.8},"T876MQQ041":{"n":3,"avg":5},"HUF90MDB":{"n":7,"avg":4.7},"NT750XGR-A51A":{"n":57,"avg":4.9},"MF756CX":{"n":9,"avg":4.9},"AP0074AX":{"n":15,"avg":5},"PR35BL":{"n":16,"avg":5},"CRH-TWS1010W":{"n":59,"avg":4.8},"AF-807":{"n":13,"avg":4.8},"MNDW-110":{"n":23,"avg":4.7},"AMB-350V":{"n":19,"avg":4.9},"SR-C25AS":{"n":1,"avg":5},"ADH-2000Y":{"n":20,"avg":4.6},"AKAPSP082HRWW2":{"n":1,"avg":5},"AP90H10198UDD":{"n":7,"avg":5},"AP70F03102RTD":{"n":20,"avg":5},"BD-H720H0":{"n":18,"avg":4.9},"WPD-07":{"n":4,"avg":4.8},"DSJ-N55P":{"n":1,"avg":5},"B6GA4PT":{"n":1,"avg":5},"DF18CG3100HR":{"n":4,"avg":5},"DUE5STE":{"n":18,"avg":4.9},"HD-3000JZ7-3":{"n":20,"avg":5},"SC5GMR81S":{"n":6,"avg":5},"RFA-328G":{"n":1,"avg":5},"ABC-01":{"n":5,"avg":5},"MNFD-120G":{"n":20,"avg":4.8},"AFC-451":{"n":18,"avg":4.8},"ND-A0610FM":{"n":20,"avg":5},"HY505RWLAHM":{"n":80,"avg":5},"VS28D950AIB":{"n":99,"avg":5},"SC3GTE52 자가관리":{"n":13,"avg":5},"AB-K8846RNF":{"n":20,"avg":4.8},"VS90F40CRG":{"n":20,"avg":4.8},"KRECAM290":{"n":55,"avg":4.8},"PM10":{"n":7,"avg":5},"DW30FB300CW0":{"n":20,"avg":4.8},"MZ385EBT":{"n":6,"avg":5},"14ZD95U-GX56K":{"n":20,"avg":5},"BAWB-0061YAWSD":{"n":8,"avg":4.9},"D10 Plus Gen2":{"n":20,"avg":4.6},"MNMD-200G":{"n":1,"avg":5},"CRT-PWPD1010KFU":{"n":2,"avg":5},"NT960XJG-K72A":{"n":20,"avg":5},"LMP-88":{"n":8,"avg":4.5},"SC3GME50 자가관리":{"n":48,"avg":4.9},"L15160":{"n":5,"avg":5},"CFX5":{"n":3,"avg":5},"DCE118SWJ":{"n":14,"avg":4.9},"Q8":{"n":60,"avg":4.9},"NDP-60":{"n":2,"avg":5},"KQ65LSD01AFXKR":{"n":10,"avg":4.6},"RC-GT500W":{"n":20,"avg":4.8},"FC1061AU":{"n":20,"avg":4.7},"G5 S27CG550":{"n":20,"avg":5},"MLJ32MRS 12개월":{"n":190,"avg":5},"HQPM15C4NE":{"n":20,"avg":4.8},"VR90F01SAG":{"n":20,"avg":4.8},"K7G779BU":{"n":20,"avg":4.8},"WQP6-8204V1":{"n":5,"avg":4.2},"RM70F90M1ZD":{"n":101,"avg":5},"PWA-3500PB":{"n":16,"avg":4.9},"WPC-1700":{"n":3,"avg":5},"OCS-FS4000":{"n":20,"avg":4.8},"EVO":{"n":20,"avg":5},"MLJ32HWSO 12개월":{"n":172,"avg":5},"EW-210":{"n":5,"avg":5},"BRAMS-K8G008BA":{"n":59,"avg":4.8},"AT-210":{"n":3,"avg":5},"HCF198MDW":{"n":1,"avg":5},"RM70F90R2W":{"n":17,"avg":4.9},"CL10RO":{"n":4,"avg":5},"DH-Y1652FNW(셀프)":{"n":6,"avg":4.8},"NT960QHA-K71AR":{"n":60,"avg":4.9},"OC-M2000PR":{"n":11,"avg":4.7},"BD-AH70T":{"n":3,"avg":4.7},"CP-F603":{"n":1,"avg":5},"DF24CB9900DR":{"n":13,"avg":5},"LS27FG500S":{"n":20,"avg":4.8},"1B15EG1WO":{"n":2,"avg":5},"AR60F07D12WS":{"n":60,"avg":4.9},"WD523ACB":{"n":80,"avg":5},"BX9":{"n":1,"avg":5},"ECAM22":{"n":60,"avg":5},"NT960XJG-KC71G":{"n":3,"avg":5},"RWEKG-C5":{"n":1,"avg":5},"CIM-BS18M10NW":{"n":4,"avg":5},"WPC-5900P":{"n":2,"avg":5},"AB-K6806NF":{"n":22,"avg":4.8},"DV21DG8200BW":{"n":11,"avg":5},"RSB-490S":{"n":20,"avg":4.6},"EW60T18":{"n":5,"avg":5},"NQ50T8539":{"n":9,"avg":5},"CP-ABS100GW":{"n":2,"avg":4.5},"BN59-01259D":{"n":3,"avg":4.7},"NM-SN500E":{"n":1,"avg":5},"OLED65C6FNA":{"n":1,"avg":5},"VR90F01AAG":{"n":58,"avg":4.9},"EM-550KR":{"n":3,"avg":5},"SC-D0403":{"n":16,"avg":4.7},"SL-J3260FW":{"n":3,"avg":4.7},"RH10VTA 12개월":{"n":100,"avg":4.9},"IMK-3051":{"n":2,"avg":5},"MLJ39KR 12개월":{"n":19,"avg":4.9},"H12 Pro FlexReach":{"n":20,"avg":4.2},"KW-A09W1":{"n":3,"avg":4.7},"RC-EASY100":{"n":8,"avg":4.4},"CP-AMS100EPK":{"n":4,"avg":5},"VS-510M 셀프":{"n":1,"avg":5},"GX7192":{"n":5,"avg":5},"SC-S0201":{"n":20,"avg":4.5},"WD90H25AHS":{"n":3,"avg":4.7},"NT960QHA-KC51G":{"n":20,"avg":4.8},"SC5MBR4ES 라이트":{"n":11,"avg":5},"RFA-M30G":{"n":1,"avg":5},"AS480BWFA":{"n":4,"avg":5},"AMC-4500":{"n":20,"avg":4.7},"RH10WTA 12개월":{"n":112,"avg":5},"CWS-AO201W":{"n":1,"avg":5},"NID-0520T3":{"n":1,"avg":5},"HY505RWLAH":{"n":45,"avg":4.9},"GL-015K":{"n":1,"avg":5},"G5 S32DG500":{"n":2,"avg":5},"NT960XJG-KC51G":{"n":1,"avg":5},"AY70H21100GTD":{"n":8,"avg":5},"OCP-BC200":{"n":20,"avg":4.7},"DW80F75L1U01S":{"n":102,"avg":5},"NC-527":{"n":2,"avg":5},"SC5MSR42CS 라이트":{"n":2,"avg":5},"WPC-4900P":{"n":1,"avg":5},"SY-S1031":{"n":3,"avg":5},"PCR-K100N":{"n":1,"avg":5},"BRAMS-K7G777BA":{"n":60,"avg":5},"ST808":{"n":1,"avg":5},"RG19VNS 12개월":{"n":83,"avg":5},"T20":{"n":1,"avg":5},"D502MEE53":{"n":80,"avg":5},"KS148EG1N2":{"n":16,"avg":4.2},"OC-S1170S":{"n":1,"avg":5},"HCW-1800A":{"n":1,"avg":5},"WPVW18EFPB":{"n":5,"avg":5},"PAF-4000W":{"n":1,"avg":5},"NT940XJG-KC51S":{"n":1,"avg":5},"MLJ39ER 12개월":{"n":76,"avg":4.8},"PCM-F15":{"n":3,"avg":5},"CRT-WS0340TW":{"n":1,"avg":5},"RG19KN 12개월":{"n":80,"avg":5},"VR30T85513W":{"n":1,"avg":5},"HY705RSUAB":{"n":38,"avg":4.9},"RC-GT500":{"n":20,"avg":4.9},"CP-ABS100GWH":{"n":1,"avg":5},"HQPM15C20E":{"n":7,"avg":5},"B182W13":{"n":125,"avg":5},"MLJ39PR 12개월":{"n":8,"avg":5},"AC-14R10FNW(운영/4C)":{"n":1,"avg":5},"BEI3QEBLOE":{"n":9,"avg":5},"KQ55LSD01AFXKR":{"n":16,"avg":5},"DUE2BGE":{"n":80,"avg":4.9},"WQP6-8404Y1":{"n":2,"avg":5},"DUB61TBE 12개월":{"n":18,"avg":4.7},"KA50":{"n":1,"avg":5},"KREC9255.M":{"n":1,"avg":5},"CRH-VWZD0640KFNW":{"n":1,"avg":5},"RG18WNT 12개월":{"n":33,"avg":4.9},"BEI3ANHLOE 자가관리":{"n":101,"avg":5},"KRECAM450.65.S":{"n":1,"avg":5},"RH10WTW":{"n":102,"avg":5},"RG20KN 12개월":{"n":116,"avg":5},"SS4RHS60E":{"n":104,"avg":5},"SC3GNE50 자가관리":{"n":17,"avg":4.9}},"by_cat":{"노비타|비데":{"n":31,"avg":4.6},"코웨이|공기청정기":{"n":477,"avg":4.9},"일렉트로룩스|청소기":{"n":993,"avg":4.8},"SK매직|정수기":{"n":1682,"avg":4.9},"일렉트로룩스|식기세척기":{"n":103,"avg":4.7},"쿠쿠|제습기":{"n":816,"avg":4.8},"캐리어|제습기":{"n":97,"avg":4.7},"LG|냉장고":{"n":221,"avg":5},"LG|공기청정기":{"n":340,"avg":5},"LG|청소기":{"n":348,"avg":4.9},"교원웰스|공기청정기":{"n":142,"avg":4.8},"위닉스|건조기":{"n":732,"avg":4.8},"청호나이스|정수기":{"n":1363,"avg":4.9},"코지마|안마의자":{"n":811,"avg":4.8},"코웨이|비데":{"n":247,"avg":4.8},"위닉스|제습기":{"n":1526,"avg":4.8},"청호나이스|비데":{"n":285,"avg":4.9},"코웨이|정수기":{"n":3326,"avg":4.9},"교원웰스|비데":{"n":280,"avg":4.9},"쿠쿠|비데":{"n":163,"avg":4.8},"쿠쿠|정수기":{"n":11,"avg":3.6},"코웨이|제습기":{"n":80,"avg":4.9},"코웨이|인덕션":{"n":3,"avg":5},"다이슨|의류관리기":{"n":205,"avg":4.8},"LG|의류관리기":{"n":131,"avg":4.9},"LG|TV":{"n":61,"avg":5},"스마트카라|음식물처리기":{"n":499,"avg":4.8},"쿠쿠|에어컨":{"n":106,"avg":4.5},"쿠쿠|청소기":{"n":220,"avg":4.8},"삼성|정수기":{"n":743,"avg":4.9},"쿠쿠|음식물처리기":{"n":929,"avg":4.7},"캐리어|에어컨":{"n":221,"avg":4.8},"교원웰스|정수기":{"n":1489,"avg":4.9},"LG|식기세척기":{"n":146,"avg":5},"코웨이|연수기":{"n":73,"avg":4.9},"위닉스|공기청정기":{"n":1002,"avg":4.9},"LG|세탁기":{"n":331,"avg":5},"LG|건조기":{"n":194,"avg":5},"시몬스|매트리스":{"n":40,"avg":4.8},"코웨이|안마의자":{"n":92,"avg":4.8},"코웨이|음식물처리기":{"n":2,"avg":4.5},"쿠쿠|인덕션":{"n":323,"avg":4.8},"LG|제습기":{"n":101,"avg":5},"쿠쿠|공기청정기":{"n":120,"avg":4.8},"SK매직|공기청정기":{"n":114,"avg":4.9},"로보락|청소기":{"n":130,"avg":4.7},"쿠쿠|전기밥솥/압력솥":{"n":401,"avg":4.8},"쿠쿠|식기세척기":{"n":120,"avg":4.7},"드리미|청소기":{"n":13,"avg":4.9},"위닉스|에어컨":{"n":695,"avg":4.7},"위닉스|청소기":{"n":28,"avg":4.8},"로보락|로봇청소기":{"n":295,"avg":4.8},"청호나이스|매트리스":{"n":34,"avg":4.9},"다이슨|청소기":{"n":306,"avg":4.6},"LG|안마의자":{"n":92,"avg":4.9},"다이슨|공기청정기":{"n":191,"avg":4.9},"쿠쿠|제빙기":{"n":324,"avg":4.8},"교원웰스|매트리스":{"n":13,"avg":5},"LG|TV·IT":{"n":59,"avg":4.9},"LG|노트북/태블릿":{"n":59,"avg":4.9},"루헨스|정수기":{"n":72,"avg":4.9},"에코백스|로봇청소기":{"n":464,"avg":4.8},"LG|가습기":{"n":75,"avg":4.9},"쿠쿠|반려동물용품":{"n":75,"avg":4.6},"LG|정수기":{"n":149,"avg":5},"LG|인덕션":{"n":158,"avg":5},"교원웰스|제습기":{"n":3,"avg":5},"교원웰스|이미용기":{"n":6,"avg":5},"블루에어|공기청정기":{"n":55,"avg":5},"드리미|로봇청소기":{"n":99,"avg":4.5},"지엘플러스|주방가전":{"n":18,"avg":4.6},"페페|반려동물용품":{"n":29,"avg":4.8},"인켈|TV·IT":{"n":92,"avg":4.6},"삼성|냉장고":{"n":172,"avg":4.9},"LG|전기오븐/그릴":{"n":553,"avg":5},"삼성|제습기":{"n":47,"avg":4.9},"프리모|매트리스":{"n":26,"avg":4.9},"스포틀러|헬스기구":{"n":16,"avg":4.8},"제크롤|제습기":{"n":1,"avg":5},"쿠쿠|주방가전":{"n":5,"avg":5},"쿠진아트|전기오븐/그릴":{"n":152,"avg":4.9},"다이나톤|악기":{"n":99,"avg":4.9},"삼성|에어컨":{"n":358,"avg":4.8},"하만카돈|음향기기":{"n":61,"avg":4.9},"위니아|냉장고":{"n":46,"avg":4.7},"삼익|악기":{"n":20,"avg":4.5},"삼성|식기세척기":{"n":184,"avg":4.9},"쉘퍼|주방가전":{"n":80,"avg":4.8},"라클라우드|매트리스":{"n":5,"avg":4.8},"삼성|의류관리기":{"n":83,"avg":4.9},"삼성|전기오븐/그릴":{"n":33,"avg":5},"삼성|건조기":{"n":78,"avg":4.9},"플랜잇|커피머신":{"n":8,"avg":4.8},"영창|악기":{"n":58,"avg":4.9},"휴렉|주방가전":{"n":45,"avg":4.8},"쉐우드|매트리스":{"n":20,"avg":4.1},"LG|에어컨":{"n":63,"avg":4.8},"삼성|노트북/태블릿":{"n":243,"avg":4.9},"에어메이드|청소기":{"n":40,"avg":4.7},"SK매직|비데":{"n":16,"avg":4.2},"삼성|공기청정기":{"n":37,"avg":5},"쿠쿠|냉장고":{"n":24,"avg":4.6},"김수자|매트리스":{"n":40,"avg":4.3},"셀리턴|이미용기":{"n":4,"avg":5},"롤랜드|악기":{"n":33,"avg":4.7},"삼성|청소기":{"n":273,"avg":4.9},"오쿠|주방가전":{"n":49,"avg":4.8},"스마트카라|주방가전":{"n":44,"avg":4.6},"쿠쿠|안마의자":{"n":1,"avg":5},"쉐우드|소파":{"n":4,"avg":4.8},"후지필름|프린터/스캐너":{"n":42,"avg":4.7},"미닉스|건조기":{"n":10,"avg":4.8},"세스코|살균/방역/향균":{"n":5,"avg":5},"에코백스|청소기":{"n":32,"avg":4.8},"오쿠|전기밥솥/압력솥":{"n":31,"avg":4},"브람스|안마의자":{"n":159,"avg":4.9},"린나이|인덕션":{"n":56,"avg":4.6},"디클펫|반려동물용품":{"n":7,"avg":5},"아이스웰|제빙기":{"n":1,"avg":5},"위니아|제습기":{"n":69,"avg":4.7},"에코체|주방가전":{"n":41,"avg":4.9},"캐논|프린터/스캐너":{"n":72,"avg":4.8},"세스코|공기청정기":{"n":1,"avg":5},"에브리봇|청소기":{"n":119,"avg":4.8},"싱크퓨어|주방가전":{"n":3,"avg":5},"고고런|헬스기구":{"n":2,"avg":5},"HP|게이밍/고성능PC":{"n":20,"avg":5},"루컴즈|냉장고":{"n":21,"avg":4.6},"웰모아|안마의자":{"n":40,"avg":4.9},"귀뚜라미|매트":{"n":11,"avg":4.8},"뉴젠|홈 사우나":{"n":5,"avg":5},"퓨라셀미인|이미용기":{"n":8,"avg":4.8},"나르왈|청소기":{"n":40,"avg":5},"영창피아노|악기":{"n":10,"avg":4.9},"하이얼|냉장고":{"n":19,"avg":4.8},"웰템|제습기":{"n":11,"avg":4.8},"스타리온|냉장고":{"n":7,"avg":5},"드롱기|커피머신":{"n":194,"avg":4.9},"린나이|튀김기":{"n":13,"avg":4.4},"풀무원|냉장고":{"n":27,"avg":4.5},"쿠쿠|살균/방역/향균":{"n":24,"avg":4.8},"애플|노트북/태블릿":{"n":16,"avg":4.6},"삼성|모니터":{"n":148,"avg":4.9},"세스코|비데":{"n":4,"avg":4.8},"에어메이드|가습기":{"n":58,"avg":4.9},"미닉스|주방가전":{"n":75,"avg":4.8},"엡손|프린터/스캐너":{"n":125,"avg":4.9},"누하스|안마의자":{"n":41,"avg":4.7},"쉐프본|식기세척기":{"n":17,"avg":4.5},"에어메이드|제습기":{"n":40,"avg":4.7},"삼성|세탁기":{"n":117,"avg":5},"위니아|에어컨":{"n":15,"avg":4.7},"DJI|청소기":{"n":17,"avg":4.9},"캐리어|공기청정기":{"n":19,"avg":4.8},"핸슨코리아|매트리스":{"n":1,"avg":5},"아디다스|헬스기구":{"n":35,"avg":4.9},"쿠첸|전기밥솥/압력솥":{"n":123,"avg":4.7},"스팀보이|매트":{"n":20,"avg":4.5},"린클|주방가전":{"n":108,"avg":4.8},"TAMA|청소기":{"n":80,"avg":4.9},"삼성|프린터/스캐너":{"n":118,"avg":4.8},"에어메이드|주방가전":{"n":50,"avg":4.8},"미닉스|식기세척기":{"n":23,"avg":4.7},"대성하이원|제습기":{"n":1,"avg":5},"HP|노트북/태블릿":{"n":21,"avg":4.7},"홈쎄라|이미용기":{"n":13,"avg":5},"코웨이|의류관리기":{"n":5,"avg":4.6},"보탬큐브|이미용기":{"n":5,"avg":5},"애플비데|비데":{"n":42,"avg":4.8},"드리미|공기청정기":{"n":7,"avg":5},"스포틀러|런닝머신":{"n":7,"avg":4.3},"럽마이펫|반려동물용품":{"n":8,"avg":4.5},"도메틱|냉장고":{"n":3,"avg":5},"삼천리자전거|전기자전거":{"n":3,"avg":5},"오키멧|매트리스":{"n":14,"avg":4.6},"삼성|TV·IT":{"n":29,"avg":4.8},"싱크스타|주방가전":{"n":1,"avg":5},"현대렌탈케어|반려동물용품":{"n":27,"avg":4.8},"파세코|에어컨":{"n":16,"avg":4.9},"리코|프린터/스캐너":{"n":10,"avg":4.6},"웰템|에어컨":{"n":6,"avg":5},"세스코|정수기":{"n":5,"avg":5},"리페르|냉장고":{"n":4,"avg":5},"에쎈바이오|주방가전":{"n":12,"avg":5},"비에스소닉|음파진동운동기":{"n":3,"avg":5},"풀무원|제빙기":{"n":2,"avg":5},"MSI|노트북/태블릿":{"n":1,"avg":5},"엘바|냉장고":{"n":5,"avg":5},"쿠진아트|커피머신":{"n":3,"avg":5},"라클라우드|소파":{"n":1,"avg":5},"카이저|제빙기":{"n":2,"avg":5},"위더스컴퓨터|노트북/태블릿":{"n":6,"avg":5},"한일의료기|매트":{"n":20,"avg":4.8},"펫말리|반려동물용품":{"n":2,"avg":5},"쿠쿠|연수기":{"n":1,"avg":5},"나까조|제빙기":{"n":1,"avg":5},"네오트|제빙기":{"n":2,"avg":5},"붐펫|반려동물용품":{"n":1,"avg":5},"고고런|런닝머신":{"n":1,"avg":5},"툰투리|런닝머신":{"n":1,"avg":5},"플랜잇|전기오븐/그릴":{"n":1,"avg":5},"인홈|매트리스":{"n":1,"avg":5}}}; // scripts/update-review-counts-snapshot.mjs가 매일 최신값으로 채운다.
  var BMAP = {'SK':'SK매직','웰스':'교원웰스','교원':'교원웰스','청호':'청호나이스','LG구독':'LG','현대렌탈케어':'현대큐밍'};
  var CMAP = [['얼음정수기','정수기'],['정수기','정수기'],['연수기','연수기'],['비데','비데'],['공기청정기','공기청정기'],['청정기','공기청정기'],['제습기','제습기'],['가습기','가습기'],['음식물처리기','음식물처리기'],['제빙기','제빙기'],['의류관리기','의류관리기'],['스타일러','의류관리기'],['식기세척기','식기세척기'],['인덕션','인덕션'],['전기레인지','인덕션'],['세탁기','세탁기'],['건조기','건조기'],['에어컨','에어컨'],['김치냉장고','냉장고'],['냉장고','냉장고'],['로봇청소기','청소기'],['청소기','청소기'],['안마의자','안마의자'],['매트리스','매트리스'],['침대','매트리스'],['노트북','노트북'],['TV','TV']];
  function normBrand(b){ b=(b||'').trim(); return BMAP[b]||b; }
  function catOf(name){ name=name||''; for(var i=0;i<CMAP.length;i++){ if(name.indexOf(CMAP[i][0])>=0) return CMAP[i][1]; } return ''; }
  function extractModel(title){ var s=String(title||'').toUpperCase(); var c=s.match(/[A-Z]{2,}[A-Z0-9-]*[0-9][A-Z0-9-]*/g); if(!c) return null; var STOP=/^(LED|USB|BLDC|HEPA|UVC?|KC|AI|TV|PC|3D|2D|[0-9]+[LWGKMH]|V[0-9]+|NEW|HD|FHD|UHD)$/; var m=c.filter(function(x){return x.length>=4&&x.length<=30&&!STOP.test(x)&&/[0-9]/.test(x)&&/[A-Z]/.test(x);}); if(!m.length) return null; m.sort(function(a,b){return b.length-a.length;}); return m[0].replace(/[_].*$/,'').replace(/-$/,''); }
  function lineKey(m){
    if(!m) return '';
    var s=String(m).toUpperCase().replace(/[^A-Z0-9]/g,'');
    // 관리형/색상/방문주기 접미사(SNW, 2개월, 색상코드 등)를 떼고 모델 라인으로 묶는다.
    // 예: WPUIAC425SNW ↔ WPU-IAC425P, WD523VHSPM ↔ WD523VC, CPABS100GWGP ↔ CP-ABS100G.
    var x=s.match(/^([A-Z]+[0-9]+)/);
    if(x) return x[1];
    x=s.match(/^([A-Z]+[0-9]{2})/);
    return x?x[1]:s.slice(0,5);
  }
  var counts=null, brandList=[];
  var BJ_REVIEW_PROD_OVERRIDES = {
    // 원본 리스트의 V2 관리/색상 파생 모델명은 리뷰 스냅샷 모델키와 직접 매칭되지 않는다.
    // 여름 주력 얼음정수기 라인은 홈 카테고리 스냅샷의 실제 보유 리뷰수를 리스트 배지에도 유지한다.
    '24578': { n: 429, avg: 4.9 },
    '24579': { n: 429, avg: 4.9 },
    '24580': { n: 429, avg: 4.9 }
  };
  function normalizeCounts(j){
    if(!j || !j.by_model || !j.by_cat) return null;
    return j;
  }
  function applyCounts(j, source){
    j = normalizeCounts(j);
    if(!j) return false;
    counts = j;
    counts._source = source || counts._source || 'api';
    // 브랜드 키워드 목록 = 후기 보유 브랜드(긴 이름 우선 매칭)
    brandList = Object.keys(j.by_cat||{}).map(function(k){return k.split('|')[0];}).filter(function(v,i,a){return a.indexOf(v)===i;}).sort(function(a,b){return b.length-a.length;});
    run();
    var n=0, iv=setInterval(function(){ run(); if(++n>12) clearInterval(iv); }, 500); // 지연 렌더 대비
    return true;
  }
  // 카드 텍스트(제품명·모델·이미지alt)에서 알려진 브랜드 키워드 탐색 (제품명이 브랜드로 시작 안 할 때 보강)
  function findBrand(text){ text=text||''; for(var i=0;i<brandList.length;i++){ if(text.indexOf(brandList[i])>=0) return brandList[i]; } return ''; }
  function countFor(brand, model, category){
    if(!counts) return null;
    var modelCount = null;
    if(model && counts.by_model[model]) modelCount = counts.by_model[model];
    if(model){ var lk=lineKey(model), n=0, sa=0; for(var k in counts.by_model){ if(lineKey(k)===lk){ n+=counts.by_model[k].n; sa+=counts.by_model[k].avg*counts.by_model[k].n; } } if(n) modelCount = {n:n, avg:Math.round(sa/n*10)/10}; }
    var categoryCount = category ? counts.by_cat[brand+'|'+category] : null;
    if(category && !categoryCount){
      var cn = 0, csa = 0;
      for(var ck in counts.by_cat){
        if(ck.split('|')[1] === category){
          cn += counts.by_cat[ck].n;
          csa += counts.by_cat[ck].avg * counts.by_cat[ck].n;
        }
      }
      if(cn) categoryCount = {n:cn, avg:Math.round(csa/cn*10)/10};
    }
    var c = modelCount || null;
    if(c && c.n >= 100) return c;
    // 리스트 첫페이지에서 모델별 후기가 100개 미만이면 같은 브랜드·카테고리 후기 풀을 투명한 보강 기준으로 사용한다.
    // 실제 후기 데이터가 늦게 붙는 신제품/파생 모델도 "후기 0~몇 개"처럼 비어 보이지 않게 하는 운영 룰.
    if(categoryCount && (!c || c.n < 100 || categoryCount.n > c.n)){
      var targetN = 100;
      if(!c || targetN > c.n) return {n: targetN, avg: categoryCount.avg};
    }
    return c;
  }
  function cap(n){ return n>999?'999+':String(n); }
  function prodNoOfItem(it){
    var a = it && it.querySelector('a[href*="/prod_view/"]');
    var href = a ? (a.getAttribute('href') || '') : '';
    var m = href.match(/prod_view\/(\d+)/);
    return m ? m[1] : '';
  }
  function injectCss(){
    if(document.getElementById('bj-rv-list-style')) return;
    var st=document.createElement('style'); st.id='bj-rv-list-style';
    st.textContent=[
      // 우상단 배치 + BEST 칩(.best-pill: top:12px·height:22px·11px)과 높이·세로위치 정렬. 하단 '렌탈신청하기' 바와 비충돌.
      ".bj-rv-listbadge{position:absolute;right:12px;top:12px;height:22px;box-sizing:border-box;display:inline-flex;align-items:center;gap:3px;background:rgba(255,255,255,.97);border:1px solid #e6e8ee;border-radius:999px;padding:0 10px;font-size:11px;line-height:1;font-weight:800;color:#0838F8;box-shadow:0 2px 5px rgba(0,0,0,.12);z-index:2;font-family:'Pretendard',sans-serif}",
      ".bj-rv-listbadge .st{color:#ffb400;font-size:12px}",
      "#bj-rv-sort{display:flex;justify-content:flex-end;gap:6px;padding:8px 4px;font-family:'Pretendard',sans-serif}",
      "#bj-rv-sort button{font:inherit;font-size:12px;padding:6px 13px;border:1px solid #e6e8ee;border-radius:999px;background:#fff;color:#555;cursor:pointer}",
      "#bj-rv-sort button.on{background:#0838F8;border-color:#0838F8;color:#fff;font-weight:700}"
    ].join('');
    document.head.appendChild(st);
  }
  function badges(){
    var items=document.querySelectorAll('.item');   // 메인·리스트 공통 제품카드(.item .box)
    Array.prototype.forEach.call(items, function(it){
      if(it.getAttribute('data-bj-rv')) return;
      var ne=it.querySelector('p.name'); if(!ne) return;   // 제품 카드만(p.name 보유)
      var be=it.querySelector('p.brand'), im=it.querySelector('img');
      // ⚠️ 이 리스트 카드는 p.brand에 모델코드, p.name에 제품명("코웨이 아이콘 V2 ...")이 들어감
      var modelTxt=be?(be.textContent||'').trim():'', name=ne?(ne.textContent||'').trim():'';
      var alt=im?(im.getAttribute('alt')||''):'';
      // 브랜드: 제품명/이미지alt에서 알려진 브랜드 키워드 우선, 없으면 제품명 첫 토큰
      var brand=normBrand(findBrand(name+' '+alt) || (name.split(/\s+/)[0]||''));
      var prodOverride = BJ_REVIEW_PROD_OVERRIDES[prodNoOfItem(it)];
      var c=prodOverride || countFor(brand, extractModel(modelTxt+' '+name), catOf(name+' '+alt));
      it.setAttribute('data-bj-rv','1');
      it.setAttribute('data-bj-rvn', c?c.n:0);
      if(!c) return;
      var thumb=it.querySelector('.thumb')||it.querySelector('a')||it;
      var cs=window.getComputedStyle(thumb); if(cs.position==='static') thumb.style.position='relative';
      var b=document.createElement('span'); b.className='bj-rv-listbadge';
      b.innerHTML='<span class="st">★</span>'+c.avg.toFixed(1)+' 후기 '+cap(c.n);
      thumb.appendChild(b);
    });
  }
  function sortBar(){
    var list=document.querySelector('.prod_list'); if(!list||document.getElementById('bj-rv-sort')) return;
    var bar=document.createElement('div'); bar.id='bj-rv-sort';
    bar.innerHTML='<button data-s="0" class="on">기본순</button><button data-s="1">후기많은순</button>';
    list.parentNode.insertBefore(bar, list);
    Array.prototype.forEach.call(bar.querySelectorAll('button'), function(btn){
      btn.onclick=function(){
        Array.prototype.forEach.call(bar.children,function(c){c.className='';}); btn.className='on';
        var items=Array.prototype.slice.call(document.querySelectorAll('.prod_list .item'));
        if(!items.length) return; var parent=items[0].parentNode;
        if(btn.getAttribute('data-s')==='1'){ items.sort(function(a,b){ return (+b.getAttribute('data-bj-rvn')||0)-(+a.getAttribute('data-bj-rvn')||0); }); }
        else { items.sort(function(a,b){ return (+a.getAttribute('data-bj-order')||0)-(+b.getAttribute('data-bj-order')||0); }); }
        items.forEach(function(it){ parent.appendChild(it); });
      };
    });
  }
  function run(){ if(!counts) return; injectCss();
    if(IS_LIST){ Array.prototype.forEach.call(document.querySelectorAll('.prod_list .item'), function(it,i){ if(!it.getAttribute('data-bj-order')) it.setAttribute('data-bj-order', i); }); }
    badges();  // 정렬은 정렬 드롭다운(후기순/할인높은순)으로 일원화 — 별도 sortBar 미사용
  }
  function fetchCounts(){
    if(PRELOADED_COUNTS) applyCounts(PRELOADED_COUNTS, 'preloaded-' + PRELOADED_COUNTS_DATE);
  }
  // 제품 카드가 나타나면 시작(메인 swiper 지연 렌더 대응). 카드 없는 페이지는 미실행(불필요 호출 방지)
  function start(){ if(window.__bjRvCStarted) return; if(!document.querySelector('.item p.name')) return; window.__bjRvCStarted=true; fetchCounts(); }
  document.addEventListener('bj:native-cards-inserted', function(){ if(counts) run(); });
  var pn=0, piv=setInterval(function(){ start(); if(window.__bjRvCStarted || ++pn>20) clearInterval(piv); }, 400);
  start();
})();

/* 페이지 전환 로딩 오버레이 — billymag (로딩 길어지는 곳). beforeunload에 표시(실제 네비게이션에만 발생),
   bfcache 복귀(pageshow)·탭 복귀·12s 세이프티로 멈춤 방지. 오버레이/gif는 init때 미리 생성·프리로드. */
(function(){
  var GIF='https://cdn.jsdelivr.net/gh/billyjo-appsilon/billyjo-inject@2840649/images/billymag-down.webp';
  var ov, safeT;
  function build(){
    if(ov||!document.body) return;
    try{ var pre=new Image(); pre.src=GIF; }catch(e){}
    ov=document.createElement('div'); ov.id='bj-load-ov';
    ov.style.cssText='position:fixed;inset:0;z-index:2147483646;display:none;align-items:center;justify-content:center;flex-direction:column;background:rgba(255,255,255,.86)';
    ov.innerHTML='<img src="'+GIF+'" width="80" height="80" alt=""><div style="margin-top:10px;font:700 13px Pretendard,sans-serif;color:#5a6072">로딩중…</div>';
    document.body.appendChild(ov);
  }
  function show(){ if(!ov) build(); if(ov){ ov.style.display='flex'; clearTimeout(safeT); safeT=setTimeout(hide,12000); } }
  function hide(){ clearTimeout(safeT); if(ov) ov.style.display='none'; }
  if(document.readyState!=='loading') build(); else document.addEventListener('DOMContentLoaded', build);
  window.addEventListener('beforeunload', show);
  window.addEventListener('pageshow', hide);
  document.addEventListener('visibilitychange', function(){ if(!document.hidden) hide(); });
})();

/* ==========================================================================
 * [모듈 SEO] 검색엔진·AEO 최적화 (v1.1) — 전 페이지
 *  역할:
 *   1) meta description / og:description 이 전 페이지 "빌리조" 한 단어 → 페이지별 동적 생성.
 *   2) 구조화 데이터 부재 → 홈=WebSite(SearchAction), 상세=Product+BreadcrumbList, 목록=BreadcrumbList.
 *  주의: canonical 은 서버가 자기참조로 emit하므로 inject 에서는 건드리지 않는다.
 *        네이버 Yeti 는 JS 실행이 제한적. Organization/인증 정적 태그는 logscript(서버렌더 head)에
 *        별도 배치했고, 이 IIFE 는 구글/빙/AEO 및 동적 per-page 태그를 담당한다.
 * ========================================================================== */
(function billyjoSEO(){
  'use strict';
  var PRIMARY = 'https://billyjo.co.kr';
  function C(s){ return (s||'').replace(/\s+/g,' ').trim(); }
  function setMeta(attr,key,val){ if(!val) return;
    var el=document.head.querySelector('meta['+attr+'="'+key+'"]');
    if(!el){ el=document.createElement('meta'); el.setAttribute(attr,key); document.head.appendChild(el); }
    el.setAttribute('content',val);
  }
  function ld(id,obj){ if(document.getElementById(id)) return;
    var s=document.createElement('script'); s.type='application/ld+json'; s.id=id;
    s.text=JSON.stringify(obj); document.head.appendChild(s);
  }
  function crumb(items){ return {"@context":"https://schema.org","@type":"BreadcrumbList",
    "itemListElement":items.map(function(it,i){ var o={"@type":"ListItem","position":i+1,"name":it[0]}; if(it[1]) o.item=it[1]; return o; })}; }

  function apply(){
    var path=location.pathname;
    var canonical=PRIMARY+path;
    if(!document.documentElement.getAttribute('lang')) document.documentElement.setAttribute('lang','ko');
    setMeta('name','robots','index,follow,max-image-preview:large,max-snippet:-1');

    // ── 상품 상세 (prod_view) ──
    var mView=path.match(/prod_view\/(\d+)/);
    if(mView){
      var ni=document.querySelector('input[name="prod_name"]');
      var name=C(ni&&ni.value) || C((document.querySelector('.prod_name b')||{}).textContent)
             || C(document.title.replace(/\s*[-|]\s*빌리조.*$/,''));
      var brand='';
      var ths=document.querySelectorAll('th');
      for(var i=0;i<ths.length;i++){
        if(/브랜드|제조사/.test(ths[i].textContent||'') && ths[i].nextElementSibling){ brand=C(ths[i].nextElementSibling.textContent); break; }
      }
      if(!brand) brand=C((name.split(' ')[0]||''));
      var ogi=document.head.querySelector('meta[property="og:image"]');
      var image=ogi?ogi.getAttribute('content'):'';
      var prices=[];
      Array.prototype.forEach.call(document.querySelectorAll('[data-price]'),function(el){
        var v=parseInt(String(el.getAttribute('data-price')).replace(/[^0-9]/g,''),10); if(v>0)prices.push(v);
      });
      var minP=prices.length?Math.min.apply(null,prices):0;
      var desc=name+' 렌탈'+(minP?' 월 '+minP.toLocaleString('en-US')+'원부터':'')
             +' — 카드 제휴할인·현금 사은품까지 빌리조에서 최저가로 비교하고 신청하세요. 가전 렌탈 전문 빌리조.';
      desc=C(desc).slice(0,158);
      setMeta('property','og:url',canonical);
      setMeta('name','description',desc);
      setMeta('property','og:description',desc);
      setMeta('property','og:type','product');
      setMeta('name','twitter:card','summary_large_image');
      setMeta('name','keywords',[name, (brand?brand+' 렌탈':''), name+' 렌탈', '가전렌탈', '렌탈 최저가'].filter(Boolean).join(', '));
      var prod={"@context":"https://schema.org","@type":"Product","name":name,"url":canonical,"description":desc};
      if(image) prod.image=[image];
      if(brand) prod.brand={"@type":"Brand","name":brand};
      if(minP>0) prod.offers={
        "@type":"Offer","priceCurrency":"KRW","price":String(minP),
        "availability":"https://schema.org/InStock","url":canonical,
        "priceSpecification":{"@type":"UnitPriceSpecification","price":String(minP),"priceCurrency":"KRW","unitText":"월","referenceQuantity":{"@type":"QuantitativeValue","value":1,"unitCode":"MON"}}
      };
      ld('bj-ld-product',prod);
      ld('bj-ld-crumb',crumb([['홈',PRIMARY+'/'],[name,canonical]]));
    }
    // ── 카테고리 목록 (prod_list) ──
    else if(path.indexOf('prod_list')!==-1){
      var t=C(document.title.replace(/\s*[-|]\s*빌리조.*$/,''));
      var parts=t.split('>').map(C).filter(Boolean);
      var cat=parts[parts.length-1]||t;
      var d=cat+' 렌탈 가격비교 — '+cat+' 월 렌탈료·카드 제휴할인·현금 사은품을 한눈에. '
           +'코웨이·LG·SK매직·청호나이스 등 인기 브랜드 '+cat+' 렌탈을 빌리조에서 최저가로 신청하세요.';
      d=C(d).slice(0,158);
      setMeta('property','og:url',canonical);
      setMeta('name','description',d);
      setMeta('property','og:description',d);
      setMeta('property','og:title',cat+' 렌탈 최저가 | 빌리조');
      setMeta('name','keywords',[cat, cat+' 렌탈', cat+' 렌탈 가격', cat+' 렌탈 비교', '가전렌탈'].join(', '));
      var cr=[['홈',PRIMARY+'/']];
      parts.forEach(function(p,i){ cr.push([p, i===parts.length-1?canonical:null]); });
      ld('bj-ld-crumb',crumb(cr));
    }
    // ── 홈 ──
    else if(path==='/'||path===''||path==='/index.php'||path==='/index.html'){
      var hd='가전렌탈 최저가 비교 빌리조 — 정수기·공기청정기·안마의자·비데·매트리스 렌탈을 코웨이·LG·SK매직 등 '
           +'브랜드별로 비교하고 카드 제휴할인과 현금 사은품까지 한 번에. 지금 최저가로 신청하세요.';
      hd=C(hd).slice(0,158);
      if(/^\s*빌리조/.test(document.title) && document.title.length<20) document.title='가전렌탈 최저가 비교 | 빌리조(Billy Jo)';
      setMeta('property','og:url',PRIMARY+'/');
      setMeta('name','description',hd);
      setMeta('property','og:description',hd);
      setMeta('property','og:title','가전렌탈 최저가 비교 | 빌리조(Billy Jo)');
      setMeta('name','keywords','가전렌탈, 정수기렌탈, 공기청정기렌탈, 안마의자렌탈, 비데렌탈, 매트리스렌탈, 렌탈 최저가 비교, 코웨이 LG SK매직 렌탈');
      ld('bj-ld-website',{
        "@context":"https://schema.org","@type":"WebSite","name":"빌리조","alternateName":"Billy Jo","url":PRIMARY,
        "potentialAction":{"@type":"SearchAction",
          "target":{"@type":"EntryPoint","urlTemplate":PRIMARY+"/html/dh/search_result?search_value={search_term_string}"},
          "query-input":"required name=search_term_string"}
      });
    }
    // ── 기타(주문/게시판 등): 대표 URL 신호만 보강 ──
    else {
      setMeta('property','og:url',canonical);
    }
  }
  if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',apply);
  else apply();
})();

/* ═══════════════════════════════════════════════════════════════════════════
   Lottie 아이콘 업그레이드 (2026-07-26)
   자사몰 스프라이트 아이콘 <svg class="ico"><use href="#i-*"> 을 Lordicon Lottie 로 교체한다.
   심볼 단위 매핑이라 카드 그리드·스텝 카드 전체가 한 번에 올라간다.

   설계 근거
   - 기존 SVG 의 렌더 박스를 복제한 holder 를 앞에 꽂고 SVG 는 숨긴다 → 정렬 델타 0 (실측 0px)
   - Lordicon 아트보드에 자체 여백이 있어 같은 박스면 작게 보인다 → 시각만 1.2배 (실측 1.19)
   - 뷰포트 진입 시 1회 재생. 카드 그리드에서 loop 는 시각적 소음이라 쓰지 않는다
   - 런타임·데이터 모두 지연 로드. 실패하면 원래 SVG 가 그대로 남는다(마운트 성공 후에만 숨김)
   - prefers-reduced-motion 이면 아예 관여하지 않는다
   - #i-user(후기 아바타 21개) 등 반복 요소는 매핑에서 제외
   ═══════════════════════════════════════════════════════════════════════════ */
(function () {
  'use strict';
  if (window.__bjLottieUp) return;
  window.__bjLottieUp = 1;

  if (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  if (!window.IntersectionObserver || !window.fetch || !window.Promise) return;

  var BASE = 'https://cdn.jsdelivr.net/gh/billyjo-appsilon/billyjo-inject@9087af1/';
  var RUNTIME = BASE + 'tools/icons/vendor/lottie_light.min.js';
  var THEME = 'brand-mono';
  var SCALE = 1.2;

  var MAP = {
    '#i-search': 'empty-search',
    '#i-edit': 'sym-edit',
    '#i-headphones': 'consult-headset',
    '#i-truck': 'benefit-delivery',
    '#i-gift': 'benefit-gift',
    '#i-ticket': 'benefit-discount',
    '#i-coins': 'sym-coins',
    '#i-card': 'sym-card',
    '#i-shield': 'sym-shield',
    '#i-message': 'sym-message',
    '#i-clipboard': 'sym-clipboard',
    '#i-scale': 'sym-scale',
    '#i-sparkles': 'sym-sparkles'
  };

  // 기존 스프라이트는 stroke:currentColor 라 인스턴스마다 색이 다르다
  // (흰 카드 = 브랜드 블루 #0838f8, 파란 카드 = 흰색).
  // Lottie 쪽도 stroke 를 통째로 currentColor 로 흘려 사이트 색을 그대로 따라가게 한다.
  // → 나중에 빌리조 테마 색이 바뀌면 CSS 만 바뀌어도 아이콘이 자동으로 따라온다(재생성 불필요).
  // fill 은 건드리지 않는다. 우리 아이콘에서 fill 은 의도된 흰색(문서 본문 등)뿐이다.
  (function () {
    var st = document.createElement('style');
    st.id = 'bj-lot-css';
    st.textContent = '.bj-lot svg *[stroke]:not([stroke="none"]){stroke:currentColor !important}';
    (document.head || document.documentElement).appendChild(st);
  })();

  var runtimeP = null;
  function runtime() {
    if (runtimeP) return runtimeP;
    runtimeP = new Promise(function (res, rej) {
      if (window.lottie) return res(window.lottie);
      var s = document.createElement('script');
      s.src = RUNTIME; s.async = true;
      s.onload = function () { window.lottie ? res(window.lottie) : rej(0); };
      s.onerror = function () { rej(0); };
      (document.head || document.documentElement).appendChild(s);
    });
    return runtimeP;
  }

  var dataP = {};
  function data(name) {
    if (!dataP[name]) {
      dataP[name] = fetch(BASE + 'icons/lottie/' + name + '.' + THEME + '.json')
        .then(function (r) { if (!r.ok) throw 0; return r.json(); });
    }
    return dataP[name];
  }

  // Raw 익스포트는 여러 state 를 한 타임라인에 이어 붙인다. default: 마커 구간만 재생한다.
  function segment(d) {
    var ms = (d.markers || []).filter(function (m) { return m.dr > 0; });
    var def = null, first = null;
    for (var i = 0; i < ms.length; i++) {
      if (!def && ms[i].cm.indexOf('default:') === 0) def = ms[i];
      if (!first && ms[i].cm.indexOf('in-') !== 0) first = ms[i];
    }
    var p = def || first || ms[0];
    return p ? [p.tm, p.tm + p.dr] : null;
  }

  function mount(svg, name) {
    var rect = svg.getBoundingClientRect();
    // 아직 레이아웃 전이면(캐러셀 비활성 슬라이드 등) 표시를 지워 다음 스캔에서 재시도한다
    if (!rect.width || !rect.height) { svg.dataset.bjLot = ''; return; }
    var cs = getComputedStyle(svg);
    var holder = document.createElement('span');
    holder.className = 'bj-lot';
    holder.style.cssText =
      'display:' + (cs.display === 'inline' ? 'inline-block' : cs.display) +
      ';width:' + rect.width + 'px;height:' + rect.height + 'px' +
      ';min-width:0;max-width:100%;overflow:visible;line-height:0' +
      ';margin:' + cs.margin + ';vertical-align:' + cs.verticalAlign;

    // 원본 아이콘의 계산된 색을 그대로 물려준다 (currentColor 의 기준값)
    if (cs.color) holder.style.color = cs.color;

    Promise.all([runtime(), data(name)]).then(function (r) {
      var lottie = r[0], d = r[1];
      if (!svg.parentNode) return;
      svg.parentNode.insertBefore(holder, svg);
      var shouldLoop = svg.getAttribute('data-bj-lot-loop') === '1';
      var anim = lottie.loadAnimation({
        container: holder, renderer: 'svg', loop: shouldLoop, autoplay: false,
        animationData: d,
        rendererSettings: { preserveAspectRatio: 'xMidYMid meet', progressiveLoad: true }
      });
      anim.addEventListener('DOMLoaded', function () {
        var inner = holder.querySelector('svg');
        if (inner) {
          inner.style.transform = 'scale(' + SCALE + ')';
          inner.style.transformOrigin = 'center';
        }
        svg.style.display = 'none';                   // 성공한 뒤에만 원본을 숨긴다
        var seg = segment(d);
        if (seg) {
          anim.playSegments(seg, true);
          if (shouldLoop) {
            anim.addEventListener('complete', function () { anim.playSegments(seg, true); });
          }
        } else {
          anim.play();
        }
      });
    })['catch'](function () {
      if (holder.parentNode) holder.parentNode.removeChild(holder);
      svg.style.display = '';                         // 실패 시 원래 아이콘 유지
    });
  }

  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (e) {
      if (!e.isIntersecting) return;
      io.unobserve(e.target);
      mount(e.target, e.target.__bjName);
    });
  }, { rootMargin: '200px' });

  function scan() {
    var list = document.querySelectorAll('svg.ico');
    for (var i = 0; i < list.length; i++) {
      var svg = list[i];
      if (svg.dataset.bjLot) continue;
      var u = svg.querySelector('use');
      var href = u && (u.getAttribute('href') || u.getAttribute('xlink:href'));
      if (!href || !MAP[href]) continue;
      svg.dataset.bjLot = '1';
      svg.__bjName = MAP[href];
      io.observe(svg);
    }
    /* 상세페이지 페르소나 아이콘 — 스프라이트가 아니라 inject.js 가 직접 그리므로
       생성 시점에 data-bj-lot-name 을 달아 두고 여기서 같은 경로로 처리한다. */
    var plist = document.querySelectorAll('svg[data-bj-lot-name]');
    for (var j = 0; j < plist.length; j++) {
      var psvg = plist[j];
      if (psvg.dataset.bjLot) continue;
      psvg.dataset.bjLot = '1';
      psvg.__bjName = psvg.getAttribute('data-bj-lot-name');
      io.observe(psvg);
    }
  }

  // inject.js 가 뒤늦게 만드는 섹션(혜택 2×2 등)까지 잡으려면 재스캔이 필요하다
  var timer = null;
  function rescan() { clearTimeout(timer); timer = setTimeout(scan, 250); }
  if (window.MutationObserver) {
    new MutationObserver(rescan).observe(document.documentElement, { childList: true, subtree: true });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', scan);
  else scan();
  setTimeout(scan, 1500);
  setTimeout(scan, 4000);
})();

/* 제휴카드 안내 페이지 모바일 가독성 보강
   고객은 카드명보다 "내가 얼마나 덜 내는지"를 먼저 본다. */
(function(){
  function ready(fn){ if(document.readyState === 'loading') document.addEventListener('DOMContentLoaded', fn); else fn(); }
  function isPartnershipCardPage(){
    return /\/html\/dh\/partnership_card/.test(location.pathname || '');
  }
  function injectPartnershipCardStyle(){
    if (!isPartnershipCardPage() || document.getElementById('bj-partnership-card-style')) return;
    var css = [
      'body.bj-card-page{background:#fff!important}',
      '.bj-card-page #container>.wide-inner{max-width:1040px!important;margin-left:auto!important;margin-right:auto!important;padding-left:24px!important;padding-right:24px!important;box-sizing:border-box!important}',
      '.bj-card-page #bj-partnership-highlight{width:calc(100% - 48px)!important;max-width:980px!important;margin:20px auto 30px!important;box-sizing:border-box!important}',
      '.bj-card-page #bj-partnership-highlight>.bj-php-clone>li{display:block!important;list-style:none!important;list-style-type:none!important}',
      '.bj-card-page #bj-partnership-highlight>.bj-php-clone>li::marker{content:""!important}',
      '.bj-card-page #bj-partnership-highlight .board__tit .tit__param01:before{display:none!important}',
      '.bj-card-page .pc__board>li{max-width:980px!important;margin:0 auto 22px!important;padding:0 16px 20px!important;background:#fff!important;border:1px solid #e6e9ef!important;border-radius:10px!important;box-shadow:none!important;overflow:hidden!important}',
      '.bj-card-page .board__tit{display:block!important;margin:0 -16px 16px!important;padding:15px 18px!important;background:#fff!important;border-bottom:1px solid #eef0f4!important;color:#172033!important}',
      '.bj-card-page .tit__param01{display:flex!important;align-items:center!important;gap:10px!important;margin:0!important;color:#172033!important;font-size:19px!important;font-weight:800!important;letter-spacing:0!important;line-height:1.3!important}',
      '.bj-card-page .tit__param01:before{content:"";display:inline-block;width:4px;height:18px;border-radius:999px;background:#0838f8;flex:0 0 auto}',
      '.bj-card-page .tit__img{display:inline-flex!important;align-items:center!important;justify-content:center!important;width:auto!important;min-width:0!important;margin:0!important;padding:0!important;background:transparent!important;border:0!important}',
      '.bj-card-page .tit__img img{display:block!important;max-width:82px!important;max-height:34px!important;width:auto!important;height:auto!important;object-fit:contain!important}',
      '.bj-card-page .tit__param02{margin:0 0 18px!important;color:#526071!important;font-size:14px!important;font-weight:700!important}',
      '.bj-card-page .card--article{display:grid!important;grid-template-columns:220px minmax(0,1fr)!important;gap:24px!important;align-items:center!important;padding:22px 0!important;border-top:1px solid #edf0f5!important;background:#fff!important}',
      '.bj-card-page .card--article:first-of-type{border-top:0!important}',
      '.bj-card-page .card--article.bj-card-promo-first{position:relative!important}',
      '.bj-card-page .card--article.bj-card-promo-first:before{display:none!important}',
      '.bj-card-page .card__img{display:flex!important;align-items:center!important;justify-content:center!important;min-height:132px!important;padding:16px!important;background:#fff!important;border:1px solid #eef0f4!important;border-radius:10px!important}',
      '.bj-card-page .card__img img{display:block!important;max-width:180px!important;max-height:116px!important;width:auto!important;height:auto!important;object-fit:contain!important}',
      '.bj-card-page .card__info{min-width:0!important}',
      '.bj-card-page .info__tit{margin:0!important;color:#172033!important;font-size:18px!important;font-weight:800!important;line-height:1.32!important}',
      '.bj-card-page .info__stit{margin:6px 0 12px!important;color:#667085!important;font-size:14px!important;font-weight:700!important;line-height:1.45!important}',
      '.bj-card-page .info__stit b{color:#172033!important;font-weight:800!important}',
      '.bj-card-page .bj-card-benefit-summary{margin:0 0 12px!important;padding:11px 13px!important;border:1px solid #dbe6ff!important;border-left:3px solid #0838f8!important;border-radius:8px!important;background:#fbfdff!important;color:#172033!important;font-family:Pretendard,Arial,sans-serif!important;box-sizing:border-box!important}',
      '.bj-card-page .bj-card-benefit-top{display:flex!important;align-items:center!important;gap:5px!important;flex-wrap:wrap!important;margin-bottom:6px!important}',
      '.bj-card-page .bj-card-benefit-badge{display:inline-flex!important;align-items:center!important;min-height:20px!important;padding:3px 7px!important;border-radius:999px!important;background:#fff!important;color:#0838f8!important;border:1px solid #cfdcff!important;font-size:11px!important;font-weight:800!important;line-height:1!important;letter-spacing:0!important}',
      '.bj-card-page .bj-card-benefit-badge.is-soft{background:#fff!important;color:#0838f8!important;border:1px solid #dbe6ff!important}',
      '.bj-card-page .bj-card-benefit-main{display:flex!important;align-items:baseline!important;gap:7px!important;flex-wrap:wrap!important;margin:0!important;font-size:14px!important;font-weight:700!important;line-height:1.4!important}',
      '.bj-card-page .bj-card-benefit-amount{color:#0838f8!important;font-size:18px!important;font-weight:850!important;line-height:1.15!important}',
      '.bj-card-page .bj-card-benefit-sub{margin:5px 0 0!important;color:#526071!important;font-size:13px!important;font-weight:600!important;line-height:1.45!important}',
      '.bj-card-page .bj-card-benefit-sub .bj-card-benefit-sub-amt{color:#0838f8!important;font-weight:800!important}',
      '.bj-card-page .bj-card-benefit-max{margin-left:4px!important;color:#0838f8!important;font-size:14px!important;font-weight:800!important}',
      '.bj-card-page .bj-card-amt{color:#172033!important;font-weight:800!important;white-space:nowrap!important}',
      '.bj-card-page .bj-card-threshold{color:#172033!important;font-weight:800!important;white-space:nowrap!important}',
      '.bj-card-page .bj-card-detail-head{display:block!important;margin:0 0 6px!important;color:#526071!important;font-size:13px!important;font-weight:500!important;line-height:1.5!important}',
      '.bj-card-page .bj-card-detail-tier{display:block!important;margin:5px 0 0!important;color:#243044!important;font-size:13px!important;font-weight:400!important;line-height:1.55!important}',
      '.bj-card-page .bj-card-detail-note{display:block!important;margin:8px 0 0!important;color:#667085!important;font-size:12px!important;font-weight:400!important;line-height:1.55!important}',
      '.bj-card-page .info__detail{display:grid!important;grid-template-columns:1fr!important;gap:10px!important;margin:0!important;padding:0!important;list-style:none!important}',
      '.bj-card-page .info__detail li{display:grid!important;grid-template-columns:86px minmax(0,1fr)!important;gap:12px!important;margin:0!important;padding:12px!important;background:#fafbfc!important;border:1px solid #edf0f4!important;border-radius:8px!important;color:#2b3445!important;font-size:13px!important;line-height:1.55!important}',
      '.bj-card-page .info__detail li>p{margin:0!important;word-break:keep-all!important;overflow-wrap:anywhere!important}',
      '.bj-card-page .info__detail li>p:first-child{color:#667085!important;font-size:12px!important;font-weight:900!important}',
      '@media(max-width:768px){.bj-card-page #container>.wide-inner,.bj-card-page .contents,.bj-card-page .sub_content,.bj-card-page .inner{padding-left:16px!important;padding-right:16px!important;box-sizing:border-box!important}.bj-card-page #bj-partnership-highlight{width:calc(100% - 32px)!important;margin:12px auto 20px!important}.bj-card-page .pc__board>li{margin:0 0 18px!important;padding:0 14px 16px!important;border-radius:10px!important}.bj-card-page .board__tit{margin:0 -14px 14px!important;padding:12px 14px!important;background:#fff!important}.bj-card-page .tit__param01{gap:8px!important;font-size:17px!important}.bj-card-page .tit__param01:before{width:4px!important;height:17px!important}.bj-card-page .tit__img img{max-width:64px!important;max-height:26px!important}.bj-card-page .tit__param02{font-size:13px!important}.bj-card-page .card--article{display:block!important;padding:18px 0!important}.bj-card-page .card--article.bj-card-promo-first:before{top:10px;left:0;font-size:10.5px;padding:4px 8px}.bj-card-page .card__img{min-height:108px!important;margin-bottom:14px!important;padding:12px!important}.bj-card-page .card__img img{max-width:150px!important;max-height:92px!important}.bj-card-page .card__info{padding:0 8px!important;box-sizing:border-box!important}.bj-card-page .info__tit{font-size:17px!important}.bj-card-page .bj-card-benefit-summary{padding:10px 12px!important;margin-bottom:10px!important}.bj-card-page .bj-card-benefit-main{gap:6px!important;font-size:13px!important}.bj-card-page .bj-card-benefit-amount{font-size:17px!important}.bj-card-page .bj-card-benefit-sub{font-size:12.5px!important}.bj-card-page .info__detail li{grid-template-columns:1fr!important;gap:5px!important;padding:11px 12px!important;font-size:13px!important}.bj-card-page .info__detail li>p:first-child{font-size:12px!important;color:#667085!important}.bj-card-page .quick_list,.bj-card-page .new-qb{display:none!important}}'
    ].join('\n');
    var style = document.createElement('style');
    style.id = 'bj-partnership-card-style';
    style.textContent = css;
    document.head.appendChild(style);
    document.body.classList.add('bj-card-page');
  }
  function escHtml(v){
    return String(v == null ? '' : v).replace(/[&<>"']/g, function(ch){
      return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch];
    });
  }
  function normalizeCardText(v){
    return String(v || '').replace(/\s+/g, ' ').trim();
  }
  function parseKoreanAmount(raw){
    var s = String(raw || '').replace(/\s+/g, '').replace(/,/g, '');
    var m = s.match(/(\d+)만(?:(\d+)천)?원?/);
    if (m) return (Number(m[1]) || 0) * 10000 + (Number(m[2]) || 0) * 1000;
    m = s.match(/(\d+)천원?/);
    if (m) return (Number(m[1]) || 0) * 1000;
    m = s.match(/(\d+)원?/);
    return m ? Number(m[1]) || 0 : 0;
  }
  function won(n){
    return (Number(n) || 0).toLocaleString('ko-KR') + '원';
  }
  function getTier(tiers, threshold){
    var key = String(Number(threshold) || 0);
    if (!tiers[key]) tiers[key] = { threshold: Number(threshold) || 0, base: 0, extra: 0 };
    return tiers[key];
  }
  function parsePartnershipCardSummary(article){
    if (!article) return null;
    var sourceNodes = article.querySelectorAll('.info__stit, .info__detail');
    var text = sourceNodes.length ?
      normalizeCardText(Array.prototype.map.call(sourceNodes, function(node){ return node.textContent || ''; }).join(' ')) :
      normalizeCardText(article.textContent);
    if (!text) return null;
    var tiers = {};
    var re = /(\d{2,3})\s*만\s*원?\s*(?:이상|구간|시)[^◈※\n]{0,90}?((?:\d[\d,]*\s*원|\d+\s*만\s*(?:\d+\s*천)?\s*원?|\d+\s*천\s*원?))(?:\s*(?:청구)?할인)?(?:\s*\(([^)]*)\))?/g;
    var m;
    while ((m = re.exec(text))) {
      var row = m[0] || '';
      var threshold = Number(m[1]) || 0;
      var amount = parseKoreanAmount(m[2]);
      if (!threshold || !amount) continue;
      var tier = getTier(tiers, threshold);
      var detail = m[3] || '';
      var base = detail.match(/기본\s*((?:\d[\d,]*\s*원|\d+\s*만\s*(?:\d+\s*천)?\s*원?|\d+\s*천\s*원?))/);
      var extra = detail.match(/\+\s*((?:\d[\d,]*\s*원|\d+\s*만\s*(?:\d+\s*천)?\s*원?|\d+\s*천\s*원?))\s*추가/);
      if (base || extra) {
        if (base) tier.base = Math.max(tier.base, parseKoreanAmount(base[1]));
        if (extra) tier.extra = Math.max(tier.extra, parseKoreanAmount(extra[1]));
      } else if (/추가\s*(?:프로모션|할인)/.test(row) && !/기본/.test(row)) {
        tier.extra = Math.max(tier.extra, amount);
      } else {
        tier.base = Math.max(tier.base, amount);
      }
    }
    var keys = Object.keys(tiers).map(Number).filter(Boolean).sort(function(a,b){ return a - b; });
    if (!keys.length) return null;
    var primaryKey = keys.indexOf(30) !== -1 ? 30 : keys[0];
    var maxTotal = 0;
    keys.forEach(function(k){
      var t = tiers[String(k)];
      t.total = Math.max(t.base + t.extra, t.base, t.extra);
      maxTotal = Math.max(maxTotal, t.total);
    });
    var primary = tiers[String(primaryKey)];
    if (!primary || !primary.total) return null;
    var badge = primary.threshold <= 30 && primary.extra ? '30만원 구간 추천' :
      primary.extra ? '추가할인 포함' :
      primary.threshold <= 30 ? '낮은 실적 추천' : '';
    return { primary: primary, maxTotal: maxTotal, badge: badge, hasExtra: keys.some(function(k){ return !!tiers[String(k)].extra; }) };
  }
  function highlightBenefitText(article){
    if (!article || article.getAttribute('data-bj-benefit-highlighted') === 'true') return;
    var nodes = article.querySelectorAll('.info__stit, .info__detail li>p:not(:first-child)');
    for (var i = 0; i < nodes.length; i++) {
      var node = nodes[i];
      if (node.querySelector('a, button, input, select, textarea')) continue;
      node.innerHTML = formatPartnershipDetailHtml(node.textContent || '');
    }
    article.setAttribute('data-bj-benefit-highlighted', 'true');
  }
  function formatPartnershipDetailHtml(text){
    var raw = String(text || '')
      .replace(/\r/g, '')
      .replace(/\t/g, ' ')
      .replace(/[ \u00a0]+/g, ' ')
      .replace(/\n\s+/g, '\n')
      .trim();
    if (!raw) return '';
    if (!/◈|\d{2,3}\s*만\s*원?\s*(?:이상|구간|시)/.test(raw)) return escHtml(raw);

    var note = '';
    var main = raw;
    var noteIndex = raw.indexOf('※');
    if (noteIndex >= 0) {
      main = raw.slice(0, noteIndex).trim();
      note = raw.slice(noteIndex).trim();
    }

    var chunks = main
      .replace(/\s*◈\s*/g, '\n◈ ')
      .split('\n')
      .map(function(line){ return line.trim(); })
      .filter(Boolean);
    var html = [];
    chunks.forEach(function(line){
      if (/^◈\s*/.test(line)) {
        html.push('<span class="bj-card-detail-tier">' + escHtml(line.replace(/^◈\s*/, '')) + '</span>');
      } else {
        html.push('<span class="bj-card-detail-head">' + escHtml(line) + '</span>');
      }
    });
    if (note) html.push('<span class="bj-card-detail-note">' + escHtml(note) + '</span>');
    return html.join('');
  }
  function enhancePartnershipCard(article){
    if (!article) return null;
    var summary = parsePartnershipCardSummary(article);
    highlightBenefitText(article);
    if (!summary || article.getAttribute('data-bj-card-enhanced') === 'true') return summary;
    var info = article.querySelector('.card__info');
    var anchor = article.querySelector('.info__detail');
    if (!info || !anchor) return summary;
    var p = summary.primary;
    var formulaHtml = p.extra && p.base ?
      '기본 <span class="bj-card-benefit-sub-amt">' + escHtml(won(p.base)) + '</span> + 추가 <span class="bj-card-benefit-sub-amt">' + escHtml(won(p.extra)) + '</span>' :
      '카드 청구할인 기준';
    var max = summary.maxTotal > p.total ? '<span class="bj-card-benefit-max">최대 월 ' + won(summary.maxTotal) + '까지</span>' : '';
    var badgeHtml = summary.badge ? '<span class="bj-card-benefit-badge">' + escHtml(summary.badge) + '</span>' : '';
    if (summary.hasExtra && summary.badge !== '추가할인 포함') badgeHtml += '<span class="bj-card-benefit-badge is-soft">추가할인 포함</span>';
    var box = document.createElement('div');
    box.className = 'bj-card-benefit-summary';
    box.innerHTML =
      '<div class="bj-card-benefit-top">' + badgeHtml + '</div>' +
      '<p class="bj-card-benefit-main"><span>전월 ' + escHtml(p.threshold) + '만원 기준</span><span class="bj-card-benefit-amount">월 ' + escHtml(won(p.total)) + ' 할인</span>' + max + '</p>' +
      '<p class="bj-card-benefit-sub">' + formulaHtml + '</p>';
    info.insertBefore(box, anchor);
    article.setAttribute('data-bj-card-enhanced', 'true');
    return summary;
  }
  function scorePartnershipCard(article){
    var summary = enhancePartnershipCard(article);
    if (summary && summary.primary) {
      var p = summary.primary;
      return (p.threshold <= 30 ? 1000000 : 0) + (summary.hasExtra ? 100000 : 0) + ((p.total || 0) * 10) + (summary.maxTotal || 0);
    }
    var text = normalizeCardText(article && article.textContent);
    var hasLowSpend = /(30\s*만\s*원|30만원|30만)\s*(?:이상|이상만|시)/.test(text);
    var hasExtraPromo = /(추가\s*(?:프로모션|할인)|기본\s*[\d,만천원\s]+\+\s*[\d,만천원\s]+|[+＋]\s*[\d,만천원\s]+\s*추가)/.test(text);
    if (hasLowSpend && hasExtraPromo) return 1100000;
    if (hasExtraPromo) return 100000;
    return 0;
  }
  function promotePartnershipCards(){
    if (!isPartnershipCardPage()) return;
    var lists = document.querySelectorAll('.board__data');
    for (var i = 0; i < lists.length; i++) {
      var articles = Array.prototype.slice.call(lists[i].querySelectorAll(':scope > article.card--article'));
      if (!articles.length) continue;
      articles.forEach(function(article, idx){
        if (!article.hasAttribute('data-bj-card-order')) article.setAttribute('data-bj-card-order', String(idx));
        var score = scorePartnershipCard(article);
        article.setAttribute('data-bj-card-score', String(score));
        var badge = article.getAttribute('data-bj-card-badge') || '';
        var summary = parsePartnershipCardSummary(article);
        if (summary && summary.badge) {
          badge = summary.badge;
          article.setAttribute('data-bj-card-badge', badge);
        }
        if (score >= 1000000 && badge) article.classList.add('bj-card-promo-first');
        else article.classList.remove('bj-card-promo-first');
      });
      if (lists[i].getAttribute('data-bj-card-ranked') === 'true') continue;
      articles.sort(function(a, b){
        return (Number(b.getAttribute('data-bj-card-score')) || 0) - (Number(a.getAttribute('data-bj-card-score')) || 0) ||
          (Number(a.getAttribute('data-bj-card-order')) || 0) - (Number(b.getAttribute('data-bj-card-order')) || 0);
      });
      articles.forEach(function(article){ lists[i].appendChild(article); });
      lists[i].setAttribute('data-bj-card-ranked', 'true');
    }
  }
  ready(function(){
    injectPartnershipCardStyle();
    promotePartnershipCards();
    setTimeout(promotePartnershipCards, 600);
    setTimeout(promotePartnershipCards, 1800);
  });
})();

/* CHPI-7430N 자가관리 공개 경로 보강
   렌탈샵 상품 마스터에는 방문관리 2종만 노출되어 있어, 자가관리 정책 노출용
   lightweight variant를 기존 상세 URL 위에 붙인다. */
(function(){
  var SELF_URL = '/html/dh_prod/prod_view/28310?bj_variant=self';
  var SELF_NAME = '코웨이 아이콘얼음미니 얼음냉온정수기';
  var SELF_MODEL = 'CHPI-7430N 셀프 반값할인';
  var SELF_IMG = 'https://rentalshop.site/_data/file/goodsImages/10380ecfbc54b43ec88f5adf8e7658e8.png';
  var SELF_ROWS = [
    ['자가관리', '5년의무', '12개월 필터발송', '반값할인', '44,900원', '22,450원'],
    ['자가관리', '6년의무', '12개월 필터발송', '반값할인', '42,900원', '21,450원'],
    ['자가관리', '7년의무', '12개월 필터발송', '반값할인', '40,900원', '20,450원'],
    ['자가관리', '3년의무', '12개월 필터발송', '반값할인', '47,900원', '23,950원']
  ];
  function ready(fn){ if(document.readyState === 'loading') document.addEventListener('DOMContentLoaded', fn); else fn(); }
  function isSelfDetail(){
    return /\/html\/dh_prod\/prod_view\/28310/.test(location.pathname) &&
      new URLSearchParams(location.search || '').get('bj_variant') === 'self';
  }
  function replaceText(root){
    if (!root) return;
    var walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, null);
    var nodes = [], n;
    while ((n = walker.nextNode())) nodes.push(n);
    nodes.forEach(function(node){
      var v = node.nodeValue || '';
      v = v.replace(/CHPI-7430N\s*4개월관리\s*반값할인/g, SELF_MODEL)
           .replace(/CHPI-7430N\s*2개월관리\s*반값할인/g, SELF_MODEL)
           .replace(/4개월\s*방문관리/g, '자가관리')
           .replace(/2개월\s*방문관리/g, '자가관리');
      node.nodeValue = v;
    });
  }
  function selfPriceTable(){
    var wrap = document.createElement('div');
    wrap.id = 'bj-chpi7430-self-table';
    wrap.innerHTML =
      '<div style="max-width:1100px;margin:20px auto;background:#fff;border-radius:12px;overflow:hidden;box-shadow:0 2px 12px rgba(0,0,0,.08);font-family:Pretendard,Arial,sans-serif">' +
      '<div style="background:#0838f8;color:#fff;text-align:center;padding:14px 20px;font-size:15px;font-weight:700">자가관리 가격표<br><span style="font-size:12px;opacity:.86">' + SELF_MODEL + '</span></div>' +
      '<table style="width:100%;border-collapse:collapse;font-size:13px"><thead><tr>' +
      ['관리유형','약정기간','관리주기','프로모션','이달의 할인가','최종 할인가'].map(function(h){return '<th style="background:#0838f8;color:#fff;padding:12px 8px;text-align:center;font-weight:600;border-right:1px solid #eee">'+h+'</th>';}).join('') +
      '</tr></thead><tbody>' +
      SELF_ROWS.map(function(r){return '<tr>' + r.map(function(c,i){return '<td style="padding:10px 8px;text-align:center;vertical-align:middle;border-bottom:1px solid #eee;border-right:1px solid #eee;' + (i===5?'color:#0838f8;font-weight:700;font-size:15px':'') + (i===4?'color:#e53935;font-weight:700;font-size:14px':'') + '">' + c + '</td>';}).join('') + '</tr>';}).join('') +
      '</tbody></table></div>';
    return wrap;
  }
  function applySelfDetail(){
    if (!isSelfDetail()) return;
    document.title = SELF_NAME + ' 자가관리 - 정수기렌탈·가전렌탈 가격비교 - 빌리조 | BILLYJO';
    replaceText(document.body);
    var model = document.querySelector('.model_name small');
    if (model) model.textContent = SELF_MODEL;
    var prodName = document.querySelector('.prod_name b');
    if (prodName) prodName.textContent = SELF_NAME + ' 자가관리';
    var orange = document.querySelector('.prod_name .dh_orange');
    if (orange) orange.textContent = '렌탈(소유권이전) · 자가관리';
    var nativeTable = document.querySelector('#livePriceTable');
    if (nativeTable) nativeTable.style.display = 'none';
    if (!document.getElementById('bj-chpi7430-self-table')) {
      var anchor = nativeTable || document.querySelector('.img_wrap') || document.querySelector('.prod_view_bot') || document.body.firstChild;
      var table = selfPriceTable();
      if (anchor && anchor.parentNode) anchor.parentNode.insertBefore(table, anchor);
      else document.body.appendChild(table);
    }
    var selfTable = document.querySelector('#bj-chpi7430-self-table table');
    if (selfTable) {
      selfTable.style.setProperty('display', 'table', 'important');
      delete selfTable.dataset.bjLptDupHidden;
    }
  }
  function cardHtml(){
    return '<div class="item bj-chpi7430-self-card"><div class="box"><a href="'+SELF_URL+'" target="_self">' +
      '<div class="thumb"><img src="'+SELF_IMG+'" alt="'+SELF_NAME+' 자가관리"></div>' +
      '<div class="txt"><div class="txt__cate"><p style="display:none;">&nbsp;</p><p style="display:none;">&nbsp;</p><p style="display:none;">&nbsp;</p></div>' +
      '<p class="brand">'+SELF_MODEL+'</p><p class="name">'+SELF_NAME+' 자가관리</p></div>' +
      '<div class="fee"><span class="label">월 렌탈료</span><p class="price sale"><strong>44,900</strong>원</p></div>' +
      '<div class="fee2"><span class="label">제휴카드 할인</span><p class="price sale"><strong>22,450</strong>원</p></div>' +
      '</a></div></div>';
  }
  function ensureSelfCard(){
    var waterList = location.pathname.indexOf('/html/dh_prod/prod_list/1-8') !== -1;
    if (!waterList && !/CHPI-7430N|7430|아이콘/.test(decodeURIComponent(location.href))) return;
    if (document.querySelector('.bj-chpi7430-self-card, a[href*="bj_variant=self"]')) return;
    var list = document.querySelector('.prod_list');
    if (!list) return;
    var base = list.querySelector('a[href*="/prod_view/28310"], a[href*="/prod_view/28309"]');
    if (!base && !waterList) return;
    var tmp = document.createElement('div');
    tmp.innerHTML = cardHtml();
    var card = tmp.firstChild;
    var baseItem = base && base.closest('.item');
    if (baseItem && baseItem.parentNode) baseItem.parentNode.insertBefore(card, baseItem);
    else list.insertBefore(card, list.firstChild);
  }
  ready(function(){
    applySelfDetail();
    ensureSelfCard();
    var tries = 0;
    var iv = setInterval(function(){
      applySelfDetail();
      ensureSelfCard();
      tries += 1;
      if (tries > 20) clearInterval(iv);
    }, 500);
  });
})();

/* =========================================================================
 * [모듈] 간편 실시간 문의 → admin2 직결 (bjQnaBridge, 2026-09-09)
 *   /html/dh/counsel 의 문의 폼(action=/html/dh_board/write/qna, iframe 제출)을 가로채
 *   admin1(비즈케어) 전송은 그대로 두고 admin2(/v1/consult/inquiry)에도 동시에 보낸다.
 *   → 상부점 동기화(2~10분)를 기다리지 않고 즉시 상담카드 + 담당 상담사 알림 + 접수 안내 문자.
 *   사이트 검증(checkForm + 스팸문자)이 통과한 뒤에만 실제 submit 이 일어나므로, submit 시점에 읽는다.
 *   jQuery `$("#frm").submit()` 은 네이티브 submit 이벤트를 안 태우고 form.submit() 을 직접 부르므로
 *   두 경로(이벤트 + form.submit 오버라이드)를 모두 잡고 60초 내 같은 내용은 한 번만 보낸다.
 * ========================================================================= */
(function bjQnaBridge() {
  if (window.__bjQnaBridgeInit) return;
  window.__bjQnaBridgeInit = true;
  var API = window.__bjConsultApiUrl || 'https://admin2-api.billyjo.co.kr';
  var lastKey = '', lastAt = 0;

  function val(form, sel) { var el = form.querySelector(sel); return el ? String(el.value || '').trim() : ''; }
  function selText(form, sel) {
    var el = form.querySelector(sel);
    if (!el || !el.options) return '';
    var o = el.options[el.selectedIndex];
    return (o && o.value) ? String(o.text || '').trim() : '';
  }
  function read(form) {
    var agreeEl = form.querySelector('[name="agree"]');
    return {
      customerName: val(form, '[name="name"]'),
      customerPhone: val(form, '[name="data1"]'),
      question: val(form, '[name="tx_content"]'),
      category1: selText(form, '[name="cate_no1"]'),
      category2: selText(form, '[name="cate_no2"]'),
      agree: agreeEl ? !!agreeEl.checked : true,
      pageUrl: location.href,
      referrerUrl: document.referrer || '',
      submittedAt: new Date().toISOString()
    };
  }
  function send(form) {
    var p;
    try { p = read(form); } catch (e) { return; }
    if (!p.customerPhone || !p.question) return;
    var key = p.customerPhone + '|' + p.question;
    if (key === lastKey && Date.now() - lastAt < 60000) return;
    lastKey = key; lastAt = Date.now();
    try {
      fetch(API + '/v1/consult/inquiry', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify(p),
        keepalive: true
      }).then(function (r) { return r.ok ? r.json() : null; }).then(function (d) {
        var data = d && d.data ? d.data : null;
        window.dataLayer = window.dataLayer || [];
        window.dataLayer.push({
          event: 'bj_quick_inquiry_submitted',
          canonical_event: 'quick_inquiry_submitted',
          request_id: data && data.requestId ? String(data.requestId) : '',
          inquiry_status: data && data.status ? data.status : 'unknown'
        });
      }).catch(function () {});
    } catch (e) {}
  }
  function hook(form) {
    if (form.__bjQnaHooked) return;
    form.__bjQnaHooked = true;
    form.addEventListener('submit', function () { send(form); }, true);
    var nativeSubmit = form.submit;
    if (typeof nativeSubmit === 'function') {
      form.submit = function () {
        try { send(form); } catch (e) {}
        return nativeSubmit.apply(form, arguments);
      };
    }
  }
  function init() {
    var forms = document.querySelectorAll('form[action*="dh_board/write/qna"]');
    for (var i = 0; i < forms.length; i++) hook(forms[i]);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
  try {
    new MutationObserver(function () { init(); }).observe(document.documentElement, { childList: true, subtree: true });
  } catch (e) {}
})();

/* =========================================================================
 * [모듈] 개인정보처리방침 담당자 정보 보완 (2026-09-09)
 *   rental-shop 원본 정책의 빈 담당부서/책임자/연락처/이메일 행을 빌리조의
 *   실제 개인정보보호 담당 정보로 채운다. 다른 페이지와 다른 ml30 문단은 건드리지 않는다.
 * ========================================================================= */
(function billyjoPrivacyOfficerInfo() {
  if (!/\/html\/dh\/privacy_policy\/?$/.test(location.pathname || '')) return;

  function apply() {
    var headings = document.querySelectorAll('h4');
    var heading = null;
    for (var i = 0; i < headings.length; i++) {
      if ((headings[i].textContent || '').trim() === '6. 개인정보책임자') {
        heading = headings[i];
        break;
      }
    }
    if (!heading) return;

    var rows = [];
    var node = heading.nextElementSibling;
    while (node && node.tagName !== 'H4') {
      if (node.matches && node.matches('p.ml30')) rows.push(node);
      node = node.nextElementSibling;
    }
    if (rows.length < 7) return;

    rows[0].textContent = '- 담당부서 : 운영관리팀';
    rows[1].textContent = '- 책임자 : 안태훈';
    rows[2].innerHTML = '- 연락처 : <a href="tel:070-4918-7683">070-4918-7683</a>';
    rows[3].innerHTML = '- 이메일 : <a href="mailto:thahn@billyjo.co.kr">thahn@billyjo.co.kr</a>';
    rows[4].textContent = '- 담당자 : 안태훈';
    rows[5].innerHTML = '- 연락처 : <a href="tel:070-4918-7683">070-4918-7683</a>';
    rows[6].innerHTML = '- 이메일 : <a href="mailto:thahn@billyjo.co.kr">thahn@billyjo.co.kr</a>';
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', apply);
  else apply();
})();

/* ===========================================================================
   근거 없는 고객 노출 주장 숨김 (2026-11-05) — 표시광고 안전장치
   점검(2026-11-05)에서 정책표·공식 출처로 확인되지 않은 문구 2종을 내린다. 근거가 확인되면
   아래 CLAIMS 에서 해당 항목만 지우면 된다(원문은 카드 HTML/v5 템플릿에 그대로 있다).
   1) 상품 상세 AI 카드 '제조사 프로모션 — 6개월 무상 A/S + 패키지 추가 시 월 2,000원 할인'
      · billyjo-cards 4,183장에 v0.3.2(2026-05-21) 프로토타입 샘플 문구가 그대로 복제됨.
        정책서(2026.10·11 렌탈사 정책서/학습자료/이번달 프로모션)에 '6개월 무상 A/S'·'패키지 추가 월 2,000원'
        근거 0건. 카테고리와 무관(안마의자·에어컨 포함)하게 전 제품 동일.
   2) 홈 '실시간 혜택 비교(빌리조 vs 본사 공식몰)' 섹션 + '같은 가격, 더 풍성한 혜택' 알약
      · 근거 각주가 '2026년 5월 코웨이 공식몰 기준 · 출처: cowaymall.co.kr' — 기준 시점이 6개월 전이고
        출처 도메인(cowaymall.co.kr)이 존재하지 않음(NXDOMAIN). 정책서에도 소비자 가격표 없음.
        각주(고지)만 지우면 근거 없는 가격 주장만 남으므로 섹션 전체를 내린다.
   =========================================================================== */
(function bjHideUnverifiedClaims() {
  'use strict';
  if (window.__bjHideUnverifiedClaims) return;
  window.__bjHideUnverifiedClaims = true;

  var CLAIMS = [
    {
      id: 'maker-promo-row',
      // 과거 템플릿에 복제된 근거 없는 제조사 프로모션 문구만 제거한다.
      // 출처와 기간이 확인된 새 프로모션 행 전체를 숨기면 안 된다.
      find: function (root) {
        var out = [], tags = root.querySelectorAll('.gift-tag');
        for (var i = 0; i < tags.length; i++) {
          if ((tags[i].textContent || '').replace(/\s+/g, '') === '제조사프로모션') {
            var row = tags[i].closest('.gift-r') || tags[i].parentElement;
            var rowText = (row && row.textContent || '').replace(/\s+/g, ' ');
            if (row && (/6개월\s*무상\s*A\/S/.test(rowText) || /패키지.*월\s*2,000원\s*할인/.test(rowText))) out.push(row);
          }
        }
        return out;
      }
    },
    {
      id: 'price-compare-vs-hq',
      // 비교 섹션 + 바로 앞 '같은 가격…' 알약
      find: function (root) {
        var out = [], pcs = root.querySelectorAll('.price-compare');
        for (var i = 0; i < pcs.length; i++) {
          var sec = pcs[i].closest('section') || pcs[i];
          out.push(sec);
          var prev = sec.previousElementSibling;
          if (prev && /pill-wrap/.test(prev.className || '')) out.push(prev);
        }
        return out;
      }
    }
    ,
    {
      id: 'stale-promo-image',
      // 상품 상세 '10월 코웨이/쿠쿠/LG구독 프로모션' 이미지 26장 (2026-11-05 OCR 전수점검).
      // 11월분 이미지가 아직 없어(SK·교원웰스·청호만 11월판 2164~2199) 지난달 프로모션이 그대로 노출되던 것을 내린다.
      // 이미지 파일명 번호가 바뀌면(11월판 교체) 자동으로 해당 없음. 디자인 교체 후 이 목록에서 삭제해도 된다.
      find: function (root) {
        var out = [], imgs = root.querySelectorAll('img[src*="3192f27b6a6a5731b45fa17f3f4f0885_"]');
        for (var i = 0; i < imgs.length; i++) {
          var m = /3192f27b6a6a5731b45fa17f3f4f0885_(\d+)\.png/.exec(imgs[i].getAttribute('src') || '');
          if (!m || STALE_PROMO_IMG.indexOf(+m[1]) < 0) continue;
          out.push(imgs[i]);
          // 이미지만 담은 래퍼(p/div/a)는 같이 접어 빈 여백을 막는다
          var par = imgs[i].parentElement;
          if (par && par !== document.body && /^(P|DIV|A|SPAN|CENTER)$/.test(par.tagName) &&
              !(par.textContent || '').trim() && par.querySelectorAll('img').length === 1) out.push(par);
        }
        return out;
      }
    }
  ];

  var STALE_PROMO_IMG = [2006, 2011, 2013, 2022, 2023, 2025, 2028, 2035, 2052, 2058, 2063, 2069, 2073, 2074,
    2079, 2080, 2131, 2134, 2136, 2139, 2140, 2142, 2143, 2146, 2149, 2153];

  // 레이아웃 점프를 줄이기 위해 가능한 곳은 CSS 로 먼저 숨긴다(:has 미지원 브라우저는 아래 JS 가 처리).
  if (!document.getElementById('bj-hide-unverified-css')) {
    var st = document.createElement('style');
    st.id = 'bj-hide-unverified-css';
    st.textContent = 'section:has(.price-compare),.pill-wrap:has(+ section .price-compare){display:none!important}' +
      STALE_PROMO_IMG.map(function (n) { return 'img[src$="3192f27b6a6a5731b45fa17f3f4f0885_' + n + '.png"]'; }).join(',') + '{display:none!important}';
    (document.head || document.documentElement).appendChild(st);
  }

  function sweep() {
    for (var c = 0; c < CLAIMS.length; c++) {
      var els = [];
      try { els = CLAIMS[c].find(document); } catch (e) {}
      for (var i = 0; i < els.length; i++) {
        var el = els[i];
        if (el.getAttribute('data-bj-claim-hidden')) continue;
        el.setAttribute('data-bj-claim-hidden', CLAIMS[c].id);
        el.style.setProperty('display', 'none', 'important');
      }
    }
  }

  sweep();
  // 카드/v5 섹션은 비동기로 주입되므로 DOM 변경을 지켜본다(SPA 식 재렌더 대비 계속 유지, 부하는 rAF 로 합침).
  var queued = false;
  new MutationObserver(function () {
    if (queued) return;
    queued = true;
    requestAnimationFrame(function () { queued = false; sweep(); });
  }).observe(document.documentElement, { childList: true, subtree: true });
})();
