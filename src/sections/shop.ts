import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { $ } from '../utils/dom';
import { products, money, type Category, type Product } from '../data/products';
import { addToCart } from './cart';

type Filter = 'all' | Category | 'best';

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

/** Shop: renders the cards, filters, wishlist hearts, add-to-cart clicks and scroll animations. */
export function initShop(): void {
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

  /* ---------- wishlist + add to cart (click handlers on the product grid) ---------- */
  productGrid.addEventListener('click', (event: MouseEvent) => {
    const target = event.target;
    if (!(target instanceof Element)) return;

    const wish = target.closest<HTMLButtonElement>('.wish');
    if (wish) {
      const on = wish.getAttribute('aria-pressed') !== 'true';
      wish.setAttribute('aria-pressed', String(on));
      gsap.fromTo(
        wish,
        { scale: 0.7 },
        { scale: 1, duration: 0.5, ease: 'back.out(3)', clearProps: 'transform' },
      );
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
      .to(
        '.shop__flower-float',
        { y: 18, rotation: 5, duration: 3.6, ease: 'sine.inOut', yoyo: true, repeat: -1, force3D: true },
        0,
      )
      .to(
        '.shop__rose',
        {
          rotation: -4,
          duration: 5,
          ease: 'sine.inOut',
          yoyo: true,
          repeat: -1,
          transformOrigin: '50% 60%',
          force3D: true,
        },
        0,
      );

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
}