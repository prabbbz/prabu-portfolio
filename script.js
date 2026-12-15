(() => {
  'use strict';

  document.documentElement.classList.add('js');

  const config = window.SITE_CONFIG || {};
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const header = document.querySelector('.site-header');
  const menuToggle = document.querySelector('.menu-toggle');
  const nav = document.querySelector('.primary-nav');
  const progressBar = document.querySelector('#scroll-progress span');
  const backToTop = document.querySelector('#back-to-top');

  const closeMenu = () => {
    if (!menuToggle || !nav) return;
    menuToggle.setAttribute('aria-expanded', 'false');
    menuToggle.setAttribute('aria-label', 'Buka navigasi');
    nav.classList.remove('is-open');
    document.body.classList.remove('menu-open');
  };

  if (menuToggle && nav) {
    menuToggle.addEventListener('click', () => {
      const open = menuToggle.getAttribute('aria-expanded') !== 'true';
      menuToggle.setAttribute('aria-expanded', String(open));
      menuToggle.setAttribute('aria-label', open ? 'Tutup navigasi' : 'Buka navigasi');
      nav.classList.toggle('is-open', open);
      document.body.classList.toggle('menu-open', open);
    });

    nav.querySelectorAll('a').forEach((link) => link.addEventListener('click', closeMenu));
    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape') closeMenu();
    });
    window.addEventListener('resize', () => {
      if (window.innerWidth > 760) closeMenu();
    }, { passive: true });
  }

  const updateScrollUI = () => {
    const scrollable = document.documentElement.scrollHeight - window.innerHeight;
    const progress = scrollable > 0 ? (window.scrollY / scrollable) * 100 : 0;
    if (progressBar) progressBar.style.width = `${Math.min(100, Math.max(0, progress))}%`;
    if (header) header.classList.toggle('is-scrolled', window.scrollY > 16);
    if (backToTop) backToTop.classList.toggle('is-visible', window.scrollY > 520);
  };
  window.addEventListener('scroll', updateScrollUI, { passive: true });
  updateScrollUI();

  if (backToTop) {
    backToTop.addEventListener('click', () => window.scrollTo({ top: 0, behavior: reducedMotion ? 'auto' : 'smooth' }));
  }

  const year = document.querySelector('#current-year');
  if (year) year.textContent = String(new Date().getFullYear());

  // Contact details are only rendered when a valid public URL is supplied.
  const primary = document.querySelector('#contact-primary');
  const secondary = document.querySelector('#contact-secondary');
  const note = document.querySelector('#contact-note');
  const validHttpUrl = (value) => {
    if (typeof value !== 'string' || !value.trim()) return '';
    try {
      const parsed = new URL(value.trim());
      return ['https:', 'http:'].includes(parsed.protocol) ? parsed.href : '';
    } catch (_) { return ''; }
  };

  if (primary) {
    const email = typeof config.contactEmail === 'string' ? config.contactEmail.trim() : '';
    if (/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      primary.href = `mailto:${email}?subject=${encodeURIComponent('Diskusi proyek bersama Prabu')}`;
      primary.removeAttribute('target');
      primary.removeAttribute('rel');
      primary.innerHTML = 'Kirim email <span aria-hidden="true">↗</span>';
      if (note) note.textContent = email;
    } else {
      const github = validHttpUrl(config.githubUrl);
      if (github) {
        primary.href = github;
        primary.target = '_blank';
        primary.rel = 'noopener noreferrer';
        primary.innerHTML = 'Hubungi lewat GitHub <span aria-hidden="true">↗</span>';
      }
      if (note) note.textContent = 'Email publik belum dicantumkan.';
    }
  }

  if (secondary) {
    const gameUrl = validHttpUrl(config.robloxUrl);
    if (gameUrl) {
      secondary.href = gameUrl;
      secondary.target = '_blank';
      secondary.rel = 'noopener noreferrer';
    } else {
      secondary.hidden = true;
    }
  }

  const socialLinks = document.querySelector('#social-links');
  if (socialLinks) {
    const profiles = [
      ['GitHub', config.githubUrl],
      ['Instagram', config.instagramUrl],
      ['LinkedIn', config.linkedinUrl],
      ['Roblox', config.robloxProfileUrl]
    ];
    profiles.forEach(([label, value]) => {
      const url = validHttpUrl(value);
      if (!url) return;
      const link = document.createElement('a');
      link.href = url;
      link.textContent = `${label} ↗`;
      link.target = '_blank';
      link.rel = 'noopener noreferrer';
      socialLinks.appendChild(link);
    });
  }

  // Reveal elements as they enter the viewport; content stays available without JS.
  const revealItems = document.querySelectorAll('.reveal');
  if (!reducedMotion && 'IntersectionObserver' in window) {
    const revealObserver = new IntersectionObserver((entries, observer) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -35px 0px' });
    revealItems.forEach((item) => revealObserver.observe(item));
  } else {
    revealItems.forEach((item) => item.classList.add('is-visible'));
  }

  // Keep the navigation in sync with the section currently on screen.
  const sectionLinks = [...document.querySelectorAll('.primary-nav a[href^="#"]')];
  const sections = sectionLinks
    .map((link) => document.querySelector(link.getAttribute('href')))
    .filter(Boolean);
  if ('IntersectionObserver' in window && sections.length) {
    const sectionObserver = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        sectionLinks.forEach((link) => {
          const active = link.getAttribute('href') === `#${entry.target.id}`;
          if (active) link.classList.add('is-active');
          else link.classList.remove('is-active');
        });
      });
    }, { rootMargin: '-35% 0px -55% 0px' });
    sections.forEach((section) => sectionObserver.observe(section));
  }

  // Project category filters.
  const filterButtons = document.querySelectorAll('.filter-button');
  const projectCards = document.querySelectorAll('.project-card[data-category]');
  const emptyState = document.querySelector('#filter-empty');
  filterButtons.forEach((button) => {
    button.addEventListener('click', () => {
      const selected = button.dataset.filter || 'all';
      filterButtons.forEach((item) => {
        const active = item === button;
        item.classList.toggle('is-active', active);
        item.setAttribute('aria-pressed', String(active));
      });
      let visible = 0;
      projectCards.forEach((card) => {
        const show = selected === 'all' || card.dataset.category === selected;
        card.classList.toggle('is-hidden', !show);
        if (show) visible += 1;
      });
      if (emptyState) emptyState.hidden = visible > 0;
    });
  });

  // Gentle tilt on the profile card for pointer devices only.
  const heroArt = document.querySelector('#hero-art');
  const tiltCard = document.querySelector('[data-tilt]');
  const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  if (heroArt && tiltCard && finePointer && !reducedMotion) {
    heroArt.addEventListener('pointermove', (event) => {
      const rect = heroArt.getBoundingClientRect();
      const x = (event.clientX - rect.left) / rect.width - .5;
      const y = (event.clientY - rect.top) / rect.height - .5;
      tiltCard.style.setProperty('--tilt-x', `${x * 7}deg`);
      tiltCard.style.setProperty('--tilt-y', `${y * -7}deg`);
    });
    heroArt.addEventListener('pointerleave', () => {
      tiltCard.style.setProperty('--tilt-x', '0deg');
      tiltCard.style.setProperty('--tilt-y', '0deg');
    });
  }

  // Subtle pointer spotlight on project cards without affecting touch devices.
  if (finePointer && !reducedMotion) {
    document.querySelectorAll('.project-card').forEach((card) => {
      card.addEventListener('pointermove', (event) => {
        const rect = card.getBoundingClientRect();
        card.style.setProperty('--pointer-x', `${event.clientX - rect.left}px`);
        card.style.setProperty('--pointer-y', `${event.clientY - rect.top}px`);
      });
    });
  }
})();
