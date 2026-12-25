<script lang="ts">
	import { base_url } from '$lib/api/api.store';
	import type { V2StorageRecord } from '$lib/api/requests/storage';
	import Icon from '@iconify/svelte';
	import { get } from 'svelte/store';
	import storage_service from '../storage/storage_service.svelte';

	type Props = {
		storage_record: V2StorageRecord;
	};

	let { storage_record }: Props = $props();

	const IMAGE_TYPES = new Set(['image/png', 'image/jpeg', 'image/webp', 'image/gif']);

	const formula: Record<string, string> = {
		'application/pdf': 'bxs:file-pdf',
		folder: 'ant-design:folder-filled',
		'application/vnd.rar': 'ic:round-folder-zip',
		'application/x-7z-compressed': 'ic:round-folder-zip',
		'application/zip': 'ic:round-folder-zip'
	};

	const isImage = $derived(IMAGE_TYPES.has(storage_record.file_type));
	const imageUrl = $derived(
		`${get(base_url)}/admin/v2/storage/get-file${storage_record.path}/${storage_record.file_name}`
	);
	const fallbackIcon = $derived(formula[storage_record.file_type] ?? 'akar-icons:file');
</script>

<!-- svelte-ignore a11y_click_events_have_key_events -->
<!-- svelte-ignore a11y_no_static_element_interactions -->
<div
	class:opacity-50={storage_record.id === storage_service.storage_state.cut_record}
	class={`${
		storage_service.storage_state.selected_record === storage_record.id
			? 'border border-blue-600 bg-blue-600/20 hover:bg-blue-600/40'
			: 'border border-neutral-950 bg-neutral-950 hover:border-neutral-800 hover:bg-neutral-800'
	} flex h-auto w-30 flex-col items-center gap-1 rounded-md p-2`}
	ondblclick={() => storage_service.onDoubleClickRecord(storage_record)}
	onclick={(e) => storage_service.onClickRecord(e, storage_record)}
	onmouseenter={() => storage_service.onMouseEnterRecord(storage_record)}
	oncontextmenu={(e) => storage_service.onContextMenuRecord(e, storage_record)}
>
	<div class="flex flex-col items-center justify-center">
		{#if isImage}
			<img
				src={imageUrl}
				alt={storage_record.file_name}
				class="h-15 w-15 shrink-0 rounded object-contain select-none"
			/>
		{:else}
			<div class="flex h-15 w-15 shrink-0 items-center justify-center">
				<Icon icon={fallbackIcon} class="h-15 w-15 text-15" />
			</div>
		{/if}
	</div>
	<p class="w-full text-center text-sm break-words select-none">
		{storage_record.file_name}
	</p>
</div>
