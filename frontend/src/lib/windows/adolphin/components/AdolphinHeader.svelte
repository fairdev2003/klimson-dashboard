<script lang="ts">
	import type { AdolphinHeaderProps } from '../helpers/adolphin.types';

	let { index }: AdolphinHeaderProps = $props();
</script>

<div class="h-2/13 p-1 flex gap-1 bg-neutral-900 border-b border-neutral-700">{index}</div>
