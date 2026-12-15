(() => {
  const root = document.documentElement;
  root.classList.add('js');

  const config = window.SITE_CONFIG || {};
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fine = matchMedia('(hover: hover) and (pointer: fine)').matches;
  const $ = (s, ctx = document) => ctx.querySelector(s);
  const $$ = (s, ctx = document) => [...ctx.querySelectorAll(s)];

  // Sinkronisasi nama & tautan Roblox dari site-config.js
  const heroName = $('#hero-name');
  if (heroName && config.name && config.name.trim()) {
    heroName.textContent = config.name.trim().toUpperCase();
  }

  const safeUrl = (u) => {
    try {
      const x = new URL(u);
      return /^https?:$/.test(x.protocol) ? x.href : null;
    } catch (_) {
      return null;
    }
  };

  const robloxHref = safeUrl(config.robloxUrl) || 'https://roblox-prabbbz.vercel.app/';
  ['#roblox-thumb-link', '#roblox-proj-url', '#roblox-contact-link', '#cta-link'].forEach((sel) => {
    const el = $(sel);
    if (el) el.href = robloxHref;
  });
  const projUrlLabel = $('#roblox-proj-url');
  if (projUrlLabel) {
    try {
      projUrlLabel.textContent = new URL(robloxHref).host + ' ↗';
    } catch (_) {}
  }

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

  // Video latar: selalu diputar dan diulang otomatis
  const video = $('.hero-video');
  if (video) {
    video.muted = true;
    video.defaultMuted = true;
    video.loop = true;
    video.playsInline = true;
    const go = () => {
      if (video.paused || video.ended) {
        const p = video.play();
        if (p && p.catch) p.catch(() => {});
      }
    };
    go();
    ['pause', 'suspend', 'stalled', 'canplay', 'loadeddata'].forEach((ev) => video.addEventListener(ev, go));
    video.addEventListener('ended', () => { video.currentTime = 0; go(); });
    document.addEventListener('visibilitychange', go);
    addEventListener('pageshow', go);
    ['pointerdown', 'touchstart', 'keydown', 'scroll'].forEach((ev) => addEventListener(ev, go, { passive: true }));
    setInterval(go, 2000);
  }

  // Tahun otomatis & jam lokal Indonesia (WIB)
  const year = $('#current-year');
  if (year) year.textContent = String(new Date().getFullYear());

  const clock = $('#live-clock');
  if (clock) {
    const updateClock = () => {
      try {
        const now = new Intl.DateTimeFormat('id-ID', {
          timeZone: 'Asia/Jakarta',
          hour: '2-digit',
          minute: '2-digit',
          second: '2-digit',
          hour12: false
        }).format(new Date()).replace(/\./g, ':');
        clock.textContent = now + ' WIB';
      } catch (_) {
        clock.textContent = 'WIB ONLINE';
      }
    };
    updateClock();
    setInterval(updateClock, 1000);
  }

  // Scroll progress bar & sticky topbar state
  const progress = $('#scroll-progress');
  const topbar = $('#topbar');
  const updateScrollUI = () => {
    const maxScroll = document.documentElement.scrollHeight - innerHeight;
    if (progress && maxScroll > 0) {
      progress.style.transform = `scaleX(${Math.min(1, Math.max(0, scrollY / maxScroll))})`;
    }
    if (topbar) {
      topbar.classList.toggle('is-scrolled', scrollY > 28);
    }
  };
  updateScrollUI();
  addEventListener('scroll', updateScrollUI, { passive: true });

  // Navigasi aktif saat scroll
  const navLinks = $$('.tb-nav a');
  const watchedSections = ['projects', 'about', 'contact'].map((id) => document.getElementById(id)).filter(Boolean);
  if ('IntersectionObserver' in window && navLinks.length && watchedSections.length) {
    const navIO = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        const id = entry.target.id;
        navLinks.forEach((a) => a.classList.toggle('is-active', a.dataset.nav === id));
      });
    }, { rootMargin: '-35% 0px -50% 0px' });
    watchedSections.forEach((sec) => navIO.observe(sec));
  }

  // Kontak dari site-config.js + tombol salin email
  const rows = $('#contact-rows');
  const cta = $('#cta-link');
  const nodes = [];
  const row = (icon, text, href, copyValue) => {
    const li = document.createElement('li');
    li.innerHTML = `<span class="ic">${icon}</span>`;
    const el = document.createElement(href ? 'a' : 'span');
    el.textContent = text;
    if (href) {
      el.href = href;
      if (!href.startsWith('mailto:')) {
        el.target = '_blank';
        el.rel = 'noopener noreferrer';
      }
    }
    li.append(el);
    if (copyValue && navigator.clipboard) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'copy-btn';
      btn.textContent = 'SALIN';
      btn.addEventListener('click', () => {
        navigator.clipboard.writeText(copyValue).then(() => {
          btn.textContent = 'TERSALIN ✓';
          setTimeout(() => { btn.textContent = 'SALIN'; }, 1800);
        }).catch(() => {});
      });
      li.append(btn);
    }
    nodes.push(li);
  };

  const mail = (config.contactEmail || '').trim();
  if (/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(mail)) {
    row('✉︎', mail, 'mailto:' + mail, mail);
    if (cta) {
      cta.href = 'mailto:' + mail + '?subject=' + encodeURIComponent('Diskusi proyek bersama Prabu');
      cta.removeAttribute('target');
      cta.removeAttribute('rel');
    }
  }
  [
    ['GitHub', config.githubUrl],
    ['Instagram', config.instagramUrl],
    ['LinkedIn', config.linkedinUrl]
  ].forEach(([l, u]) => {
    const h = u && safeUrl(u);
    if (h) row('↗', l, h);
  });
  if (rows && nodes.length) rows.prepend(...nodes);

  // Grafik & telemetri IoT hidup (Kartu 01)
  const H = [28, 46, 38, 66, 54, 78, 62, 86, 70, 92, 80, 68, 84];
  const bars = $('.bars');
  if (bars) {
    H.forEach((h) => {
      const i = document.createElement('i');
      i.style.height = h + '%';
      bars.append(i);
    });
  }
  const volt = $('.voltage');
  const ampEl = $('#iot-amp');
  const tempEl = $('#iot-temp');
  if (volt && bars && !reduce) {
    let v = 12.6;
    setInterval(() => {
      if (document.hidden) return;
      v = Math.min(12.8, Math.max(12.4, v + (Math.random() - 0.5) * 0.14));
      volt.firstChild.nodeValue = v.toFixed(1);
      if (ampEl) ampEl.textContent = (1.2 + (v - 12.4) * 0.9).toFixed(1);
      if (tempEl) tempEl.textContent = String(Math.round(33 + (v - 12.4) * 5));
      H.shift();
      H.push(26 + ((v - 12.4) / 0.4) * 68);
      [...bars.children].forEach((b, i) => { b.style.height = H[i].toFixed(0) + '%'; });
    }, 1600);
  }

  // Interaksi pemutar musik mini Kairolys (Kartu 02)
  const kCard = $('.t-light');
  const kPlayBtn = $('#k-play-btn');
  const kProgBar = $('#k-prog-bar');
  const kStatus = $('.k-status');
  if (kCard && kPlayBtn) {
    let playing = true;
    let prog = 42;
    kPlayBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      playing = !playing;
      kCard.classList.toggle('is-paused', !playing);
      kPlayBtn.textContent = playing ? '❚❚' : '▶';
      if (kStatus) kStatus.textContent = playing ? 'NOW STREAMING' : 'PAUSED';
    });
    if (!reduce) {
      setInterval(() => {
        if (!playing || document.hidden) return;
        prog = prog >= 96 ? 12 : prog + 2;
        if (kProgBar) kProgBar.style.width = prog + '%';
      }, 900);
    }
  }

  // Filter kategori proyek
  const filterBtns = $$('.f-btn');
  const projectCards = $$('.proj');
  const applyFilter = (cat) => {
    filterBtns.forEach((b) => b.classList.toggle('is-active', b.dataset.filter === cat));
    projectCards.forEach((card) => {
      const match = cat === 'all' || card.dataset.cat === cat;
      card.classList.toggle('is-hidden', !match);
    });
  };
  filterBtns.forEach((btn) => btn.addEventListener('click', () => applyFilter(btn.dataset.filter)));

  // Modal detail proyek
  const projectsData = [
    {
      num: '01',
      cat: 'IOT DASHBOARD · PROYEK KULIAH',
      title: 'MONITOR TEGANGAN AKI',
      summary: 'Sistem pemantauan kondisi aki kendaraan berbasis NodeMCU ESP8266 dan sensor pembagi tegangan yang mengirim data secara berkala ke dashboard web.',
      points: [
        'Pembacaan tegangan real-time dengan indikator status Normal, Drop, dan Overcharge.',
        'Backend PHP & database MySQL untuk pencatatan riwayat log tegangan.',
        'Antarmuka ringkas yang mudah dipantau melalui browser desktop maupun ponsel.'
      ],
      tags: ['NODEMCU ESP8266', 'PHP', 'MYSQL', 'SENSOR TEGANGAN'],
      actionText: 'DISKUSIKAN PROYEK INI ⟶',
      actionHref: '#contact',
      external: false
    },
    {
      num: '02',
      cat: 'APLIKASI MUSIK DESKTOP · DIKEMBANGKAN',
      title: 'KAIROLYS',
      summary: 'Aplikasi pemutar dan streaming musik modern dengan fokus pada estetika gelap-minimalis, transisi halus, dan elemen antarmuka Dynamic Island.',
      points: [
        'Tampilan pemutar kompak bergaya Dynamic Island dengan indikator status audio.',
        'Dukungan lirik tersinkronisasi dan navigasi pustaka musik yang cepat.',
        'Dirancang untuk pengalaman penggunaan lintas platform yang konsisten.'
      ],
      tags: ['DESKTOP APP', 'UI/UX ENGINEERING', 'DYNAMIC ISLAND', 'AUDIO'],
      actionText: 'TANYAKAN TENTANG KAIROLYS ⟶',
      actionHref: '#contact',
      external: false
    },
    {
      num: '03',
      cat: 'GAME PORTAL · REYYYUZORA',
      title: 'ROBLOX GAMES PORTAL',
      summary: 'Portal web resmi yang merangkum daftar game Roblox buatan sendiri lengkap dengan sistem scripting Luau, peta kustom, dan integrasi komunitas.',
      points: [
        'Katalog game interaktif dengan akses langsung menuju halaman Roblox dan komunitas.',
        'Pengembangan mekanik gameplay, UI panel, dan penyimpanan progres menggunakan Luau.',
        'Terintegrasi dengan MainYuk sebagai portal permainan ringan berbasis browser.'
      ],
      tags: ['ROBLOX STUDIO', 'LUAU', 'GAME DESIGN', 'WEB PORTAL'],
      actionText: 'BUKA SITUS ROBLOX ↗',
      actionHref: robloxHref,
      external: true
    }
  ];

  const modal = $('#project-modal');
  const openModal = (idx) => {
    const data = projectsData[idx];
    if (!modal || !data) return;
    $('#modal-num').textContent = data.num;
    $('#modal-cat').textContent = data.cat;
    $('#modal-title').textContent = data.title;
    $('#modal-summary').textContent = data.summary;
    const pts = $('#modal-points');
    pts.innerHTML = data.points.map((p) => `<li>${p}</li>`).join('');
    const tgs = $('#modal-tags');
    tgs.innerHTML = data.tags.map((t) => `<span>${t}</span>`).join('');
    const primary = $('#modal-primary');
    primary.textContent = data.actionText;
    primary.href = data.actionHref;
    if (data.external) {
      primary.target = '_blank';
      primary.rel = 'noopener noreferrer';
    } else {
      primary.removeAttribute('target');
      primary.removeAttribute('rel');
    }
    if (typeof modal.showModal === 'function') modal.showModal();
  };

  $$('[data-open-modal]').forEach((el) => {
    const idx = Number(el.dataset.openModal);
    el.addEventListener('click', () => openModal(idx));
    el.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        openModal(idx);
      }
    });
  });

  if (modal) {
    $('#modal-close')?.addEventListener('click', () => modal.close());
    $('#modal-cancel')?.addEventListener('click', () => modal.close());
    $('#modal-primary')?.addEventListener('click', () => {
      if (!modal.querySelector('#modal-primary').target) modal.close();
    });
    modal.addEventListener('click', (e) => {
      const rect = modal.getBoundingClientRect();
      const inside = e.clientX >= rect.left && e.clientX <= rect.right && e.clientY >= rect.top && e.clientY <= rect.bottom;
      if (!inside) modal.close();
    });
  }

  // Interaksi chip keahlian -> keterkaitan proyek
  const skillBtns = $$('#skill-chips button');
  const skillReadoutText = $('#skill-readout-text');
  skillBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const already = btn.classList.contains('is-active');
      skillBtns.forEach((b) => b.classList.remove('is-active'));
      projectCards.forEach((c) => c.classList.remove('is-highlighted'));

      if (already) {
        if (skillReadoutText) skillReadoutText.textContent = 'Pilih keahlian untuk melihat penerapannya di proyek.';
        return;
      }

      btn.classList.add('is-active');
      const target = btn.dataset.target;
      if (skillReadoutText) {
        skillReadoutText.textContent = `${btn.dataset.skill}: ${btn.dataset.link}.`;
      }
      if (target && target !== 'all') {
        projectCards.forEach((c) => {
          if (c.dataset.cat === target) c.classList.add('is-highlighted');
        });
      }
    });
  });

  // Muncul halus saat scroll
  if ('IntersectionObserver' in window && !reduce) {
    const targets = $$('.proj, .col, .contact > *');
    targets.forEach((t) => t.classList.add('will-reveal'));
    const io = new IntersectionObserver((es, o) => {
      es.forEach((e) => {
        if (e.isIntersecting) {
          e.target.classList.add('is-visible');
          o.unobserve(e.target);
        }
      });
    }, { threshold: 0.12 });
    targets.forEach((t) => io.observe(t));
  }

  // Animasi huruf nama Hero
  if (heroName && !reduce) {
    const t = heroName.textContent.trim();
    heroName.setAttribute('aria-label', t);
    heroName.textContent = '';
    [...t].forEach((ch, i) => {
      const s = document.createElement('span');
      s.className = 'l';
      s.style.setProperty('--i', i);
      s.setAttribute('aria-hidden', 'true');
      s.textContent = ch;
      heroName.append(s);
    });
  }

  // Hitung naik angka statistik
  $$('.stats b').forEach((b) => {
    const end = parseInt(b.textContent, 10);
    if (reduce || !end) return;
    const t0 = performance.now() + 650;
    b.textContent = '00';
    const step = (t) => {
      const p = Math.min(1, Math.max(0, (t - t0) / 1200));
      b.textContent = String(Math.round(end * (1 - Math.pow(1 - p, 3)))).padStart(2, '0');
      if (p < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  });

  // Parallax Hero & 3D Tilt interaktif pada kartu proyek, quote, dan laptop
  const hero = $('.hero');
  if (hero && !reduce) {
    let ticking = false;
    addEventListener('scroll', () => {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(() => {
        if (scrollY < innerHeight * 1.3) hero.style.setProperty('--sy', scrollY);
        ticking = false;
      });
    }, { passive: true });

    if (fine) {
      hero.addEventListener('pointermove', (e) => {
        const r = hero.getBoundingClientRect();
        hero.style.setProperty('--px', ((e.clientX - r.left) / r.width - 0.5).toFixed(3));
        hero.style.setProperty('--py', ((e.clientY - r.top) / r.height - 0.5).toFixed(3));
      });
      hero.addEventListener('pointerleave', () => {
        hero.style.setProperty('--px', 0);
        hero.style.setProperty('--py', 0);
      });
    }
  }

  if (fine && !reduce) {
    projectCards.forEach((card) => {
      const thumb = $('.thumb', card);
      card.addEventListener('pointermove', (e) => {
        const r = card.getBoundingClientRect();
        const nx = (e.clientX - r.left) / r.width - 0.5;
        const ny = (e.clientY - r.top) / r.height - 0.5;
        card.style.setProperty('--rx', (-ny * 6).toFixed(2) + 'deg');
        card.style.setProperty('--ry', (nx * 7).toFixed(2) + 'deg');
        if (thumb) {
          const tr = thumb.getBoundingClientRect();
          thumb.style.setProperty('--mx', (e.clientX - tr.left) + 'px');
          thumb.style.setProperty('--my', (e.clientY - tr.top) + 'px');
        }
      });
      card.addEventListener('pointerleave', () => {
        card.style.setProperty('--rx', '0deg');
        card.style.setProperty('--ry', '0deg');
      });
    });

    const quoteCard = $('#quote-card');
    if (quoteCard) {
      quoteCard.addEventListener('pointermove', (e) => {
        const r = quoteCard.getBoundingClientRect();
        quoteCard.style.setProperty('--qx', (e.clientX - r.left) + 'px');
        quoteCard.style.setProperty('--qy', (e.clientY - r.top) + 'px');
      });
    }

    const laptopStage = $('#laptop-stage');
    const laptopScreen = $('#laptop-screen');
    if (laptopStage && laptopScreen) {
      laptopStage.addEventListener('pointermove', (e) => {
        const r = laptopStage.getBoundingClientRect();
        const nx = (e.clientX - r.left) / r.width - 0.5;
        const ny = (e.clientY - r.top) / r.height - 0.5;
        laptopScreen.style.setProperty('--lry', (-14 + nx * 16).toFixed(2) + 'deg');
        laptopScreen.style.setProperty('--lrx', (3 - ny * 12).toFixed(2) + 'deg');
      });
      laptopStage.addEventListener('pointerleave', () => {
        laptopScreen.style.setProperty('--lry', '-14deg');
        laptopScreen.style.setProperty('--lrx', '3deg');
      });
    }
  }

  // Garis judul & animasi bertahap alur kerja
  if ('IntersectionObserver' in window) {
    const heads = new IntersectionObserver((es, o) => {
      es.forEach((e) => {
        if (e.isIntersecting) {
          e.target.classList.add('in');
          o.unobserve(e.target);
        }
      });
    }, { threshold: 0.45 });
    $$('.sec-head').forEach((h) => heads.observe(h));

    if (!reduce) {
      const steps = $$('.steps li');
      const so = new IntersectionObserver((es, o) => {
        es.forEach((e) => {
          if (e.isIntersecting) {
            e.target.classList.add('is-visible');
            o.unobserve(e.target);
          }
        });
      }, { threshold: 0.2 });
      steps.forEach((s, i) => {
        s.classList.add('will-reveal');
        s.style.setProperty('--d', i * 0.1 + 's');
        so.observe(s);
      });
    }
  }
})();
