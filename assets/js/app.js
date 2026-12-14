/* =========================================================
   NOVA Dental — shared app shell: i18n, theme, header/footer,
   command palette, dock, smooth scroll & scroll animations.
   ========================================================= */
(function () {
  const N = window.NOVA, D = window.I18N;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const store = { get: (k, d) => { try { return localStorage.getItem(k) ?? d; } catch (e) { return d; } }, set: (k, v) => { try { localStorage.setItem(k, v); } catch (e) {} } };

  /* ---------------- language ---------------- */
  let lang = store.get('nova_lang', (navigator.language || 'ru').startsWith('ru') ? 'ru' : 'en');
  const urlLang = new URLSearchParams(location.search).get('lang');
  if (urlLang === 'ru' || urlLang === 'en') { lang = urlLang; store.set('nova_lang', lang); }
  // carry the chosen language across pages, even where localStorage doesn't persist (file://, private mode)
  document.addEventListener('click', e => {
    const a = e.target.closest && e.target.closest('a[href]');
    if (!a || a.target === '_blank') return;
    const href = a.getAttribute('href');
    if (!/^[\w./-]+\.html([?#].*)?$/.test(href)) return;
    const u = new URL(href, location.href);
    u.searchParams.set('lang', lang);
    a.href = u.href;
  }, true);
  window.addEventListener('storage', e => { if (e.key === 'nova_lang' && (e.newValue === 'ru' || e.newValue === 'en') && e.newValue !== lang) setLang(e.newValue); });
  const t = (k) => (D[k] ? D[k][lang] : k);
  const L = (o, i) => (i === undefined ? o[lang] : o[lang][i]);
  function applyI18n(root = document) {
    document.documentElement.lang = lang;
    $$('[data-i18n]', root).forEach(el => { el.textContent = t(el.dataset.i18n); });
    $$('[data-i18n-html]', root).forEach(el => { el.innerHTML = t(el.dataset.i18nHtml); });
    $$('[data-i18n-ph]', root).forEach(el => { el.placeholder = t(el.dataset.i18nPh); });
    $$('[data-i18n-label]', root).forEach(el => { el.setAttribute('aria-label', t(el.dataset.i18nLabel)); el.title = t(el.dataset.i18nLabel); });
    $$('.lang-switch button').forEach(b => b.classList.toggle('on', b.dataset.lang === lang));
  }
  function setLang(l) {
    lang = l; store.set('nova_lang', l);
    renderShell();
    window.PAGE && window.PAGE.render && window.PAGE.render();
    applyI18n(); icons(); spotlight();
    window.ScrollTrigger && ScrollTrigger.refresh();
  }

  /* ---------------- theme & a11y ---------------- */
  const root = document.documentElement;
  root.dataset.theme = store.get('nova_theme', matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
  root.dataset.a11y = store.get('nova_a11y', 'off');
  function toggleTheme() {
    const next = root.dataset.theme === 'dark' ? 'light' : 'dark';
    const apply = () => { root.dataset.theme = next; store.set('nova_theme', next); icons(); };
    document.startViewTransition ? document.startViewTransition(apply) : apply();
  }
  function toggleA11y() {
    root.dataset.a11y = root.dataset.a11y === 'on' ? 'off' : 'on';
    store.set('nova_a11y', root.dataset.a11y);
    toast(t(root.dataset.a11y === 'on' ? 'a11y.on' : 'a11y.off'), 'eye');
    window.ScrollTrigger && ScrollTrigger.refresh();
  }

  /* ---------------- helpers ---------------- */
  const TOOTH = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M7 3c-2.5 0-4 2-4 4.5 0 2 .8 3.4 1.4 5.2.6 1.9.8 4.3 1.5 6.3.4 1.1 1.7 1.2 2.1 0 .5-1.6.9-4.1 2-4.1s1.5 2.5 2 4.1c.4 1.2 1.7 1.1 2.1 0 .7-2 .9-4.4 1.5-6.3.6-1.8 1.4-3.2 1.4-5.2C21 5 19.5 3 17 3c-1.7 0-2.8.9-5 .9S8.7 3 7 3z"/></svg>';
  const ic = (n, cls = '') => `<i data-lucide="${n}" class="${cls}"></i>`;
  const money = (v) => `${new Intl.NumberFormat(lang === 'ru' ? 'ru-RU' : 'en-US').format(Math.round(v))} ${N.CLINIC.currency}`;
  const svcById = (id) => N.SERVICES.find(s => s.id === id);
  const docById = (id) => N.DOCTORS.find(d => d.id === id);
  function icons() { if (window.lucide) lucide.createIcons({ attrs: { 'stroke-width': 1.8 } }); }
  function img(src, alt = '', extra = '') {
    return `<img src="${src}" alt="${alt}" loading="lazy" decoding="async" ${extra} onerror="this.parentElement.classList.add('img-fallback')">`;
  }
  function fmtDate(d, withDay = true) {
    const m = t('months')[d.getMonth()];
    return `${withDay ? t('days')[d.getDay()] + ', ' : ''}${d.getDate()} ${m}`;
  }
  function relDay(d) {
    const a = new Date(); a.setHours(0, 0, 0, 0); const b = new Date(d); b.setHours(0, 0, 0, 0);
    const diff = Math.round((b - a) / 864e5);
    return diff === 0 ? t('today') : diff === 1 ? t('tomorrow') : fmtDate(b);
  }
  function openStatus() {
    const now = new Date(), h = N.CLINIC.hours[now.getDay()];
    const cur = now.getHours() + now.getMinutes() / 60;
    if (h && cur >= h[0] && cur < h[1]) return { open: true, text: `${t('open')} · ${t('until')} ${h[1]}:00` };
    // find next opening
    for (let i = 0; i < 8; i++) {
      const d = new Date(now); d.setDate(now.getDate() + i); const hh = N.CLINIC.hours[d.getDay()];
      if (hh && (i > 0 || cur < hh[0])) return { open: false, text: `${t('closed')} · ${t('opens')} ${i === 0 ? t('today') : i === 1 ? t('tomorrow') : t('days')[d.getDay()]} ${hh[0]}:00` };
    }
    return { open: false, text: t('closed') };
  }
  const waLink = (text) => `https://wa.me/${N.CLINIC.whatsapp}?text=${encodeURIComponent(text)}`;
  const tgLink = (text) => `https://t.me/${N.CLINIC.telegram}?text=${encodeURIComponent(text)}`;

  function toast(msg, icon = 'circle-check') {
    let box = $('.toasts'); if (!box) { box = document.createElement('div'); box.className = 'toasts'; document.body.appendChild(box); }
    const el = document.createElement('div'); el.className = 'toast'; el.innerHTML = `${ic(icon)}<span>${msg}</span>`;
    box.appendChild(el); icons();
    setTimeout(() => { el.style.transition = '.4s'; el.style.opacity = '0'; el.style.transform = 'translateX(30px)'; setTimeout(() => el.remove(), 400); }, 3200);
  }

  /* ---------------- shell ---------------- */
  const PAGES = [
    { href: 'index.html', key: 'nav.home', id: 'home', icon: 'house' },
    { href: 'services.html', key: 'nav.services', id: 'services', icon: 'sparkles' },
    { href: 'doctors.html', key: 'nav.doctors', id: 'doctors', icon: 'users' },
    { href: 'prices.html', key: 'nav.prices', id: 'prices', icon: 'calculator' },
    { href: 'contacts.html', key: 'nav.contacts', id: 'contacts', icon: 'map-pin' }
  ];
  const page = document.body.dataset.page;

  function renderShell() {
    const C = N.CLINIC;
    const ann = $('#announce');
    if (ann) {
      const items = [...L(C.announce), ...L(C.announce)].map(x => `<span>${ic('sparkle')}${x}</span>`).join('');
      ann.innerHTML = `<div class="announce"><div class="track">${items}${items}</div></div>`;
    }
    const hd = $('#header');
    if (hd) hd.innerHTML = `
      <header class="header"><div class="container"><nav class="nav" aria-label="Main">
        <a href="index.html" class="logo"><span class="logo-mark">${TOOTH}</span><span>${C.name}<small data-i18n="tag"></small></span></a>
        <div class="nav-links" id="navLinks">${PAGES.map(p => `<a href="${p.href}" class="${p.id === page ? 'active' : ''}" data-scramble data-i18n="${p.key}"></a>`).join('')}<a href="booking.html" class="mob-only ${page === 'booking' ? 'active' : ''}" data-i18n="nav.book"></a></div>
        <div class="nav-tools">
          <button class="kbd" id="openK" aria-label="Search">${ic('search')}<span data-i18n="nav.search"></span><kbd>Ctrl K</kbd></button>
          <div class="lang-switch" role="group" aria-label="Language"><button data-lang="ru">RU</button><button data-lang="en">EN</button></div>
          <button class="icon-btn" id="a11yBtn" data-i18n-label="a11y">${ic('eye')}</button>
          <button class="icon-btn" id="themeBtn" data-i18n-label="theme">${ic(root.dataset.theme === 'dark' ? 'sun' : 'moon')}</button>
          <a href="booking.html" class="btn btn-sm btn-accent btn-book"><span data-i18n="nav.book"></span></a>
          <button class="icon-btn burger" id="burger" aria-label="Menu">${ic('menu')}</button>
        </div>
      </nav></div></header>`;

    const ft = $('#footer');
    if (ft) {
      const days = [1, 2, 3, 4, 5, 6, 0];
      const st = openStatus();
      ft.innerHTML = `
      <footer class="footer"><div class="container">
        <div class="foot-grid">
          <div>
            <a href="index.html" class="logo"><span class="logo-mark">${TOOTH}</span><span>${C.name}<small data-i18n="tag"></small></span></a>
            <p style="color:var(--muted);max-width:36ch;margin-top:18px" data-i18n="ft.about"></p>
            <span class="open-now ${st.open ? 'is-open' : ''}"><span class="dot"></span>${st.text}</span>
            <div class="socials">
              <a class="icon-btn" href="https://instagram.com/" target="_blank" rel="noopener" aria-label="Instagram">${ic('instagram')}</a>
              <a class="icon-btn" href="https://facebook.com/" target="_blank" rel="noopener" aria-label="Facebook">${ic('facebook')}</a>
              <a class="icon-btn" href="https://t.me/${C.telegram}" target="_blank" rel="noopener" aria-label="Telegram">${ic('send')}</a>
            </div>
          </div>
          <div><h4 data-i18n="ft.nav"></h4><ul>${PAGES.map(p => `<li><a href="${p.href}" data-i18n="${p.key}"></a></li>`).join('')}<li><a href="booking.html" data-i18n="nav.book"></a></li></ul></div>
          <div><h4 data-i18n="ft.contacts"></h4><ul>
            <li><a href="tel:${C.phoneRaw}">${C.phone}</a></li>
            <li><a href="mailto:${C.email}">${C.email}</a></li>
            <li>${L(C.address)}</li></ul></div>
          <div><h4 data-i18n="ft.hours"></h4><ul>${days.map(d => { const h = C.hours[d]; return `<li style="display:flex;justify-content:space-between;gap:10px"><span>${t('days')[d]}</span><span>${h ? `${h[0]}:00–${h[1]}:00` : t('dayoff')}</span></li>`; }).join('')}</ul></div>
        </div>
        <svg class="foot-big" viewBox="0 0 1000 118" aria-hidden="true" preserveAspectRatio="xMidYMid meet"><text x="0" y="100" textLength="1000" lengthAdjust="spacingAndGlyphs">NOVA DENTAL</text></svg>
        <div class="foot-bottom"><span>© ${new Date().getFullYear()} ${C.name}. <span data-i18n="ft.rights"></span></span><span data-i18n="ft.photos"></span></div>
      </div></footer>`;
    }
    bindShell();
  }

  function bindShell() {
    $$('.lang-switch button').forEach(b => b.onclick = () => setLang(b.dataset.lang));
    const tb = $('#themeBtn'); if (tb) tb.onclick = () => { toggleTheme(); tb.innerHTML = ic(root.dataset.theme === 'dark' ? 'moon' : 'sun'); icons(); };
    const ab = $('#a11yBtn'); if (ab) ab.onclick = toggleA11y;
    const bg = $('#burger'); if (bg) bg.onclick = () => $('#navLinks').classList.toggle('open');
    const ok = $('#openK'); if (ok) ok.onclick = openCmdk;
    $$('[data-scramble]').forEach(scramble);
  }

  /* scramble text on hover (inspired by text-scramble effects on GitHub/Codrops) */
  function scramble(el) {
    const chars = 'АБВГДЕЖЗИКЛМНОПРСТУФХЦЧШЭЮЯABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
    let raf;
    el.addEventListener('mouseenter', () => {
      const final = el.textContent; let f = 0; cancelAnimationFrame(raf);
      const run = () => {
        el.textContent = final.split('').map((c, i) => (i < f / 2 || c === ' ' ? c : chars[Math.floor(Math.random() * chars.length)])).join('');
        if (f++ < final.length * 2) raf = requestAnimationFrame(run); else el.textContent = final;
      };
      run();
    });
  }

  /* ---------------- floating dock & to-top ---------------- */
  function renderDock() {
    const C = N.CLINIC, hi = lang === 'ru' ? 'Здравствуйте! Хочу записаться на приём.' : 'Hello! I’d like to book an appointment.';
    const d = document.createElement('div'); d.className = 'dock';
    d.innerHTML = `<div class="dock-items">
        <a class="wa" href="${waLink(hi)}" target="_blank" rel="noopener" aria-label="WhatsApp">${ic('message-circle')}</a>
        <a class="tg" href="https://t.me/${C.telegram}" target="_blank" rel="noopener" aria-label="Telegram">${ic('send')}</a>
        <a class="ph" href="tel:${C.phoneRaw}" aria-label="Call">${ic('phone')}</a>
      </div><button class="main" aria-label="Contact">${ic('plus')}</button>`;
    document.body.appendChild(d);
    d.querySelector('.main').onclick = () => d.classList.toggle('open');
    const tt = document.createElement('button'); tt.className = 'to-top'; tt.setAttribute('aria-label', 'Top');
    tt.innerHTML = `<svg class="ring" viewBox="0 0 52 52"><circle cx="26" cy="26" r="24"/></svg>${ic('arrow-up')}`;
    document.body.appendChild(tt);
    tt.onclick = () => (lenis ? lenis.scrollTo(0) : scrollTo({ top: 0, behavior: 'smooth' }));
    const bar = document.createElement('div'); bar.className = 'progress'; document.body.appendChild(bar);
    let lastY = 0;
    const onScroll = () => {
      const y = scrollY, max = document.documentElement.scrollHeight - innerHeight, p = max > 0 ? y / max : 0;
      bar.style.transform = `scaleX(${p})`;
      tt.classList.toggle('show', y > 600);
      tt.querySelector('circle').style.strokeDashoffset = 151 - 151 * p;
      const h = $('.header'); if (h) h.classList.toggle('hide', y > 300 && y > lastY && !$('#navLinks.open'));
      lastY = y;
    };
    addEventListener('scroll', onScroll, { passive: true });
  }

  /* ---------------- command palette (Ctrl/Cmd + K) ---------------- */
  let cmdkEl, cmdkIdx = 0, cmdkItems = [];
  function buildCmdkItems() {
    return [
      ...PAGES.map(p => ({ g: 'k.pages', icon: p.icon, label: t(p.key), go: p.href })),
      { g: 'k.pages', icon: 'calendar-check', label: t('nav.book'), go: 'booking.html' },
      ...N.SERVICES.map(s => ({ g: 'k.svc', icon: s.icon, label: L(s, 0), hint: `${s.from ? t('from') + ' ' : ''}${money(s.price)}`, go: `booking.html?service=${s.id}` })),
      ...N.DOCTORS.map(d => ({ g: 'k.doc', icon: 'user-round', label: L(d, 0), hint: L(d, 1), go: `booking.html?doctor=${d.id}` })),
      { g: 'k.act', icon: 'moon', label: t('theme'), run: () => { toggleTheme(); renderShell(); applyI18n(); icons(); } },
      { g: 'k.act', icon: 'languages', label: t('k.lang'), run: () => setLang(lang === 'ru' ? 'en' : 'ru') },
      { g: 'k.act', icon: 'eye', label: t('a11y'), run: toggleA11y },
      { g: 'k.act', icon: 'phone', label: N.CLINIC.phone, go: `tel:${N.CLINIC.phoneRaw}` }
    ];
  }
  function openCmdk() {
    if (!cmdkEl) {
      cmdkEl = document.createElement('div'); cmdkEl.className = 'cmdk'; cmdkEl.setAttribute('data-lenis-prevent', '');
      cmdkEl.innerHTML = `<div class="cmdk-box" role="dialog" aria-modal="true"><div class="cmdk-in">${ic('search')}<input type="text" aria-label="Search"><kbd class="tag">Esc</kbd></div><div class="cmdk-list"></div><div class="cmdk-foot"></div></div>`;
      document.body.appendChild(cmdkEl);
      cmdkEl.addEventListener('click', e => { if (e.target === cmdkEl) closeCmdk(); });
      const inp = cmdkEl.querySelector('input');
      inp.addEventListener('input', () => { cmdkIdx = 0; drawCmdk(); });
      inp.addEventListener('keydown', e => {
        if (e.key === 'ArrowDown') { cmdkIdx = Math.min(cmdkIdx + 1, cmdkItems.length - 1); drawCmdk(); e.preventDefault(); }
        if (e.key === 'ArrowUp') { cmdkIdx = Math.max(cmdkIdx - 1, 0); drawCmdk(); e.preventDefault(); }
        if (e.key === 'Enter' && cmdkItems[cmdkIdx]) runCmdk(cmdkItems[cmdkIdx]);
      });
    }
    const inp = cmdkEl.querySelector('input');
    inp.placeholder = t('k.ph'); inp.value = '';
    cmdkEl.querySelector('.cmdk-foot').innerHTML = `<span>↑↓ ${t('k.nav')}</span><span>↵ ${t('k.open')}</span><span>Esc ${t('k.close')}</span>`;
    cmdkIdx = 0; drawCmdk();
    cmdkEl.classList.add('open'); lenis && lenis.stop();
    setTimeout(() => inp.focus(), 50);
  }
  function closeCmdk() { cmdkEl && cmdkEl.classList.remove('open'); lenis && lenis.start(); }
  function runCmdk(it) { closeCmdk(); if (it.run) it.run(); else location.href = it.go; }
  function drawCmdk() {
    const q = cmdkEl.querySelector('input').value.trim().toLowerCase();
    cmdkItems = buildCmdkItems().filter(i => !q || (i.label + ' ' + (i.hint || '')).toLowerCase().includes(q));
    const list = cmdkEl.querySelector('.cmdk-list');
    if (!cmdkItems.length) { list.innerHTML = `<div class="empty" style="margin:10px">${t('k.none')}</div>`; return; }
    let html = '', g = '';
    cmdkItems.forEach((it, i) => {
      if (it.g !== g) { g = it.g; html += `<div class="cmdk-group">${t(g)}</div>`; }
      html += `<button class="cmdk-item ${i === cmdkIdx ? 'act' : ''}" data-i="${i}">${ic(it.icon)}<span>${it.label}</span>${it.hint ? `<small>${it.hint}</small>` : ''}</button>`;
    });
    list.innerHTML = html; icons();
    $$('.cmdk-item', list).forEach(b => { b.onclick = () => runCmdk(cmdkItems[+b.dataset.i]); b.onmouseenter = () => { cmdkIdx = +b.dataset.i; $$('.cmdk-item', list).forEach(x => x.classList.toggle('act', x === b)); }; });
    const act = $('.cmdk-item.act', list); act && act.scrollIntoView({ block: 'nearest' });
  }
  addEventListener('keydown', e => {
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); cmdkEl && cmdkEl.classList.contains('open') ? closeCmdk() : openCmdk(); }
    if (e.key === 'Escape') closeCmdk();
    if (e.key === '/' && !/input|textarea|select/i.test(document.activeElement.tagName)) { e.preventDefault(); openCmdk(); }
  });

  /* ---------------- motion: Lenis + GSAP ScrollTrigger ---------------- */
  let lenis = null;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  function motion() {
    const hasG = window.gsap && window.ScrollTrigger;
    if (!hasG || reduce) { root.classList.add('no-anim'); $$('[data-count]').forEach(el => el.textContent = el.dataset.count + (el.dataset.suffix || '')); return; }
    gsap.registerPlugin(ScrollTrigger);
    if (window.Lenis) {
      lenis = new Lenis({ lerp: 0.1, smoothWheel: true });
      lenis.on('scroll', ScrollTrigger.update);
      gsap.ticker.add(time => lenis.raf(time * 1000));
      gsap.ticker.lagSmoothing(0);
      $$('a[href^="#"]').forEach(a => a.addEventListener('click', e => { const tg = $(a.getAttribute('href')); if (tg) { e.preventDefault(); lenis.scrollTo(tg, { offset: -90 }); } }));
    }
    animateIn(document);
  }
  function splitWords(el) {
    if (el.dataset.splitDone) return;
    el.innerHTML = el.textContent.trim().split(/\s+/).map(w => `<span class="w"><span>${w}</span></span>`).join(' ');
    el.dataset.splitDone = 1;
  }
  function animateIn(scope) {
    if (!window.gsap || reduce) { $$('.reveal', scope).forEach(e => { e.style.opacity = 1; e.style.transform = 'none'; }); return; }
    // split text reveal
    $$('[data-split]', scope).forEach(el => {
      splitWords(el);
      gsap.fromTo(el.querySelectorAll('.w > span'), { yPercent: 115, rotate: 4 }, { yPercent: 0, rotate: 0, duration: 1.1, ease: 'expo.out', stagger: 0.06, delay: +el.dataset.delay || 0,
        scrollTrigger: el.dataset.split === 'now' ? null : { trigger: el, start: 'top 88%' } });
    });
    // reveal blocks
    $$('.reveal', scope).forEach(el => {
      if (el.dataset.revealed) return; el.dataset.revealed = 1;
      gsap.to(el, { opacity: 1, y: 0, duration: 1, ease: 'power3.out', delay: +el.dataset.delay || 0, scrollTrigger: { trigger: el, start: 'top 90%' } });
    });
    // staggered groups
    $$('[data-stagger]', scope).forEach(g => {
      if (g.dataset.staggered) return; g.dataset.staggered = 1;
      gsap.from(g.children, { opacity: 0, y: 50, duration: .9, ease: 'power3.out', stagger: .08, scrollTrigger: { trigger: g, start: 'top 88%' }, clearProps: 'transform,opacity' });
    });
    // counters
    $$('[data-count]', scope).forEach(el => {
      const end = parseFloat(el.dataset.count), dec = +(el.dataset.dec || 0), o = { v: 0 };
      gsap.to(o, { v: end, duration: 2.2, ease: 'power2.out', scrollTrigger: { trigger: el, start: 'top 92%' },
        onUpdate: () => { el.textContent = (dec ? o.v.toFixed(dec) : Math.round(o.v).toLocaleString(lang === 'ru' ? 'ru-RU' : 'en-US')) + (el.dataset.suffix || ''); } });
    });
    // parallax
    $$('[data-parallax]', scope).forEach(el => {
      gsap.fromTo(el, { yPercent: -(+el.dataset.parallax) * 50 }, { yPercent: (+el.dataset.parallax) * 50, ease: 'none', scrollTrigger: { trigger: el.parentElement, start: 'top bottom', end: 'bottom top', scrub: true } });
    });
    // horizontal pinned section
    const hs = $('.hscroll', scope);
    if (hs && matchMedia('(min-width: 761px)').matches) {
      const track = $('.h-track', hs);
      gsap.to(track, { x: () => -(track.scrollWidth - innerWidth + 40), ease: 'none',
        scrollTrigger: { trigger: hs, start: 'top top', end: () => '+=' + (track.scrollWidth - innerWidth), pin: true, scrub: 1, invalidateOnRefresh: true } });
    }
    ScrollTrigger.refresh();
  }

  /* spotlight glow on cards (follows pointer inside the card only) */
  function spotlight(scope = document) {
    $$('.spot', scope).forEach(el => {
      if (el.dataset.spot) return; el.dataset.spot = 1;
      el.addEventListener('pointermove', e => { const r = el.getBoundingClientRect(); el.style.setProperty('--mx', `${e.clientX - r.left}px`); el.style.setProperty('--my', `${e.clientY - r.top}px`); });
    });
  }

  /* ---------------- preloader ---------------- */
  function preloader() {
    try { if (sessionStorage.getItem('nova_seen')) return; sessionStorage.setItem('nova_seen', 1); } catch (e) { return; }
    const p = document.createElement('div'); p.className = 'preloader';
    p.innerHTML = `<div><svg viewBox="0 0 24 24"><path d="M7 3c-2.5 0-4 2-4 4.5 0 2 .8 3.4 1.4 5.2.6 1.9.8 4.3 1.5 6.3.4 1.1 1.7 1.2 2.1 0 .5-1.6.9-4.1 2-4.1s1.5 2.5 2 4.1c.4 1.2 1.7 1.1 2.1 0 .7-2 .9-4.4 1.5-6.3.6-1.8 1.4-3.2 1.4-5.2C21 5 19.5 3 17 3c-1.7 0-2.8.9-5 .9S8.7 3 7 3z" transform="scale(1)" style="stroke-width:1.2"/></svg><div class="pl-txt">NOVA DENTAL</div></div>`;
    document.body.appendChild(p);
    setTimeout(() => { p.classList.add('done'); setTimeout(() => p.remove(), 700); }, 1300);
  }

  /* ---------------- boot ---------------- */
  window.APP = { t, L, lang: () => lang, setLang, applyI18n, icons, ic, img, money, svcById, docById, fmtDate, relDay, openStatus, toast, waLink, tgLink, animateIn, spotlight, $, $$, TOOTH, scrollTo: (el) => lenis ? lenis.scrollTo(el, { offset: -90 }) : el.scrollIntoView({ behavior: 'smooth' }) };

  document.addEventListener('DOMContentLoaded', () => {
    preloader();
    renderShell();
    renderDock();
    window.PAGE && window.PAGE.init && window.PAGE.init();
    window.PAGE && window.PAGE.render && window.PAGE.render();
    applyI18n();
    icons();
    spotlight();
    motion();
  });
})();
