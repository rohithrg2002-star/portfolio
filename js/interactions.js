/**
 * Subtle, Consistent UI Interactions (ES Module)
 * - 2px top scroll progress bar (transform: scaleX)
 * - Sliding single underline nav indicator (reusing js/nav.js ScrollSpy)
 * - One-shot IntersectionObserver scroll reveal (12px rise, 100ms stagger, max 5 items)
 * - Smooth dim/brighten project filter chips from active project tags
 * - Circular View Transition theme reveal (instant under reduced motion or unsupported)
 * - Card-to-modal View Transition (fade fallback where unsupported)
 * - Copy email button showing "Copied" for 2 seconds
 */

import { getActiveContent } from '../data/content.js';
import { toggleTheme } from './theme.js';
import { setModalTransitionHook } from './modal.js';

const prefersReducedMotion = () =>
  window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

const supportsViewTransitions = () =>
  typeof document.startViewTransition === 'function' && !prefersReducedMotion();

let revealObserver = null;

/**
 * 2px top scroll progress bar driven exclusively by transform: scaleX()
 */
function initScrollProgress() {
  let bar = document.getElementById('scroll-progress');
  if (!bar) {
    bar = document.createElement('div');
    bar.id = 'scroll-progress';
    bar.className = 'scroll-progress';
    bar.setAttribute('aria-hidden', 'true');
    document.body.prepend(bar);
  }

  let ticking = false;
  let cachedMaxScroll = 0;
  let cachedHeroHeight = 1;
  const heroSection = document.getElementById('hero');
  const heroInner = heroSection?.querySelector('.container');

  const measureMetrics = () => {
    const doc = document.documentElement;
    cachedMaxScroll = Math.max(0, doc.scrollHeight - window.innerHeight);
    cachedHeroHeight = heroSection ? (heroSection.offsetHeight || 1) : 1;
  };

  const updateScrollEffects = () => {
    const scrollTop = window.scrollY || document.documentElement.scrollTop || 0;
    const ratio = cachedMaxScroll > 0 ? Math.min(1, Math.max(0, scrollTop / cachedMaxScroll)) : 0;
    bar.style.transform = `scaleX(${ratio})`;

    if (heroSection && heroInner) {
      if (prefersReducedMotion()) {
        heroInner.style.opacity = '';
      } else {
        const heroProgress = Math.min(1, Math.max(0, scrollTop / (cachedHeroHeight * 0.9)));
        heroInner.style.opacity = String(1 - heroProgress * 0.45);
      }
    }

    ticking = false;
  };

  const onMetricsChange = () => {
    measureMetrics();
    if (!ticking) {
      ticking = true;
      requestAnimationFrame(updateScrollEffects);
    }
  };

  window.addEventListener(
    'scroll',
    () => {
      if (!ticking) {
        ticking = true;
        requestAnimationFrame(updateScrollEffects);
      }
    },
    { passive: true }
  );
  window.addEventListener('resize', onMetricsChange, { passive: true });
  window.addEventListener('load', onMetricsChange, { once: true });
  if (typeof ResizeObserver === 'function') {
    const ro = new ResizeObserver(onMetricsChange);
    ro.observe(document.body);
  }
  measureMetrics();
  updateScrollEffects();
}

/**
 * Single sliding pill indicator in .desktop-nav driven by js/nav.js active link state
 */
function initNavIndicator() {
  const nav = document.querySelector('.desktop-nav');
  if (!nav) return;

  let indicator = nav.querySelector('.nav-indicator');
  if (!indicator) {
    indicator = document.createElement('span');
    indicator.className = 'nav-indicator';
    indicator.setAttribute('aria-hidden', 'true');
    nav.appendChild(indicator);
  }
  nav.classList.add('has-indicator');

  let hasPlaced = false;

  const moveIndicator = () => {
    const activeLink = nav.querySelector('.nav-link.active');
    if (!activeLink || activeLink.style.display === 'none') {
      indicator.style.opacity = '0';
      hasPlaced = false;
      return;
    }

    const left = activeLink.offsetLeft;
    const top = activeLink.offsetTop;
    const width = activeLink.offsetWidth;
    const height = activeLink.offsetHeight;

    if (!hasPlaced) {
      indicator.style.transition = 'none';
      indicator.style.width = `${width}px`;
      indicator.style.height = `${height}px`;
      indicator.style.transform = `translate3d(${left}px, ${top}px, 0)`;
      hasPlaced = true;
      requestAnimationFrame(() => {
        indicator.style.transition = '';
        indicator.style.opacity = '1';
      });
      return;
    }

    indicator.style.opacity = '1';
    indicator.style.width = `${width}px`;
    indicator.style.height = `${height}px`;
    indicator.style.transform = `translate3d(${left}px, ${top}px, 0)`;
  };

  window.addEventListener('nav:active-change', () => {
    requestAnimationFrame(moveIndicator);
  });

  window.addEventListener('nav:scrolled-change', () => {
    requestAnimationFrame(moveIndicator);
  });

  nav.querySelectorAll('.nav-link').forEach(link => {
    link.addEventListener('click', () => {
      nav.querySelectorAll('.nav-link').forEach(l => l.classList.toggle('active', l === link));
      requestAnimationFrame(moveIndicator);
    });
  });

  window.addEventListener('resize', () => requestAnimationFrame(moveIndicator), { passive: true });
  window.addEventListener('load', () => requestAnimationFrame(moveIndicator), { once: true });
  document.fonts?.ready?.then(() => requestAnimationFrame(moveIndicator));
  requestAnimationFrame(moveIndicator);
}

