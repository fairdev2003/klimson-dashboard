<script lang="ts">
	import { toast } from '$lib/dashboard/stores/toast';
	import type { WindowBuilder } from '$lib/window/window_builder.svelte';
	import { window_manager } from '$lib/window/window_manager.svelte';
	import Icon from '@iconify/svelte';
	import StorageHeader from '../../../routes/dashboard/v2/storage/(components)/StorageHeader.svelte';

	type Props = {
		terminal_index: string;
		window: WindowBuilder;
	};

	let { terminal_index, window }: Props = $props();
</script>

{#if window}
	<div class="text-white h-full flex flex-col">
		<StorageHeader />

		<div class="w-full h-full flex justify-center items-center">
			<Icon icon="lucide-lab:mustache" width="350" height="350" class="text-neutral-400/50" />
		</div>
	</div>
{/if}
