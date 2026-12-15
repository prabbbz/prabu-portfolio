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