/**
 * Circular reveal from the theme toggle button using View Transitions API
 */
export function handleThemeToggle(e, btn) {
  if (!supportsViewTransitions() || !btn) {
    toggleTheme();
    return;
  }

  const rect = btn.getBoundingClientRect();
  const x = rect.left + rect.width / 2;
  const y = rect.top + rect.height / 2;
  const endRadius = Math.hypot(
    Math.max(x, window.innerWidth - x),
    Math.max(y, window.innerHeight - y)
  );

  const root = document.documentElement;
  const styles = getComputedStyle(root);
  const rawDuration = styles.getPropertyValue('--duration-medium').trim();
  const duration = rawDuration.endsWith('ms') ? parseFloat(rawDuration) : (parseFloat(rawDuration) * 1000 || 450);
  const easing = styles.getPropertyValue('--ease-smooth').trim() || 'cubic-bezier(0.25, 0.8, 0.25, 1)';

  root.classList.add('theme-transitioning');

  try {
    const transition = document.startViewTransition(() => {
      toggleTheme();
    });

    transition.ready
      .then(() => {
        root.animate(
          {
            clipPath: [
              `circle(0px at ${x}px ${y}px)`,
              `circle(${endRadius}px at ${x}px ${y}px)`
            ]
          },
          {
            duration,
            easing,
            pseudoElement: '::view-transition-new(root)'
          }
        );
      })
      .catch(() => {});

    transition.finished.finally(() => {
      root.classList.remove('theme-transitioning');
    });
  } catch {
    root.classList.remove('theme-transitioning');
    toggleTheme();
  }
}

/**
 * Card-to-modal View Transition (falls back to CSS fade when unsupported or reduced motion)
 */
function initModalViewTransitions() {
  setModalTransitionHook((action, modalElement, triggerElement, performChange) => {
    const dialog = modalElement.querySelector('.modal-dialog');
    const card = triggerElement?.closest?.('.project-card') || null;

    if (!supportsViewTransitions() || !dialog || !card) {
      performChange();
      return;
    }

    const root = document.documentElement;
    root.classList.add('is-view-transitioning');

    try {
      if (action === 'open') {
        card.style.viewTransitionName = 'project-modal-card';
        const vt = document.startViewTransition(() => {
          card.style.viewTransitionName = '';
          dialog.style.viewTransitionName = 'project-modal-card';
          performChange();
        });
        vt.finished.finally(() => {
          dialog.style.viewTransitionName = '';
          root.classList.remove('is-view-transitioning');
        });
      } else {
        dialog.style.viewTransitionName = 'project-modal-card';
        const vt = document.startViewTransition(() => {
          dialog.style.viewTransitionName = '';
          if (card.isConnected) {
            card.style.viewTransitionName = 'project-modal-card';
          }
          performChange();
        });
        vt.finished.finally(() => {
          if (card.isConnected) card.style.viewTransitionName = '';
          root.classList.remove('is-view-transitioning');
        });
      }
    } catch {
      card.style.viewTransitionName = '';
      dialog.style.viewTransitionName = '';
      root.classList.remove('is-view-transitioning');
      performChange();
    }
  });
}

let revealCleanup = null;

/**
 * Reveal selector groups for a section (or entire page), capped at max 5 staggered items (100ms each)
 */
function getSectionRevealTargets(sectionEl) {
  const header = sectionEl.querySelector('.section-header');
  let items = [];

  if (sectionEl.id === 'about') {
    items = [
      ...sectionEl.querySelectorAll('.about-bio p'),
      ...sectionEl.querySelectorAll('.about-chips'),
      ...sectionEl.querySelectorAll('.about-meta')
    ];
  } else if (sectionEl.id === 'experience') {
    items = [...sectionEl.querySelectorAll('.timeline-item')];
  } else if (sectionEl.id === 'projects') {
    items = [
      ...sectionEl.querySelectorAll('#projects-filter'),
      ...sectionEl.querySelectorAll('#projects-grid .project-card')
    ];
  } else if (sectionEl.id === 'skills') {
    items = [...sectionEl.querySelectorAll('.skills-group-row')];
  } else if (sectionEl.id === 'contact') {
    items = [...sectionEl.querySelectorAll('.contact-card')];
  }

  return { header, items };
}

