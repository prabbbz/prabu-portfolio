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

  // Video latar: berhenti jika pengguna memilih mengurangi gerakan
  const video = $('.hero-video');
  if (video) {
    if (reduce) video.pause();
    else { const p = video.play(); if (p && p.catch) p.catch(() => {}); }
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
