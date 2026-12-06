# Glowora

A premium cosmetics website: a one-page shop with a hero, product collection, cart, About and Contact sections, plus a separate multi-step checkout page that finishes the order on WhatsApp.

Built with **Vite**, **TypeScript**, plain **CSS** and **GSAP** (animations). No framework and no backend.

---

## Features

**Home page (`index.html`)**
- Hero with a page-load animation, mouse parallax and a "Watch Video" dialog
- Shop section with category filters, wishlist hearts and "Add to Cart"
- Cart drawer: change quantities, remove items, see the total (saved in the browser)
- Floating cart button that appears after you scroll past the hero
- About section with count-up numbers
- Contact section with a validated form
- Scroll animations (GSAP + ScrollTrigger) that run once and pause when off screen
- Responsive layout (desktop, tablet, phone) and reduced-motion support

**Checkout page (`checkout.html`)**
1. Shipping information (validated, with "save this information for next time")
2. Payment method (Cash on Delivery or Bank Transfer, no card details)
3. Confirmation with an order number and a **Continue on WhatsApp** button that opens a ready-made message

---

## Getting started

You need [Node.js](https://nodejs.org) 18 or newer.

```bash
# 1. install the dependencies
npm install

# 2. start the development server
npm run dev
```

Open the address shown in the terminal (usually `http://localhost:5173`).

| Command           | What it does                                |
| ----------------- | ------------------------------------------- |
| `npm run dev`     | Starts the dev server with live reload      |
| `npm run build`   | Builds the site into the `dist/` folder     |
| `npm run preview` | Serves the built site to test it locally    |

Starting a new project from scratch:

```bash
npm create vite@latest glowora -- --template vanilla-ts
cd glowora
npm i gsap
npm i -D @types/node
```

Then copy this project's files over the template (replace `index.html` and `src/`, and add `checkout.html` and `vite.config.ts` in the root).

---

## Project structure

```
glowora/
├── index.html                  home page
├── checkout.html               checkout page
├── vite.config.ts              tells Vite there are two pages (needed for `npm run build`)
├── public/
│   └── assets/                 your images and video (see "Images")
└── src/
    ├── main.ts                 home page entry: imports the styles and starts every section
    ├── checkout.ts             checkout page entry
    ├── styles/
    │   ├── base.css            variables, reset, global elements
    │   ├── components.css      shared: buttons, pill, script text, petals
    │   ├── hero.css            header, navigation, hero, features bar, video dialog
    │   ├── shop.css
    │   ├── cart.css            floating cart button + cart drawer
    │   ├── about.css
    │   ├── contact.css
    │   ├── checkout.css        checkout page only
    │   └── accessibility.css   reduced motion (keep this file LAST)
    ├── sections/               one file per section of the home page
    │   ├── header.ts           mobile menu and active link
    │   ├── hero.ts             intro animation, parallax, video dialog
    │   ├── shop.ts             cards, filters, wishlist, add to cart
    │   ├── cart.ts             cart items and drawer
    │   ├── about.ts
    │   └── contact.ts          form validation and sending
    ├── checkout/               the checkout page
    │   ├── flow.ts             the 3 steps, validation, placing the order
    │   ├── order.ts            order data, order numbers, WhatsApp message, settings
    │   ├── summary.ts          the "Order Summary" card
    │   ├── header.ts           cart number and mobile menu
    │   └── animations.ts
    ├── data/
    │   ├── products.ts         all products (edit prices and names here)
    │   └── cart-storage.ts     the saved cart, shared by the shop and the checkout
    └── utils/
        └── dom.ts              small `$()` helper
```

**Important:** the order of the CSS imports in `main.ts` is the order the styles apply in, so keep it. `accessibility.css` must stay last.

---

## Settings you should change

| What                       | Where                                         | Default                |
| -------------------------- | --------------------------------------------- | ---------------------- |
| WhatsApp number (orders)   | `WHATSAPP_NUMBER` in `src/checkout/order.ts`  | `212612345678`         |
| Order endpoint (optional)  | `ORDER_ENDPOINT` in `src/checkout/order.ts`   | empty                  |
| Shipping cost              | `SHIPPING_COST` in `src/checkout/order.ts`    | `0` (free)             |
| Contact email              | `CONTACT_EMAIL` in `src/sections/contact.ts`  | `hello@glowora.ma`     |
| Contact form endpoint      | `CONTACT_ENDPOINT` in `src/sections/contact.ts` | empty                |
| Phone, address, socials    | the Contact section in `index.html`           | placeholders           |

- **WhatsApp number:** digits only, with the country code and no `+`.
- **Endpoints:** with an empty endpoint, the contact form opens the visitor's email app, and the checkout confirms the order through WhatsApp only. Put the URL of a form service (Formspree, Web3Forms...) or your own API there to receive the data as JSON.
- **Social links** in the Contact section are `#` placeholders.

---

## Products

Edit `src/data/products.ts`:

```ts
{
  id: 'perfume',                      // unique, no spaces
  name: 'Glowora Perfume',
  desc: 'Elegant fragrance for all occasions.',
  category: 'fragrances',             // 'makeup' | 'skincare' | 'fragrances'
  price: 49.99,
  oldPrice: 69.99,
  rating: 4.8,
  reviews: '1.2k',
  image: '/assets/products/perfume.webp',
  bestSeller: true,
}
```

The shop cards, the cart and the checkout all read from this one file.

---

## Images and video

Put your files in `public/assets/`. Files in `public/` are copied to the built site as they are.

```
public/assets/
├── rose.webp
├── Glamorous Burgundy Satin Beauty Portrait.webp     hero photo
├── glowora.mp4                                        "Watch Video" file
├── about/
│   ├── Elegant Burgundy Glamour Portrait.png
│   └── Glowora Luxury Beauty Boutique.webp
├── contact/
│   └── contact-woman.webp
└── products/
    ├── perfume.webp
    ├── lipstick.webp
    ├── cream.webp
    └── palette.webp
```

Tips:
- Compress large images (about 1600 px wide for the hero, 800 px for products). Big images are the most common cause of slow animations.
- Image paths written in `.ts` files are **not** processed by Vite. Keep images in `public/` and use paths that start with `/assets/...`.
- One image in `index.html` (the rose at the bottom of the About section) still points to `/src/assets/about/...`. Change it to `/assets/about/...` and move the file into `public/assets/about/` so it also works after `npm run build`.

---

## Adding a new section

1. Add the HTML to `index.html`.
2. Create `src/styles/blog.css` and import it in `main.ts`, **before** `accessibility.css`.
3. Create `src/sections/blog.ts` that exports `initBlog()`.
4. Import and call `initBlog()` in `main.ts`.

---

## Animations and performance

- GSAP animations are skipped for visitors who have "reduce motion" turned on.
- Scroll animations run once, and the falling petals pause when their section is off screen.
- Avoid adding `backdrop-filter: blur(...)` or `filter: drop-shadow(...)` to elements that move. They are expensive to repaint and are the usual cause of lag.

---

## Browser storage used

| Key                    | Where     | What it holds                                  |
| ---------------------- | --------- | ---------------------------------------------- |
| `glowora-cart`         | local     | the cart (product ids and quantities)          |
| `glowora-shipping`     | local     | saved shipping details (only if the customer ticks "save")  |
| `glowora-order-seq`    | local     | the counter for order numbers                  |
| `glowora-last-order`   | session   | the last order, so the confirmation page survives a refresh |

---

## Deploying

```bash
npm run build
```

Upload the contents of `dist/` to any static host (Netlify, Vercel, GitHub Pages, your own server). The site has two pages, `index.html` and `checkout.html`, and both are included in the build by `vite.config.ts`.

---

## Notes

- There is no server: orders are confirmed with the customer on WhatsApp, and order numbers are counted in each customer's own browser. For a production shop, use `ORDER_ENDPOINT` or a backend to store orders and create real order numbers.
- No payment is taken on the site.
- The browser needs support for `:has()` for the highlighted payment option (all current browsers have it).