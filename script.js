/* =============================================
   SYED SONS EYE CLINIC — JavaScript
   ============================================= */

(function () {
  'use strict';

  const $  = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // ─── THEME ────────────────────────────────
  const themeToggle = $('#themeToggle');
  const storedTheme = localStorage.getItem('theme');
  const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;

  function applyTheme(theme) {
    document.documentElement.setAttribute('data-theme', theme);
    themeToggle.innerHTML = theme === 'dark'
      ? '<i class="fa-solid fa-sun"></i>'
      : '<i class="fa-solid fa-moon"></i>';
  }
  applyTheme(storedTheme || (prefersDark ? 'dark' : 'light'));

  themeToggle.addEventListener('click', () => {
    const next = document.documentElement.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
    localStorage.setItem('theme', next);
    applyTheme(next);
  });

  // ─── NAVBAR ───────────────────────────────
  const navbar   = $('#navbar');
  const navMenu  = $('#navMenu');
  const hamburger = $('#hamburger');
  const navScrim = $('#navScrim');
  const progress = $('#scrollProgress');
  const backTop  = $('#backTop');

  function setMenu(open) {
    navMenu.classList.toggle('open', open);
    hamburger.classList.toggle('open', open);
    hamburger.setAttribute('aria-expanded', String(open));
    navScrim.hidden = !open;
    document.body.style.overflow = open ? 'hidden' : '';
  }

  hamburger.addEventListener('click', () => setMenu(!navMenu.classList.contains('open')));
  navScrim.addEventListener('click', () => setMenu(false));
  $$('a', navMenu).forEach(a => a.addEventListener('click', () => setMenu(false)));

  const sections = $$('section[id]');
  const navLinks = $$('.nav-links a');

  function onScroll() {
    const y = window.scrollY;
    navbar.classList.toggle('scrolled', y > 24);
    backTop.classList.toggle('show', y > 500);

    const max = document.documentElement.scrollHeight - window.innerHeight;
    progress.style.width = `${max > 0 ? (y / max) * 100 : 0}%`;

    const marker = y + window.innerHeight * 0.3;
    let activeId = '';
    sections.forEach(sec => {
      if (marker >= sec.offsetTop) activeId = sec.id;
    });
    navLinks.forEach(link => {
      link.classList.toggle('active', link.getAttribute('href') === `#${activeId}`);
    });
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  backTop.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));

  // ─── HERO SLIDER ──────────────────────────
  const slides = $$('.hero-slide');
  const pager  = $('#heroPager');
  let current = 0;
  let timer;

  function goTo(idx) {
    slides[current].classList.remove('active');
    pager.children[current].classList.remove('active');
    pager.children[current].setAttribute('aria-selected', 'false');
    current = (idx + slides.length) % slides.length;
    slides[current].classList.add('active');
    pager.children[current].classList.add('active');
    pager.children[current].setAttribute('aria-selected', 'true');
  }

  function startAuto() {
    if (reduceMotion) return;
    clearInterval(timer);
    timer = setInterval(() => goTo(current + 1), 5500);
  }

  if (slides.length) {
    slides.forEach((_, i) => {
      const dot = document.createElement('button');
      dot.className = 'hp-dot' + (i === 0 ? ' active' : '');
      dot.setAttribute('role', 'tab');
      dot.setAttribute('aria-label', `Image ${i + 1}`);
      dot.setAttribute('aria-selected', String(i === 0));
      dot.addEventListener('click', () => { goTo(i); startAuto(); });
      pager.appendChild(dot);
    });
    startAuto();
  }

  // ─── COUNTERS ─────────────────────────────
  function animateCount(el) {
    const target = Number(el.dataset.count);
    const suffix = el.dataset.suffix || '';
    if (reduceMotion) { el.textContent = target + suffix; return; }
    const duration = 1100;
    const start = performance.now();
    (function tick(now) {
      const p = Math.min((now - start) / duration, 1);
      el.textContent = Math.round(target * (1 - Math.pow(1 - p, 3))) + suffix;
      if (p < 1) requestAnimationFrame(tick);
    })(start);
  }

  const countObs = new IntersectionObserver((entries, obs) => {
    entries.forEach(e => {
      if (!e.isIntersecting) return;
      animateCount(e.target);
      obs.unobserve(e.target);
    });
  }, { threshold: 0.6 });
  $$('[data-count]').forEach(el => countObs.observe(el));

  // ─── SCROLL REVEAL ────────────────────────
  const srTargets = [
    '.hero-copy', '.hero-visual',
    '.about-media', '.about-text',
    '.clinic-text', '.clinic-img',
    '.sec-head', '.svc-card', '.achieve-card',
    '.gal-item', '.faq-intro', '.faq-item',
    '.contact-left', '.contact-right',
    '.pillar'
  ];

  $$(srTargets.join(',')).forEach(el => {
    el.classList.add('sr');
    const siblings = [...el.parentElement.children].filter(c => c.classList.contains('sr'));
    const idx = siblings.indexOf(el);
    if (idx > 0 && idx <= 5) el.classList.add(`sr-d${idx}`);
  });

  const revealObs = new IntersectionObserver((entries, obs) => {
    entries.forEach(e => {
      if (!e.isIntersecting) return;
      e.target.classList.add('in');
      obs.unobserve(e.target);
    });
  }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
  $$('.sr').forEach(el => revealObs.observe(el));

  // ─── LIGHTBOX ─────────────────────────────
  const lbWrap    = $('#lightbox');
  const lbImg     = $('#lbImg');
  const lbCaption = $('#lbCaption');
  const lbSources = $$('.gal-item img, .achieve-img img');
  let lbIndex = 0;

  function openLb(idx) {
    lbIndex = (idx + lbSources.length) % lbSources.length;
    const img = lbSources[lbIndex];
    lbImg.src = img.src;
    lbImg.alt = img.alt;
    lbCaption.textContent = img.alt;
    lbWrap.classList.add('open');
    document.body.style.overflow = 'hidden';
  }

  function closeLb() {
    lbWrap.classList.remove('open');
    document.body.style.overflow = '';
    lbImg.src = '';
  }

  $$('.gal-item, .achieve-card').forEach(el => {
    el.addEventListener('click', () => {
      const idx = lbSources.indexOf(el.querySelector('img'));
      if (idx !== -1) openLb(idx);
    });
  });

  $('#lbClose').addEventListener('click', closeLb);
  $('#lbPrev').addEventListener('click', () => openLb(lbIndex - 1));
  $('#lbNext').addEventListener('click', () => openLb(lbIndex + 1));
  lbWrap.addEventListener('click', e => { if (e.target === lbWrap) closeLb(); });
  document.addEventListener('keydown', e => {
    if (!lbWrap.classList.contains('open')) return;
    if (e.key === 'Escape') closeLb();
    if (e.key === 'ArrowLeft') openLb(lbIndex - 1);
    if (e.key === 'ArrowRight') openLb(lbIndex + 1);
  });

  // ─── FAQ (one open at a time) ─────────────
  const faqItems = $$('.faq-item');
  faqItems.forEach(item => {
    item.addEventListener('toggle', () => {
      if (!item.open) return;
      faqItems.forEach(other => { if (other !== item) other.open = false; });
    });
  });

  // ─── CONTACT FORM ─────────────────────────
  const form      = $('#contactForm');
  const submitBtn = $('#submitBtn');
  const btnText   = $('#btnText');
  const btnLoad   = $('#btnLoad');
  const formOk    = $('#formOk');

  function validate(input, ok) {
    input.closest('.field').classList.toggle('err', !ok);
    return ok;
  }

  if (form) {
    form.addEventListener('submit', e => {
      e.preventDefault();
      const name  = $('#fName');
      const email = $('#fEmail');
      const msg   = $('#fMsg');
      const emailOk = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.value.trim());

      const valid = [
        validate(name,  name.value.trim().length > 0),
        validate(email, emailOk),
        validate(msg,   msg.value.trim().length > 0)
      ].every(Boolean);

      if (!valid) return;

      submitBtn.disabled = true;
      btnText.hidden = true;
      btnLoad.hidden = false;

      setTimeout(() => {
        submitBtn.disabled = false;
        btnText.hidden = false;
        btnLoad.hidden = true;
        formOk.hidden = false;
        form.reset();
        setTimeout(() => { formOk.hidden = true; }, 7000);
      }, 1400);
    });

    $$('input, textarea', form).forEach(el =>
      el.addEventListener('input', () => el.closest('.field').classList.remove('err'))
    );
  }

  // ─── FOOTER YEAR ──────────────────────────
  $('#year').textContent = new Date().getFullYear();

})();
