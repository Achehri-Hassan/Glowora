import gsap from 'gsap';
import { $ } from '../utils/dom';

/** Hero: visibility observer, video dialog, page-load animation, mouse parallax. */
export function initHero(): void {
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
    floatCart.classList.toggle('is-visible', !heroInView); // shows the floating cart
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
        gsap.set(
          '.header, .logo, .header__actions > *, .nav__link, .bg-silk, .petal, .tag, .hero__title, .hero__title .line, .hero__title .script, .hero__desc, .hero__cta, .features, .features li',
          {
            clearProps: 'transform,opacity,visibility,clipPath,scale',
          },
        );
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
      .from(
        '.hero__title .script',
        { clipPath: 'inset(0 100% 0 0)', autoAlpha: 0, duration: 1.3, ease: 'power2.inOut' },
        1.1,
      )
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
}