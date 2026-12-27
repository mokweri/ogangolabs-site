import { applyTheme, currentTheme, saveTheme } from './theme';

const header = document.querySelector<HTMLElement>('[data-site-header]')!;
const themeButton = header.querySelector<HTMLElement>('[data-theme-button]')!;
const menuButton = header.querySelector<HTMLElement>('[data-menu-button]')!;
const panel = header.querySelector<HTMLElement>('[data-menu-panel]')!;

function labelThemeButton() {
  const next = currentTheme() === 'dark' ? 'light' : 'dark';
  themeButton.setAttribute('aria-label', `Switch to ${next} theme`);
}

labelThemeButton();
themeButton.addEventListener('click', () => {
  const next = currentTheme() === 'dark' ? 'light' : 'dark';
  applyTheme(next);
  saveTheme(next);
  labelThemeButton();
});

function setMenu(open: boolean) {
  menuButton.setAttribute('aria-expanded', String(open));
  panel.hidden = !open;
}

menuButton.addEventListener('click', () => setMenu(Boolean(panel.hidden)));

document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape' && !panel.hidden) {
    setMenu(false);
    menuButton.focus();
  }
});

// The panel covers the page, so close it when the reader moves on to something else.
document.addEventListener('focusin', (event) => {
  if (!header.contains(event.target as Node)) setMenu(false);
});
document.addEventListener('click', (event) => {
  if (!header.contains(event.target as Node)) setMenu(false);
});
