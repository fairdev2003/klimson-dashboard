<script lang="ts">
	import type { MoodScale } from '$lib/api/requests/journal';
	import type { EmotionJournalStatsProps } from './emotion_journal.types';

	let { entries }: EmotionJournalStatsProps = $props();

	const moodColors: Record<MoodScale, string> = {
		[-3]: 'bg-blue-700',
		[-2]: 'bg-blue-500',
		[-1]: 'bg-cyan-500',
		[0]: 'bg-neutral-500',
		[1]: 'bg-emerald-500',
		[2]: 'bg-amber-500',
		[3]: 'bg-fuchsia-600'
	};

	const moodLabels: Record<MoodScale, string> = {
		[-3]: 'Deep depression (-3)',
		[-2]: 'Low mood (-2)',
		[-1]: 'Melancholy (-1)',
		[0]: 'Neutral (0)',
		[1]: 'Good (+1)',
		[2]: 'Hypomania (+2)',
		[3]: 'Mania (+3)'
	};

	function toDayKey(date: Date): string {
		const y = date.getFullYear();
		const m = String(date.getMonth() + 1).padStart(2, '0');
		const d = String(date.getDate()).padStart(2, '0');
		return `${y}-${m}-${d}`;
	}

	function getHeightPercent(mood: number | null): number {
		if (mood === null) return 0;
		// Mapuje skalę -3..+3 na 10%..100% wysokości (żeby nawet -3 było widoczne jako niski słupek)
		return Math.round(((mood + 3) / 6) * 90 + 10);
	}

	let last5Days = $derived.by(() => {
		const now = new Date();
		const days = [];

		for (let i = 4; i >= 0; i--) {
			const date = new Date(now);
			date.setDate(now.getDate() - i);
			const key = toDayKey(date);

			const dayEntries = (entries ?? []).filter((entry) => {
				if (!entry.created_at) return false;
				const entryDate = new Date(entry.created_at);
				if (Number.isNaN(entryDate.getTime())) return false;
				return toDayKey(entryDate) === key;
			});

			let avgMood: number | null = null;
			let roundedMood: MoodScale | null = null;

			if (dayEntries.length > 0) {
				const sum = dayEntries.reduce((acc, e) => acc + e.mood_scale, 0);
				avgMood = Number((sum / dayEntries.length).toFixed(1));
				roundedMood = Math.max(-3, Math.min(3, Math.round(avgMood))) as MoodScale;
			}

			const label =
				i === 0
					? 'Today'
					: i === 1
						? 'Yest.'
						: new Intl.DateTimeFormat('pl-PL', { day: '2-digit', month: '2-digit' }).format(date);

			days.push({
				key,
				label,
				count: dayEntries.length,
				avgMood,
				roundedMood,
				height: getHeightPercent(avgMood),
				color: roundedMood !== null ? moodColors[roundedMood] : 'bg-neutral-800/40',
				title:
					avgMood !== null && roundedMood !== null
						? `${label}: ${moodLabels[roundedMood]} (avg: ${avgMood > 0 ? `+${avgMood}` : avgMood}, entries: ${dayEntries.length})`
						: `${label}: No entries`
			});
		}

		return days;
	});
</script>

<div class="w-full px-6 py-4">
	<div class="mb-2 flex items-center justify-between text-xs text-neutral-400">
		<span>Mood scale (last 5 days)</span>
		<span class="font-mono">-3 to +3</span>
	</div>

	<div class="flex h-36 items-end gap-4 border-b border-l border-neutral-700 px-4 pt-4">
		{#each last5Days as day (day.key)}
			<div class="flex h-full flex-1 flex-col items-center justify-end gap-1" title={day.title}>
				{#if day.avgMood !== null}
					<span class="font-mono text-[10px] text-neutral-400">
						{day.avgMood > 0 ? `+${day.avgMood}` : day.avgMood}
					</span>
				{/if}

				<div
					class="w-full rounded-t transition-all duration-300 {day.color}"
					style="height: {day.height}%;"
				></div>
			</div>
		{/each}
	</div>

	<div class="mt-2 flex gap-4 px-4">
		{#each last5Days as day (day.key)}
			<div class="flex-1 text-center font-mono text-[11px] text-neutral-400">
				{day.label}
			</div>
		{/each}
	</div>
</div>
