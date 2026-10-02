import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  base: './', // Importante para Electron carregar arquivos corretamente
  server: {
    port: 5173,
    strictPort: true, // Força usar a porta especificada
  },
  build: {
    outDir: 'dist',
    assetsDir: 'assets',
    emptyOutDir: true,
    rollupOptions: {
      output: {
        manualChunks(id) {
          // Vendor chunks
          if (id.includes('node_modules')) {
            if (id.includes('react-dom') || id.includes('react-router') || id.includes('scheduler')) {
              return 'vendor-react';
            }
            if (id.includes('recharts') || id.includes('d3-')) {
              return 'vendor-charts';
            }
            if (id.includes('lucide-react')) {
              return 'vendor-icons';
            }
            if (id.includes('react-toastify')) {
              return 'vendor-toast';
            }
            if (id.includes('katex')) {
              return 'vendor-katex';
            }
            if (id.includes('mathjs')) {
              return 'vendor-math';
            }
          }
          
          // Feature chunks by folder
          if (id.includes('/pages/3-analysis/statistical/')) {
            return 'pages-statistical';
          }
          if (id.includes('/pages/3-analysis/instrumental/')) {
            return 'pages-instrumental';
          }
          if (id.includes('/pages/3-analysis/quality/')) {
            return 'pages-quality';
          }
          if (id.includes('/pages/4-validation/')) {
            return 'pages-validation';
          }
          if (id.includes('/pages/5-output/')) {
            return 'pages-output';
          }
          if (id.includes('/pages/1-input/') || id.includes('/pages/2-preparation/')) {
            return 'pages-input';
          }
        },
      },
    },
  },
})