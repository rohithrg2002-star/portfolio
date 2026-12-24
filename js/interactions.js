/**
 * Subtle, Consistent UI Interactions (ES Module)
 * - 2px top scroll progress bar (transform: scaleX)
 * - Sliding single underline nav indicator (reusing js/nav.js ScrollSpy)
 * - One-shot IntersectionObserver scroll reveal (12px rise, 60ms project card stagger)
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
  const updateBar = () => {
    const doc = document.documentElement;
    const scrollTop = window.scrollY || doc.scrollTop || 0;
    const maxScroll = doc.scrollHeight - window.innerHeight;
    const ratio = maxScroll > 0 ? Math.min(1, Math.max(0, scrollTop / maxScroll)) : 0;
    bar.style.transform = `scaleX(${ratio})`;
    ticking = false;
  };

  window.addEventListener(
    'scroll',
    () => {
      if (!ticking) {
        ticking = true;
        requestAnimationFrame(updateBar);
      }
    },
    { passive: true }
  );
  window.addEventListener('resize', updateBar, { passive: true });
  updateBar();
}

/**
 * Single sliding underline indicator in .desktop-nav driven by js/nav.js active link state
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

  const moveIndicator = () => {
    const activeLink = nav.querySelector('.nav-link.active');
    if (!activeLink || activeLink.style.display === 'none') {
      indicator.style.opacity = '0';
      return;
    }
    const left = activeLink.offsetLeft;
    const width = activeLink.offsetWidth;
    indicator.style.opacity = '1';
    indicator.style.transform = `translateX(${left}px) scaleX(${width})`;
  };

  window.addEventListener('nav:active-change', () => {
    requestAnimationFrame(moveIndicator);
  });

  nav.querySelectorAll('.nav-link').forEach(link => {
    link.addEventListener('click', () => {
      nav.querySelectorAll('.nav-link').forEach(l => l.classList.toggle('active', l === link));
      requestAnimationFrame(moveIndicator);
    });
  });

  window.addEventListener('resize', moveIndicator, { passive: true });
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
            duration: 350,
            easing: 'cubic-bezier(0.22, 1, 0.36, 1)',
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

/**
 * One-shot IntersectionObserver scroll reveal (content stays visible if JS fails or reduced motion is on)
 */
export function initScrollReveal() {
  if (revealObserver) {
    revealObserver.disconnect();
    revealObserver = null;
  }

  const sections = [...document.querySelectorAll('main .section')];
  const projectCards = [...document.querySelectorAll('#projects-grid .project-card')];

  projectCards.forEach((card, index) => {
    card.style.setProperty('--stagger-index', String(index));
  });

  if (prefersReducedMotion() || !('IntersectionObserver' in window)) {
    document.documentElement.classList.remove('reveal-ready');
    sections.forEach(s => s.classList.add('is-revealed'));
    projectCards.forEach(c => c.classList.add('is-revealed'));
    return;
  }

  document.documentElement.classList.add('reveal-ready');

  const targets = new Set([...sections, ...projectCards]);

  const isAboveOrInViewport = (el) => {
    const rect = el.getBoundingClientRect();
    return rect.top < window.innerHeight + 60;
  };

  let scrollTicking = false;
  const cleanupListeners = () => {
    window.removeEventListener('scroll', onScrollCheck);
    window.removeEventListener('resize', onScrollCheck);
    window.removeEventListener('hashchange', onScrollCheck);
    window.removeEventListener('load', onScrollCheck);
  };

  const revealEl = (el) => {
    el.classList.add('is-revealed');
    targets.delete(el);
    revealObserver?.unobserve(el);
    if (targets.size === 0) {
      cleanupListeners();
    }
  };

  const onScrollCheck = () => {
    if (scrollTicking) return;
    scrollTicking = true;
    requestAnimationFrame(() => {
      targets.forEach(el => {
        if (isAboveOrInViewport(el)) {
          revealEl(el);
        }
      });
      scrollTicking = false;
    });
  };

  revealObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting || entry.boundingClientRect.top < window.innerHeight + 60) {
          revealEl(entry.target);
        }
      });
    },
    {
      threshold: 0,
      rootMargin: '0px 0px 60px 0px'
    }
  );

  [...targets].forEach(el => {
    if (isAboveOrInViewport(el)) {
      revealEl(el);
    } else {
      el.classList.remove('is-revealed');
      revealObserver.observe(el);
    }
  });

  if (targets.size > 0) {
    window.addEventListener('scroll', onScrollCheck, { passive: true });
    window.addEventListener('resize', onScrollCheck, { passive: true });
    window.addEventListener('hashchange', onScrollCheck, { passive: true });
    window.addEventListener('load', onScrollCheck, { once: true });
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

export function initInteractions() {
  initScrollProgress();
  initNavIndicator();
  initModalViewTransitions();
  initProjectFilters();
  initScrollReveal();
  initCopyEmail();
}

export function refreshInteractions() {
  initProjectFilters();
  initScrollReveal();
}
