import './style.css';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

/** Query an element or fail loudly (keeps the rest of the code free of null checks). */
function $<T extends Element>(selector: string, root: ParentNode = document): T {
  const el = root.querySelector<T>(selector);
  if (!el) throw new Error(`Element not found: ${selector}`);
  return el;
}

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

/* ================= Hero visibility (stops work while you are scrolled down) ================= */
const heroSection = $<HTMLElement>('#home');
const floatCart = $<HTMLButtonElement>('#floatCart');
let heroInView = true;

// invisible marker over the top 60% of the hero
const heroMarker = document.createElement('div');
heroMarker.className = 'hero__marker';
heroMarker.setAttribute('aria-hidden', 'true');
heroSection.appendChild(heroMarker);

new IntersectionObserver((entries) => {
  const entry = entries[entries.length - 1];
  heroInView = entry.isIntersecting;
  heroSection.classList.toggle('is-offscreen', !heroInView); // pauses the CSS petals
  floatCart.classList.toggle('is-visible', !heroInView);      // shows the floating cart
}).observe(heroMarker);

/* ================= Watch Video dialog ================= */
const watchVideo = $<HTMLAnchorElement>('#watchVideo');
const videoDialog = $<HTMLDialogElement>('#videoDialog');
const heroVideo = $<HTMLVideoElement>('#heroVideo');
const closeVideo = $<HTMLButtonElement>('#closeVideo');

watchVideo.addEventListener('click', (event: MouseEvent) => {
  event.preventDefault();

  const source = watchVideo.dataset.video;
  if (source && heroVideo.getAttribute('src') !== source) {
    heroVideo.src = source;
  }

  videoDialog.showModal();
  heroVideo.play().catch(() => {
    /* autoplay can be blocked or the file may be missing: ignore */
  });
});

closeVideo.addEventListener('click', () => videoDialog.close());

// click on the dark backdrop closes it too
videoDialog.addEventListener('click', (event: MouseEvent) => {
  if (event.target === videoDialog) videoDialog.close();
});

videoDialog.addEventListener('close', () => heroVideo.pause());

/* ================= GSAP: page-load animation ================= */
const mm = gsap.matchMedia();

// Reduced motion: no animation, just show everything
mm.add('(prefers-reduced-motion: reduce)', () => {
  gsap.set('.reveal', { opacity: 1 });
});

mm.add('(prefers-reduced-motion: no-preference)', () => {
  const tl = gsap.timeline({
    defaults: { ease: 'power3.out', duration: 0.9 },
    onComplete: () => {
      // hand control back to CSS: clear inline styles, then drop the
      // .reveal class (otherwise its opacity:0 would hide the elements again)
      gsap.set('.header, .logo, .header__actions > *, .nav__link, .bg-silk, .petal, .tag, .hero__title, .hero__title .line, .hero__title .script, .hero__desc, .hero__cta, .features, .features li', {
        clearProps: 'transform,opacity,visibility,clipPath,scale',
      });
      document.querySelectorAll('.reveal').forEach((el) => el.classList.remove('reveal'));
    },
  });

  tl
    // background
    .from('.bg-silk', { yPercent: 12, autoAlpha: 0, duration: 1.2 }, 0)
    .from('.stage-shapes', { scale: 0.92, autoAlpha: 0, transformOrigin: '100% 0%', duration: 1.3 }, 0.1)

    // header
    .from('.logo', { y: -30, autoAlpha: 0 }, 0.2)
    .from('.nav__link', { y: -30, autoAlpha: 0, stagger: 0.08 }, 0.3)
    .from('.header__actions > *', { y: -30, autoAlpha: 0, stagger: 0.08 }, 0.5)

    // model photo
    .from('.hero__woman', { xPercent: 12, scale: 1.06, autoAlpha: 0, duration: 1.5 }, 0.3)

    // hero text
    .to('.tag', { autoAlpha: 1, duration: 0.7 }, 0.6)
    .from('.tag', { y: 24, duration: 0.7 }, 0.6)
    .to('.hero__title', { autoAlpha: 1, duration: 0.01 }, 0.75)
    .from('.hero__title .line', { yPercent: 110, autoAlpha: 0, stagger: 0.14, duration: 1 }, 0.75)
    .from('.hero__title .script', { clipPath: 'inset(0 100% 0 0)', autoAlpha: 0, duration: 1.3, ease: 'power2.inOut' }, 1.1)
    .to('.hero__desc', { autoAlpha: 1, duration: 0.7 }, 1.3)
    .from('.hero__desc', { y: 24, duration: 0.7 }, 1.3)
    .to('.hero__cta', { autoAlpha: 1, duration: 0.7 }, 1.45)
    .from('.hero__cta', { y: 24, duration: 0.7 }, 1.45)

    // features bar
    .to('.features', { autoAlpha: 1, duration: 0.7 }, 1.6)
    .from('.features', { y: 50, duration: 0.9 }, 1.6)
    .from('.features li', { y: 20, autoAlpha: 0, stagger: 0.1, duration: 0.6 }, 1.9)

    // petals pop in, then your CSS "drift" float keeps running
    .from('.petal', { scale: 0, autoAlpha: 0, stagger: 0.1, duration: 0.8, ease: 'back.out(2)' }, 1.2);
});

