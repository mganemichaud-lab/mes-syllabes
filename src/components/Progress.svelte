<script lang="ts">
  import type { Result } from './types';

  let { total, current, results }: { total: number; current: number; results: Result[] } = $props();
</script>

<div class="progress" role="progressbar" aria-valuemin={0} aria-valuemax={total} aria-valuenow={current}>
  {#each { length: total } as _, i (i)}
    <span class:now={i === current} class:ok={results[i]?.ok === true} class:bad={results[i]?.ok === false}></span>
  {/each}
</div>

<style>
  .progress {
    display: flex;
    gap: 6px;
    margin-bottom: 8px;
  }
  span {
    flex: 1;
    height: 10px;
    border-radius: 5px;
    background: var(--surface-2);
  }
  .now {
    background: var(--line);
  }
  .ok {
    background: var(--ok);
  }
  .bad {
    background: var(--bad);
  }
</style>
