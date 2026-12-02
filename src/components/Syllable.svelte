<script lang="ts">
  import { graphemes, isVowelGroup } from '../lib/graphemes.js';

  let { text, colored = true }: { text: string; colored?: boolean } = $props();

  // Each sound gets one colour: "ch" blue, "ou" red, so "chou" reads as two sounds.
  const cls = (g: string) => (!colored || !/\p{L}/u.test(g) ? '' : isVowelGroup(g) ? 'v' : 'c');
</script>

<span class="syl" lang="fr">{#each graphemes(text) as g, i (i)}<span class={cls(g)}>{g}</span>{/each}</span>

<style>
  .syl {
    white-space: nowrap;
  }
  .v {
    color: var(--vowel);
  }
  .c {
    color: var(--consonant);
  }
</style>
