<script lang="ts">
  import ChevronLeft from '@lucide/svelte/icons/chevron-left';
  import ChevronRight from '@lucide/svelte/icons/chevron-right';
  import { onMount } from 'svelte';
  import { play, preload } from '../lib/audio';
  import { audioTexts, exercisesFor, neighbours, type Lesson } from '../lib/data';
  import { href } from '../lib/router.svelte';
  import ExerciseIcon from '../components/ExerciseIcon.svelte';
  import Syllable from '../components/Syllable.svelte';
  import TopBar from '../components/TopBar.svelte';

  let { lesson }: { lesson: Lesson } = $props();
  const { prev, next } = $derived(neighbours(lesson));

  onMount(() => preload(audioTexts(lesson)));
</script>

<main class="page">
  <TopBar title={lesson.title} />

  <div class="syllables">
    {#each lesson.syllables as s (s)}
      <button onclick={() => play(s)} aria-label="Écouter {s}"><Syllable text={s} /></button>
    {/each}
  </div>

  <div class="exercises">
    {#each exercisesFor(lesson) as e (e.id)}
      <a class="exercise {e.id}" href={href('lecon', lesson.id, e.id)}>
        <span class="icon"><ExerciseIcon id={e.id} size={44} /></span>
        {e.label}
      </a>
    {/each}
  </div>

  <nav class="nav">
    {#if prev}<a class="btn" href={href('lecon', prev.id)}><ChevronLeft size={24} /> {prev.title}</a>{/if}
    {#if next}<a class="btn next" href={href('lecon', next.id)}>{next.title} <ChevronRight size={24} /></a>{/if}
  </nav>
</main>

<style>
  .syllables {
    display: flex;
    flex-wrap: wrap;
    justify-content: center;
    gap: 6px 20px;
    margin: 8px 0 28px;
  }
  .syllables button {
    border: 0;
    background: none;
    padding: 0 6px;
    font-size: 64px;
    font-weight: 700;
    border-radius: 12px;
  }
  .syllables button:active {
    background: var(--surface-2);
  }
  .exercises {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(200px, 1fr));
    gap: 16px;
  }
  .exercise {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 12px;
    padding: 24px 12px;
    border: 2px solid var(--line);
    border-radius: var(--radius);
    background: var(--surface);
    box-shadow: var(--shadow);
    font-size: 26px;
    font-weight: 700;
    text-decoration: none;
    transition: transform 0.1s;
  }
  .exercise:active {
    transform: scale(0.97);
  }
  .icon {
    display: grid;
    place-items: center;
    width: 84px;
    height: 84px;
    border-radius: 50%;
    background: var(--accent-soft);
    color: var(--accent);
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
</style>
