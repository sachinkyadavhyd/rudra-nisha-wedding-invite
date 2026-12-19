(function () {
  let currentLang = 'en';
  let shlokaTimers = [];
  let isScrollUnrolled = false;
  let customWishes = [];

  const WHATSAPP_NUMBER = '919824727729';
  const VENUE_CAL_LOCATION = 'Crown Palace Resort, Nava Faliya, Opp. Naroli Check Post, Naroli';

  function buildGoogleCalendarUrl(title, startLocal, endLocal, details) {
    const params = new URLSearchParams({
      action: 'TEMPLATE',
      text: title,
      dates: `${startLocal}/${endLocal}`,
      ctz: 'Asia/Kolkata',
      location: VENUE_CAL_LOCATION,
      details: details || 'Cordially invited by Bhatt Parivar'
    });
    return `https://calendar.google.com/calendar/render?${params.toString()}`;
  }

  function clearShlokaTimers() {
    shlokaTimers.forEach((t) => clearTimeout(t));
    shlokaTimers = [];
  }

  function renderShloka(t) {
    clearShlokaTimers();
    const titleEl = document.getElementById('shloka-title');
    const verseEl = document.getElementById('shloka-verse');
    titleEl.classList.remove('show');
    titleEl.textContent = t.shlokaTitle;

    verseEl.innerHTML = '';
    const words = t.shlokaVerse.split(' ');
    const spans = words.map((word) => {
      const span = document.createElement('span');
      span.className = 'shloka-word';
      span.textContent = word;
      verseEl.appendChild(span);
      return span;
    });

    shlokaTimers.push(
      setTimeout(() => titleEl.classList.add('show'), 120)
    );

    spans.forEach((span, idx) => {
      shlokaTimers.push(
        setTimeout(() => span.classList.add('visible'), 360 + idx * 145)
      );
    });
  }

  function renderWishesFeed(t) {
    const feed = document.getElementById('wishes-feed');
    feed.innerHTML = '';
    const all = [...customWishes, ...t.sampleWishes];
    all.slice(0, 3).forEach((item, idx) => {
      const box = document.createElement('div');
      box.className = 'wish-bubble anim-text';
      box.style.setProperty('--stagger', String(5 + idx));
      const pText = document.createElement('p');
      pText.className = 'wish-bubble-text';
      pText.textContent = item.text;
      const pAuth = document.createElement('p');
      pAuth.className = 'wish-bubble-author';
      pAuth.textContent = item.author;
      box.appendChild(pText);
      box.appendChild(pAuth);
      feed.appendChild(box);
    });
  }

  function renderEvents(t) {
    const track = document.getElementById('events-track');
    const dotsWrap = document.getElementById('events-dots');
    track.innerHTML = '';
    dotsWrap.innerHTML = '';

    EVENTS_DATA.forEach((ev, idx) => {
      const slide = document.createElement('div');
      slide.className = `event-slide ${idx === 0 ? 'active-slide' : ''}`;
      slide.dataset.index = String(idx);

      const card = document.createElement('article');
      card.className = 'event-poster-card';
      card.setAttribute('role', 'button');
      card.setAttribute('tabindex', '0');
      if (ev.themeBg) card.style.background = ev.themeBg;
      if (ev.themeBorder) card.style.borderColor = ev.themeBorder;

      const artImg = document.createElement('img');
      artImg.src = ev.art;
      artImg.alt = '';
      artImg.className = `event-art ${ev.artPos}`;
      card.appendChild(artImg);

      if (ev.artSecondary) {
        const secImg = document.createElement('img');
        secImg.src = ev.artSecondary;
        secImg.alt = '';
        secImg.className = `event-art ${ev.artSecondaryPos}`;
        card.appendChild(secImg);
      }

      const textWrap = document.createElement('div');
      textWrap.className = `event-text-wrap ${ev.textAlign}`;

      const dateNum = document.createElement('div');
      dateNum.className = 'event-date-num';
      dateNum.textContent =
        currentLang === 'gu' ? ev.dateNumGu : currentLang === 'hi' ? ev.dateNumHi : ev.dateNum;

      const dayLine = document.createElement('div');
      dayLine.className = 'event-date-day';
      dayLine.textContent = ev.dayLine[currentLang];

      const desc = document.createElement('p');
      desc.className = 'event-desc';
      desc.textContent = ev.desc[currentLang];

      const title = document.createElement('h3');
      title.className = 'event-name';
      title.textContent = ev.title[currentLang];

      const time = document.createElement('p');
      time.className = 'event-time';
      time.textContent = ev.time[currentLang];

      textWrap.appendChild(dateNum);
      textWrap.appendChild(dayLine);
      textWrap.appendChild(desc);
      textWrap.appendChild(title);
      textWrap.appendChild(time);

      if (ev.extraTime) {
        const extra = document.createElement('p');
        extra.className = 'event-extra-time';
        extra.textContent = ev.extraTime[currentLang];
        textWrap.appendChild(extra);
      }

      const venue = document.createElement('p');
      venue.className = 'event-venue-line';
      venue.textContent = ev.venue[currentLang];
      textWrap.appendChild(venue);

      card.appendChild(textWrap);

      const badge = document.createElement('span');
      badge.className = 'tap-expand-badge';
      badge.textContent = t.tapFullHint;
      card.appendChild(badge);

      card.addEventListener('click', () => openEventModal(ev));
      card.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          openEventModal(ev);
        }
      });

      slide.appendChild(card);
      track.appendChild(slide);

      const pDot = document.createElement('button');
      pDot.type = 'button';
      pDot.className = `c-dot ${idx === 0 ? 'active' : ''}`;
      pDot.setAttribute('aria-label', ev.title[currentLang]);
      pDot.addEventListener('click', () => {
        slide.scrollIntoView({ behavior: 'smooth', block: 'nearest', inline: 'center' });
      });
      dotsWrap.appendChild(pDot);
    });
  }

  function openEventModal(ev) {
    const t = TRANSLATIONS[currentLang];
    const modal = document.getElementById('event-modal');
    const modalCard = modal.querySelector('.event-modal-card');
    if (ev.themeBg) modalCard.style.background = ev.themeBg;
    if (ev.themeBorder) modalCard.style.borderColor = ev.themeBorder;
    const body = document.getElementById('modal-event-body');
    body.innerHTML = '';

    const art = document.createElement('img');
    art.src = ev.artSecondary || ev.art;
    art.alt = '';
    art.className = 'modal-event-art';
    body.appendChild(art);

    const dateBadge = document.createElement('p');
    dateBadge.className = 'section-eyebrow';
    dateBadge.textContent = `${
      currentLang === 'gu' ? ev.dateNumGu : currentLang === 'hi' ? ev.dateNumHi : ev.dateNum
    } ${ev.dayLine[currentLang]}`;
    body.appendChild(dateBadge);

    const title = document.createElement('h3');
    title.id = 'modal-event-title';
    title.className = 'section-title';
    title.textContent = ev.title[currentLang];
    body.appendChild(title);

    const desc = document.createElement('p');
    desc.className = 'italic-subtitle';
    desc.style.margin = '12px 0';
    desc.textContent = ev.desc[currentLang];
    body.appendChild(desc);

    const time = document.createElement('p');
    time.className = 'event-time';
    time.textContent = ev.time[currentLang];
    body.appendChild(time);

    if (ev.extraTime) {
      const extra = document.createElement('p');
      extra.className = 'event-extra-time';
      extra.textContent = ev.extraTime[currentLang];
      body.appendChild(extra);
    }

    const venue = document.createElement('p');
    venue.className = 'event-venue-line';
    venue.style.marginTop = '6px';
    venue.textContent = ev.venue[currentLang];
    body.appendChild(venue);

    const calBtn = document.createElement('a');
    calBtn.className = 'pill-btn';
    calBtn.style.marginTop = '16px';
    calBtn.target = '_blank';
    calBtn.rel = 'noopener noreferrer';
    calBtn.href = buildGoogleCalendarUrl(
      `Rudra & Nisha — ${ev.title.en}`,
      ev.calStart,
      ev.calEnd,
      ev.desc.en
    );
    calBtn.textContent = `📅 ${t.addEventCal}`;
    body.appendChild(calBtn);

    modal.hidden = false;
  }

  function tagLiveTextAnimations() {
    // Annotate static text elements per card so every element animates cleanly into view
    const cardSelectors = {
      '#card-families': ['.deity-grace', '.italic-subtitle:not(.bride-parents)', '.family-couple-name', '.small-and', '.bride-parents', '.auspicious-line'],
      '#card-celebrations': ['.celebrations-header .section-eyebrow', '.celebrations-header .section-title', '.swipe-hint', '.carousel-dots'],
      '#card-wishes': ['.wishes-container .section-eyebrow', '.wishes-container .section-title', '#wish-name', '#wish-message', '.wishes-form .pill-btn'],
      '#card-rsvp': ['.card-inner-center > .italic-subtitle', '.rsvp-heading', '.rsvp-contact-card'],
      '#card-venue': ['.venue-content .section-eyebrow', '.venue-title', '.venue-address', '.venue-note', '.maps-btn']
    };

    Object.entries(cardSelectors).forEach(([cardSel, sels]) => {
      const card = document.querySelector(cardSel);
      if (!card) return;
      let idx = 0;
      sels.forEach((sel) => {
        card.querySelectorAll(sel).forEach((el) => {
          el.classList.add('anim-text');
          el.style.setProperty('--stagger', String(idx++));
          if (el.matches('.family-couple-name, .section-title, .rsvp-heading, .venue-title')) {
            el.classList.add('live-float', 'live-shimmer');
          }
        });
      });
    });
  }

  function retriggerVisibleAnimations() {
    document.querySelectorAll('.reveal-card.is-visible').forEach((card) => {
      card.classList.remove('is-visible');
      void card.offsetWidth;
      card.classList.add('is-visible');
    });
  }

  function applyLanguage(lang) {
    if (!TRANSLATIONS[lang]) lang = 'en';
    currentLang = lang;
    document.documentElement.setAttribute('data-lang', lang);
    document.documentElement.setAttribute('lang', lang);

    const t = TRANSLATIONS[lang];
    document.title = t.pageTitle;

    document.querySelectorAll('.lang-btn').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.lang === lang);
    });

    document.querySelectorAll('[data-i18n]').forEach((el) => {
      const key = el.getAttribute('data-i18n');
      if (t[key] !== undefined) {
        el.textContent = t[key];
      }
    });

    document.getElementById('wish-name').placeholder = t.wishNamePlaceholder;
    document.getElementById('wish-message').placeholder = t.wishMsgPlaceholder;

    document.getElementById('main-calendar-btn').href = buildGoogleCalendarUrl(
      "Rudra & Nisha's Wedding (Hastmelap)",
      '20270212T110000',
      '20270212T160000',
      'Varayatra: 11:00 AM | Hastmelap: 12:39 PM | Swaruchi Bhojan: 1:00 PM\nBhatt Parivar cordially invites you!'
    );

    renderShloka(t);
    renderEvents(t);
    renderWishesFeed(t);
    tagLiveTextAnimations();
    retriggerVisibleAnimations();
  }

  // Continuous ambient golden shimmer + burst rose & lotus petals on scroll tap
  const petalEngine = (function () {
    const canvas = document.getElementById('petals-canvas');
    const ctx = canvas.getContext('2d');
    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    function resize() {
      canvas.width = window.innerWidth * dpr;
      canvas.height = window.innerHeight * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    resize();
    window.addEventListener('resize', resize);

    const W = () => window.innerWidth;
    const H = () => window.innerHeight;
    const palette = ['#e5738a', '#f29cb0', '#d94e67', '#f6bfd0', '#e6a6b6'];

    // Ambient particles always drifting softly across the invitation
    const ambientMotes = Array.from({ length: 18 }, (_, i) => ({
      isPetal: i % 3 === 0,
      x: Math.random() * W(),
      y: Math.random() * H(),
      vx: (Math.random() - 0.5) * 0.35,
      vy: i % 3 === 0 ? 0.55 + Math.random() * 0.45 : -0.25 - Math.random() * 0.25,
      size: i % 3 === 0 ? 5.5 + Math.random() * 4.5 : 1.5 + Math.random() * 1.8,
      rot: Math.random() * Math.PI * 2,
      vRot: (Math.random() - 0.5) * 0.02,
      phase: Math.random() * Math.PI * 2,
      color: i % 3 === 0 ? palette[i % palette.length] : '#c9a34e',
      alpha: i % 3 === 0 ? 0.42 : 0.32
    }));

    let burstPetals = [];
    let burstEndTime = 0;

    function triggerBurst(durationMs = 7000) {
      burstEndTime = performance.now() + durationMs;
      burstPetals = [];
      for (let i = 0; i < 56; i++) {
        const immediate = i < 22;
        burstPetals.push({
          x: Math.random() * W(),
          y: immediate ? Math.random() * (H() * 0.35) : -20 - Math.random() * 260,
          vx: (Math.random() - 0.5) * 0.9,
          vy: 1.7 + Math.random() * 1.9,
          size: 7 + Math.random() * 9,
          rot: Math.random() * Math.PI * 2,
          vRot: (Math.random() - 0.5) * 0.055,
          swayAmp: 0.5 + Math.random() * 1.1,
          swayFreq: 0.015 + Math.random() * 0.02,
          phase: Math.random() * Math.PI * 2,
          color: palette[i % palette.length],
          alpha: 0.86
        });
      }
    }

    function drawPetal(x, y, size, rot, color, alpha) {
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(rot);
      ctx.globalAlpha = alpha;
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.moveTo(0, -size);
      ctx.bezierCurveTo(size * 0.8, -size * 0.4, size * 0.7, size * 0.7, 0, size);
      ctx.bezierCurveTo(-size * 0.7, size * 0.7, -size * 0.8, -size * 0.4, 0, -size);
      ctx.fill();
      ctx.restore();
    }

    function loop(now) {
      ctx.clearRect(0, 0, W(), H());

      for (const m of ambientMotes) {
        m.phase += 0.015;
        m.x += m.vx + Math.sin(m.phase) * 0.25;
        m.y += m.vy;
        m.rot += m.vRot;
        if (m.y > H() + 20) { m.y = -15; m.x = Math.random() * W(); }
        if (m.y < -20) { m.y = H() + 15; m.x = Math.random() * W(); }
        if (m.x > W() + 20) m.x = -15;
        if (m.x < -20) m.x = W() + 15;

        if (m.isPetal) {
          drawPetal(m.x, m.y, m.size, m.rot, m.color, m.alpha);
        } else {
          ctx.save();
          ctx.globalAlpha = m.alpha * (0.65 + 0.35 * Math.sin(m.phase * 2));
          ctx.fillStyle = m.color;
          ctx.beginPath();
          ctx.arc(m.x, m.y, m.size, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }
      }

      if (burstPetals.length > 0) {
        const remaining = burstEndTime - now;
        const fade = remaining < 1400 ? Math.max(0, remaining / 1400) : 1;
        let anyAlive = false;

        for (const p of burstPetals) {
          p.phase += p.swayFreq;
          p.x += p.vx + Math.sin(p.phase) * p.swayAmp;
          p.y += p.vy;
          p.rot += p.vRot;

          if (p.y > H() + 30 && remaining > 2000) {
            p.y = -20;
            p.x = Math.random() * W();
          }

          if (p.y <= H() + 30 && fade > 0.01) {
            anyAlive = true;
            drawPetal(p.x, p.y, p.size, p.rot, p.color, p.alpha * fade);
          }
        }

        if (!anyAlive && remaining <= 0) {
          burstPetals = [];
        }
      }

      requestAnimationFrame(loop);
    }

    requestAnimationFrame(loop);
    return { triggerBurst };
  })();

  function setupInteractions() {
    document.querySelectorAll('.lang-btn').forEach((btn) => {
      btn.addEventListener('click', () => applyLanguage(btn.dataset.lang));
    });

    const scrollEl = document.getElementById('paper-scroll');
    const touchCueEl = document.getElementById('scroll-touch-cue');
    function openScroll() {
      if (!isScrollUnrolled) {
        isScrollUnrolled = true;
        scrollEl.classList.add('unrolled');
        scrollEl.setAttribute('aria-expanded', 'true');
        if (touchCueEl) touchCueEl.classList.add('hidden');
        petalEngine.triggerBurst(7000);
      }
    }
    scrollEl.addEventListener('click', (e) => {
      if (e.target.closest('.date-calendar-btn')) return;
      openScroll();
    });
    scrollEl.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        openScroll();
      }
    });

    // Reveal every card smoothly on scroll (and re-trigger on enter)
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
          }
        });
      },
      { threshold: 0.12 }
    );
    document.querySelectorAll('.reveal-card').forEach((card) => observer.observe(card));

    const track = document.getElementById('events-track');
    document.getElementById('events-prev').addEventListener('click', () => {
      track.scrollBy({ left: -track.clientWidth * 0.78, behavior: 'smooth' });
    });
    document.getElementById('events-next').addEventListener('click', () => {
      track.scrollBy({ left: track.clientWidth * 0.78, behavior: 'smooth' });
    });

    let scrollSyncTimer;
    track.addEventListener('scroll', () => {
      clearTimeout(scrollSyncTimer);
      scrollSyncTimer = setTimeout(() => {
        const slides = Array.from(track.querySelectorAll('.event-slide'));
        const center = track.scrollLeft + track.clientWidth / 2;
        let closestIdx = 0;
        let minDist = Infinity;
        slides.forEach((slide, idx) => {
          const slideCenter = slide.offsetLeft + slide.offsetWidth / 2;
          const dist = Math.abs(center - slideCenter);
          if (dist < minDist) {
            minDist = dist;
            closestIdx = idx;
          }
        });
        slides.forEach((s, i) => s.classList.toggle('active-slide', i === closestIdx));
        document.querySelectorAll('#events-dots .c-dot').forEach((dot, i) => {
          dot.classList.toggle('active', i === closestIdx);
        });
      }, 60);
    });

    const modal = document.getElementById('event-modal');
    document.getElementById('modal-close-btn').addEventListener('click', () => {
      modal.hidden = true;
    });
    modal.addEventListener('click', (e) => {
      if (e.target === modal) modal.hidden = true;
    });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && !modal.hidden) modal.hidden = true;
    });

    document.getElementById('wishes-form').addEventListener('submit', (e) => {
      e.preventDefault();
      const nameInput = document.getElementById('wish-name');
      const msgInput = document.getElementById('wish-message');
      const name = nameInput.value.trim();
      const msg = msgInput.value.trim();
      if (!name || !msg) return;

      customWishes.unshift({ text: `“${msg}”`, author: name.toUpperCase() });
      renderWishesFeed(TRANSLATIONS[currentLang]);
      retriggerVisibleAnimations();

      const waText = `Wedding Wishes for Rudra & Nisha 💐\n\n"${msg}"\n— ${name}`;
      const waUrl = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(waText)}`;
      window.open(waUrl, '_blank', 'noopener,noreferrer');

      nameInput.value = '';
      msgInput.value = '';
    });
  }

  let bgmInitialized = false;
  let coverOpened = false;

  function setupBgm() {
    if (bgmInitialized) return;
    const audio = document.getElementById('bgm-audio');
    const toggleBtn = document.getElementById('bgm-toggle');
    if (!audio || !toggleBtn) return;
    bgmInitialized = true;

    audio.volume = 0.72;
    let userPaused = false;
    let unlocked = false;

    const unlockEvents = ['pointerdown', 'pointerup', 'touchstart', 'touchend', 'mousedown', 'click', 'keydown', 'wheel'];

    function removeUnlockListeners() {
      unlocked = true;
      unlockEvents.forEach((evt) => document.removeEventListener(evt, onFirstGesture, true));
    }

    function syncButton() {
      const playing = !audio.paused && !audio.ended;
      toggleBtn.classList.toggle('is-playing', playing);
      toggleBtn.setAttribute('aria-pressed', playing ? 'true' : 'false');
      if (playing && !unlocked) removeUnlockListeners();
    }

    audio.addEventListener('play', syncButton);
    audio.addEventListener('playing', syncButton);
    audio.addEventListener('pause', syncButton);
    audio.addEventListener('ended', syncButton);

    function tryPlay() {
      if (userPaused) return;
      const p = audio.play();
      if (p && typeof p.then === 'function') {
        p.then(() => {
          syncButton();
          removeUnlockListeners();
        }).catch(() => {
          syncButton();
        });
      }
    }

    function onFirstGesture(e) {
      if (e.target.closest('#bgm-toggle')) return;
      tryPlay();
    }

    unlockEvents.forEach((evt) => document.addEventListener(evt, onFirstGesture, { capture: true, passive: true }));

    // Welcome Cover: single tap opens invite & starts BGM synchronously inside gesture
    const curtain = document.getElementById('welcome-curtain');
    function openInviteCover() {
      if (coverOpened) return;
      coverOpened = true;
      userPaused = false;
      tryPlay();
      if (curtain) {
        curtain.classList.add('opened');
        setTimeout(() => { curtain.hidden = true; }, 680);
      }
      document.body.classList.remove('cover-locked');
      renderShloka(TRANSLATIONS[currentLang]);
      petalEngine.triggerBurst(4500);
    }

    if (curtain) {
      curtain.addEventListener('click', openInviteCover);
      curtain.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          openInviteCover();
        }
      });
    }

    // Also try immediate autoplay in case browser allows it
    tryPlay();

    toggleBtn.addEventListener('click', () => {
      if (audio.paused) {
        userPaused = false;
        tryPlay();
      } else {
        userPaused = true;
        audio.pause();
      }
    });
  }

  setupBgm();

  document.addEventListener('DOMContentLoaded', () => {
    const params = new URLSearchParams(window.location.search);
    const initialLang = params.get('lang');
    setupBgm();
    setupInteractions();
    applyLanguage(initialLang && TRANSLATIONS[initialLang] ? initialLang : 'en');
  });
})();
