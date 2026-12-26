import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

/** `npm run dev` and `npm run preview` answer /api/coding the way Vercel does. */
const localApi = () => {
  const serve = ({ middlewares }) => {
    middlewares.use('/api/coding', async (request, response) => {
      const { collect } = await import('./api/coding.js');
      response.setHeader('Content-Type', 'application/json');
      response.end(JSON.stringify(await collect()));
    });
  };
  return { name: 'local-api', configureServer: serve, configurePreviewServer: serve };
};

export default defineConfig({
  plugins: [react(), tailwindcss(), localApi()],
  // the year in the pre-rendered page; the browser replaces it with the current one
  define: { __BUILD_YEAR__: new Date().getFullYear() },
  build: {
    target: 'es2022',
    // The 3D code is a separate chunk that only loads on devices that can run it.
    chunkSizeWarningLimit: 1400,
    assetsInlineLimit: 2048,
  },
});
