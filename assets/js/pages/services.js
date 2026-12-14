/* Services page: category filter, live search, smile-navigator quiz */
window.PAGE = (function () {
  const N = window.NOVA;
  let A, cat = 'all', q = '', step = 0, ans = [];

  function list() {
    const { t, L, ic, money, img } = A;
    const items = N.SERVICES.filter(s => (cat === 'all' || s.cat === cat) && (!q || (L(s, 0) + ' ' + L(s, 1)).toLowerCase().includes(q)));
    const el = document.getElementById('svcList');
    el.innerHTML = items.length ? items.map(s => `
      <article class="card spot svc-card" id="${s.id}">
        <div class="ph" style="position:relative">${img(s.img, L(s, 0))}<span class="tag">${ic(N.CATS[s.cat].icon)}${L(N.CATS[s.cat])}</span></div>
        <div class="bd">
          <div class="row"><h3>${L(s, 0)}</h3>${s.popular ? `<span class="tag" style="background:var(--accent-soft);color:var(--accent)">${ic('flame')}${t('popular')}</span>` : ''}</div>
          <p>${L(s, 1)}</p>
          <div class="row"><span class="price">${s.from ? `<small>${t('from')} </small>` : ''}${money(s.price)}</span><span class="tag">${ic('clock')}${s.dur} ${t('min')}</span></div>
          <a href="booking.html?service=${s.id}" class="btn btn-sm" style="margin-top:6px"><span>${t('book')}</span><span class="arr">${ic('arrow-up-right')}</span></a>
        </div>
      </article>`).join('') : `<div class="empty" style="grid-column:1/-1">${t('sp.none')}</div>`;
    A.icons(); A.spotlight(el);
    if (window.gsap) gsap.from(el.children, { opacity: 0, y: 30, duration: .6, stagger: .05, ease: 'power3.out', clearProps: 'all' });
  }

  function filters() {
    const { t, L, ic } = A;
    const f = document.getElementById('filters');
    f.innerHTML = `<button class="chip ${cat === 'all' ? 'on' : ''}" data-c="all">${ic('layout-grid')}${t('sp.all')}</button>` +
      Object.entries(N.CATS).map(([k, c]) => `<button class="chip ${cat === k ? 'on' : ''}" data-c="${k}">${ic(c.icon)}${L(c)}</button>`).join('') +
      `<label class="search">${ic('search')}<input id="sq" type="search" placeholder="${t('sp.search')}" value="${q}"></label>`;
    f.querySelectorAll('.chip').forEach(b => b.onclick = () => { cat = b.dataset.c; f.querySelectorAll('.chip').forEach(x => x.classList.toggle('on', x === b)); list(); });
    const s = document.getElementById('sq');
    let tm; s.oninput = () => { clearTimeout(tm); tm = setTimeout(() => { q = s.value.trim().toLowerCase(); list(); }, 150); };
  }

  /* --- quiz --- */
  const Q = [
    { k: 'qz.q1', o: [['qz.q1a', 'zap'], ['qz.q1b', 'sparkles'], ['qz.q1c', 'puzzle'], ['qz.q1d', 'shield-check']] },
    { k: 'qz.q2', o: [['qz.q2a', 'user-round'], ['qz.q2b', 'baby']] },
    { k: 'qz.q3', o: [['qz.q3a', 'timer'], ['qz.q3b', 'calendar-days'], ['qz.q3c', 'coffee']] }
  ];
  function result() {
    const [goal, who] = ans;
    if (who === 1) return ['kids', 'consult'];
    return [['endo', 'consult'], ['whitening', 'veneers'], ['implant', 'crown'], ['hygiene', 'consult']][goal];
  }
  function quiz() {
    const { t, L, ic, money, docById, relDay } = A;
    const el = document.getElementById('quizMain');
    if (step < Q.length) {
      const qq = Q[step];
      el.innerHTML = `<div class="q-progress"><i style="width:${(step / Q.length) * 100}%"></i></div>
        <span class="eyebrow">${t('qz.step')} ${step + 1} ${t('qz.of')} ${Q.length}</span>
        <h3 style="font-size:clamp(1.5rem,2.6vw,2.2rem);margin-top:14px">${t(qq.k)}</h3>
        <div class="q-opts">${qq.o.map(([k, icn], i) => `<button class="q-opt" data-i="${i}"><span class="ic">${ic(icn)}</span>${t(k)}</button>`).join('')}</div>
        ${step ? `<button class="btn btn-ghost btn-sm" style="margin-top:auto;align-self:flex-start" id="qBack">${ic('arrow-left')}${t('bk.back')}</button>` : ''}`;
      el.querySelectorAll('.q-opt').forEach(b => b.onclick = () => { ans[step] = +b.dataset.i; step++; quiz(); });
      const bk = document.getElementById('qBack'); if (bk) bk.onclick = () => { step--; quiz(); };
    } else {
      const ids = result();
      el.innerHTML = `<div class="q-progress"><i style="width:100%"></i></div><span class="eyebrow">${t('qz.res')}</span>
        <div class="reco" style="margin-top:20px">${ids.map(id => {
          const s = A.svcById(id);
          const docs = N.DOCTORS.filter(d => d.services.includes(id)).map(d => d.id);
          const nf = N.nextFree(docs, s.dur);
          return `<a href="booking.html?service=${id}${nf ? '&doctor=' + nf.doctor : ''}"><span><b>${L(s, 0)}</b><br><small>${s.from ? t('from') + ' ' : ''}${money(s.price)}${nf ? ` · ${t('dp.next')}: ${relDay(nf.date)} ${nf.time} · ${L(docById(nf.doctor), 0)}` : ''}</small></span>${ic('arrow-right')}</a>`;
        }).join('')}</div>
        <button class="btn btn-ghost btn-sm" style="margin-top:auto;align-self:flex-start" id="qAgain">${ic('rotate-ccw')}${t('qz.again')}</button>`;
      document.getElementById('qAgain').onclick = () => { step = 0; ans = []; quiz(); };
    }
    A.icons();
    if (window.gsap) gsap.from(el.querySelectorAll('h3, .q-opt, .reco a'), { opacity: 0, y: 16, duration: .45, stagger: .05, clearProps: 'all' });
    el.querySelector('.q-progress i') && requestAnimationFrame(() => {});
  }

  return {
    init() {
      A = window.APP;
      const h = location.hash.slice(1);
      if (h && N.CATS[h]) cat = h;
    },
    render() { filters(); list(); quiz(); }
  };
})();
