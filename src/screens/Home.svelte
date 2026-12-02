<script lang="ts">
  import GraduationCap from '@lucide/svelte/icons/graduation-cap';
  import { lessons } from '../lib/data';
  import { href } from '../lib/router.svelte';
  import Syllable from '../components/Syllable.svelte';
</script>

<main class="page">
  <header class="hero">
    <h1><Syllable text="Mes" /> <Syllable text="syl" /><Syllable text="la" /><Syllable text="bes" /></h1>
    <p>Choisis une leçon.</p>
  </header>

  <ol class="lessons">
    {#each lessons as lesson, i (lesson.id)}
      <li>
        <a class="card" href={href('lecon', lesson.id)}>
          <span class="num">{i + 1}</span>
          <span class="letter">
            {#if lesson.id === 'voyelles'}<Syllable text="aiou" />{:else}<Syllable text={lesson.letters.join(' ')} />{/if}
          </span>
          <span class="sample">{lesson.syllables.slice(0, 3).join(' · ')}</span>
        </a>
      </li>
    {/each}
  </ol>

  <footer>
    <a class="btn" href={href('enseignant')}><GraduationCap size={24} /> Espace enseignant</a>
  </footer>
</main>

<style>
  .hero {
    padding: 40px 0 16px;
    text-align: center;
  }
  h1 {
    margin: 0;
    font-size: 64px;
    line-height: 1.1;
  }
  .hero p {
    margin: 8px 0 0;
    font-size: 24px;
    color: var(--muted);
  }
  .lessons {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(190px, 1fr));
    gap: 16px;
    padding: 0;
    list-style: none;
  }
  .card {
    position: relative;
    display: flex;
    flex-direction: column;
    align-items: center;
    padding: 28px 12px 18px;
    border: 2px solid var(--line);
    border-radius: var(--radius);
    background: var(--surface);
    box-shadow: var(--shadow);
    text-decoration: none;
    transition: transform 0.1s;
  }
  .card:active {
    transform: scale(0.97);
  }
  .num {
    position: absolute;
    top: 10px;
    left: 14px;
    font-size: 18px;
    font-weight: 700;
    color: var(--muted);
  }
  .letter {
    font-size: 64px;
    font-weight: 700;
    line-height: 1.1;
  }
  .sample {
    color: var(--muted);
  }
  footer {
    display: flex;
    justify-content: center;
    margin-top: 40px;
  }
</style>
