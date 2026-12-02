<script lang="ts">
  import ChevronRight from '@lucide/svelte/icons/chevron-right';
  import Mic from '@lucide/svelte/icons/mic';
  import Play from '@lucide/svelte/icons/play';
  import Square from '@lucide/svelte/icons/square';
  import { onDestroy, onMount } from 'svelte';
  import { play, stop } from '../../lib/audio';
  import { instructions } from '../../lib/data';
  import { wait } from '../../lib/random';
  import { playBlob, startRecording } from '../../lib/recorder';
  import Fusion from '../Fusion.svelte';
  import Instruction from '../Instruction.svelte';
  import SpeakButton from '../SpeakButton.svelte';
  import type { RoundProps } from '../types';

  let { target, onnext }: RoundProps = $props();

  const MAX_MS = 3000;
  let recording = $state<{ stop: () => Promise<Blob> }>();
  let voice = $state<Blob>();
  let error = $state('');
  let timer: ReturnType<typeof setTimeout>;

  onMount(() => {
    play(target);
  });
  onDestroy(() => {
    clearTimeout(timer);
    recording?.stop();
  });

  async function toggle() {
    if (recording) return finish();
    stop();
    error = '';
    try {
      recording = await startRecording();
      timer = setTimeout(finish, MAX_MS);
    } catch {
      error = 'Le micro ne marche pas. Demande de l’aide à ton enseignant.';
    }
  }

  async function finish() {
    clearTimeout(timer);
    const r = recording;
    recording = undefined;
    if (r) voice = await r.stop();
  }

  async function compare() {
    if (!voice) return;
    await play(target);
    await wait(400);
    await playBlob(voice);
  }
</script>

<Instruction text={instructions.dire} />
<div class="target"><Fusion syllable={target} /></div>

<div class="steps">
  <div class="step">
    <SpeakButton text={target} size="lg" label="Écouter le modèle" />
    <span>1. Écoute</span>
  </div>
  <div class="step">
    <button class="rec" class:on={!!recording} onclick={toggle} aria-label={recording ? 'Arrêter' : 'Enregistrer'}>
      {#if recording}<Square size={44} fill="currentColor" />{:else}<Mic size={52} />{/if}
    </button>
    <span>2. {recording ? 'Je parle…' : 'Enregistre'}</span>
  </div>
  <div class="step">
    <button class="cmp" disabled={!voice || !!recording} onclick={compare} aria-label="Comparer">
      <Play size={52} fill="currentColor" />
    </button>
    <span>3. Compare</span>
  </div>
</div>

{#if error}<p class="error" role="alert">{error}</p>{/if}

<div class="row">
  <button class="btn primary" onclick={onnext} disabled={!!recording}>Suivant <ChevronRight size={26} /></button>
</div>

<style>
  .target {
    text-align: center;
    font-size: 120px;
    line-height: 1.1;
    margin-bottom: 24px;
  }
  .steps {
    display: flex;
    justify-content: center;
    gap: 28px;
    flex-wrap: wrap;
  }
  .step {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 10px;
    font-weight: 700;
  }
  .rec,
  .cmp {
    display: grid;
    place-items: center;
    width: 120px;
    height: 120px;
    border: 0;
    border-radius: 50%;
    box-shadow: var(--shadow);
    color: #fff;
  }
  .rec {
    background: var(--vowel);
  }
  .rec.on {
    animation: rec 1s ease-in-out infinite alternate;
  }
  .cmp {
    background: var(--consonant);
  }
  .cmp:disabled {
    opacity: 0.35;
    cursor: default;
  }
  @keyframes rec {
    to {
      box-shadow: 0 0 0 16px rgb(208 52 44 / 20%);
    }
  }
  .error {
    text-align: center;
    color: var(--bad);
    font-weight: 700;
  }
  .row {
    display: flex;
    justify-content: center;
    margin-top: 32px;
  }
</style>
