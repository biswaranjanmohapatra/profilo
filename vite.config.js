import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
  plugins: [react(), tailwindcss()],
  // the year in the pre-rendered page; the browser replaces it with the current one
  define: { __BUILD_YEAR__: new Date().getFullYear() },
  build: {
    target: 'es2022',
    // The 3D code is a separate chunk that only loads on devices that can run it.
    chunkSizeWarningLimit: 1400,
    assetsInlineLimit: 2048,
  },
});
