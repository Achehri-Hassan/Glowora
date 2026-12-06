import gsap from "gsap";
import { $ } from "../utils/dom";

export function initAbout(): void {
  /* 
   ABOUT SECTION
   */
  const aboutSection = $<HTMLElement>("#about");

  // pause the CSS petals while the section is off screen
  new IntersectionObserver((entries) => {
    const entry = entries[entries.length - 1];
    aboutSection.classList.toggle("is-offscreen", !entry.isIntersecting);
  }).observe(aboutSection);

  const aboutMM = gsap.matchMedia();

  aboutMM.add("(prefers-reduced-motion: no-preference)", () => {
    const clear = "transform,opacity,visibility";
    const at = (trigger: string, start = "top 80%") => ({
      trigger,
      start,
      once: true,
    });

    /* top row */
    gsap.from(".about__portrait", {
      x: -90,
      autoAlpha: 0,
      duration: 1.2,
      ease: "power3.out",
      clearProps: clear,
      scrollTrigger: at(".about__top", "top 85%"),
    });
    gsap.from(".about__disc", {
      scale: 0.6,
      autoAlpha: 0,
      duration: 1.4,
      ease: "power3.out",
      clearProps: clear,
      scrollTrigger: at(".about__top", "top 85%"),
    });
    gsap.from(".about__copy > :not(.about__rule)", {
      y: 38,
      autoAlpha: 0,
      duration: 0.85,
      stagger: 0.12,
      ease: "power3.out",
      clearProps: clear,
      scrollTrigger: at(".about__top", "top 80%"),
    });
    gsap.from(".about__rule", {
      scaleX: 0,
      transformOrigin: "left center",
      duration: 1.1,
      delay: 0.45,
      ease: "power2.out",
      clearProps: "transform",
      scrollTrigger: at(".about__top", "top 80%"),
    });
    gsap.from(".polaroid", {
      y: 90,
      rotation: (i: number) => (i === 0 ? 14 : -14),
      autoAlpha: 0,
      duration: 1.1,
      stagger: 0.22,
      ease: "power3.out",
      clearProps: clear,
      scrollTrigger: at(".about__top", "top 75%"),
    });

    /* stats bar + count-up numbers */
    gsap.from(".stats", {
      y: 50,
      autoAlpha: 0,
      duration: 0.9,
      ease: "power3.out",
      clearProps: clear,
      scrollTrigger: at(".stats", "top 92%"),
    });
    gsap.from(".stats li", {
      y: 20,
      autoAlpha: 0,
      duration: 0.6,
      stagger: 0.1,
      delay: 0.2,
      ease: "power3.out",
      clearProps: clear,
      scrollTrigger: at(".stats", "top 92%"),
    });

    document.querySelectorAll<HTMLElement>("[data-count]").forEach((el) => {
      const end = Number(el.dataset.count);
      const decimals = Number(el.dataset.decimals ?? 0);
      const counter = { value: 0 };
      el.textContent = (0).toFixed(decimals);
      gsap.to(counter, {
        value: end,
        duration: 1.8,
        ease: "power2.out",
        onUpdate: () => {
          el.textContent = counter.value.toFixed(decimals);
        },
        scrollTrigger: at(".stats", "top 92%"),
      });
    });

    /* values */
    gsap.from(".values__intro > *", {
      y: 34,
      autoAlpha: 0,
      duration: 0.8,
      stagger: 0.1,
      ease: "power3.out",
      clearProps: clear,
      scrollTrigger: at(".values", "top 85%"),
    });
    gsap.from(".value-card", {
      y: 60,
      autoAlpha: 0,
      scale: 0.94,
      duration: 0.85,
      stagger: 0.12,
      ease: "power3.out",
      clearProps: clear,
      scrollTrigger: at(".values", "top 85%"),
    });
    gsap.from(".about__rose", {
      x: 80,
      y: 40,
      rotation: 20,
      autoAlpha: 0,
      duration: 1.2,
      ease: "power3.out",
      clearProps: clear,
      scrollTrigger: at(".values", "top 70%"),
    });
  });

  /* ================= About photos: use the designed fallback if an image file is missing ================= */
  document
    .querySelectorAll<HTMLImageElement>(".polaroid img")
    .forEach((img) => {
      const frame = img.closest<HTMLElement>(".polaroid");
      if (!frame || !frame.querySelector(".polaroid__art")) return;
      const useFallback = (): void => frame.classList.add("is-fallback");
      img.addEventListener("error", useFallback);
      if (img.complete && img.naturalWidth === 0 && img.currentSrc)
        useFallback(); // already failed
    });
}
