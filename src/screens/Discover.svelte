<script lang="ts">
  import { onMount } from 'svelte';
  import { play, preload } from '../lib/audio';
  import { audioTexts, instructions, wordFor, type Lesson } from '../lib/data';
  import { href } from '../lib/router.svelte';
  import ExerciseIcon from '../components/ExerciseIcon.svelte';
  import Fusion from '../components/Fusion.svelte';
  import Instruction from '../components/Instruction.svelte';
  import SpeakButton from '../components/SpeakButton.svelte';
  import Syllable from '../components/Syllable.svelte';
  import TopBar from '../components/TopBar.svelte';

  let { lesson }: { lesson: Lesson } = $props();

  let selected = $state<string>();
  let run = $state(0);
  const word = $derived(selected ? wordFor(lesson, selected) : undefined);

  onMount(() => preload(audioTexts(lesson)));

  function choose(s: string) {
    selected = s;
    run++;
  }
</script>

<main class="page">
  <TopBar back={href('lecon', lesson.id)} title={lesson.title}>
    <span class="kind"><ExerciseIcon id="decouvrir" size={26} /> Découvrir</span>
  </TopBar>
  <Instruction text={instructions.decouvrir} />

  <div class="grid">
    {#each lesson.syllables as s (s)}
      <button class="choice" class:selected={selected === s} onclick={() => choose(s)}><Syllable text={s} /></button>
    {/each}
  </div>

  {#if selected}
    <section class="detail">
      <button class="big" onclick={() => run++} aria-label="Rejouer">
        <Fusion syllable={selected} {run} />
      </button>
      {#if word}
        <div class="word">
          <span class="parts">
            {#each word.split as part, i (i)}<span class:hl={part === selected}>{part}</span>{/each}
          </span>
          <SpeakButton text={word.word} label="Écouter le mot" />
        </div>
      {/if}
    </section>
  {/if}
</main>

<style>
  .kind {
    display: flex;
    align-items: center;
    gap: 8px;
    padding: 8px 16px;
    border-radius: 999px;
    background: var(--accent-soft);
    color: var(--accent);
    font-weight: 700;
  }
  .grid {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(140px, 1fr));
    gap: 14px;
  }
  .detail {
    margin-top: 28px;
    padding: 24px;
    border-radius: var(--radius);
    background: var(--surface);
    box-shadow: var(--shadow);
    text-align: center;
  }
  .big {
    border: 0;
    background: none;
    font-size: 150px;
    line-height: 1.1;
  }
  .word {
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 16px;
    margin-top: 8px;
    font-size: 48px;
  }
  .parts span {
    padding: 0 2px;
  }
  .hl {
    border-radius: 10px;
    background: #fff2b3;
    box-shadow: inset 0 -4px 0 #e8c33a;
    font-weight: 700;
  }
</style>
