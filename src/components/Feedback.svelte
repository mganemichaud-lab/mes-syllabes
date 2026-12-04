<script lang="ts">
  import Check from '@lucide/svelte/icons/check';
  import ChevronRight from '@lucide/svelte/icons/chevron-right';
  import SpeakButton from './SpeakButton.svelte';
  import Syllable from './Syllable.svelte';
  import type { Result } from './types';

  let { result, onnext }: { result: Result; onnext: () => void } = $props();
  let button = $state<HTMLButtonElement>();

  $effect(() => {
    button?.focus();
  });
</script>

<div class="feedback" class:ok={result.ok} role="status">
  <div class="inner">
    {#if result.ok}
      <span class="badge"><Check size={34} strokeWidth={3} /></span>
      <strong>Bravo !</strong>
      {#if result.hint}<span class="hint">{result.hint}</span>{/if}
    {:else}
      <div class="answer">
        <span class="label">La bonne réponse :</span>
        <span class="syl"><Syllable text={result.label} /></span>
        <SpeakButton onplay={result.play} size="sm" />
        {#if result.hint}<span class="hint">{result.hint}</span>{/if}
      </div>
    {/if}
    <button class="btn primary" bind:this={button} onclick={onnext}>
      Suivant <ChevronRight size={26} />
    </button>
  </div>
</div>

<style>
  .feedback {
    position: fixed;
    inset: auto 0 0;
    padding: 16px 20px calc(16px + env(safe-area-inset-bottom));
    background: var(--bad-soft);
    border-top: 3px solid var(--bad);
    animation: up 0.2s ease-out;
    z-index: 10;
  }
  .feedback.ok {
    background: var(--ok-soft);
    border-color: var(--ok);
  }
  .inner {
    max-width: 920px;
    margin: 0 auto;
    display: flex;
    align-items: center;
    gap: 16px;
    flex-wrap: wrap;
  }
  .badge {
    display: grid;
    place-items: center;
    width: 52px;
    height: 52px;
    border-radius: 50%;
    background: var(--ok);
    color: #fff;
  }
  strong {
    font-size: 28px;
    color: var(--ok);
  }
  .answer {
    display: flex;
    align-items: center;
    gap: 12px;
    flex-wrap: wrap;
  }
  .label {
    font-weight: 700;
    color: var(--bad);
  }
  .syl {
    font-size: 40px;
    font-weight: 700;
    line-height: 1;
  }
  .hint {
    width: 100%;
    font-weight: 700;
  }
  .btn {
    margin-left: auto;
  }
  @keyframes up {
    from {
      transform: translateY(100%);
    }
  }
</style>
