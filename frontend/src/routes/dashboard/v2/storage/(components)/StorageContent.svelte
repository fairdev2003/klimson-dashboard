<script lang="ts">
	import { onMount, untrack } from 'svelte';
	import { api } from '$lib/api/api';
	import { debug } from '$lib/terminal/logic';
	import storage_service from '../storage/storage_service.svelte';
	import StorageRecord from './StorageRecord.svelte';
	import type { V2StorageRecord } from '$lib/api/requests/storage';
	import StorageContextMenu from './StorageContextMenu.svelte';

	let { storage_records, path } = $props();

	$effect(() => {
		storage_service.storage_state.storage_records = storage_records;
	});

	$effect(() => {
		storage_service.storage_state.storage_path = '/' + path;
	});
</script>

<StorageContextMenu {path} />

<div
	class="col-span-15 w-full"
	onclick={() => {
		storage_service.storage_state.SetSelectedRecord(-1);
	}}
>
	<div class="flex gap-4 p-4 flex-wrap">
		{#if !storage_records}
			<p class="text-sm text-neutral-400">Loading...</p>
		{:else}
			{#each storage_service.storage_state.storage_records as storage_record}
				<StorageRecord {storage_record} />
			{/each}
		{/if}
	</div>
</div>
