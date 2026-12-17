import { mount } from 'svelte';
import '@fontsource/andika/latin-400.css';
import '@fontsource/andika/latin-700.css';
import './app.css';
import Bavard from './Bavard.svelte';
import { unlock } from './lib/audio';

// Browsers only allow sound after a user gesture: resume audio on the first one.
for (const type of ['pointerdown', 'keydown']) {
  window.addEventListener(type, unlock, { once: true, capture: true });
}

export default mount(Bavard, { target: document.getElementById('app')! });
