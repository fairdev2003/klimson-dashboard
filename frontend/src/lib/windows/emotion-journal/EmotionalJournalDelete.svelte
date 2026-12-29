<script lang="ts">
	import { invalidateAll } from '$app/navigation';
	import { api } from '$lib/api/api';
	import { window_manager } from '$lib/window/window_manager.svelte';
	import KDEButton from '$lib/kde/KDEButton.svelte';
	import Icon from '@iconify/svelte';
	import type { EmotionJournalEntry } from '$lib/api/requests/journal';

	type Props = {
		entry: EmotionJournalEntry;
		index: string;
		onDeleted?: (id: number) => void;
	};

	let { entry, index, onDeleted }: Props = $props();

	let deleting = $state(false);
	let errorMessage = $state<string | null>(null);

	async function deleteEntry() {
		if (deleting || !entry?.id) return;

		deleting = true;
		errorMessage = null;

		try {
			await api.journal.DeleteEntry(entry.id);
			const deletedId = entry.id;

			window_manager.getByIndexName(index)?.close();
			onDeleted?.(deletedId);
			await invalidateAll();
		} catch (err: any) {
			errorMessage =
				err?.response?.data?.message ??
				err?.response?.data?.error ??
				err?.message ??
				'Failed to delete journal entry';
		} finally {
			deleting = false;
		}
	}
</script>

<div class="flex flex-col p-2 text-white">
	<!-- record deletion -->
	<div class="flex items-center gap-6 px-4">
		<Icon icon="at-icons:danger" width="90" height="90" class="shrink-0 text-orange-400" />
		<div class="my-5 flex flex-col gap-2">
			<p class="text-sm">Do you really want to permanently delete this item?</p>
			<p class="text-sm font-bold">This action cannot be undone.</p>
			{#if errorMessage}
				<p class="text-xs text-red-400">{errorMessage}</p>
			{/if}
		</div>
	</div>

	<div class="flex justify-end gap-2 p-1">
		<KDEButton
			icon_theme="danger"
			size="small"
			icon={deleting ? 'eos-icons:loading' : 'akar-icons:trash-can'}
			disabled={deleting}
			onclick={deleteEntry}
		>
			{deleting ? 'Deleting...' : 'Delete Permanently'}
		</KDEButton>
		<KDEButton
			size="small"
			icon="clarity:cancel-line"
			disabled={deleting}
			onclick={() => {
				window_manager.getByIndexName(index)?.close();
			}}
		>
			Cancel
		</KDEButton>
	</div>
</div>
