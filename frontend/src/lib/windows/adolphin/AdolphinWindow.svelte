<script lang="ts">
	import { toast } from '$lib/dashboard/stores/toast';
	import type { WindowBuilder } from '$lib/window/window_builder.svelte';
	import { window_manager } from '$lib/window/window_manager.svelte';
	import StorageHeader from '../../../routes/dashboard/v2/storage/(components)/StorageHeader.svelte';

	type Props = {
		terminal_index: string;
		window: WindowBuilder;
	};

	let { terminal_index, window }: Props = $props();
</script>

{#if window}
	<div class="text-white">
		<StorageHeader />

		<button class="" onclick={() => {}}> Change </button>
	</div>
{/if}
