(() => {
  const config = window.SITE_CONFIG || {};
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const $ = (s) => document.querySelector(s);

  // Teks PORTFOLIO selalu pas selebar halaman
  const giant = $('#giant');
  const fit = () => {
    if (!giant) return;
    giant.style.fontSize = '100px';
    giant.style.fontSize = (100 * giant.parentElement.clientWidth / giant.getBoundingClientRect().width) + 'px';
  };
  fit();
  addEventListener('resize', fit);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(fit);

  // Video latar: selalu diputar dan diulang, dipulihkan otomatis jika berhenti
  const video = $('.hero-video');
  if (video) {
    video.muted = true; video.defaultMuted = true; video.loop = true; video.playsInline = true;
    const go = () => { if (video.paused || video.ended) { const p = video.play(); if (p && p.catch) p.catch(() => {}); } };
    go();
    ['pause', 'suspend', 'stalled', 'canplay', 'loadeddata'].forEach((ev) => video.addEventListener(ev, go));
    video.addEventListener('ended', () => { video.currentTime = 0; go(); });
    document.addEventListener('visibilitychange', go);
    addEventListener('pageshow', go);
    ['pointerdown', 'touchstart', 'keydown', 'scroll'].forEach((ev) => addEventListener(ev, go, { passive: true }));
    setInterval(go, 2000);
  }

  const year = $('#current-year');
  if (year) year.textContent = String(new Date().getFullYear());

  // Kontak dari site-config.js
  const rows = $('#contact-rows');
  const cta = $('#cta-link');
  const safe = (u) => { try { const x = new URL(u); return /^https?:$/.test(x.protocol) ? x.href : null; } catch (_) { return null; } };
  const nodes = [];
  const row = (icon, text, href) => {
    const li = document.createElement('li');
    li.innerHTML = `<span class="ic">${icon}</span>`;
    const el = document.createElement(href ? 'a' : 'span');
    el.textContent = text;
    if (href) { el.href = href; if (!href.startsWith('mailto:')) { el.target = '_blank'; el.rel = 'noopener noreferrer'; } }
    li.append(el);
    nodes.push(li);
  };
  const mail = (config.contactEmail || '').trim();
  if (/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(mail)) {
    row('✉︎', mail, 'mailto:' + mail);
    if (cta) { cta.href = 'mailto:' + mail + '?subject=' + encodeURIComponent('Diskusi proyek bersama Prabu'); cta.removeAttribute('target'); cta.removeAttribute('rel'); }
  }
  [['GitHub', config.githubUrl], ['Instagram', config.instagramUrl], ['LinkedIn', config.linkedinUrl]].forEach(([l, u]) => { const h = u && safe(u); if (h) row('↗', l, h); });
  if (rows && nodes.length) rows.prepend(...nodes);

  // Grafik dan angka tegangan yang hidup
  const H = [28, 46, 38, 66, 54, 78, 62, 86, 70, 92, 80];
  const bars = $('.bars');
  if (bars) H.forEach((h) => { const i = document.createElement('i'); i.style.height = h + '%'; bars.append(i); });
  const volt = $('.voltage');
  if (volt && bars && !reduce) {
    let v = 12.6;
    setInterval(() => {
      if (document.hidden) return;
      v = Math.min(12.8, Math.max(12.4, v + (Math.random() - 0.5) * 0.14));
      volt.firstChild.nodeValue = v.toFixed(1);
      H.shift(); H.push(28 + ((v - 12.4) / 0.4) * 64);
      [...bars.children].forEach((b, i) => { b.style.height = H[i].toFixed(0) + '%'; });
    }, 1600);
  }

  // Muncul halus saat di-scroll
  if ('IntersectionObserver' in window && !reduce) {
    const targets = document.querySelectorAll('.proj, .col, .contact > *');
    targets.forEach((t) => t.classList.add('will-reveal'));
    const io = new IntersectionObserver((es, o) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('is-visible'); o.unobserve(e.target); } }), { threshold: 0.12 });
    targets.forEach((t) => io.observe(t));
  }
})();

// ===== Gerakan tambahan: huruf nama, hitung angka, parallax, sorotan, garis judul =====
(() => {
  const root = document.documentElement;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fine = matchMedia('(hover: hover) and (pointer: fine)').matches;
  root.classList.add('js');

  const h1 = document.querySelector('.hero h1');
  if (h1 && !reduce) {
    const t = h1.textContent.trim();
    h1.setAttribute('aria-label', t);
    h1.textContent = '';
    [...t].forEach((ch, i) => {
      const s = document.createElement('span');
      s.className = 'l'; s.style.setProperty('--i', i); s.setAttribute('aria-hidden', 'true'); s.textContent = ch;
      h1.append(s);
    });
  }

  document.querySelectorAll('.stats b').forEach((b) => {
    const end = parseInt(b.textContent, 10);
    if (reduce || !end) return;
    const t0 = performance.now() + 800;
    b.textContent = '00';
    const step = (t) => {
      const p = Math.min(1, Math.max(0, (t - t0) / 1300));
      b.textContent = String(Math.round(end * (1 - Math.pow(1 - p, 3)))).padStart(2, '0');
      if (p < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  });

  const hero = document.querySelector('.hero');
  if (hero && !reduce) {
    let ticking = false;
    addEventListener('scroll', () => {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(() => { if (scrollY < innerHeight * 1.3) hero.style.setProperty('--sy', scrollY); ticking = false; });
    }, { passive: true });
    if (fine) {
      hero.addEventListener('pointermove', (e) => {
        const r = hero.getBoundingClientRect();
        hero.style.setProperty('--px', ((e.clientX - r.left) / r.width - 0.5).toFixed(3));
        hero.style.setProperty('--py', ((e.clientY - r.top) / r.height - 0.5).toFixed(3));
      });
      hero.addEventListener('pointerleave', () => { hero.style.setProperty('--px', 0); hero.style.setProperty('--py', 0); });
    }
  }

  document.querySelectorAll('.thumb').forEach((t) => t.addEventListener('pointermove', (e) => {
    const r = t.getBoundingClientRect();
    t.style.setProperty('--mx', e.clientX - r.left + 'px');
    t.style.setProperty('--my', e.clientY - r.top + 'px');
  }));

  if ('IntersectionObserver' in window) {
    const heads = new IntersectionObserver((es, o) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('in'); o.unobserve(e.target); } }), { threshold: 0.6 });
    document.querySelectorAll('.sec-head').forEach((h) => heads.observe(h));
    if (!reduce) {
      const steps = document.querySelectorAll('.steps li');
      const so = new IntersectionObserver((es, o) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('is-visible'); o.unobserve(e.target); } }), { threshold: 0.2 });
      steps.forEach((s, i) => { s.classList.add('will-reveal'); s.style.setProperty('--d', i * 0.12 + 's'); so.observe(s); });
    }
  }
})();
