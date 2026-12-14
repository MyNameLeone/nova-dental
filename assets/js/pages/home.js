/* Home page */
window.PAGE = (function () {
  const N = window.NOVA;
  let A, tooth = null, sym = null;

  const TYPES = {
    ru: ['Центральный резец', 'Боковой резец', 'Клык', 'Премоляр', 'Премоляр', 'Моляр', 'Моляр', 'Зуб мудрости'],
    en: ['Central incisor', 'Lateral incisor', 'Canine', 'Premolar', 'Premolar', 'Molar', 'Molar', 'Wisdom tooth']
  };
  const SIZE = [[18, 25], [16, 23], [17, 26], [20, 21], [20, 21], [27, 25], [26, 24], [23, 22]];

  function buildJaw() {
    const svg = document.getElementById('jaw');
    const parts = [];
    const arch = (upper) => {
      // order viewer-left → viewer-right
      const nums = upper ? [18, 17, 16, 15, 14, 13, 12, 11, 21, 22, 23, 24, 25, 26, 27, 28] : [48, 47, 46, 45, 44, 43, 42, 41, 31, 32, 33, 34, 35, 36, 37, 38];
      const w = nums.map(n => SIZE[(n % 10) - 1][0] + 4);
      const total = w.reduce((a, b) => a + b, 0);
      const span = 165, start = upper ? 180 - (180 - span) / 2 : (180 - span) / 2;
      let acc = 0;
      const cx = 260, cy = upper ? 220 : 250, rx = 210, ry = 180;
      nums.forEach((n, i) => {
        const frac = (acc + w[i] / 2) / total; acc += w[i];
        const a = (upper ? start - frac * span : start + frac * span) * Math.PI / 180;
        const x = cx + rx * Math.cos(a), y = upper ? cy - ry * Math.sin(a) : cy + ry * Math.sin(a);
        const rot = upper ? 90 - a * 180 / Math.PI : a * 180 / Math.PI - 90;
        const [tw, th] = SIZE[(n % 10) - 1];
        const lx = cx + (rx - 42) * Math.cos(a), ly = upper ? cy - (ry - 42) * Math.sin(a) : cy + (ry - 42) * Math.sin(a);
        const r = Math.min(7, tw / 2.4);
        const d = `M${-tw / 2 + r},${-th / 2} h${tw - 2 * r} a${r},${r} 0 0 1 ${r},${r} v${th - 2 * r} a${r},${r} 0 0 1 ${-r},${r} h${-(tw - 2 * r)} a${r},${r} 0 0 1 ${-r},${-r} v${-(th - 2 * r)} a${r},${r} 0 0 1 ${r},${-r}z`;
        parts.push(`<g class="tooth" data-n="${n}" tabindex="0" role="button" aria-label="${n}"><circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="17" fill="transparent"/><path d="${d}" transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${rot.toFixed(1)})"/><text x="${lx.toFixed(1)}" y="${(ly + 3).toFixed(1)}" text-anchor="middle">${n}</text></g>`);
      });
    };
    arch(true); arch(false);
    parts.push(`<text x="260" y="228" text-anchor="middle" style="font:600 11px var(--font-d);letter-spacing:.2em;fill:var(--muted)" id="jawU"></text>`);
    parts.push(`<text x="260" y="250" text-anchor="middle" style="font:600 11px var(--font-d);letter-spacing:.2em;fill:var(--muted)" id="jawL"></text>`);
    svg.innerHTML = parts.join('');
    svg.querySelectorAll('.tooth').forEach(g => {
      const pick = () => { tooth = +g.dataset.n; svg.querySelectorAll('.tooth').forEach(x => x.classList.toggle('sel', x === g)); panel(); };
      g.addEventListener('click', pick);
      g.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); pick(); } });
    });
  }

  function panel() {
    const { t, L, ic, money, svcById, lang } = A;
    const p = document.getElementById('tmPanel');
    const type = tooth ? TYPES[lang()][(tooth % 10) - 1] : '';
    const jaw = tooth ? (tooth < 30 ? t('tm.upper') : t('tm.lower')) : '';
    let reco = '';
    if (tooth && sym) {
      const s = N.SYMPTOMS.find(x => x.id === sym);
      reco = s.reco.map(id => { const v = svcById(id); return `<a href="booking.html?service=${id}&tooth=${tooth}"><span><b>${L(v, 0)}</b><br><small>${v.from ? t('from') + ' ' : ''}${money(v.price)} · ${v.dur} ${t('min')}</small></span>${ic('arrow-right')}</a>`; }).join('');
    }
    p.innerHTML = `
      <span class="eyebrow">${tooth ? `${t('tm.tooth')} ${tooth}` : t('tm.none')}</span>
      <div class="sel-label">${tooth ? type : '—'}${tooth ? `<div style="font:500 .9rem var(--font);color:var(--muted);margin-top:6px">${jaw}</div>` : ''}</div>
      <div><div style="font-weight:700;margin-bottom:10px">${t('tm.ask')}</div>
        <div class="chips">${N.SYMPTOMS.map(s => `<button class="chip ${sym === s.id ? 'on' : ''}" data-s="${s.id}">${ic(s.icon)}${L(s)}</button>`).join('')}</div></div>
      <div><div style="font-weight:700;margin-bottom:10px">${t('tm.reco')}</div>
        <div class="reco">${reco || `<div class="empty">${tooth ? t('tm.pickSym') : t('tm.pick')}</div>`}</div></div>
      <div style="display:flex;justify-content:space-between;align-items:center;gap:10px;margin-top:auto">
        <small style="color:var(--muted)">${t('tm.note')}</small>
        ${tooth || sym ? `<button class="btn btn-ghost btn-sm" id="tmReset">${ic('rotate-ccw')}${t('tm.reset')}</button>` : ''}
      </div>`;
    p.querySelectorAll('.chip').forEach(c => c.onclick = () => { sym = c.dataset.s; panel(); });
    const r = document.getElementById('tmReset');
    if (r) r.onclick = () => { tooth = null; sym = null; document.querySelectorAll('.tooth').forEach(x => x.classList.remove('sel')); panel(); };
    A.icons();
  }

  function beforeAfter() {
    const ba = document.getElementById('ba');
    const inp = ba.querySelector('input');
    const set = v => ba.style.setProperty('--pos', v + '%');
    inp.addEventListener('input', () => set(inp.value));
    // gentle intro sweep when it scrolls into view
    if (window.gsap && window.ScrollTrigger && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
      gsap.registerPlugin(ScrollTrigger);
      const o = { v: 50 };
      gsap.timeline({ scrollTrigger: { trigger: ba, start: 'top 70%' } })
        .to(o, { v: 20, duration: .8, ease: 'power2.inOut', onUpdate: () => { set(o.v); inp.value = o.v; } })
        .to(o, { v: 75, duration: 1, ease: 'power2.inOut', onUpdate: () => { set(o.v); inp.value = o.v; } })
        .to(o, { v: 50, duration: .8, ease: 'power2.inOut', onUpdate: () => { set(o.v); inp.value = o.v; } });
    }
  }

  return {
    init() {
      A = window.APP;
      document.getElementById('heroImg').src = N.HERO_IMG;
      document.getElementById('baA').src = N.BA_IMG;
      document.getElementById('baB').src = N.BA_IMG;
      const g = document.getElementById('gallery');
      g.innerHTML = N.GALLERY.map((src, i) => `<figure class="g${i + 1}">${A.img(src)}</figure>`).join('');
      g.setAttribute('data-stagger', '');
      buildJaw();
      beforeAfter();
    },
    render() {
      const { t, L, ic, money, img, relDay, docById } = A;
      // marquee
      const mq = ['mq.1', 'mq.2', 'mq.3', 'mq.4', 'mq.5', 'mq.6'].map(k => `<span class="item">${A.TOOTH.replace('<svg', '<svg width="28" height="28" style="color:var(--accent)"')}${t(k)}</span>`).join('');
      document.getElementById('mq').innerHTML = mq + mq;
      // next free slot
      const nf = N.nextFree(N.DOCTORS.map(d => d.id), 30);
      document.getElementById('nextSlotTxt').textContent = nf ? `${relDay(nf.date)}, ${nf.time} · ${L(docById(nf.doctor), 0)}` : '—';
      if (nf) document.getElementById('nextSlot').href = `booking.html?doctor=${nf.doctor}`;
      // bento services
      const pick = ['implant', 'whitening', 'hygiene', 'aligners', 'endo'];
      document.getElementById('bento').innerHTML = pick.map((id, i) => {
        const s = A.svcById(id);
        return `<a href="booking.html?service=${id}" class="card spot svc ${i === 0 ? 'wide' : ''}">
          <div class="svc-img">${img(s.img)}</div>
          <div class="svc-top"><span class="svc-ic">${ic(s.icon)}</span><span class="svc-go">${ic('arrow-up-right')}</span></div>
          <div><h3>${L(s, 0)}</h3><p class="svc-meta" style="margin:0 0 12px">${L(s, 1)}</p>
          <div class="svc-meta"><span>${ic('wallet')}${s.from ? t('from') + ' ' : ''}${money(s.price)}</span><span>${ic('clock')}${s.dur} ${t('min')}</span>${s.popular ? `<span>${ic('flame')}${t('popular')}</span>` : ''}</div></div>
        </a>`;
      }).join('');
      // reviews
      const rv = N.REVIEWS.map(r => `<article class="card rev"><div class="stars">${'<i data-lucide="star"></i>'.repeat(r.s)}</div><p>“${L(r)}”</p>
        <div class="rev-who"><span class="avatar" style="background:${r.c}">${r.n.split(' ').map(x => x[0]).join('')}</span><span><b>${r.n}</b>NOVA Dental</span><span class="demo-badge">${t('rv.demo')}</span></div></article>`).join('');
      document.getElementById('reviews').innerHTML = rv + rv;
      document.getElementById('ctaWa').href = A.waLink(A.lang() === 'ru' ? 'Здравствуйте! Хочу записаться на консультацию.' : 'Hello! I’d like to book a consultation.');
      document.getElementById('jawU').textContent = t('tm.upper').toUpperCase();
      document.getElementById('jawL').textContent = t('tm.lower').toUpperCase();
      panel();
      A.spotlight();
    }
  };
})();
