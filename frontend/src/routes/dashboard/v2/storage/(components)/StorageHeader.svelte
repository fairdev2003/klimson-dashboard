<script lang="ts">
	import Icon from '@iconify/svelte';
	import storage_service from '../storage/storage_service.svelte';
	import { page } from '$app/state';
	import { goto } from '$app/navigation';
	import { onMount } from 'svelte';
	import { debug } from '$lib/terminal/logic';
	import { console_service } from '$lib/components/dashboard/dev/console/console_service.svelte';

	let pathToggled: boolean = $state(false);

	type Props = {
		path: string;
	};
	let { path }: Props = $props();

	onMount(() => {
		debug.log('Header path: ', storage_service.storage_state.storage_path);
	});
</script>

<div class="row-span-1 grid grid-cols-20 border-b border-neutral-800 bg-neutral-900">
	<div class="col-span-2 flex items-center px-2">
		<button
			class="w-9 h-9 flex justify-center rounded-md items-center hover:bg-neutral-800"
			onclick={() => {
				window.history.back();
			}}
		>
			<Icon icon="akar-icons:chevron-left" />
		</button>
		<button
			class="w-9 h-9 flex justify-center rounded-md items-center hover:bg-neutral-800"
			onclick={() => {
				window.history.forward();
			}}
		>
			<Icon icon="akar-icons:chevron-right" />
		</button>
	</div>
	<div class="col-span-15 flex gap-1 cursor-text items-center bg-neutral-800 m-1.5 rounded-md px-3">
		<!-- svelte-ignore a11y_click_events_have_key_events -->
		<!-- svelte-ignore a11y_no_static_element_interactions -->
		<div class="flex gap-1" onclick={() => {}}>
			{#each path.split('/') as pathName}
				<button
					class="border border-neutral-800 hover:border-blue-700 hover:bg-blue-700/20 rounded-md p-1"
				>
					/{pathName}
				</button>
			{/each}
		</div>
	</div>
	<div class="col-span-3"></div>
</div>
