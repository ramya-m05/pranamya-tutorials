// Site-wide animations: scroll progress bar and fade-up on scroll.
// Does nothing for visitors who ask their device for reduced motion.
(function () {
  'use strict';
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduce || !('IntersectionObserver' in window)) return;

  var root = document.documentElement;
  root.classList.add('motion-ok');

  var REVEAL = [
    'main h2',
    '.page-card', '.faculty-page-card', '.gallery-card', '.approach-card', '.mentor-card',
    '.testimonial-card', '.location-card', '.quest-card', '.enquiry-card', '.course-tabs',
    '.finder-section .section-wrap > *', '.play-section .section-wrap > *',
    '.page-content > p', '.page-content > .section-wrap > p', 'iframe'
  ].join(',');
  // Never animate the top section, things already animated by app.js, menus or pop-ups.
  var PHOTO_SKIP = '.hero, .page-hero, dialog, [role="dialog"], [hidden]';
  var SKIP = '.hero, .page-hero, .quick-facts, .reveal, .site-header, dialog, [role="dialog"], [hidden]';

  var observer = new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
      if (!entry.isIntersecting) return;
      var target = entry.target;
      target.classList.add('m-in');
      // Once the entrance has finished, switch on the quicker hover effect
      var wait = (parseFloat(target.style.getPropertyValue('--m-delay')) || 0) * 1000 + 1200;
      setTimeout(function () { target.classList.add('m-done'); }, wait);
      observer.unobserve(entry.target);
    });
  }, { threshold: 0.1, rootMargin: '0px 0px -40px 0px' });

  function scan() {
    var found = document.querySelectorAll(REVEAL);
    var perParent = new Map();
    for (var i = 0; i < found.length; i++) {
      var el = found[i];
      var isPhoto = el.matches('.gallery-card');
      if (el.dataset.mReveal || el.closest(isPhoto ? PHOTO_SKIP : SKIP)) continue;
      el.dataset.mReveal = '1';
      var parent = el.parentElement;
      var n = perParent.get(parent) || 0;
      perParent.set(parent, n + 1);
      el.style.setProperty('--m-delay', Math.min(n * 0.14, 0.7).toFixed(2) + 's');
      if (isPhoto) {
        // Gallery photos get their own "developing photo" animation (see motion.css)
        el.classList.add('m-photo');
        if (n % 2) el.classList.add('m-photo-alt');
      } else {
        el.classList.add('m-reveal');
        if (el.matches('.mentor-card, .faculty-page-card')) el.classList.add('m-reveal-zoom');
        else if (el.matches('.page-card, .approach-card, .testimonial-card, .location-card, .quest-card')) {
          el.classList.add(n % 2 ? 'm-reveal-right' : 'm-reveal-left');
        }
      }
      observer.observe(el);
    }
  }

  // Numbers such as "10+ years" count up from 0 when they come into view
  function countUp(el) {
    var match = /^(\D*)(\d{1,4})(.*)$/.exec(el.textContent);
    if (!match) return;
    var end = parseInt(match[2], 10);
    var startTime = null;
    var last = el.textContent;
    function frame(now) {
      // Stop if the dashboard content replaced the text meanwhile
      if (el.textContent !== last) return;
      if (startTime === null) startTime = now;
      var t = Math.min((now - startTime) / 1600, 1);
      var eased = 1 - Math.pow(1 - t, 3);
      last = match[1] + Math.round(end * eased) + match[3];
      el.textContent = last;
      if (t < 1) requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
  }
  var counter = new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
      if (!entry.isIntersecting) return;
      counter.unobserve(entry.target);
      setTimeout(function () { countUp(entry.target); }, 700);
    });
  }, { threshold: 0.6 });
  function watchNumbers() {
    document.querySelectorAll('.hero-proof strong, .fact b, .stat b, .stat strong').forEach(function (el) {
      if (el.dataset.mCount || el.children.length || !/^\D*\d/.test(el.textContent)) return;
      el.dataset.mCount = '1';
      counter.observe(el);
    });
  }

  // ---- Light 3D effects ----
  // Cards tilt toward the mouse with a moving shine. On phones they tilt gently as
  // they scroll past instead. The tilt uses the separate CSS "rotate" property so it
  // never fights the fade-in and hover-lift animations, which use "transform".
  var TILT = '.page-card, .faculty-page-card, .gallery-card, .approach-card, .mentor-card, .testimonial-card, .location-card, .quest-card';
  var finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  var tiltCards = [];

  function setTilt(el, rx, ry) {
    var angle = Math.sqrt(rx * rx + ry * ry);
    el.style.rotate = angle < 0.05 ? '' : (rx / angle).toFixed(3) + ' ' + (ry / angle).toFixed(3) + ' 0 ' + angle.toFixed(2) + 'deg';
  }

  function setupTilt() {
    document.querySelectorAll(TILT).forEach(function (el) {
      if (el.dataset.mTilt || el.closest('dialog, [role="dialog"]')) return;
      el.dataset.mTilt = '1';
      if (el.parentElement) el.parentElement.classList.add('m-3d-stage');
      if (getComputedStyle(el).position === 'static') el.style.position = 'relative';
      tiltCards.push(el);
      if (!finePointer) return;
      var shine = document.createElement('span');
      shine.className = 'm-shine';
      shine.setAttribute('aria-hidden', 'true');
      el.appendChild(shine);
      el.addEventListener('pointermove', function (e) {
        var r = el.getBoundingClientRect();
        var x = (e.clientX - r.left) / r.width;
        var y = (e.clientY - r.top) / r.height;
        setTilt(el, (0.5 - y) * 14, (x - 0.5) * 14);
        el.style.setProperty('--mx', (x * 100).toFixed(1) + '%');
        el.style.setProperty('--my', (y * 100).toFixed(1) + '%');
      });
      el.addEventListener('pointerleave', function () { setTilt(el, 0, 0); });
    });
  }

  function scrollTilt() {
    if (finePointer) return;
    var vh = window.innerHeight;
    tiltCards.forEach(function (el) {
      var r = el.getBoundingClientRect();
      if (r.bottom < 0 || r.top > vh) return;
      var offset = (r.top + r.height / 2 - vh / 2) / vh; // -0.5 (top) .. 0.5 (bottom)
      setTilt(el, Math.max(-1, Math.min(1, offset * 2)) * 7, 0);
    });
  }

  // Homepage photo, its background shape and the floating notes move at different
  // speeds with the mouse (or with scrolling on phones), so they look layered.
  function setupDepth() {
    var hero = document.querySelector('.hero');
    if (!hero) return;
    var layers = [
      { el: hero.querySelector('.art-blob'), depth: -18 },
      { el: hero.querySelector('.hero-image'), depth: 14 },
      { el: hero.querySelector('.note-top'), depth: 34 },
      { el: hero.querySelector('.note-bottom'), depth: 26 },
      { el: hero.querySelector('.scribble-arrow'), depth: 40 }
    ].filter(function (l) { return l.el; });
    function move(x, y) {
      layers.forEach(function (l) {
        l.el.style.translate = (x * l.depth).toFixed(1) + 'px ' + (y * l.depth).toFixed(1) + 'px';
      });
    }
    if (finePointer) {
      hero.addEventListener('pointermove', function (e) {
        var r = hero.getBoundingClientRect();
        move((e.clientX - r.left) / r.width - 0.5, (e.clientY - r.top) / r.height - 0.5);
      });
      hero.addEventListener('pointerleave', function () { move(0, 0); });
    } else {
      window.addEventListener('scroll', function () {
        var y = Math.min(window.scrollY / window.innerHeight, 1);
        move(0, -y);
      }, { passive: true });
    }
  }

  // Thin progress bar along the top
  var bar = document.createElement('div');
  bar.className = 'motion-progress';
  bar.setAttribute('aria-hidden', 'true');
  var ticking = false;
  function onScroll() {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(function () {
      var max = document.documentElement.scrollHeight - window.innerHeight;
      bar.style.transform = 'scaleX(' + (max > 0 ? Math.min(window.scrollY / max, 1) : 0) + ')';
      scrollTilt();
      // Safety net: at the very bottom of the page, show anything still waiting to appear
      if (max > 0 && window.scrollY >= max - 4) {
        document.querySelectorAll(".m-reveal:not(.m-in), .m-photo:not(.m-in)").forEach(function (el) { el.classList.add("m-in"); });
      }
      ticking = false;
    });
  }

  function start() {
    document.body.appendChild(bar);
    scan();
    watchNumbers();
    setupTilt();
    setupDepth();
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    // Courses, faculty and gallery are filled in from the dashboard after load: animate them too.
    var pending = false;
    new MutationObserver(function () {
      if (pending) return;
      pending = true;
      setTimeout(function () { pending = false; scan(); watchNumbers(); setupTilt(); }, 60);
    }).observe(document.body, { childList: true, subtree: true });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start);
  else start();
})();
