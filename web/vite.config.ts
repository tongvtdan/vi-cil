import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
  base: './',
  plugins: [react(), tailwindcss()],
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
