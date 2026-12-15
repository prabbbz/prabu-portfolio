(() => {
  const config = window.SITE_CONFIG || {};
  const menuToggle = document.querySelector('.menu-toggle');
  const nav = document.querySelector('.nav');

  if (menuToggle && nav) {
    menuToggle.addEventListener('click', () => {
      const isOpen = nav.classList.toggle('open');
      menuToggle.setAttribute('aria-expanded', String(isOpen));
      menuToggle.setAttribute('aria-label', isOpen ? 'Tutup navigasi' : 'Buka navigasi');
    });
    nav.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', () => {
        nav.classList.remove('open');
        menuToggle.setAttribute('aria-expanded', 'false');
        menuToggle.setAttribute('aria-label', 'Buka navigasi');
      });
    });
  }

  const year = document.getElementById('current-year');
  if (year) year.textContent = String(new Date().getFullYear());

  const primary = document.getElementById('contact-primary');
  const secondary = document.getElementById('contact-secondary');
  const hint = document.getElementById('contact-hint');

  if (config.contactEmail && primary && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(config.contactEmail.trim())) {
    primary.href = `mailto:${config.contactEmail.trim()}?subject=${encodeURIComponent('Diskusi proyek bersama Prabu')}`;
    primary.removeAttribute('target');
    primary.removeAttribute('rel');
    primary.innerHTML = 'Kirim email <span>↗</span>';
    if (hint) hint.textContent = `Email: ${config.contactEmail}`;
  } else if (primary && config.robloxUrl) {
    primary.href = config.robloxUrl;
  }

  if (secondary && config.githubUrl) {
    secondary.href = config.githubUrl;
    secondary.target = '_blank';
    secondary.rel = 'noopener noreferrer';
    secondary.innerHTML = 'Lihat GitHub <span>↗</span>';
  }

  const socialLinks = document.getElementById('social-links');
  if (socialLinks) {
    const profiles = [
      ['GitHub', config.githubUrl],
      ['Instagram', config.instagramUrl],
      ['LinkedIn', config.linkedinUrl]
    ];
    profiles.forEach(([label, url]) => {
      if (!url) return;
      try {
        const parsed = new URL(url);
        if (!['http:', 'https:'].includes(parsed.protocol)) return;
        const link = document.createElement('a');
        link.href = parsed.href;
        link.textContent = `${label} ↗`;
        link.target = '_blank';
        link.rel = 'noopener noreferrer';
        socialLinks.appendChild(link);
      } catch (_) { /* Ignore an invalid optional profile URL. */ }
    });
  }

  // Reveal content subtly as it enters the viewport; content remains visible without JS.
  const revealTargets = document.querySelectorAll('.skill-card, .project-card, .about-title, .about-body');
  if ('IntersectionObserver' in window) {
    revealTargets.forEach((item) => item.classList.add('will-reveal'));
    const observer = new IntersectionObserver((entries, currentObserver) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          currentObserver.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12 });
    revealTargets.forEach((item) => observer.observe(item));
  }
})();

// Tampilan: header, menu aktif, grafik IoT langsung, efek miring kartu
(() => {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fine = matchMedia('(hover: hover) and (pointer: fine)').matches;
  const header = document.querySelector('.site-header');
  const onScroll = () => header.classList.toggle('scrolled', scrollY > 8);
  addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  const links = [...document.querySelectorAll('.nav a[href^="#"]')];
  const spy = new IntersectionObserver((entries) => entries.forEach((e) => {
    if (e.isIntersecting) links.forEach((l) => l.classList.toggle('active', l.getAttribute('href') === '#' + e.target.id));
  }), { rootMargin: '-45% 0px -50% 0px' });
  ['about', 'expertise', 'projects', 'contact'].forEach((id) => { const s = document.getElementById(id); if (s) spy.observe(s); });

  const hs = [28, 46, 38, 66, 54, 78, 62, 86, 70, 92, 80];
  const charts = [...document.querySelectorAll('.screen-chart')];
  charts.forEach((c) => hs.forEach((h) => { const i = document.createElement('i'); i.style.height = h + '%'; c.append(i); }));
  const reads = [...document.querySelectorAll('.voltage-readout')];
  if (reads.length && !reduce) {
    let v = 12.6;
    setInterval(() => {
      if (document.hidden) return;
      v = Math.min(12.8, Math.max(12.4, v + (Math.random() - 0.5) * 0.14));
      reads.forEach((r) => { r.firstChild.nodeValue = v.toFixed(1); });
      hs.shift(); hs.push(28 + ((v - 12.4) / 0.4) * 64);
      charts.forEach((c) => [...c.children].forEach((b, i) => { b.style.height = hs[i].toFixed(0) + '%'; }));
    }, 1600);
  }

  const hero = document.querySelector('.hero');
  const hv = document.querySelector('.hero-visual');
  if (hero && hv && fine && !reduce) {
    hero.addEventListener('pointermove', (e) => {
      const r = hv.getBoundingClientRect();
      hv.style.setProperty('--rx', ((e.clientX - r.left) / r.width - 0.5).toFixed(3));
      hv.style.setProperty('--ry', ((e.clientY - r.top) / r.height - 0.5).toFixed(3));
    });
    hero.addEventListener('pointerleave', () => { hv.style.setProperty('--rx', 0); hv.style.setProperty('--ry', 0); });
  }
})();