/* ================= GSAP: mouse parallax (desktop only) ================= */
mm.add('(min-width: 1001px) and (prefers-reduced-motion: no-preference)', () => {
  const woman = document.querySelector<HTMLElement>('.hero__woman');
  const shapes = document.querySelector<HTMLElement>('.stage-shapes');
  if (!woman || !shapes) return;

  const womanX = gsap.quickTo(woman, 'x', { duration: 0.8, ease: 'power3.out' });
  const womanY = gsap.quickTo(woman, 'y', { duration: 0.8, ease: 'power3.out' });
  const shapeX = gsap.quickTo(shapes, 'x', { duration: 1.2, ease: 'power3.out' });
  const shapeY = gsap.quickTo(shapes, 'y', { duration: 1.2, ease: 'power3.out' });

  const onMove = (e: MouseEvent): void => {
    if (!heroInView) return;
    const px = e.clientX / window.innerWidth - 0.5;
    const py = e.clientY / window.innerHeight - 0.5;
    womanX(px * -20);
    womanY(py * -12);
    shapeX(px * 30);
    shapeY(py * 18);
  };

  window.addEventListener('mousemove', onMove);
  return () => window.removeEventListener('mousemove', onMove);
});


/* ================================================================
   SHOP SECTION
   ================================================================ */
type Category = 'makeup' | 'skincare' | 'fragrances';
type Filter = 'all' | Category | 'best';

interface Product {
  id: string;
  name: string;
  desc: string;
  category: Category;
  price: number;
  oldPrice: number;
  rating: number;
  reviews: string;
  image: string; // put your own images at these paths
  bestSeller: boolean;
}

const products: Product[] = [
  {
    id: 'perfume',
    name: 'Glowora Perfume',
    desc: 'Elegant fragrance for all occasions.',
    category: 'fragrances',
    price: 49.99,
    oldPrice: 69.99,
    rating: 4.8,
    reviews: '1.2k',
    image: '/assets/products/perfume.webp',
    bestSeller: true,
  },
  {
    id: 'lipstick',
    name: 'Luxury Lipstick',
    desc: 'Long-lasting matte lipstick.',
    category: 'makeup',
    price: 24.99,
    oldPrice: 34.99,
    rating: 4.7,
    reviews: '856',
    image: '/assets/products/lipstick.webp',
    bestSeller: false,
  },
  {
    id: 'cream',
    name: 'Hydrating Cream',
    desc: 'Deep moisture care.',
    category: 'skincare',
    price: 34.99,
    oldPrice: 44.99,
    rating: 4.9,
    reviews: '723',
    image: '/assets/products/cream.webp',
    bestSeller: true,
  },
  {
    id: 'palette',
    name: 'Eyeshadow Palette',
    desc: 'Rich colors & blendable.',
    category: 'makeup',
    price: 29.99,
    oldPrice: 39.99,
    rating: 4.8,
    reviews: '631',
    image: '/assets/products/palette.webp',
    bestSeller: true,
  },

 
];

const money = (value: number): string => `$${value.toFixed(2)}`;

const starsMarkup = Array.from(
  { length: 5 },
  () => '<svg viewBox="0 0 24 24" aria-hidden="true"><use href="#star"/></svg>',
).join('');