/**
 * One-shot IntersectionObserver scroll reveal (starts at ~15% visibility, no sticky-parent transforms)
 */
export function initScrollReveal() {
  if (revealObserver) {
    revealObserver.disconnect();
    revealObserver = null;
  }
  if (revealCleanup) {
    revealCleanup();
    revealCleanup = null;
  }

  const sections = [...document.querySelectorAll('main .section')];
  const allTargets = [];

  sections.forEach(sectionEl => {
    const { header, items } = getSectionRevealTargets(sectionEl);
    if (header) {
      allTargets.push(header);
    }
    items.forEach((el, idx) => {
      if (!el.classList.contains('project-card')) {
        el.classList.add('reveal-item');
      }
      el.style.setProperty('--stagger-index', String(Math.min(idx, 4)));
      allTargets.push(el);
    });
  });

  if (prefersReducedMotion() || !('IntersectionObserver' in window)) {
    document.documentElement.classList.remove('reveal-ready');
    allTargets.forEach(el => el.classList.add('is-revealed'));
    return;
  }

  document.documentElement.classList.add('reveal-ready');

  const pending = new Set(allTargets);

  const revealEl = (el, instant = false) => {
    if (!el) return;
    if (instant) el.classList.add('is-instant');
    el.classList.add('is-revealed');
    pending.delete(el);
    revealObserver?.unobserve(el);
    if (pending.size === 0) {
      cleanupListeners();
    }
  };

  const revealSectionImmediately = (sectionEl) => {
    if (!sectionEl) return;
    const { header, items } = getSectionRevealTargets(sectionEl);
    if (header) revealEl(header, true);
    items.forEach(el => revealEl(el, true));
  };

  // Start scroll reveals 120px early so 800ms fades finish as content reaches reading position.
  // Batch all getBoundingClientRect() reads before any classList writes to avoid forced reflows.
  let scrollTicking = false;
  const onScrollCheck = () => {
    if (scrollTicking) return;
    scrollTicking = true;
    requestAnimationFrame(() => {
      const revealThreshold = window.innerHeight + 120;
      const toReveal = [];
      pending.forEach(el => {
        const rect = el.getBoundingClientRect();
        if (rect.bottom <= 0 || rect.top < revealThreshold) {
          toReveal.push(el);
        }
      });
      toReveal.forEach(el => revealEl(el));
      scrollTicking = false;
    });
  };

  const onHashOrNav = (e) => {
    const link = e?.target?.closest?.('a[href^="#"]');
    const hash = link ? link.getAttribute('href') : window.location.hash;
    if (!hash || hash === '#') return;
    const targetSection = document.querySelector(hash);
    if (targetSection) {
      revealSectionImmediately(targetSection);
    }
    requestAnimationFrame(onScrollCheck);
  };

  const cleanupListeners = () => {
    window.removeEventListener('scroll', onScrollCheck);
    window.removeEventListener('resize', onScrollCheck);
    window.removeEventListener('hashchange', onHashOrNav);
    window.removeEventListener('load', onScrollCheck);
    document.removeEventListener('click', onHashOrNav);
  };
  revealCleanup = cleanupListeners;

  revealObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting || entry.boundingClientRect.bottom <= 0) {
          revealEl(entry.target);
        }
      });
    },
    {
      threshold: 0.05,
      rootMargin: '0px 0px 120px 0px'
    }
  );

  // Immediately reveal current hash target if opened with #section
  if (window.location.hash && window.location.hash !== '#') {
    const hashTarget = document.querySelector(window.location.hash);
    if (hashTarget) revealSectionImmediately(hashTarget);
  }

  const revealThreshold = window.innerHeight + 120;
  const toRevealInstant = [];
  const toObserve = [];
  allTargets.forEach(el => {
    if (!pending.has(el)) return;
    const rect = el.getBoundingClientRect();
    if (rect.height !== 0 && rect.top < revealThreshold) {
      toRevealInstant.push(el);
    } else {
      toObserve.push(el);
    }
  });
  toRevealInstant.forEach(el => revealEl(el, true));
  toObserve.forEach(el => {
    el.classList.remove('is-revealed', 'is-instant');
    revealObserver.observe(el);
  });

  if (pending.size > 0) {
    window.addEventListener('scroll', onScrollCheck, { passive: true });
    window.addEventListener('resize', onScrollCheck, { passive: true });
    window.addEventListener('hashchange', onHashOrNav, { passive: true });
    window.addEventListener('load', onScrollCheck, { once: true });
    document.addEventListener('click', onHashOrNav);
  }
}

