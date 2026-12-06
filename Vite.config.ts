import { defineConfig } from 'vite';
import { resolve } from 'node:path';

// Two pages: the shop (index.html) and the checkout (checkout.html).
// `npm run dev` works without this file, but `npm run build` needs it to include both pages.
export default defineConfig({
  build: {
    rollupOptions: {
      input: {
        main: resolve(__dirname, 'index.html'),
        checkout: resolve(__dirname, 'checkout.html'),
      },
    },
  },
});