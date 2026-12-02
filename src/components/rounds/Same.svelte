<script lang="ts">
  import Equal from '@lucide/svelte/icons/equal';
  import EqualNot from '@lucide/svelte/icons/equal-not';
  import { onMount } from 'svelte';
  import { playSequence } from '../../lib/audio';
  import { instructions } from '../../lib/data';
  import { sample, shuffle } from '../../lib/random';
  import Instruction from '../Instruction.svelte';
  import SpeakButton from '../SpeakButton.svelte';
  import type { RoundProps } from '../types';

  let { lesson, locked, onanswer }: RoundProps = $props();

  const pair = sample(lesson.pairs ?? []);
  const same = Math.random() < 0.5;
  const sequence = same ? Array(2).fill(sample(pair)) : shuffle(pair);
  const listen = () => playSequence(sequence, 700);
  let picked = $state<boolean>();

  onMount(() => {
    listen();
  });

  function pick(saidSame: boolean) {
    if (locked || picked !== undefined) return;
    picked = saidSame;
    onanswer({ ok: saidSame === same, label: sequence.join(' – '), play: listen });
  }
</script>

<Instruction text={instructions.pareil} />
<div class="listen"><SpeakButton onplay={listen} size="lg" label="Réécouter" /></div>
<div class="grid">
  {#each [true, false] as isSame (isSame)}
    <button
      class="choice"
      class:right={picked !== undefined && isSame === same}
      class:wrong={picked === isSame && isSame !== same}
      disabled={locked || picked !== undefined}
      onclick={() => pick(isSame)}
    >
      {#if isSame}<Equal size={64} strokeWidth={3} />{:else}<EqualNot size={64} strokeWidth={3} />{/if}
      <span class="label">{isSame ? 'Pareil' : 'Différent'}</span>
    </button>
  {/each}
</div>

<style>
  .listen {
    display: grid;
    place-items: center;
    margin-bottom: 28px;
  }
  .grid {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 16px;
  }
  .choice {
    gap: 6px;
    padding: 20px;
  }
  .label {
    font-size: 28px;
  }
</style>
