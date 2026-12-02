<script lang="ts">
  import SpeakButton from './SpeakButton.svelte';

  let { text }: { text: string } = $props();
</script>

<p class="instruction">
  <SpeakButton {text} size="sm" label="Écouter la consigne" />
  <span>{text}</span>
</p>

<style>
  .instruction {
    display: flex;
    align-items: center;
    gap: 14px;
    margin: 8px 0 24px;
    font-size: 22px;
    font-weight: 700;
  }
</style>
