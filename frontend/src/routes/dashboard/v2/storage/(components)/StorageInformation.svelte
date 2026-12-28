<script lang="ts">
	import { get } from 'svelte/store';
	import storage_service from '../storage/storage_service.svelte';
	import { base_url } from '$lib/api/api.store';

	import Icon from '@iconify/svelte';
	import { debug } from '$lib/terminal/logic';
	import FileInfo from './FileInfo.svelte';
	import { getFileLabel } from '$lib/dev/file_labels';
	import { getFileIcon } from '$lib/dev/file_icons';
	import { IMAGE_TYPES } from '$lib/dev/file';

	let record = $derived(storage_service.storage_state.storage_record);

	let fileUrl = $derived(
		record ? `${get(base_url)}/admin/v2/storage/get-file${record.path}/${record.file_name}` : null
	);

	let isImage = $derived(
		record ? IMAGE_TYPES.has(record.file_type.split(';')[0].trim().toLowerCase()) : false
	);

	let iconName = $derived(
		record
			? getFileIcon({
					mimeType: record.file_type,
					isFolder: record.file_type === 'folder',
					fileName: record.file_name
				})
			: 'solar:file-bold'
	);

	let typeLabel = $derived(
		record
			? getFileLabel({
					mimeType: record.file_type,
					isFolder: record.file_type === 'folder',
					fileName: record.file_name
				})
			: ''
	);

	function openFile() {
		if (!fileUrl) return;
		debug.log(`Opening file: ${fileUrl}`);
		window.open(fileUrl, '_blank', 'noopener,noreferrer');
	}
</script>

<div class="col-span-3 flex-col flex gap-2 bg-neutral-900 border-l border-neutral-800 w-full">
	<!-- svelte-ignore a11y_click_events_have_key_events -->
	<!-- svelte-ignore a11y_no_static_element_interactions -->
	<div
		class="p-3 hover:bg-blue-500/40 flex items-center justify-center cursor-pointer transition-colors"
		onclick={openFile}
	>
		{#if record && isImage && fileUrl}
			<img src={fileUrl} alt={record.file_name} class="w-full h-30 object-contain" />
		{:else if record}
			<Icon width="120" height="120" icon={iconName} />
		{/if}
	</div>

	{#if record}
		<div class="pb-2 border-b border-neutral-700 mx-4">
			<p class="wrap-break-word p-2 text-center font-black text-sm">
				{record.file_name}
			</p>
			<p class="text-center text-xs text-neutral-400">
				{typeLabel}
			</p>
		</div>
	{/if}

	<div class="mx-4 flex gap-1 flex-col">
		<FileInfo />
	</div>
</div>
