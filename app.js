(function () {
  'use strict';

  /* ========================================================================
     0. Responsive Mobile Navigation Drawer + Quick Video Jump Triggers
     ======================================================================== */
  var navToggle = document.getElementById('nav-toggle');
  var navLinks = document.getElementById('nav-links');

  function setNavOpen(open) {
    if (!navToggle || !navLinks) return;
    navToggle.setAttribute('aria-expanded', open ? 'true' : 'false');
    navLinks.classList.toggle('is-open', open);
  }

  if (navToggle && navLinks) {
    navToggle.addEventListener('click', function () {
      var isOpen = navToggle.getAttribute('aria-expanded') === 'true';
      setNavOpen(!isOpen);
    });

    navLinks.querySelectorAll('a').forEach(function (link) {
      link.addEventListener('click', function () {
        setNavOpen(false);
      });
    });

    document.addEventListener('keydown', function (event) {
      if (event.key === 'Escape' && navToggle.getAttribute('aria-expanded') === 'true') {
        setNavOpen(false);
        navToggle.focus();
      }
    });
  }

  /* ========================================================================
     1. Hero Screen Switcher (7 Real App Screens)
     ======================================================================== */
  var heroImg = document.getElementById('hero-phone-img');
  var heroCaption = document.getElementById('hero-phone-caption');
  var heroTabs = Array.prototype.slice.call(document.querySelectorAll('[data-hero-tab]'));

  function activateHeroTab(tab, shouldFocus) {
    if (!tab || !heroImg) return;

    var nextSrc = tab.getAttribute('data-screen');
    var nextAlt = tab.getAttribute('data-alt') || tab.textContent.trim();
    var nextTitle = tab.getAttribute('data-title') || tab.textContent.trim();
    var nextDesc = tab.getAttribute('data-desc') || '';

    heroTabs.forEach(function (btn) {
      var isSelected = btn === tab;
      btn.setAttribute('aria-selected', isSelected ? 'true' : 'false');
      btn.setAttribute('tabindex', isSelected ? '0' : '-1');
    });

    if (nextSrc && heroImg.getAttribute('src') !== nextSrc) {
      heroImg.classList.add('is-switching');
      heroImg.setAttribute('src', nextSrc);
      heroImg.setAttribute('alt', nextAlt);
      window.setTimeout(function () {
        heroImg.classList.remove('is-switching');
      }, 150);
    } else if (nextAlt) {
      heroImg.setAttribute('alt', nextAlt);
    }

    if (heroCaption) {
      heroCaption.textContent = '';
      var strongEl = document.createElement('strong');
      strongEl.textContent = nextTitle;
      heroCaption.appendChild(strongEl);
      if (nextDesc) {
        heroCaption.appendChild(document.createTextNode(' — ' + nextDesc));
      }
    }

    if (shouldFocus) {
      tab.focus();
    }
  }

  heroTabs.forEach(function (tab, index) {
    tab.addEventListener('click', function () {
      activateHeroTab(tab, false);
    });

    tab.addEventListener('keydown', function (event) {
      if (event.key === 'ArrowRight') {
        event.preventDefault();
        activateHeroTab(heroTabs[(index + 1) % heroTabs.length], true);
      } else if (event.key === 'ArrowLeft') {
        event.preventDefault();
        activateHeroTab(heroTabs[(index - 1 + heroTabs.length) % heroTabs.length], true);
      } else if (event.key === 'Home') {
        event.preventDefault();
        activateHeroTab(heroTabs[0], true);
      } else if (event.key === 'End') {
        event.preventDefault();
        activateHeroTab(heroTabs[heroTabs.length - 1], true);
      }
    });
  });

  /* ========================================================================
     2. Complete 16-Screen Gallery Filter & Accessible Lightbox
     ======================================================================== */
  var filterButtons = Array.prototype.slice.call(document.querySelectorAll('[data-gallery-filter]'));
  var galleryCards = Array.prototype.slice.call(document.querySelectorAll('[data-gallery-card]'));

  var lightbox = document.getElementById('lightbox');
  var lightboxImg = document.getElementById('lightbox-img');
  var lightboxTitle = document.getElementById('lightbox-title');
  var lightboxCaption = document.getElementById('lightbox-caption');
  var lightboxCounter = document.getElementById('lightbox-counter');
  var lightboxClose = document.getElementById('lightbox-close');
  var lightboxPrev = document.getElementById('lightbox-prev');
  var lightboxNext = document.getElementById('lightbox-next');

  var currentVisibleCards = galleryCards.slice();
  var activeLightboxIndex = 0;
  var lastTriggerElement = null;

  function applyGalleryFilter(category) {
    filterButtons.forEach(function (btn) {
      var isActive = btn.getAttribute('data-gallery-filter') === category;
      btn.setAttribute('aria-pressed', isActive ? 'true' : 'false');
    });

    currentVisibleCards = [];
    galleryCards.forEach(function (card) {
      var cardCat = card.getAttribute('data-category');
      var matches = category === 'todas' || cardCat === category;
      card.hidden = !matches;
      if (matches) {
        currentVisibleCards.push(card);
      }
    });
  }

  filterButtons.forEach(function (btn) {
    btn.addEventListener('click', function () {
      applyGalleryFilter(btn.getAttribute('data-gallery-filter') || 'todas');
    });
  });

  function renderLightboxSlide(index) {
    if (!currentVisibleCards.length || !lightboxImg) return;
    var safeIndex = ((index % currentVisibleCards.length) + currentVisibleCards.length) % currentVisibleCards.length;
    activeLightboxIndex = safeIndex;

    var card = currentVisibleCards[safeIndex];
    var imgSrc = card.getAttribute('data-full-src') || '';
    var titleText = card.getAttribute('data-title') || '';
    var captionText = card.getAttribute('data-caption') || '';

    lightboxImg.setAttribute('src', imgSrc);
    lightboxImg.setAttribute('alt', titleText + (captionText ? ' — ' + captionText : ''));

    if (lightboxTitle) lightboxTitle.textContent = titleText;
    if (lightboxCaption) lightboxCaption.textContent = captionText;
    if (lightboxCounter) {
      lightboxCounter.textContent = String(safeIndex + 1) + ' de ' + String(currentVisibleCards.length);
    }
  }

  function openLightbox(card) {
    if (!lightbox) return;
    lastTriggerElement = card;
    var idx = currentVisibleCards.indexOf(card);
    renderLightboxSlide(idx >= 0 ? idx : 0);
    lightbox.hidden = false;
    document.body.style.overflow = 'hidden';
    if (lightboxClose) {
      lightboxClose.focus();
    }
  }

  function closeLightbox() {
    if (!lightbox || lightbox.hidden) return;
    lightbox.hidden = true;
    document.body.style.overflow = '';
    if (lastTriggerElement && typeof lastTriggerElement.focus === 'function') {
      lastTriggerElement.focus();
    }
  }

  galleryCards.forEach(function (card) {
    card.addEventListener('click', function () {
      openLightbox(card);
    });
  });

  if (lightboxClose) {
    lightboxClose.addEventListener('click', closeLightbox);
  }

  if (lightboxPrev) {
    lightboxPrev.addEventListener('click', function () {
      renderLightboxSlide(activeLightboxIndex - 1);
    });
  }

  if (lightboxNext) {
    lightboxNext.addEventListener('click', function () {
      renderLightboxSlide(activeLightboxIndex + 1);
    });
  }

  if (lightbox) {
    lightbox.addEventListener('click', function (event) {
      if (event.target === lightbox) {
        closeLightbox();
      }
    });
  }

  document.addEventListener('keydown', function (event) {
    if (!lightbox || lightbox.hidden) return;
    if (event.key === 'Escape') {
      event.preventDefault();
      closeLightbox();
    } else if (event.key === 'ArrowLeft') {
      event.preventDefault();
      renderLightboxSlide(activeLightboxIndex - 1);
    } else if (event.key === 'ArrowRight') {
      event.preventDefault();
      renderLightboxSlide(activeLightboxIndex + 1);
    }
  });

  /* ========================================================================
     3. Video Showcase Playlist Switcher (5 Locked Francisca Videos)
     ======================================================================== */
  var videoEl = document.getElementById('featured-video');
  var videoSourceEl = videoEl ? videoEl.querySelector('source') : null;
  var videoTitleEl = document.getElementById('video-active-title');
  var videoDescEl = document.getElementById('video-active-desc');
  var videoDownloadEl = document.getElementById('video-download-link');
  var playlistItems = Array.prototype.slice.call(document.querySelectorAll('.video-item'));

  function selectVideo(item, autoPlay) {
    if (!item || !videoEl) return;

    var nextSrc = item.getAttribute('data-src') || item.getAttribute('data-video') || '';
    var nextPoster = item.getAttribute('data-poster') || '';
    var nextTitle = item.getAttribute('data-title') || '';
    var nextDesc = item.getAttribute('data-desc') || '';

    playlistItems.forEach(function (btn) {
      btn.setAttribute('aria-pressed', btn === item ? 'true' : 'false');
    });

    if (nextPoster) {
      videoEl.setAttribute('poster', nextPoster);
    }

    if (nextSrc) {
      videoEl.pause();
      if (videoSourceEl) {
        videoSourceEl.setAttribute('src', nextSrc);
      }
      videoEl.setAttribute('src', nextSrc);
      videoEl.load();
    }

    if (videoTitleEl && nextTitle) {
      videoTitleEl.textContent = nextTitle;
    }
    if (videoDescEl && nextDesc) {
      videoDescEl.textContent = nextDesc;
    }
    if (videoDownloadEl && nextSrc) {
      videoDownloadEl.setAttribute('href', nextSrc);
    }

    if (autoPlay && nextSrc) {
      var playPromise = videoEl.play();
      if (playPromise && typeof playPromise.catch === 'function') {
        playPromise.catch(function () {
          /* Navegador aguardando interação direta no player */
        });
      }
    }
  }

  playlistItems.forEach(function (item) {
    item.addEventListener('click', function () {
      selectVideo(item, true);
    });
  });

  var videoJumpButtons = Array.prototype.slice.call(document.querySelectorAll('[data-jump-video]'));
  videoJumpButtons.forEach(function (btn) {
    btn.addEventListener('click', function () {
      var targetId = btn.getAttribute('data-jump-video');
      if (!targetId) return;
      var targetItem = document.querySelector('.video-item[data-video-id="' + targetId + '"]');
      if (targetItem) {
        selectVideo(targetItem, true);
      }
    });
  });
})();
