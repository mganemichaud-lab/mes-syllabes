import { mount } from 'svelte';
import '@fontsource/andika/latin-400.css';
import '@fontsource/andika/latin-700.css';
import './app.css';
import App from './App.svelte';
import { unlock } from './lib/audio';

// Browsers only allow sound after a user gesture: resume audio on the first one.
for (const type of ['pointerdown', 'keydown']) {
  window.addEventListener(type, unlock, { once: true, capture: true });
}

export default mount(App, { target: document.getElementById('app')! });
