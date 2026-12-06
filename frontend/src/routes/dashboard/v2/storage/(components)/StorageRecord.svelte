<script lang="ts">
	import { base_url } from '$lib/api/api.store';
	import type { V2StorageRecord } from '$lib/api/requests/storage';
	import { debug } from '$lib/terminal/logic';
	import Icon from '@iconify/svelte';
	import type { Component } from 'svelte';
	import { get } from 'svelte/store';
	import storage_service from '../storage/storage_service.svelte';
	import { goto } from '$app/navigation';
	import { page } from '$app/stores';

	type Props = {
		storage_record: V2StorageRecord;
	};

	let { storage_record }: Props = $props();

	const formula: Record<string, string> = {
		'application/pdf': 'bxs:file-pdf',
		folder: 'ant-design:folder-filled',
		'application/vnd.rar': 'ic:round-folder-zip',
		'application/x-7z-compressed': 'ic:round-folder-zip',
		'application/zip': 'ic:round-folder-zip'
	};
</script>

<!-- svelte-ignore a11y_click_events_have_key_events -->
<!-- svelte-ignore a11y_no_static_element_interactions -->
<div
	class:opacity-50={storage_record.id === storage_service.storage_state.cut_record}
	class={`${storage_service.storage_state.selected_record === storage_record.id ? 'bg-blue-600/20 hover:bg-blue-600/40 border border-blue-600' : 'bg-neutral-950 border border-neutral-950 hover:bg-neutral-800 hover:border hover:border-neutral-800'}  rounded-md p-2 w-30 h-auto flex gap-1 flex-col cursor-pointer items-center`}
	ondblclick={() => {
		storage_service.onDoubleClickRecord(storage_record);
	}}
	onclick={(e) => {
		storage_service.onClickRecord(e, storage_record);
	}}
	onmouseenter={() => {
		storage_service.onMouseEnterRecord(storage_record);
	}}
	oncontextmenu={(e) => {
		storage_service.onContextMenuRecord(e, storage_record);
	}}
>
	<div class="flex flex-col items-center justify-center">
		{#if storage_record.file_type === 'image/png' || storage_record.file_type === 'image/jpeg' || storage_record.file_type === 'image/gif'}
			{@const image_url = `${get(base_url)}/admin/v2/storage/get-file${storage_record.path}/${storage_record.file_name}`}
			<img
				src={image_url}
				alt={storage_record.file_name}
				class="w-15 select-none h-15 shrink-0 rounded object-contain"
			/>
		{:else}
			<div class="w-15 h-15 shrink-0 flex items-center justify-center">
				<Icon icon={formula[storage_record.file_type]} class="text-15 w-15 h-15" />
			</div>
		{/if}
	</div>
	<p class="text-sm w-full select-none text-center wrap-break-word">
		{storage_record.file_name}
	</p>
</div>
