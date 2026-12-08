<script lang="ts">
	import type { V2StorageRecord } from '$lib/api/requests/storage';
	import storage_service from '../storage/storage_service.svelte';

	type Props = {
		storage_records: V2StorageRecord[] | undefined;
	};

	let { storage_records }: Props = $props();

	let folders: number = $derived(
		storage_records?.filter((item) => item.file_type === 'folder').length ?? 0
	);

	let files: number = $derived(
		storage_records?.filter((item) => item.file_type !== 'folder').length ?? 0
	);

	let totalSize: number = $derived(
		storage_records
			?.filter((item) => item.file_type !== 'folder')
			.reduce((acc, item) => acc + (Number(item.file_size) || 0), 0) ?? 0
	);
</script>

<div
	class="rounded-tr-md h-8 border-t border-r flex items-center gap-1 px-2 border-neutral-700 bg-neutral-900 absolute bottom-0 left-0 text-sm"
>
	{#if folders > 0}
		<p>{folders} {folders === 1 ? 'folder' : 'folders'}</p>
	{/if}
	{#if folders > 0 && (files > 0 || totalSize > 0)}
		<span>,</span>
	{/if}
	{#if files > 0}
		<p>{files} {files === 1 ? 'file' : 'files'}</p>
	{/if}

	{#if totalSize > 0}
		<p>({storage_service.formatBytes(totalSize, 1)})</p>
	{/if}
</div>
