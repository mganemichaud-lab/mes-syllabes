<script lang="ts">
  // The talking grid ("tableau bavard"): the syllables learned so far, mixed.
  // Écouter: tap a box to hear it. Défi: hear a syllable and find it. The grid starts
  // with 2 boxes open and opens one more per right answer, one fewer per mistake.
  import Ear from '@lucide/svelte/icons/ear';
  import Shuffle from '@lucide/svelte/icons/shuffle';
  import Trophy from '@lucide/svelte/icons/trophy';
  import Volume2 from '@lucide/svelte/icons/volume-2';
  import { onDestroy, onMount } from 'svelte';
  import { chime, play, preload } from '../lib/audio';
  import { gridFor, instructions, soundsAlike, type Lesson } from '../lib/data';
  import { sample, shuffle } from '../lib/random';
  import { href } from '../lib/router.svelte';
  import Instruction from '../components/Instruction.svelte';
  import Summary from '../components/Summary.svelte';
  import Syllable from '../components/Syllable.svelte';
  import TopBar from '../components/TopBar.svelte';
  import type { Result } from '../components/types';

  let { lesson }: { lesson: Lesson } = $props();

  const START = 2;
  let cells = $state(gridFor(lesson));
  const max = $derived(Math.min(16, cells.length));

  let defi = $state(false);
  let selected = $state<string>();
  let target = $state<string>();
  let open = $state(new Set<string>());
  let level = $state(START);
  let errors = $state(0);
  let results = $state<Result[]>([]);
  let flash = $state<{ cell: string; ok: boolean }>();
  let busy = $state(false);
  let done = $state(false);
  let blink = $state(false);
  let missedThis = false;
  let timers: ReturnType<typeof setTimeout>[] = [];

  onMount(() => preload([...cells, instructions.grille, instructions.defi]));
  onDestroy(clearTimers);
  function later(fn: () => void, ms: number) {
    timers.push(setTimeout(fn, ms));
  }

  function clearTimers() {
    timers.forEach(clearTimeout);
    timers = [];
  }

  /** Replays the target, and makes the button blink if the student waits too long. */
  function say() {
    blink = false;
    if (!target) return;
    play(target);
    const t = target;
    later(() => {
      if (defi && target === t && !busy) blink = true;
    }, 6000);
  }

  function openBoxes() {
    const t = target!;
    const others = shuffle(cells.filter((c) => c !== t && !soundsAlike(c, t))).slice(0, level - 1);
    open = new Set([t, ...others]);
  }

  function nextTarget() {
    const last = target;
    target = sample(cells.length > 1 ? cells.filter((c) => c !== last) : cells);
    missedThis = false;
    busy = false;
    openBoxes();
    later(say, 500);
  }

  function startDefi() {
    clearTimers();
    defi = true;
    done = false;
    selected = undefined;
    level = START;
    errors = 0;
    results = [];
    target = undefined;
    nextTarget();
  }

  function listenMode() {
    clearTimers();
    defi = false;
    done = false;
    target = undefined;
    blink = false;
  }

  function reshuffle() {
    cells = shuffle(cells);
    selected = undefined;
  }

  function pick(cell: string) {
    if (!defi) {
      selected = cell;
      play(cell);
      return;
    }
    if (busy || !open.has(cell) || !target) return;
    clearTimers();
    blink = false;
    flash = { cell, ok: cell === target };
    chime(cell === target);
    if (cell === target) {
      const t = target;
      results.push({ ok: !missedThis, label: t, play: () => play(t) });
      busy = true;
      level++;
      later(() => {
        flash = undefined;
        if (level > max) done = true;
        else nextTarget();
      }, 1000);
    } else {
      errors++;
      missedThis = true;
      level = Math.max(START, level - 1);
      later(() => {
        flash = undefined;
        openBoxes();
        say();
      }, 900);
    }
  }
</script>

