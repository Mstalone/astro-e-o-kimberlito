import { defineConfig } from 'vite';

// base './' permite publicar a pasta dist/ em qualquer subpasta (ex.: GitHub Pages).
export default defineConfig({
  base: './',
  build: {
    target: 'es2020',
    // O Rapier (compat) traz o WASM embutido em base64, por isso o bundle é grande.
    chunkSizeWarningLimit: 4500,
  },
});
