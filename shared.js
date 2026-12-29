/* One light/dark choice for the homepage and every app. Load this in <head>, without defer, so the choice
   applies before the page paints. The page's #theme-btn switches it, and other open tabs follow along. */
(function () {
  'use strict';

  const KEY = 'clarity-theme';
  // Each app used to keep its own choice. Until a shared one is saved, use those if they agree.
  const OLD_KEYS = ['budget-theme', 'contacts-theme', 'statements-theme', 'vera-theme', 'wendy-theme'];

  const SUN = '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2.8v2M12 19.2v2M2.8 12h2M19.2 12h2M5.5 5.5l1.4 1.4M17.1 17.1l1.4 1.4M5.5 18.5l1.4-1.4M17.1 6.9l1.4-1.4"/></svg>';
  const MOON = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20 14.6A8 8 0 1 1 9.4 4a6.5 6.5 0 0 0 10.6 10.6z"/></svg>';

  const root = document.documentElement;
  const darkQuery = matchMedia('(prefers-color-scheme: dark)');

  function read(key) {
    try {
      const value = localStorage.getItem(key);
      return value === 'dark' || value === 'light' ? value : null;
    } catch {
      return null;
    }
  }

  // The saved choice, or null to follow the device.
  function savedTheme() {
    const old = new Set(OLD_KEYS.map(read).filter(Boolean));
    return read(KEY) || (old.size === 1 ? [...old][0] : null);
  }

  const isDark = () => (root.dataset.theme ? root.dataset.theme === 'dark' : darkQuery.matches);

  function paintButton() {
    const button = document.getElementById('theme-btn');
    if (!button) return;
    const dark = isDark();
    const label = dark ? 'Switch to light mode' : 'Switch to dark mode';
    button.innerHTML = dark ? SUN : MOON;
    button.setAttribute('aria-label', label);
    button.title = label;
  }

  function apply(theme) {
    if (theme) root.dataset.theme = theme;
    else delete root.dataset.theme;
    paintButton();
  }

  apply(savedTheme());

  document.addEventListener('DOMContentLoaded', () => {
    paintButton();
    document.getElementById('theme-btn').addEventListener('click', () => {
      const next = isDark() ? 'light' : 'dark';
      try {
        localStorage.setItem(KEY, next);
      } catch { /* storage blocked: it still changes this page */ }
      apply(next);
    });
  });

  darkQuery.addEventListener('change', paintButton);
  // Changed in another tab (key is null when all storage was cleared).
  addEventListener('storage', (e) => {
    if (e.key === KEY || e.key === null) apply(savedTheme());
  });
  // Coming back with the Back button can show the page as it was left, before the choice changed.
  addEventListener('pageshow', (e) => {
    if (e.persisted) apply(savedTheme());
  });
})();