function productCard(p: Product): string {
  return `
    <li class="product" data-category="${p.category}" data-best="${p.bestSeller}" data-id="${p.id}">
      <div class="product__media">
        <img src="${p.image}" alt="${p.name}" loading="lazy" decoding="async" />
        <button class="wish" type="button" aria-pressed="false" aria-label="Add ${p.name} to wishlist">
          <svg viewBox="0 0 24 24" width="22" height="22" stroke-width="1.8" stroke-linejoin="round" aria-hidden="true"><path d="M12 20.5s-7.5-4.6-9.2-9.4C1.6 7.7 3.7 4.5 7 4.5c2 0 3.4 1.1 5 3 1.6-1.9 3-3 5-3 3.3 0 5.4 3.2 4.2 6.6-1.7 4.8-9.2 9.4-9.2 9.4z"/></svg>
        </button>
      </div>
      <div class="product__body">
        <div class="rating">
          <span class="stars" aria-hidden="true">${starsMarkup}</span>
          <strong>${p.rating}</strong>
          <span>(${p.reviews})</span>
        </div>
        <h3 class="product__name">${p.name}</h3>
        <p class="product__desc">${p.desc}</p>
        <div class="price">
          <span class="price__now">${money(p.price)}</span>
          <s class="price__old">${money(p.oldPrice)}</s>
        </div>
        <button class="add-btn" type="button" data-name="${p.name}">
          <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2 3h3l2.6 12.2a1.5 1.5 0 001.5 1.2h8.7a1.5 1.5 0 001.5-1.1L21 7H6"/><circle cx="9.5" cy="20" r="1.4"/><circle cx="17.5" cy="20" r="1.4"/></svg>
          <span>Add to Cart</span>
        </button>
      </div>
    </li>`;
}

const productGrid = $<HTMLUListElement>('#productGrid');
productGrid.innerHTML = products.map(productCard).join('');

const productCards = Array.from(productGrid.querySelectorAll<HTMLLIElement>('.product'));
const chips = Array.from(document.querySelectorAll<HTMLButtonElement>('.chip'));

/* ---------- filtering ---------- */
function applyFilter(filter: Filter): void {
  chips.forEach((chip) => {
    const active = chip.dataset.filter === filter;
    chip.classList.toggle('is-active', active);
    chip.setAttribute('aria-pressed', String(active));
  });

  const visible: HTMLLIElement[] = [];
  productCards.forEach((card) => {
    const show =
      filter === 'all' ||
      (filter === 'best' ? card.dataset.best === 'true' : card.dataset.category === filter);
    card.hidden = !show;
    if (show) visible.push(card);
  });

  gsap.fromTo(
    visible,
    { y: 30, autoAlpha: 0, scale: 0.96 },
    {
      y: 0,
      autoAlpha: 1,
      scale: 1,
      duration: 0.55,
      stagger: 0.08,
      ease: 'power3.out',
      overwrite: true,
      clearProps: 'transform,opacity,visibility',
    },
  );
}

chips.forEach((chip) => {
  chip.addEventListener('click', () => applyFilter((chip.dataset.filter ?? 'all') as Filter));
});

/* ================================================================
   CART: items, drawer, badges
   ================================================================ */
interface CartItem {
  id: string;
  qty: number;
}

const CART_KEY = 'glowora-cart';
const productById = new Map<string, Product>(products.map((p) => [p.id, p]));

function loadCart(): CartItem[] {
  try {
    const parsed: unknown = JSON.parse(localStorage.getItem(CART_KEY) ?? '[]');
    if (!Array.isArray(parsed)) return [];
    const items: CartItem[] = [];
    for (const entry of parsed as Array<Partial<CartItem>>) {
      if (typeof entry.id === 'string' && productById.has(entry.id) && typeof entry.qty === 'number' && entry.qty >= 1) {
        items.push({ id: entry.id, qty: Math.floor(entry.qty) });
      }
    }
    return items;
  } catch {
    return [];
  }
}

let cart: CartItem[] = loadCart();

function saveCart(): void {
  try {
    localStorage.setItem(CART_KEY, JSON.stringify(cart));
  } catch {
    /* storage blocked: the cart still works until the page is closed */
  }
}

