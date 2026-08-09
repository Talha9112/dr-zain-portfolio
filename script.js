/* =============================================
   SYED SONS EYE CLINIC — JavaScript
   ============================================= */

(function () {
  'use strict';

  // ─── NAVBAR ───────────────────────────────
  const navbar    = document.getElementById('navbar');
  const hamburger = document.getElementById('hamburger');
  const navLinks  = document.getElementById('navLinks');

  window.addEventListener('scroll', () => {
    navbar.classList.toggle('scrolled', window.scrollY > 50);
    document.getElementById('backTop').classList.toggle('show', window.scrollY > 400);
  }, { passive: true });

  hamburger.addEventListener('click', () => {
    navLinks.classList.toggle('open');
  });

  navLinks.querySelectorAll('a').forEach(a => {
    a.addEventListener('click', () => navLinks.classList.remove('open'));
  });

  // Active nav link on scroll
  const sections = [...document.querySelectorAll('section[id]')];
  window.addEventListener('scroll', () => {
    const y = window.scrollY + 100;
    sections.forEach(sec => {
      const link = navLinks.querySelector(`a[href="#${sec.id}"]`);
      if (!link) return;
      link.classList.toggle('active',
        y >= sec.offsetTop && y < sec.offsetTop + sec.offsetHeight
      );
    });
  }, { passive: true });


  // ─── HERO SLIDER ──────────────────────────
  const bgs   = [...document.querySelectorAll('.hero-bg')];
  const pager = document.getElementById('heroPager');
  let current = 0, timer;

  function createDots() {
    bgs.forEach((_, i) => {
      const btn = document.createElement('button');
      btn.className = 'hp-dot' + (i === 0 ? ' active' : '');
      btn.setAttribute('aria-label', `Slide ${i + 1}`);
      btn.addEventListener('click', () => { clearInterval(timer); goTo(i); startAuto(); });
      pager.appendChild(btn);
    });
  }

  function goTo(idx) {
    bgs[current].classList.remove('active');
    pager.children[current].classList.remove('active');
    current = (idx + bgs.length) % bgs.length;
    bgs[current].classList.add('active');
    pager.children[current].classList.add('active');
  }

  function startAuto() {
    timer = setInterval(() => goTo(current + 1), 5500);
  }

  if (bgs.length) {
    bgs[0].classList.add('active');
    createDots();
    startAuto();
  }


  // ─── SCROLL REVEAL ────────────────────────
  // Add .sr class + staggered delay classes to key elements
  const srTargets = [
    '.about-photo-col', '.about-text-col',
    '.clinic-text-col', '.clinic-image-col',
    '.svc-card', '.achieve-card',
    '.gal-item', '.contact-left', '.contact-right',
    '.strip-item', '.pillar', '.cred-row'
  ];

  const allSrEls = document.querySelectorAll(srTargets.join(','));
  allSrEls.forEach((el, i) => {
    el.classList.add('sr');
    // Stagger siblings
    const parent = el.parentElement;
    const siblings = [...parent.children].filter(c => c.classList.contains('sr'));
    const idx = siblings.indexOf(el);
    if (idx >= 0 && idx <= 5) el.classList.add(`sr-d${idx + 1}`);
  });

  const revealObs = new IntersectionObserver((entries) => {
    entries.forEach(e => {
      if (e.isIntersecting) {
        e.target.classList.add('in');
        revealObs.unobserve(e.target);
      }
    });
  }, { threshold: 0.1, rootMargin: '0px 0px -40px 0px' });

  document.querySelectorAll('.sr').forEach(el => revealObs.observe(el));


  // ─── LIGHTBOX ─────────────────────────────
  // Collect all lightbox-able images: gallery + achievements
  const lbWrap    = document.getElementById('lightbox');
  const lbImg     = document.getElementById('lbImg');
  const lbCaption = document.getElementById('lbCaption');
  const lbClose   = document.getElementById('lbClose');
  const lbPrev    = document.getElementById('lbPrev');
  const lbNext    = document.getElementById('lbNext');

  const lbSources = [
    ...document.querySelectorAll('.gal-item img, .achieve-img img')
  ];
  let lbIndex = 0;

  function openLb(idx) {
    lbIndex = (idx + lbSources.length) % lbSources.length;
    lbImg.src = lbSources[lbIndex].src;
    lbImg.alt = lbSources[lbIndex].alt;
    lbCaption.textContent = lbSources[lbIndex].alt;
    lbWrap.classList.add('open');
    document.body.style.overflow = 'hidden';
  }

  function closeLb() {
    lbWrap.classList.remove('open');
    document.body.style.overflow = '';
    lbImg.src = '';
  }

  // Attach click to gallery and achievement images
  document.querySelectorAll('.gal-item, .achieve-card').forEach(el => {
    el.style.cursor = 'zoom-in';
    el.addEventListener('click', () => {
      const img = el.querySelector('img');
      const idx = lbSources.indexOf(img);
      if (idx !== -1) openLb(idx);
    });
  });

  lbClose.addEventListener('click', closeLb);
  lbPrev.addEventListener('click', () => openLb(lbIndex - 1));
  lbNext.addEventListener('click', () => openLb(lbIndex + 1));
  lbWrap.addEventListener('click', e => { if (e.target === lbWrap) closeLb(); });
  document.addEventListener('keydown', e => {
    if (!lbWrap.classList.contains('open')) return;
    if (e.key === 'Escape') closeLb();
    if (e.key === 'ArrowLeft') openLb(lbIndex - 1);
    if (e.key === 'ArrowRight') openLb(lbIndex + 1);
  });


  // ─── CONTACT FORM ─────────────────────────
  const form       = document.getElementById('contactForm');
  const submitBtn  = document.getElementById('submitBtn');
  const btnText    = document.getElementById('btnText');
  const btnLoad    = document.getElementById('btnLoad');
  const formOk     = document.getElementById('formOk');

  function validateField(input, condition) {
    const field = input.closest('.field');
    if (condition) { field.classList.remove('err'); return true; }
    field.classList.add('err'); return false;
  }

  if (form) {
    form.addEventListener('submit', e => {
      e.preventDefault();
      const name  = document.getElementById('fName');
      const email = document.getElementById('fEmail');
      const msg   = document.getElementById('fMsg');
      const emailOk = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.value.trim());

      const ok = [
        validateField(name,  name.value.trim().length > 0),
        validateField(email, emailOk),
        validateField(msg,   msg.value.trim().length > 0)
      ].every(Boolean);

      if (!ok) return;

      // Simulate send
      submitBtn.disabled = true;
      btnText.hidden = true;
      btnLoad.hidden = false;

      setTimeout(() => {
        submitBtn.disabled = false;
        btnText.hidden = false;
        btnLoad.hidden = true;
        formOk.hidden = false;
        form.reset();
        setTimeout(() => formOk.hidden = true, 7000);
      }, 1600);
    });

    // Clear errors on input
    form.querySelectorAll('input, textarea').forEach(el =>
      el.addEventListener('input', () => el.closest('.field').classList.remove('err'))
    );
  }


  // ─── BACK TO TOP ──────────────────────────
  document.getElementById('backTop').addEventListener('click', () =>
    window.scrollTo({ top: 0, behavior: 'smooth' })
  );

})();
