<script lang="ts">
	import { invalidateAll } from '$app/navigation';
	import type { EmotionJournalEntry, MoodScale } from '$lib/api/requests/journal';
	import { randomIndex } from '$lib/windows/apps';
	import { DeleteJournalWindow, UpdateJournalWindow } from '$lib/windows/journal_components';
	import Icon from '@iconify/svelte';
	import type { EmotionJournalRecordProps } from '../emotion_journal.types';

	let { entry, refreshing, openDeleteWindow, openEditWindow, isShown }: EmotionJournalRecordProps =
		$props();
	let hidden = $derived(isShown);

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

	function formatSleepHours(hours?: number | null): string | null {
		if (hours === null || hours === undefined || Number.isNaN(hours)) return null;
		return `${hours} h`;
	}

	function startOfDay(date: Date): Date {
		return new Date(date.getFullYear(), date.getMonth(), date.getDate());
	}

	function formatDate(raw?: string): string {
		if (!raw) return '';
		const date = new Date(raw);
		if (Number.isNaN(date.getTime())) return raw;

		const now = new Date();
		const diffDays = Math.round(
			(startOfDay(now).getTime() - startOfDay(date).getTime()) / (1000 * 60 * 60 * 24)
		);

		const time = new Intl.DateTimeFormat('pl-PL', {
			hour: '2-digit',
			minute: '2-digit'
		}).format(date);

		if (diffDays === 0) return `Today, ${time}`;
		if (diffDays === 1) return `Yesterday, ${time}`;
		if (diffDays > 1 && diffDays < 7) return `${diffDays} days ago, ${time}`;

		const formattedDate = new Intl.DateTimeFormat('pl-PL', {
			day: '2-digit',
			month: '2-digit',
			year: 'numeric'
		}).format(date);

		return `${formattedDate}, ${time}`;
	}

	let meta = $derived(moodMeta[entry.mood_scale] ?? moodMeta[0]);
	let sleepLabel = $derived(formatSleepHours(entry.sleep_hours));
	let formattedDate = $derived(formatDate(entry.created_at));
</script>

<article class="flex flex-col gap-2 rounded-md border border-neutral-800 bg-neutral-900/70 p-3">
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
				onclick={() => {
					hidden = !hidden;
				}}
				title={hidden ? 'Hide note' : 'Show note'}
				aria-label={hidden ? 'Hide note' : 'Show note'}
				class="rounded-md p-1 text-neutral-400 hover:bg-white/10 disabled:opacity-50"
			>
				<Icon icon={!hidden ? 'dashicons:hidden' : 'bx:show'} class="size-4" />
			</button>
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
				title="Delete entry"
				aria-label="Delete emotion journal entry"
				class="rounded-md p-1 text-red-300/80 hover:bg-red-500/15 hover:text-red-200 disabled:opacity-50"
			>
				<Icon icon="mdi:trash-can-outline" class="size-4" />
			</button>
		</div>

		<span class="font-mono text-xs text-neutral-400" title={entry.created_at ?? ''}>
			{formattedDate}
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
		{#if hidden}
			<p class="text-sm whitespace-pre-wrap text-neutral-200">{entry.note}</p>
		{:else}
			<p
				class="inline-flex text-neutral-400 items-center gap-1 rounded border border-neutral-700/80 bg-neutral-800/70 px-2 py-0.5 text-sm"
			>
				Note Hidden
			</p>
		{/if}
	{:else}
		<p class="text-xs italic text-neutral-500">No note</p>
	{/if}
</article>
