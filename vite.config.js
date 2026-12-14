import { defineConfig } from 'vite';

export default defineConfig({
  base: './',
  build: {
    outDir: 'dist',
    assetsDir: 'assets',
    sourcemap: false,
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (id.includes('node_modules/firebase') || id.includes('node_modules/@firebase')) {
            return 'firebase';
          }
          if (id.includes('node_modules/chessground') || id.includes('node_modules/chess.js')) {
            return 'chess-engine';
          }
        }
      }
    }
  },
  server: {
    port: 3000,
    open: true
  }
});
