import { $ } from '../utils/dom';

/** Mobile menu + active nav link. */
export function initHeader(): void {
  /* ================= Mobile menu ================= */
  const nav = $<HTMLElement>('#nav');
  const menuToggle = $<HTMLButtonElement>('#menuToggle');
  const navLinks = document.querySelectorAll<HTMLAnchorElement>('.nav__link');

  function setMenu(open: boolean): void {
    nav.classList.toggle('is-open', open);
    menuToggle.setAttribute('aria-expanded', String(open));
    menuToggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
  }

  menuToggle.addEventListener('click', () => {
    setMenu(!nav.classList.contains('is-open'));
  });

  document.addEventListener('keydown', (event: KeyboardEvent) => {
    if (event.key === 'Escape') setMenu(false);
  });

  document.addEventListener('click', (event: MouseEvent) => {
    const target = event.target;
    if (target instanceof Node && !nav.contains(target) && !menuToggle.contains(target)) {
      setMenu(false);
    }
  });

  /* ================= Active nav link ================= */
  navLinks.forEach((link) => {
    link.addEventListener('click', () => {
      navLinks.forEach((other) => {
        other.classList.remove('is-active');
        other.removeAttribute('aria-current');
      });
      link.classList.add('is-active');
      link.setAttribute('aria-current', 'page');
      setMenu(false);
    });
  });
}