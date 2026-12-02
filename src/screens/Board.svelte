<script lang="ts">
  // "Mode tableau": for the teacher's projector. One huge syllable at a time,
  // with the merge animation and the example word on demand.
  import ChevronLeft from '@lucide/svelte/icons/chevron-left';
  import ChevronRight from '@lucide/svelte/icons/chevron-right';
  import Dices from '@lucide/svelte/icons/dices';
  import Grid3x3 from '@lucide/svelte/icons/grid-3x3';
  import House from '@lucide/svelte/icons/house';
  import Maximize from '@lucide/svelte/icons/maximize';
  import Sparkles from '@lucide/svelte/icons/sparkles';
  import Type from '@lucide/svelte/icons/type';
  import Volume2 from '@lucide/svelte/icons/volume-2';
  import { onMount } from 'svelte';
  import { play, preload } from '../lib/audio';
  import { audioTexts, isText, lessons, lessonsIn, sections, wordFor, type Lesson } from '../lib/data';
  import { go, href } from '../lib/router.svelte';
  import Fusion from '../components/Fusion.svelte';
  import Syllable from '../components/Syllable.svelte';

  let { lesson }: { lesson: Lesson } = $props();

  let index = $state(0);
  let grid = $state(false);
  let showWord = $state(false);
  let run = $state(0);
  const syllable = $derived(lesson.syllables[index]);
  const word = $derived(wordFor(lesson, syllable));

  onMount(() => preload(audioTexts(lesson)));

  function move(step: number) {
    index = (index + step + lesson.syllables.length) % lesson.syllables.length;
    grid = false;
  }

  function random() {
    let i = index;
    while (lesson.syllables.length > 1 && i === index) i = Math.floor(Math.random() * lesson.syllables.length);
    index = i;
    grid = false;
  }

  function fullscreen() {
    if (document.fullscreenElement) document.exitFullscreen();
    else document.documentElement.requestFullscreen?.();
  }

  function onkeydown(e: KeyboardEvent) {
    if (e.target instanceof HTMLSelectElement) return;
    const actions: Record<string, () => void> = {
      ArrowRight: () => move(1),
      ArrowLeft: () => move(-1),
      ' ': () => play(syllable),
      f: () => run++,
      m: () => (showWord = !showWord),
      g: () => (grid = !grid),
      h: random,
    };
    const action = actions[e.key];
    if (action) {
      e.preventDefault();
      action();
    }
  }
</script>

<svelte:window {onkeydown} />

<main class="board">
  <header>
    <a class="tool" href={href()} aria-label="Accueil" title="Accueil"><House size={28} /></a>
    <select value={lesson.id} onchange={(e) => go('tableau', e.currentTarget.value)} aria-label="Leçon">
      {#each sections as section (section.id)}
        {@const group = lessonsIn(section.id).filter((l) => !isText(l))}
        {#if group.length}
          <optgroup label={section.title}>
            {#each group as l (l.id)}<option value={l.id}>{lessons.indexOf(l) + 1}. {l.title}</option>{/each}
          </optgroup>
        {/if}
      {/each}
    </select>
    <button class="tool" onclick={fullscreen} aria-label="Plein écran" title="Plein écran"><Maximize size={26} /></button>
  </header>

  {#if grid}
    <div class="grid">
      {#each lesson.syllables as s, i (s)}
        <button
          onclick={() => {
            index = i;
            play(s);
          }}
          class:current={i === index}><Syllable text={s} /></button
        >
      {/each}
    </div>
  {:else}
    <button class="stage" onclick={() => play(syllable)} aria-label="Écouter {syllable}">
      {#key syllable}<Fusion {syllable} {run} />{/key}
    </button>
    <div class="word" class:hidden={!showWord || !word}>
      {#if word}
        {#each word.split as part, i (i)}<span class:hl={part === syllable}>{part}</span>{/each}
      {/if}
    </div>
  {/if}

  <footer>
    <button class="tool" onclick={() => move(-1)} aria-label="Précédente" title="Précédente (←)"><ChevronLeft size={34} /></button>
    <button class="tool" onclick={() => play(syllable)} title="Écouter (espace)"><Volume2 size={28} /> Écouter</button>
    <button class="tool" onclick={() => run++} title="Assembler (F)"><Sparkles size={28} /> Assembler</button>
    <button class="tool" class:on={showWord} onclick={() => (showWord = !showWord)} title="Mot (M)"><Type size={28} /> Mot</button>
    <button class="tool" class:on={grid} onclick={() => (grid = !grid)} title="Toutes (G)"><Grid3x3 size={28} /> Toutes</button>
    <button class="tool" onclick={random} title="Au hasard (H)"><Dices size={28} /> Hasard</button>
    <button class="tool" onclick={() => move(1)} aria-label="Suivante" title="Suivante (→)"><ChevronRight size={34} /></button>
  </footer>
</main>

<style>
  .board {
    display: flex;
    flex-direction: column;
    min-height: 100vh;
    min-height: 100dvh;
    padding: 16px 20px;
    background: #fff;
  }
  header,
  footer {
    display: flex;
    align-items: center;
    gap: 10px;
  }
  header select {
    flex: 1;
    max-width: 420px;
    min-height: 52px;
    padding: 0 16px;
    border: 2px solid var(--line);
    border-radius: 999px;
    background: var(--surface);
    font: inherit;
    font-weight: 700;
  }
  header .tool:last-child {
    margin-left: auto;
  }
  footer {
    justify-content: center;
    flex-wrap: wrap;
  }
  .tool {
    display: inline-flex;
    align-items: center;
    gap: 8px;
    min-width: 52px;
    min-height: 52px;
    padding: 0 14px;
    justify-content: center;
    border: 2px solid var(--line);
    border-radius: 999px;
    background: var(--surface);
    font-weight: 700;
    text-decoration: none;
  }
  .tool.on {
    background: var(--accent-soft);
    border-color: var(--accent);
    color: var(--accent);
  }
  .stage {
    flex: 1;
    display: grid;
    place-items: center;
    border: 0;
    background: none;
    font-size: min(34vw, 50vh);
    line-height: 1;
  }
  .word {
    min-height: 1.4em;
    margin-bottom: 16px;
    text-align: center;
    font-size: min(9vw, 12vh);
  }
  .word.hidden {
    visibility: hidden;
  }
  .hl {
    border-radius: 12px;
    background: #fff2b3;
    box-shadow: inset 0 -6px 0 #e8c33a;
    font-weight: 700;
  }
  .grid {
    flex: 1;
    display: grid;
    grid-template-columns: repeat(3, 1fr);
    align-content: center;
    gap: 16px;
    padding: 16px 0;
  }
  .grid button {
    border: 3px solid var(--line);
    border-radius: var(--radius);
    background: var(--surface);
    font-size: min(12vw, 16vh);
    font-weight: 700;
  }
  .grid .current {
    border-color: var(--accent);
  }
</style>
