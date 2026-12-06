import { $ } from '../utils/dom';
import { loadCart } from '../data/cart-storage';

/** Updates the number on the cart icon from the saved cart. */
export function updateCartBadge(): void {
  const count = loadCart().reduce((sum, item) => sum + item.qty, 0);
  const badge = $<HTMLElement>('#coCartCount');
  badge.textContent = String(count);
  badge.hidden = count === 0;
  $<HTMLElement>('#coCart').setAttribute('aria-label', `Cart, ${count} ${count === 1 ? 'item' : 'items'}`);
}

/** Header: cart number + mobile menu. */
export function initCheckoutHeader(): void {
  updateCartBadge();

  const nav = $<HTMLElement>('#coNav');
  const toggle = $<HTMLButtonElement>('#coMenu');

  function setMenu(open: boolean): void {
    nav.classList.toggle('is-open', open);
    toggle.setAttribute('aria-expanded', String(open));
    toggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
  }

  toggle.addEventListener('click', () => setMenu(!nav.classList.contains('is-open')));
  document.addEventListener('keydown', (event: KeyboardEvent) => {
    if (event.key === 'Escape') setMenu(false);
  });
  document.addEventListener('click', (event: MouseEvent) => {
    const target = event.target;
    if (target instanceof Node && !nav.contains(target) && !toggle.contains(target)) setMenu(false);
  });
}