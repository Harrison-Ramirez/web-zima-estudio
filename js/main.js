/* ==========================================================================
   Zima Estudio — Interacciones ligeras en JavaScript Vanilla
   ========================================================================== */

(function () {
  'use strict';

  const navbar = document.getElementById('navbar');
  const menuToggle = document.getElementById('menuToggle');
  const mobileMenu = document.getElementById('mobileMenu');
  const navLinks = Array.from(document.querySelectorAll('.nav__link'));
  const mobileLinks = Array.from(document.querySelectorAll('.mobile-menu__link, .mobile-menu__cta'));
  const copyEmailBtn = document.getElementById('copyEmailBtn');
  const copyEmailLabel = document.getElementById('copyEmailLabel');

  /* 1. Estado de sombra en navbar al hacer scroll */
  function updateNavbarState() {
    if (!navbar) return;
    navbar.classList.toggle('is-scrolled', window.scrollY > 16);
  }

  window.addEventListener('scroll', updateNavbarState, { passive: true });
  updateNavbarState();

  /* 2. Menú móvil accesible */
  function setMobileMenuOpen(isOpen) {
    if (!menuToggle || !mobileMenu) return;
    menuToggle.setAttribute('aria-expanded', String(isOpen));
    menuToggle.setAttribute(
      'aria-label',
      isOpen ? 'Cerrar menú de navegación' : 'Abrir menú de navegación'
    );
    mobileMenu.hidden = !isOpen;
  }

  if (menuToggle && mobileMenu) {
    menuToggle.addEventListener('click', function () {
      const isExpanded = menuToggle.getAttribute('aria-expanded') === 'true';
      setMobileMenuOpen(!isExpanded);
    });

    mobileLinks.forEach(function (link) {
      link.addEventListener('click', function () {
        setMobileMenuOpen(false);
      });
    });

    document.addEventListener('keydown', function (event) {
      if (event.key === 'Escape' && !mobileMenu.hidden) {
        setMobileMenuOpen(false);
        menuToggle.focus();
      }
    });

    document.addEventListener('click', function (event) {
      if (
        !mobileMenu.hidden &&
        navbar &&
        !navbar.contains(event.target)
      ) {
        setMobileMenuOpen(false);
      }
    });
  }

  /* 3. Enlace activo en navegación según sección visible */
  const trackedSections = ['portafolio', 'servicios', 'proceso']
    .map(function (id) {
      return document.getElementById(id);
    })
    .filter(Boolean);

  if ('IntersectionObserver' in window && trackedSections.length > 0 && navLinks.length > 0) {
    const sectionObserver = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (!entry.isIntersecting) return;
          const activeHref = '#' + entry.target.id;
          navLinks.forEach(function (link) {
            link.classList.toggle('is-active', link.getAttribute('href') === activeHref);
          });
        });
      },
      {
        rootMargin: '-32% 0px -55% 0px',
        threshold: 0
      }
    );

    trackedSections.forEach(function (section) {
      sectionObserver.observe(section);
    });
  }

  /* 4. Aparición progresiva sutil respetando prefers-reduced-motion */
  const revealItems = Array.from(document.querySelectorAll('[data-reveal]'));
  const prefersReducedMotion =
    window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  if (prefersReducedMotion || !('IntersectionObserver' in window)) {
    revealItems.forEach(function (el) {
      el.classList.add('is-visible');
    });
  } else {
    const revealObserver = new IntersectionObserver(
      function (entries, observer) {
        entries.forEach(function (entry) {
          if (!entry.isIntersecting) return;
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        });
      },
      {
        rootMargin: '0px 0px -8% 0px',
        threshold: 0.08
      }
    );

    revealItems.forEach(function (el) {
      revealObserver.observe(el);
    });
  }

  /* 5. Copiar correo electrónico en el CTA final */
  if (copyEmailBtn && copyEmailLabel) {
    let resetTimer = null;

    copyEmailBtn.addEventListener('click', function () {
      const email = copyEmailBtn.getAttribute('data-email') || 'zima.estudio.co@gmail.com';
      const defaultText = 'Copiar correo electrónico';

      function markCopied() {
        copyEmailBtn.classList.add('is-copied');
        copyEmailLabel.textContent = 'Correo copiado: ' + email;
        if (resetTimer) clearTimeout(resetTimer);
        resetTimer = setTimeout(function () {
          copyEmailBtn.classList.remove('is-copied');
          copyEmailLabel.textContent = defaultText;
        }, 2600);
      }

      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(email).then(markCopied).catch(function () {
          window.location.href = 'mailto:' + email;
        });
      } else {
        const tempInput = document.createElement('textarea');
        tempInput.value = email;
        tempInput.setAttribute('readonly', '');
        tempInput.style.position = 'fixed';
        tempInput.style.opacity = '0';
        document.body.appendChild(tempInput);
        tempInput.select();
        try {
          document.execCommand('copy');
          markCopied();
        } catch (err) {
          window.location.href = 'mailto:' + email;
        }
        document.body.removeChild(tempInput);
      }
    });
  }
})();
