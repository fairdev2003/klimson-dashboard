<script lang="ts">
	import { get } from 'svelte/store';
	import storage_service from '../storage/storage_service.svelte';
	import { base_url } from '$lib/api/api.store';
	import type { FileType } from '$lib/api/requests/storage';
	import Icon from '@iconify/svelte';
	import { debug } from '$lib/terminal/logic';
	import FileInfo from './FileInfo.svelte';

	const formula: Record<string, string> = {
		'application/pdf': 'bxs:file-pdf',
		folder: 'ant-design:folder-filled',
		'application/vnd.rar': 'ic:round-folder-zip',
		'application/x-7z-compressed': 'ic:round-folder-zip',
		'application/zip': 'ic:round-folder-zip'
	};
</script>

<div class="col-span-3 flex-col flex gap-2 bg-neutral-900 border-l border-neutral-800 w-full">
	<!-- svelte-ignore a11y_click_events_have_key_events -->
	<!-- svelte-ignore a11y_no_static_element_interactions -->
	<div
		class="p-3 hover:bg-blue-500/40 flex items-center justify-center"
		onclick={() => {
			if (!storage_service.storage_state.storage_record) {
				return;
			}

			const url = `${get(base_url)}/admin/v2/storage/get-file${storage_service.storage_state.storage_record.path}/${storage_service.storage_state.storage_record.file_name}`;
			debug.log(`Opening file: ${url}`);

			window.open(url, '_blank', 'noopener,noreferrer');
		}}
	>
		{#if storage_service.storage_state.storage_record && ['image/png', 'image/jpeg', 'image/gif'].includes(storage_service.storage_state.storage_record.file_type)}
			{@const storage_record = storage_service.storage_state.storage_record}
			<img
				src={`${get(base_url)}/admin/v2/storage/get-file${storage_record.path}/${storage_record.file_name}`}
				alt=""
				class="w-full h-30 object-contain"
			/>
		{:else}
			{#if storage_service.storage_state.storage_record}
				<Icon
					width="120"
					height="120"
					icon={formula[storage_service.storage_state.storage_record.file_type]}
				/>
			{/if}
		{/if}
	</div>
	<div class="pb-2 border-b border-neutral-700 mx-4">
		<p class="wrap-break-word p-2 text-center font-black text-sm">
			{storage_service.storage_state.storage_record?.file_name}
		</p>
	</div>
	<div class="mx-4 flex gap-1 flex-col">
		<FileInfo />
	</div>
</div>
