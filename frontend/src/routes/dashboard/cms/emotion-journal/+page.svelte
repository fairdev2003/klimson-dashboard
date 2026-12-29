<script lang="ts">
	import type { PageData } from './$types';
	import type { EmotionJournalEntry, MoodScale } from '$lib/api/requests/journal';
	import {
		CreateNewJournalWindow,
		DeleteJournalWindow,
		UpdateJournalWindow
	} from '$lib/windows/journal_components';
	import { invalidateAll } from '$app/navigation';
	import Icon from '@iconify/svelte';
	import { randomIndex } from '$lib/windows/apps';

	let { data }: { data: PageData } = $props();

	let entries = $state<EmotionJournalEntry[]>(data.entries ?? []);
	let refreshing = $state(false);
	let deletingId = $state<number | null>(null);

	$effect(() => {
		entries = data.entries ?? [];
	});

	const moodMeta: Record<MoodScale, { label: string; icon: string; badgeClass: string }> = {
		[-3]: {
			label: 'Deep depression (-3)',
			icon: 'mdi:emoticon-cry-outline',
			badgeClass: 'bg-blue-950/80 text-blue-300 border-blue-700/60'
		},
		[-2]: {
			label: 'Low mood (-2)',
			icon: 'mdi:emoticon-sad-outline',
			badgeClass: 'bg-blue-900/60 text-blue-200 border-blue-600/60'
		},
		[-1]: {
			label: 'Melancholy (-1)',
			icon: 'mdi:emoticon-frown-outline',
			badgeClass: 'bg-cyan-950/80 text-cyan-300 border-cyan-700/60'
		},
		[0]: {
			label: 'Neutral (0)',
			icon: 'mdi:emoticon-neutral-outline',
			badgeClass: 'bg-neutral-800 text-neutral-300 border-neutral-600/60'
		},
		[1]: {
			label: 'Good (+1)',
			icon: 'mdi:emoticon-outline',
			badgeClass: 'bg-emerald-950/80 text-emerald-300 border-emerald-700/60'
		},
		[2]: {
			label: 'Hypomania (+2)',
			icon: 'mdi:emoticon-excited-outline',
			badgeClass: 'bg-amber-950/80 text-amber-300 border-amber-600/60'
		},
		[3]: {
			label: 'Mania (+3)',
			icon: 'mdi:lightning-bolt',
			badgeClass: 'bg-fuchsia-950/80 text-fuchsia-300 border-fuchsia-600/60'
		}
	};

	function formatDate(raw?: string): string {
		if (!raw) return '';
		const date = new Date(raw);
		if (Number.isNaN(date.getTime())) return raw;
		return new Intl.DateTimeFormat('pl-PL', {
			day: '2-digit',
			month: '2-digit',
			year: 'numeric',
			hour: '2-digit',
			minute: '2-digit'
		}).format(date);
	}

	function formatSleepHours(hours?: number | null): string | null {
		if (hours === null || hours === undefined || Number.isNaN(hours)) return null;
		return `${hours} h`;
	}

	async function refreshEntries() {
		refreshing = true;
		try {
			await invalidateAll();
		} finally {
			refreshing = false;
		}
	}

	function openAddWindow() {
		CreateNewJournalWindow.setName('Add Emotion Journal')
			.setProps({
				index: 'journal-add',
				onSaved: refreshEntries
			})
			.open();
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
		if (deletingId !== null) return;
		const index = randomIndex({ name: 'delete-journal' });
		deletingId = entry.id;

		DeleteJournalWindow.index_name(index)
			.setName(`Delete Journal #${entry.id} - Journalist`)
			.setProps({
				index,
				entry,
				onDeleted: (deletedId: number) => {
					entries = entries.filter((item) => item.id !== deletedId);
					deletingId = null;
					refreshEntries();
				}
			})
			.open();
	}
</script>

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
				{@const meta = moodMeta[entry.mood_scale] ?? moodMeta[0]}
				{@const sleepLabel = formatSleepHours(entry.sleep_hours)}
				<article
					class="flex flex-col gap-2 rounded-md border border-neutral-800 bg-neutral-900/70 p-3"
				>
					<div class="flex items-center justify-between gap-2">
						<div class="flex items-center gap-1">
							<span
								class="inline-flex items-center gap-1.5 rounded border px-2 py-0.5 text-xs font-medium {meta.badgeClass}"
							>
								<Icon icon={meta.icon} class="size-4" />
								{meta.label}
							</span>

							<button
								type="button"
								onclick={() => openEditWindow(entry)}
								title="Edit entry"
								aria-label="Edit emotion journal entry"
								class="rounded-md p-1 hover:bg-white/10"
							>
								<Icon icon="biskit:edit" class="size-4" />
							</button>

							<button
								type="button"
								onclick={() => openDeleteWindow(entry)}
								disabled={deletingId === entry.id}
								title="Delete entry"
								aria-label="Delete emotion journal entry"
								class="rounded-md p-1 text-red-300/80 hover:bg-red-500/15 hover:text-red-200 disabled:opacity-50"
							>
								<Icon
									icon={deletingId === entry.id ? 'eos-icons:loading' : 'mdi:trash-can-outline'}
									class="size-4"
								/>
							</button>
						</div>

						<span class="font-mono text-xs text-neutral-400">
							{formatDate(entry.created_at)}
						</span>
					</div>

					{#if entry.medications || sleepLabel}
						<div class="flex flex-wrap items-center gap-2 text-xs text-neutral-300">
							{#if sleepLabel}
								<span
									class="inline-flex items-center gap-1 rounded border border-neutral-700/80 bg-neutral-800/70 px-2 py-0.5 font-mono text-neutral-200"
								>
									<Icon icon="mdi:sleep" class="size-3.5 text-indigo-300" />
									{sleepLabel}
								</span>
							{/if}

							{#if entry.medications}
								<span
									class="inline-flex items-center gap-1 rounded border border-neutral-700/80 bg-neutral-800/70 px-2 py-0.5 text-neutral-200"
								>
									<Icon icon="mdi:pill" class="size-3.5 text-teal-300" />
									{entry.medications}
								</span>
							{/if}
						</div>
					{/if}

					{#if entry.note}
						<p class="text-sm whitespace-pre-wrap text-neutral-200">{entry.note}</p>
					{:else}
						<p class="text-xs italic text-neutral-500">No note</p>
					{/if}
				</article>
			{/each}
		{/if}
	</div>
</div>
