<script lang="ts">
  // Two kinds of reading round: match the written syllable to its sound, or
  // find the syllable inside a word. They alternate when the lesson has a word for it.
  import Check from '@lucide/svelte/icons/check';
  import { play } from '../../lib/audio';
  import { choices, instructions, wordFor } from '../../lib/data';
  import Instruction from '../Instruction.svelte';
  import SpeakButton from '../SpeakButton.svelte';
  import Syllable from '../Syllable.svelte';
  import type { RoundProps } from '../types';

  let { lesson, target, round, locked, onanswer }: RoundProps = $props();

  const word = round % 2 === 1 ? wordFor(lesson, target, 2) : undefined;
  const options = choices(lesson, target, 3);
  let selected = $state<string>();
  let picked = $state<number>();
  let answered = $state(false);

  function listenTo(o: string) {
    if (answered) return;
    selected = o;
    play(o);
  }

  function validate() {
    if (!selected || answered) return;
    answered = true;
    onanswer({ ok: selected === target, label: target, play: () => play(target) });
  }

  function pickPart(i: number) {
    if (locked || answered || !word) return;
    picked = i;
    answered = true;
    onanswer({ ok: word.split[i] === target, label: target, play: () => play(target) });
  }
</script>

{#if word}
  <Instruction text={instructions.trouver} />
  <div class="target"><Syllable text={target} /></div>
  <div class="word">
    {#each word.split as part, i (i)}
      <button
        class="choice part"
        class:right={answered && part === target}
        class:wrong={picked === i && part !== target}
        disabled={locked || answered}
        onclick={() => pickPart(i)}>{part}</button
      >
    {/each}
  </div>
  <div class="row"><SpeakButton text={word.word} label="Écouter le mot" /></div>
{:else}
  <Instruction text={instructions.lire} />
  <div class="target"><Syllable text={target} /></div>
  <div class="sounds">
    {#each options as o, i (o)}
      <button
        class="choice sound"
        class:selected={!answered && selected === o}
        class:right={answered && o === target}
        class:wrong={answered && selected === o && o !== target}
        disabled={locked || answered}
        onclick={() => listenTo(o)}
        aria-label="Son {i + 1}"
      >
        <span class="num">{i + 1}</span>
        <svg viewBox="0 0 24 24" width="44" height="44" aria-hidden="true"
          ><path d="M11 5 6 9H2v6h4l5 4V5Z" fill="currentColor" /><path
            d="M15.5 8.5a5 5 0 0 1 0 7M19 5a10 10 0 0 1 0 14"
            fill="none"
            stroke="currentColor"
            stroke-width="2.2"
            stroke-linecap="round"
          /></svg
        >
      </button>
    {/each}
  </div>
  <div class="row">
    <button class="btn primary" disabled={!selected || answered} onclick={validate}>
      <Check size={26} /> Valider
    </button>
  </div>
{/if}

<style>
  .target {
    text-align: center;
    font-size: 120px;
    font-weight: 700;
    line-height: 1.1;
    margin-bottom: 24px;
  }
  .sounds {
    display: grid;
    grid-template-columns: repeat(3, 1fr);
    gap: 16px;
  }
  .sound {
    gap: 4px;
    color: var(--accent);
  }
  .num {
    font-size: 24px;
    color: var(--muted);
  }
  .word {
    display: flex;
    justify-content: center;
    gap: 8px;
    flex-wrap: wrap;
  }
  .part {
    min-width: 120px;
    padding: 0 20px;
    font-size: 48px;
  }
  .row {
    display: flex;
    justify-content: center;
    margin-top: 24px;
  }
</style>
