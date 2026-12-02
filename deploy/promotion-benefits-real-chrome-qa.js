(async function runPromotionBenefitsQa() {
  var widths = [320, 390, 430, 1440];
  var allSurfaces = [
    { name: 'home', path: '/', selector: '#bj-home-gift-promos' },
    { name: 'promotion', path: '/html/dh_board/lists/display', selector: '#bj-promotion-best-benefits' }
  ];
  var requestedSurfaces = Array.isArray(window.__bjBenefitsQaSurfaces) ? window.__bjBenefitsQaSurfaces : ['home', 'promotion'];
  var surfaces = allSurfaces.filter(function (surface) { return requestedSurfaces.indexOf(surface.name) !== -1; });
  var expectedFeatured = ['32096', '32098', '33907', '33908', '34614', '35333', '35334'];
  var results = [];

  async function waitFor(test, timeout) {
    var started = Date.now();
    while (Date.now() - started < timeout) {
      var value = test();
      if (value) return value;
      await new Promise(function (resolve) { setTimeout(resolve, 100); });
    }
    throw new Error('timed out waiting for rendered benefit cards');
  }

  for (var s = 0; s < surfaces.length; s += 1) {
    for (var w = 0; w < widths.length; w += 1) {
      var surface = surfaces[s];
      var width = widths[w];
      var frame = document.createElement('iframe');
      frame.setAttribute('aria-hidden', 'true');
      frame.style.cssText = 'position:fixed;left:0;top:0;z-index:2147483647;width:' + width + 'px;height:1200px;border:0;background:#fff';
      frame.src = surface.path;
      document.body.appendChild(frame);
      try {
        await new Promise(function (resolve, reject) {
          frame.onload = resolve;
          frame.onerror = function () { reject(new Error('iframe load failed')); };
        });
        var doc = frame.contentDocument;
        var section = await waitFor(function () {
          return doc && doc.querySelector(surface.selector + ' .bj-hgp-card') && doc.querySelector(surface.selector);
        }, 20000);
        section.scrollIntoView({ block: 'start' });
        await new Promise(function (resolve) { setTimeout(resolve, 500); });
        var cards = Array.prototype.slice.call(section.querySelectorAll('.bj-hgp-card'));
        var featured = Array.prototype.slice.call(section.querySelectorAll('.bj-hgp-band--featured .bj-hgp-card'));
        var featuredIds = featured.map(function (card) { return card.getAttribute('data-bj-hgp-product'); }).sort();
        var images = Array.prototype.slice.call(section.querySelectorAll('.bj-hgp-image img'));
        var sectionRect = section.getBoundingClientRect();
        var widest = Array.prototype.slice.call(doc.querySelectorAll('body *')).map(function (element) {
          var rect = element.getBoundingClientRect();
          return { tag: element.tagName, id: element.id, className: String(element.className || '').slice(0, 80), left: Math.round(rect.left), right: Math.round(rect.right), width: Math.round(rect.width) };
        }).filter(function (item) { return item.left < -1 || item.right > frame.contentWindow.innerWidth + 1; }).sort(function (a, b) { return b.width - a.width; }).slice(0, 5);
        var label = section.querySelector('.bj-hgp-price-label');
        var value = section.querySelector('.bj-hgp-price-value');
        var amount = value && value.querySelector('b');
        results.push({
          surface: surface.name,
          requestedWidth: width,
          viewportWidth: frame.contentWindow.innerWidth,
          cardCount: cards.length,
          uniqueCount: new Set(cards.map(function (card) { return card.getAttribute('data-bj-hgp-product'); })).size,
          featuredIds: featuredIds,
          featuredExact: JSON.stringify(featuredIds) === JSON.stringify(expectedFeatured),
          horizontalOverflow: doc.documentElement.scrollWidth > doc.documentElement.clientWidth + 1,
          overflowPixels: doc.documentElement.scrollWidth - doc.documentElement.clientWidth,
          sectionLeft: Math.round(sectionRect.left),
          sectionRight: Math.round(sectionRect.right),
          sectionWidth: Math.round(sectionRect.width),
          widest: widest,
          brokenImages: images.filter(function (image) { return image.complete && !image.naturalWidth; }).length,
          priceLabelWeight: label ? getComputedStyle(label).fontWeight : null,
          priceValueWeight: value ? getComputedStyle(value).fontWeight : null,
          priceAmountWeight: amount ? getComputedStyle(amount).fontWeight : null
        });
      } finally {
        frame.remove();
      }
    }
  }
  window.__bjBenefitsQa = { ok: true, results: results };
})().catch(function (error) {
  window.__bjBenefitsQa = { ok: false, error: String(error && (error.stack || error.message) || error) };
});
