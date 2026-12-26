<script lang="ts">
	import type { FileType } from '$lib/api/requests/storage';
	import Icon from '@iconify/svelte';
	import storage_service from '../storage/storage_service.svelte';
	let file_types: Record<FileType, string> = {
		'application/pdf': 'PDF File',
		folder: 'Folder',
		'image/gif': 'GIF File',
		'image/jpeg': 'JPEG Image',
		'image/png': 'PNG Image',
		'application/vnd.rar': 'RAR Archive',
		'application/x-7z-compressed': '7z Archive',
		'application/zip': 'ZIP Archive'
	};
</script>

{#if storage_service.storage_state.storage_record}
	<div class="flex text-xs gap-2">
		<p class="w-1/2 text-right">Type:</p>
		<p class=" w-1/2">
			{file_types[storage_service.storage_state.storage_record?.file_type]}
		</p>
	</div>
	<div class="flex text-xs gap-2">
		<p class="w-1/2 text-right">File size:</p>
		<p class=" w-1/2">
			{storage_service.formatBytes(storage_service.storage_state.storage_record?.file_size)}
		</p>
	</div>
	<div class="flex text-xs gap-2">
		<p class="w-1/2 text-right">Modified:</p>
		<p class=" w-1/2">
			{storage_service.formatFileDate(storage_service.storage_state.storage_record.updated_at)}
		</p>
	</div>
	<div class="flex text-xs gap-2">
		<p class="w-1/2 text-right">Accessed:</p>
		<p class=" w-1/2">
			{storage_service.formatFileDate(storage_service.storage_state.storage_record.created_at)}
		</p>
	</div>
	<div class="flex text-xs gap-2">
		<p class="w-1/2 text-right">Created:</p>
		<p class=" w-1/2">
			{storage_service.formatFileDate(storage_service.storage_state.storage_record.created_at)}
		</p>
	</div>
	<div class="flex text-xs gap-2">
		<p class="w-1/2 text-right">Index ID:</p>
		<p class=" w-1/2">
			{storage_service.storage_state.storage_record.id}
		</p>
	</div>

	<div class="flex text-xs gap-2 items-center">
		<p class="w-1/2 text-right">Rating:</p>
		<div class="flex text-sm gap-0.5">
			{#each Array(5) as item}
				<Icon icon="bx:star" />
			{/each}
		</div>
	</div>

	{#if storage_service.storage_state.storage_record.public !== undefined}
		<div class="flex text-xs gap-2">
			<p class="w-1/2 text-right">Public resource:</p>
			<p class=" w-1/2">
				{#if storage_service.storage_state.storage_record.public}
					<Icon icon="charm:tick" class="text-green-500" />
				{:else}
					<Icon icon="akar-icons:cross" class="text-red-500" />
				{/if}
			</p>
		</div>
	{/if}

	{#if storage_service.storage_state.storage_record.description}
		<div class="flex text-xs gap-2">
			<p class="w-1/2 text-right">Description:</p>
			<p class=" w-1/2">
				{storage_service.storage_state.storage_record.description}
			</p>
		</div>
	{/if}

	{#if storage_service.storage_state.storage_record && ['image/png', 'image/jpeg', 'image/gif'].includes(storage_service.storage_state.storage_record.file_type)}

	{/if}
{/if}
