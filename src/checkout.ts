// ---------- styles (order matters: later files can override earlier ones) ----------
import './style/base.css';
import './style/components.css';
import './style/checkout.css';
import './style/accessibility.css';

// ---------- scripts ----------
import { initCheckoutHeader } from './checkout/header';
import { initCheckoutFlow } from './checkout/flow';
import { introAnimation } from './checkout/animations';

initCheckoutHeader();
initCheckoutFlow();
introAnimation();
