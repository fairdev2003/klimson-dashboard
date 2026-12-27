<script lang="ts">
	import type { WindowBuilder } from '$lib/window/window_builder.svelte';
	import Icon from '@iconify/svelte';
	import { randomIndex } from '../apps';

	type Props = {
		terminal_index: string;
		window: WindowBuilder;
	};

	let { terminal_index, window }: Props = $props();
	const index = randomIndex();
</script>

<div class="text-white h-full flex flex-col gap-3 p-3">
	<div class="w-full flex-1 flex flex-col justify-center items-center gap-2">
		<Icon icon="lucide-lab:mustache" width="350" height="350" class="text-neutral-400/50" />
	</div>

	<div class="flex justify-end"></div>
</div>
