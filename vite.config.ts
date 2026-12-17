import { defineConfig } from 'vite';
import { svelte } from '@sveltejs/vite-plugin-svelte';

export default defineConfig({
  base: './',
  plugins: [svelte()],
  build: {
    // Two sites from the same lessons: the full one and the tableau bavard.
    rollupOptions: { input: { main: 'index.html', bavard: 'bavard.html' } },
  },
});
