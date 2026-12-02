import { vitePreprocess } from '@sveltejs/vite-plugin-svelte';

export default {
  preprocess: vitePreprocess(),
  compilerOptions: {
    // Exercise rounds are remounted with {#key} for each question, so reading
    // props once at setup is intended.
    warningFilter: (w) => w.code !== 'state_referenced_locally',
  },
};
