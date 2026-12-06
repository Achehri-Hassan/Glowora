import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { $ } from '../utils/dom';

// ----- settings -----
const CONTACT_EMAIL = 'hello@glowora.ma';
// Put your form service URL here (Formspree, Web3Forms, your own API...).
// Left empty, "Send Message" opens the visitor's email app with the message ready.
const CONTACT_ENDPOINT = '';

interface FieldRule {
  el: HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement;
  error: HTMLElement;
  check: (value: string) => string; // returns an error message, or '' when valid
}

/** Contact: form validation + sending, petals pause, scroll animations. */
export function initContact(): void {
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

  const contactForm = $<HTMLFormElement>('#contactForm');
  const contactSubmit = $<HTMLButtonElement>('#contactSubmit');
  const formStatus = $<HTMLElement>('#formStatus');

  const fieldRules: FieldRule[] = [
    {
      el: $<HTMLInputElement>('#cName'),
      error: $<HTMLElement>('#cNameErr'),
      check: (v) => (v.length < 2 ? 'Please enter your name.' : ''),
    },
    {
      el: $<HTMLInputElement>('#cEmail'),
      error: $<HTMLElement>('#cEmailErr'),
      check: (v) =>
        !v
          ? 'Please enter your email.'
          : /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v)
            ? ''
            : 'Please enter a valid email address.',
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

  // The portrait sets the height of its box, so re-measure the scroll positions
  // once it has loaded (otherwise the trigger points can be off).
  const contactWoman = $<HTMLImageElement>('.contact__woman');
  if (!contactWoman.complete) {
    contactWoman.addEventListener('load', () => ScrollTrigger.refresh(), { once: true });
  }

  /* ---------- scroll animations (GSAP + ScrollTrigger, run once) ---------- */
  const contactMM = gsap.matchMedia();

  contactMM.add('(prefers-reduced-motion: no-preference)', () => {
    const clear = 'transform,opacity,visibility';
    const at = (trigger: string, start = 'top 80%') => ({ trigger, start, once: true });

    gsap.from('.contact__intro > *', {
      y: 36,
      autoAlpha: 0,
      duration: 0.8,
      stagger: 0.12,
      ease: 'power3.out',
      clearProps: clear,
      scrollTrigger: at('.contact__grid', 'top 80%'),
    });
    gsap.from('.info-card', {
      x: -50,
      autoAlpha: 0,
      duration: 0.75,
      stagger: 0.14,
      ease: 'power3.out',
      clearProps: clear,
      scrollTrigger: at('.contact__info', 'top 88%'),
    });
    gsap.from('.follow', {
      y: 24,
      autoAlpha: 0,
      duration: 0.7,
      delay: 0.3,
      ease: 'power3.out',
      clearProps: clear,
      scrollTrigger: at('.contact__info', 'top 80%'),
    });
    gsap.from('.contact__arch', {
      y: 70,
      autoAlpha: 0,
      duration: 1,
      ease: 'power3.out',
      clearProps: clear,
      scrollTrigger: at('.contact__grid', 'top 70%'),
    });
    gsap.from('.contact__woman', {
      y: 60,
      autoAlpha: 0,
      duration: 1.1,
      delay: 0.15,
      ease: 'power3.out',
      clearProps: clear,
      scrollTrigger: at('.contact__grid', 'top 70%'),
    });
    gsap.from('.contact__formcard', {
      x: 60,
      autoAlpha: 0,
      duration: 0.9,
      ease: 'power3.out',
      clearProps: clear,
      scrollTrigger: at('.contact__formcard', 'top 88%'),
    });
    gsap.from('.form-orn, .form-title, .form-sub, .cform__item', {
      y: 22,
      autoAlpha: 0,
      duration: 0.6,
      stagger: 0.08,
      delay: 0.25,
      ease: 'power3.out',
      clearProps: clear,
      scrollTrigger: at('.contact__formcard', 'top 85%'),
    });
    gsap.from('.contact__rose', {
      x: -70,
      rotation: -15,
      autoAlpha: 0,
      duration: 1.1,
      ease: 'power3.out',
      clearProps: clear,
      scrollTrigger: at('.contact__grid', 'top 60%'),
    });
  });
}