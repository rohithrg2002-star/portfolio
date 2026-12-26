/**
 * Navigation Manager: Fixed Header, Mobile Dropdown Panel, Focus Trap, and Scrollspy
 */

export function initNavigation() {
  const header = document.querySelector('.site-header');
  const mobileToggle = document.querySelector('.mobile-menu-btn');
  const mobileOverlay = document.querySelector('.mobile-drawer-overlay');
  const mobileDrawer = document.querySelector('.mobile-drawer');
  const mobileClose = document.querySelector('.mobile-drawer-close');
  const navLinks = document.querySelectorAll('.nav-link');
  const mobileNavLinks = document.querySelectorAll('.mobile-nav-link');
  const backToTopBtn = document.querySelector('.back-to-top');

  let scrollTicking = false;
  let isMenuOpen = false;
  let activeId = null;
  let clickLockId = null;
  let clickLockTimer = null;

  const sections = Array.from(document.querySelectorAll('section[id]'));
  const getVisibleSections = () =>
    sections.filter(sec => sec.style.display !== 'none' && sec.getBoundingClientRect().height > 0);

  const isAtBottom = () => {
    const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
    return maxScroll > 0 && window.scrollY >= maxScroll - 8;
  };

  const getActiveSectionByScroll = () => {
    const visible = getVisibleSections();
    if (!visible.length) return null;
    if (isAtBottom()) return visible[visible.length - 1].id;

    const probeY = window.innerHeight * 0.25;
    let current = visible[0].id;
    for (const sec of visible) {
      if (sec.getBoundingClientRect().top <= probeY) {
        current = sec.id;
      } else {
        break;
      }
    }
    return current;
  };

  const setActive = (id, force = false) => {
    if (!id || (!force && id === activeId)) return;
    activeId = id;
    navLinks.forEach(link => {
      link.classList.toggle('active', link.getAttribute('href') === `#${id}`);
    });
    mobileNavLinks.forEach(link => {
      link.classList.toggle('active', link.getAttribute('href') === `#${id}`);
    });
    window.dispatchEvent(new CustomEvent('nav:active-change', { detail: { id } }));
  };

  const clearClickLock = () => {
    clickLockId = null;
    if (clickLockTimer) {
      clearTimeout(clickLockTimer);
      clickLockTimer = null;
    }
  };

  const lockActiveBriefly = (id, ms = 180) => {
    clearClickLock();
    clickLockId = id;
    setActive(id, true);
    clickLockTimer = setTimeout(() => {
      clearClickLock();
      setActive(getActiveSectionByScroll());
    }, ms);
  };

  const bumpClickLock = () => {
    if (!clickLockId) return;
    if (clickLockTimer) clearTimeout(clickLockTimer);
    clickLockTimer = setTimeout(() => {
      clearClickLock();
      setActive(getActiveSectionByScroll());
    }, 180);
  };

  const syncScrollState = () => {
    scrollTicking = false;
    if (header) {
      const nowScrolled = window.scrollY > 20;
      if (header.classList.contains('scrolled') !== nowScrolled) {
        header.classList.toggle('scrolled', nowScrolled);
        window.dispatchEvent(new CustomEvent('nav:scrolled-change'));
      }
    }

    if (clickLockId) {
      setActive(clickLockId);
      bumpClickLock();
      return;
    }
    setActive(getActiveSectionByScroll());
  };

  const onScroll = () => {
    if (!scrollTicking) {
      scrollTicking = true;
      requestAnimationFrame(syncScrollState);
    }
  };

  // Manual scroll input cancels temporary click lock immediately
  window.addEventListener('wheel', clearClickLock, { passive: true });
  window.addEventListener('touchstart', clearClickLock, { passive: true });
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', () => {
    if (isMenuOpen && window.innerWidth >= 900) {
      closeDrawer(false);
    }
    if (!clickLockId) {
      setActive(getActiveSectionByScroll());
    }
  }, { passive: true });
  window.addEventListener('hashchange', () => {
    const hashId = window.location.hash.slice(1);
    if (sections.some(sec => sec.id === hashId)) {
      lockActiveBriefly(hashId);
    }
  });
  window.addEventListener('load', () => {
    if (!clickLockId) {
      setActive(getActiveSectionByScroll(), true);
    }
  }, { once: true });

  // Mobile Dropdown Panel Toggle
  function openDrawer() {
    if (!mobileOverlay || !mobileDrawer) return;
    isMenuOpen = true;
    mobileOverlay.classList.add('open');
    mobileDrawer.setAttribute('aria-hidden', 'false');
    mobileToggle?.setAttribute('aria-expanded', 'true');
    document.body.style.overflow = 'hidden';
    requestAnimationFrame(() => {
      (mobileClose || mobileDrawer.querySelector('a, button'))?.focus();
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

    // Accessible Focus Trap within the modal mobile menu panel
    if (e.key === 'Tab') {
      const focusable = Array.from(
        mobileDrawer.querySelectorAll('button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])')
      ).filter(el => el.offsetParent !== null);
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
  mobileClose?.addEventListener('click', () => closeDrawer(true));
  mobileOverlay?.addEventListener('click', (e) => {
    if (e.target === mobileOverlay) closeDrawer(true);
  });
  // Highlight clicked nav links immediately (and close panel on mobile)
  navLinks.forEach(link => {
    link.addEventListener('click', () => {
      const targetId = link.getAttribute('href')?.slice(1);
      if (targetId && sections.some(sec => sec.id === targetId)) {
        lockActiveBriefly(targetId);
      }
    });
  });

  mobileNavLinks.forEach(link => {
    link.addEventListener('click', () => {
      const targetId = link.getAttribute('href')?.slice(1);
      if (targetId && sections.some(sec => sec.id === targetId)) {
        lockActiveBriefly(targetId);
      }
      closeDrawer(false);
    });
  });
  mobileDrawer?.querySelector('#mobile-resume-btn')?.addEventListener('click', () => {
    closeDrawer(false);
  });

  // Back to top button
  backToTopBtn?.addEventListener('click', () => {
    clearClickLock();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });

  // Initial active section (honor #hash on page load before scrollspy settles)
  if (header) header.classList.toggle('scrolled', window.scrollY > 20);
  const initialHashId = window.location.hash.slice(1);
  if (initialHashId && sections.some(sec => sec.id === initialHashId)) {
    lockActiveBriefly(initialHashId, 600);
  } else {
    setActive(getActiveSectionByScroll(), true);
  }

  // ScrollSpy: keep bottom check authoritative so observer can't revert Contact to Skills
  if ('IntersectionObserver' in window && sections.length > 0) {
    const observer = new IntersectionObserver((entries) => {
      if (clickLockId) {
        setActive(clickLockId);
        return;
      }
      if (isAtBottom()) {
        const visible = getVisibleSections();
        if (visible.length) setActive(visible[visible.length - 1].id);
        return;
      }
      if (entries.some(entry => entry.isIntersecting)) {
        setActive(getActiveSectionByScroll());
      }
    }, {
      rootMargin: '-20% 0px -70% 0px'
    });

    sections.forEach(section => observer.observe(section));
  }
}
