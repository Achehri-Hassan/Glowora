/**
 * Checkout data: the customer's details, the order itself, order numbers and the WhatsApp message.
 * There is no server yet, so everything is kept in the browser.
 */
import { productById, money, type Product } from '../data/products';
import type { CartItem } from '../data/cart-storage';

/* ----- settings ----- */
// Your WhatsApp number: digits only, with the country code and no "+" (this is the number in the Contact section).
export const WHATSAPP_NUMBER = '212648767954';
// Optional: a form service / API that receives every order as JSON (Formspree, your own server...).
// Left empty, the order is confirmed through the WhatsApp message only.
export const ORDER_ENDPOINT = '';
export const SHIPPING_COST = 0; // free delivery, like the design

export type PaymentMethod = 'cod' | 'bank';

export const PAYMENT_LABELS: Record<PaymentMethod, string> = {
  cod: 'Cash on Delivery',
  bank: 'Bank Transfer',
};

export interface Shipping {
  name: string;
  phone: string;
  address: string;
  city: string;
  postal: string;
}

export interface Order {
  number: string;
  createdAt: string;
  shipping: Shipping;
  payment: PaymentMethod;
  items: CartItem[];
  subtotal: number;
  shippingCost: number;
  total: number;
}

export interface Line {
  product: Product;
  qty: number;
  lineTotal: number;
}

/* ----- prices ----- */
export function toLines(items: CartItem[]): Line[] {
  const lines: Line[] = [];
  for (const item of items) {
    const product = productById.get(item.id);
    if (product) lines.push({ product, qty: item.qty, lineTotal: product.price * item.qty });
  }
  return lines;
}

export function totalsFor(items: CartItem[]): { subtotal: number; shippingCost: number; total: number } {
  const subtotal = toLines(items).reduce((sum, line) => sum + line.lineTotal, 0);
  return { subtotal, shippingCost: SHIPPING_COST, total: subtotal + SHIPPING_COST };
}

/* ----- saved customer details ("Save this information for next time") ----- */
const SHIPPING_KEY = 'glowora-shipping';

export function loadShipping(): Shipping | null {
  try {
    const raw: unknown = JSON.parse(localStorage.getItem(SHIPPING_KEY) ?? 'null');
    if (!raw || typeof raw !== 'object') return null;
    const s = raw as Partial<Shipping>;
    if ([s.name, s.phone, s.address, s.city, s.postal].every((v) => typeof v === 'string')) {
      return s as Shipping;
    }
    return null;
  } catch {
    return null;
  }
}

export function saveShipping(shipping: Shipping): void {
  try {
    localStorage.setItem(SHIPPING_KEY, JSON.stringify(shipping));
  } catch {
    /* storage blocked */
  }
}

export function clearShipping(): void {
  try {
    localStorage.removeItem(SHIPPING_KEY);
  } catch {
    /* storage blocked */
  }
}

/* ----- the last order (kept for this tab, so refreshing the confirmation page keeps working) ----- */
const ORDER_KEY = 'glowora-last-order';

export function saveLastOrder(order: Order): void {
  try {
    sessionStorage.setItem(ORDER_KEY, JSON.stringify(order));
  } catch {
    /* storage blocked */
  }
}

export function loadLastOrder(): Order | null {
  try {
    const raw: unknown = JSON.parse(sessionStorage.getItem(ORDER_KEY) ?? 'null');
    if (!raw || typeof raw !== 'object') return null;
    const o = raw as Order;
    return typeof o.number === 'string' && Array.isArray(o.items) && o.shipping ? o : null;
  } catch {
    return null;
  }
}

export function clearLastOrder(): void {
  try {
    sessionStorage.removeItem(ORDER_KEY);
  } catch {
    /* storage blocked */
  }
}

/* ----- order number: #GLW-2026-1001, #GLW-2026-1002 ... (counted in this browser) ----- */
const SEQ_KEY = 'glowora-order-seq';

function nextOrderNumber(): string {
  let seq = 1000;
  try {
    seq = Number(localStorage.getItem(SEQ_KEY)) || 1000;
    localStorage.setItem(SEQ_KEY, String(seq + 1));
  } catch {
    seq = 1000 + Math.floor(Math.random() * 9000);
  }
  return `#GLW-${new Date().getFullYear()}-${seq + 1}`;
}

export function buildOrder(shipping: Shipping, payment: PaymentMethod, items: CartItem[]): Order {
  const { subtotal, shippingCost, total } = totalsFor(items);
  return {
    number: nextOrderNumber(),
    createdAt: new Date().toISOString(),
    shipping,
    payment,
    items: items.map((i) => ({ ...i })),
    subtotal,
    shippingCost,
    total,
  };
}

/* ----- WhatsApp ----- */
export function whatsappUrl(order: Order): string {
  const { shipping: s } = order;
  const lines = toLines(order.items).map((l) => `• ${l.product.name} × ${l.qty} – ${money(l.lineTotal)}`);
  const message = [
    `Hello Glowora! I would like to confirm my order ${order.number}.`,
    '',
    `Name: ${s.name}`,
    `Phone: ${s.phone}`,
    `Address: ${s.address}, ${s.city} ${s.postal}`,
    `Payment: ${PAYMENT_LABELS[order.payment]}`,
    '',
    'Items:',
    ...lines,
    '',
    `Shipping: ${money(order.shippingCost)}`,
    `Total: ${money(order.total)}`,
  ].join('\n');
  return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;
}