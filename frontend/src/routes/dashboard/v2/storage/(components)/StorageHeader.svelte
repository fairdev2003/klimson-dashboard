<script lang="ts">
	import Icon from '@iconify/svelte';
	import storage_service from '../storage/storage_service.svelte';
	import { goto, invalidateAll } from '$app/navigation';
	import { onMount } from 'svelte';
	import { debug } from '$lib/terminal/logic';
	import { console_service } from '$lib/components/dashboard/dev/console/console_service.svelte';
	import { api } from '$lib/api/api';

	type Props = {
		path: string;
	};
	let { path }: Props = $props();

	let segments: string[] = $derived((path ?? '').split('/').filter(Boolean));

	function navigateToSegment(index: number) {
		const target = segments.slice(0, index + 1).join('/');
		goto(`/dashboard/v2/storage/${target}`);
	}

	function navigateToRoot() {
		goto('/dashboard/v2/storage/');
	}

	onMount(() => {
		debug.log('Header path: ', storage_service.storage_state.storage_path);
	});
</script>

<div class="row-span-1 grid grid-cols-20 border-b border-neutral-800 bg-neutral-900">
	<div class="col-span-2 flex items-center px-2">
		<button
			type="button"
			class="w-9 h-9 flex justify-center rounded-md items-center border border-neutral-900 hover:border-blue-500"
			onclick={() => window.history.back()}
		>
			<Icon icon="akar-icons:chevron-left" />
		</button>
		<button
			type="button"
			class="w-9 h-9 flex justify-center rounded-md items-center border border-neutral-900 hover:border-blue-500"
			onclick={() => window.history.forward()}
		>
			<Icon icon="akar-icons:chevron-right" />
		</button>
	</div>

	<div class="col-span-15 flex gap-1 cursor-text items-center bg-neutral-800 m-1.5 rounded-md px-3">
		{#if storage_service.search.searchState.opened && storage_service.search.searchState.query}
			<div class="text-sm flex gap-1">
				<p>Search results for '{storage_service.search.searchState.query}'</p>
				{#if storage_service.search.searchState.scope === 'here'}
					<div class="flex gap-1">
						<p>in</p>
						<span class="text-blue-500">
							{path}
						</span>
					</div>
				{/if}
			</div>
		{:else}
			<div class="flex items-center gap-1">
				<button
					type="button"
					class="border border-neutral-800 hover:border-blue-700 hover:bg-blue-700/20 rounded-md px-2 py-1 text-sm"
					onclick={navigateToRoot}
				>
					/
				</button>

				{#each segments as segment, index}
					<span class="text-neutral-500">/</span>
					<button
						type="button"
						class="border border-neutral-800 hover:border-blue-700 hover:bg-blue-700/20 rounded-md px-2 py-1 text-sm"
						onclick={() => navigateToSegment(index)}
					>
						{segment}
					</button>
				{/each}
			</div>
		{/if}
	</div>

	<div class="col-span-3 flex gap-1 items-center justify-end px-1">
		<button
			onclick={async () => {
				const file = await storage_service.PickFileFromDialog();

				if (!file) {
					debug.log('Cancelled file choose');
					return;
				}

				try {
					const response = await api.storage_v2.SendFile(file, path);
					await invalidateAll();
					debug.log(response.data.message ?? `File sent: ${file.name}`);
				} catch (error) {
					debug.error(error);
				}
			}}
			type="button"
			class="h-9 px-2 flex gap-1 justify-center rounded-md items-center border border-neutral-900 hover:border-blue-500"
		>
			<Icon icon="ant-design:upload-outlined" />
			<p class="text-sm">Upload</p>
		</button>
		<button
			onclick={() => {
				if (storage_service.search.searchState.opened) {
					storage_service.search.closeSearch();
					return;
				}
				storage_service.search.searchState.opened = true;
			}}
			type="button"
			class:bg-neutral-800={storage_service.search.searchState.opened}
			class="w-9 h-9 flex justify-center rounded-md items-center border border-neutral-900 hover:border-blue-500"
		>
			<Icon icon="ant-design:search-outlined" />
		</button>
		<button
			type="button"
			class="w-9 h-9 flex gap-1 justify-center rounded-md items-center border border-neutral-900 hover:border-blue-500"
		>
			<Icon icon="charm:menu-hamburger" />
		</button>
	</div>
</div>
