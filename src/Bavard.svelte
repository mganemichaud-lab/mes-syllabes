<script lang="ts">
  // Tableau bavard: the whole site on one screen. Pick a grid in the menu, tap a box
  // to hear it, or start the défi. The grid's lesson is kept in the URL (#m, #ou…)
  // so a teacher can share a link to one grid.
  import Ear from '@lucide/svelte/icons/ear';
  import Headphones from '@lucide/svelte/icons/headphones';
  import Hourglass from '@lucide/svelte/icons/hourglass';
  import RotateCcw from '@lucide/svelte/icons/rotate-ccw';
  import Shuffle from '@lucide/svelte/icons/shuffle';
  import Trophy from '@lucide/svelte/icons/trophy';
  import { onDestroy } from 'svelte';
  import { chime, preload } from './lib/audio';
  import { gridFor, instructions, lessonById, lessonsIn, sections, syllableLessons, type Lesson } from './lib/data';
  import { shuffle } from './lib/random';
  import Instruction from './components/Instruction.svelte';
  import SpeakButton from './components/SpeakButton.svelte';
  import Syllable from './components/Syllable.svelte';
  import TalkingGrid from './components/TalkingGrid.svelte';
  import type { Result } from './components/types';

  const menu = sections
    .map((s) => ({ ...s, lessons: lessonsIn(s.id).filter((l) => syllableLessons.includes(l)) }))
    .filter((s) => s.lessons.length);
  const label = (l: Lesson) => (l.id === 'voyelles' ? 'a i o u' : l.letters.join(' '));

  const fromHash = lessonById(location.hash.slice(1));
  // raw: lessons are compared by identity (gridFor, the menu), so no proxy.
  let lesson = $state.raw(fromHash && syllableLessons.includes(fromHash) ? fromHash : syllableLessons[0]);
  let cells = $state<string[]>([]);
  let defi = $state(false);
  let run = $state(0);
  let results = $state<Result[]>();
  choose(lesson);

  function choose(l: Lesson) {
    lesson = l;
    cells = gridFor(l);
    results = undefined;
    run++;
    history.replaceState(null, '', `#${l.id}`);
    preload([...cells, instructions.grille, instructions.defi]);
  }

  function setMode(d: boolean) {
    defi = d;
    results = undefined;
    run++;
  }

  // Minuteur: the teacher sets a few minutes; when time is up the grid locks.
  const MINUTES = [2, 5, 10, 15];
  let timerOpen = $state(false);
  let remaining = $state<number>();
  let timeUp = $state(false);
  let interval: ReturnType<typeof setInterval> | undefined;
  onDestroy(() => clearInterval(interval));

  function startTimer(minutes: number) {
    clearInterval(interval);
    timerOpen = false;
    timeUp = false;
    remaining = minutes * 60;
    interval = setInterval(() => {
      remaining = remaining! - 1;
      if (remaining > 0) return;
      clearInterval(interval);
      remaining = undefined;
      timeUp = true;
      chime(false);
    }, 1000);
  }

  function stopTimer() {
    clearInterval(interval);
    remaining = undefined;
    timerOpen = false;
  }

  const clock = (s: number) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
  const right = $derived(results?.filter((r) => r.ok).length ?? 0);
  const missed = $derived([...new Map((results ?? []).filter((r) => !r.ok).map((r) => [r.label, r])).values()]);
</script>

