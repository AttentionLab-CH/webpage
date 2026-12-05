(function () {
  'use strict';

  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function setup(el) {
    var next = el.getAttribute('data-then');
    var frame = el.closest('.parts-frame');
    var button = frame && frame.querySelector('.parts-toggle');
    if (!next || !window.ALParts || reduce) return;

    var userPaused = false;
    var visible = true;
    var looping = false;

    function animations() {
      return el.getAnimations ? el.getAnimations({ subtree: true }) : [];
    }

    function sync() {
      if (!looping) return;
      var run = visible && !userPaused;
      animations().forEach(function (a) { if (run) a.play(); else a.pause(); });
    }

    function label() {
      if (!button) return;
      button.setAttribute('aria-pressed', userPaused ? 'true' : 'false');
      button.setAttribute('aria-label', userPaused ? button.getAttribute('data-play') : button.getAttribute('data-pause'));
      button.classList.toggle('is-paused', userPaused);
    }

    function startLoop() {
      window.ALParts.mount(el, { variant: next, start: 'load', seed: el.getAttribute('data-seed') || 7 });
      looping = true;
      sync();
    }

    var intro = animations();
    if (intro.length) {
      Promise.all(intro.map(function (a) { return a.finished; })).then(startLoop, function () {});
    } else {
      startLoop();
    }

    if (button) {
      button.hidden = false;
      label();
      button.addEventListener('click', function () {
        userPaused = !userPaused;
        label();
        if (!looping) {
          animations().forEach(function (a) { if (userPaused) a.pause(); else a.play(); });
          return;
        }
        sync();
      });
    }

    if (window.IntersectionObserver) {
      new IntersectionObserver(function (entries) {
        visible = entries[0].isIntersecting;
        sync();
      }).observe(el);
    }
  }

  function init() {
    var els = document.querySelectorAll('[data-al-parts][data-then]');
    for (var i = 0; i < els.length; i++) setup(els[i]);
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
