(function () {
  'use strict';

  const HERO_ROLES = [
    'Full Stack Developer',
    'Laravel Developer',
    'MERN Stack Developer',
    'PHP Developer',
  ];
  const TYPE_SPEED = 180;      /* ms per letter while typing */
  const ERASE_SPEED = 100;     /* ms per letter while erasing */
  const PAUSE_FULL = 3500;     /* pause when text is complete */
  const PAUSE_EMPTY = 800;     /* pause before typing again */
  const MARQUEE_SPEED = 0.45;  /* px per frame — lower = slower scroll */

  /* ── Shared typewriter: type → pause → erase → next phrase → repeat ── */
  function runTypewriterLoop(el, phrases, startDelay) {
    if (!el || !phrases.length) return;

    let phraseIndex = 0;
    let charIndex = 0;
    let deleting = false;

    function step() {
      const current = phrases[phraseIndex];
      if (!deleting) {
        charIndex += 1;
        el.textContent = current.slice(0, charIndex);
        if (charIndex >= current.length) {
          setTimeout(() => {
            deleting = true;
            step();
          }, PAUSE_FULL);
          return;
        }
        setTimeout(step, TYPE_SPEED);
      } else {
        charIndex -= 1;
        el.textContent = current.slice(0, charIndex);
        if (charIndex <= 0) {
          deleting = false;
          phraseIndex = (phraseIndex + 1) % phrases.length;
          setTimeout(step, PAUSE_EMPTY);
          return;
        }
        setTimeout(step, ERASE_SPEED);
      }
    }

    el.textContent = '';
    setTimeout(step, startDelay);
  }

  /* ── Role typewriter: I'm a [Full Stack Developer | …] ── */
  function initRoleTypewriter() {
    runTypewriterLoop(document.getElementById('roleTypewriter'), HERO_ROLES, 600);
  }

  /* ── Tech stack marquee: right → left (JS drives transform) ── */
  function initMarquee() {
    document.querySelectorAll('.marquee-wrap').forEach((wrap) => {
      const track = wrap.querySelector('.marquee-track');
      if (!track || track.dataset.marqueeInit === 'true') return;
      track.dataset.marqueeInit = 'true';
      track.classList.add('is-js-marquee');

      const items = Array.from(track.children);
      if (items.length === 0) return;

      if (items.length % 2 !== 0) {
        items.forEach((item) => track.appendChild(item.cloneNode(true)));
      }

      let offset = 0;
      let paused = false;
      let halfWidth = 0;
      const speed = MARQUEE_SPEED;

      function measure() {
        halfWidth = track.scrollWidth / 2;
      }

      measure();
      window.addEventListener('resize', measure, { passive: true });
      window.addEventListener('load', measure);
      if (document.fonts?.ready) document.fonts.ready.then(measure);

      wrap.addEventListener('mouseenter', () => { paused = true; });
      wrap.addEventListener('mouseleave', () => { paused = false; });

      function tick() {
        if (halfWidth <= 0) measure();
        if (!paused && halfWidth > 0) {
          offset += speed;
          if (offset >= halfWidth) offset -= halfWidth;
          track.style.transform = `translate3d(-${offset}px, 0, 0)`;
        }
        requestAnimationFrame(tick);
      }

      requestAnimationFrame(tick);
    });
  }

  function initPageLoad() {
    document.body.classList.remove('is-loading');
    document.body.classList.add('is-loaded');
  }

  function boot() {
    initRoleTypewriter();
    initMarquee();
    initPageLoad();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
  window.addEventListener('load', () => {
    initMarquee();
    initPageLoad();
  });

  /* Scroll progress + nav + parallax */
  const scrollProgress = document.getElementById('scrollProgress');
  const mainNav = document.getElementById('mainNav');
  const heroBg = document.querySelector('.hero-bg');
  const heroGrid = document.querySelector('.hero-grid');
  const heroVisual = document.querySelector('.hero-visual-wrap');
  const scrollHint = document.querySelector('.scroll-hint');
  const sections = document.querySelectorAll('section[id]');
  const navAnchors = document.querySelectorAll('.nav-links--bar a[href^="#"], .nav-drawer a[href^="#"], a.nav-cta--bar[href^="#"]');

  function syncMobileNavHeight() {
    if (!mainNav || window.innerWidth > 768) return;
    const bar = mainNav.querySelector('.nav-inner');
    if (!bar) return;
    const h = Math.ceil(bar.getBoundingClientRect().height);
    if (h > 0) document.documentElement.style.setProperty('--nav-bar-h', `${h}px`);
  }
  syncMobileNavHeight();
  window.addEventListener('resize', syncMobileNavHeight, { passive: true });
  if (document.fonts?.ready) document.fonts.ready.then(syncMobileNavHeight);
  window.addEventListener('load', syncMobileNavHeight);

  const onScroll = () => {
    const scrollY = window.scrollY;
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;
    const progress = docHeight > 0 ? (scrollY / docHeight) * 100 : 0;
    if (scrollProgress) scrollProgress.style.width = progress + '%';
    if (mainNav) mainNav.classList.toggle('is-scrolled', scrollY > 40);

    if (scrollY < window.innerHeight) {
      const factor = scrollY * 0.35;
      if (heroBg) heroBg.style.transform = `translateY(${factor * 0.4}px)`;
      if (heroGrid) heroGrid.style.transform = `translateY(${factor * 0.25}px)`;
      if (heroVisual) heroVisual.style.transform = `translateY(${-factor * 0.2}px)`;
    }

    if (scrollHint) {
      scrollHint.style.opacity = Math.max(0, 1 - scrollY / 280);
    }

    let current = '';
    sections.forEach(section => {
      if (scrollY >= section.offsetTop - 120) current = section.id;
    });
    navAnchors.forEach(a => {
      a.classList.toggle('is-active', a.getAttribute('href') === '#' + current);
    });
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* Intersection observers */
  const revealObserver = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add('visible');
      entry.target.querySelectorAll('.split-line').forEach((line, i) => {
        setTimeout(() => line.classList.add('visible'), i * 90);
      });
      if (entry.target.classList.contains('section-eyebrow')) {
        entry.target.classList.add('visible');
      }
      revealObserver.unobserve(entry.target);
    });
  }, { threshold: 0.08, rootMargin: '0px 0px 0px 0px' });

  document.querySelectorAll('.reveal').forEach(el => {
    if (!el.dataset.reveal) el.dataset.reveal = 'up';
    revealObserver.observe(el);
  });

  const staggerObserver = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add('visible');
      staggerObserver.unobserve(entry.target);
    });
  }, { threshold: 0.05, rootMargin: '0px 0px 0px 0px' });

  document.querySelectorAll('.reveal-stagger').forEach(el => staggerObserver.observe(el));

  const sectionFadeObserver = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('in-view');
      }
    });
  }, { threshold: 0.05, rootMargin: '0px 0px -5% 0px' });
  document.querySelectorAll('.section-fade').forEach(el => sectionFadeObserver.observe(el));

  window.addEventListener('load', () => {
    setTimeout(() => {
      document.querySelectorAll('.reveal:not(.visible)').forEach(el => {
        const rect = el.getBoundingClientRect();
        if (rect.top < window.innerHeight * 1.1) el.classList.add('visible');
      });
      document.querySelectorAll('.reveal-stagger:not(.visible)').forEach(el => {
        const rect = el.getBoundingClientRect();
        if (rect.top < window.innerHeight * 1.1) el.classList.add('visible');
      });
    }, 1200);
  });

  function buildSlotCounter(el) {
    const target = parseInt(el.dataset.count, 10);
    const suffixEl = el.querySelector('.suffix');
    const suffixHTML = suffixEl ? suffixEl.outerHTML : '';
    el.innerHTML = '';
    String(target).split('').forEach((digit, i) => {
      const slot = document.createElement('span');
      slot.className = 'slot-digit';
      const inner = document.createElement('span');
      inner.className = 'slot-digit-inner';
      for (let n = 0; n <= 9; n++) {
        const s = document.createElement('span');
        s.textContent = n;
        inner.appendChild(s);
      }
      slot.appendChild(inner);
      el.appendChild(slot);
      setTimeout(() => {
        inner.style.transform = `translateY(-${parseInt(digit, 10) * 10}%)`;
      }, 200 + i * 120);
    });
    if (suffixHTML) el.insertAdjacentHTML('beforeend', suffixHTML);
  }

  const statObserver = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      buildSlotCounter(entry.target);
      statObserver.unobserve(entry.target);
    });
  }, { threshold: 0.5 });
  document.querySelectorAll('[data-count]').forEach(el => statObserver.observe(el));

  document.querySelectorAll('.project-card').forEach(card => {
    card.addEventListener('mousemove', e => {
      const rect = card.getBoundingClientRect();
      const x = (e.clientX - rect.left) / rect.width - 0.5;
      const y = (e.clientY - rect.top) / rect.height - 0.5;
      card.style.transform = `perspective(800px) rotateY(${x * 6}deg) rotateX(${-y * 6}deg) translateY(-6px)`;
    });
    card.addEventListener('mouseleave', () => {
      card.style.transform = '';
    });
  });

  const projectTabs = document.querySelectorAll('.project-tab');
  const projectPanels = document.querySelectorAll('.project-group[role="tabpanel"]');
  projectTabs.forEach(tab => {
    tab.addEventListener('click', () => {
      const targetId = tab.dataset.tabTarget;
      projectTabs.forEach(t => {
        const isActive = t === tab;
        t.classList.toggle('active', isActive);
        t.setAttribute('aria-selected', String(isActive));
      });
      projectPanels.forEach(panel => {
        const show = panel.id === targetId;
        panel.classList.toggle('is-hidden', !show);
        if (show) {
          const grid = panel.querySelector('.reveal-stagger');
          if (grid) {
            grid.classList.remove('visible');
            requestAnimationFrame(() => grid.classList.add('visible'));
          }
        }
      });
    });
  });

  const backToTopBtn = document.getElementById('backToTopBtn');
  if (backToTopBtn) {
    const toggleBackToTop = () => backToTopBtn.classList.toggle('visible', window.scrollY > 420);
    window.addEventListener('scroll', toggleBackToTop, { passive: true });
    toggleBackToTop();
    backToTopBtn.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));
  }

  const navToggle = document.getElementById('navToggle');
  const navDrawer = document.getElementById('navDrawer');
  const navBackdrop = document.getElementById('navBackdrop');

  function setNavOpen(open) {
    if (!navDrawer || !navToggle) return;
    const isOpen = Boolean(open);
    navDrawer.classList.toggle('open', isOpen);
    navToggle.classList.toggle('is-open', isOpen);
    navBackdrop?.classList.toggle('is-visible', isOpen);
    document.body.classList.toggle('nav-open', isOpen);
    mainNav?.classList.toggle('menu-open', isOpen);
    navDrawer.setAttribute('aria-hidden', String(!isOpen));
    navToggle.setAttribute('aria-expanded', String(isOpen));
    navToggle.setAttribute('aria-label', isOpen ? 'Close menu' : 'Open menu');
  }

  if (navToggle && navDrawer) {
    navToggle.addEventListener('click', () => setNavOpen(!navDrawer.classList.contains('open')));
    navBackdrop?.addEventListener('click', () => setNavOpen(false));
    navDrawer.querySelectorAll('a').forEach(a => {
      a.addEventListener('click', () => setNavOpen(false));
    });
    document.addEventListener('keydown', e => {
      if (e.key === 'Escape' && navDrawer.classList.contains('open')) setNavOpen(false);
    });
    window.addEventListener('resize', () => {
      syncMobileNavHeight();
      if (window.innerWidth > 768 && navDrawer.classList.contains('open')) setNavOpen(false);
    });
  }
})();