<div class="app">
  <header class="head">
    <h1>
      <Syllable text="Mes" /> <Syllable text="syl" /><Syllable text="la" /><Syllable text="bes" />
      <span class="sub">tableau bavard</span>
    </h1>
    <p class="tip"><Headphones size={20} /> Casque conseillé</p>
    <select class="picker" aria-label="Grille" value={lesson.id} onchange={(e) => choose(lessonById(e.currentTarget.value)!)}>
      {#each menu as section (section.id)}
        <optgroup label={section.title}>
          {#each section.lessons as l (l.id)}<option value={l.id}>{label(l)} — {l.title}</option>{/each}
        </optgroup>
      {/each}
    </select>
  </header>

  <section class="board">
    <div class="intro">
      <h2>{lesson.title}</h2>
      <Instruction text={defi ? instructions.defi : instructions.grille} />
    </div>

    <div class="area">
      {#key run}
        <TalkingGrid {cells} {defi} locked={timeUp} onfinish={(r) => (results = r)} />
      {/key}

      {#if results}
        <div class="overlay">
          <div class="card">
            <p class="score"><strong>{right}</strong> / {results.length}</p>
            <h3>{right === results.length ? 'Parfait !' : 'Bravo !'}</h3>
            {#if missed.length}
              <p class="muted">À revoir</p>
              <ul class="missed">
                {#each missed as r (r.label)}<li><Syllable text={r.label} /> <SpeakButton onplay={r.play} size="sm" /></li>{/each}
              </ul>
            {/if}
            <div class="row">
              <button class="btn primary" onclick={() => setMode(true)}><RotateCcw size={22} /> Recommencer</button>
              <button class="btn" onclick={() => setMode(false)}><Ear size={22} /> Écouter</button>
            </div>
          </div>
        </div>
      {/if}

      {#if timeUp}
        <div class="overlay">
          <div class="card">
            <Hourglass size={56} />
            <h3>Le temps est écoulé !</h3>
            <button class="btn primary" onclick={() => (timeUp = false)}>Continuer</button>
          </div>
        </div>
      {/if}
    </div>

    <div class="toolbar">
      <div class="modes" role="group" aria-label="Mode">
        <button class="mode" class:on={!defi} aria-pressed={!defi} onclick={() => setMode(false)}><Ear size={24} /> Écouter</button>
        <button class="mode" class:on={defi} aria-pressed={defi} onclick={() => setMode(true)}><Trophy size={24} /> Défi</button>
      </div>
      {#if !defi}
        <button class="tool" onclick={() => (cells = shuffle(cells))}><Shuffle size={24} /> Mélanger</button>
      {/if}
      <div class="timer">
        <button class="tool" class:running={remaining !== undefined} onclick={() => (timerOpen = !timerOpen)} aria-expanded={timerOpen}>
          <Hourglass size={24} />
          {remaining !== undefined ? clock(remaining) : 'Minuteur'}
        </button>
        {#if timerOpen}
          <div class="pop">
            {#each MINUTES as m (m)}<button class="opt" onclick={() => startTimer(m)}>{m} min</button>{/each}
            {#if remaining !== undefined}<button class="opt stop" onclick={stopTimer}>Arrêter</button>{/if}
          </div>
        {/if}
      </div>
    </div>
  </section>

  <nav class="menu" aria-label="Grilles">
    <h2>Grilles</h2>
    {#each menu as section (section.id)}
      <h3>{section.title}</h3>
      <div class="items">
        {#each section.lessons as l (l.id)}
          <button class="item" class:on={l === lesson} aria-current={l === lesson} title={l.title} onclick={() => choose(l)}>
            <Syllable text={label(l)} />
          </button>
        {/each}
      </div>
    {/each}
    <a class="back" href="./">Mes syllabes : version complète</a>
  </nav>
</div>

<style>
  .app {
    display: grid;
    grid-template-columns: 1fr 280px;
    grid-template-rows: auto 1fr;
    grid-template-areas: 'head menu' 'board menu';
    gap: 0 20px;
    max-width: 1400px;
    min-height: 100vh;
    margin: 0 auto;
    padding: 0 20px;
  }
  .head {
    grid-area: head;
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 8px 20px;
    padding: 16px 0 8px;
  }
  h1 {
    margin: 0;
    font-size: 40px;
    line-height: 1.1;
  }
  .sub {
    margin-left: 6px;
    font-size: 24px;
    color: var(--muted);
  }
  .tip {
    display: flex;
    align-items: center;
    gap: 6px;
    margin: 0 0 0 auto;
    color: var(--muted);
  }
  .picker {
    display: none;
  }
  .board {
    grid-area: board;
    display: flex;
    flex-direction: column;
    min-width: 0;
    padding: 20px;
    margin-bottom: 20px;
    border-radius: var(--radius);
    background: var(--surface-2);
  }
  .intro {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: space-between;
    gap: 0 16px;
    margin-bottom: 16px;
  }
  .intro h2 {
    margin: 0;
    font-size: 26px;
  }
  .intro :global(.instruction) {
    margin: 0;
  }
  .area {
    position: relative;
    flex: 1;
  }
  .overlay {
    position: absolute;
    inset: -8px;
    display: grid;
    place-items: center;
    border-radius: var(--radius);
    background: rgb(238 235 227 / 85%);
  }
  .card {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 8px;
    max-width: 90%;
    padding: 28px 32px;
    border-radius: var(--radius);
    background: var(--surface);
    box-shadow: var(--shadow);
    text-align: center;
  }
  .card h3 {
    margin: 0 0 8px;
    font-size: 30px;
  }
  .score {
    margin: 0;
    font-size: 32px;
    color: var(--muted);
  }
  .score strong {
    font-size: 72px;
    color: var(--ok);
  }
  .muted {
    margin: 0;
    color: var(--muted);
    font-weight: 700;
  }
  .missed {
    display: flex;
    flex-wrap: wrap;
    justify-content: center;
    gap: 10px;
    margin: 0 0 8px;
    padding: 0;
    list-style: none;
  }
  .missed li {
    display: flex;
    align-items: center;
    gap: 8px;
    padding: 6px 8px 6px 16px;
    border: 2px solid var(--line);
    border-radius: var(--radius);
    font-size: 32px;
    font-weight: 700;
  }
  .row {
    display: flex;
    flex-wrap: wrap;
    justify-content: center;
    gap: 12px;
    margin-top: 8px;
  }
  .toolbar {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: center;
    gap: 12px;
    margin-top: 20px;
  }
  .modes {
    display: flex;
    padding: 4px;
    border-radius: 999px;
    background: var(--surface);
  }
  .mode,
  .tool {
    display: flex;
    align-items: center;
    gap: 8px;
    min-height: 52px;
    padding: 0 20px;
    border: 0;
    border-radius: 999px;
    background: none;
    font-weight: 700;
    color: var(--muted);
  }
  .mode.on {
    background: var(--accent);
    color: var(--accent-ink);
  }
  .tool {
    border: 2px solid var(--line);
    background: var(--surface);
    color: var(--ink);
  }
  .tool.running {
    border-color: var(--accent);
    color: var(--accent);
    font-variant-numeric: tabular-nums;
  }
  .timer {
    position: relative;
  }
  .pop {
    position: absolute;
    bottom: calc(100% + 8px);
    left: 50%;
    z-index: 2;
    display: flex;
    gap: 6px;
    padding: 8px;
    border-radius: var(--radius);
    background: var(--surface);
    box-shadow: 0 8px 30px rgb(29 36 48 / 18%);
    transform: translateX(-50%);
  }
  .opt {
    min-height: 48px;
    padding: 0 14px;
    border: 2px solid var(--line);
    border-radius: 12px;
    background: var(--surface);
    font-weight: 700;
    white-space: nowrap;
  }
  .opt.stop {
    color: var(--bad);
  }
  .menu {
    grid-area: menu;
    position: sticky;
    top: 0;
    align-self: start;
    max-height: 100vh;
    overflow-y: auto;
    padding: 16px 0 20px;
  }
  .menu h2 {
    margin: 0 0 4px;
    font-size: 26px;
  }
  .menu h3 {
    margin: 16px 0 8px;
    font-size: 17px;
    color: var(--muted);
  }
  .items {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(76px, 1fr));
    gap: 8px;
  }
  .item {
    min-height: 52px;
    padding: 4px 6px;
    border: 2px solid var(--line);
    border-radius: 14px;
    background: var(--surface);
    font-size: 22px;
    font-weight: 700;
    line-height: 1.1;
  }
  .item.on {
    border-color: var(--accent);
    background: var(--accent-soft);
    box-shadow: inset 0 0 0 2px var(--accent);
  }
  .back {
    display: block;
    margin-top: 24px;
    color: var(--muted);
    font-size: 17px;
  }
  /* iPad and small laptops: a narrower menu so the whole board fits on screen. */
  @media (min-width: 701px) and (max-width: 1100px) {
    .app {
      grid-template-columns: 1fr 220px;
      gap: 0 16px;
      padding: 0 16px;
    }
    h1 {
      font-size: 32px;
    }
    .tip {
      display: none;
    }
    .board {
      padding: 14px;
    }
    .board :global(.grid) {
      grid-template-columns: repeat(auto-fill, minmax(92px, 1fr));
      gap: 10px;
    }
    .board :global(.cell) {
      min-height: 84px;
      font-size: 36px;
    }
    .items {
      grid-template-columns: repeat(auto-fill, minmax(62px, 1fr));
      gap: 6px;
    }
    .item {
      font-size: 19px;
    }
  }
  /* Phones: the menu becomes a drop-down list at the top. */
  @media (max-width: 700px) {
    .app {
      grid-template-columns: 1fr;
      grid-template-areas: 'head' 'board';
      padding: 0 12px;
    }
    .menu {
      display: none;
    }
    h1 {
      font-size: 30px;
    }
    .sub {
      font-size: 18px;
    }
    .tip {
      display: none;
    }
    .picker {
      display: block;
      width: 100%;
      min-height: 52px;
      padding: 0 12px;
      border: 2px solid var(--line);
      border-radius: 14px;
      background: var(--surface);
      font: inherit;
      font-weight: 700;
    }
    .board {
      padding: 12px;
    }
    /* The grid scrolls; the buttons stay at hand. */
    .toolbar {
      position: sticky;
      bottom: 0;
      z-index: 1;
      margin: 12px -12px -12px;
      padding: 10px 12px calc(10px + env(safe-area-inset-bottom));
      border-radius: 0 0 var(--radius) var(--radius);
      background: var(--surface-2);
    }
    .mode,
    .tool {
      padding: 0 14px;
    }
  }
</style>
