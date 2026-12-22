/* Glo Labs cart drawer (design stand-in).
   Slide-out cart on every page, state in localStorage. In Lapis this UI + rules would come from the real cart.
   Rules shown here: free-shipping bar at $150 (after deal savings), Buy 2 Get 1 Free (one free unit for every 3 units in the cart,
   at most MAX_FREE = 2 per order; the free units are always the cheapest ones in the cart),
   Glo H2O (BAC) added free to every order as a gift, free shipping protection on every order. */
(function () {
  var P = {"glp-3rt-81tl": {"n": "GLP-3 (RT)", "s": ["10MG", "20MG", "30MG"], "p": 64.99, "i": "/assets/media/3956716d-52521c92-d110-4506-a738-7615e40db0b8-1795134976544.png"}, "bpc-157-glga": {"n": "BPC-157", "s": ["10MG"], "p": 49.99, "i": "/assets/media/bda76a70-52521c92-d110-4506-a738-7615e40db0b8-1795134800465.png"}, "ghk-cu-fags": {"n": "GHK-Cu", "s": ["50MG", "100MG"], "p": 34.99, "i": "/assets/media/41b979a3-52521c92-d110-4506-a738-7615e40db0b8-1795134847340.png"}, "cjc-1295-no-dac-ipamorelin-ql89": {"n": "CJC (No DAC) + Ipa", "s": ["10MG"], "p": 64.99, "i": "/assets/media/fdd08f3a-52521c92-d110-4506-a738-7615e40db0b8-1795134819454.png"}, "glo-h2o-yio6": {"n": "Glo H₂O (BAC)", "s": ["10ML"], "p": 13.99, "i": "/assets/media/e9b9ca59-52521c92-d110-4506-a738-7615e40db0b8-1795637753595.png"}, "mots-c-sx1e": {"n": "MOTS-c", "s": ["10MG", "40MG"], "p": 42.99, "i": "/assets/media/01c77f7d-52521c92-d110-4506-a738-7615e40db0b8-1795135143566.png"}, "klow-2dfy": {"n": "KLOW", "s": ["80MG"], "p": 99.99, "i": "/assets/media/1452244a-52521c92-d110-4506-a738-7615e40db0b8-1795135061040.png"}, "kpv-7xkp": {"n": "KPV", "s": ["10MG"], "p": 44.99, "i": "/assets/media/366f77e6-52521c92-d110-4506-a738-7615e40db0b8-1795135076949.png"}, "tesamorelin-n0jz": {"n": "Tesamorelin", "s": ["10MG"], "p": 79.99, "i": "/assets/media/198786ec-52521c92-d110-4506-a738-7615e40db0b8-1795135236754.png"}, "melanotan-1-nlog": {"n": "Melanotan I", "s": ["10MG"], "p": 34.99, "i": "/assets/media/aafbc8af-52521c92-d110-4506-a738-7615e40db0b8-1795135097631.png"}, "melanotan-ii-ozot": {"n": "Melanotan II", "s": ["10MG"], "p": 34.99, "i": "/assets/media/0fad79e9-52521c92-d110-4506-a738-7615e40db0b8-1795135123036.png"}, "nad-6pub": {"n": "NAD+", "s": ["500MG"], "p": 69.99, "i": "/assets/media/0234580f-52521c92-d110-4506-a738-7615e40db0b8-1795135183804.png"}, "wolverine-0qgz": {"n": "Wolverine", "s": ["10MG"], "p": 72.99, "i": "/assets/media/ea0be380-52521c92-d110-4506-a738-7615e40db0b8-1795135254416.png"}, "glow-2nkb": {"n": "GLOW", "s": ["70MG"], "p": 79.99, "i": "/assets/media/2a13a869-52521c92-d110-4506-a738-7615e40db0b8-1795134911751.png"}, "glutathione-3z7c": {"n": "Glutathione", "s": ["600MG"], "p": 39.99, "i": "/assets/media/0b016cdf-52521c92-d110-4506-a738-7615e40db0b8-1795135017847.png"}, "semax-viic": {"n": "Semax", "s": ["10MG"], "p": 29.99, "i": "/assets/media/0d6bb784-52521c92-d110-4506-a738-7615e40db0b8-1795135217850.png"}, "selank-wcca": {"n": "Selank", "s": ["10MG"], "p": 29.99, "i": "/assets/media/441c71cc-52521c92-d110-4506-a738-7615e40db0b8-1795135201345.png"}, "ipamorelin-c0gv": {"n": "Ipamorelin", "s": ["10MG"], "p": 44.99, "i": "/assets/media/7455a80d-52521c92-d110-4506-a738-7615e40db0b8-1795135040761.png"}};
  var GIFT_SLUG = 'glo-h2o-yio6', FREE_AT = 150, SHIP = 9.95, MAX_FREE = 2, K = 'glo-cart-v1';
  var listeners = [];

  function load() { try { var c = JSON.parse(localStorage.getItem(K)); return Array.isArray(c) ? c.filter(function (x) { return P[x.slug] && x.q > 0; }) : []; } catch (e) { return []; } }
  function store(c) { try { localStorage.setItem(K, JSON.stringify(c)); } catch (e) {} }
  var cart = load();
  function m(n) { return '$' + (Math.round(n * 100) / 100).toFixed(2); }

  function calc() {
    var units = [], lines = cart.map(function (c, i) {
      var p = P[c.slug]; for (var k = 0; k < c.q; k++) units.push({ i: i, p: p.p });
      return { idx: i, slug: c.slug, size: c.size, q: c.q, n: p.n, img: p.i, price: p.p, free: 0 };
    });
    var sub = units.reduce(function (a, u) { return a + u.p; }, 0), deal = 0, freeN = 0;
    // one free unit per 3 in the cart (max MAX_FREE); the free ones are always the cheapest units
    freeN = Math.min(MAX_FREE, Math.floor(units.length / 3));
    units.slice().sort(function (a, b) { return a.p - b.p; }).slice(0, freeN).forEach(function (u) { lines[u.i].free++; deal += u.p; });
    var has = units.length > 0, g = P[GIFT_SLUG];
    var net = sub - deal, ship = !has || net >= FREE_AT ? 0 : SHIP;
    var giftVal = has ? g.p : 0;
    // units still to add before the next free one (0 once the max is reached)
    var need = freeN >= MAX_FREE ? 0 : (freeN + 1) * 3 - units.length;
    return { lines: lines, count: units.length, sub: sub, deal: deal, freeN: freeN, need: need, net: net, ship: ship, total: net + ship, has: has,
      gift: has ? { n: g.n, size: g.s[0], img: g.i, price: g.p } : null, saved: deal + giftVal, giftVal: giftVal, left: FREE_AT - net };
  }

  function emit() { store(cart); render(); listeners.forEach(function (f) { try { f(); } catch (e) {} }); }
  function add(slug, size, q) {
    if (!P[slug]) return; size = size || P[slug].s[0]; q = q || 1;
    var ex = cart.filter(function (c) { return c.slug === slug && c.size === size; })[0];
    if (ex) ex.q = Math.min(99, ex.q + q); else cart.push({ slug: slug, size: size, q: q });
    emit();
  }
  function setQty(i, q) { if (!cart[i]) return; if (q < 1) cart.splice(i, 1); else cart[i].q = Math.min(99, q); emit(); }
  function remove(i) { cart.splice(i, 1); emit(); }

  /* ---------- drawer ---------- */
  var X = '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M18 6 6 18M6 6l12 12"/></svg>';
  var CHK = '<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m5 12 5 5 9-10"/></svg>';
  var SHIELD = '<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 2 4 5v6c0 5 3.4 9.2 8 11 4.6-1.8 8-6 8-11V5l-8-3Z"/><path d="m9 12 2 2 4-4"/></svg>';
  var overlay = document.createElement('div'); overlay.className = 'gc-overlay'; overlay.hidden = true;
  var drawer = document.createElement('aside'); drawer.className = 'gc'; drawer.setAttribute('role', 'dialog'); drawer.setAttribute('aria-modal', 'true'); drawer.setAttribute('aria-label', 'Your cart'); drawer.hidden = true;
  drawer.innerHTML =
    '<header class="gc-head"><div><h2>Your cart</h2><p data-gc="count"></p></div><button type="button" class="gc-x" data-gc-close aria-label="Close cart">' + X + '</button></header>' +
    '<div class="gc-scroll"><div class="gc-fsb" data-gc="fsb"><p data-gc="fsb-text"></p><div class="gc-track"><div data-gc="fsb-fill"></div></div></div>' +
    '<div class="gc-deal" data-gc="deal"><span class="gc-deal-ic" aria-hidden="true">BUY 2<br>GET 1</span><p data-gc="deal-text"></p><div class="gc-deal-dots" data-gc="deal-dots" aria-hidden="true"></div></div>' +
    '<ul class="gc-items" data-gc="items"></ul>' +
    '<div class="gc-empty" data-gc="empty" hidden><p>Your cart is empty.</p><a class="glo-btn glo-btn-gold" href="/catalog">Browse compounds <span aria-hidden="true">→</span></a></div></div>' +
    '<footer class="gc-foot" data-gc="foot">' +
    '<form class="gc-promo" data-gc="promo"><input type="text" placeholder="Promo code" aria-label="Promo code" autocomplete="off"><button type="submit">Apply</button></form><p class="gc-promo-note" data-gc="promo-note" hidden></p>' +
    '<dl class="gc-totals"><div><dt>Subtotal</dt><dd data-gc="sub"></dd></div><div class="gc-bogo" data-gc="bogo-row"><dt>Buy 2, Get 1 Free</dt><dd data-gc="bogo"></dd></div>' +
    '<div><dt>Shipping</dt><dd data-gc="ship"></dd></div><div><dt>Shipping protection</dt><dd class="gc-ok">Free</dd></div>' +
    '<div class="gc-total"><dt>Total</dt><dd data-gc="total"></dd></div></dl>' +
    '<div class="gc-save" data-gc="save"><b data-gc="save-main"></b><small data-gc="save-sub"></small></div>' +
    '<a class="glo-btn glo-btn-gold gc-checkout" href="/checkout" data-gc="checkout">Checkout <span aria-hidden="true">→</span></a>' +
    '<p class="gc-ruo">Research use only. Secure encrypted checkout.</p></footer>';
  var lastFocus = null;
  function q(s) { return drawer.querySelector('[data-gc="' + s + '"]'); }

  function lineHtml(l) {
    var full = l.price * l.q, due = l.price * (l.q - l.free), f = l.free;
    var price = f ? '<span class="gc-was">' + m(full) + '</span>' + (due ? '<b>' + m(due) + '</b>' : '<b class="gc-free">FREE</b>') : '<b>' + m(full) + '</b>';
    var tag = f ? '<span class="gc-tag">Buy 2 Get 1 · ' + (f === l.q ? (l.q > 1 ? 'all ' + f + ' free' : 'free') : f + ' of ' + l.q + ' free') + '</span>' : '';
    return '<li class="gc-item"><a class="gc-img" href="/catalog/' + l.slug + '"><img src="' + l.img + '" alt=""></a><div class="gc-info"><a class="gc-name" href="/catalog/' + l.slug + '">' + l.n + '</a>' +
      '<p class="gc-size">' + l.size + '</p>' + tag + '<div class="gc-qty" role="group" aria-label="Quantity for ' + l.n + '"><button type="button" data-dec="' + l.idx + '" aria-label="Decrease quantity">−</button><span>' + l.q + '</span><button type="button" data-inc="' + l.idx + '" aria-label="Increase quantity">+</button></div></div>' +
      '<div class="gc-side"><button type="button" class="gc-rm" data-rm="' + l.idx + '" aria-label="Remove ' + l.n + '">' + X + '</button><div class="gc-p">' + price + '</div></div></li>';
  }
  function giftHtml(g) {
    return '<li class="gc-item gc-gift"><span class="gc-img"><img src="' + g.img + '" alt=""></span><div class="gc-info"><b class="gc-name">' + g.n + '</b><p class="gc-size">' + g.size + '</p><span class="gc-tag gc-tag-gift">Free gift with every order</span></div>' +
      '<div class="gc-side"><div class="gc-p"><span class="gc-was">' + m(g.price) + '</span><b class="gc-free">FREE</b></div></div></li>';
  }

  function render() {
    var t = calc();
    q('count').textContent = t.count + (t.count === 1 ? ' item' : ' items');
    q('items').innerHTML = t.lines.map(lineHtml).join('') + (t.gift ? giftHtml(t.gift) : '');
    q('empty').hidden = t.has; q('items').hidden = !t.has; q('foot').hidden = !t.has;
    var f = q('fsb'); f.toggleAttribute('data-reached', t.has && t.left <= 0); f.hidden = false;
    q('fsb-text').innerHTML = !t.has ? 'Free 2-day shipping on orders over $150' : t.left <= 0 ? CHK + ' You unlocked <b>free 2-day shipping</b>' : 'You\'re <b>' + m(t.left) + '</b> away from free 2-day shipping';
    q('fsb-fill').style.width = Math.min(100, Math.max(t.has ? 4 : 0, t.net / FREE_AT * 100)) + '%';
    q('sub').textContent = m(t.sub);
    q('bogo').textContent = '−' + m(t.deal); q('bogo-row').hidden = !t.deal;
    var d = q('deal'); d.hidden = !t.has; d.toggleAttribute('data-max', t.need === 0);
    q('deal-text').innerHTML = t.need === 0 ? CHK + '&nbsp;Max unlocked: <b>2 free compounds</b>'
      : t.need === 1 ? 'Add <b>1 more compound</b> and the cheapest one is <b>free</b>'
      : t.need === 2 ? 'Add <b>2 more compounds</b> and get one of them <b>free</b>'
      : CHK + '&nbsp;<b>1 free compound</b> unlocked. Add 3 more for a <b>second free one</b>';
    var inGroup = t.need === 0 ? 3 : 3 - t.need;
    q('deal-dots').innerHTML = [0, 1, 2].map(function (k) { return '<i' + (k < inGroup ? ' class="on"' : '') + (k === 2 ? ' data-free' : '') + '></i>'; }).join('');
    var s = q('ship'); s.textContent = t.ship ? m(t.ship) : 'Free'; s.className = t.ship ? '' : 'gc-ok';
    q('total').textContent = m(t.total);
    q('save-main').innerHTML = 'You\'re saving <span>' + m(t.saved) + '</span> on this order';
    q('save-sub').textContent = (t.deal ? m(t.deal) + ' Buy 2 Get 1 + ' : '') + m(t.giftVal) + ' free Glo H₂O gift';
    var n = t.count;
    [].forEach.call(document.querySelectorAll('a[aria-label^="Cart"]'), function (a) {
      a.setAttribute('aria-label', 'Cart (' + n + ')');
      var b = a.querySelector('.gc-badge');
      if (n) { if (!b) { b = document.createElement('span'); b.className = 'gc-badge'; a.appendChild(b); } b.textContent = n > 99 ? '99+' : n; } else if (b) b.remove();
    });
  }

  function open() { lastFocus = document.activeElement; overlay.hidden = false; drawer.hidden = false; document.documentElement.classList.add('gc-open'); requestAnimationFrame(function () { overlay.classList.add('on'); drawer.classList.add('on'); }); setTimeout(function () { var c = drawer.querySelector('.gc-x'); c && c.focus(); }, 60); }
  function close() { overlay.classList.remove('on'); drawer.classList.remove('on'); document.documentElement.classList.remove('gc-open'); setTimeout(function () { overlay.hidden = true; drawer.hidden = true; }, 260); if (lastFocus && lastFocus.focus) lastFocus.focus(); }

  drawer.addEventListener('click', function (e) {
    var b = e.target.closest('button'); if (!b) return;
    if (b.hasAttribute('data-gc-close')) return close();
    var i = b.dataset.inc || b.dataset.dec || b.dataset.rm; if (i === undefined) return; i = +i;
    if (b.dataset.inc !== undefined) setQty(i, cart[i].q + 1); else if (b.dataset.dec !== undefined) setQty(i, cart[i].q - 1); else remove(i);
  });
  overlay.addEventListener('click', close);
  drawer.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') return close();
    if (e.key !== 'Tab') return;
    var f = [].slice.call(drawer.querySelectorAll('a[href],button:not([disabled]),input')).filter(function (x) { return x.offsetParent; }), a = f[0], z = f[f.length - 1];
    if (e.shiftKey && document.activeElement === a) { e.preventDefault(); z.focus(); } else if (!e.shiftKey && document.activeElement === z) { e.preventDefault(); a.focus(); }
  });
  q('promo').addEventListener('submit', function (e) { e.preventDefault(); var n = q('promo-note'); n.textContent = 'Promo codes are applied at checkout. Buy 2, Get 1 Free needs no code.'; n.hidden = false; });

  /* ---------- hooks into the existing pages ---------- */
  function slugFrom(el) { var a = el.querySelector('a[href^="/catalog/"]'); return a ? a.getAttribute('href').replace('/catalog/', '').replace(/\/$/, '') : null; }
  function selectedSize(scope) { var b = scope.querySelector('.lf-size-pill[aria-pressed="true"]'); return b ? b.textContent.trim() : null; }
  document.addEventListener('click', function (e) {
    var t = e.target;
    var cartLink = t.closest('a[aria-label^="Cart"]');
    if (cartLink) { e.preventDefault(); return open(); }
    var pill = t.closest('.lf-size-pill');
    if (pill) { var grp = pill.parentNode; [].forEach.call(grp.querySelectorAll('.lf-size-pill'), function (p) { p.setAttribute('aria-pressed', p === pill ? 'true' : 'false'); p.classList.toggle('lf-size-pill-active', p === pill); p.classList.toggle('aionsci-pdp-pill-active', p === pill); }); return; }
    var qty = t.closest('.aionsci-pdp-qty');
    if (qty) { var span = qty.parentNode.querySelector('span'); var v = +span.textContent || 1; v = /ecrease/.test(qty.getAttribute('aria-label') || '') ? Math.max(1, v - 1) : Math.min(99, v + 1); span.textContent = v; return; }
    var pdpAdd = t.closest('.aionsci-pdp-atc'), buy = t.closest('.aionsci-pdp-buynow');
    if (pdpAdd || buy) {
      var m1 = location.pathname.match(/\/catalog\/([^/]+)/); if (!m1) return;
      var box = (pdpAdd || buy).parentNode, sp = box.querySelector('.aionsci-pdp-qty'), q1 = sp ? (+sp.parentNode.querySelector('span').textContent || 1) : 1;
      add(m1[1], selectedSize(box), q1);
      if (buy) { location.href = '/checkout'; } else open();
      return;
    }
    var card = t.closest('.lf-card'), addBtn = t.closest('.lf-card button.aionsci-btn');
    if (card && addBtn) { var s = slugFrom(card); if (s) { add(s, selectedSize(card), 1); open(); } }
  });

  document.body.appendChild(overlay); document.body.appendChild(drawer);
  window.addEventListener('storage', function (e) { if (e.key === K) { cart = load(); render(); listeners.forEach(function (f) { f(); }); } });
  window.GloCart = { calc: calc, open: open, close: close, on: function (f) { listeners.push(f); }, remove: remove, setQty: setQty, add: add, money: m, product: function (s) { return P[s]; }, FREE_AT: FREE_AT, SHIP: SHIP, MAX_FREE: MAX_FREE };

  /* ---------- mobile menu: open/close for the full-screen panel (the Lapis toggle script isn't in this snapshot) ---------- */
  (function () {
    var X = '<line x1="6" x2="18" y1="6" y2="18"></line><line x1="6" x2="18" y1="18" y2="6"></line>';
    var BARS = '<line x1="4" x2="20" y1="12" y2="12"></line><line x1="4" x2="20" y1="6" y2="6"></line><line x1="4" x2="20" y1="18" y2="18"></line>';
    var btn = document.querySelector('button[aria-label="Toggle menu"]'); if (!btn) return;
    var panel = document.getElementById(btn.getAttribute('aria-controls')) || (document.querySelector('nav.glo-menu') || {}).parentNode; if (!panel) return;
    var hdr = btn.closest('header'), svg = btn.querySelector('svg');
    function size() { panel.style.height = Math.max(240, window.innerHeight - hdr.getBoundingClientRect().bottom) + 'px'; }
    function setOpen(o) {
      panel.hidden = !o; btn.setAttribute('aria-expanded', o ? 'true' : 'false');
      if (svg) svg.innerHTML = o ? X : BARS;
      document.documentElement.classList.toggle('glo-menu-open', o);
      if (o) { window.scrollTo(0, 0); size(); }
    }
    btn.addEventListener('click', function () { setOpen(panel.hidden); });
    panel.addEventListener('click', function (e) { if (e.target.closest('a')) setOpen(false); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !panel.hidden) setOpen(false); });
    window.addEventListener('resize', function () { if (window.innerWidth >= 1024) setOpen(false); else if (!panel.hidden) size(); });
  })();
  render();
})();
