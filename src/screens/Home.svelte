<script lang="ts">
  import BookOpenText from '@lucide/svelte/icons/book-open-text';
  import GraduationCap from '@lucide/svelte/icons/graduation-cap';
  import LayoutGrid from '@lucide/svelte/icons/layout-grid';
  import { isText, lessons, lessonsIn, sections } from '../lib/data';
  import { href } from '../lib/router.svelte';
  import Syllable from '../components/Syllable.svelte';
</script>

<main class="page">
  <header class="hero">
    <h1><Syllable text="Mes" /> <Syllable text="syl" /><Syllable text="la" /><Syllable text="bes" /></h1>
    <p>Choisis une leçon.</p>
  </header>

  {#each sections as section, s (section.id)}
    <section>
      <h2><span class="part">{s + 1}</span> {section.title}</h2>
      <ol class="lessons">
        {#each lessonsIn(section.id) as lesson (lesson.id)}
          <li>
            <a class="card" class:text={isText(lesson)} href={href('lecon', lesson.id)}>
              <span class="num">{lessons.indexOf(lesson) + 1}</span>
              {#if isText(lesson)}
                <span class="icon"><BookOpenText size={40} /></span>
                <span class="title">{lesson.title}</span>
              {:else}
                <span class="letter" class:long={lesson.letters.join(' ').length > 4}>
                  <Syllable text={lesson.id === 'voyelles' ? 'aiou' : lesson.letters.join(' ')} />
                </span>
                <span class="sample">{lesson.syllables.slice(0, 3).join(' · ')}</span>
              {/if}
            </a>
          </li>
        {/each}
      </ol>
    </section>
  {/each}

  <footer>
    <a class="btn" href="bavard.html"><LayoutGrid size={24} /> Tableau bavard</a>
    <a class="btn" href={href('enseignant')}><GraduationCap size={24} /> Espace enseignant</a>
  </footer>
</main>

<style>
  .hero {
    padding: 40px 0 8px;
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
  section {
    margin-top: 28px;
  }
  h2 {
    display: flex;
    align-items: center;
    gap: 12px;
    margin: 0 0 14px;
    font-size: 24px;
  }
  .part {
    display: grid;
    place-items: center;
    width: 36px;
    height: 36px;
    border-radius: 50%;
    background: var(--ink);
    color: var(--bg);
    font-size: 18px;
  }
  .lessons {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(170px, 1fr));
    gap: 14px;
    margin: 0;
    padding: 0;
    list-style: none;
  }
  .card {
    position: relative;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    height: 100%;
    min-height: 140px;
    padding: 28px 12px 16px;
    border: 2px solid var(--line);
    border-radius: var(--radius);
    background: var(--surface);
    box-shadow: var(--shadow);
    text-align: center;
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
    font-size: 16px;
    font-weight: 700;
    color: var(--muted);
  }
  .letter {
    font-size: 52px;
    font-weight: 700;
    line-height: 1.1;
  }
  .letter.long {
    font-size: 40px;
    padding: 6px 0;
  }
  .sample {
    color: var(--muted);
  }
  .icon {
    color: var(--accent);
  }
  .title {
    font-weight: 700;
    line-height: 1.2;
  }
  footer {
    display: flex;
    flex-wrap: wrap;
    justify-content: center;
    gap: 12px;
    margin-top: 40px;
  }
</style>
