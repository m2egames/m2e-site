// Sticky-nav state, moving hero, trailer, scroll reveals, current year.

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

  // The hero picture moves: a silent 14-second loop recorded from the game's title screen, faded in over the
  // still. Visitors who turn motion off, save data or have a slow connection keep the still.
  var media = document.getElementById('hero-media');
  var link = navigator.connection || {};
  var still = window.matchMedia('(prefers-reduced-motion: reduce)').matches || link.saveData || /2g|3g/.test(link.effectiveType || '');
  if (media && !still) {
    var small = window.matchMedia('(max-width: 860px)');
    var icons = {
      pause: '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M3 2h3.6v12H3zM9.4 2H13v12H9.4z"/></svg>',
      play: '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M3.5 1.8v12.4L14 8z"/></svg>'
    };
    var video = null, stopped = false, seen = true;
    var button = document.createElement('button');
    button.type = 'button';
    button.className = 'hero__motion';
    button.hidden = true;
    var label = function () {
      button.innerHTML = stopped ? icons.play : icons.pause;
      button.setAttribute('aria-label', stopped ? 'Play background motion' : 'Pause background motion');
    };
    var run = function () {
      if (!video) return;
      if (stopped || !seen) { video.pause(); return; }
      var started = video.play();
      // Some phones refuse to play while saving battery. The still stays, so drop the button too.
      if (started) started.catch(function (error) { if (error.name === 'NotAllowedError') { button.hidden = true; } });
    };
    var load = function () {
      if (video) video.remove();
      var size = small.matches ? '-small' : '';
      video = document.createElement('video');
      video.muted = true;
      video.loop = true;
      video.playsInline = true;
      video.preload = 'auto';
      video.tabIndex = -1;
      video.disablePictureInPicture = true;
      video.setAttribute('muted', '');
      video.setAttribute('playsinline', '');
      video.setAttribute('aria-hidden', 'true');
      [['/assets/hero-loop' + size + '-av1.mp4', size ? 'av01.0.05M.08' : 'av01.0.08M.08'],
       ['/assets/hero-loop' + size + '.mp4', size ? 'avc1.64001F' : 'avc1.640028']].forEach(function (file) {
        var source = document.createElement('source');
        source.src = file[0];
        source.type = 'video/mp4; codecs="' + file[1] + '"';
        video.appendChild(source);
      });
      video.addEventListener('playing', function () { this.classList.add('is-on'); button.hidden = false; });
      media.appendChild(video);
      run();
    };
    label();
    button.addEventListener('click', function () { stopped = !stopped; label(); run(); });
    media.parentNode.appendChild(button);
    // Wait until the page itself has loaded, so the video never slows it down.
    if (document.readyState === 'complete') load(); else window.addEventListener('load', load);
    if (small.addEventListener) small.addEventListener('change', load);
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (entries) { seen = entries[entries.length - 1].isIntersecting; run(); }).observe(media);
    }
  }

  // A trailer loads from YouTube only when someone asks for it. Without this script the link opens YouTube.
  document.querySelectorAll('.trailer[data-video]').forEach(function (trailer) {
    trailer.addEventListener('click', function (event) {
      if (event.metaKey || event.ctrlKey || event.shiftKey) return;
      event.preventDefault();
      var box = document.createElement('div');
      box.className = 'trailer is-playing';
      var frame = document.createElement('iframe');
      frame.src = 'https://www.youtube-nocookie.com/embed/' + trailer.dataset.video + '?autoplay=1&rel=0';
      frame.title = trailer.querySelector('img').alt;
      frame.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen';
      frame.allowFullscreen = true;
      box.appendChild(frame);
      trailer.replaceWith(box);
      frame.focus();
    });
  });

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
