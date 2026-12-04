<script lang="ts">
  import Check from '@lucide/svelte/icons/check';
  import Delete from '@lucide/svelte/icons/delete';
  import { onMount } from 'svelte';
  import { play } from '../../lib/audio';
  import { instructions, soundsAlike, tilesFor } from '../../lib/data';
  import Instruction from '../Instruction.svelte';
  import SpeakButton from '../SpeakButton.svelte';
  import Syllable from '../Syllable.svelte';
  import type { RoundProps } from '../types';

  let { lesson, target, locked, onanswer }: RoundProps = $props();

  const tiles = tilesFor(lesson);
  let typed = $state('');
  let answered = $state(false);
  const plain = (s: string) => s.normalize('NFD').replace(/\p{M}/gu, '');

  onMount(() => {
    play(target);
  });

  function add(letter: string) {
    if (!answered && !locked && typed.length < 6) typed += letter;
  }

  function erase() {
    if (!answered) typed = typed.slice(0, -1);
  }

  function validate() {
    if (!typed || answered) return;
    answered = true;
    // "peau" for "pau" is right too: the student can't hear the difference.
    const alike = soundsAlike(typed, target);
    const accent = !alike && typed !== target && plain(typed) === plain(target);
    onanswer({
      ok: typed === target || alike,
      label: target,
      play: () => play(target),
      hint: alike ? `On peut aussi écrire « ${target} ».` : accent ? 'Attention à l’accent.' : undefined,
    });
  }

  // Physical keyboards (computer lab) work too.
  function onkeydown(e: KeyboardEvent) {
    if (answered || locked || e.metaKey || e.ctrlKey || e.altKey) return;
    if (e.key === 'Backspace') erase();
    else if (e.key === 'Enter') validate();
    else if (/^\p{L}$/u.test(e.key)) add(e.key.toLowerCase());
    else return;
    e.preventDefault();
  }
</script>

<svelte:window {onkeydown} />

<Instruction text={instructions.ecrire} />
<div class="listen"><SpeakButton text={target} size="lg" label="Réécouter" /></div>

<div class="answer" class:empty={!typed} aria-live="polite">
  {#if typed}<Syllable text={typed} />{:else}<span class="caret"></span>{/if}
</div>

<div class="tiles">
  {#each tiles as t (t)}
    <button class="tile" disabled={answered || locked} onclick={() => add(t)}><Syllable text={t} /></button>
  {/each}
</div>

<div class="row">
  <button class="btn" disabled={!typed || answered} onclick={erase}><Delete size={26} /> Effacer</button>
  <button class="btn primary" disabled={!typed || answered} onclick={validate}><Check size={26} /> Valider</button>
</div>

<style>
  .listen {
    display: grid;
    place-items: center;
    margin-bottom: 20px;
  }
  .answer {
    display: grid;
    place-items: center;
    min-height: 120px;
    max-width: 360px;
    margin: 0 auto 24px;
    border-bottom: 4px solid var(--ink);
    font-size: 88px;
    font-weight: 700;
    line-height: 1;
  }
  .caret {
    width: 4px;
    height: 70px;
    background: var(--accent);
    animation: blink 1s steps(2) infinite;
  }
  @keyframes blink {
    to {
      opacity: 0;
    }
  }
  .tiles {
    display: flex;
    flex-wrap: wrap;
    justify-content: center;
    gap: 10px;
  }
  .tile {
    width: 76px;
    height: 76px;
    border: 2px solid var(--line);
    border-radius: 14px;
    background: var(--surface);
    box-shadow: var(--shadow);
    font-size: 40px;
    font-weight: 700;
  }
  .tile:active:not(:disabled) {
    transform: scale(0.94);
  }
  .row {
    display: flex;
    justify-content: center;
    gap: 12px;
    margin-top: 28px;
  }
</style>
