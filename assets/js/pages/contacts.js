/* Contacts page */
window.PAGE = (function () {
  const N = window.NOVA;
  let A;
  function info() {
    const { t, L, ic, openStatus } = A, C = N.CLINIC, st = openStatus(), today = new Date().getDay();
    const route = `https://www.google.com/maps/dir/?api=1&destination=${C.map.lat},${C.map.lon}`;
    document.getElementById('cInfo').innerHTML = `
      <span class="open-now ${st.open ? 'is-open' : ''}"><span class="dot"></span>${st.text}</span>
      <div class="c-line"><span class="ic">${ic('map-pin')}</span><div><small>${t('cp.addr')}</small><b>${L(C.address)}</b></div></div>
      <div class="c-line"><span class="ic">${ic('phone')}</span><div><small>${t('cp.phone')}</small><b><a href="tel:${C.phoneRaw}">${C.phone}</a></b>
        <button class="tag" style="margin-left:8px" data-copy="${C.phone}">${ic('copy')}</button></div></div>
      <div class="c-line"><span class="ic">${ic('mail')}</span><div><small>${t('cp.mail')}</small><b><a href="mailto:${C.email}">${C.email}</a></b>
        <button class="tag" style="margin-left:8px" data-copy="${C.email}">${ic('copy')}</button></div></div>
      <div class="c-line"><span class="ic">${ic('clock')}</span><div style="flex:1"><small>${t('ft.hours')}</small>
        <div class="hours">${[1, 2, 3, 4, 5, 6, 0].map(d => { const h = C.hours[d]; return `<div class="${d === today ? 'today' : ''}"><span>${t('daysFull')[d]}</span><span>${h ? `${h[0]}:00 – ${h[1]}:00` : t('dayoff')}</span></div>`; }).join('')}</div></div></div>
      <div style="display:flex;gap:10px;flex-wrap:wrap">
        <a class="btn btn-accent btn-sm" href="${route}" target="_blank" rel="noopener">${ic('navigation')}${t('cp.route')}</a>
        <a class="btn btn-ghost btn-sm" href="${A.waLink('')}" target="_blank" rel="noopener">${ic('message-circle')}WhatsApp</a>
        <a class="btn btn-ghost btn-sm" href="https://t.me/${C.telegram}" target="_blank" rel="noopener">${ic('send')}Telegram</a>
      </div>`;
    document.querySelectorAll('[data-copy]').forEach(b => b.onclick = () => { navigator.clipboard && navigator.clipboard.writeText(b.dataset.copy); A.toast(t('cp.copied'), 'copy-check'); });
  }
  function faq() {
    const { L, ic } = A;
    document.getElementById('faq').innerHTML = N.FAQ.map((f, i) => `<details ${i === 0 ? 'open' : ''}><summary>${L(f, 0)}${ic('plus')}</summary><p>${L(f, 1)}</p></details>`).join('');
    document.querySelectorAll('.faq details').forEach(d => d.addEventListener('toggle', () => window.ScrollTrigger && ScrollTrigger.refresh()));
  }
  return {
    init() {
      A = window.APP;
      const { lat, lon } = N.CLINIC.map, dx = 0.012, dy = 0.007;
      document.getElementById('map').innerHTML = `<iframe title="Map" loading="lazy" src="https://www.openstreetmap.org/export/embed.html?bbox=${lon - dx}%2C${lat - dy}%2C${lon + dx}%2C${lat + dy}&layer=mapnik&marker=${lat}%2C${lon}"></iframe>`;
      document.getElementById('qForm').addEventListener('submit', e => {
        e.preventDefault();
        const n = document.getElementById('qName').value.trim(), p = document.getElementById('qPhone').value.trim(), m = document.getElementById('qMsg').value.trim();
        if (!n || !m) { A.toast(A.t('bk.err'), 'circle-alert'); return; }
        window.open(A.waLink(`${n}${p ? ' (' + p + ')' : ''}:\n${m}`), '_blank', 'noopener');
      });
    },
    render() { info(); faq(); A.icons(); }
  };
})();
