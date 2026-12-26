/* ==========================================================================
   Arena Kengur — Interactive JavaScript (Vanilla JS, Zero Dependencies)
   ========================================================================== */

(function () {
  'use strict';

  /* ------------------------------------------------------------------------
     0. Apply Centralized Pricing & Contact Config (cene.js)
     ------------------------------------------------------------------------ */
  function applyArenaConfig() {
    const cfg = window.ARENA_CONFIG;
    if (!cfg) return;

    if (cfg.cenovnik) {
      Object.keys(cfg.cenovnik).forEach(function (key) {
        const val = cfg.cenovnik[key];
        document.querySelectorAll('[data-price="' + key + '"]').forEach(function (el) {
          el.textContent = String(val);
        });
      });
    }

    if (cfg.rodjendan) {
      if (cfg.rodjendan.cenaPoDetetu !== undefined) {
        document.querySelectorAll('[data-price="rodjendan"]').forEach(function (el) {
          el.textContent = String(cfg.rodjendan.cenaPoDetetu);
        });
      }
      if (cfg.rodjendan.doGodina !== undefined) {
        document.querySelectorAll('[data-birthday-age]').forEach(function (el) {
          el.textContent = String(cfg.rodjendan.doGodina);
        });
      }
      if (cfg.rodjendan.minDece !== undefined) {
        document.querySelectorAll('[data-birthday-min]').forEach(function (el) {
          el.textContent = String(cfg.rodjendan.minDece);
        });
      }
    }

    if (cfg.telefon) {
      document.querySelectorAll('[data-phone-text]').forEach(function (el) {
        el.textContent = cfg.telefon;
      });
    }

    if (cfg.telefonIntl) {
      const cleanIntl = String(cfg.telefonIntl).replace(/[^\d+]/g, '');
      const digitsOnly = cleanIntl.replace(/\D/g, '');
      document.querySelectorAll('[data-phone-tel]').forEach(function (el) {
        el.setAttribute('href', 'tel:' + cleanIntl);
      });
      document.querySelectorAll('[data-phone-viber]').forEach(function (el) {
        el.setAttribute('href', 'viber://chat?number=' + encodeURIComponent(cleanIntl));
      });
      document.querySelectorAll('[data-phone-wa]').forEach(function (el) {
        el.setAttribute('href', 'https://wa.me/' + digitsOnly);
      });
    }

    if (cfg.email) {
      document.querySelectorAll('[data-email-text]').forEach(function (el) {
        el.textContent = cfg.email;
      });
      document.querySelectorAll('[data-email-href]').forEach(function (el) {
        const cur = el.getAttribute('href') || '';
        const qIndex = cur.indexOf('?');
        const query = qIndex !== -1 ? cur.slice(qIndex) : '';
        el.setAttribute('href', 'mailto:' + cfg.email + query);
      });
    }
  }

  applyArenaConfig();

  /* ------------------------------------------------------------------------
     1. Mobile Navigation Drawer
     ------------------------------------------------------------------------ */
  const menuToggle = document.querySelector('[data-menu-open]');
  const drawer = document.querySelector('[data-nav-drawer]');
  const drawerCloseBtns = document.querySelectorAll('[data-menu-close]');

  function openDrawer() {
    if (!drawer) return;
    drawer.classList.add('open');
    document.body.style.overflow = 'hidden';
    if (menuToggle) menuToggle.setAttribute('aria-expanded', 'true');
  }

  function closeDrawer() {
    if (!drawer) return;
    drawer.classList.remove('open');
    document.body.style.overflow = '';
    if (menuToggle) menuToggle.setAttribute('aria-expanded', 'false');
  }

  if (menuToggle) {
    menuToggle.addEventListener('click', openDrawer);
  }

  drawerCloseBtns.forEach(function (btn) {
    btn.addEventListener('click', closeDrawer);
  });

  if (drawer) {
    drawer.querySelectorAll('a').forEach(function (link) {
      link.addEventListener('click', closeDrawer);
    });
  }

  /* ------------------------------------------------------------------------
     2. FAQ Accordion + Accent-Insensitive Serbian Search + Expand/Collapse All
     ------------------------------------------------------------------------ */
  function normalizeSerbian(str) {
    return (str || '')
      .toLowerCase()
      .replace(/č/g, 'c')
      .replace(/ć/g, 'c')
      .replace(/š/g, 's')
      .replace(/ž/g, 'z')
      .replace(/đ/g, 'dj')
      .replace(/\s+/g, ' ')
      .trim();
  }

  const faqItems = Array.prototype.slice.call(document.querySelectorAll('.faq-item'));
  const faqSearch = document.getElementById('faq-search');
  const faqToggleAll = document.getElementById('faq-toggle-all');
  const faqCount = document.getElementById('faq-count');
  const faqEmpty = document.getElementById('faq-empty');

  function setFaqItemOpen(item, isOpen) {
    const trigger = item.querySelector('.faq-trigger');
    item.classList.toggle('open', isOpen);
    if (trigger) trigger.setAttribute('aria-expanded', String(isOpen));
  }

  function updateToggleAllLabel() {
    if (!faqToggleAll) return;
    const visible = faqItems.filter(function (i) {
      return !i.classList.contains('hidden');
    });
    const allOpen = visible.length > 0 && visible.every(function (i) {
      return i.classList.contains('open');
    });
    faqToggleAll.textContent = allOpen ? 'Zatvori sve' : 'Otvori sve';
  }

  faqItems.forEach(function (item) {
    const trigger = item.querySelector('.faq-trigger');
    if (!trigger) return;
    trigger.addEventListener('click', function () {
      const nextState = !item.classList.contains('open');
      setFaqItemOpen(item, nextState);
      updateToggleAllLabel();
    });
  });

  if (faqToggleAll) {
    faqToggleAll.addEventListener('click', function () {
      const visible = faqItems.filter(function (i) {
        return !i.classList.contains('hidden');
      });
      const shouldOpen = !visible.every(function (i) {
        return i.classList.contains('open');
      });
      visible.forEach(function (item) {
        setFaqItemOpen(item, shouldOpen);
      });
      updateToggleAllLabel();
    });
  }

  if (faqSearch) {
    faqSearch.addEventListener('input', function () {
      const query = normalizeSerbian(faqSearch.value);
      let shown = 0;

      faqItems.forEach(function (item) {
        const haystack = normalizeSerbian(item.textContent);
        const match = !query || haystack.indexOf(query) !== -1;
        item.classList.toggle('hidden', !match);
        if (match) {
          shown++;
          if (query) setFaqItemOpen(item, true);
        }
      });

      if (faqCount) {
        faqCount.textContent = shown + ' / ' + faqItems.length + ' pitanja';
      }
      if (faqEmpty) {
        faqEmpty.classList.toggle('visible', shown === 0);
      }
      updateToggleAllLabel();
    });
  }

  /* ------------------------------------------------------------------------
     3. Bus Schedule Day Filter Tabs
     ------------------------------------------------------------------------ */
  const busTabs = document.querySelectorAll('.bus-tab[data-day]');
  const busTables = document.querySelectorAll('.bus-table');

  if (busTabs.length && busTables.length) {
    busTabs.forEach(function (tab) {
      tab.addEventListener('click', function () {
        const day = tab.getAttribute('data-day');

        busTabs.forEach(function (t) {
          const active = t === tab;
          t.classList.toggle('active', active);
          t.setAttribute('aria-pressed', String(active));
        });

        busTables.forEach(function (table) {
          ['radni', 'subota', 'nedelja'].forEach(function (d) {
            const cells = table.querySelectorAll('[data-col="' + d + '"]');
            const hide = day !== 'all' && day !== d;
            cells.forEach(function (cell) {
              cell.classList.toggle('col-hidden', hide);
            });
          });
        });
      });
    });
  }

  /* ------------------------------------------------------------------------
     4. Lightbox Modal for Images
     ------------------------------------------------------------------------ */
  const lightboxTriggers = document.querySelectorAll('[data-lightbox]');
  let lightboxEl = document.getElementById('ak-lightbox');

  function ensureLightbox() {
    if (lightboxEl) return lightboxEl;
    lightboxEl = document.createElement('div');
    lightboxEl.id = 'ak-lightbox';
    lightboxEl.className = 'lightbox';
    lightboxEl.setAttribute('role', 'dialog');
    lightboxEl.setAttribute('aria-modal', 'true');
    lightboxEl.setAttribute('aria-label', 'Uvećana slika');
    lightboxEl.innerHTML =
      '<button type="button" class="lightbox-close" aria-label="Zatvori">&times;</button>' +
      '<img class="lightbox-img" src="" alt="" />' +
      '<div class="lightbox-caption"></div>';
    document.body.appendChild(lightboxEl);

    const closeBtn = lightboxEl.querySelector('.lightbox-close');
    closeBtn.addEventListener('click', closeLightbox);
    lightboxEl.addEventListener('click', function (e) {
      if (e.target === lightboxEl) closeLightbox();
    });
    return lightboxEl;
  }

  function openLightbox(src, alt) {
    const lb = ensureLightbox();
    const img = lb.querySelector('.lightbox-img');
    const caption = lb.querySelector('.lightbox-caption');
    img.src = src;
    img.alt = alt || '';
    caption.textContent = alt || '';
    caption.style.display = alt ? 'block' : 'none';
    lb.classList.add('open');
    document.body.style.overflow = 'hidden';
  }

  function closeLightbox() {
    if (!lightboxEl) return;
    lightboxEl.classList.remove('open');
    document.body.style.overflow = '';
  }

  lightboxTriggers.forEach(function (el) {
    el.addEventListener('click', function (e) {
      e.preventDefault();
      const src = el.getAttribute('data-lightbox') || el.getAttribute('src');
      const alt = el.getAttribute('data-caption') || el.getAttribute('alt') || '';
      if (src) openLightbox(src, alt);
    });
  });

  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') {
      closeDrawer();
      closeLightbox();
    }
  });

  /* ------------------------------------------------------------------------
     5. Back-to-Top Button Visibility
     ------------------------------------------------------------------------ */
  const topBtn = document.querySelector('[data-scroll-top]');
  if (topBtn) {
    const toggleTop = function () {
      topBtn.classList.toggle('visible', window.scrollY > 420);
    };
    window.addEventListener('scroll', toggleTop, { passive: true });
    toggleTop();

    topBtn.addEventListener('click', function () {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }
})();