const cartButton = $<HTMLButtonElement>('#cartButton');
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
  saveCart();
  renderCart();
}

export function addToCart(id: string): void {
  const existing = cart.find((item) => item.id === id);
  if (existing) existing.qty++; // <- the simple count++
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

cartButton.addEventListener('click', () => setCartOpen(true));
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

/* ---------- wishlist + add to cart (click handlers on the product grid) ---------- */
productGrid.addEventListener('click', (event: MouseEvent) => {
  const target = event.target;
  if (!(target instanceof Element)) return;

  const wish = target.closest<HTMLButtonElement>('.wish');
  if (wish) {
    const on = wish.getAttribute('aria-pressed') !== 'true';
    wish.setAttribute('aria-pressed', String(on));
    gsap.fromTo(wish, { scale: 0.7 }, { scale: 1, duration: 0.5, ease: 'back.out(3)', clearProps: 'transform' });
    return;
  }

  const add = target.closest<HTMLButtonElement>('.add-btn');
  if (add) {
    const id = add.closest<HTMLElement>('.product')?.dataset.id;
    if (id) addToCart(id);
  }
});

/* ---------- shop animations (GSAP + ScrollTrigger) ---------- */
const shopMM = gsap.matchMedia();

shopMM.add('(prefers-reduced-motion: no-preference)', () => {
  const shopSection = $<HTMLElement>('#shop');

  /* heading, chips, cards, button reveal on scroll */
  gsap.from('[data-anim="head"]', {
    y: 40,
    autoAlpha: 0,
    duration: 0.9,
    stagger: 0.14,
    ease: 'power3.out',
    clearProps: 'transform,opacity,visibility',
    scrollTrigger: { trigger: '.shop__head', start: 'top 82%', once: true },
  });

  gsap.from('.chip', {
    y: 20,
    autoAlpha: 0,
    duration: 0.6,
    stagger: 0.08,
    ease: 'power3.out',
    clearProps: 'transform,opacity,visibility',
    scrollTrigger: { trigger: '.filters', start: 'top 88%', once: true },
  });

  gsap.from('.product', {
    y: 70,
    autoAlpha: 0,
    duration: 0.9,
    stagger: 0.14,
    ease: 'power3.out',
    clearProps: 'transform,opacity,visibility',
    scrollTrigger: { trigger: '#productGrid', start: 'top 85%', once: true },
  });

  gsap.from('[data-anim="more"]', {
    y: 24,
    autoAlpha: 0,
    duration: 0.7,
    ease: 'power3.out',
    clearProps: 'transform,opacity,visibility',
    scrollTrigger: { trigger: '[data-anim="more"]', start: 'top 95%', once: true },
  });

  /* ---- the rose: enters, floats, sways and drifts with scroll ---- */
  gsap.from('.shop__flower', {
    x: 120,
    rotation: 25,
    scale: 0.7,
    autoAlpha: 0,
    duration: 1.4,
    ease: 'power3.out',
    scrollTrigger: { trigger: shopSection, start: 'top 70%', once: true },
  });

  /* rose float + sway live in ONE paused timeline, so they only run while the section is visible */
  const roseTl = gsap.timeline({ paused: true });
  roseTl
    .to('.shop__flower-float', { y: 18, rotation: 5, duration: 3.6, ease: 'sine.inOut', yoyo: true, repeat: -1, force3D: true }, 0)
    .to('.shop__rose', { rotation: -4, duration: 5, ease: 'sine.inOut', yoyo: true, repeat: -1, transformOrigin: '50% 60%', force3D: true }, 0);

  gsap.to('.shop__flower', {
    y: 100,
    ease: 'none',
    force3D: true,
    scrollTrigger: { trigger: shopSection, start: 'top bottom', end: 'bottom top', scrub: true },
  });

  /* ---- falling petals (reuses the #petal shape from the hero) ---- */
  const petalLayer = $<HTMLElement>('#shopPetals');
  const petalTl = gsap.timeline({ paused: true });
  const petals: SVGSVGElement[] = [];
  const NS = 'http://www.w3.org/2000/svg';
  const petalCount = window.innerWidth < 700 ? 4 : 6; // fewer on phones

  for (let i = 0; i < petalCount; i++) {
    const svg = document.createElementNS(NS, 'svg');
    svg.setAttribute('viewBox', '0 0 60 80');
    svg.setAttribute('class', 'petal-fall');
    const use = document.createElementNS(NS, 'use');
    use.setAttribute('href', '#petal');
    svg.appendChild(use);
    petalLayer.appendChild(svg);
    petals.push(svg);

    const size = gsap.utils.random(0.7, 1.4);
    petalTl.fromTo(
      svg,
      {
        x: () => gsap.utils.random(0, petalLayer.clientWidth),
        y: -60,
        rotation: () => gsap.utils.random(0, 360),
        scale: size,
        autoAlpha: 0.95,
      },
      {
        x: '+=' + gsap.utils.random(-160, 160),
        y: () => petalLayer.clientHeight + 60,
        rotation: '+=' + gsap.utils.random(200, 420),
        duration: gsap.utils.random(10, 17),
        ease: 'none',
        repeat: -1,
        repeatRefresh: true,
        force3D: true,
      },
      gsap.utils.random(0, 9),
    );
  }

  // rose + petals only animate while the shop section is on screen
  ScrollTrigger.create({
    trigger: shopSection,
    start: 'top bottom',
    end: 'bottom top',
    onToggle: (self) => {
      if (self.isActive) {
        petalTl.play();
        roseTl.play();
      } else {
        petalTl.pause();
        roseTl.pause();
      }
    },
  });

  return () => {
    petalTl.kill();
    roseTl.kill();
    petals.forEach((p) => p.remove());
  };
});


/* ================================================================
   ABOUT SECTION
   ================================================================ */
const aboutSection = $<HTMLElement>('#about');

// pause the CSS petals while the section is off screen
new IntersectionObserver((entries) => {
  const entry = entries[entries.length - 1];
  aboutSection.classList.toggle('is-offscreen', !entry.isIntersecting);
}).observe(aboutSection);

const aboutMM = gsap.matchMedia();

aboutMM.add('(prefers-reduced-motion: no-preference)', () => {
  const clear = 'transform,opacity,visibility';
  const at = (trigger: string, start = 'top 80%') => ({ trigger, start, once: true });

  /* top row */
  gsap.from('.about__portrait', {
    x: -90, autoAlpha: 0, duration: 1.2, ease: 'power3.out', clearProps: clear,
    scrollTrigger: at('.about__top', 'top 85%'),
  });
  gsap.from('.about__disc', {
    scale: 0.6, autoAlpha: 0, duration: 1.4, ease: 'power3.out', clearProps: clear,
    scrollTrigger: at('.about__top', 'top 85%'),
  });
  gsap.from('.about__copy > :not(.about__rule)', {
    y: 38, autoAlpha: 0, duration: 0.85, stagger: 0.12, ease: 'power3.out', clearProps: clear,
    scrollTrigger: at('.about__top', 'top 80%'),
  });
  gsap.from('.about__rule', {
    scaleX: 0, transformOrigin: 'left center', duration: 1.1, delay: 0.45, ease: 'power2.out', clearProps: 'transform',
    scrollTrigger: at('.about__top', 'top 80%'),
  });
  gsap.from('.polaroid', {
    y: 90, rotation: (i: number) => (i === 0 ? 14 : -14), autoAlpha: 0,
    duration: 1.1, stagger: 0.22, ease: 'power3.out', clearProps: clear,
    scrollTrigger: at('.about__top', 'top 75%'),
  });

  /* stats bar + count-up numbers */
  gsap.from('.stats', {
    y: 50, autoAlpha: 0, duration: 0.9, ease: 'power3.out', clearProps: clear,
    scrollTrigger: at('.stats', 'top 92%'),
  });
  gsap.from('.stats li', {
    y: 20, autoAlpha: 0, duration: 0.6, stagger: 0.1, delay: 0.2, ease: 'power3.out', clearProps: clear,
    scrollTrigger: at('.stats', 'top 92%'),
  });

  document.querySelectorAll<HTMLElement>('[data-count]').forEach((el) => {
    const end = Number(el.dataset.count);
    const decimals = Number(el.dataset.decimals ?? 0);
    const counter = { value: 0 };
    el.textContent = (0).toFixed(decimals);
    gsap.to(counter, {
      value: end,
      duration: 1.8,
      ease: 'power2.out',
      onUpdate: () => {
        el.textContent = counter.value.toFixed(decimals);
      },
      scrollTrigger: at('.stats', 'top 92%'),
    });
  });

  /* values */
  gsap.from('.values__intro > *', {
    y: 34, autoAlpha: 0, duration: 0.8, stagger: 0.1, ease: 'power3.out', clearProps: clear,
    scrollTrigger: at('.values', 'top 85%'),
  });
  gsap.from('.value-card', {
    y: 60, autoAlpha: 0, scale: 0.94, duration: 0.85, stagger: 0.12, ease: 'power3.out', clearProps: clear,
    scrollTrigger: at('.values', 'top 85%'),
  });
  gsap.from('.about__rose', {
    x: 80, y: 40, rotation: 20, autoAlpha: 0, duration: 1.2, ease: 'power3.out', clearProps: clear,
    scrollTrigger: at('.values', 'top 70%'),
  });
});


/* ================= About photos: use the designed fallback if an image file is missing ================= */
document.querySelectorAll<HTMLImageElement>('.polaroid img').forEach((img) => {
  const frame = img.closest<HTMLElement>('.polaroid');
  if (!frame || !frame.querySelector('.polaroid__art')) return;
  const useFallback = (): void => frame.classList.add('is-fallback');
  img.addEventListener('error', useFallback);
  if (img.complete && img.naturalWidth === 0 && img.currentSrc) useFallback(); // already failed
});

/* ================================================================
   CONTACT SECTION
   ================================================================ */
const contactSection = $<HTMLElement>('#contact');

// pause the CSS petals while the section is off screen
new IntersectionObserver((entries) => {
  const entry = entries[entries.length - 1];
  contactSection.classList.toggle('is-offscreen', !entry.isIntersecting);
}).observe(contactSection);

/* ---------- form ---------- */
const CONTACT_EMAIL = 'hello@glowora.ma';
// Put your form service URL here (Formspree, Web3Forms, your own API...).
// Left empty, "Send Message" opens the visitor's email app with the message ready.
const CONTACT_ENDPOINT = '';

const contactForm = $<HTMLFormElement>('#contactForm');
const contactSubmit = $<HTMLButtonElement>('#contactSubmit');
const formStatus = $<HTMLElement>('#formStatus');

interface FieldRule {
  el: HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement;
  error: HTMLElement;
  check: (value: string) => string; // returns an error message, or '' when valid
}

const fieldRules: FieldRule[] = [
  {
    el: $<HTMLInputElement>('#cName'),
    error: $<HTMLElement>('#cNameErr'),
    check: (v) => (v.length < 2 ? 'Please enter your name.' : ''),
  },
  {
    el: $<HTMLInputElement>('#cEmail'),
    error: $<HTMLElement>('#cEmailErr'),
    check: (v) => (!v ? 'Please enter your email.' : /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v) ? '' : 'Please enter a valid email address.'),
  },
  {
    el: $<HTMLSelectElement>('#cSubject'),
    error: $<HTMLElement>('#cSubjectErr'),
    check: (v) => (v ? '' : 'Please choose a subject.'),
  },
  {
    el: $<HTMLTextAreaElement>('#cMessage'),
    error: $<HTMLElement>('#cMessageErr'),
    check: (v) => (v.length < 10 ? 'Please write at least 10 characters.' : ''),
  },
];

