<script lang="ts">
	import { adolphin_icon } from '$lib/windows/adolphin_components';
	import { onMount } from 'svelte';
	import adolphin_manager from '../helpers/adolphin.svelte';
	import type { AdolphinHeaderProps, AdolphinScrollAreaProps } from '../helpers/adolphin.types';
	import { IMAGE_TYPES } from '$lib/dev/file';
	import { get } from 'svelte/store';
	import { base_url } from '$lib/api/api.store';

	import { window_manager } from '$lib/window/window_manager.svelte';
	import Icon from '@iconify/svelte';
	import { getFileIcon } from '$lib/dev/file_icons';

	let { accept, view_mode, index }: AdolphinScrollAreaProps = $props();

	onMount(async () => {
		adolphin_manager.GetRecords('/');
		console.log(accept);
	});
</script>

<div class="h-9/13">
	<div class="flex flex-wrap gap-2 p-2">
		{#if adolphin_manager.records}
			{#each adolphin_manager.records as record}
				{#if accept.includes(record.file_type)}
					{@const isImage = IMAGE_TYPES.has(record.file_type.split(';')[0].trim().toLowerCase())}
					{@const imageUrl = `${get(base_url)}/admin/v2/storage/get-file${record.path}/${record.file_name}`}
					{@const fallbackIcon = getFileIcon({
						mimeType: record.file_type,
						isFolder: record.file_type === 'folder',
						fileName: record.file_name
					})}

					<button
						onclick={() => {
							if (view_mode === 'select' && isImage) {
								window_manager.getByIndexName(index)?.close(imageUrl);
							}
						}}
						class="flex w-30 p-3 flex-col items-center gap-1 rounded-md p-2 border border-neutral-950 bg-neutral-900 hover:border-neutral-800 hover:bg-neutral-800"
					>
						<div class="flex flex-col items-center justify-center">
							{#if isImage}
								<img
									src={imageUrl}
									alt={record.file_name}
									class="h-15 w-15 shrink-0 rounded object-contain select-none"
								/>
							{:else}
								<div class="flex h-15 w-15 shrink-0 items-center justify-center">
									<Icon icon={fallbackIcon} class="h-15 w-15 text-15" />
								</div>
							{/if}
						</div>
						<p class="w-full text-center text-sm break-words select-none">
							{record.file_name}
						</p>
					</button>
				{/if}
			{/each}
		{/if}
	</div>
</div>
