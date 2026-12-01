(function () {
  'use strict';

  // 1. Light / Dark theme toggle
  var themeToggle = document.getElementById('theme-toggle');
  if (themeToggle) {
    themeToggle.addEventListener('click', function () {
      var isDark = document.documentElement.getAttribute('data-theme') === 'dark';
      if (isDark) {
        document.documentElement.removeAttribute('data-theme');
        localStorage.setItem('theme', 'light');
      } else {
        document.documentElement.setAttribute('data-theme', 'dark');
        localStorage.setItem('theme', 'dark');
      }
    });
  }

  // 2. Publication filter (All / Selected)
  var filterButtons = document.querySelectorAll('.filter-btn');
  var pubItems = document.querySelectorAll('.pub-item');

  filterButtons.forEach(function (button) {
    button.addEventListener('click', function () {
      var filter = button.getAttribute('data-filter');

      filterButtons.forEach(function (btn) {
        var active = btn === button;
        btn.classList.toggle('is-active', active);
        btn.setAttribute('aria-pressed', String(active));
      });

      pubItems.forEach(function (item) {
        var isSelected = item.getAttribute('data-selected') === 'true';
        item.hidden = filter === 'selected' && !isSelected;
      });
    });
  });

  // 3. BibTeX disclosure toggle
  var bibToggles = document.querySelectorAll('.bib-toggle');
  bibToggles.forEach(function (button) {
    button.addEventListener('click', function () {
      var targetId = button.getAttribute('aria-controls');
      var box = targetId ? document.getElementById(targetId) : null;
      if (!box) return;

      var willOpen = box.hidden;
      box.hidden = !willOpen;
      button.setAttribute('aria-expanded', String(willOpen));
    });
  });

  // 4. Copy BibTeX button
  var copyButtons = document.querySelectorAll('.copy-btn');
  copyButtons.forEach(function (button) {
    button.addEventListener('click', function () {
      var targetId = button.getAttribute('data-copy-target');
      var codeEl = targetId ? document.getElementById(targetId) : null;
      if (!codeEl) return;

      var text = codeEl.textContent || '';
      var finish = function () {
        var original = button.textContent;
        button.textContent = 'Copied';
        setTimeout(function () {
          button.textContent = original;
        }, 1500);
      };

      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(finish).catch(function () {
          fallbackCopy(text, finish);
        });
      } else {
        fallbackCopy(text, finish);
      }
    });
  });

  // 5. Smooth scroll for navbar clicks + accurate active nav tracking
  var headerEl = document.querySelector('.site-header');
  var navLinks = Array.prototype.slice.call(document.querySelectorAll('.site-nav a[href^="#"]'));
  var brandLink = document.querySelector('.site-brand[href^="#"]');
  var trackedSections = navLinks
    .map(function (link) {
      var id = link.getAttribute('href').slice(1);
      var el = document.getElementById(id);
      return el ? { id: id, link: link, el: el } : null;
    })
    .filter(Boolean);

  var activeAnimFrame = null;
  var lockedLink = null;
  var lockedScrollY = null;
  var isProgrammaticScroll = false;

  function setActiveLink(targetLink) {
    navLinks.forEach(function (link) {
      link.classList.toggle('is-active', link === targetLink);
    });
  }

  function flashSection(sectionEl) {
    if (!sectionEl || sectionEl.id === 'about') return;
    sectionEl.classList.remove('section-flash');
    // Force reflow so repeated clicks replay the subtle highlight
    void sectionEl.offsetWidth;
    sectionEl.classList.add('section-flash');
  }

  function cancelSmoothScroll() {
    if (activeAnimFrame !== null) {
      cancelAnimationFrame(activeAnimFrame);
      activeAnimFrame = null;
    }
    isProgrammaticScroll = false;
  }

  function smoothScrollTo(targetY, durationMs, onDone) {
    cancelSmoothScroll();
    var startY = window.scrollY;
    var delta = targetY - startY;

    if (Math.abs(delta) < 2) {
      if (onDone) onDone();
      return;
    }

    isProgrammaticScroll = true;
    var startTime = performance.now();

    function step(now) {
      var elapsed = now - startTime;
      var t = Math.min(1, elapsed / durationMs);
      // Smooth ease-out cubic
      var eased = 1 - Math.pow(1 - t, 3);
      window.scrollTo({ top: startY + delta * eased, behavior: 'instant' });

      if (t < 1) {
        activeAnimFrame = requestAnimationFrame(step);
      } else {
        activeAnimFrame = null;
        isProgrammaticScroll = false;
        if (onDone) onDone();
      }
    }

    activeAnimFrame = requestAnimationFrame(step);
  }

  function handleNavClick(event, targetId, correspondingNavLink) {
    var targetEl = document.getElementById(targetId);
    if (!targetEl) return;

    event.preventDefault();

    var headerHeight = headerEl ? headerEl.offsetHeight : 60;
    var maxScroll = Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
    var desiredY = targetId === 'about'
      ? 0
      : Math.max(0, targetEl.getBoundingClientRect().top + window.scrollY - headerHeight - 8);
    var clampedY = Math.min(desiredY, maxScroll);

    // Lock the clicked nav item so Experience and Teaching stay distinct even near page bottom
    lockedLink = correspondingNavLink || null;
    lockedScrollY = clampedY;
    if (lockedLink) {
      setActiveLink(lockedLink);
    }

    if (history.replaceState) {
      history.replaceState(null, '', '#' + targetId);
    }

    flashSection(targetEl);
    smoothScrollTo(clampedY, 480, function () {
      lockedScrollY = window.scrollY;
    });
  }

  navLinks.forEach(function (link) {
    link.addEventListener('click', function (event) {
      var targetId = link.getAttribute('href').slice(1);
      handleNavClick(event, targetId, link);
    });
  });

  if (brandLink) {
    brandLink.addEventListener('click', function (event) {
      var targetId = brandLink.getAttribute('href').slice(1);
      handleNavClick(event, targetId, navLinks[0]);
    });
  }

  // Unlock click-pinned nav item as soon as the user manually scrolls
  function onUserScrollIntent() {
    cancelSmoothScroll();
    lockedLink = null;
    lockedScrollY = null;
  }

  window.addEventListener('wheel', onUserScrollIntent, { passive: true });
  window.addEventListener('touchstart', onUserScrollIntent, { passive: true });
  window.addEventListener('keydown', function (event) {
    var scrollKeys = ['ArrowUp', 'ArrowDown', 'PageUp', 'PageDown', 'Home', 'End', ' '];
    if (scrollKeys.indexOf(event.key) !== -1) {
      onUserScrollIntent();
    }
  });

  function updateActiveNav() {
    if (!trackedSections.length || isProgrammaticScroll) return;

    // If user drags the scrollbar manually away from the locked target, unlock tracking
    if (lockedLink) {
      if (lockedScrollY !== null && Math.abs(window.scrollY - lockedScrollY) > 12) {
        lockedLink = null;
        lockedScrollY = null;
      } else {
        return;
      }
    }

    var headerHeight = headerEl ? headerEl.offsetHeight : 60;
    var maxScroll = Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
    var progress = maxScroll > 0 ? Math.min(1, Math.max(0, window.scrollY / maxScroll)) : 0;

    // Move the reading probe smoothly down the viewport as the user scrolls
    // so short bottom sections (Experience vs. Teaching) each get their own band.
    var probeOffset = headerHeight + 36 + progress * Math.max(0, window.innerHeight - headerHeight - 96);
    var probeY = window.scrollY + probeOffset;
    var current = trackedSections[0];

    for (var i = 0; i < trackedSections.length; i++) {
      if (trackedSections[i].el.offsetTop <= probeY) {
        current = trackedSections[i];
      }
    }

    setActiveLink(current.link);
  }

  window.addEventListener('scroll', updateActiveNav, { passive: true });
  updateActiveNav();

  function fallbackCopy(text, onDone) {
    var textarea = document.createElement('textarea');
    textarea.value = text;
    textarea.setAttribute('readonly', '');
    textarea.style.position = 'fixed';
    textarea.style.opacity = '0';
    document.body.appendChild(textarea);
    textarea.select();
    try {
      document.execCommand('copy');
      onDone();
    } catch (_) {
      // Ignore if clipboard access is unavailable
    }
    document.body.removeChild(textarea);
  }
})();
