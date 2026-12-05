(function () {
  'use strict';

  var root = document.documentElement;
  root.classList.add('js');

  var desktop = window.matchMedia('(min-width: 860px)');

  function init() {
    var header = document.querySelector('[data-site-header]');
    if (!header) return;
    var toggle = header.querySelector('.menu-toggle');
    var menu = document.getElementById('site-menu');
    var outside = document.querySelectorAll('body > :not([data-site-header])');

    /* Header height, used for the menu offset and for sticky elements below the header */
    var height = header.offsetHeight;
    function measure() {
      height = header.offsetHeight;
      root.style.setProperty('--header-height', height + 'px');
    }
    measure();
    window.addEventListener('resize', measure, { passive: true });

    /* Full-screen menu on small screens */
    function setOpen(open, returnFocus) {
      if (!toggle) return;
      root.classList.toggle('menu-open', open);
      toggle.setAttribute('aria-expanded', String(open));
      toggle.setAttribute('aria-label', toggle.getAttribute(open ? 'data-close-label' : 'data-open-label'));
      for (var i = 0; i < outside.length; i++) {
        if (open) outside[i].setAttribute('inert', '');
        else outside[i].removeAttribute('inert');
      }
      if (open) {
        var first = menu && menu.querySelector('a');
        if (first) first.focus({ preventScroll: true });
      } else if (returnFocus) {
        toggle.focus({ preventScroll: true });
      }
    }

    if (toggle && menu) {
      toggle.hidden = false;
      toggle.addEventListener('click', function () {
        setOpen(!root.classList.contains('menu-open'), true);
      });
      /* Only close for links on this page (like #mitmachen on the home page).
         Links to another page leave the menu open until the new page replaces it,
         so the old page never flashes up in between. */
      menu.addEventListener('click', function (event) {
        var link = event.target.closest('a');
        if (link && link.hash && link.pathname === window.location.pathname) setOpen(false, false);
      });
      /* Back button can restore this page from cache with the menu still open */
      window.addEventListener('pageshow', function (event) {
        if (event.persisted && root.classList.contains('menu-open')) setOpen(false, false);
      });
      document.addEventListener('keydown', function (event) {
        if (event.key === 'Escape' && root.classList.contains('menu-open')) setOpen(false, true);
      });
      var onChange = function (event) {
        if (event.matches) setOpen(false, false);
      };
      if (desktop.addEventListener) desktop.addEventListener('change', onChange);
      else if (desktop.addListener) desktop.addListener(onChange);
    }

    /* Hide the header while scrolling down, show it again when scrolling up */
    var lastY = window.scrollY;

    function update() {
      if (root.classList.contains('menu-open')) return;
      var y = Math.max(window.scrollY, 0);
      var delta = y - lastY;
      root.classList.toggle('header-scrolled', y > 0);
      if (y <= height) {
        root.classList.remove('header-hidden');
      } else if (delta > 6) {
        root.classList.add('header-hidden');
      } else if (delta < -6) {
        root.classList.remove('header-hidden');
      }
      if (Math.abs(delta) > 6 || y <= height) lastY = y;
      root.style.setProperty('--header-offset', root.classList.contains('header-hidden') ? '0px' : height + 'px');
    }

    window.addEventListener('scroll', update, { passive: true });

    /* Keyboard users tabbing into a hidden header get it back */
    header.addEventListener('focusin', function () {
      root.classList.remove('header-hidden');
    });

    update();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
