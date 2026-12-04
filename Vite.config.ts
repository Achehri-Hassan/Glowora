import { defineConfig } from 'vite';
import { resolve } from 'node:path';

// Tells Vite that there are TWO pages to build (index.html and product.html).
// During `npm run dev` this is not needed, but `npm run build` needs it.
export default defineConfig({
  build: {
    rollupOptions: {
      input: {
        main: resolve(__dirname, 'index.html'),
        product: resolve(__dirname, 'product.html'),
      },
    },
  },
});