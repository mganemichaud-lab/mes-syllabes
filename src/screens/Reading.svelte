<script lang="ts">
  // "Lire des phrases": short texts. Tap a word to hear it, a speaker to hear the
  // sentence, or "Tout lire" to hear the whole text with the sentence highlighted.
  import ChevronLeft from '@lucide/svelte/icons/chevron-left';
  import ChevronRight from '@lucide/svelte/icons/chevron-right';
  import Play from '@lucide/svelte/icons/play';
  import Square from '@lucide/svelte/icons/square';
  import { onMount } from 'svelte';
  import { play, preload, stop } from '../lib/audio';
  import { audioTexts, instructions, neighbours, sentenceText, sentenceWords, type Lesson } from '../lib/data';
  import { wait } from '../lib/random';
  import { href } from '../lib/router.svelte';
  import Instruction from '../components/Instruction.svelte';
  import SpeakButton from '../components/SpeakButton.svelte';
  import TopBar from '../components/TopBar.svelte';

  let { lesson }: { lesson: Lesson } = $props();
  const sentences = $derived(lesson.sentences ?? []);
  const { prev, next } = $derived(neighbours(lesson));

  let showSyllables = $state(true);
  let reading = $state<number>();
  let word = $state<string>();

  onMount(() => preload(audioTexts(lesson)));

  async function sayWord(id: string, w: string) {
    word = id;
    await play(w);
    if (word === id) word = undefined;
  }

  async function readAll() {
    if (reading !== undefined) {
      reading = undefined;
      return stop();
    }
    for (let i = 0; i < sentences.length; i++) {
      reading = i;
      await play(sentenceText(sentences[i]));
      if (reading !== i) return;
      await wait(500);
    }
    reading = undefined;
  }
</script>

<main class="page">
  <TopBar title={lesson.title}>
    <button class="toggle" class:on={showSyllables} onclick={() => (showSyllables = !showSyllables)} aria-pressed={showSyllables}>
      <span class="demo"><span class="s1">syl</span><span class="s2">la</span><span class="s1">bes</span></span>
    </button>
  </TopBar>

  <Instruction text={instructions.lecture} />

  <div class="text">
    {#each sentences as sentence, i (i)}
      <p class="sentence" class:current={reading === i}>
        <SpeakButton text={sentenceText(sentence)} size="sm" label="Écouter la phrase" />
        <span class="words">
          {#each sentenceWords(sentence) as w, j (j)}
            {#if w.word}
              <span class="token"
                ><button class="word" class:playing={word === `${i}-${j}`} onclick={() => sayWord(`${i}-${j}`, w.word)}>
                  {#if showSyllables}{#each w.parts as part, k (k)}<span class={k % 2 ? 's2' : 's1'}>{part}</span>{/each}{:else}{w.word}{/if}
                </button>{w.punct}</span
              >
            {:else}
              <span>{w.punct}</span>
            {/if}
          {/each}
        </span>
      </p>
    {/each}
  </div>

  <div class="row">
    <button class="btn primary" onclick={readAll}>
      {#if reading !== undefined}<Square size={22} fill="currentColor" /> Arrêter{:else}<Play size={22} fill="currentColor" /> Tout lire{/if}
    </button>
  </div>

  <nav class="nav">
    {#if prev}<a class="btn" href={href('lecon', prev.id)}><ChevronLeft size={24} /> {prev.title}</a>{/if}
    {#if next}<a class="btn next" href={href('lecon', next.id)}>{next.title} <ChevronRight size={24} /></a>{/if}
  </nav>
</main>

<style>
  .toggle {
    min-height: 48px;
    padding: 0 16px;
    border: 2px solid var(--line);
    border-radius: 999px;
    background: var(--surface);
    font-weight: 700;
  }
  .toggle.on {
    border-color: var(--accent);
    background: var(--accent-soft);
  }
  .toggle:not(.on) .s2 {
    color: inherit;
    background: none;
  }
  .text {
    display: flex;
    flex-direction: column;
    gap: 14px;
  }
  .sentence {
    display: flex;
    align-items: center;
    gap: 14px;
    margin: 0;
    padding: 14px 18px;
    border: 3px solid transparent;
    border-radius: var(--radius);
    background: var(--surface);
    box-shadow: var(--shadow);
    transition: border-color 0.2s;
  }
  .sentence.current {
    border-color: var(--accent);
  }
  .words {
    display: flex;
    flex-wrap: wrap;
    align-items: baseline;
    gap: 4px 14px;
    font-size: 40px;
    line-height: 1.3;
  }
  .word {
    padding: 0 4px;
    border: 0;
    border-radius: 10px;
    background: none;
  }
  .word:hover,
  .word.playing {
    background: #fff2b3;
  }
  .token {
    white-space: nowrap;
  }
  /* Alternating syllables: the usual way French readers are taught to see syllables. */
  .s2 {
    color: var(--consonant);
  }
  .row {
    display: flex;
    justify-content: center;
    margin-top: 24px;
  }
  .nav {
    display: flex;
    flex-wrap: wrap;
    gap: 12px;
    margin-top: 32px;
  }
  .next {
    margin-left: auto;
  }
  @media (max-width: 600px) {
    .words {
      font-size: 30px;
    }
  }
</style>
