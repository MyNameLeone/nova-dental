/* =========================================================
   NOVA Dental — content & scheduling data
   Edit this file to change services, prices, doctors, contacts.
   ========================================================= */
(function () {
  const px = (id, w = 1200) => `https://images.pexels.com/photos/${id}/pexels-photo-${id}.jpeg?auto=compress&cs=tinysrgb&w=${w}`;

  const CLINIC = {
    name: 'NOVA Dental',
    phone: '+382 20 000 000',          // ← замените на реальный номер
    phoneRaw: '+38220000000',
    whatsapp: '38267000000',          // номер WhatsApp без +
    telegram: 'novadental',           // username в Telegram
    email: 'hello@novadental.me',
    address: { ru: 'Подгорица, ул. Примерная, 10', en: '10 Example St, Podgorica' },
    map: { lat: 42.4411, lon: 19.2636 },
    // 0 = Sunday ... 6 = Saturday; [open, close] in hours
    hours: { 1: [9, 20], 2: [9, 20], 3: [9, 20], 4: [9, 20], 5: [9, 20], 6: [10, 16], 0: null },
    slotMinutes: 30,
    currency: '€',
    announce: {
      ru: ['−20% на гигиену AirFlow до конца декабря', 'Бесплатная 3D-диагностика при плане лечения', 'Рассрочка 0% до 12 месяцев', 'Говорим на русском, английском и черногорском'],
      en: ['−20% off AirFlow hygiene until end of December', 'Free 3D scan with any treatment plan', '0% installments up to 12 months', 'We speak Russian, English and Montenegrin']
    }
  };

  const CATS = {
    diag: { ru: 'Диагностика', en: 'Diagnostics', icon: 'scan-line' },
    therapy: { ru: 'Лечение', en: 'Treatment', icon: 'stethoscope' },
    aesthetic: { ru: 'Эстетика', en: 'Aesthetics', icon: 'sparkles' },
    surgery: { ru: 'Хирургия и импланты', en: 'Surgery & implants', icon: 'syringe' },
    ortho: { ru: 'Ортодонтия', en: 'Orthodontics', icon: 'smile' },
    kids: { ru: 'Детям', en: 'Kids', icon: 'baby' }
  };

  const SERVICES = [
    { id: 'consult', cat: 'diag', icon: 'scan-line', price: 30, dur: 30, img: px(3952127),
      ru: ['Консультация и 3D-диагностика', 'Осмотр, КТ-снимок и цифровой план лечения, который вы увидите на экране в 3D.'],
      en: ['Consultation & 3D scan', 'Exam, CBCT scan and a digital treatment plan you can see on screen in 3D.'] },
    { id: 'hygiene', cat: 'therapy', icon: 'droplets', price: 60, dur: 60, img: px(3845766), popular: true,
      ru: ['Гигиена AirFlow', 'Ультразвук, AirFlow, полировка и фторирование. Без боли — за 60 минут.'],
      en: ['AirFlow hygiene', 'Ultrasonic scaling, AirFlow, polishing and fluoride. Painless, in 60 minutes.'] },
    { id: 'filling', cat: 'therapy', icon: 'shield-check', price: 55, dur: 60, from: true, img: px(3779706),
      ru: ['Лечение кариеса', 'Светоотверждаемые пломбы под микроскопом, точное восстановление формы зуба.'],
      en: ['Cavity treatment', 'Light-cured fillings under a microscope with precise anatomy restoration.'] },
    { id: 'endo', cat: 'therapy', icon: 'microscope', price: 180, dur: 90, from: true, img: px(3946835),
      ru: ['Лечение каналов', 'Эндодонтия под микроскопом Zeiss — сохраняем зубы, которые другие удаляют.'],
      en: ['Root canal therapy', 'Endodontics under a Zeiss microscope — we save teeth others would extract.'] },
    { id: 'whitening', cat: 'aesthetic', icon: 'sparkles', price: 250, dur: 90, img: px(6627519), popular: true,
      ru: ['Отбеливание ZOOM 4', 'До 8 тонов светлее за один визит. Безопасно для эмали.'],
      en: ['ZOOM 4 whitening', 'Up to 8 shades lighter in one visit. Enamel-safe.'] },
    { id: 'veneers', cat: 'aesthetic', icon: 'gem', price: 450, dur: 90, from: true, img: px(14458274),
      ru: ['Виниры E.max', 'Цифровой дизайн улыбки: примерьте новую улыбку до начала лечения.'],
      en: ['E.max veneers', 'Digital Smile Design: try your new smile on before treatment starts.'] },
    { id: 'crown', cat: 'aesthetic', icon: 'crown', price: 350, dur: 60, img: px(3779711),
      ru: ['Коронка из циркония', 'Фрезеровка в собственной CAD/CAM-лаборатории за 1 день.'],
      en: ['Zirconia crown', 'Milled in our in-house CAD/CAM lab in one day.'] },
    { id: 'implant', cat: 'surgery', icon: 'bolt', price: 850, dur: 120, from: true, img: px(4269940), popular: true,
      ru: ['Имплантация Straumann', 'Навигационные шаблоны, пожизненная гарантия на имплант.'],
      en: ['Straumann implants', 'Guided surgery templates and a lifetime implant warranty.'] },
    { id: 'extraction', cat: 'surgery', icon: 'syringe', price: 70, dur: 45, from: true, img: px(3881417),
      ru: ['Удаление зуба', 'Атравматичное удаление, включая зубы мудрости, под щадящей анестезией.'],
      en: ['Tooth extraction', 'Atraumatic extraction incl. wisdom teeth under gentle anesthesia.'] },
    { id: 'aligners', cat: 'ortho', icon: 'smile', price: 2500, dur: 45, from: true, img: px(3845553),
      ru: ['Элайнеры', 'Невидимое выравнивание зубов. 3D-прогноз результата на первой консультации.'],
      en: ['Clear aligners', 'Invisible teeth straightening. 3D result preview at the first visit.'] },
    { id: 'braces', cat: 'ortho', icon: 'align-center-horizontal', price: 1800, dur: 60, from: true, img: px(14458273),
      ru: ['Брекет-системы', 'Керамические и сапфировые брекеты, самолигирующие системы.'],
      en: ['Braces', 'Ceramic and sapphire braces, self-ligating systems.'] },
    { id: 'kids', cat: 'kids', icon: 'baby', price: 35, dur: 40, img: px(8669945),
      ru: ['Детская стоматология', 'Адаптационный визит, мультики на потолке и лечение без стресса.'],
      en: ["Kids' dentistry", 'Adaptation visit, cartoons on the ceiling and stress-free care.'] }
  ];

  // Doctors — replace names/photos with your real team. Avatars are generated (no stock faces posing as real doctors).
  const DOCTORS = [
    { id: 'd1', color: ['#10b294', '#0a7d68'], exp: 14, rating: 4.9, days: [1, 2, 3, 4, 5], services: ['consult', 'filling', 'endo', 'hygiene', 'crown'],
      ru: ['Анна Петрович', 'Терапевт, эндодонтист', 'Лечит каналы под микроскопом. Спасла более 3 000 зубов.'],
      en: ['Anna Petrović', 'Dentist, endodontist', 'Microscope root canals. Saved more than 3,000 teeth.'] },
    { id: 'd2', color: ['#7b68ee', '#4b3bc4'], exp: 18, rating: 5.0, days: [1, 3, 5, 6], services: ['consult', 'implant', 'extraction', 'crown'],
      ru: ['Марко Вуйович', 'Хирург-имплантолог', 'Сертифицирован Straumann. Более 2 500 установленных имплантов.'],
      en: ['Marko Vujović', 'Oral surgeon, implantologist', 'Straumann-certified. Over 2,500 implants placed.'] },
    { id: 'd3', color: ['#ff8a5b', '#e0592a'], exp: 11, rating: 4.9, days: [2, 4, 6], services: ['consult', 'aligners', 'braces', 'veneers', 'whitening'],
      ru: ['Елена Соколова', 'Ортодонт, эстетист', 'Цифровой дизайн улыбки, элайнеры и виниры.'],
      en: ['Elena Sokolova', 'Orthodontist, aesthetics', 'Digital smile design, aligners and veneers.'] },
    { id: 'd4', color: ['#2aa7e6', '#1673b8'], exp: 9, rating: 5.0, days: [1, 2, 3, 4, 5], services: ['kids', 'consult', 'hygiene', 'filling', 'whitening'],
      ru: ['Никола Йованович', 'Детский стоматолог', 'Дети уходят от него с улыбкой и наклейкой.'],
      en: ['Nikola Jovanović', "Kids' dentist", 'Kids leave his chair smiling — with a sticker.'] }
  ];

  // Sample reviews — placeholders, replace with real patient reviews before launch.
  const REVIEWS = [
    { n: 'Ирина К.', c: '#10b294', s: 5, ru: 'Боялась стоматологов с детства. Здесь впервые уснула в кресле во время гигиены 😅', en: 'I’ve been afraid of dentists since childhood. Here I actually dozed off during hygiene 😅' },
    { n: 'Alex M.', c: '#7b68ee', s: 5, ru: 'Записался онлайн за минуту, всё по времени, план лечения показали в 3D.', en: 'Booked online in a minute, everything on time, they showed my treatment plan in 3D.' },
    { n: 'Мария Д.', c: '#ff8a5b', s: 5, ru: 'Сделали виниры — до сих пор не могу перестать улыбаться в зеркало.', en: 'Got veneers — still can’t stop smiling in the mirror.' },
    { n: 'Stefan V.', c: '#2aa7e6', s: 5, ru: 'Имплант поставили без боли, на следующий день был на работе.', en: 'Implant placed painlessly, I was back at work the next day.' },
    { n: 'Ольга Т.', c: '#e0592a', s: 5, ru: 'Сын теперь сам просится к «доктору Никола». Это магия.', en: 'My son now asks to visit “Dr. Nikola” himself. That’s magic.' },
    { n: 'Daniel R.', c: '#0a7d68', s: 5, ru: 'Прозрачные цены, калькулятор на сайте совпал с итоговым счётом.', en: 'Transparent pricing — the website calculator matched my final bill.' }
  ];

  const FAQ = [
    { ru: ['Больно ли лечить зубы у вас?', 'Мы используем компьютерную анестезию и аппликационный гель перед уколом — большинство пациентов не чувствуют ничего, кроме лёгкого давления.'],
      en: ['Does treatment hurt?', 'We use computer-controlled anesthesia and numbing gel before the injection — most patients feel nothing but light pressure.'] },
    { ru: ['Можно ли оплатить в рассрочку?', 'Да, 0% до 12 месяцев на лечение от 500 €. Рассчитайте платёж в калькуляторе на странице «Цены».'],
      en: ['Can I pay in installments?', 'Yes, 0% for up to 12 months on treatment from €500. Estimate your payment in the calculator on the Prices page.'] },
    { ru: ['Как быстро я получу план лечения?', 'В день консультации: КТ, фото и цифровой план с ценами вы получите на почту.'],
      en: ['How fast do I get a treatment plan?', 'On the day of your consultation: CBCT, photos and a priced digital plan are sent to your email.'] },
    { ru: ['Есть ли гарантия?', 'Пожизненная гарантия на импланты Straumann, 5 лет на коронки и виниры, 2 года на пломбы.'],
      en: ['Do you offer a warranty?', 'Lifetime warranty on Straumann implants, 5 years on crowns and veneers, 2 years on fillings.'] },
    { ru: ['Как отменить или перенести запись?', 'На странице «Запись» → вкладка «Мои записи». Или просто напишите нам в WhatsApp/Telegram.'],
      en: ['How do I cancel or reschedule?', 'On the Booking page → “My bookings” tab. Or just message us on WhatsApp/Telegram.'] }
  ];

  // Tooth map knowledge: symptom → recommended services
  const SYMPTOMS = [
    { id: 'pain', icon: 'zap', ru: 'Болит', en: 'Pain', reco: ['consult', 'endo', 'filling'] },
    { id: 'sens', icon: 'snowflake', ru: 'Чувствительность', en: 'Sensitivity', reco: ['consult', 'filling', 'hygiene'] },
    { id: 'chip', icon: 'triangle-alert', ru: 'Скол / трещина', en: 'Chip / crack', reco: ['filling', 'crown', 'veneers'] },
    { id: 'miss', icon: 'circle-dashed', ru: 'Нет зуба', en: 'Missing tooth', reco: ['consult', 'implant', 'crown'] },
    { id: 'color', icon: 'palette', ru: 'Потемнел', en: 'Discolored', reco: ['whitening', 'veneers', 'hygiene'] },
    { id: 'crook', icon: 'move-horizontal', ru: 'Неровный', en: 'Crooked', reco: ['aligners', 'braces', 'consult'] },
    { id: 'gum', icon: 'droplet', ru: 'Кровоточит десна', en: 'Bleeding gum', reco: ['hygiene', 'consult'] },
    { id: 'wisdom', icon: 'triangle', ru: 'Зуб мудрости', en: 'Wisdom tooth', reco: ['consult', 'extraction'] }
  ];

  const GALLERY = [px(3845806, 1400), px(8669944, 1000), px(3952136, 900), px(3881309, 1400)];
  const HERO_IMG = px(3845810, 1400);
  const BA_IMG = px(3845553, 1600);

  /* ---------------- scheduling ---------------- */
  const LS_BOOK = 'nova_bookings_v1';
  const loadBookings = () => { try { return JSON.parse(localStorage.getItem(LS_BOOK)) || []; } catch (e) { return []; } };
  const saveBookings = (b) => { try { localStorage.setItem(LS_BOOK, JSON.stringify(b)); } catch (e) {} };

  // deterministic pseudo-random "already booked" slots so the schedule looks real
  function hash(str) { let h = 2166136261; for (let i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); } return (h >>> 0) / 4294967295; }
  const pad = (n) => String(n).padStart(2, '0');
  const ymd = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
  const toMin = (t) => { const [h, m] = t.split(':').map(Number); return h * 60 + m; };
  const toTime = (m) => `${pad(Math.floor(m / 60))}:${pad(m % 60)}`;

  function doctorWorks(doc, date) { return doc.days.includes(date.getDay()) && !!CLINIC.hours[date.getDay()]; }

  function slotsFor(docId, date, dur) {
    const doc = DOCTORS.find(d => d.id === docId);
    if (!doc || !doctorWorks(doc, date)) return [];
    const [o, c] = CLINIC.hours[date.getDay()];
    const step = CLINIC.slotMinutes, key = ymd(date);
    const mine = loadBookings().filter(b => b.doctor === docId && b.date === key && b.status !== 'cancelled');
    const now = new Date();
    const out = [];
    for (let m = o * 60; m + dur <= c * 60; m += step) {
      let busy = hash(docId + key + m) < 0.38;
      if (mine.some(b => m < toMin(b.time) + b.dur && toMin(b.time) < m + dur)) busy = true;
      if (key === ymd(now) && m <= now.getHours() * 60 + now.getMinutes() + 60) busy = true;
      out.push({ time: toTime(m), free: !busy });
    }
    return out;
  }

  function nextFree(docIds, dur = 30, days = 21) {
    const d0 = new Date(); d0.setHours(0, 0, 0, 0);
    for (let i = 0; i < days; i++) {
      const d = new Date(d0); d.setDate(d0.getDate() + i);
      let best = null;
      for (const id of docIds) {
        const s = slotsFor(id, d, dur).find(x => x.free);
        if (s && (!best || s.time < best.time)) best = { doctor: id, time: s.time, date: d };
      }
      if (best) return best;
    }
    return null;
  }

  window.NOVA = { CLINIC, CATS, SERVICES, DOCTORS, REVIEWS, FAQ, SYMPTOMS, GALLERY, HERO_IMG, BA_IMG, px,
    slotsFor, nextFree, loadBookings, saveBookings, ymd, toMin, toTime, doctorWorks };
})();
