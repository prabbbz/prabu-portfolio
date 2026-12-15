(() => {
  const root = document.documentElement;
  root.classList.add('js');

  const config = window.SITE_CONFIG || {};
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fine = matchMedia('(hover: hover) and (pointer: fine)').matches;
  const $ = (s, ctx = document) => ctx.querySelector(s);
  const $$ = (s, ctx = document) => [...ctx.querySelectorAll(s)];

  // 1. Sinkronisasi site-config.js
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

  // 2. Teks PORTFOLIO selalu pas selebar halaman
  const giant = $('#giant');
  const fit = () => {
    if (!giant) return;
    giant.style.fontSize = '100px';
    giant.style.fontSize = (100 * giant.parentElement.clientWidth / giant.getBoundingClientRect().width) + 'px';
  };
  fit();
  addEventListener('resize', fit);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(fit);

  // 3. Video latar hero: autoplay & recovery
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

  // 4. Tahun otomatis & jam lokal Indonesia (WIB)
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

  // 5. Scroll progress, sticky topbar & dynamic glass scroll refraction
  const progress = $('#scroll-progress');
  const topbar = $('#topbar');
  const glassItems = $$('.glass-card, .glass-surface');

  const onScroll = () => {
    const maxScroll = document.documentElement.scrollHeight - innerHeight;
    if (progress && maxScroll > 0) {
      progress.style.transform = `scaleX(${Math.min(1, Math.max(0, scrollY / maxScroll))})`;
    }
    if (topbar) topbar.classList.toggle('is-scrolled', scrollY > 24);
  };
  onScroll();
  addEventListener('scroll', onScroll, { passive: true });

  // Dynamic Glass Mouse Tracking across all grid cards & surfaces
  if (fine && !reduce) {
    glassItems.forEach((el) => {
      el.addEventListener('pointermove', (e) => {
        const r = el.getBoundingClientRect();
        el.style.setProperty('--gx', (e.clientX - r.left) + 'px');
        el.style.setProperty('--gy', (e.clientY - r.top) + 'px');
      });
    });

    $$('.proj').forEach((card) => {
      card.addEventListener('pointermove', (e) => {
        const r = card.getBoundingClientRect();
        const nx = (e.clientX - r.left) / r.width - 0.5;
        const ny = (e.clientY - r.top) / r.height - 0.5;
        card.style.setProperty('--rx', (-ny * 4.5).toFixed(2) + 'deg');
        card.style.setProperty('--ry', (nx * 5.5).toFixed(2) + 'deg');
      });
      card.addEventListener('pointerleave', () => {
        card.style.setProperty('--rx', '0deg');
        card.style.setProperty('--ry', '0deg');
      });
    });
  }

  // 6. Navigasi aktif saat scroll
  const navLinks = $$('.tb-nav a');
  const sections = ['projects', 'about', 'workflow', 'contact']
    .map((id) => document.getElementById(id))
    .filter(Boolean);
  if ('IntersectionObserver' in window && navLinks.length) {
    const navIO = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        navLinks.forEach((a) => a.classList.toggle('is-active', a.dataset.nav === entry.target.id));
      });
    }, { rootMargin: '-35% 0px -50% 0px' });
    sections.forEach((s) => navIO.observe(s));
  }

  // 7. Kontak dari site-config.js + tombol salin
  const rows = $('#contact-rows');
  const cta = $('#cta-link');
  const bindCopy = (btn, val) => {
    btn.addEventListener('click', () => {
      if (!navigator.clipboard) return;
      navigator.clipboard.writeText(val).then(() => {
        const orig = btn.textContent;
        btn.textContent = 'TERSALIN ✓';
        setTimeout(() => { btn.textContent = orig; }, 1800);
      }).catch(() => {});
    });
  };
  $$('.copy-btn').forEach((btn) => bindCopy(btn, btn.dataset.copy || ''));

  const nodes = [];
  const row = (icon, text, href, copyVal) => {
    const li = document.createElement('li');
    li.className = 'glass-surface';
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
    if (copyVal) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'copy-btn';
      btn.textContent = 'SALIN';
      bindCopy(btn, copyVal);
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

  // 8. Kartu 01: Grafik & Mode Tegangan Aki Hidup
  const H = [28, 46, 38, 66, 54, 78, 62, 86, 70, 92, 80, 74];
  const bars = $('#iot-bars');
  if (bars) {
    H.forEach((h) => {
      const i = document.createElement('i');
      i.style.height = h + '%';
      bars.append(i);
    });
  }

  const iotModes = {
    normal: { base: 12.6, amp: '1.4', temp: '33', label: '● NORMAL', cls: 'ok' },
    load: { base: 11.8, amp: '4.6', temp: '39', label: '▲ BEBAN TINGGI', cls: 'warn' },
    charge: { base: 14.2, amp: '2.5', temp: '36', label: '⚡ CHARGING', cls: 'charge' }
  };
  let curIot = 'normal';

  const voltNum = $('#volt-num');
  const iotAmp = $('#iot-amp');
  const iotTemp = $('#iot-temp');
  const iotStatus = $('#iot-status');

  $$('[data-iot]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const key = btn.dataset.iot;
      const cfg = iotModes[key];
      if (!cfg) return;
      curIot = key;
      $$('[data-iot]').forEach((b) => b.classList.toggle('is-active', b === btn));
      if (voltNum) voltNum.textContent = cfg.base.toFixed(1);
      if (iotAmp) iotAmp.textContent = cfg.amp;
      if (iotTemp) iotTemp.textContent = cfg.temp;
      if (iotStatus) {
        iotStatus.textContent = cfg.label;
        iotStatus.className = cfg.cls;
      }
    });
  });

  if (voltNum && bars && !reduce) {
    setInterval(() => {
      if (document.hidden) return;
      const cfg = iotModes[curIot];
      const v = cfg.base + (Math.random() - 0.5) * 0.16;
      voltNum.textContent = v.toFixed(1);
      H.shift();
      const pct = Math.min(95, Math.max(24, ((v - 11.2) / 3.4) * 76 + 20));
      H.push(pct);
      [...bars.children].forEach((b, i) => { b.style.height = H[i].toFixed(0) + '%'; });
    }, 1500);
  }

  // 9. Kartu 02: Pemutar Musik Mini KairoLys
  const tracks = [
    { title: 'Midnight Glass', artist: 'KairoLys Audio Engine' },
    { title: 'Neon Drift', artist: 'Lossless Stream · 320kbps' },
    { title: 'Crimson Pulse', artist: 'Dark UI Session' }
  ];
  let tIdx = 0;
  let kPlaying = true;
  let kProg = 45;

  const kThumb = $('#kairo-thumb');
  const kSong = $('#k-song');
  const kArtist = $('#k-artist');
  const kIslandLbl = $('#k-island-lbl');
  const kToggle = $('#k-toggle');
  const kFill = $('#k-fill');

  const updateKairo = () => {
    const t = tracks[tIdx];
    if (kSong) kSong.textContent = t.title;
    if (kArtist) kArtist.textContent = t.artist;
    if (kIslandLbl) kIslandLbl.textContent = kPlaying ? t.title.toUpperCase() : 'PAUSED';
  };

  if (kToggle && kThumb) {
    kToggle.addEventListener('click', () => {
      kPlaying = !kPlaying;
      kThumb.classList.toggle('is-paused', !kPlaying);
      kToggle.textContent = kPlaying ? '❚❚' : '▶';
      updateKairo();
    });
    $('#k-prev')?.addEventListener('click', () => {
      tIdx = (tIdx - 1 + tracks.length) % tracks.length;
      kProg = 15;
      if (kFill) kFill.style.width = kProg + '%';
      updateKairo();
    });
    $('#k-next')?.addEventListener('click', () => {
      tIdx = (tIdx + 1) % tracks.length;
      kProg = 15;
      if (kFill) kFill.style.width = kProg + '%';
      updateKairo();
    });
    if (!reduce) {
      setInterval(() => {
        if (!kPlaying || document.hidden) return;
        kProg = kProg >= 96 ? 10 : kProg + 2;
        if (kFill) kFill.style.width = kProg + '%';
      }, 900);
    }
  }

  // 10. Filter Proyek
  const filterTabs = $$('.f-tab');
  const projCards = $$('.proj');
  filterTabs.forEach((tab) => {
    tab.addEventListener('click', () => {
      const cat = tab.dataset.filter;
      filterTabs.forEach((t) => t.classList.toggle('is-active', t === tab));
      projCards.forEach((c) => {
        c.classList.toggle('is-hidden', cat !== 'all' && c.dataset.cat !== cat);
      });
    });
  });

  // 11. Interaksi Keahlian -> Sorot Proyek
  const skillBtns = $$('#skill-chips button');
  const noteText = $('#skill-note-text');
  skillBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const active = btn.classList.contains('is-active');
      skillBtns.forEach((b) => b.classList.remove('is-active'));
      projCards.forEach((c) => c.classList.remove('is-highlighted'));

      if (active) {
        if (noteText) noteText.textContent = 'Klik chip keahlian di atas untuk melihat penerapannya.';
        return;
      }
      btn.classList.add('is-active');
      if (noteText) noteText.textContent = `${btn.dataset.skill}: ${btn.dataset.desc}.`;
      const target = btn.dataset.target;
      if (target && target !== 'all') {
        projCards.forEach((c) => {
          if (c.dataset.cat === target) c.classList.add('is-highlighted');
        });
      }
    });
  });

  // 12. Modal Detail Proyek
  const projectsData = [
    {
      num: '01',
      cat: 'IOT DASHBOARD · PROYEK KULIAH',
      title: 'MONITOR TEGANGAN AKI',
      summary: 'NodeMCU ESP8266, sensor pembagi tegangan, dan dashboard web PHP/MySQL untuk memantau kondisi aki secara real-time.',
      points: [
        'Pembacaan tegangan real-time dengan indikator kondisi Normal, Beban Tinggi, dan Charging.',
        'Backend PHP & database MySQL untuk pencatatan riwayat log tegangan.',
        'Dashboard ringan yang dapat diakses langsung melalui browser desktop maupun ponsel.'
      ],
      tags: ['ESP8266', 'PHP', 'MYSQL', 'IOT'],
      actionText: 'DISKUSIKAN PROYEK ⟶',
      actionHref: '#contact',
      external: false
    },
    {
      num: '02',
      cat: 'APLIKASI MUSIK DESKTOP · DIKEMBANGKAN',
      title: 'KAIROLYS',
      summary: 'Aplikasi musik desktop dengan antarmuka gelap minimalis, Dynamic Island interaktif, dan dukungan lintas platform.',
      points: [
        'Elemen Dynamic Island interaktif untuk status pemutaran dan kontrol cepat.',
        'Desain gelap minimalis dengan dukungan lirik tersinkronisasi.',
        'Konsistensi pengalaman pengguna di berbagai ukuran layar.'
      ],
      tags: ['UI / UX', 'DYNAMIC ISLAND', 'DESKTOP APP'],
      actionText: 'TANYAKAN KAIROLYS ⟶',
      actionHref: '#contact',
      external: false
    },
    {
      num: '03',
      cat: 'GAME PORTAL · REYYYUZORA',
      title: 'ROBLOX GAMES',
      summary: 'Situs kumpulan game Roblox buatan sendiri: daftar game, profil Roblox, Discord, dan MainYuk, portal game browser gratis.',
      points: [
        'Pengembangan gameplay, antarmuka UI, dan penyimpanan progres menggunakan Luau.',
        'Katalog game terkurasi dengan akses langsung ke profil Roblox dan Discord.',
        'Terintegrasi dengan MainYuk sebagai portal game browser gratis.'
      ],
      tags: ['ROBLOX STUDIO', 'LUAU', 'GAME DESIGN'],
      actionText: 'BUKA SITUS ROBLOX ↗',
      actionHref: robloxHref,
      external: true
    }
  ];

  const modal = $('#project-modal');
  const openModal = (idx) => {
    const d = projectsData[idx];
    if (!modal || !d) return;
    $('#modal-num').textContent = d.num;
    $('#modal-cat').textContent = d.cat;
    $('#modal-title').textContent = d.title;
    $('#modal-summary').textContent = d.summary;
    $('#modal-points').innerHTML = d.points.map((p) => `<li>${p}</li>`).join('');
    $('#modal-tags').innerHTML = d.tags.map((t) => `<span>${t}</span>`).join('');
    const primary = $('#modal-primary');
    primary.textContent = d.actionText;
    primary.href = d.actionHref;
    if (d.external) {
      primary.target = '_blank';
      primary.rel = 'noopener noreferrer';
    } else {
      primary.removeAttribute('target');
      primary.removeAttribute('rel');
    }
    if (typeof modal.showModal === 'function') modal.showModal();
  };

  $$('[data-open-modal]').forEach((btn) => {
    btn.addEventListener('click', () => openModal(Number(btn.dataset.openModal)));
  });

  if (modal) {
    $('#modal-close')?.addEventListener('click', () => modal.close());
    $('#modal-cancel')?.addEventListener('click', () => modal.close());
    $('#modal-primary')?.addEventListener('click', () => {
      if (!$('#modal-primary').target) modal.close();
    });
    modal.addEventListener('click', (e) => {
      const r = modal.getBoundingClientRect();
      if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) {
        modal.close();
      }
    });
  }

  // 13. Animasi Huruf Nama, Hitung Angka, Parallax & Laptop 3D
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

  $$('.stats b').forEach((b) => {
    const end = parseInt(b.textContent, 10);
    if (reduce || !end) return;
    const t0 = performance.now() + 700;
    b.textContent = '00';
    const step = (t) => {
      const p = Math.min(1, Math.max(0, (t - t0) / 1200));
      b.textContent = String(Math.round(end * (1 - Math.pow(1 - p, 3)))).padStart(2, '0');
      if (p < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  });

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

  // 14. Scroll Reveal Observer (Semua Grid, Kartu, Judul, & Langkah Alur Kerja)
  $$('.step-row').forEach((step, idx) => {
    step.style.setProperty('--step-d', (idx * 0.11 + 0.15) + 's');
  });

  if ('IntersectionObserver' in window) {
    const headIO = new IntersectionObserver((entries, obs) => {
      entries.forEach((e) => {
        if (e.isIntersecting) {
          e.target.classList.add('in');
          obs.unobserve(e.target);
        }
      });
    }, { threshold: 0.4 });
    $$('.reveal-head').forEach((h) => headIO.observe(h));

    if (!reduce) {
      const revealIO = new IntersectionObserver((entries, obs) => {
        entries.forEach((e) => {
          if (e.isIntersecting) {
            e.target.classList.add('is-visible');
            obs.unobserve(e.target);
          }
        });
      }, { threshold: 0.12, rootMargin: '0px 0px -30px 0px' });
      $$('.reveal-up').forEach((el) => revealIO.observe(el));
    }
  }
})();
