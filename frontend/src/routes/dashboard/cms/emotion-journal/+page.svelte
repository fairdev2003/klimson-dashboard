<script lang="ts">
	import type { PageData } from './$types';
	import type { EmotionJournalEntry, MoodScale } from '$lib/api/requests/journal';
	import {
		CreateNewJournalWindow,
		DeleteJournalWindow,
		JournalStatsWindow,
		UpdateJournalWindow
	} from '$lib/windows/journal_components';
	import { invalidateAll } from '$app/navigation';
	import Icon from '@iconify/svelte';
	import { randomIndex } from '$lib/windows/apps';
	import EmotionJournalRecord from '$lib/windows/emotion-journal/components/EmotionJournalRecord.svelte';

	let { data }: { data: PageData } = $props();

	let entries = $state<EmotionJournalEntry[]>(data.entries ?? []);
	let refreshing = $state<boolean>(false);
	let shown = $state(false);

	$effect(() => {
		entries = data.entries ?? [];
	});

	function openAddWindow() {
		CreateNewJournalWindow.setName('Add Emotion Journal')
			.setProps({
				index: 'journal-add',
				onSaved: refreshEntries
			})
			.open();
	}

	async function refreshEntries() {
		refreshing = true;
		try {
			await invalidateAll();
		} finally {
			refreshing = false;
		}
	}

	function openEditWindow(entry: EmotionJournalEntry) {
		const index = randomIndex({ name: 'journal-edit' });
		UpdateJournalWindow.setName(`Edit Journal #${entry.id} - Journalist`)
			.setProps({
				index,
				entry,
				value: entry.mood_scale,
				note: entry.note ?? '',
				medications: entry.medications ?? '',
				sleepHours:
					entry.sleep_hours !== null && entry.sleep_hours !== undefined
						? String(entry.sleep_hours)
						: '',
				entryDate: entry.created_at,
				onSaved: (updated: EmotionJournalEntry) => {
					entries = entries.map((item) => (item.id === updated.id ? updated : item));
					refreshEntries();
				}
			})
			.open();
	}

	function openDeleteWindow(entry: EmotionJournalEntry) {
		const index = randomIndex({ name: 'delete-journal' });

		DeleteJournalWindow.index_name(index)
			.setName(`Delete Journal #${entry.id} - Journalist`)
			.setProps({
				index,
				entry,
				onDeleted: (deletedId: number) => {
					entries = entries.filter((item) => item.id !== deletedId);
					refreshEntries();
				}
			})
			.open();
	}

	function toggleShown() {
		shown = !shown;
	}

	function openStatsWindow() {
		JournalStatsWindow.setName('Journal Stats - Journalist').setProps({ entries }).open();
	}
</script>

<svelte:head>
	<title>Emotion Journal</title>
	<meta name="description" content="Panel Admina HarcQuiz" />
</svelte:head>

<div
	class="mx-auto flex h-full w-2xl flex-col gap-4 rounded-md border border-neutral-700 bg-neutral-950"
>
	<div
		class="flex items-center justify-between border-b border-neutral-700 bg-neutral-800 px-3 py-2"
	>
		<div class="flex items-center gap-2">
			<Icon icon="withicons-soft3d:notebook-pen" class="size-5" />
			<p class="text-sm font-medium">Emotion Journal - Journalist</p>
		</div>

		<div class="flex items-center gap-1">
			<button
				type="button"
				onclick={toggleShown}
				title="Delete entry"
				aria-label="Delete emotion journal entry"
				class="rounded-md p-1 text-neutral-400 hover:bg-white/10 disabled:opacity-50"
			>
				<Icon icon={shown ? 'dashicons:hidden' : 'bx:show'} class="size-4" />
			</button>
			<button
				type="button"
				onclick={openStatsWindow}
				title="Overall Stats"
				aria-label="See overall stats"
				class="rounded-md p-1 text-neutral-400 hover:bg-white/10 disabled:opacity-50"
			>
				<Icon icon="gridicons:stats-alt" class="size-4" />
			</button>
			<button
				type="button"
				onclick={refreshEntries}
				disabled={refreshing}
				title="Refresh"
				aria-label="Refresh journal entries"
				class="rounded-md p-1 hover:bg-white/10 disabled:opacity-50"
			>
				<Icon icon={refreshing ? 'eos-icons:loading' : 'mdi:refresh'} class="size-4" />
			</button>

			<button
				type="button"
				onclick={openAddWindow}
				title="Add entry"
				aria-label="Add emotion journal entry"
				class="rounded-md p-1 hover:bg-white/10"
			>
				<Icon icon="biskit:add" class="size-4" />
			</button>
		</div>
	</div>

	<div class="flex flex-1 flex-col gap-2 overflow-y-auto px-3 pb-3">
		{#if data.error}
			<div class="rounded-md border border-red-800/70 bg-red-950/40 p-3 text-sm text-red-300">
				{data.error}
			</div>
		{:else if entries.length === 0}
			<div class="flex flex-1 flex-col items-center justify-center gap-2 py-10 text-neutral-400">
				<Icon icon="mdi:notebook-off-outline" class="size-8 opacity-70" />
				<p class="text-sm">No journal entries yet.</p>
			</div>
		{:else}
			{#each entries as entry (entry.id)}
				<EmotionJournalRecord
					{entry}
					{openEditWindow}
					{openDeleteWindow}
					{refreshing}
					isShown={shown}
				/>
			{/each}
		{/if}
	</div>
</div>
