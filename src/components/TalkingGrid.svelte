<script lang="ts">
  // The talking grid ("tableau bavard"), shared by the Grille exercise and the
  // tableau bavard page. Without défi: tap a box to hear it. With défi: hear a
  // syllable and find it. The grid starts with 2 boxes open and opens one more per
  // right answer, one fewer per mistake. Remount it (with {#key}) to start over.
  import Volume2 from '@lucide/svelte/icons/volume-2';
  import { onDestroy, onMount } from 'svelte';
  import { chime, play } from '../lib/audio';
  import { soundsAlike } from '../lib/data';
  import { sample, shuffle } from '../lib/random';
  import Syllable from './Syllable.svelte';
  import type { Result } from './types';

  let {
    cells,
    defi = false,
    locked = false,
    onfinish,
  }: { cells: string[]; defi?: boolean; locked?: boolean; onfinish?: (results: Result[]) => void } = $props();

  const START = 2;
  const max = $derived(Math.min(16, cells.length));

  let selected = $state<string>();
  let target = $state<string>();
  let open = $state(new Set<string>());
  let level = $state(START);
  let errors = $state(0);
  let flash = $state<{ cell: string; ok: boolean }>();
  let busy = $state(false);
  let blink = $state(false);
  let missedThis = false;
  let results: Result[] = [];
  let timers: ReturnType<typeof setTimeout>[] = [];

  onMount(() => {
    if (defi) nextTarget();
  });
  onDestroy(() => timers.forEach(clearTimeout));
  function later(fn: () => void, ms: number) {
    timers.push(setTimeout(fn, ms));
  }

  /** Replays the target, and makes the button blink if the student waits too long. */
  function say() {
    blink = false;
    if (!target) return;
    play(target);
    const t = target;
    later(() => {
      if (target === t && !busy) blink = true;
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

  function pick(cell: string) {
    if (locked) return;
    if (!defi) {
      selected = cell;
      play(cell);
      return;
    }
    if (busy || !open.has(cell) || !target) return;
    timers.forEach(clearTimeout);
    timers = [];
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
        if (level > max) onfinish?.(results);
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

{#if defi}
  <div class="status">
    <button class="replay" class:blink onclick={say} aria-label="Réécouter" title="Réécouter"><Volume2 size={44} strokeWidth={2.4} /></button>
    <div class="level" aria-label="{level} cases sur {max}">
      <div class="bar"><div class="fill" style:width="{((level - START) / (max - START + 1)) * 100}%"></div></div>
      <span>{Math.min(level, max)} / {max}</span>
    </div>
    <span class="errors" class:some={errors > 0}>{errors} erreur{errors > 1 ? 's' : ''}</span>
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
      disabled={locked || (defi && !open.has(cell))}
      onclick={() => pick(cell)}
    >
      <Syllable text={cell} />
    </button>
  {/each}
</div>

<style>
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
  .cell:disabled {
    cursor: default;
  }
  .cell.selected {
    border-color: var(--accent);
    background: var(--accent-soft);
  }
  .cell.off {
    opacity: 0.2;
    box-shadow: none;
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
