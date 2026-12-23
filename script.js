// Sticky-nav state, trailer, scroll reveals, current year.

(function () {
  'use strict';

  // We booted, so the inline failsafe in index.html is no longer needed.
  clearTimeout(window.__revealFailsafe);

  var nav = document.getElementById('nav');
  if (nav) {
    var setStuck = function () {
      nav.classList.toggle('is-stuck', window.scrollY > 24);
    };
    setStuck();
    window.addEventListener('scroll', setStuck, { passive: true });
  }

  // The trailer loads from YouTube only when someone asks for it. Without this script the link opens YouTube.
  var trailer = document.getElementById('trailer');
  if (trailer) {
    trailer.addEventListener('click', function (event) {
      if (event.metaKey || event.ctrlKey || event.shiftKey) return;
      event.preventDefault();
      var box = document.createElement('div');
      box.className = 'trailer is-playing';
      var frame = document.createElement('iframe');
      frame.src = 'https://www.youtube-nocookie.com/embed/' + trailer.dataset.video + '?autoplay=1&rel=0';
      frame.title = 'Last Crew Out trailer';
      frame.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen';
      frame.allowFullscreen = true;
      box.appendChild(frame);
      trailer.replaceWith(box);
      frame.focus();
    });
  }

  var year = document.getElementById('year');
  if (year) year.textContent = String(new Date().getFullYear());

  var reveals = document.querySelectorAll('.reveal');
  var reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  if (reduced || !('IntersectionObserver' in window)) {
    reveals.forEach(function (el) { el.classList.add('is-in'); });
    return;
  }

  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
      if (!entry.isIntersecting) return;
      entry.target.classList.add('is-in');
      io.unobserve(entry.target);
    });
  }, { rootMargin: '0px 0px -8% 0px', threshold: 0.05 });

  reveals.forEach(function (el, i) {
    // Stagger siblings slightly so grids cascade rather than snap in together.
    el.style.transitionDelay = (i % 4) * 70 + 'ms';
    io.observe(el);
  });
})();
