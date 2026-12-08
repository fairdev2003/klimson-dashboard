<script lang="ts">
	import storage_service from '../storage/storage_service.svelte';
	import StorageRecord from './StorageRecord.svelte';
	import RecordContextMenu from './RecordContextMenu.svelte';
	import StorageSearchBox from './StorageSearchBox.svelte';
	import StorageContextMenu from './StorageContextMenu.svelte';
	import KDEModal from './KDEModal.svelte';
	import StorageCounter from './StorageCounter.svelte';

	let { storage_records, path } = $props();

	$effect(() => {
		storage_service.storage_state.storage_records = storage_records;
	});

	$effect(() => {
		storage_service.storage_state.storage_path = '/' + path;
	});

	let opened = $state(true);
</script>

<RecordContextMenu {path} />
<StorageContextMenu {path} />

<div
	class="col-span-15 relative w-full"
	onclick={() => {
		storage_service.storage_state.SetSelectedRecord(-1);
	}}
	oncontextmenu={(e) => {
		e.preventDefault();
		storage_service.onContextMenuStorage(e, storage_records);
	}}
>
	<StorageSearchBox />
	<div class="flex gap-4 p-4 flex-wrap">
		{#if !storage_records}
			<p class="text-sm text-neutral-400">Loading...</p>
		{:else}
			{#each storage_service.storage_state.storage_records as storage_record}
				<StorageRecord {storage_record} />
			{/each}
		{/if}

		{#if storage_records.length === 0}
			<p class="w-full text-center text-neutral-400">No results</p>
		{/if}
	</div>
	<StorageCounter {storage_records} />
</div>
