<script lang="ts">
	import Icon from '@iconify/svelte';
	import { window_manager } from '$lib/window/window_manager.svelte';
	import KDEButton from '$lib/kde/KDEButton.svelte';
	import type { V2StorageRecord } from '$lib/api/requests/storage';

	type Props = {
		index_name: string;
		record: V2StorageRecord;
	};

	let { index_name, record }: Props = $props();

	function formatBytes(bytes?: number): string {
		if (bytes === undefined || bytes === null || Number.isNaN(bytes)) return '—';
		if (bytes === 0) return '0 B';
		const units = ['B', 'KB', 'MB', 'GB', 'TB'];
		const i = Math.min(Math.floor(Math.log(bytes) / Math.log(1024)), units.length - 1);
		const value = bytes / Math.pow(1024, i);
		return `${value >= 10 || i === 0 ? value.toFixed(0) : value.toFixed(1)} ${units[i]} (${bytes.toLocaleString()} B)`;
	}

	function formatDate(value?: string): string {
		if (!value) return '—';
		const date = new Date(value);
		if (Number.isNaN(date.getTime())) return value;
		return date.toLocaleString();
	}

	const fullPath = $derived.by(() => {
		const cleanPath = (record.path ?? '').replace(/\/+$/, '');
		const cleanFile = (record.file_name ?? '').replace(/^\/+/, '');
		if (!cleanPath || cleanPath === '/') return `/${cleanFile}`;
		return `${cleanPath}/${cleanFile}`;
	});

	async function copyText(text: string) {
		try {
			await navigator.clipboard?.writeText(text);
		} catch {
			// ignoruj brak uprawnień do schowka
		}
	}
</script>

<div class="text-white w-full mb-4">
	<div class="flex items-center gap-4 border-b border-neutral-800 px-5 py-4 text-neutral-100">
		<div
			class="flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-neutral-700/70 bg-neutral-950 shadow-sm"
		>
			<Icon
				icon={record.file_type === 'folder' ? 'mdi:folder' : 'mdi:file-document-outline'}
				width="34"
				height="34"
				class="text-blue-400"
			/>
		</div>

		<div class="min-w-0 flex-1">
			<h2 class="truncate text-lg font-semibold text-white">{record.name || record.file_name}</h2>
			<p class="truncate text-xs text-neutral-400">{fullPath}</p>
		</div>
	</div>

	<div class="flex flex-col gap-2 mt-4 px-4 text-sm">
		<div class="flex gap-3 items-start my-auto">
			<p class="w-1/3 text-right text-neutral-400 shrink-0">ID:</p>
			<p class="w-2/3 font-mono text-xs break-all text-neutral-200">{record.id ?? '—'}</p>
		</div>

		<div class="flex gap-3 items-start">
			<p class="w-1/3 text-right text-neutral-400 shrink-0">Name:</p>
			<p class="w-2/3 break-all">{record.name || '—'}</p>
		</div>

		<div class="flex gap-3 items-start">
			<p class="w-1/3 text-right text-neutral-400 shrink-0">File name:</p>
			<p class="w-2/3 break-all">{record.file_name || '—'}</p>
		</div>

		<div class="flex gap-3 items-start">
			<p class="w-1/3 text-right text-neutral-400 shrink-0">Type:</p>
			<p class="w-2/3">{record.file_type || '—'}</p>
		</div>

		<div class="flex gap-3 items-start">
			<p class="w-1/3 text-right text-neutral-400 shrink-0">Path:</p>
			<p class="w-2/3 font-mono text-xs break-all">{record.path || '/'}</p>
		</div>

		<div class="flex gap-3 items-start">
			<p class="w-1/3 text-right text-neutral-400 shrink-0">Full path:</p>
			<p class="w-2/3 font-mono text-xs break-all">{fullPath}</p>
		</div>

		<div class="flex gap-3 items-start">
			<p class="w-1/3 text-right text-neutral-400 shrink-0">Size:</p>
			<p class="w-2/3">{formatBytes(record.file_size)}</p>
		</div>

		<div class="flex gap-3 items-start">
			<p class="w-1/3 text-right text-neutral-400 shrink-0">Visibility:</p>
			<p class="w-2/3">
				<span
					class="inline-flex items-center gap-1.5 rounded px-2 py-0.5 text-xs border {record.public
						? 'border-emerald-700/60 bg-emerald-950/40 text-emerald-300'
						: 'border-neutral-700 bg-neutral-800/70 text-neutral-300'}"
				>
					<Icon icon={record.public ? 'mdi:earth' : 'mdi:lock-outline'} />
					{record.public ? 'Public' : 'Private'}
				</span>
			</p>
		</div>

		<div class="flex gap-3 items-start">
			<p class="w-1/3 text-right text-neutral-400 shrink-0">Description:</p>
			<p class="w-2/3 whitespace-pre-wrap break-words text-neutral-200">
				{record.description || '—'}
			</p>
		</div>

		<div class="border-t border-neutral-800/80 my-1"></div>

		<div class="flex gap-3 items-start">
			<p class="w-1/3 text-right text-neutral-400 shrink-0">Created:</p>
			<p class="w-2/3 text-neutral-300">{formatDate(record.created_at)}</p>
		</div>

		<div class="flex gap-3 items-start">
			<p class="w-1/3 text-right text-neutral-400 shrink-0">Updated:</p>
			<p class="w-2/3 text-neutral-300">{formatDate(record.updated_at)}</p>
		</div>

		{#if record.deleted_at}
			<div class="flex gap-3 items-start">
				<p class="w-1/3 text-right text-red-400 shrink-0">Deleted:</p>
				<p class="w-2/3 text-red-300">{formatDate(record.deleted_at)}</p>
			</div>
		{/if}

		<div class="flex justify-end gap-2 mt-3 pt-2 border-t border-neutral-800/60">
			<KDEButton
				size="small"
				theme="transparent"
				icon="carbon:copy-link"
				onclick={() => copyText(fullPath)}
			>
				Copy Path
			</KDEButton>
			<KDEButton
				size="small"
				theme="base"
				icon="clarity:close-line"
				onclick={() => window_manager.getByIndexName(index_name)?.close()}
			>
				Close
			</KDEButton>
		</div>
	</div>
</div>
