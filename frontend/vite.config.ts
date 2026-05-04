import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import path from 'path';

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
      '@/components': path.resolve(__dirname, './src/components'),
      '@/pages': path.resolve(__dirname, './src/pages'),
      '@/hooks': path.resolve(__dirname, './src/hooks'),
      '@/utils': path.resolve(__dirname, './src/utils'),
      '@/types': path.resolve(__dirname, './src/types'),
      '@/contexts': path.resolve(__dirname, './src/contexts'),
    },
  },
  build: {
    // Generate source maps for production error tracking (Sentry)
    sourcemap: true,
    // Chunk size warning threshold (500 kB)
    chunkSizeWarningLimit: 500,
  },
  // Preview server config (for testing production build locally)
  preview: {
    port: 4173,
    strictPort: true,
  },
  // Dev server config
  server: {
    port: 5173,
    strictPort: true,
    // Proxy API calls to backend in development
    proxy: {
      '/api': {
        target: 'http://localhost:3000',
        changeOrigin: true,
      },
    },
  },
});
