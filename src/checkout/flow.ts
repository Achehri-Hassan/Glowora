import { $ } from '../utils/dom';
import { loadCart, saveCart } from '../data/cart-storage';
import { renderSummary } from '../checkout/summary';
import { updateCartBadge } from './header';
import { confirmationAnimation, viewAnimation } from './animations';
import {
  ORDER_ENDPOINT,
  buildOrder,
  clearLastOrder,
  clearShipping,
  loadLastOrder,
  loadShipping,
  saveLastOrder,
  saveShipping,
  whatsappUrl,
  type Order,
  type PaymentMethod,
  type Shipping,
} from './order';

type Step = 1 | 2 | 3;

interface FieldRule {
  el: HTMLInputElement;
  error: HTMLElement;
  check: (value: string) => string; // an error message, or '' when the value is fine
}

/** The whole checkout: 1 shipping -> 2 payment -> 3 confirmation. */
export function initCheckoutFlow(): void {
  const views: Record<Step, HTMLElement> = {
    1: $<HTMLElement>('#viewShipping'),
    2: $<HTMLElement>('#viewPayment'),
    3: $<HTMLElement>('#viewConfirm'),
  };
  const stepItems = Array.from(document.querySelectorAll<HTMLLIElement>('#steps .step'));
  const subtitle = $<HTMLElement>('#coSubtitle');
  const shippingForm = $<HTMLFormElement>('#shippingForm');
  const paymentForm = $<HTMLFormElement>('#paymentForm');
  const saveInfo = $<HTMLInputElement>('#saveInfo');
  const payStatus = $<HTMLElement>('#payStatus');
  const placeOrder = $<HTMLButtonElement>('#placeOrder');

  let shipping: Shipping | null = null;

  /* ---------- steps ---------- */
  function showStep(step: Step, options: { animate?: boolean; move?: boolean } = {}): void {
    const { animate = true, move = true } = options;

    ([1, 2, 3] as Step[]).forEach((n) => {
      views[n].hidden = n !== step;
    });
    stepItems.forEach((li) => {
      const n = Number(li.dataset.step);
      li.classList.toggle('is-done', n < step);
      li.classList.toggle('is-current', n === step);
      if (n === step) li.setAttribute('aria-current', 'step');
      else li.removeAttribute('aria-current');
    });
    subtitle.textContent =
      step === 3 ? 'Your order has been confirmed' : 'Complete your order with confidence';

    if (animate) viewAnimation(views[step]);
    if (move) {
      const heading = views[step].querySelector<HTMLElement>('h2');
      if (heading) {
        heading.tabIndex = -1;
        heading.focus({ preventScroll: true });
      }
      window.scrollTo({
        top: 0,
        behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth',
      });
    }
  }

  /* ---------- step 1: shipping form ---------- */
  const rules: FieldRule[] = [
    {
      el: $<HTMLInputElement>('#fName'),
      error: $<HTMLElement>('#fNameErr'),
      check: (v) => (v.length < 2 ? 'Please enter your full name.' : ''),
    },
    {
      el: $<HTMLInputElement>('#fPhone'),
      error: $<HTMLElement>('#fPhoneErr'),
      check: (v) => {
        if (!v) return 'Please enter your phone number.';
        const digits = v.replace(/\D/g, '');
        return /^\+?[0-9\s().-]+$/.test(v) && digits.length >= 8 && digits.length <= 15
          ? ''
          : 'Please enter a valid phone number.';
      },
    },
    {
      el: $<HTMLInputElement>('#fAddress'),
      error: $<HTMLElement>('#fAddressErr'),
      check: (v) => (v.length < 5 ? 'Please enter your address.' : ''),
    },
    {
      el: $<HTMLInputElement>('#fCity'),
      error: $<HTMLElement>('#fCityErr'),
      check: (v) => (v.length < 2 ? 'Please enter your city.' : ''),
    },
    {
      el: $<HTMLInputElement>('#fPostal'),
      error: $<HTMLElement>('#fPostalErr'),
      check: (v) => (/^[A-Za-z0-9 -]{3,10}$/.test(v) ? '' : 'Please enter a valid postal code.'),
    },
  ];

  function showError(rule: FieldRule, message: string): void {
    rule.error.textContent = message;
    rule.error.hidden = message === '';
    if (message) rule.el.setAttribute('aria-invalid', 'true');
    else rule.el.removeAttribute('aria-invalid');
  }

  function validate(rule: FieldRule): boolean {
    const message = rule.check(rule.el.value.trim());
    showError(rule, message);
    return message === '';
  }

  // once a field has been marked, re-check it while the visitor fixes it
  rules.forEach((rule) => {
    rule.el.addEventListener('input', () => {
      if (rule.el.getAttribute('aria-invalid') === 'true') validate(rule);
    });
    rule.el.addEventListener('blur', () => {
      if (rule.el.value.trim() !== '') validate(rule);
    });
  });

  function readShipping(): Shipping {
    return {
      name: rules[0]!.el.value.trim(),
      phone: rules[1]!.el.value.trim(),
      address: rules[2]!.el.value.trim(),
      city: rules[3]!.el.value.trim(),
      postal: rules[4]!.el.value.trim(),
    };
  }

  shippingForm.addEventListener('submit', (event: SubmitEvent) => {
    event.preventDefault();
    const results = rules.map(validate);
    if (results.includes(false)) {
      rules.find((r) => r.el.getAttribute('aria-invalid') === 'true')?.el.focus();
      return;
    }
    shipping = readShipping();
    if (saveInfo.checked) saveShipping(shipping);
    else clearShipping();
    showStep(2);
  });

  /* ---------- step 2: payment ---------- */
  $<HTMLButtonElement>('#backToShipping').addEventListener('click', () => showStep(1));

  function setStatus(text: string): void {
    payStatus.hidden = text === '';
    payStatus.textContent = text;
  }

  paymentForm.addEventListener('submit', async (event: SubmitEvent) => {
    event.preventDefault();
    setStatus('');

    const items = loadCart();
    if (!shipping || items.length === 0) {
      showStep(1);
      return;
    }

    const payment = $<HTMLInputElement>('input[name="payment"]:checked', paymentForm).value as PaymentMethod;
    const order = buildOrder(shipping, payment, items);

    placeOrder.disabled = true;
    placeOrder.setAttribute('aria-busy', 'true');
    try {
      if (ORDER_ENDPOINT) {
        const response = await fetch(ORDER_ENDPOINT, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
          body: JSON.stringify(order),
        });
        if (!response.ok) throw new Error(`Request failed (${response.status})`);
      }
      saveLastOrder(order);
      saveCart([]); // the order is placed: empty the cart
      updateCartBadge();
      showConfirmation(order);
    } catch {
      setStatus('Sorry, we could not send your order. Please check your connection and try again.');
    } finally {
      placeOrder.disabled = false;
      placeOrder.removeAttribute('aria-busy');
    }
  });

  /* ---------- step 3: confirmation ---------- */
  function showConfirmation(order: Order, animate = true): void {
    renderSummary(order.items);
    $<HTMLElement>('#orderNumber').textContent = order.number;
    $<HTMLAnchorElement>('#waLink').href = whatsappUrl(order);
    showStep(3, { animate: false, move: animate });
    if (animate) confirmationAnimation();
  }

  /* ---------- start ---------- */
  const items = loadCart();
  const lastOrder = loadLastOrder();

  if (items.length > 0) {
    clearLastOrder(); // a new order is being made
    renderSummary(items);
    const saved = loadShipping();
    if (saved) {
      rules[0]!.el.value = saved.name;
      rules[1]!.el.value = saved.phone;
      rules[2]!.el.value = saved.address;
      rules[3]!.el.value = saved.city;
      rules[4]!.el.value = saved.postal;
    }
    showStep(1, { animate: false, move: false });
  } else if (lastOrder) {
    showConfirmation(lastOrder, false); // the page was refreshed on the confirmation screen
  } else {
    $<HTMLElement>('#coEmpty').hidden = false;
    $<HTMLElement>('#coGrid').hidden = true;
    $<HTMLElement>('#steps').hidden = true;
    $<HTMLElement>('#coSubtitle').textContent = 'Your cart is waiting for you';
  }
}