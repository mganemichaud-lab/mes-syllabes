<script lang="ts">
  // The Grille exercise: the talking grid for this lesson, with Écouter and Défi modes.
  import Ear from '@lucide/svelte/icons/ear';
  import Shuffle from '@lucide/svelte/icons/shuffle';
  import Trophy from '@lucide/svelte/icons/trophy';
  import { onMount } from 'svelte';
  import { preload } from '../lib/audio';
  import { gridFor, instructions, type Lesson } from '../lib/data';
  import { shuffle } from '../lib/random';
  import { href } from '../lib/router.svelte';
  import Instruction from '../components/Instruction.svelte';
  import Summary from '../components/Summary.svelte';
  import TalkingGrid from '../components/TalkingGrid.svelte';
  import TopBar from '../components/TopBar.svelte';
  import type { Result } from '../components/types';

  let { lesson }: { lesson: Lesson } = $props();

  let cells = $state(gridFor(lesson));
  let defi = $state(false);
  let run = $state(0);
  let results = $state<Result[]>();

  onMount(() => preload([...cells, instructions.grille, instructions.defi]));

  function setMode(d: boolean) {
    defi = d;
    results = undefined;
    run++;
  }
</script>

<main class="page">
  <TopBar back={href('lecon', lesson.id)} title={lesson.title}>
    <div class="modes" role="group" aria-label="Mode">
      <button class="mode" class:on={!defi} aria-pressed={!defi} onclick={() => setMode(false)}><Ear size={22} /> Écouter</button>
      <button class="mode" class:on={defi} aria-pressed={defi} onclick={() => setMode(true)}><Trophy size={22} /> Défi</button>
    </div>
  </TopBar>

  {#if results}
    <Summary {lesson} {results} scored onrestart={() => setMode(true)} />
  {:else}
    {#if defi}
      <Instruction text={instructions.defi} />
    {:else}
      <div class="intro">
        <Instruction text={instructions.grille} />
        <button class="btn" onclick={() => (cells = shuffle(cells))}><Shuffle size={22} /> Mélanger</button>
      </div>
    {/if}
    {#key run}
      <TalkingGrid {cells} {defi} onfinish={(r) => (results = r)} />
    {/key}
  {/if}
</main>

<style>
  .modes {
    display: flex;
    padding: 4px;
    border-radius: 999px;
    background: var(--surface-2);
  }
  .mode {
    display: flex;
    align-items: center;
    gap: 6px;
    min-height: 44px;
    padding: 0 16px;
    border: 0;
    border-radius: 999px;
    background: none;
    font-weight: 700;
    color: var(--muted);
  }
  .mode.on {
    background: var(--surface);
    color: var(--accent);
    box-shadow: var(--shadow);
  }
  .intro {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: space-between;
    gap: 12px;
    margin-bottom: 16px;
  }
  .intro :global(.instruction) {
    margin: 0;
  }
  @media (max-width: 600px) {
    .mode {
      padding: 0 12px;
    }
    .mode :global(svg) {
      display: none;
    }
  }
</style>