function showFieldError(rule: FieldRule, message: string): void {
  rule.error.textContent = message;
  rule.error.hidden = message === '';
  if (message) rule.el.setAttribute('aria-invalid', 'true');
  else rule.el.removeAttribute('aria-invalid');
}

function validateField(rule: FieldRule): boolean {
  const message = rule.check(rule.el.value.trim());
  showFieldError(rule, message);
  return message === '';
}

function setStatus(kind: 'success' | 'error' | null, text = ''): void {
  formStatus.hidden = kind === null;
  formStatus.textContent = text;
  formStatus.classList.toggle('is-success', kind === 'success');
  formStatus.classList.toggle('is-error', kind === 'error');
}

// once a field has been checked, re-check it while the visitor fixes it
fieldRules.forEach((rule) => {
  const recheck = (): void => {
    if (rule.el.getAttribute('aria-invalid') === 'true') validateField(rule);
  };
  rule.el.addEventListener('input', recheck);
  rule.el.addEventListener('change', recheck);
  rule.el.addEventListener('blur', () => {
    if (rule.el.value.trim() !== '') validateField(rule);
  });
});

async function sendMessage(data: Record<string, string>): Promise<string> {
  if (CONTACT_ENDPOINT) {
    const response = await fetch(CONTACT_ENDPOINT, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify(data),
    });
    if (!response.ok) throw new Error(`Request failed (${response.status})`);
    return 'Thank you! Your message has been sent. We will reply within 24 hours.';
  }

  const subject = encodeURIComponent(`${data.subject} - ${data.name}`);
  const body = encodeURIComponent(`${data.message}\n\n${data.name}\n${data.email}`);
  window.location.href = `mailto:${CONTACT_EMAIL}?subject=${subject}&body=${body}`;
  return 'Your email app should open with your message ready to send.';
}

