<script lang="ts">
	import { onMount } from 'svelte';
	import adolphin_manager from '../helpers/adolphin.svelte';
	import type { AdolphinScrollAreaProps } from '../helpers/adolphin.types';
	import { IMAGE_TYPES } from '$lib/dev/file';
	import { get } from 'svelte/store';
	import { base_url } from '$lib/api/api.store';

	import { window_manager } from '$lib/window/window_manager.svelte';
	import Icon from '@iconify/svelte';
	import { getFileIcon } from '$lib/dev/file_icons';

	let { accept, view_mode, index }: AdolphinScrollAreaProps = $props();

	function normalizePath(rawPath?: string | null): string {
		if (!rawPath) return '/';
		const cleaned = ('/' + rawPath).replace(/\/+/g, '/');
		return cleaned.length > 1 ? cleaned.replace(/\/+$/, '') : '/';
	}

	function getParentPath(currentPath?: string | null): string {
		const normalized = normalizePath(currentPath);
		if (normalized === '/') return '/';
		const parts = normalized.split('/').filter(Boolean);
		parts.pop();
		return parts.length ? `/${parts.join('/')}` : '/';
	}

	function isFolderRecord(record: { file_type?: string | null; is_folder?: boolean }): boolean {
		return Boolean(record.is_folder) || record.file_type === 'folder';
	}

	function isAcceptedRecord(record: { file_type?: string | null; is_folder?: boolean }): boolean {
		if (isFolderRecord(record)) return true;

		const mime = record.file_type?.split(';')[0].trim().toLowerCase() ?? '';
		if (!accept) return true;
		if (accept instanceof Set) return accept.has(mime);
		if (Array.isArray(accept)) return accept.includes(mime);

		return false;
	}

	function buildFolderPath(record: { path?: string; file_name: string }): string {
		const base = normalizePath(record.path);
		return `${base}/${record.file_name}`.replace(/\/+/g, '/');
	}

	async function navigateTo(targetPath: string) {
		adolphin_manager.path = normalizePath(targetPath);
		await adolphin_manager.GetRecords('');
	}

	const currentPath = $derived(normalizePath(adolphin_manager.path));
	const canGoBack = $derived(currentPath !== '/');

	onMount(async () => {
		await navigateTo(adolphin_manager.path || '/');
	});
</script>

<div class="flex h-9/13 flex-col">
	<div class="flex items-center gap-2 border-b border-neutral-800 px-2 py-1.5 text-sm">
		<button
			type="button"
			disabled={!canGoBack}
			onclick={() => navigateTo(getParentPath(currentPath))}
			class="flex items-center gap-1 rounded border border-neutral-700 bg-neutral-900 px-2 py-1 text-neutral-200 hover:bg-neutral-800 disabled:cursor-not-allowed disabled:opacity-40"
			title="Back to previous folder"
		>
			<Icon icon="mdi:arrow-left" class="h-4 w-4" />
			<span>Back</span>
		</button>
		<span class="truncate font-mono text-neutral-400">{currentPath}</span>
	</div>

	<div class="flex flex-1 flex-wrap content-start gap-2 overflow-y-auto p-2">
		{#if adolphin_manager.records}
			{#each adolphin_manager.records as record (record.path + record.file_name)}
				{#if isAcceptedRecord(record)}
					{@const isFolder = isFolderRecord(record)}
					{@const normalizedMime = record.file_type?.split(';')[0].trim().toLowerCase() ?? ''}
					{@const isImage = !isFolder && IMAGE_TYPES.has(normalizedMime)}
					{@const fileUrl = `${get(base_url)}/admin/v2/storage/get-file${record.path}/${record.file_name}`}
					{@const fallbackIcon = getFileIcon({
						mimeType: record.file_type,
						isFolder,
						fileName: record.file_name
					})}

					<button
						type="button"
						onclick={async () => {
							if (isFolder) {
								await navigateTo(buildFolderPath(record));
								return;
							}

							if (view_mode === 'select' && isImage) {
								console.log(fileUrl);
								window_manager.getByIndexName(index)?.close(fileUrl);
							}
						}}
						class="flex w-30 flex-col items-center gap-1 rounded-md border border-neutral-950 bg-neutral-900 p-3 hover:border-neutral-800 hover:bg-neutral-800"
					>
						<div class="flex flex-col items-center justify-center">
							{#if isImage}
								<img
									src={fileUrl}
									alt={record.file_name}
									class="h-15 w-15 shrink-0 rounded object-contain select-none"
								/>
							{:else}
								<div class="flex h-15 w-15 shrink-0 items-center justify-center">
									<Icon icon={fallbackIcon} class="h-15 w-15 text-15" />
								</div>
							{/if}
						</div>
						<p class="w-full text-sm break-words select-none">
							{record.file_name}
						</p>
					</button>
				{/if}
			{/each}
		{/if}
	</div>
</div>
