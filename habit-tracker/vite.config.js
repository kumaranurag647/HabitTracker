import { defineConfig } from 'vite';

export default defineConfig({
  // Base public path
  base: './',
  
  // Build options
  build: {
    // Output directory
    outDir: 'dist',
    
    // Generate sourcemaps for debugging
    sourcemap: false,
    
    // Target modern browsers
    target: 'es2020',
    
    // Minification
    minify: 'esbuild',
    
    // Rollup options
    rollupOptions: {
      output: {
        // Optimize chunk splitting
        manualChunks: undefined,
      },
    },
    
    // Asset file size warning limit (30KB)
    chunkSizeWarningLimit: 30,
  },
  
  // Server options
  server: {
    port: 5173,
    open: true,
  },
  
  // Preview options
  preview: {
    port: 4173,
  },
});
