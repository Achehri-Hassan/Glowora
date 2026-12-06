
import './style/base.css';
import './style/components.css';
import './style/hero.css';
import './style/shop.css';
import './style/cart.css';
import './style/about.css';
import './style/contact.css';
import './style/accessibility.css';

// ---------- scripts ----------
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { initHeader } from './sections/header';
import { initHero } from './sections/hero';
import { initShop } from './sections/shop';
import { initCart } from './sections/cart';
import { initAbout } from './sections/about';
import { initContact } from './sections/contact';

gsap.registerPlugin(ScrollTrigger);

initHeader();
initHero();
initShop();
initCart();
initAbout();
initContact();