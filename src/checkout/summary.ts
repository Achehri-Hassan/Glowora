import { $ } from '../utils/dom';
import { money } from '../data/products';
import type { CartItem } from '../data/cart-storage';
import { toLines, totalsFor } from './order';

/** Draws the "Order Summary" card (items, subtotal, shipping, total). */
export function renderSummary(items: CartItem[]): void {
  const list = $<HTMLUListElement>('#sumList');
  const { subtotal, shippingCost, total } = totalsFor(items);

  list.innerHTML = toLines(items)
    .map(
      ({ product: p, qty, lineTotal }) => `
      <li class="sum-item">
        <img src="${p.image}" alt="" width="68" height="68" loading="lazy" decoding="async" />
        <div class="sum-item__info">
          <h3>${p.name}</h3>
          <p>Qty: ${qty}</p>
        </div>
        <strong class="sum-item__price">${money(lineTotal)}</strong>
      </li>`,
    )
    .join('');

  $<HTMLElement>('#sumSubtotal').textContent = money(subtotal);
  $<HTMLElement>('#sumShipping').textContent = money(shippingCost);
  $<HTMLElement>('#sumTotal').textContent = money(total);
}