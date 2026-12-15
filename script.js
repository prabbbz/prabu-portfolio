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

// ===== Enhancements: progress, scrollspy, depth, live demo =====
(() => {
  const root = document.documentElement;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fine = matchMedia('(hover: hover) and (pointer: fine)').matches;
  root.classList.add('js');

  // Scroll progress + compact header
  const bar = document.createElement('div');
  bar.className = 'progress';
  bar.setAttribute('aria-hidden', 'true');
  document.body.prepend(bar);
  const header = document.querySelector('.site-header');
  let ticking = false;
  const onScroll = () => {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(() => {
      const max = root.scrollHeight - innerHeight;
      bar.style.setProperty('--p', max > 0 ? (scrollY / max).toFixed(4) : 0);
      if (header) header.classList.toggle('scrolled', scrollY > 24);
      ticking = false;
    });
  };
  addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  // Active nav link follows the section in view
  const links = [...document.querySelectorAll('.nav a[href^="#"]')];
  const spy = new IntersectionObserver((entries) => entries.forEach((e) => {
    if (!e.isIntersecting) return;
    links.forEach((l) => l.classList.toggle('active', l.getAttribute('href') === '#' + e.target.id));
  }), { rootMargin: '-45% 0px -50% 0px' });
  ['about', 'expertise', 'projects', 'contact'].forEach((id) => {
    const s = document.getElementById(id);
    if (s) spy.observe(s);
  });

  // Section rules draw in; skill cards reveal in sequence
  if ('IntersectionObserver' in window) {
    const ruleObs = new IntersectionObserver((entries, o) => entries.forEach((e) => {
      if (e.isIntersecting) { e.target.classList.add('in'); o.unobserve(e.target); }
    }), { threshold: 0.6 });
    document.querySelectorAll('.section-heading').forEach((h) => ruleObs.observe(h));
  }
  document.querySelectorAll('.skill-card').forEach((c, i) => {
    c.style.setProperty('--d', `${i * 90}ms`);
    c.addEventListener('transitionend', (e) => { if (e.propertyName === 'opacity') c.style.removeProperty('--d'); });
  });

  // Marquee: duplicate the strip once for a seamless loop
  const strip = document.querySelector('.strip-inner');
  if (strip && !reduce) {
    strip.append(strip.querySelector('i').cloneNode(true));
    [...strip.children].forEach((n) => {
      const c = n.cloneNode(true);
      c.setAttribute('aria-hidden', 'true');
      strip.appendChild(c);
    });
    strip.classList.add('is-marquee');
  }

  // Live IoT readout
  const readout = document.querySelector('.voltage-readout');
  const bars = [...document.querySelectorAll('.screen-chart i')];
  if (readout && bars.length && !reduce) {
    let v = 12.6, timer = null;
    const hs = [25, 45, 38, 68, 55, 80, 62, 88, 72, 93, 82].slice(-bars.length);
    const tick = () => {
      v = Math.min(12.8, Math.max(12.4, v + (Math.random() - 0.5) * 0.14));
      readout.firstChild.nodeValue = v.toFixed(1);
      hs.shift(); hs.push(25 + ((v - 12.4) / 0.4) * 68);
      bars.forEach((b, i) => { b.style.height = hs[i].toFixed(0) + '%'; });
    };
    new IntersectionObserver(([e]) => {
      clearInterval(timer);
      if (e.isIntersecting) timer = setInterval(tick, 1600);
    }).observe(readout);
  }

  if (!fine || reduce) return;

  // Pointer-driven depth in the hero
  const hero = document.querySelector('.hero');
  const hv = document.querySelector('.hero-visual');
  if (hero && hv) {
    hero.addEventListener('pointermove', (e) => {
      const r = hv.getBoundingClientRect();
      hv.style.setProperty('--mx', ((e.clientX - r.left) / r.width - 0.5).toFixed(3));
      hv.style.setProperty('--my', ((e.clientY - r.top) / r.height - 0.5).toFixed(3));
    });
    hero.addEventListener('pointerleave', () => { hv.style.setProperty('--mx', 0); hv.style.setProperty('--my', 0); });
  }

  // Card spotlight
  document.querySelectorAll('.skill-card, .project-card').forEach((c) => {
    c.addEventListener('pointermove', (e) => {
      const r = c.getBoundingClientRect();
      c.style.setProperty('--sx', e.clientX - r.left + 'px');
      c.style.setProperty('--sy', e.clientY - r.top + 'px');
    });
  });

  // Magnetic buttons
  document.querySelectorAll('.button').forEach((b) => {
    b.addEventListener('pointermove', (e) => {
      const r = b.getBoundingClientRect();
      b.style.translate = `${(e.clientX - r.left - r.width / 2) * 0.18}px ${(e.clientY - r.top - r.height / 2) * 0.3}px`;
    });
    b.addEventListener('pointerleave', () => { b.style.translate = ''; });
  });

  // Soft glow that trails the cursor
  const glow = document.createElement('div');
  glow.className = 'cursor-glow';
  glow.setAttribute('aria-hidden', 'true');
  document.body.append(glow);
  let x = innerWidth / 2, y = innerHeight / 2, tx = x, ty = y;
  addEventListener('pointermove', (e) => { tx = e.clientX; ty = e.clientY; glow.style.opacity = 1; }, { passive: true });
  document.addEventListener('pointerleave', () => { glow.style.opacity = 0; });
  (function loop() {
    x += (tx - x) * 0.12; y += (ty - y) * 0.12;
    glow.style.transform = `translate(${x - 260}px,${y - 260}px)`;
    requestAnimationFrame(loop);
  })();
})();
