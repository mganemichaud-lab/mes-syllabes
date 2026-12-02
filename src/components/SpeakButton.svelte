<script lang="ts">
  import Volume2 from '@lucide/svelte/icons/volume-2';
  import { play } from '../lib/audio';

  let {
    text = '',
    onplay,
    size = 'md',
    label = 'Écouter',
  }: { text?: string; onplay?: () => Promise<void>; size?: 'sm' | 'md' | 'lg'; label?: string } = $props();

  let playing = $state(false);

  async function click(e: MouseEvent) {
    e.stopPropagation();
    playing = true;
    try {
      await (onplay ? onplay() : play(text));
    } finally {
      playing = false;
    }
  }
</script>

<button class="speak {size}" class:playing onclick={click} aria-label={label} title={label} type="button">
  <Volume2 size={size === 'lg' ? 56 : size === 'md' ? 30 : 22} strokeWidth={2.4} />
</button>

<style>
  .speak {
    display: inline-grid;
    place-items: center;
    flex: none;
    border: 0;
    border-radius: 50%;
    background: var(--accent);
    color: var(--accent-ink);
    transition: transform 0.1s;
  }
  .speak:active {
    transform: scale(0.94);
  }
  .sm {
    width: 44px;
    height: 44px;
    background: var(--accent-soft);
    color: var(--accent);
  }
  .md {
    width: 60px;
    height: 60px;
  }
  .lg {
    width: 120px;
    height: 120px;
    box-shadow: var(--shadow);
  }
  .playing {
    animation: pulse 0.8s ease-in-out infinite alternate;
  }
  @keyframes pulse {
    to {
      box-shadow: 0 0 0 10px rgb(15 110 102 / 18%);
    }
  }
</style>
