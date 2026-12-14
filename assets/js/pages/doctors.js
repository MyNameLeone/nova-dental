/* Doctors page */
window.PAGE = (function () {
  const N = window.NOVA;
  let A, svc = 'all';
  const BLOB = '<svg class="blob" viewBox="0 0 200 200"><path fill="#fff" d="M47.7,-62.3C60.5,-52.1,68.6,-36,72.6,-19.1C76.6,-2.2,76.5,15.4,69.3,29.4C62.1,43.4,47.8,53.8,32.3,61.4C16.8,69,0.1,73.8,-17.1,72.3C-34.3,70.8,-52,63,-62.8,49.4C-73.6,35.8,-77.5,16.4,-75.5,-1.6C-73.5,-19.6,-65.6,-36.2,-53.2,-46.5C-40.8,-56.8,-23.9,-60.8,-6.6,-63.5C10.7,-66.2,34.9,-72.5,47.7,-62.3Z" transform="translate(100 100)"/></svg>';

  function draw() {
    const { t, L, ic, relDay } = A;
    const f = document.getElementById('docFilter');
    const used = [...new Set(N.DOCTORS.flatMap(d => d.services))];
    f.innerHTML = `<button class="chip ${svc === 'all' ? 'on' : ''}" data-s="all">${t('dp.any')}</button>` +
      used.map(id => `<button class="chip ${svc === id ? 'on' : ''}" data-s="${id}">${L(A.svcById(id), 0)}</button>`).join('');
    f.querySelectorAll('.chip').forEach(b => b.onclick = () => { svc = b.dataset.s; draw(); });

    const docs = N.DOCTORS.filter(d => svc === 'all' || d.services.includes(svc));
    const el = document.getElementById('docs');
    el.innerHTML = docs.map(d => {
      const nf = N.nextFree([d.id], 30);
      const initials = L(d, 0).split(' ').map(x => x[0]).join('');
      return `<article class="card spot doc">
        <div class="doc-ph" style="background:linear-gradient(140deg,${d.color[0]},${d.color[1]})">${BLOB}<span class="mono">${initials}</span>
          <span class="tag badge" style="background:rgba(255,255,255,.9);color:#0b1a1d">${ic('star')}${d.rating.toFixed(1)} · ${d.exp} ${t('dp.exp')}</span></div>
        <div class="doc-bd">
          <h3>${L(d, 0)}</h3>
          <b style="color:var(--accent);font-size:.9rem">${L(d, 1)}</b>
          <p>${L(d, 2)}</p>
          <div class="doc-tags">${d.services.slice(0, 4).map(id => `<span class="tag">${L(A.svcById(id), 0)}</span>`).join('')}</div>
          <div style="font-size:.82rem;color:var(--muted)">${t('dp.days')}: ${d.days.map(x => t('days')[x]).join(', ')}</div>
          <div class="doc-foot"><span class="next-free">${ic('clock')}${nf ? `${relDay(nf.date)}, ${nf.time}` : '—'}</span>
            <a href="booking.html?doctor=${d.id}${svc !== 'all' ? '&service=' + svc : ''}" class="btn btn-sm btn-accent">${t('book')}</a></div>
        </div></article>`;
    }).join('');
    A.icons(); A.spotlight(el);
    if (window.gsap) gsap.from(el.children, { opacity: 0, y: 40, duration: .7, stagger: .08, ease: 'power3.out', clearProps: 'all' });
  }
  return { init() { A = window.APP; }, render: () => draw() };
})();
