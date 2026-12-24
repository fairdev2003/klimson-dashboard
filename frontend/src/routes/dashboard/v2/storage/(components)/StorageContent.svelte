<script lang="ts">
	import storage_service from '../storage/storage_service.svelte';
	import StorageRecord from './StorageRecord.svelte';
	import RecordContextMenu from './RecordContextMenu.svelte';
	import StorageSearchBox from './StorageSearchBox.svelte';
	import StorageContextMenu from './StorageContextMenu.svelte';
	import KDEModal from '../../../../../lib/window/KDEModal.svelte';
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

<!-- svelte-ignore a11y_click_events_have_key_events -->
<!-- svelte-ignore a11y_no_static_element_interactions -->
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
			{#if storage_service.search.searchState.query}
				<div class="flex w-full h-full items-center justify-center h-full">
					<p class="text-neutral-400">No results matching the search</p>
				</div>
			{:else}
				<div class="flex w-full items-center h-full justify-center h-full">
					<p class="text-neutral-400">No records in current directory</p>
				</div>
			{/if}
		{/if}
	</div>
	<StorageCounter {storage_records} />
</div>