/**
 * Tag-based project filter chips: cards dim and brighten smoothly with zero layout shift
 */
export function initProjectFilters() {
  const filterBar = document.getElementById('projects-filter');
  const grid = document.getElementById('projects-grid');
  if (!filterBar || !grid) return;

  const content = getActiveContent();
  const visibleProjects = (content.projects || []).filter(p => p.visible !== false);

  const uniqueTags = [];
  const seen = new Set();
  visibleProjects.forEach(proj => {
    (proj.tags || []).forEach(tag => {
      const clean = String(tag).trim();
      if (clean && !seen.has(clean)) {
        seen.add(clean);
        uniqueTags.push(clean);
      }
    });
  });

  if (visibleProjects.length <= 1 || uniqueTags.length === 0) {
    filterBar.innerHTML = '';
    filterBar.style.display = 'none';
    return;
  }

  filterBar.style.display = '';
  const allOptions = ['All', ...uniqueTags];

  filterBar.innerHTML = allOptions
    .map(
      (tag, idx) => `
      <button
        type="button"
        class="filter-chip ${idx === 0 ? 'active' : ''}"
        data-filter="${escapeAttr(tag)}"
        aria-pressed="${idx === 0 ? 'true' : 'false'}"
      >${escapeText(tag)}</button>
    `
    )
    .join('');

  let activeFilter = 'All';

  filterBar.onclick = (e) => {
    const btn = e.target.closest('.filter-chip');
    if (!btn) return;

    const nextFilter = btn.getAttribute('data-filter') || 'All';
    if (nextFilter === activeFilter) return;
    activeFilter = nextFilter;

    filterBar.querySelectorAll('.filter-chip').forEach(chip => {
      const isCurrent = chip === btn;
      chip.classList.toggle('active', isCurrent);
      chip.setAttribute('aria-pressed', isCurrent ? 'true' : 'false');
    });

    const cards = [...grid.querySelectorAll('.project-card')];
    cards.forEach(card => {
      if (activeFilter === 'All') {
        card.classList.remove('is-dimmed');
        return;
      }
      const id = card.getAttribute('data-project-id');
      const proj = visibleProjects.find(p => p.id === id);
      const matches = Boolean(proj && Array.isArray(proj.tags) && proj.tags.includes(activeFilter));
      card.classList.toggle('is-dimmed', !matches);
      card.classList.add('is-revealed');
    });
  };
}

/**
 * Copy email button showing "Copied" for 2 seconds
 */
function initCopyEmail() {
  const copyBtn = document.getElementById('contact-copy-btn');
  if (!copyBtn) return;

  let resetTimer = null;
  copyBtn.addEventListener('click', async () => {
    const emailEl = document.getElementById('contact-email-display');
    const email = emailEl?.textContent?.trim();
    if (!email) return;

    try {
      await navigator.clipboard.writeText(email);
    } catch {
      const tmp = document.createElement('textarea');
      tmp.value = email;
      tmp.style.position = 'fixed';
      tmp.style.opacity = '0';
      document.body.appendChild(tmp);
      tmp.select();
      document.execCommand('copy');
      document.body.removeChild(tmp);
    }

    copyBtn.classList.add('copied');
    const label = copyBtn.querySelector('span');
    if (label) label.textContent = 'Copied';

    if (resetTimer) clearTimeout(resetTimer);
    resetTimer = setTimeout(() => {
      copyBtn.classList.remove('copied');
      if (label) label.textContent = 'Copy';
    }, 2000);
  });
}

function escapeText(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

function escapeAttr(str) {
  return escapeText(str).replace(/"/g, '&quot;').replace(/'/g, '&#39;');
}

/**
 * Subtle cursor glow inside main section cards (hover-capable devices & motion allowed)
 * Throttled via requestAnimationFrame.
 */
function initSectionCardGlow() {
  if (prefersReducedMotion()) return;

  document.querySelectorAll('main .section > .container').forEach(card => {
    let rafId = null;
    let lastX = 0;
    let lastY = 0;

    card.addEventListener(
      'pointermove',
      (e) => {
        if (e.pointerType === 'touch') return;
        lastX = e.clientX;
        lastY = e.clientY;
        if (rafId !== null) return;

        rafId = requestAnimationFrame(() => {
          const rect = card.getBoundingClientRect();
          card.style.setProperty('--glow-x', `${Math.round(lastX - rect.left)}px`);
          card.style.setProperty('--glow-y', `${Math.round(lastY - rect.top)}px`);
          rafId = null;
        });
      },
      { passive: true }
    );
  });
}

export function initInteractions() {
  initScrollProgress();
  initNavIndicator();
  initModalViewTransitions();
  initSectionCardGlow();
  initProjectFilters();
  initScrollReveal();
  initCopyEmail();
}

export function refreshInteractions() {
  initProjectFilters();
  initScrollReveal();
}
