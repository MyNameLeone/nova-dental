/* Home page */
window.PAGE = (function () {
  const N = window.NOVA;
  let A, cur = null;
  const picks = new Map(); // tooth number -> Set of symptom ids
  const SYM_COLOR = { pain: '#ef4444', sens: '#38bdf8', chip: '#f59e0b', miss: '#94a3b8', color: '#c084fc', crook: '#818cf8', gum: '#f472b6', wisdom: '#22c55e' };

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
        const r = Math.min(7, tw / 2.4);
        const d = `M${-tw / 2 + r},${-th / 2} h${tw - 2 * r} a${r},${r} 0 0 1 ${r},${r} v${th - 2 * r} a${r},${r} 0 0 1 ${-r},${r} h${-(tw - 2 * r)} a${r},${r} 0 0 1 ${-r},${-r} v${-(th - 2 * r)} a${r},${r} 0 0 1 ${r},${-r}z`;
        parts.push(`<g class="tooth" data-n="${n}" tabindex="0" role="button" aria-label="${n}"><circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="17" fill="transparent"/><path d="${d}" transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${rot.toFixed(1)})"/><text x="${x.toFixed(1)}" y="${(y + 3).toFixed(1)}" text-anchor="middle">${n}</text></g>`);
      });
    };
    arch(true); arch(false);
    parts.push(`<text x="260" y="228" text-anchor="middle" style="font:600 11px var(--font-d);letter-spacing:.2em;fill:var(--muted)" id="jawU"></text>`);
    parts.push(`<text x="260" y="250" text-anchor="middle" style="font:600 11px var(--font-d);letter-spacing:.2em;fill:var(--muted)" id="jawL"></text>`);
    parts.push('<g class="tm-side"><text x="6" y="18" text-anchor="start" class="sd" id="jawR"></text><text x="6" y="34" text-anchor="start" class="sd2" id="jawR2"></text><text x="514" y="18" text-anchor="end" class="sd" id="jawLft"></text><text x="514" y="34" text-anchor="end" class="sd2" id="jawLft2"></text></g>');
    svg.innerHTML = parts.join('');
    svg.querySelectorAll('.tooth').forEach(g => {
      const pick = () => { toggleTooth(+g.dataset.n); panel(); };
      g.addEventListener('click', pick);
      g.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); pick(); } });
    });
  }

  function toggleTooth(n) {
    if (!picks.has(n)) { picks.set(n, new Set()); cur = n; }
    else if (cur === n) { picks.delete(n); cur = picks.size ? [...picks.keys()].pop() : null; }
    else cur = n;
  }

  function paintTeeth() {
    const svg = document.getElementById('jaw');
    let defs = svg.querySelector('defs');
    if (!defs) { defs = document.createElementNS('http://www.w3.org/2000/svg', 'defs'); svg.prepend(defs); }
    document.querySelectorAll('#jaw .tooth').forEach(g => {
      const n = +g.dataset.n, set = picks.get(n), ids = set ? [...set] : [];
      g.classList.toggle('sel', picks.has(n));
      g.classList.toggle('cur', n === cur);
      g.classList.toggle('has', ids.length > 0);
      let def = defs.querySelector('#tg' + n);
      if (ids.length > 1) {
        // striped fill: one band per symptom
        if (!def) { def = document.createElementNS('http://www.w3.org/2000/svg', 'linearGradient'); def.id = 'tg' + n; def.setAttribute('x2', '1'); def.setAttribute('y2', '1'); defs.appendChild(def); }
        def.innerHTML = ids.map((id, i) => `<stop offset="${i / ids.length}" stop-color="${SYM_COLOR[id]}"/><stop offset="${(i + 1) / ids.length}" stop-color="${SYM_COLOR[id]}"/>`).join('');
        g.style.setProperty('--tc', `url(#tg${n})`); g.style.setProperty('--ts', SYM_COLOR[ids[0]]);
      } else if (ids.length) { if (def) def.remove(); g.style.setProperty('--tc', SYM_COLOR[ids[0]]); g.style.setProperty('--ts', SYM_COLOR[ids[0]]); }
      else { if (def) def.remove(); g.style.removeProperty('--tc'); g.style.removeProperty('--ts'); }
      g.setAttribute('aria-pressed', picks.has(n) ? 'true' : 'false');
    });
  }

  function panel() {
    paintTeeth();
    const { t, L, ic, money, svcById, lang } = A;
    const p = document.getElementById('tmPanel');
    const symOf = id => N.SYMPTOMS.find(x => x.id === id);
    const type = cur ? TYPES[lang()][(cur % 10) - 1] : '';
    const jaw = cur ? (cur < 30 ? t('tm.upper') : t('tm.lower')) : '';
    const curSym = cur ? picks.get(cur) : new Set();
    // aggregate recommendations across all teeth with a symptom
    const marked = [...picks].filter(([, v]) => v.size);
    const bySvc = new Map();
    marked.forEach(([n, set]) => set.forEach(sid => symOf(sid).reco.forEach(id => { if (!bySvc.has(id)) bySvc.set(id, []); if (!bySvc.get(id).includes(n)) bySvc.get(id).push(n); })));
    const teethParam = marked.map(([n, set]) => `${n}-${[...set].join('.')}`).join(',');
    const reco = [...bySvc].map(([id, teeth]) => { const v = svcById(id); return `<a href="booking.html?service=${id}&tooth=${teethParam}"><span><b>${L(v, 0)}</b><br><small>${v.from ? t('from') + ' ' : ''}${money(v.price)} · ${v.dur} ${t('min')} · ${teeth.length > 1 ? t('tm.teeth') : t('tm.tooth')} ${teeth.join(', ')}</small></span>${ic('arrow-right')}</a>`; }).join('');
    const list = [...picks].map(([n, set]) => { const ids = [...set]; return `<span class="tm-pick ${n === cur ? 'on' : ''}" data-n="${n}" role="button" tabindex="0" style="--tc:${ids.length ? SYM_COLOR[ids[0]] : 'var(--line)'}">${ids.length ? ids.map(id => `<i class="dot" style="--tc:${SYM_COLOR[id]}"></i>`).join('') : '<i class="dot"></i>'}<b>${n}</b>${ids.length ? `<span class="nm">${ids.map(id => L(symOf(id))).join(', ')}</span>` : `<span class="nm muted">${t('tm.noSym')}</span>`}<button class="x" data-del="${n}" aria-label="${t('tm.remove')} ${n}">${ic('x')}</button></span>`; }).join('');
    p.innerHTML = `
      <span class="eyebrow">${cur ? `${t('tm.tooth')} ${cur}` : t('tm.none')}</span>
      <div class="sel-label">${cur ? type : '—'}${cur ? `<div style="font:500 .9rem var(--font);color:var(--muted);margin-top:6px">${jaw}</div>` : ''}</div>
      ${picks.size ? `<div><div style="font-weight:700;margin-bottom:10px">${t('tm.picked')} · ${picks.size}</div><div class="tm-picks">${list}</div><small class="tm-hint">${t('tm.addMore')}</small></div>` : ''}
      <div><div style="font-weight:700;margin-bottom:10px">${cur ? `${t('tm.askTooth')} ${cur}?` : t('tm.ask')}${cur ? ` <span style="font-weight:500;color:var(--muted);font-size:.85rem">${t('tm.multi')}</span>` : ''}</div>
        <div class="chips">${N.SYMPTOMS.map(s => `<button class="chip ${curSym.has(s.id) ? 'on' : ''}" aria-pressed="${curSym.has(s.id)}" data-s="${s.id}" style="--tc:${SYM_COLOR[s.id]}" ${cur ? '' : 'disabled'}><i class="dot"></i>${ic(s.icon)}${L(s)}</button>`).join('')}</div></div>
      <div><div style="font-weight:700;margin-bottom:10px">${t('tm.reco')}</div>
        <div class="reco">${reco || `<div class="empty">${picks.size ? t('tm.pickSym') : t('tm.pick')}</div>`}</div></div>
      <div class="tm-foot">
        <small style="color:var(--muted)">${t('tm.note')}</small>
        ${picks.size ? `<button class="btn btn-ghost btn-sm" id="tmReset">${ic('rotate-ccw')}${t('tm.reset')}</button>` : ''}
      </div>
      <div class="tm-more" aria-hidden="true"><button type="button" tabindex="-1">${ic('chevrons-down')}${t('tm.scroll')}</button></div>`;
    p.querySelectorAll('.chips .chip').forEach(c => c.onclick = () => { if (!cur) return; const set = picks.get(cur); set.has(c.dataset.s) ? set.delete(c.dataset.s) : set.add(c.dataset.s); panel(); });
    p.querySelectorAll('.tm-pick').forEach(el => {
      const go = () => { cur = +el.dataset.n; panel(); };
      el.onclick = e => { if (e.target.closest('.x')) return; go(); };
      el.onkeydown = e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); go(); } };
    });
    p.querySelectorAll('[data-del]').forEach(b => b.onclick = e => { e.stopPropagation(); const n = +b.dataset.del; picks.delete(n); if (cur === n) cur = picks.size ? [...picks.keys()].pop() : null; panel(); });
    const r = document.getElementById('tmReset');
    if (r) r.onclick = () => { picks.clear(); cur = null; panel(); };
    A.icons();
    scrollHint();
  }

  function scrollHint() {
    const p = document.getElementById('tmPanel');
    const upd = () => p.classList.toggle('can-scroll', p.scrollHeight - p.scrollTop - p.clientHeight > 12);
    if (!p.dataset.hint) {
      p.dataset.hint = 1;
      p.addEventListener('scroll', upd, { passive: true });
      window.addEventListener('resize', upd);
      p.addEventListener('click', e => { if (e.target.closest('.tm-more button')) p.scrollBy({ top: p.clientHeight * 0.6, behavior: 'smooth' }); });
    }
    requestAnimationFrame(upd);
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
      document.getElementById('jawR').textContent = '← ' + t('tm.right').toUpperCase();
      document.getElementById('jawLft').textContent = t('tm.left').toUpperCase() + ' →';
      document.getElementById('jawR2').textContent = t('tm.side');
      document.getElementById('jawLft2').textContent = t('tm.side');
      panel();
      A.spotlight();
    }
  };
})();
