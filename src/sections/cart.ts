import gsap from 'gsap';
import { $ } from '../utils/dom';
import { money, productById } from '../data/products';
import { loadCart, saveCart, type CartItem } from '../data/cart-storage';

/* ================================================================
   CART: items, drawer, badges
   ================================================================ */
let cart: CartItem[] = loadCart();

const cartButton = $<HTMLButtonElement>('#cartButton');
const floatCart = $<HTMLButtonElement>('#floatCart');
const cartBadge = $<HTMLElement>('#cartCount');
const floatBadge = $<HTMLElement>('#floatCartCount');
const cartDrawer = $<HTMLElement>('#cartDrawer');
const cartOverlay = $<HTMLElement>('#cartOverlay');
const cartClose = $<HTMLButtonElement>('#cartClose');
const cartList = $<HTMLUListElement>('#cartList');
const cartEmpty = $<HTMLElement>('#cartEmpty');
const cartFoot = $<HTMLElement>('#cartFoot');
const cartTotal = $<HTMLElement>('#cartTotal');
const cartItemsLabel = $<HTMLElement>('#cartItemsLabel');

function cartRow(item: CartItem): string {
  const p = productById.get(item.id);
  if (!p) return '';
  return `
    <li class="cart-item" data-id="${p.id}">
      <img src="${p.image}" alt="${p.name}" width="72" height="72" decoding="async" />
      <div class="cart-item__info">
        <h3>${p.name}</h3>
        <p class="cart-item__price">${money(p.price)}</p>
        <div class="qty">
          <button type="button" data-act="dec" aria-label="Decrease quantity of ${p.name}">&minus;</button>
          <span aria-live="polite">${item.qty}</span>
          <button type="button" data-act="inc" aria-label="Increase quantity of ${p.name}">+</button>
        </div>
      </div>
      <button class="cart-item__remove" type="button" data-act="remove" aria-label="Remove ${p.name}">&times;</button>
    </li>`;
}

/** Draws everything that depends on the cart: badges, list, total. */
function renderCart(): void {
  const count = cart.reduce((n, item) => n + item.qty, 0);
  const total = cart.reduce((sum, item) => sum + (productById.get(item.id)?.price ?? 0) * item.qty, 0);
  const label = `Cart, ${count} ${count === 1 ? 'item' : 'items'}`;

  [cartBadge, floatBadge].forEach((badge) => {
    badge.textContent = String(count);
    badge.hidden = count === 0;
  });
  cartButton.setAttribute('aria-label', label);
  floatCart.setAttribute('aria-label', label);

  cartItemsLabel.textContent = count > 0 ? `(${count})` : '';
  cartTotal.textContent = money(total);
  cartList.innerHTML = cart.map(cartRow).join('');
  cartList.hidden = count === 0;
  cartEmpty.hidden = count > 0;
  cartFoot.hidden = count === 0;
}

function commitCart(): void {
  saveCart(cart);
  renderCart();
}

export function addToCart(id: string): void {
  const existing = cart.find((item) => item.id === id);
  if (existing)
    existing.qty++; // <- the simple count++
  else cart.push({ id, qty: 1 });
  commitCart();

  gsap.fromTo(
    [cartBadge, floatBadge],
    { scale: 1.8 },
    { scale: 1, duration: 0.45, ease: 'back.out(3)', clearProps: 'transform', overwrite: true },
  );
}

function changeQty(id: string, delta: number): void {
  const item = cart.find((i) => i.id === id);
  if (!item) return;
  item.qty += delta;
  if (item.qty <= 0) cart = cart.filter((i) => i !== item);
  commitCart();
}

function removeFromCart(id: string): void {
  cart = cart.filter((item) => item.id !== id);
  commitCart();
}

/* ---------- drawer open / close ---------- */
let lastFocus: HTMLElement | null = null;

function setCartOpen(open: boolean): void {
  if (open) {
    lastFocus = document.activeElement instanceof HTMLElement ? document.activeElement : null;
  }
  cartDrawer.classList.toggle('is-open', open);
  cartOverlay.classList.toggle('is-open', open);
  cartDrawer.inert = !open;
  document.body.classList.toggle('no-scroll', open);
  if (open) cartClose.focus({ preventScroll: true });
  else lastFocus?.focus({ preventScroll: true });
}

/** Cart: opens/closes the drawer and draws the saved items. */
export function initCart(): void {
  cartButton.addEventListener('click', () => setCartOpen(true));
  $<HTMLButtonElement>('.cart-checkout').addEventListener('click', () => {
    window.location.href = '/checkout.html';
  });
  floatCart.addEventListener('click', () => setCartOpen(true));
  cartClose.addEventListener('click', () => setCartOpen(false));
  cartOverlay.addEventListener('click', () => setCartOpen(false));
  document.addEventListener('keydown', (event: KeyboardEvent) => {
    if (event.key === 'Escape' && cartDrawer.classList.contains('is-open')) setCartOpen(false);
  });

  cartList.addEventListener('click', (event: MouseEvent) => {
    const target = event.target;
    if (!(target instanceof Element)) return;
    const btn = target.closest<HTMLButtonElement>('[data-act]');
    const id = btn?.closest<HTMLElement>('.cart-item')?.dataset.id;
    if (!btn || !id) return;

    const act = btn.dataset.act;
    if (act === 'inc') changeQty(id, 1);
    else if (act === 'dec') changeQty(id, -1);
    else if (act === 'remove') removeFromCart(id);
  });

  renderCart();
}