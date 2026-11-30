import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import { readFileSync } from 'node:fs';

const pkg = JSON.parse(readFileSync(new URL('./package.json', import.meta.url), 'utf-8')) as {
  version: string;
};
const APP_VERSION = `v${pkg.version.split('.').slice(0, 2).join('.')}`;

export default defineConfig({
  base: './',
  define: { __APP_VERSION__: JSON.stringify(APP_VERSION) },
  plugins: [
    react(),
    tailwindcss(),
    {
      name: 'html-app-version',
      transformIndexHtml: (html: string) => html.replaceAll('%APP_VERSION%', APP_VERSION),
    },
  ],
  build: {
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (!id.includes('node_modules')) return undefined;
          if (id.includes('maplibre-gl')) return 'maplibre';
          if (
            id.includes('@deck.gl/') ||
            id.includes('@luma.gl/') ||
            id.includes('@loaders.gl/') ||
            id.includes('@math.gl/') ||
            id.includes('@probe.gl/')
          ) {
            return 'deckgl';
          }
          if (id.includes('h3-js')) return 'h3';
          if (
            id.includes('/react/') ||
            id.includes('/react-dom/') ||
            id.includes('/scheduler/') ||
            id.includes('lucide-react')
          ) {
            return 'react-vendor';
          }
          return undefined;
        },
      },
    },
  },
});
