<script lang="ts">
  import ChevronRight from '@lucide/svelte/icons/chevron-right';
  import RotateCcw from '@lucide/svelte/icons/rotate-ccw';
  import Target from '@lucide/svelte/icons/target';
  import { neighbours, type Lesson } from '../lib/data';
  import { href } from '../lib/router.svelte';
  import SpeakButton from './SpeakButton.svelte';
  import Syllable from './Syllable.svelte';
  import type { Result } from './types';

  let {
    lesson,
    results,
    scored,
    onrestart,
    onreview,
  }: {
    lesson: Lesson;
    results: Result[];
    scored: boolean;
    onrestart: () => void;
    /** Present when the exercise can be replayed on the missed syllables only. */
    onreview?: (syllables: string[]) => void;
  } = $props();

  const right = $derived(results.filter((r) => r.ok).length);
  const missed = $derived([...new Map(results.filter((r) => !r.ok).map((r) => [r.label, r])).values()]);
  const next = $derived(neighbours(lesson).next);
</script>

<section class="summary">
  {#if scored}
    <p class="score"><strong>{right}</strong> / {results.length}</p>
    <h2>{right === results.length ? 'Parfait !' : right >= results.length * 0.6 ? 'Bravo !' : 'Continue, tu progresses !'}</h2>
  {:else}
    <h2>Bravo ! Tu as dit {results.length} syllabes.</h2>
  {/if}

  {#if missed.length}
    <h3>À revoir</h3>
    <ul class="missed">
      {#each missed as r (r.label)}
        <li><Syllable text={r.label} /> <SpeakButton onplay={r.play} size="sm" /></li>
      {/each}
    </ul>
  {/if}

  <div class="actions">
    {#if missed.length && onreview}
      <button class="btn primary" onclick={() => onreview(missed.map((r) => r.label))}><Target size={24} /> Revoir mes erreurs</button>
    {/if}
    <button class="btn" class:primary={!missed.length || !onreview} onclick={onrestart}><RotateCcw size={24} /> Recommencer</button>
    <a class="btn" href={href('lecon', lesson.id)}>Autre exercice</a>
    {#if next}
      <a class="btn" href={href('lecon', next.id)}>Leçon suivante <ChevronRight size={24} /></a>
    {/if}
  </div>
</section>

<style>
  .summary {
    text-align: center;
    padding: 24px 0;
  }
  .score {
    margin: 0;
    font-size: 40px;
    color: var(--muted);
  }
  .score strong {
    font-size: 96px;
    color: var(--ok);
  }
  h2 {
    margin: 0 0 24px;
    font-size: 32px;
  }
  h3 {
    margin: 24px 0 8px;
    color: var(--muted);
  }
  .missed {
    display: flex;
    flex-wrap: wrap;
    justify-content: center;
    gap: 12px;
    padding: 0;
    list-style: none;
  }
  .missed li {
    display: flex;
    align-items: center;
    gap: 10px;
    padding: 8px 10px 8px 20px;
    border-radius: var(--radius);
    background: var(--surface);
    border: 2px solid var(--line);
    font-size: 40px;
    font-weight: 700;
  }
  .actions {
    display: flex;
    flex-wrap: wrap;
    justify-content: center;
    gap: 12px;
    margin-top: 32px;
  }
</style>
