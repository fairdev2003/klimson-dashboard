<script lang="ts">
	import type { Snippet } from 'svelte';

	type Props = {
		children?: Snippet;
	};

	const { children }: Props = $props();
</script>

<div class="border overflow-hidden relative border-neutral-800 rounded-md h-full p-5">
	{@render children?.()}

	<div
		class="bg-blue-500 h-10 flex items-center w-auto px-11 text-sm absolute bottom-9 -right-11 -rotate-45"
	>
		<p class="font-bold">SANDBOX MODE</p>
	</div>
</div>
