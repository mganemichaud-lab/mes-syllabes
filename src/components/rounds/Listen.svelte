<script lang="ts">
  import { onMount } from 'svelte';
  import { play } from '../../lib/audio';
  import { choices, instructions } from '../../lib/data';
  import Instruction from '../Instruction.svelte';
  import SpeakButton from '../SpeakButton.svelte';
  import Syllable from '../Syllable.svelte';
  import type { RoundProps } from '../types';

  let { lesson, target, locked, onanswer }: RoundProps = $props();

  const options = choices(lesson, target, 4);
  let picked = $state<string>();

  onMount(() => {
    play(target);
  });

  function pick(o: string) {
    if (locked || picked) return;
    picked = o;
    onanswer({ ok: o === target, label: target, play: () => play(target) });
  }
</script>

<Instruction text={instructions.ecouter} />
<div class="listen"><SpeakButton text={target} size="lg" label="Réécouter" /></div>
<div class="grid">
  {#each options as o (o)}
    <button
      class="choice"
      class:right={picked && o === target}
      class:wrong={picked === o && o !== target}
      disabled={locked || !!picked}
      onclick={() => pick(o)}
    >
      <Syllable text={o} />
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
    grid-template-columns: repeat(auto-fit, minmax(180px, 1fr));
    gap: 16px;
  }
</style>
