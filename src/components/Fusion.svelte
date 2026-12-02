<script lang="ts">
  // Shows "m + ou" sliding together into "mou": hear the vowel sound, see the merge, hear the syllable.
  import { play } from '../lib/audio';
  import { splitSyllable } from '../lib/data';
  import { wait } from '../lib/random';
  import Syllable from './Syllable.svelte';

  let { syllable, run = 0 }: { syllable: string; run?: number } = $props();

  // Consonant clusters stay together: "bl + a", "p + a + r".
  const pieces = $derived.by(() => {
    const { onset, vowel, coda } = splitSyllable(syllable);
    return [onset, vowel, coda].filter(Boolean);
  });
  let apart = $state(false);
  let id = 0;

  $effect(() => {
    if (run) animate(syllable);
  });

  async function animate(s: string) {
    const my = ++id;
    const { vowel } = splitSyllable(s);
    if (pieces.length < 2) return play(s);
    apart = true;
    await wait(350);
    await play(vowel);
    if (my !== id) return;
    await wait(250);
    apart = false;
    await wait(450);
    if (my === id) await play(s);
  }
</script>

<span class="fusion" class:apart>
  {#each pieces as piece, i (i)}
    {#if i}<span class="plus" aria-hidden="true">+</span>{/if}<Syllable text={piece} />
  {/each}
</span>

<style>
  .fusion {
    display: inline-flex;
    align-items: baseline;
    font-weight: 700;
    white-space: nowrap;
  }
  .plus {
    display: inline-block;
    width: 0;
    overflow: hidden;
    opacity: 0;
    color: var(--muted);
    font-size: 0.6em;
    text-align: center;
    transition: width 0.45s ease, opacity 0.3s;
  }
  .apart .plus {
    width: 1.4em;
    opacity: 1;
  }
</style>
