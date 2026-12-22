/* สถานะของแต่ละหน้าอยู่ใน URL หลังเครื่องหมาย # เช่น schedule.html#doctor=krit&day=tue&branch=all
   แต่ละสถานะเทียบเท่ากับ 1 เฟรมใน Figma Prototype จึงแชร์ลิงก์และกดย้อนกลับได้ */
(() => {
  const PAGES = {
    services: { service: ['pregnancy', 'women', 'child'] },
    doctors: { doctor: ['atiwut', 'krit', 'amornthit', 'pattharaphum'] },
    schedule: {
      doctor: ['atiwut', 'krit', 'amornthit', 'pattharaphum'],
      day: ['mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun'],
      branch: ['all', 'manhattan', 'khlongluang'],
    },
    contact: { branch: ['manhattan', 'khlongluang'] },
  };
  const page = document.body.dataset.page;
  const schema = PAGES[page];

  /* ---------- เมนู ---------- */
  const burger = document.querySelector('.burger');
  const nav = document.getElementById('nav');
  const setMenu = (open) => {
    nav.classList.toggle('open', open);
    burger.setAttribute('aria-expanded', String(open));
  };
  burger.addEventListener('click', () => setMenu(!nav.classList.contains('open')));
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && nav.classList.contains('open')) { setMenu(false); burger.focus(); }
  });
  document.addEventListener('click', (e) => {
    if (!e.target.closest('.nav, .burger')) setMenu(false);
  });

  /* ---------- หน้าแรก: ลูกศรวันพาไปหน้าตารางแพทย์ ---------- */
  if (!schema) {
    document.querySelectorAll('.arrow').forEach((b) => b.addEventListener('click', () => {
      location.href = b.dataset.step === '1' ? 'schedule.html#day=tue' : 'schedule.html';
    }));
    return;
  }

  const read = () => {
    const q = new URLSearchParams(location.hash.slice(1));
    const s = {};
    for (const k in schema) s[k] = schema[k].includes(q.get(k)) ? q.get(k) : schema[k][0];
    return s;
  };
  /* ตาม Prototype: เลือกแพทย์ในหน้าตาราง = กลับไปวันจันทร์/ทุกสาขา, เลือกวันหรือสาขา = คงแพทย์เดิม */
  const next = (s, key, val) => (page === 'schedule' && key === 'doctor'
    ? { doctor: val, day: 'mon', branch: 'all' } : { ...s, [key]: val });
  const url = (s) => '#' + new URLSearchParams(s);

  const links = [...document.querySelectorAll('[data-key]')];
  const views = [...document.querySelectorAll('[data-show]')];
  const arrows = [...document.querySelectorAll('.arrow')];

  const render = () => {
    const s = read();
    links.forEach((a) => {
      const { key, val } = a.dataset;
      a.setAttribute('href', url(next(s, key, val)));
      if (s[key] === val) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current');
    });
    views.forEach((v) => {
      const [key, val] = v.dataset.show.split('=');
      v.hidden = s[key] !== val;
    });
    if (page === 'services') {
      const order = ['women', 'pregnancy', 'child'];
      const c = order.indexOf(s.service);
      document.querySelectorAll('.scard').forEach((el) => {
        const d = (order.indexOf(el.dataset.val) - c + 3) % 3;
        el.classList.toggle('is-center', d === 0);
        el.classList.toggle('is-right', d === 1);
        el.classList.toggle('is-left', d === 2);
      });
    }
    if (page === 'schedule') {
      const i = schema.day.indexOf(s.day);
      arrows.forEach((b) => { b.disabled = !schema.day[i + Number(b.dataset.step)]; });
    }
  };
  arrows.forEach((b) => b.addEventListener('click', () => {
    const s = read();
    const d = schema.day[schema.day.indexOf(s.day) + Number(b.dataset.step)];
    if (d) location.hash = url(next(s, 'day', d));
  }));

  /* ลากการ์ดแพทย์ด้วยเมาส์ (On drag ใน Prototype) ให้ผลเหมือนคลิก */
  if (page === 'schedule') {
    document.querySelectorAll('.tcard').forEach((card) => {
      card.addEventListener('pointerdown', (e) => {
        if (e.pointerType !== 'mouse' || e.button !== 0) return;
        const x = e.clientX;
        window.addEventListener('pointerup', (u) => {
          if (Math.abs(u.clientX - x) > 20) location.hash = card.getAttribute('href');
        }, { once: true });
      });
    });
  }
  window.addEventListener('hashchange', render);
  render();
})();