<main class="page">
  <TopBar back={href('lecon', lesson.id)} title={lesson.title}>
    <div class="modes" role="group" aria-label="Mode">
      <button class="mode" class:on={!defi} aria-pressed={!defi} onclick={listenMode}><Ear size={22} /> Écouter</button>
      <button class="mode" class:on={defi} aria-pressed={defi} onclick={startDefi}><Trophy size={22} /> Défi</button>
    </div>
  </TopBar>

  {#if done}
    <Summary {lesson} {results} scored onrestart={startDefi} />
  {:else}
    {#if defi}
      <Instruction text={instructions.defi} />
      <div class="status">
        <button class="replay" class:blink onclick={say} aria-label="Réécouter" title="Réécouter"><Volume2 size={44} strokeWidth={2.4} /></button>
        <div class="level" aria-label="{level} cases sur {max}">
          <div class="bar"><div class="fill" style:width="{((level - START) / (max - START + 1)) * 100}%"></div></div>
          <span>{level} / {max}</span>
        </div>
        <span class="errors" class:some={errors > 0}>{errors} erreur{errors > 1 ? 's' : ''}</span>
      </div>
    {:else}
      <div class="intro">
        <Instruction text={instructions.grille} />
        <button class="btn" onclick={reshuffle}><Shuffle size={22} /> Mélanger</button>
      </div>
    {/if}

    <div class="grid">
      {#each cells as cell (cell)}
        <button
          class="cell"
          class:selected={!defi && selected === cell}
          class:off={defi && !open.has(cell)}
          class:right={flash?.cell === cell && flash.ok}
          class:wrong={flash?.cell === cell && !flash.ok}
          disabled={defi && !open.has(cell)}
          onclick={() => pick(cell)}
        >
          <Syllable text={cell} />
        </button>
      {/each}
    </div>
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
  .status {
    display: flex;
    align-items: center;
    gap: 20px;
    margin-bottom: 20px;
  }
  .replay {
    display: grid;
    place-items: center;
    flex: none;
    width: 88px;
    height: 88px;
    border: 0;
    border-radius: 50%;
    background: var(--accent);
    color: var(--accent-ink);
  }
  .replay:active {
    transform: scale(0.94);
  }
  .replay.blink {
    animation: blink 0.6s ease-in-out 8 alternate;
  }
  @keyframes blink {
    to {
      background: #e8c33a;
      color: var(--ink);
      transform: scale(1.08);
    }
  }
  .level {
    flex: 1;
    display: flex;
    align-items: center;
    gap: 12px;
    font-weight: 700;
    color: var(--muted);
  }
  .bar {
    flex: 1;
    height: 14px;
    border-radius: 999px;
    background: var(--surface-2);
    overflow: hidden;
  }
  .fill {
    height: 100%;
    border-radius: 999px;
    background: var(--ok);
    transition: width 0.3s;
  }
  .errors {
    font-weight: 700;
    color: var(--muted);
    white-space: nowrap;
  }
  .errors.some {
    color: var(--bad);
  }
  .grid {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(104px, 1fr));
    gap: 12px;
  }
  .cell {
    display: grid;
    place-items: center;
    min-height: 92px;
    border: 3px solid var(--line);
    border-radius: var(--radius);
    background: var(--surface);
    box-shadow: var(--shadow);
    font-size: 40px;
    font-weight: 700;
    transition: transform 0.1s, opacity 0.25s, border-color 0.15s, background 0.15s;
  }
  .cell:active:not(:disabled) {
    transform: scale(0.96);
  }
  .cell.selected {
    border-color: var(--accent);
    background: var(--accent-soft);
  }
  .cell.off {
    opacity: 0.2;
    box-shadow: none;
    cursor: default;
  }
  .cell.right {
    border-color: var(--ok);
    background: var(--ok-soft);
  }
  .cell.wrong {
    border-color: var(--bad);
    background: var(--bad-soft);
  }
  @media (max-width: 600px) {
    .mode {
      padding: 0 12px;
    }
    .mode :global(svg) {
      display: none;
    }
    .grid {
      grid-template-columns: repeat(auto-fill, minmax(84px, 1fr));
      gap: 8px;
    }
    .status {
      flex-wrap: wrap;
      gap: 12px;
    }
    .replay {
      width: 72px;
      height: 72px;
    }
    .cell {
      min-height: 68px;
      font-size: 30px;
    }
  }
</style>
