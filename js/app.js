/* ==========================================================================
   Dear Callia – app.js
   Rendering, hash routing (home view / collection detail view), prices,
   FAQ, terms, small interactions. Data comes from data.js, settings from config.js.
   Orders are taken through Google Forms and Messenger; this page stores nothing.
   ========================================================================== */
(function () {
  'use strict';
  /* Do not let another website show this page inside a frame (clickjacking). */
  if (window.top !== window.self) { document.documentElement.textContent = 'Please open Dear Callia directly.'; return; }
  const DC = window.DC, CFG = DC.CONFIG, CS = DC.CollectionService;
  const $ = (s, c) => (c || document).querySelector(s);
  const $$ = (s, c) => Array.prototype.slice.call((c || document).querySelectorAll(s));
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const money = n => CFG.currency + Number(n).toLocaleString('en-PH');
  const ROMAN = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X'];

  /* ----------------------------------------------------------------- render */
  function renderSpines() {
    const tones = ['gold', 'rose', 'cream', 'mauve', 'gold', 'rose', 'cream'];
    const heights = [58, 80, 42, 100, 66, 88, 50];
    $('#spines').innerHTML = CS.list().map((c, i) =>
      '<a class="spine t-' + tones[i] + '" href="#collection-' + c.id + '" style="height:' + heights[i] + '%;animation-delay:' + (i * 0.09) + 's" aria-label="' + esc(c.name) + '"><span>' + esc(c.name) + '</span></a>').join('');
    $('#stripPrice').textContent = money(Math.min.apply(null, CS.list().map(CS.price)));
  }

  /* crossed-out regular price followed by the discounted price */
  function priceTag(regular, price) {
    return (regular > price ? '<s class="was"><span class="sr-only">Regular price </span>' + money(regular) + '</s> <span class="sr-only">Now </span>' : '') + '<strong class="now">' + money(price) + '</strong>';
  }

  function collCard(c) {
    const p = CS.nameParts(c);
    return '<a class="coll-card reveal" data-search="' + esc((c.name + ' ' + (c.includes || []).join(' ') + ' ' + (DC.KEYWORDS[c.id] || '')).toLowerCase()) + '" href="#collection-' + c.id + '"><div class="coll-no t-' + c.tone + '" title="No. ' + c.no + '">' + ROMAN[Number(c.no) - 1] + '</div>' +
      '<div class="coll-info"><h3 class="coll-name">' + (p.lead ? '<small>' + p.lead + '</small>' : '') + esc(p.rest) + '</h3>' +
      '<p class="price-line">' + priceTag(c.regular, CS.price(c)) + '</p>' +
      (c.titles ? '<p class="coll-meta">' + c.titles + ' titles</p>' : '') + '<span class="coll-link">view collection →</span></div></a>';
  }

  function renderCollections() {
    $('#collGrid').innerHTML = CS.list().map(collCard).join('') +
      '<div class="callout reveal"><h3>found something you love?</h3><p>Send us your order and complete your payment. We personally deliver your collection.</p><a href="#order">order now ↗</a></div>';

    const b = DC.BUNDLE;
    $('#bundle').innerHTML = '<p class="bundle-tag">' + esc(b.tag) + '</p><h3>' + esc(b.name) + '</h3><p class="bundle-price">' + priceTag(b.regular, b.price) + '</p><p>Save ' + money(b.regular - b.price) + ' and get all seven collections.</p><a class="btn btn-gold" href="#order">order the complete library ↗</a>';

    /* mood helper */
    $('#moodChips').innerHTML = DC.MOODS.map(m => '<button type="button" class="chip" data-mood="' + m.id + '" aria-pressed="false">' + esc(m.label) + '</button>').join('');
    $('#moodChips').addEventListener('click', function (e) {
      const b = e.target.closest('[data-mood]'); if (!b) return;
      $$('.chip', this).forEach(x => x.setAttribute('aria-pressed', x === b));
      const c = CS.byMood(b.dataset.mood);
      $('#moodResult').innerHTML = c ? 'Try <strong>' + esc(c.name) + '</strong>: ' + esc(c.summary.replace(/\.$/, '')) + '. <a class="textlink" href="#collection-' + c.id + '">View collection →</a>' : '';
    });

    /* pick of the day (same collection all day) */
    const list = CS.list(), day = Math.floor((Date.now() - new Date().getTimezoneOffset() * 6e4) / 864e5);
    const pick = list[day % list.length], p = CS.nameParts(pick);
    const front = $('#flipFront'); front.classList.add('t-' + pick.tone);
    front.innerHTML = '<b>' + pick.no + '</b><i>' + esc(pick.name) + '</i><em>' + 'Tap again to hide</em>';
    const btn = $('#flipCard');
    const link = document.createElement('p'); link.className = 'hidden'; link.style.cssText = 'text-align:center;margin:16px 0 0';
    link.innerHTML = '<a class="textlink" href="#collection-' + pick.id + '">Open ' + esc(p.rest) + ' →</a>';
    btn.after(link);
    btn.addEventListener('click', function () {
      const on = btn.getAttribute('aria-pressed') !== 'true';
      btn.setAttribute('aria-pressed', on); link.classList.toggle('hidden', !on);
      btn.setAttribute('aria-label', on ? 'Hide today’s pick' : 'Reveal today’s pick');
    });
  }

  function bindSearch() {
    const input = $('#collSearch'), msg = $('#searchMsg'), chips = $('#searchChips');
    chips.innerHTML = DC.SEARCH_CHIPS.map(t => '<button type="button" class="chip" data-q="' + esc(t) + '">' + esc(t) + '</button>').join('');
    function run() {
      const q = input.value.trim().toLowerCase(); let n = 0;
      $$('#collGrid .coll-card').forEach(c => { const hit = !q || c.dataset.search.indexOf(q) !== -1; c.classList.toggle('hidden', !hit); if (hit) n++; });
      const call = $('#collGrid .callout'); if (call) call.classList.toggle('hidden', !!q && n === 0);
      $$('.chip', chips).forEach(b => b.setAttribute('aria-pressed', b.dataset.q === q));
      msg.innerHTML = !q ? '' : n ? n + (n === 1 ? ' collection matches' : ' collections match') + ' “' + esc(q) + '” ✦'
        : 'nothing matches “' + esc(q) + '” yet. <a class="textlink" href="' + esc(CFG.messengerUrl) + '" target="_blank" rel="noopener noreferrer">message us</a> and we’ll help you find it ♡';
    }
    input.addEventListener('input', run);
    chips.addEventListener('click', e => { const b = e.target.closest('[data-q]'); if (!b) return; input.value = input.value.trim().toLowerCase() === b.dataset.q ? '' : b.dataset.q; run(); });
  }

  function renderSteps() {
    $('#steps').innerHTML = DC.HOW_TO_ORDER.map(s => '<li class="reveal"><h3>' + esc(s.t.toLowerCase()) + '</h3><p>' + esc(s.d) + '</p></li>').join('');
  }

  function draftTag() { return CFG.draftNotes ? '<span class="tag">Draft</span>' : ''; }

  function renderFaq() {
    $('#faqList').innerHTML = DC.FAQ.map((f, i) =>
      '<div class="acc-item reveal"><h3 style="margin:0"><button class="acc-q" aria-expanded="false" aria-controls="fa' + i + '" id="fq' + i + '"><span>' + esc(f.q) + '</span></button></h3>' +
      '<div class="acc-a" id="fa' + i + '" role="region" aria-labelledby="fq' + i + '"><div><p>' + esc(f.a) + '</p></div></div></div>').join('');
    $('#faqList').addEventListener('click', function (e) {
      const q = e.target.closest('.acc-q'); if (!q) return;
      const item = q.closest('.acc-item'), open = item.classList.toggle('open'); q.setAttribute('aria-expanded', open);
    });
  }

  function renderTerms() {
    const tabs = $('#termsTabs'), body = $('#termsBody');
    function show(id) {
      const t = DC.TERMS.find(x => x.id === id) || DC.TERMS[0];
      $$('.tab', tabs).forEach(b => { const on = b.dataset.id === t.id; b.setAttribute('aria-selected', on); b.tabIndex = on ? 0 : -1; });
      body.innerHTML = '<h3>' + esc(t.label) + draftTag() + '</h3><ul>' + t.items.map(i => '<li>' + esc(i) + '</li>').join('') + '</ul>';
    }
    tabs.innerHTML = DC.TERMS.map(t => '<button class="tab" role="tab" data-id="' + t.id + '" aria-selected="false">' + esc(t.label) + '</button>').join('');
    tabs.addEventListener('click', e => { const b = e.target.closest('.tab'); if (b) show(b.dataset.id); });
    tabs.addEventListener('keydown', function (e) {
      if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
      const all = $$('.tab', tabs), i = all.indexOf(document.activeElement); if (i < 0) return;
      const n = all[(i + (e.key === 'ArrowRight' ? 1 : all.length - 1)) % all.length]; n.focus(); show(n.dataset.id);
    });
    show(DC.TERMS[0].id);
  }

  function renderFooter() {
    $('#social').innerHTML = CFG.social.map(s => '<li><a href="' + esc(s.url) + '" target="_blank" rel="noopener noreferrer">' + esc(s.name) + '</a></li>').join('');
    if (CFG.messengerUrl) {
      const fm = $('#footMessenger'); if (fm) fm.href = CFG.messengerUrl;
      const mb = $('#messengerBtn'); if (mb) mb.href = CFG.messengerUrl;
    }
    $('#footEmail').href = 'mailto:' + CFG.email; $('#footEmail').textContent = CFG.email;
    if (CFG.externalOrderFormUrl) $('#extFormBtn').href = CFG.externalOrderFormUrl;
  }

  /* ----------------------------------------------------------- detail view */
  function renderDetail(c) {
    const p = CS.nameParts(c), price = CS.price(c);
    const hasSample = c.sample && c.sample.length;
    $('#detailView').innerHTML =
      '<div class="wrap"><p class="eyebrow dark">✦ collection no. ' + c.no + '</p><h2 class="h-title">' + esc(p.lead ? p.lead.toLowerCase() + ' ' : '') + '<em>' + esc(p.rest.toLowerCase()) + '</em></h2>' +
      '<div class="detail-grid">' + (c.cover ? '<img src="' + esc(c.cover) + '" alt="' + esc(c.name) + ' cover" style="width:100%;border-radius:6px">' : '<div class="cover t-' + c.tone + '"><span class="brandline">DEAR CALLIA</span><div><div class="big">No. ' + c.no + '</div><div class="nm">' + esc(c.name) + '</div></div></div>') +
      '<div class="detail-info"><p class="no">Collection No. ' + c.no + '</p><div class="price-row"><span class="price-big">' + priceTag(c.regular, price) + '</span><span>' + esc(c.summary) + '</span></div>' +
      '<div class="detail-cols">' + (c.includes && c.includes.length ? '<div><h3>Inside this collection</h3><ul>' + c.includes.map(i => '<li>' + esc(i) + '</li>').join('') + '</ul></div>' : '') +
      (hasSample ? '<div><h3>Sample titles</h3><ol>' + c.sample.map(i => '<li>' + esc(i) + '</li>').join('') + '</ol></div>'
                 : '<div><h3>Want the full title list?</h3><p>Message us and we will send you every title in this collection before you order.</p></div>') + '</div>' +
      '<div class="detail-cta"><a class="btn btn-wine btn-lg" href="#order">order this collection ↗</a>' +
      '<a class="textlink" href="#collections">← all collections</a>' + (hasSample ? '<a class="textlink" href="' + esc(CFG.messengerUrl) + '" target="_blank" rel="noopener noreferrer">Ask for the full list</a>' : '<a class="textlink" href="' + esc(CFG.messengerUrl) + '" target="_blank" rel="noopener noreferrer">Message us</a>') + '</div></div></div></div>';
    document.title = c.name + ' – Dear Callia';
  }

  /* --------------------------------------------------------------- routing */
  const homeView = $('#homeView'), detailView = $('#detailView');
  let lastView = 'home';
  function route(initial) {
    const h = location.hash.replace(/^#/, '');
    const m = h.match(/^collection-([\w-]+)$/);
    const c = m && CS.byId(m[1]);
    if (c) {
      renderDetail(c);
      homeView.classList.add('hidden'); detailView.classList.remove('hidden');
      window.scrollTo(0, 0); lastView = 'detail'; setNavActive('collections'); updateHeader(); return;
    }
    const wasDetail = lastView === 'detail';
    detailView.classList.add('hidden'); homeView.classList.remove('hidden'); lastView = 'home';
    document.title = 'Dear Callia – Digital Ebook Collections';
    const target = h && document.getElementById(h);
    if (target && h !== 'home') {
      /* After a view switch, scroll immediately (no smooth) so the page doesn't glide from the top. */
      if (wasDetail || initial) { requestAnimationFrame(() => { target.scrollIntoView({ behavior: 'auto', block: 'start' }); updateHeader(); }); }
    } else if (wasDetail || initial) { window.scrollTo(0, 0); }
    updateHeader();
  }

  /* header + scroll-spy */
  const header = $('#siteHeader'), hero = $('#home');
  const sections = ['collections', 'how-to-order', 'order', 'faq', 'terms'].map(id => document.getElementById(id));
  function setNavActive(id) { $$('.nav-links [data-nav]').forEach(a => { const on = a.dataset.nav === id; a.classList.toggle('active', on); if (on) a.setAttribute('aria-current', 'location'); else a.removeAttribute('aria-current'); }); }
  function updateHeader() {
    const onHome = lastView === 'home';
    header.classList.toggle('on-dark', onHome && hero.getBoundingClientRect().bottom > header.offsetHeight + 4);
    if (!onHome) return;
    let cur = 'home';
    sections.forEach(s => { if (s.getBoundingClientRect().top <= header.offsetHeight + 80) cur = s.id; });
    setNavActive(cur === 'order' ? '' : cur);
  }
  let ticking = false;
  window.addEventListener('scroll', function () { if (ticking) return; ticking = true; requestAnimationFrame(() => { updateHeader(); ticking = false; }); }, { passive: true });
  window.addEventListener('resize', updateHeader);

  /* mobile menu */
  const menuBtn = $('#menuBtn'), nav = $('#navLinks');
  function setMenu(open) { nav.classList.toggle('open', open); menuBtn.setAttribute('aria-expanded', open); menuBtn.setAttribute('aria-label', open ? 'Close menu' : 'Open menu'); }
  menuBtn.addEventListener('click', () => setMenu(!nav.classList.contains('open')));
  nav.addEventListener('click', e => { if (e.target.closest('a')) setMenu(false); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape') setMenu(false); });
  document.addEventListener('click', e => { if (nav.classList.contains('open') && !e.target.closest('#navLinks, #menuBtn')) setMenu(false); });

  /* scroll reveal */
  function reveal() {
    const els = $$('.reveal:not(.in)');
    if (!('IntersectionObserver' in window)) { els.forEach(e => e.classList.add('in')); return; }
    const io = new IntersectionObserver(en => en.forEach(x => { if (x.isIntersecting) { x.target.classList.add('in'); io.unobserve(x.target); } }), { threshold: .08 });
    els.forEach(e => io.observe(e));
  }

  /* ------------------------------------------------------------------ init */
  renderSpines(); renderCollections(); bindSearch(); renderSteps(); renderFaq(); renderTerms(); renderFooter();
  window.addEventListener('hashchange', () => route(false));
  route(true); reveal(); updateHeader();
})();
