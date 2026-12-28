<script lang="ts">
	import type { AdolphinBottomBarProps } from '../helpers/adolphin.types';

	let { accept }: AdolphinBottomBarProps = $props();
</script>

<div
	class="h-2/13 w-full items-start flex flex-wrap gap-1 text-white bg-neutral-900 border-t border-neutral-700"
>
	<div class="flex flex-wrap gap-1">
		{#each accept as a, i}
			<p class:text-blue-500={i % 2 == 0}>{a}</p>
		{/each}
	</div>
</div>
