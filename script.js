// Sticky-nav state, moving pictures, sound, trailers, scroll reveals, dated text, current year.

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

  // The big picture at the top of each game moves: a silent 14-second loop recorded from the game, faded in over
  // the still. Visitors who turn motion off, save data or have a slow connection keep the still.
  var link = navigator.connection || {};
  var still = window.matchMedia('(prefers-reduced-motion: reduce)').matches || link.saveData || /2g|3g/.test(link.effectiveType || '');
  var small = window.matchMedia('(max-width: 860px)');
  var icons = {
    pause: '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M3 2h3.6v12H3zM9.4 2H13v12H9.4z"/></svg>',
    play: '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M3.5 1.8v12.4L14 8z"/></svg>',
    muted: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 9v6h4l5 4.5v-15L7 9z"/><path d="M16 9.5l5 5m0-5l-5 5" class="stroke"/></svg>',
    loud: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 9v6h4l5 4.5v-15L7 9z"/><path d="M15.5 9a4.3 4.3 0 0 1 0 6M18 6.5a8 8 0 0 1 0 11" class="stroke"/></svg>'
  };
  var first = null; // the loop at the very top: the sound of its geysers follows it

  var moving = function (media, top) {
    var video = null, stopped = false, seen = top, wanted = false;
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
      wanted = true;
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
      [[media.dataset.loop + size + '-av1.mp4', size ? 'av01.0.05M.08' : 'av01.0.08M.08'],
       [media.dataset.loop + size + '.mp4', size ? 'avc1.64001F' : 'avc1.640028']].forEach(function (file) {
        var source = document.createElement('source');
        source.src = file[0];
        source.type = 'video/mp4; codecs="' + file[1] + '"';
        video.appendChild(source);
      });
      video.addEventListener('playing', function () { this.classList.add('is-on'); button.hidden = false; });
      media.appendChild(video);
      if (top) first = video;
      run();
    };
    label();
    button.addEventListener('click', function () { stopped = !stopped; label(); run(); });
    media.parentNode.appendChild(button);
    if (small.addEventListener) small.addEventListener('change', function () { if (wanted) load(); });
    // Wait until the page itself has loaded, so the video never slows it down. Further down, wait until it is close.
    var ready = function () {
      if (top || !('IntersectionObserver' in window)) { load(); return; }
      var near = new IntersectionObserver(function (entries) {
        if (entries[entries.length - 1].isIntersecting) { near.disconnect(); load(); }
      }, { rootMargin: '700px 0px' });
      near.observe(media);
    };
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (entries) { seen = entries[entries.length - 1].isIntersecting; run(); }).observe(media);
    }
    if (document.readyState === 'complete') ready(); else window.addEventListener('load', ready);
  };
  if (!still) document.querySelectorAll('.hero__media[data-loop]').forEach(function (media, i) { moving(media, i === 0); });

  // Sound: off until someone asks for it, and nothing downloads before that. The music is Station-01 by the M2E
  // team, from the game. While the geysers at the top are in view, you hear them blow.
  var LEVEL = 0.5, BLOW = [0.7, 5.1]; // seconds into the loop when the geysers start and stop
  var speaker = document.getElementById('sound');
  var music = null, air = null, on = false, timer = 0, volume = 0;
  var geysers = function () {
    var Context = window.AudioContext || window.webkitAudioContext;
    if (!Context) return null;
    var c = new Context(), n = c.sampleRate * 3, noise = c.createBuffer(1, n, c.sampleRate), d = noise.getChannelData(0), out = c.createGain();
    for (var i = 0; i < n; i++) d[i] = Math.random() * 2 - 1;
    // A low rumble with a hiss over it.
    [['lowpass', 95, 0.8, 1.5], ['bandpass', 1500, 0.6, 0.2]].forEach(function (f) {
      var s = c.createBufferSource(), q = c.createBiquadFilter(), g = c.createGain();
      s.buffer = noise; s.loop = true; q.type = f[0]; q.frequency.value = f[1]; q.Q.value = f[2]; g.gain.value = f[3];
      s.connect(q); q.connect(g); g.connect(out); s.start(0, f[1] % 3);
    });
    out.gain.value = 0;
    out.connect(c.destination);
    return { c: c, out: out };
  };
  var tick = function () {
    volume += ((on ? LEVEL : 0) - volume) * 0.18;
    music.volume = Math.max(0, Math.min(1, volume));
    if (air) {
      var t = first && !first.paused ? first.currentTime : -1;
      var blow = t >= BLOW[0] && t < BLOW[1];
      air.out.gain.setTargetAtTime(on && blow ? 0.5 : 0, air.c.currentTime, blow ? 0.35 : on ? 0.9 : 0.15);
    }
    if (!on && volume < 0.01) { clearInterval(timer); timer = 0; music.pause(); if (air) air.c.suspend(); }
  };
  var show = function () {
    speaker.innerHTML = (on ? icons.loud : icons.muted) + '<span>Sound ' + (on ? 'on' : 'off') + '</span>';
    speaker.setAttribute('aria-pressed', String(on));
  };
  var setSound = function (want) {
    if (want === on) return;
    on = want;
    show();
    if (on) {
      if (!music) { music = new Audio('/assets/station-01.m4a'); music.loop = true; music.volume = 0; air = geysers(); }
      if (air) air.c.resume();
      music.play().catch(function () { setSound(false); });
    }
    if (!timer) timer = setInterval(tick, 60);
  };
  if (speaker && window.Audio) {
    speaker.setAttribute('aria-label', 'Sound');
    speaker.title = 'Music: Station-01, by the M2E team';
    show();
    speaker.hidden = false;
    speaker.addEventListener('click', function () { setSound(!on); });
    // Quiet while the page is out of sight, and back when it returns.
    document.addEventListener('visibilitychange', function () {
      if (!on) return;
      if (document.hidden) { music.pause(); if (air) air.c.suspend(); } else { music.play().catch(function () { setSound(false); }); if (air) air.c.resume(); }
    });
  }

  // A trailer loads from YouTube only when someone asks for it. Without this script the link opens YouTube.
  document.querySelectorAll('.trailer[data-video]').forEach(function (trailer) {
    trailer.addEventListener('click', function (event) {
      if (event.metaKey || event.ctrlKey || event.shiftKey) return;
      event.preventDefault();
      setSound(false); // the trailer has its own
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

  // Text that is only true until a date starts hidden, and shows until then.
  document.querySelectorAll('[data-until]').forEach(function (el) {
    if (Date.now() < Date.parse(el.dataset.until)) el.hidden = false; else el.remove();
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
