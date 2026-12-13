/* McDaniel Cues: site script.
   Plain JavaScript, no dependencies. Everything here is an enhancement:
   without it, links still work and photos open directly in the browser. */
(function () {
  'use strict';

  var doc = document;
  var root = doc.documentElement;

  /* Current year in the footer ------------------------------------------ */
  var year = String(new Date().getFullYear());
  doc.querySelectorAll('[data-year]').forEach(function (el) { el.textContent = year; });

  /* Older links to homepage sections (e.g. /#contact) still land in the right place */
  var legacyAnchors = {
    gallery: 'work',
    story: 'legacy',
    heritage: 'legacy',
    team: 'people',
    join: 'inquire',
    contact: 'inquire'
  };
  var requested = window.location.hash.slice(1);
  if (requested && legacyAnchors[requested] && !doc.getElementById(requested)) {
    var target = doc.getElementById(legacyAnchors[requested]);
    if (target) {
      history.replaceState(null, '', '#' + legacyAnchors[requested]);
      target.scrollIntoView();
    }
  }

  /* Mobile navigation ---------------------------------------------------- */
  var toggle = doc.querySelector('.nav-toggle');
  var nav = doc.getElementById('site-nav');

  if (toggle && nav) {
    var label = toggle.querySelector('.nav-toggle-label');

    var setMenu = function (open) {
      toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
      root.classList.toggle('nav-open', open);
      if (label) label.textContent = open ? 'Close' : 'Menu';
    };

    toggle.addEventListener('click', function () {
      setMenu(toggle.getAttribute('aria-expanded') !== 'true');
    });

    // Close after choosing a link (important for same-page anchors)
    nav.addEventListener('click', function (event) {
      if (event.target.closest('a')) setMenu(false);
    });

    doc.addEventListener('keydown', function (event) {
      if (event.key === 'Escape' && root.classList.contains('nav-open')) {
        setMenu(false);
        toggle.focus();
      }
    });

    doc.addEventListener('click', function (event) {
      if (root.classList.contains('nav-open') && !event.target.closest('.site-header')) setMenu(false);
    });

    var wide = window.matchMedia('(min-width: 901px)');
    var onWide = function (mq) { if (mq.matches) setMenu(false); };
    if (wide.addEventListener) wide.addEventListener('change', onWide);
    else if (wide.addListener) wide.addListener(onWide);
  }

  /* Photo viewer ----------------------------------------------------------
     Any link with data-lightbox="group" opens in the viewer. Links in the
     same group can be paged through. The link's href is the large image,
     data-caption is shown beneath it, and the thumbnail's alt text is reused. */
  var triggers = Array.prototype.slice.call(doc.querySelectorAll('a[data-lightbox]'));

  if (triggers.length) {
    var icons = {
      close: '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M5 5l14 14M19 5L5 19" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/></svg>',
      prev: '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M15 4l-8 8 8 8" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>',
      next: '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M9 4l8 8-8 8" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>'
    };

    var viewer = doc.createElement('div');
    viewer.className = 'lightbox';
    viewer.hidden = true;
    viewer.setAttribute('role', 'dialog');
    viewer.setAttribute('aria-modal', 'true');
    viewer.setAttribute('aria-label', 'Photo viewer');
    viewer.innerHTML =
      '<div class="lb-bar">' +
        '<p class="lb-count" aria-live="polite"></p>' +
        '<button type="button" class="lb-btn lb-close" aria-label="Close photo viewer">' + icons.close + '</button>' +
      '</div>' +
      '<figure class="lb-stage">' +
        '<img class="lb-img" alt="">' +
        '<figcaption class="lb-caption"></figcaption>' +
      '</figure>' +
      '<button type="button" class="lb-btn lb-prev" aria-label="Previous photo">' + icons.prev + '</button>' +
      '<button type="button" class="lb-btn lb-next" aria-label="Next photo">' + icons.next + '</button>';
    doc.body.appendChild(viewer);

    var img = viewer.querySelector('.lb-img');
    var caption = viewer.querySelector('.lb-caption');
    var count = viewer.querySelector('.lb-count');
    var closeBtn = viewer.querySelector('.lb-close');
    var prevBtn = viewer.querySelector('.lb-prev');
    var nextBtn = viewer.querySelector('.lb-next');

    var groups = {};
    var items = [];
    var current = 0;
    var opener = null;

    triggers.forEach(function (link) {
      var name = link.getAttribute('data-lightbox') || 'default';
      (groups[name] = groups[name] || []).push(link);
      link.setAttribute('aria-haspopup', 'dialog');
      link.addEventListener('click', function (event) {
        if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
        event.preventDefault();
        open(groups[name], groups[name].indexOf(link), link);
      });
    });

    var settle = function () { img.classList.remove('is-loading'); };
    img.addEventListener('load', settle);
    img.addEventListener('error', settle);

    var show = function (index) {
      var link = items[index];
      var thumb = link.querySelector('img');
      img.classList.add('is-loading');
      img.src = link.getAttribute('href');
      if (img.complete) settle();
      img.alt = thumb ? thumb.getAttribute('alt') || '' : '';
      caption.textContent = link.getAttribute('data-caption') || '';
      count.textContent = items.length > 1 ? (index + 1) + ' / ' + items.length : '';
      prevBtn.hidden = nextBtn.hidden = items.length < 2;

      // Load the neighbouring photos in the background for smooth paging
      [index - 1, index + 1].forEach(function (i) {
        var neighbour = items[(i + items.length) % items.length];
        if (neighbour && neighbour !== link) (new Image()).src = neighbour.getAttribute('href');
      });
    };

    var step = function (delta) {
      if (items.length < 2) return;
      current = (current + delta + items.length) % items.length;
      show(current);
    };

    var setBackgroundInert = function (on) {
      Array.prototype.forEach.call(doc.body.children, function (el) {
        if (el === viewer || el.tagName === 'SCRIPT') return;
        if ('inert' in el) el.inert = on;
        else if (on) el.setAttribute('aria-hidden', 'true');
        else el.removeAttribute('aria-hidden');
      });
    };

    var onKey = function (event) {
      if (event.key === 'Escape') {
        event.preventDefault();
        close();
      } else if (event.key === 'ArrowRight') {
        step(1);
      } else if (event.key === 'ArrowLeft') {
        step(-1);
      } else if (event.key === 'Tab') {
        // Keep keyboard focus inside the viewer
        var focusable = [closeBtn, prevBtn, nextBtn].filter(function (b) { return !b.hidden; });
        var first = focusable[0];
        var last = focusable[focusable.length - 1];
        if (!viewer.contains(doc.activeElement)) {
          event.preventDefault();
          first.focus();
        } else if (event.shiftKey && doc.activeElement === first) {
          event.preventDefault();
          last.focus();
        } else if (!event.shiftKey && doc.activeElement === last) {
          event.preventDefault();
          first.focus();
        }
      }
    };

    var open = function (list, index, link) {
      items = list;
      current = Math.max(0, index);
      opener = link;
      show(current);
      viewer.hidden = false;
      root.classList.add('lb-open');
      setBackgroundInert(true);
      closeBtn.focus();
      doc.addEventListener('keydown', onKey);
    };

    var close = function () {
      viewer.hidden = true;
      root.classList.remove('lb-open');
      setBackgroundInert(false);
      doc.removeEventListener('keydown', onKey);
      img.removeAttribute('src');
      if (opener) opener.focus();
    };

    closeBtn.addEventListener('click', close);
    prevBtn.addEventListener('click', function () { step(-1); });
    nextBtn.addEventListener('click', function () { step(1); });

    // Clicking the dark backdrop (not the photo) closes the viewer
    viewer.addEventListener('click', function (event) {
      var t = event.target;
      if (t === viewer || t.classList.contains('lb-stage') || t.classList.contains('lb-bar')) close();
    });

    // Swipe left or right on touch screens
    var touchX = null;
    viewer.addEventListener('touchstart', function (event) {
      touchX = event.touches.length === 1 ? event.touches[0].clientX : null;
    }, { passive: true });
    viewer.addEventListener('touchend', function (event) {
      if (touchX === null) return;
      var dx = event.changedTouches[0].clientX - touchX;
      if (Math.abs(dx) > 50) step(dx < 0 ? 1 : -1);
      touchX = null;
    });
  }

  /* Inquiry form: prevent accidental double submission -------------------- */
  doc.querySelectorAll('form.inquiry-form').forEach(function (form) {
    var button = form.querySelector('button[type="submit"]');
    if (!button) return;
    var original = button.textContent;
    form.addEventListener('submit', function () {
      button.disabled = true;
      button.textContent = 'Sending…';
    });
    // Restore the button if the visitor comes back with the browser's Back button
    window.addEventListener('pageshow', function () {
      button.disabled = false;
      button.textContent = original;
    });
  });
})();
