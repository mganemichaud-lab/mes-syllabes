<script lang="ts">
  import { isVowel } from '../lib/data';

  let { text, colored = true }: { text: string; colored?: boolean } = $props();
</script>

<span class="syl" lang="fr">{#each [...text] as ch, i (i)}<span class={colored ? (isVowel(ch) ? 'v' : 'c') : ''}>{ch}</span>{/each}</span>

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
