import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  build: {
    chunkSizeWarningLimit: 900,
    rollupOptions: {
      output: {
        // Sépare les grosses dépendances pour un chargement initial plus rapide.
        manualChunks: {
          recharts: ['recharts'],
        },
      },
    },
  },
});
