<script lang="ts">
  import Copy from '@lucide/svelte/icons/copy';
  import ExternalLink from '@lucide/svelte/icons/external-link';
  import LayoutGrid from '@lucide/svelte/icons/layout-grid';
  import Presentation from '@lucide/svelte/icons/presentation';
  import QRCode from 'qrcode';
  import { exercisesFor, isText, lessons, lessonsIn, sections, type ExerciseId } from '../lib/data';
  import { absolute, href } from '../lib/router.svelte';
  import ExerciseIcon from '../components/ExerciseIcon.svelte';
  import TopBar from '../components/TopBar.svelte';

  let lessonId = $state(lessons[0].id);
  let exercise = $state<ExerciseId | ''>('');
  const lesson = $derived(lessons.find((l) => l.id === lessonId)!);
  const parts = $derived(exercise ? ['lecon', lessonId, exercise] : ['lecon', lessonId]);
  const link = $derived(absolute(...parts));
  const local = ['localhost', '127.0.0.1', ''].includes(location.hostname);
  let qr = $state('');
  let copied = $state(false);

  $effect(() => {
    QRCode.toDataURL(link, { width: 360, margin: 1 }).then((url) => (qr = url));
  });

  $effect(() => {
    if (exercise && !exercisesFor(lesson).some((e) => e.id === exercise)) exercise = '';
  });

  async function copy() {
    await navigator.clipboard.writeText(link);
    copied = true;
    setTimeout(() => (copied = false), 1500);
  }
</script>

<main class="page">
  <TopBar title="Espace enseignant" />

  <section>
    <h2>1. Leçon</h2>
    {#each sections as section (section.id)}
      <h3>{section.title}</h3>
      <div class="options">
        {#each lessonsIn(section.id) as l (l.id)}
          <button class="opt" class:on={l.id === lessonId} onclick={() => (lessonId = l.id)}>
            {lessons.indexOf(l) + 1}. {l.title}
          </button>
        {/each}
      </div>
    {/each}
  </section>

  {#if !isText(lesson)}
  <section>
    <h2>2. Exercice</h2>
    <div class="options">
      <button class="opt" class:on={!exercise} onclick={() => (exercise = '')}>Page de la leçon</button>
      {#each exercisesFor(lesson) as e (e.id)}
        <button class="opt" class:on={exercise === e.id} onclick={() => (exercise = e.id)}>
          <ExerciseIcon id={e.id} size={22} />
          {e.label}
        </button>
      {/each}
    </div>
  </section>

  {/if}

  <section class="share">
    <div>
      <h2>{isText(lesson) ? '2' : '3'}. Partager avec la classe</h2>
      <p>Les élèves scannent le code avec l’iPad, ou ouvrent le lien.</p>
      <input class="link" readonly value={link} onfocus={(e) => e.currentTarget.select()} aria-label="Lien" />
      <div class="actions">
        <button class="btn primary" onclick={copy}><Copy size={22} /> {copied ? 'Copié !' : 'Copier le lien'}</button>
        <a class="btn" href={href(...parts)}><ExternalLink size={22} /> Ouvrir</a>
        {#if !isText(lesson)}
          <a class="btn" href={href('tableau', lessonId)}><Presentation size={22} /> Mode tableau</a>
          <a class="btn" href="bavard.html#{lessonId}"><LayoutGrid size={22} /> Tableau bavard</a>
        {/if}
      </div>
      {#if local}
        <p class="warn">Le site tourne sur cet ordinateur seulement : le code QR marchera quand le site sera en ligne.</p>
      {/if}
    </div>
    {#if qr}<img src={qr} alt="Code QR du lien" width="240" height="240" />{/if}
  </section>

  <section>
    <h2>Mode tableau : raccourcis clavier</h2>
    <p class="keys">
      <kbd>←</kbd> <kbd>→</kbd> syllabe précédente / suivante · <kbd>Espace</kbd> écouter ·
      <kbd>F</kbd> assembler · <kbd>M</kbd> mot · <kbd>G</kbd> toutes · <kbd>H</kbd> au hasard
    </p>
  </section>
</main>

<style>
  section {
    margin-bottom: 28px;
  }
  h2 {
    margin: 0 0 12px;
    font-size: 22px;
  }
  h3 {
    margin: 14px 0 8px;
    font-size: 17px;
    color: var(--muted);
  }
  .options {
    display: flex;
    flex-wrap: wrap;
    gap: 8px;
  }
  .opt {
    display: inline-flex;
    align-items: center;
    gap: 8px;
    min-height: 48px;
    padding: 0 18px;
    border: 2px solid var(--line);
    border-radius: 999px;
    background: var(--surface);
    font-size: 18px;
    font-weight: 700;
  }
  .opt.on {
    border-color: var(--accent);
    background: var(--accent-soft);
    color: var(--accent);
  }
  .share {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 24px;
    padding: 24px;
    border-radius: var(--radius);
    background: var(--surface);
    box-shadow: var(--shadow);
  }
  .share > div {
    flex: 1 1 320px;
  }
  .share p {
    margin: 0 0 12px;
    color: var(--muted);
  }
  .link {
    width: 100%;
    min-height: 48px;
    padding: 0 14px;
    border: 2px solid var(--line);
    border-radius: 12px;
    background: var(--bg);
    font: inherit;
    font-size: 16px;
  }
  .actions {
    display: flex;
    flex-wrap: wrap;
    gap: 10px;
    margin: 14px 0;
  }
  .warn {
    color: var(--bad) !important;
    font-size: 16px;
  }
  img {
    border-radius: 12px;
  }
  .keys {
    font-size: 18px;
    color: var(--muted);
  }
  kbd {
    padding: 2px 8px;
    border: 2px solid var(--line);
    border-bottom-width: 4px;
    border-radius: 8px;
    background: var(--surface);
    font-family: inherit;
    font-size: 16px;
    color: var(--ink);
  }
</style>
