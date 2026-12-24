/**
 * Main Application Bootstrap (ES Module)
 */

import { initTheme } from './theme.js';
import { initNavigation } from './nav.js';
import { initRender } from './render.js';
import { initInteractions, refreshInteractions, handleThemeToggle } from './interactions.js';

document.addEventListener('DOMContentLoaded', () => {
  initTheme({ onToggle: handleThemeToggle });
  initNavigation();
  initRender();
  try {
    initInteractions();
  } catch (err) {
    document.documentElement.classList.remove('reveal-ready');
    console.error('Interactions init failed:', err);
  }

  // Live-sync when Admin Dashboard updates localStorage in another tab
  window.addEventListener('storage', (e) => {
    if (e.key === 'portfolio_custom_content' || e.key === 'portfolio_feature_flags') {
      initRender();
      refreshInteractions();
    }
  });
});
