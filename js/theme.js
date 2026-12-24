/**
 * Theme Manager: Dark/Light Mode with System Preference & Safe Web Storage
 */

const STORAGE_KEY = 'alex_carter_theme';
const THEME_DARK = 'dark';
const THEME_LIGHT = 'light';

function getStoredTheme() {
  try {
    return localStorage.getItem(STORAGE_KEY);
  } catch (err) {
    return null;
  }
}

function setStoredTheme(theme) {
  try {
    localStorage.setItem(STORAGE_KEY, theme);
  } catch (err) {
    // Ignore storage quota or security errors in private browsing
  }
}

export function getInitialTheme() {
  const stored = getStoredTheme();
  if (stored === THEME_DARK || stored === THEME_LIGHT) {
    return stored;
  }
  if (window.matchMedia && window.matchMedia('(prefers-color-scheme: light)').matches) {
    return THEME_LIGHT;
  }
  return THEME_DARK;
}

export function applyTheme(theme) {
  const root = document.documentElement;
  root.setAttribute('data-theme', theme);

  let metaTheme = document.querySelector('meta[name="theme-color"]');
  if (!metaTheme) {
    metaTheme = document.createElement('meta');
    metaTheme.name = 'theme-color';
    document.head.appendChild(metaTheme);
  }
  const bgColor = getComputedStyle(root).getPropertyValue('--bg').trim();
  if (bgColor) {
    metaTheme.setAttribute('content', bgColor);
  }

  const toggleBtn = document.querySelector('.theme-toggle');
  if (toggleBtn) {
    toggleBtn.setAttribute('aria-label', `Switch to ${theme === THEME_DARK ? 'light' : 'dark'} mode`);
  }
}

export function toggleTheme() {
  const active = document.documentElement.getAttribute('data-theme') || THEME_DARK;
  const nextTheme = active === THEME_DARK ? THEME_LIGHT : THEME_DARK;
  applyTheme(nextTheme);
  setStoredTheme(nextTheme);
  return nextTheme;
}

export function initTheme(options = {}) {
  const currentTheme = getInitialTheme();
  applyTheme(currentTheme);

  const onToggle = typeof options.onToggle === 'function' ? options.onToggle : null;

  document.querySelectorAll('.theme-toggle').forEach(btn => {
    btn.addEventListener('click', (e) => {
      if (onToggle) {
        onToggle(e, btn);
      } else {
        toggleTheme();
      }
    });
  });

  if (window.matchMedia) {
    window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', (e) => {
      if (!getStoredTheme()) {
        applyTheme(e.matches ? THEME_DARK : THEME_LIGHT);
      }
    });
  }
}
