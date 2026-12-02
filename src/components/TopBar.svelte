<script lang="ts">
  import type { Snippet } from 'svelte';
  import ArrowLeft from '@lucide/svelte/icons/arrow-left';
  import House from '@lucide/svelte/icons/house';
  import { href } from '../lib/router.svelte';

  let { back, title, children }: { back?: string; title?: string; children?: Snippet } = $props();
</script>

<header class="bar">
  {#if back}
    <a class="icon" href={back} aria-label="Retour" title="Retour"><ArrowLeft size={28} /></a>
  {/if}
  <a class="icon" href={href()} aria-label="Accueil" title="Accueil"><House size={26} /></a>
  {#if title}<h1>{title}</h1>{/if}
  <div class="end">{@render children?.()}</div>
</header>

<style>
  .bar {
    display: flex;
    align-items: center;
    gap: 10px;
    padding: 16px 0;
  }
  .icon {
    display: grid;
    place-items: center;
    width: 52px;
    height: 52px;
    border-radius: 50%;
    background: var(--surface);
    border: 2px solid var(--line);
    flex: none;
  }
  h1 {
    margin: 0 0 0 6px;
    font-size: 24px;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
  .end {
    margin-left: auto;
    display: flex;
    gap: 8px;
  }
</style>
