<script lang="ts">
  import BookOpen from '@lucide/svelte/icons/book-open';
  import Ear from '@lucide/svelte/icons/ear';
  import Equal from '@lucide/svelte/icons/equal';
  import Mic from '@lucide/svelte/icons/mic';
  import Pencil from '@lucide/svelte/icons/pencil';
  import Sparkles from '@lucide/svelte/icons/sparkles';
  import type { ExerciseId } from '../lib/data';

  let { id, size = 32 }: { id: ExerciseId; size?: number } = $props();
  const Icon = $derived({ decouvrir: Sparkles, ecouter: Ear, lire: BookOpen, ecrire: Pencil, dire: Mic, pareil: Equal }[id]);
</script>

<Icon {size} strokeWidth={2.2} />