contactForm.addEventListener('submit', async (event: SubmitEvent) => {
  event.preventDefault();
  setStatus(null);

  const results = fieldRules.map(validateField);
  if (results.includes(false)) {
    fieldRules.find((rule) => rule.el.getAttribute('aria-invalid') === 'true')?.el.focus();
    return;
  }

  const data: Record<string, string> = {};
  fieldRules.forEach((rule) => {
    data[rule.el.name] = rule.el.value.trim();
  });

  contactSubmit.disabled = true;
  contactSubmit.setAttribute('aria-busy', 'true');
  try {
    const message = await sendMessage(data);
    contactForm.reset();
    fieldRules.forEach((rule) => showFieldError(rule, ''));
    setStatus('success', message);
  } catch {
    setStatus('error', `Sorry, something went wrong. Please try again or email us at ${CONTACT_EMAIL}.`);
  } finally {
    contactSubmit.disabled = false;
    contactSubmit.removeAttribute('aria-busy');
  }
});

/* ---------- scroll animations (GSAP + ScrollTrigger, run once) ---------- */
const contactMM = gsap.matchMedia();

contactMM.add('(prefers-reduced-motion: no-preference)', () => {
  const clear = 'transform,opacity,visibility';
  const at = (trigger: string, start = 'top 80%') => ({ trigger, start, once: true });

  gsap.from('.contact__intro > *', {
    y: 36, autoAlpha: 0, duration: 0.8, stagger: 0.12, ease: 'power3.out', clearProps: clear,
    scrollTrigger: at('.contact__grid', 'top 80%'),
  });
  gsap.from('.info-card', {
    x: -50, autoAlpha: 0, duration: 0.75, stagger: 0.14, ease: 'power3.out', clearProps: clear,
    scrollTrigger: at('.contact__info', 'top 88%'),
  });
  gsap.from('.follow', {
    y: 24, autoAlpha: 0, duration: 0.7, delay: 0.3, ease: 'power3.out', clearProps: clear,
    scrollTrigger: at('.contact__info', 'top 80%'),
  });
  gsap.from('.contact__arch', {
    y: 70, autoAlpha: 0, duration: 1, ease: 'power3.out', clearProps: clear,
    scrollTrigger: at('.contact__visual', 'top 85%'),
  });
  gsap.from('.contact__woman', {
    y: 60, autoAlpha: 0, duration: 1.1, delay: 0.15, ease: 'power3.out', clearProps: 'opacity,visibility',
    scrollTrigger: at('.contact__visual', 'top 85%'),
  });
  gsap.from('.contact__formcard', {
    x: 60, autoAlpha: 0, duration: 0.9, ease: 'power3.out', clearProps: clear,
    scrollTrigger: at('.contact__formcard', 'top 88%'),
  });
  gsap.from('.form-orn, .form-title, .form-sub, .cform__item', {
    y: 22, autoAlpha: 0, duration: 0.6, stagger: 0.08, delay: 0.25, ease: 'power3.out', clearProps: clear,
    scrollTrigger: at('.contact__formcard', 'top 85%'),
  });
  gsap.from('.contact__rose', {
    x: -70, rotation: -15, autoAlpha: 0, duration: 1.1, ease: 'power3.out', clearProps: clear,
    scrollTrigger: at('.contact__grid', 'top 60%'),
  });
});