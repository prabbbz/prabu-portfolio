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
  ['#hero-roblox-btn', '#roblox-launch-btn', '#roblox-contact-link', '#cta-link'].forEach((sel) => {
    const el = $(sel);
    if (el) el.href = robloxHref;
  });
  const rbxLinkText = $('#roblox-contact-link');
  if (rbxLinkText) {
    try {
      rbxLinkText.textContent = new URL(robloxHref).host;
    } catch (_) {}
  }

  // 2. Giant PORTFOLIO typography auto-fit
  const giant = $('#giant');
  const fit = () => {
    if (!giant) return;
    giant.style.fontSize = '100px';
    giant.style.fontSize = (100 * giant.parentElement.clientWidth / giant.getBoundingClientRect().width) + 'px';
  };
  fit();
  addEventListener('resize', fit);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(fit);

  // 3. Hero Video Autoplay Guard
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

  // 4. Ambient Particle Network Canvas
  const canvas = $('#bg-canvas');
  if (canvas && !reduce) {
    const ctx = canvas.getContext('2d');
    let w = 0, h = 0;
    const mouse = { x: -999, y: -999 };
    const resizeCanvas = () => {
      w = canvas.width = innerWidth;
      h = canvas.height = innerHeight;
    };
    resizeCanvas();
    addEventListener('resize', resizeCanvas);
    if (fine) {
      addEventListener('pointermove', (e) => {
        mouse.x = e.clientX;
        mouse.y = e.clientY;
        root.style.setProperty('--cx', e.clientX + 'px');
        root.style.setProperty('--cy', e.clientY + 'px');
      }, { passive: true });
    }

    const count = Math.min(42, Math.floor(innerWidth / 34));
    const pts = Array.from({ length: count }, () => ({
      x: Math.random() * innerWidth,
      y: Math.random() * innerHeight,
      vx: (Math.random() - 0.5) * 0.35,
      vy: (Math.random() - 0.5) * 0.35,
      r: Math.random() * 1.6 + 0.6
    }));

    const drawCanvas = () => {
      if (!document.hidden) {
        ctx.clearRect(0, 0, w, h);
        for (let i = 0; i < pts.length; i++) {
          const p = pts[i];
          p.x += p.vx;
          p.y += p.vy;
          if (p.x < 0 || p.x > w) p.vx *= -1;
          if (p.y < 0 || p.y > h) p.vy *= -1;

          ctx.beginPath();
          ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
          ctx.fillStyle = 'rgba(255, 42, 56, 0.45)';
          ctx.fill();

          const dxm = p.x - mouse.x;
          const dym = p.y - mouse.y;
          const distM = Math.hypot(dxm, dym);
          if (distM < 170) {
            ctx.beginPath();
            ctx.moveTo(p.x, p.y);
            ctx.lineTo(mouse.x, mouse.y);
            ctx.strokeStyle = `rgba(255, 42, 56, ${(1 - distM / 170) * 0.28})`;
            ctx.lineWidth = 0.8;
            ctx.stroke();
          }

          for (let j = i + 1; j < pts.length; j++) {
            const p2 = pts[j];
            const d = Math.hypot(p.x - p2.x, p.y - p2.y);
            if (d < 130) {
              ctx.beginPath();
              ctx.moveTo(p.x, p.y);
              ctx.lineTo(p2.x, p2.y);
              ctx.strokeStyle = `rgba(255, 255, 255, ${(1 - d / 130) * 0.06})`;
              ctx.lineWidth = 0.6;
              ctx.stroke();
            }
          }
        }
      }
      requestAnimationFrame(drawCanvas);
    };
    requestAnimationFrame(drawCanvas);
  }

  // 5. Tahun & Jam Lokal WIB
  const year = $('#current-year');
  if (year) year.textContent = String(new Date().getFullYear());

  const clock = $('#live-clock');
  if (clock) {
    const tickClock = () => {
      try {
        const str = new Intl.DateTimeFormat('id-ID', {
          timeZone: 'Asia/Jakarta',
          hour: '2-digit',
          minute: '2-digit',
          second: '2-digit',
          hour12: false
        }).format(new Date()).replace(/\./g, ':');
        clock.textContent = str + ' WIB';
      } catch (_) {
        clock.textContent = 'WIB ONLINE';
      }
    };
    tickClock();
    setInterval(tickClock, 1000);
  }

  // 6. Scroll Progress, Sticky Header & Active Section Nav
  const progress = $('#scroll-progress');
  const topbar = $('#topbar');
  const onScroll = () => {
    const max = document.documentElement.scrollHeight - innerHeight;
    if (progress && max > 0) {
      progress.style.transform = `scaleX(${Math.min(1, Math.max(0, scrollY / max))})`;
    }
    if (topbar) topbar.classList.toggle('is-scrolled', scrollY > 24);
  };
  onScroll();
  addEventListener('scroll', onScroll, { passive: true });

  const navLinks = $$('.tb-nav a');
  const sections = ['home', 'projects', 'about', 'workflow', 'contact']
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

  // 7. Kontak Dinamis & Copy Buttons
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
  const makeContactRow = (icon, label, text, href, copyVal) => {
    const li = document.createElement('li');
    li.innerHTML = `<span class="ic">${icon}</span><div class="c-info"><small>${label}</small></div>`;
    const box = $('.c-info', li);
    const el = document.createElement(href ? 'a' : 'span');
    el.textContent = text;
    if (href) {
      el.href = href;
      if (!href.startsWith('mailto:')) {
        el.target = '_blank';
        el.rel = 'noopener noreferrer';
      }
    }
    box.append(el);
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
    makeContactRow('✉︎', 'EMAIL LANGSUNG', mail, 'mailto:' + mail, mail);
    if (cta) {
      cta.href = 'mailto:' + mail + '?subject=' + encodeURIComponent('Diskusi proyek bersama Prabu');
      cta.removeAttribute('target');
      cta.removeAttribute('rel');
    }
  }
  [
    ['GITHUB', config.githubUrl],
    ['INSTAGRAM', config.instagramUrl],
    ['LINKEDIN', config.linkedinUrl]
  ].forEach(([lbl, u]) => {
    const h = u && safeUrl(u);
    if (h) makeContactRow('↗', lbl, new URL(h).host + new URL(h).pathname.replace(/\/$/, ''), h);
  });
  if (rows && nodes.length) rows.prepend(...nodes);

  // 8. Bento 01: Interactive IoT Voltage Simulator
  const barHeights = [34, 52, 44, 68, 56, 78, 64, 86, 72, 90, 76, 84];
  const barsWrap = $('#iot-bars');
  if (barsWrap) {
    barHeights.forEach((h) => {
      const b = document.createElement('i');
      b.style.height = h + '%';
      barsWrap.append(b);
    });
  }

  const iotModes = {
    normal: { base: 12.6, amp: '1.4 A', temp: '33 °C', status: '● KONDISI OPTIMAL', cls: 'ok', led: 'green' },
    load: { base: 11.8, amp: '4.8 A', temp: '39 °C', status: '▲ BEBAN TINGGI · DROP', cls: 'warn', led: 'warn' },
    charge: { base: 14.2, amp: '2.6 A', temp: '36 °C', status: '⚡ PENGISIAN AKTIF', cls: 'charge', led: 'charge' }
  };
  let activeIotMode = 'normal';

  const voltVal = $('#volt-val');
  const iotAmp = $('#iot-amp');
  const iotTemp = $('#iot-temp');
  const iotStatus = $('#iot-status');
  const iotLed = $('#iot-led');
  const waveLine = $('#iot-wave-line');
  const waveFill = $('#iot-wave-fill');

  const applyIotMode = (modeKey) => {
    const m = iotModes[modeKey];
    if (!m) return;
    activeIotMode = modeKey;
    $$('[data-iot-mode]').forEach((b) => b.classList.toggle('is-active', b.dataset.iotMode === modeKey));
    if (voltVal) voltVal.textContent = m.base.toFixed(1);
    if (iotAmp) iotAmp.textContent = m.amp;
    if (iotTemp) iotTemp.textContent = m.temp;
    if (iotStatus) {
      iotStatus.textContent = m.status;
      iotStatus.className = 'iot-status ' + m.cls;
    }
    if (iotLed) iotLed.className = 'led ' + m.led;
  };
  $$('[data-iot-mode]').forEach((btn) => btn.addEventListener('click', () => applyIotMode(btn.dataset.iotMode)));

  if (voltVal && !reduce) {
    let phase = 0;
    setInterval(() => {
      if (document.hidden) return;
      const cfg = iotModes[activeIotMode];
      const jitter = (Math.random() - 0.5) * 0.16;
      const v = cfg.base + jitter;
      voltVal.textContent = v.toFixed(1);

      barHeights.shift();
      const norm = Math.min(96, Math.max(22, ((v - 11.2) / 3.4) * 78 + 20));
      barHeights.push(norm);
      if (barsWrap) {
        [...barsWrap.children].forEach((b, i) => { b.style.height = barHeights[i].toFixed(0) + '%'; });
      }

      if (waveLine && waveFill) {
        phase += 0.9;
        const y1 = 32 + Math.sin(phase) * 14;
        const y2 = 32 + Math.cos(phase + 1.2) * 14;
        const y3 = 32 + Math.sin(phase + 2.4) * 14;
        const d = `M0,${y1.toFixed(1)} Q65,${y2.toFixed(1)} 130,${y3.toFixed(1)} T260,${y1.toFixed(1)}`;
        waveLine.setAttribute('d', d);
        waveFill.setAttribute('d', `${d} L260,64 L0,64 Z`);
      }
    }, 1200);
  }

  // 9. Bento 02: Interactive KairoLys Music Player
  const tracks = [
    { title: '01. Midnight Glass', artist: 'Prabu Sound Lab · Lossless' },
    { title: '02. Neon Drift', artist: 'KairoLys Original · 320kbps' },
    { title: '03. Crimson Pulse', artist: 'Dark UI Session · Hi-Res' }
  ];
  let trackIdx = 0;
  let isPlaying = true;
  let trackProg = 45;

  const kairoSim = $('#kairo-sim');
  const kTitle = $('#k-track-title');
  const kArtist = $('#k-track-artist');
  const kIslandText = $('#k-island-text');
  const kPlay = $('#k-play');
  const kSeek = $('#k-seek');
  const kSeekFill = $('#k-seek-fill');

  const renderTrack = () => {
    const tr = tracks[trackIdx];
    if (kTitle) kTitle.textContent = tr.title;
    if (kArtist) kArtist.textContent = tr.artist;
    if (kIslandText) kIslandText.textContent = isPlaying ? `PLAYING · ${tr.title.slice(4).toUpperCase()}` : 'DYNAMIC ISLAND · PAUSED';
  };

  if (kPlay && kairoSim) {
    kPlay.addEventListener('click', () => {
      isPlaying = !isPlaying;
      kairoSim.classList.toggle('is-paused', !isPlaying);
      kPlay.textContent = isPlaying ? '❚❚' : '▶';
      renderTrack();
    });
    $('#k-prev')?.addEventListener('click', () => {
      trackIdx = (trackIdx - 1 + tracks.length) % tracks.length;
      trackProg = 14;
      if (kSeekFill) kSeekFill.style.width = trackProg + '%';
      renderTrack();
    });
    $('#k-next')?.addEventListener('click', () => {
      trackIdx = (trackIdx + 1) % tracks.length;
      trackProg = 14;
      if (kSeekFill) kSeekFill.style.width = trackProg + '%';
      renderTrack();
    });
    kSeek?.addEventListener('click', (e) => {
      const r = kSeek.getBoundingClientRect();
      trackProg = Math.round(((e.clientX - r.left) / r.width) * 100);
      if (kSeekFill) kSeekFill.style.width = trackProg + '%';
    });
    if (!reduce) {
      setInterval(() => {
        if (!isPlaying || document.hidden) return;
        trackProg = trackProg >= 98 ? 8 : trackProg + 2;
        if (kSeekFill) kSeekFill.style.width = trackProg + '%';
      }, 900);
    }
  }

  // 10. Bento 03: Interactive Roblox Feature Tabs
  const rbxCaption = $('#rbx-caption');
  $$('[data-rbx-info]').forEach((tab) => {
    tab.addEventListener('click', () => {
      $$('[data-rbx-info]').forEach((t) => t.classList.remove('is-active'));
      tab.classList.add('is-active');
      if (rbxCaption) rbxCaption.textContent = tab.dataset.rbxInfo;
    });
  });

  // 11. Bento Category Filter
  const filterBtns = $$('.f-btn');
  const bentoCards = $$('.bento-card');
  filterBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const cat = btn.dataset.filter;
      filterBtns.forEach((b) => b.classList.toggle('is-active', b === btn));
      bentoCards.forEach((card) => {
        const show = cat === 'all' || card.dataset.cat === cat || card.dataset.cat === 'all';
        card.classList.toggle('is-hidden', !show);
      });
    });
  });

  // 12. Interactive Skill Matrix -> Project Highlight
  const skillBtns = $$('#skill-chips button');
  const readout = $('#skill-readout-text');
  const clearSkills = () => {
    skillBtns.forEach((b) => b.classList.remove('is-active'));
    bentoCards.forEach((c) => c.classList.remove('is-highlighted'));
    if (readout) readout.textContent = 'Klik salah satu chip keahlian di atas untuk melihat implementasinya.';
  };
  $('#reset-skill')?.addEventListener('click', clearSkills);

  skillBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const active = btn.classList.contains('is-active');
      clearSkills();
      if (active) return;
      btn.classList.add('is-active');
      if (readout) readout.textContent = `${btn.dataset.skill} → ${btn.dataset.link}`;
      const target = btn.dataset.target;
      if (target && target !== 'all') {
        bentoCards.forEach((c) => {
          if (c.dataset.cat === target) c.classList.add('is-highlighted');
        });
      }
    });
  });

  // 13. Interactive Workflow Steps (Auto-cycle + Click)
  const stepItems = $$('.step-item');
  let stepIdx = 0;
  let stepManual = false;
  const setStep = (idx) => {
    stepItems.forEach((el, i) => el.classList.toggle('is-active', i === idx));
  };
  stepItems.forEach((el, i) => {
    el.addEventListener('click', () => {
      stepManual = true;
      stepIdx = i;
      setStep(i);
    });
  });
  if (stepItems.length && !reduce) {
    setInterval(() => {
      if (stepManual || document.hidden) return;
      stepIdx = (stepIdx + 1) % stepItems.length;
      setStep(stepIdx);
    }, 2600);
  }

  // 14. Project Quick-View Modal
  const projectsData = [
    {
      num: '01',
      cat: 'IOT TELEMETRY · NODEMCU ESP8266',
      title: 'MONITOR TEGANGAN AKI',
      summary: 'Sistem pemantauan kesehatan aki motor berbasis mikrokontroler ESP8266 dengan pengiriman data real-time ke dashboard web PHP & MySQL.',
      points: [
        'Sensor pembagi tegangan presisi dengan deteksi otomatis status Normal, Drop, dan Charging.',
        'Pencatatan log histori tegangan ke database MySQL untuk analisis performa aki.',
        'Dashboard responsif ringan yang dapat dipantau dari browser HP maupun desktop.'
      ],
      tags: ['NODEMCU ESP8266', 'PHP', 'MYSQL', 'IOT DASHBOARD'],
      actionText: 'DISKUSIKAN PROYEK IOT ⟶',
      actionHref: '#contact',
      external: false
    },
    {
      num: '02',
      cat: 'DESKTOP & MOBILE AUDIO APP',
      title: 'KAIROLYS',
      summary: 'Aplikasi streaming dan pemutar musik modern berdesain gelap minimalis dengan fokus pada animasi halus dan elemen antarmuka Dynamic Island.',
      points: [
        'Komponen Dynamic Island interaktif untuk kontrol pemutaran cepat dan status audio.',
        'Antarmuka gelap bernuansa glassmorphism dengan dukungan lirik tersinkronisasi.',
        'Dirancang untuk konsistensi tampilan dan kenyamanan lintas platform.'
      ],
      tags: ['UI / UX ENGINEERING', 'GLASSMORPHISM', 'CROSS-PLATFORM', 'AUDIO'],
      actionText: 'TANYAKAN TENTANG KAIROLYS ⟶',
      actionHref: '#contact',
      external: false
    },
    {
      num: '03',
      cat: 'GAME PORTAL · REYYYUZORA',
      title: 'ROBLOX GAMES PORTAL',
      summary: 'Portal web resmi untuk memamerkan karya game Roblox buatan sendiri, lengkap dengan sistem scripting Luau, peta kustom, dan integrasi komunitas.',
      points: [
        'Pengembangan mekanik permainan, UI kustom, dan penyimpanan data pemain berbasis Luau.',
        'Katalog game terkurasi dengan tautan langsung menuju Roblox dan komunitas Discord.',
        'Terintegrasi dengan MainYuk sebagai portal game browser ringan.'
      ],
      tags: ['ROBLOX STUDIO', 'LUAU', 'GAME DESIGN', 'VERCEL'],
      actionText: 'BUKA PORTAL ROBLOX ↗',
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

  // 15. Kinetic Typography, Counter & 3D Card Tilt + Magnetic Buttons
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

  $$('[data-count]').forEach((el) => {
    const end = parseInt(el.dataset.count, 10);
    if (reduce || !end) return;
    const t0 = performance.now() + 500;
    el.textContent = '00';
    const step = (t) => {
      const p = Math.min(1, Math.max(0, (t - t0) / 1100));
      el.textContent = String(Math.round(end * (1 - Math.pow(1 - p, 3)))).padStart(2, '0');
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
    $$('.tilt-card').forEach((card) => {
      card.addEventListener('pointermove', (e) => {
        const r = card.getBoundingClientRect();
        const nx = (e.clientX - r.left) / r.width - 0.5;
        const ny = (e.clientY - r.top) / r.height - 0.5;
        card.style.setProperty('--rx', (-ny * 4.5).toFixed(2) + 'deg');
        card.style.setProperty('--ry', (nx * 5.5).toFixed(2) + 'deg');
        card.style.setProperty('--mx', (e.clientX - r.left) + 'px');
        card.style.setProperty('--my', (e.clientY - r.top) + 'px');
      });
      card.addEventListener('pointerleave', () => {
        card.style.setProperty('--rx', '0deg');
        card.style.setProperty('--ry', '0deg');
      });
    });

    $$('.magnetic').forEach((el) => {
      el.addEventListener('pointermove', (e) => {
        const r = el.getBoundingClientRect();
        const dx = (e.clientX - (r.left + r.width / 2)) * 0.22;
        const dy = (e.clientY - (r.top + r.height / 2)) * 0.22;
        el.style.transform = `translate3d(${dx.toFixed(1)}px, ${dy.toFixed(1)}px, 0)`;
      });
      el.addEventListener('pointerleave', () => {
        el.style.transform = '';
      });
    });

    const quoteCard = $('#quote-card');
    quoteCard?.addEventListener('pointermove', (e) => {
      const r = quoteCard.getBoundingClientRect();
      quoteCard.style.setProperty('--qx', (e.clientX - r.left) + 'px');
      quoteCard.style.setProperty('--qy', (e.clientY - r.top) + 'px');
    });

    const laptopStage = $('#laptop-stage');
    const laptopScreen = $('#laptop-screen');
    if (laptopStage && laptopScreen) {
      laptopStage.addEventListener('pointermove', (e) => {
        const r = laptopStage.getBoundingClientRect();
        const nx = (e.clientX - r.left) / r.width - 0.5;
        const ny = (e.clientY - r.top) / r.height - 0.5;
        laptopScreen.style.setProperty('--lry', (-13 + nx * 16).toFixed(2) + 'deg');
        laptopScreen.style.setProperty('--lrx', (3 - ny * 12).toFixed(2) + 'deg');
      });
      laptopStage.addEventListener('pointerleave', () => {
        laptopScreen.style.setProperty('--lry', '-13deg');
        laptopScreen.style.setProperty('--lrx', '3deg');
      });
    }
  }

  // 16. Scroll Reveal Observers
  if ('IntersectionObserver' in window) {
    const heads = new IntersectionObserver((es, o) => {
      es.forEach((e) => {
        if (e.isIntersecting) {
          e.target.classList.add('in');
          o.unobserve(e.target);
        }
      });
    }, { threshold: 0.35 });
    $$('.sec-head').forEach((h) => heads.observe(h));

    if (!reduce) {
      const targets = $$('.bento-card, .panel-card, .contact-bento');
      targets.forEach((t) => t.classList.add('will-reveal'));
      const io = new IntersectionObserver((es, o) => {
        es.forEach((e) => {
          if (e.isIntersecting) {
            e.target.classList.add('is-visible');
            o.unobserve(e.target);
          }
        });
      }, { threshold: 0.1 });
      targets.forEach((t) => io.observe(t));
    }
  }
})();
