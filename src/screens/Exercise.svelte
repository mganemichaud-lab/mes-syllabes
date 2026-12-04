<script lang="ts">
  import { onDestroy, onMount } from 'svelte';
  import { chime, preload } from '../lib/audio';
  import { audioTexts, exercises, instructions, type ExerciseId, type Lesson } from '../lib/data';
  import { rounds } from '../lib/random';
  import { releaseMicrophone } from '../lib/recorder';
  import { href } from '../lib/router.svelte';
  import ExerciseIcon from '../components/ExerciseIcon.svelte';
  import Feedback from '../components/Feedback.svelte';
  import Progress from '../components/Progress.svelte';
  import Listen from '../components/rounds/Listen.svelte';
  import Read from '../components/rounds/Read.svelte';
  import Same from '../components/rounds/Same.svelte';
  import Say from '../components/rounds/Say.svelte';
  import Write from '../components/rounds/Write.svelte';
  import Summary from '../components/Summary.svelte';
  import TopBar from '../components/TopBar.svelte';
  import type { Result } from '../components/types';

  let { lesson, type }: { lesson: Lesson; type: Exclude<ExerciseId, 'decouvrir' | 'grille'> } = $props();

  const Round = { ecouter: Listen, lire: Read, ecrire: Write, dire: Say, pareil: Same }[type];
  const scored = type !== 'dire';
  const ROUNDS = 8;
  const label = exercises.find((e) => e.id === type)?.label;

  let targets = $state(rounds(lesson.syllables, scored ? ROUNDS : lesson.syllables.length));
  const total = $derived(targets.length);
  let round = $state(0);
  let results = $state<Result[]>([]);
  let feedback = $state<Result>();
  let timer: ReturnType<typeof setTimeout>;

  onMount(() => preload([...audioTexts(lesson), ...Object.values(instructions)]));
  onDestroy(() => {
    clearTimeout(timer);
    releaseMicrophone();
  });

  function answer(r: Result) {
    results.push(r);
    feedback = r;
    chime(r.ok);
    if (r.ok && !r.hint) timer = setTimeout(next, 1200); // leave time to read a hint
    else timer = setTimeout(r.play, 600);
  }

  function next() {
    clearTimeout(timer);
    if (!scored) results.push({ ok: true, label: targets[round], play: async () => {} });
    feedback = undefined;
    round++;
  }

  function restart(pool = lesson.syllables) {
    const count = !scored ? pool.length : pool === lesson.syllables ? ROUNDS : Math.min(ROUNDS, Math.max(pool.length * 2, 4));
    targets = rounds(pool, count);
    results = [];
    round = 0;
  }
</script>

<main class="page">
  <TopBar back={href('lecon', lesson.id)} title={lesson.title}>
    <span class="kind"><ExerciseIcon id={type} size={26} /> {label}</span>
  </TopBar>

  {#if round < total}
    <Progress {total} current={round} {results} />
    {#key `${round}-${targets[0]}`}
      <Round {lesson} target={targets[round]} {round} locked={!!feedback} onanswer={answer} onnext={next} />
    {/key}
    {#if feedback}<Feedback result={feedback} onnext={next} />{/if}
  {:else}
    <Summary
      {lesson}
      {results}
      {scored}
      onrestart={() => restart()}
      onreview={type === 'pareil' ? undefined : (missed) => restart(missed)}
    />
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
</style>
