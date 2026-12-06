import gsap from 'gsap';

const CLEAR = 'transform,opacity,visibility';
const reduced = (): boolean => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/** Page load: title, steps and cards fade in. */
export function introAnimation(): void {
  if (reduced()) return;
  gsap.from('.co-lotus, .co-title, .co-sub', {
    y: 28,
    autoAlpha: 0,
    duration: 0.8,
    stagger: 0.12,
    ease: 'power3.out',
    clearProps: CLEAR,
  });
  gsap.from('.step', {
    y: 20,
    autoAlpha: 0,
    duration: 0.6,
    stagger: 0.12,
    delay: 0.35,
    ease: 'power3.out',
    clearProps: CLEAR,
  });
  gsap.from('.co-card', {
    y: 50,
    autoAlpha: 0,
    duration: 0.9,
    stagger: 0.15,
    delay: 0.5,
    ease: 'power3.out',
    clearProps: CLEAR,
  });
}

/** When the visitor moves to another step, the new card slides in. */
export function viewAnimation(view: HTMLElement): void {
  if (reduced()) return;
  gsap.from(view, { y: 26, autoAlpha: 0, duration: 0.55, ease: 'power3.out', clearProps: CLEAR });
}

/** "Thank You" screen: the check mark pops and draws itself. */
export function confirmationAnimation(): void {
  if (reduced()) return;
  gsap.from('.thanks__badge', {
    scale: 0.4,
    autoAlpha: 0,
    duration: 0.8,
    ease: 'back.out(2)',
    clearProps: CLEAR,
  });
  gsap.from('.thanks__badge path', { strokeDashoffset: 1, duration: 0.6, delay: 0.35, ease: 'power2.out' });
  gsap.from('.sparkle', {
    scale: 0,
    rotation: -90,
    autoAlpha: 0,
    duration: 0.6,
    stagger: 0.15,
    delay: 0.6,
    ease: 'back.out(2)',
    clearProps: CLEAR,
  });
  gsap.from('.thanks > :not(.thanks__badge-wrap)', {
    y: 24,
    autoAlpha: 0,
    duration: 0.6,
    stagger: 0.1,
    delay: 0.3,
    ease: 'power3.out',
    clearProps: CLEAR,
  });
}