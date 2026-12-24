/**
 * Navigation Manager: Sticky Header, Mobile Drawer, Focus Trap, and Scrollspy
 */

export function initNavigation() {
  const header = document.querySelector('.site-header');
  const mobileToggle = document.querySelector('.mobile-menu-btn');
  const mobileOverlay = document.querySelector('.mobile-drawer-overlay');
  const mobileDrawer = document.querySelector('.mobile-drawer');
  const navLinks = document.querySelectorAll('.nav-link');
  const mobileNavLinks = document.querySelectorAll('.mobile-nav-link');
  const backToTopBtn = document.querySelector('.back-to-top');

  let lastScrollY = Math.max(0, window.scrollY || 0);
  let scrollTicking = false;
  let isMenuOpen = false;

  const hasKeyboardFocusInHeader = () => Boolean(header?.querySelector(':focus-visible'));

  const syncHeaderVisibility = () => {
    scrollTicking = false;
    if (!header) return;

    const currentY = Math.max(0, window.scrollY || 0);
    const wasScrolled = header.classList.contains('scrolled');
    const nowScrolled = currentY > 20;
    if (wasScrolled !== nowScrolled) {
      header.classList.toggle('scrolled', nowScrolled);
      window.dispatchEvent(new CustomEvent('nav:scrolled-change'));
    }

    if (currentY <= 80 || isMenuOpen || hasKeyboardFocusInHeader()) {
      header.classList.remove('is-hidden');
      lastScrollY = currentY;
      return;
    }

    const delta = currentY - lastScrollY;
    if (delta > 8) {
      header.classList.add('is-hidden');
      lastScrollY = currentY;
    } else if (delta < -8) {
      header.classList.remove('is-hidden');
      lastScrollY = currentY;
    }
  };

  const onScroll = () => {
    if (!scrollTicking) {
      scrollTicking = true;
      requestAnimationFrame(syncHeaderVisibility);
    }
  };

  window.addEventListener('scroll', onScroll, { passive: true });
  header?.addEventListener('focusin', () => {
    if (hasKeyboardFocusInHeader()) {
      header.classList.remove('is-hidden');
    }
  });
  header?.addEventListener('focusout', () => {
    requestAnimationFrame(() => {
      if (!isMenuOpen && !hasKeyboardFocusInHeader() && window.scrollY > 80 && window.scrollY > lastScrollY) {
        // Keep current visibility unless scrolled further down
      }
    });
  });
  syncHeaderVisibility();

  // Mobile Dropdown Panel Toggle
  function openDrawer() {
    if (!mobileOverlay || !mobileDrawer) return;
    isMenuOpen = true;
    header?.classList.remove('is-hidden');
    mobileOverlay.classList.add('open');
    mobileDrawer.setAttribute('aria-hidden', 'false');
    mobileToggle?.setAttribute('aria-expanded', 'true');
    document.body.style.overflow = 'hidden';
    requestAnimationFrame(() => {
      const firstFocusable = mobileDrawer.querySelector('a, button');
      firstFocusable?.focus();
    });
    document.addEventListener('keydown', handleDrawerKeyDown);
  }

  function closeDrawer(restoreFocus = true) {
    if (!mobileOverlay || !mobileDrawer) return;
    isMenuOpen = false;
    mobileOverlay.classList.remove('open');
    mobileDrawer.setAttribute('aria-hidden', 'true');
    mobileToggle?.setAttribute('aria-expanded', 'false');
    document.body.style.overflow = '';
    if (restoreFocus) mobileToggle?.focus();
    document.removeEventListener('keydown', handleDrawerKeyDown);
  }

  function handleDrawerKeyDown(e) {
    if (e.key === 'Escape') {
      closeDrawer(true);
      return;
    }

    // Accessible Focus Trap between header menu toggle button and mobile panel links
    if (e.key === 'Tab') {
      const panelFocusables = Array.from(
        mobileDrawer.querySelectorAll('button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])')
      ).filter(el => el.offsetParent !== null);
      const focusable = mobileToggle ? [mobileToggle, ...panelFocusables] : panelFocusables;
      if (!focusable.length) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];

      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    }
  }

  mobileToggle?.addEventListener('click', () => {
    if (isMenuOpen) closeDrawer(true);
    else openDrawer();
  });
  mobileOverlay?.addEventListener('click', (e) => {
    if (e.target === mobileOverlay) closeDrawer(true);
  });
  window.addEventListener('resize', () => {
    if (isMenuOpen && window.innerWidth >= 768) {
      closeDrawer(false);
    }
  }, { passive: true });

  // Close panel when clicking mobile nav links or resume without pulling focus back to header
  mobileNavLinks.forEach(link => {
    link.addEventListener('click', () => {
      closeDrawer(false);
    });
  });
  mobileDrawer?.querySelector('#mobile-resume-btn')?.addEventListener('click', () => {
    closeDrawer(false);
  });

  // Back to top button
  backToTopBtn?.addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });

  // ScrollSpy: highlight active section in navbar
  const sections = document.querySelectorAll('section[id]');
  if ('IntersectionObserver' in window && sections.length > 0) {
    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          const id = entry.target.getAttribute('id');
          navLinks.forEach(link => {
            if (link.getAttribute('href') === `#${id}`) {
              link.classList.add('active');
            } else {
              link.classList.remove('active');
            }
          });
          mobileNavLinks.forEach(link => {
            if (link.getAttribute('href') === `#${id}`) {
              link.classList.add('active');
            } else {
              link.classList.remove('active');
            }
          });
          window.dispatchEvent(new CustomEvent('nav:active-change', { detail: { id } }));
        }
      });
    }, {
      rootMargin: '-20% 0px -70% 0px'
    });

    sections.forEach(section => observer.observe(section));
  }
}
