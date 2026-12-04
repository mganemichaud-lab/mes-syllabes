<script lang="ts">
  import { stop } from './lib/audio';
  import { isExercise, isText, lessonById, syllableLessons, type ExerciseId } from './lib/data';
  import { route } from './lib/router.svelte';
  import Board from './screens/Board.svelte';
  import Discover from './screens/Discover.svelte';
  import Exercise from './screens/Exercise.svelte';
  import Grid from './screens/Grid.svelte';
  import Home from './screens/Home.svelte';
  import LessonScreen from './screens/Lesson.svelte';
  import Reading from './screens/Reading.svelte';
  import Teacher from './screens/Teacher.svelte';

  const p = $derived(route.path);
  const lesson = $derived(lessonById(p[1]));

  $effect(() => {
    void p;
    stop();
    window.scrollTo(0, 0);
  });
</script>

{#key p.join('/')}
  {#if p[0] === 'lecon' && lesson}
    {#if isText(lesson)}
      <Reading {lesson} />
    {:else if p[2] === 'decouvrir'}
      <Discover {lesson} />
    {:else if p[2] === 'grille'}
      <Grid {lesson} />
    {:else if p[2] && isExercise(p[2])}
      <Exercise {lesson} type={p[2] as Exclude<ExerciseId, 'decouvrir' | 'grille'>} />
    {:else}
      <LessonScreen {lesson} />
    {/if}
  {:else if p[0] === 'tableau'}
    <Board lesson={lesson && !isText(lesson) ? lesson : syllableLessons[0]} />
  {:else if p[0] === 'enseignant'}
    <Teacher />
  {:else}
    <Home />
  {/if}
{/key}
