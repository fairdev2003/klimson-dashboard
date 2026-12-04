<script lang="ts">
	import { goto } from '$app/navigation';
	import { api } from '$lib/api/api';
	import type { V2StorageRecord } from '$lib/api/requests/storage';
	import { debug } from '$lib/terminal/logic';
	import Icon from '@iconify/svelte';
	import { onMount } from 'svelte';

	let files: V2StorageRecord[] = $state([]);

	onMount(async () => {
		try {
			const response = await api.storage_v2.GetLatestStorageRecords();
			files = response.data.data ?? [];
			debug.log(files);
		} catch (error) {
			debug.error(error);
		}
	});
</script>

<div
	class="relative overflow-hidden p-3 min-h-80 text-start group rounded-xl flex flex-col col-span-3 border gap-3 border-widget-border bg-widget-background"
>
	<div class="flex flex-col">
		<h2 class="text-lg font-bold">Latest Files</h2>
		<p class="text-xs text-neutral-300">See what files you added recently!</p>
	</div>

	<div class="flex flex-col gap-3 relative w-full flex-1">
		{#if files.length === 0}
			<div class="my-auto mx-auto">
				<p class="text-sm font-medium text-neutral-400">No records :c</p>
			</div>
		{:else}
			{#each files.slice(0, 3) as file}
				{@const label = file.file_name ?? file.name ?? 'Unnamed'}
				{@const isDir = file.file_type === 'folder'}
				<button
					type="button"
					onclick={() => goto('/dashboard/storage')}
					class="text-start flex gap-5 min-h-14 w-full items-center p-3 bg-neutral-800/60 hover:bg-blue-600/40 hover:border-blue-500 transition-colors duration-300 cursor-pointer border border-neutral-700 rounded-lg"
				>
					{@render FolderIcon(label, isDir)}
					<div class="min-w-0">
						<p class="text-sm font-semibold truncate">{label}</p>
						<p class="text-xs text-neutral-200">
							{#if file.created_at}
								{new Date(file.created_at).toLocaleDateString('pl-PL', { dateStyle: 'full' })}
							{/if}
						</p>
					</div>
				</button>
			{/each}

			<div class="mx-auto flex pt-1">
				<a href="/dashboard/storage" class="text-blue-500 text-xs hover:underline cursor-pointer">
					See more.
				</a>
			</div>
		{/if}
	</div>
</div>

{#snippet FolderIcon(name: string, is_dir: boolean)}
	{@const size = '30'}
	{@const lower = (name ?? '').toLowerCase()}
	{#if !is_dir && (lower.endsWith('.png') || lower.endsWith('.jpg') || lower.endsWith('.jpeg') || lower.endsWith('.svg') || lower.endsWith('.webp'))}
		<Icon icon="material-symbols:image" width={size} height={size} />
	{:else if !is_dir && lower.endsWith('.pdf')}
		<Icon icon="mingcute:pdf-fill" width={size} height={size} />
	{:else if !is_dir && lower.endsWith('.sfm')}
		<Icon icon="mage:compact-disk-fill" width={size} height={size} />
	{:else if !is_dir && lower.endsWith('.gif')}
		<Icon icon="fluent:gif-16-filled" width={size} height={size} />
	{:else if !is_dir && lower.endsWith('.mp3')}
		<Icon icon="rivet-icons:audio-solid" width={size} height={size} />
	{:else if is_dir}
		<Icon icon="material-symbols:folder" width={size} height={size} />
	{:else}
		<Icon icon="material-symbols:description" width={size} height={size} />
	{/if}
{/snippet}
