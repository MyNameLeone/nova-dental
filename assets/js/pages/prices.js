/* Prices page: searchable price list + treatment cost & installment calculator */
window.PAGE = (function () {
  const N = window.NOVA;
  let A, q = '', months = 0;
  let cart = {};
  try { cart = JSON.parse(localStorage.getItem('nova_cart') || '{}'); } catch (e) {}
  const save = () => { try { localStorage.setItem('nova_cart', JSON.stringify(cart)); } catch (e) {} };
  const OPTIONS = [0, 3, 6, 12];

  function table() {
    const { t, L, ic, money } = A;
    const el = document.getElementById('ptable');
    let html = '';
    Object.entries(N.CATS).forEach(([k, c]) => {
      const items = N.SERVICES.filter(s => s.cat === k && (!q || L(s, 0).toLowerCase().includes(q)));
      if (!items.length) return;
      html += `<div class="pcat">${ic(c.icon)}${L(c)}</div>`;
      html += items.map(s => `<div class="prow ${cart[s.id] ? 'on' : ''}">
        <span class="svc-ic ic-cell" style="width:44px;height:44px;border-radius:14px">${ic(s.icon)}</span>
        <span class="nm"><b>${L(s, 0)}</b><small>${s.dur} ${t('min')}</small></span>
        <span class="price" style="font-size:1.05rem">${s.from ? `<small>${t('from')} </small>` : ''}${money(s.price)}</span>
        <span class="qty"><button data-id="${s.id}" data-d="-1" aria-label="−">${ic('minus')}</button><b>${cart[s.id] || 0}</b><button data-id="${s.id}" data-d="1" aria-label="+">${ic('plus')}</button></span>
      </div>`).join('');
    });
    el.innerHTML = html || `<div class="empty">${t('sp.none')}</div>`;
    el.querySelectorAll('.qty button').forEach(b => b.onclick = () => {
      const id = b.dataset.id; cart[id] = Math.max(0, (cart[id] || 0) + +b.dataset.d); if (!cart[id]) delete cart[id];
      save(); table(); calc();
    });
    A.icons();
  }

  function calc() {
    const { t, L, ic, money } = A;
    const ids = Object.keys(cart);
    const total = ids.reduce((s, id) => s + A.svcById(id).price * cart[id], 0);
    const can = total >= 500;
    if (!can) months = 0;
    const el = document.getElementById('calc');
    el.innerHTML = `
      <span class="eyebrow">${t('pp.calc')}</span>
      ${ids.length ? `<ul>${ids.map(id => { const s = A.svcById(id); return `<li><span>${L(s, 0)} × ${cart[id]}</span><b>${money(s.price * cart[id])}</b></li>`; }).join('')}</ul>` : `<div class="empty">${t('pp.empty')}</div>`}
      <div><small style="color:var(--muted)">${t('pp.total')}</small><div class="total" id="tot">${money(total)}</div></div>
      <div>
        <div style="display:flex;justify-content:space-between;font-weight:700;font-size:.9rem;margin-bottom:8px"><span>${t('pp.months')}</span><span>${months ? months : t('pp.nopl')}</span></div>
        <input class="range" type="range" min="0" max="3" step="1" value="${OPTIONS.indexOf(months)}" ${can ? '' : 'disabled'} aria-label="${t('pp.months')}">
        <div style="display:flex;justify-content:space-between;font-size:.75rem;color:var(--muted)">${OPTIONS.map(o => `<span>${o || '—'}</span>`).join('')}</div>
        ${can ? '' : `<small style="color:var(--muted)">${t('pp.min')}</small>`}
      </div>
      <div class="plan"><span>${t('pp.monthly')}</span><b>${months ? money(total / months) : '—'}</b></div>
      <small style="color:var(--muted)">${t('pp.note')}</small>
      <a class="btn btn-accent" ${ids.length ? `href="booking.html?service=${ids.includes('consult') ? 'consult' : ids[0]}&plan=${encodeURIComponent(ids.map(id => id + ':' + cart[id]).join(','))}"` : 'aria-disabled="true" style="opacity:.5;pointer-events:none"'}><span>${t('pp.book')}</span><span class="arr">${ic('arrow-up-right')}</span></a>
      <div style="display:flex;gap:8px">
        <button class="btn btn-ghost btn-sm" style="flex:1" id="pPrint">${ic('printer')}${t('pp.save')}</button>
        <button class="btn btn-ghost btn-sm" style="flex:1" id="pClear">${ic('trash-2')}${t('pp.clear')}</button>
      </div>`;
    const r = el.querySelector('.range');
    r.oninput = () => { months = OPTIONS[+r.value]; calc(); };
    document.getElementById('pClear').onclick = () => { cart = {}; save(); table(); calc(); };
    document.getElementById('pPrint').onclick = () => window.print();
    let bar = document.querySelector('.mbar');
    if (!bar) { bar = document.createElement('div'); bar.className = 'mbar'; document.body.appendChild(bar); }
    bar.innerHTML = `<div><small>${t('pp.total')}${months ? ' · ' + months + '×' + money(total / months) : ''}</small><b>${money(total)}</b></div><button class="btn btn-accent btn-sm">${t('pp.calc')}${ic('arrow-down')}</button>`;
    bar.querySelector('button').onclick = () => A.scrollTo(el);
    bar.style.visibility = ids.length ? 'visible' : 'hidden';
    A.icons();
  }

  return {
    init() {
      A = window.APP;
      const s = document.getElementById('pSearch');
      let tm; s.oninput = () => { clearTimeout(tm); tm = setTimeout(() => { q = s.value.trim().toLowerCase(); table(); }, 120); };
    },
    render() { table(); calc(); }
  };
})();
