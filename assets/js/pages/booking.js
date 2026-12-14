/* Booking wizard: service → doctor → date/time (live slots) → details → confirmation */
window.PAGE = (function () {
  const N = window.NOVA;
  let A;
  const S = { step: 0, service: null, doctor: null, date: null, time: null, resolved: null, name: '', phone: '', email: '', comment: '', remind: true, consent: false, tooth: null, plan: null, last: null };
  const STEPS = ['bk.s1', 'bk.s2', 'bk.s3', 'bk.s4'];
  const parse = (s) => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); };
  const docsFor = () => S.doctor && S.doctor !== 'any' ? [S.doctor] : N.DOCTORS.filter(d => d.services.includes(S.service)).map(d => d.id);

  function mergedSlots(date) {
    const dur = A.svcById(S.service).dur;
    const map = new Map();
    docsFor().forEach(id => N.slotsFor(id, date, dur).forEach(s => {
      const cur = map.get(s.time);
      if (!cur) map.set(s.time, { time: s.time, free: s.free, doc: s.free ? id : null });
      else if (!cur.free && s.free) map.set(s.time, { time: s.time, free: true, doc: id });
    }));
    return [...map.values()].sort((a, b) => a.time.localeCompare(b.time));
  }

  /* ---------- sidebar ---------- */
  function nav() {
    const { t, L, ic, money, fmtDate } = A;
    const el = document.getElementById('stepsNav');
    const done = [!!S.service, !!S.doctor, !!S.time, false];
    const sv = S.service && A.svcById(S.service);
    const doc = S.resolved || (S.doctor && S.doctor !== 'any' ? S.doctor : null);
    el.innerHTML = STEPS.map((k, i) => `<button data-i="${i}" class="${S.step === i ? 'cur' : ''} ${done[i] && S.step !== i ? 'done' : ''}" ${i > 0 && !done[i - 1] || S.step === 4 ? 'disabled' : ''}>
        <span class="n">${done[i] && S.step !== i ? ic('check') : i + 1}</span><span class="t">${t(k)}</span></button>`).join('') +
      `<div class="summary">
        <div><span>${t('sum.service')}</span><b>${sv ? L(sv, 0) : '—'}</b></div>
        <div><span>${t('sum.doctor')}</span><b>${doc ? L(A.docById(doc), 0) : S.doctor === 'any' ? t('bk.anyDoc') : '—'}</b></div>
        <div><span>${t('sum.when')}</span><b>${S.date && S.time ? `${fmtDate(parse(S.date))}, ${S.time}` : '—'}</b></div>
        ${S.tooth ? `<div><span>${t('bk.tooth')}</span><b>${S.tooth}</b></div>` : ''}
        <div><span>${t('sum.price')}</span><b>${sv ? (sv.from ? t('from') + ' ' : '') + money(sv.price) : '—'}</b></div>
      </div>`;
    el.querySelectorAll('button[data-i]').forEach(b => b.onclick = () => { if (!b.disabled) go(+b.dataset.i); });
  }

  function go(i) {
    S.step = i; draw();
    const main = document.getElementById('bkMain');
    if (main.getBoundingClientRect().top < 0) A.scrollTo(document.getElementById('bkTabs'));
    if (window.gsap) gsap.from(main.children, { opacity: 0, y: 20, duration: .5, stagger: .05, ease: 'power3.out', clearProps: 'all' });
  }

  /* ---------- steps ---------- */
  function step0() {
    const { t, L, ic, money } = A;
    const only = S.doctor && S.doctor !== 'any' ? A.docById(S.doctor).services : null;
    const list = N.SERVICES.filter(s => !only || only.includes(s.id));
    return `<h2>${t('bk.h1')}</h2><p>${t('bk.p1')}</p>
      <div class="pick-grid">${list.map(s => `<button class="pick ${S.service === s.id ? 'on' : ''}" data-s="${s.id}">
        <span class="top"><span class="svc-ic" style="width:44px;height:44px;border-radius:14px">${ic(s.icon)}</span>${S.service === s.id ? ic('circle-check') : ''}</span>
        <b>${L(s, 0)}</b><small>${s.from ? t('from') + ' ' : ''}${money(s.price)} · ${s.dur} ${t('min')}</small></button>`).join('')}</div>`;
  }
  function step1() {
    const { t, L, ic, relDay } = A;
    const docs = N.DOCTORS.filter(d => d.services.includes(S.service));
    const dur = A.svcById(S.service).dur;
    const any = N.nextFree(docs.map(d => d.id), dur);
    return `<h2>${t('bk.h2')}</h2><p>${t('bk.p2')}</p>
      <div class="pick-grid">
        <button class="pick ${S.doctor === 'any' ? 'on' : ''}" data-d="any"><span class="top"><span class="avatar" style="background:var(--ink);color:var(--accent)">${ic('zap')}</span></span>
          <b>${t('bk.anyDoc')}</b><small>${t('bk.anyDocD')}${any ? ` · ${relDay(any.date)} ${any.time}` : ''}</small></button>
        ${docs.map(d => { const nf = N.nextFree([d.id], dur); return `<button class="pick ${S.doctor === d.id ? 'on' : ''}" data-d="${d.id}">
          <span class="top"><span class="avatar" style="background:linear-gradient(140deg,${d.color[0]},${d.color[1]})">${L(d, 0).split(' ').map(x => x[0]).join('')}</span><span class="tag">${ic('star')}${d.rating.toFixed(1)}</span></span>
          <b>${L(d, 0)}</b><small>${L(d, 1)}</small><small style="color:var(--accent);font-weight:700">${nf ? `${t('dp.next')}: ${relDay(nf.date)} ${nf.time}` : '—'}</small></button>`; }).join('')}
      </div>`;
  }
  function step2() {
    const { t, ic } = A;
    const d0 = new Date(); d0.setHours(0, 0, 0, 0);
    const days = [];
    for (let i = 0; i < 21; i++) { const d = new Date(d0); d.setDate(d0.getDate() + i); const free = mergedSlots(d).filter(s => s.free).length; days.push({ d, free }); }
    if (!S.date || !days.find(x => N.ymd(x.d) === S.date && x.free)) { const f = days.find(x => x.free); S.date = f ? N.ymd(f.d) : null; S.time = null; }
    const slots = S.date ? mergedSlots(parse(S.date)) : [];
    return `<h2>${t('bk.h3')}</h2><p>${t('bk.p3')}</p>
      <div class="dates" data-lenis-prevent>${days.map(({ d, free }) => `<button class="date ${S.date === N.ymd(d) ? 'on' : ''}" data-date="${N.ymd(d)}" ${free ? '' : 'disabled'}>
        <small>${t('days')[d.getDay()]}</small><b>${d.getDate()}</b><small>${t('months')[d.getMonth()]}</small><span class="cnt">${free ? free : ''}</span></button>`).join('')}</div>
      ${slots.some(s => s.free) ? `<div class="slots">${slots.map(s => `<button class="slot ${S.time === s.time ? 'on' : ''}" data-t="${s.time}" data-doc="${s.doc || ''}" ${s.free ? '' : 'disabled'}>${s.time}</button>`).join('')}</div>` : `<div class="empty" style="margin-top:12px">${t('bk.noSlots')}</div>`}
      <div class="slot-legend"><span>${ic('circle')} ${t('bk.free')}</span><span style="text-decoration:line-through">09:00</span> ${t('bk.busy')}</div>`;
  }
  function step3() {
    const { t } = A;
    return `<h2>${t('bk.h4')}</h2><p>${t('bk.p4')}</p>
      <div class="form-grid">
        <label class="field"><input id="fName" autocomplete="name" placeholder=" " value="${esc(S.name)}"><span>${t('bk.name')}</span></label>
        <label class="field"><input id="fPhone" type="tel" autocomplete="tel" placeholder=" " value="${esc(S.phone)}"><span>${t('bk.phone')}</span></label>
        <label class="field full"><input id="fEmail" type="email" autocomplete="email" placeholder=" " value="${esc(S.email)}"><span>${t('bk.email')}</span></label>
        <label class="field full"><textarea id="fComment" placeholder=" ">${esc(S.comment)}</textarea><span>${t('bk.comment')}</span></label>
        <label class="check full"><input type="checkbox" id="fRemind" ${S.remind ? 'checked' : ''}>${t('bk.remind')}</label>
        <label class="check full"><input type="checkbox" id="fConsent" ${S.consent ? 'checked' : ''}>${t('bk.consent')}</label>
      </div>`;
  }
  const esc = (s) => String(s || '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

  function message(b) {
    const { L, fmtDate, money } = A, ru = A.lang() === 'ru';
    const s = A.svcById(b.service), d = A.docById(b.doctor);
    return [
      ru ? `Здравствуйте! Хочу подтвердить запись ${b.id}:` : `Hello! I’d like to confirm booking ${b.id}:`,
      `• ${L(s, 0)} (${s.from ? (ru ? 'от ' : 'from ') : ''}${money(s.price)})`,
      `• ${L(d, 0)}`,
      `• ${fmtDate(parse(b.date))}, ${b.time}`,
      b.tooth ? `• ${ru ? 'Зуб' : 'Tooth'} ${b.tooth}` : '',
      b.plan ? `• ${ru ? 'План' : 'Plan'}: ${b.plan}` : '',
      `• ${b.name}, ${b.phone}${b.email ? ', ' + b.email : ''}`,
      b.comment ? `• ${b.comment}` : '',
      b.remind ? (ru ? '• Прошу напомнить за день' : '• Please remind me a day before') : ''
    ].filter(Boolean).join('\n');
  }
  function calTimes(b) {
    const s = b.date.replace(/-/g, '') + 'T' + b.time.replace(':', '') + '00';
    const endM = N.toMin(b.time) + b.dur;
    const e = b.date.replace(/-/g, '') + 'T' + N.toTime(endM).replace(':', '') + '00';
    return [s, e];
  }
  function ics(b) {
    const [s, e] = calTimes(b), C = N.CLINIC;
    const body = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//NOVA Dental//Booking//EN', 'BEGIN:VEVENT', `UID:${b.id}@novadental`,
      `DTSTAMP:${new Date().toISOString().replace(/[-:]/g, '').split('.')[0]}Z`, `DTSTART;TZID=Europe/Podgorica:${s}`, `DTEND;TZID=Europe/Podgorica:${e}`,
      `SUMMARY:${C.name} — ${A.L(A.svcById(b.service), 0)}`, `LOCATION:${A.L(C.address)}`, `DESCRIPTION:${A.L(A.docById(b.doctor), 0)} · ${b.id}`,
      'BEGIN:VALARM', 'TRIGGER:-PT24H', 'ACTION:DISPLAY', 'DESCRIPTION:Reminder', 'END:VALARM', 'END:VEVENT', 'END:VCALENDAR'].join('\r\n');
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([body], { type: 'text/calendar' })); a.download = `nova-dental-${b.id}.ics`; a.click();
  }
  function success() {
    const { t, L, ic, fmtDate } = A, b = S.last, C = N.CLINIC;
    const [s, e] = calTimes(b);
    const g = `https://calendar.google.com/calendar/render?action=TEMPLATE&text=${encodeURIComponent(C.name + ' — ' + L(A.svcById(b.service), 0))}&dates=${s}/${e}&ctz=Europe/Podgorica&location=${encodeURIComponent(L(C.address))}&details=${encodeURIComponent(L(A.docById(b.doctor), 0) + ' · ' + b.id)}`;
    return `<div class="success"><span class="big-ic">${ic('check')}</span><h2>${t('bk.done')}</h2><p style="color:var(--muted);max-width:46ch;margin:0">${t('bk.doneP')}</p>
      <div class="ticket">
        <div><span>${t('bk.number')}</span><b>${b.id}</b></div>
        <div><span>${t('sum.service')}</span><b>${L(A.svcById(b.service), 0)}</b></div>
        <div><span>${t('sum.doctor')}</span><b>${L(A.docById(b.doctor), 0)}</b></div>
        <div><span>${t('sum.when')}</span><b>${fmtDate(parse(b.date))}, ${b.time}</b></div>
      </div>
      <div class="acts">
        <a class="btn btn-accent" href="${A.waLink(message(b))}" target="_blank" rel="noopener">${ic('message-circle')}${t('bk.sendWa')}</a>
        <a class="btn" href="${A.tgLink(message(b))}" target="_blank" rel="noopener">${ic('send')}${t('bk.sendTg')}</a>
      </div>
      <div class="acts">
        <button class="btn btn-ghost btn-sm" id="icsBtn">${ic('calendar-plus')}${t('bk.ics')}</button>
        <a class="btn btn-ghost btn-sm" href="${g}" target="_blank" rel="noopener">${ic('calendar')}${t('bk.gcal')}</a>
        <button class="btn btn-ghost btn-sm" id="againBtn">${ic('rotate-ccw')}${t('bk.another')}</button>
      </div></div>`;
  }

  function draw() {
    const { t, ic } = A;
    nav();
    const main = document.getElementById('bkMain');
    const body = [step0, step1, step2, step3, success][S.step]();
    const canNext = [!!S.service, !!S.doctor, !!S.time, true][S.step];
    main.innerHTML = body + (S.step < 4 ? `<div class="book-nav">
      ${S.step ? `<button class="btn btn-ghost" id="bBack">${ic('arrow-left')}${t('bk.back')}</button>` : '<span></span>'}
      ${S.step < 3 ? `<button class="btn" id="bNext" ${canNext ? '' : 'disabled style="opacity:.4;pointer-events:none"'}><span>${t('bk.next')}</span><span class="arr">${ic('arrow-right')}</span></button>`
        : `<button class="btn btn-accent" id="bConfirm"><span>${t('bk.confirm')}</span><span class="arr">${ic('check')}</span></button>`}
    </div>` : '');
    bind(main);
    A.icons();
  }

  function bind(main) {
    main.querySelectorAll('[data-s]').forEach(b => b.onclick = () => {
      S.service = b.dataset.s; S.time = null; S.resolved = null;
      if (S.doctor && S.doctor !== 'any' && !A.docById(S.doctor).services.includes(S.service)) S.doctor = null;
      go(S.doctor ? 2 : 1);
    });
    main.querySelectorAll('[data-d]').forEach(b => b.onclick = () => { S.doctor = b.dataset.d; S.time = null; S.resolved = null; go(2); });
    main.querySelectorAll('[data-date]').forEach(b => b.onclick = () => { S.date = b.dataset.date; S.time = null; S.resolved = null; draw(); });
    main.querySelectorAll('[data-t]').forEach(b => b.onclick = () => {
      S.time = b.dataset.t; S.resolved = b.dataset.doc; draw();
      setTimeout(() => { const n = document.getElementById('bNext'); n && n.scrollIntoView({ behavior: 'smooth', block: 'center' }); }, 50);
    });
    const bk = document.getElementById('bBack'); if (bk) bk.onclick = () => { collect(); go(S.step - 1); };
    const nx = document.getElementById('bNext'); if (nx) nx.onclick = () => go(S.step + 1);
    const cf = document.getElementById('bConfirm'); if (cf) cf.onclick = confirm;
    const ib = document.getElementById('icsBtn'); if (ib) ib.onclick = () => ics(S.last);
    const ag = document.getElementById('againBtn'); if (ag) ag.onclick = () => { Object.assign(S, { step: 0, service: null, doctor: null, date: null, time: null, resolved: null, tooth: null, plan: null }); history.replaceState(null, '', 'booking.html'); go(0); };
    const ph = document.getElementById('fPhone'); if (ph) ph.oninput = () => { ph.value = ph.value.replace(/[^\d+\s()-]/g, ''); };
  }
  function collect() {
    const v = id => { const e = document.getElementById(id); return e ? e.value.trim() : ''; };
    if (!document.getElementById('fName')) return;
    S.name = v('fName'); S.phone = v('fPhone'); S.email = v('fEmail'); S.comment = v('fComment');
    S.remind = document.getElementById('fRemind').checked; S.consent = document.getElementById('fConsent').checked;
  }
  function confirm() {
    collect();
    const ok = S.name.length > 1 && S.phone.replace(/\D/g, '').length >= 7 && S.consent;
    ['fName', 'fPhone'].forEach(id => document.getElementById(id).parentElement.classList.toggle('err', id === 'fName' ? S.name.length < 2 : S.phone.replace(/\D/g, '').length < 7));
    if (!ok) { A.toast(A.t('bk.err'), 'circle-alert'); return; }
    const b = { id: 'NV-' + Math.random().toString(36).slice(2, 6).toUpperCase(), service: S.service, doctor: S.resolved || S.doctor, date: S.date, time: S.time,
      dur: A.svcById(S.service).dur, name: S.name, phone: S.phone, email: S.email, comment: S.comment, remind: S.remind, tooth: S.tooth, plan: S.plan, status: 'pending', created: Date.now() };
    const all = N.loadBookings(); all.push(b); N.saveBookings(all);
    S.last = b; go(4); confetti();
  }

  /* tiny confetti burst (canvas) */
  function confetti() {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const c = document.createElement('canvas'); c.style.cssText = 'position:fixed;inset:0;pointer-events:none;z-index:300';
    c.width = innerWidth; c.height = innerHeight; document.body.appendChild(c);
    const x = c.getContext('2d'), cols = ['#10b294', '#7b68ee', '#ffb37a', '#5cc8ff', '#2ee6c0'];
    const P = Array.from({ length: 140 }, () => ({ x: innerWidth / 2, y: innerHeight / 2.4, vx: (Math.random() - .5) * 16, vy: Math.random() * -14 - 4, r: Math.random() * 6 + 3, c: cols[Math.floor(Math.random() * cols.length)], a: Math.random() * 6 }));
    let f = 0;
    (function tick() {
      x.clearRect(0, 0, c.width, c.height);
      P.forEach(p => { p.vy += .4; p.x += p.vx; p.y += p.vy; p.a += .1; x.save(); x.translate(p.x, p.y); x.rotate(p.a); x.fillStyle = p.c; x.fillRect(-p.r / 2, -p.r / 4, p.r, p.r / 2); x.restore(); });
      if (f++ < 120) requestAnimationFrame(tick); else c.remove();
    })();
  }

  /* ---------- my bookings ---------- */
  function mine() {
    const { t, L, ic, fmtDate } = A;
    const el = document.getElementById('bkMy');
    const all = N.loadBookings().sort((a, b) => (b.date + b.time).localeCompare(a.date + a.time));
    const now = N.ymd(new Date());
    el.innerHTML = `<h2>${t('bk.my')}</h2>` + (all.length ? `<div class="my-list">${all.map(b => {
      const past = b.date < now, st = b.status === 'cancelled' ? t('bk.cancelled') : past ? t('bk.past') : t('bk.upcoming');
      return `<div class="my-item ${b.status === 'cancelled' ? 'cancelled' : ''}">
        <div><b>${L(A.svcById(b.service), 0)}</b><div style="color:var(--muted);font-size:.9rem">${fmtDate(parse(b.date))}, ${b.time} · ${L(A.docById(b.doctor), 0)} · ${b.id}</div></div>
        <div style="display:flex;gap:8px;align-items:center"><span class="tag">${st}</span>
        ${b.status !== 'cancelled' && !past ? `<button class="btn btn-ghost btn-sm" data-cancel="${b.id}">${ic('x')}${t('bk.cancel')}</button>` : ''}</div></div>`;
    }).join('')}</div>` : `<div class="empty" style="margin-top:20px">${t('bk.myEmpty')}</div>`);
    el.querySelectorAll('[data-cancel]').forEach(btn => btn.onclick = () => {
      const all2 = N.loadBookings(); const b = all2.find(x => x.id === btn.dataset.cancel); b.status = 'cancelled'; N.saveBookings(all2);
      A.toast(t('bk.cancelOk'), 'calendar-x');
      const ru = A.lang() === 'ru';
      window.open(A.waLink(ru ? `Здравствуйте! Прошу отменить запись ${b.id} (${fmtDate(parse(b.date))}, ${b.time}).` : `Hello! Please cancel booking ${b.id} (${fmtDate(parse(b.date))}, ${b.time}).`), '_blank', 'noopener');
      mine();
    });
    A.icons();
  }

  let tab = 'new';
  function tabs() {
    document.querySelectorAll('#bkTabs button').forEach(b => b.onclick = () => {
      tab = b.dataset.tab;
      document.querySelectorAll('#bkTabs button').forEach(x => x.classList.toggle('on', x === b));
      document.getElementById('bkNew').hidden = tab !== 'new';
      document.getElementById('bkMy').hidden = tab !== 'my';
      if (tab === 'my') mine();
      window.ScrollTrigger && ScrollTrigger.refresh();
    });
  }

  return {
    init() {
      A = window.APP;
      const p = new URLSearchParams(location.search);
      if (p.get('service') && A.svcById(p.get('service'))) S.service = p.get('service');
      if (p.get('doctor') && A.docById(p.get('doctor'))) S.doctor = p.get('doctor');
      if (S.service && S.doctor && !A.docById(S.doctor).services.includes(S.service)) S.doctor = null;
      if (p.get('tooth')) { const items = p.get('tooth').split(',').slice(0, 32).map(x => { const [n, sids] = x.split('-'); const num = (n || '').replace(/\D/g, '').slice(0, 2); const names = (sids || '').split('.').map(id => window.NOVA.SYMPTOMS.find(y => y.id === id)).filter(Boolean).map(y => A.L(y).toLowerCase()); return num ? (names.length ? `${num} (${names.join(', ')})` : num) : ''; }).filter(Boolean); if (items.length) S.tooth = items.join(', '); }
      if (p.get('plan')) { S.plan = p.get('plan').split(',').map(x => { const [id, n] = x.split(':'); const s = A.svcById(id); return s ? `${A.L(s, 0)}×${+n || 1}` : ''; }).filter(Boolean).join(', '); }
      if (S.tooth) S.comment = `${A.t('bk.tooth')} ${S.tooth}`;
      if (S.plan) S.comment = (S.comment ? S.comment + '. ' : '') + `${A.t('bk.plan')}: ${S.plan}`;
      S.step = S.service ? (S.doctor ? 2 : 1) : 0;
      if (p.get('tab') === 'my') setTimeout(() => document.querySelector('#bkTabs [data-tab="my"]').click(), 0);
      tabs();
    },
    render() { collect(); draw(); if (tab === 'my') mine(); }
  };
})();
