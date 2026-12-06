/**
 * The saved cart (browser storage). The shop page and the checkout page both use these
 * functions, so they always read and write the same data.
 */
import { productById } from './products';

export interface CartItem {
  id: string;
  qty: number;
}

export const CART_KEY = 'glowora-cart';

export function loadCart(): CartItem[] {
  try {
    const parsed: unknown = JSON.parse(localStorage.getItem(CART_KEY) ?? '[]');
    if (!Array.isArray(parsed)) return [];
    const items: CartItem[] = [];
    for (const entry of parsed as Array<Partial<CartItem>>) {
      if (
        typeof entry.id === 'string' &&
        productById.has(entry.id) &&
        typeof entry.qty === 'number' &&
        entry.qty >= 1
      ) {
        items.push({ id: entry.id, qty: Math.floor(entry.qty) });
      }
    }
    return items;
  } catch {
    return [];
  }
}

export function saveCart(items: CartItem[]): void {
  try {
    localStorage.setItem(CART_KEY, JSON.stringify(items));
  } catch {
    /* storage blocked: the cart still works until the page is closed */
  }
}