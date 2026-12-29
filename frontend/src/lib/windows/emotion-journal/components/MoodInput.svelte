<script lang="ts">
	export type MoodLevel = {
		id: string;
		label: string;
		shortLabel: string;
		score: number;
		colorHex: string;
		badgeClass: string;
		ringClass: string;
		dotClass: string;
	};

	const MOOD_SCALE: MoodLevel[] = [
		{
			id: 'deep-depression',
			label: 'Deep depression',
			shortLabel: 'Depression',
			score: -3,
			colorHex: '#1e3a8a',
			badgeClass: 'bg-blue-950/90 text-blue-200 border-blue-800 hover:bg-blue-900',
			ringClass: 'ring-blue-400',
			dotClass: 'bg-blue-500'
		},
		{
			id: 'low-mood',
			label: 'Low mood',
			shortLabel: 'Low',
			score: -2,
			colorHex: '#3b82f6',
			badgeClass: 'bg-blue-900/50 text-blue-100 border-blue-700 hover:bg-blue-800/70',
			ringClass: 'ring-blue-300',
			dotClass: 'bg-blue-400'
		},
		{
			id: 'melancholy',
			label: 'Melancholy / Apathy',
			shortLabel: 'Apathy',
			score: -1,
			colorHex: '#06b6d4',
			badgeClass: 'bg-cyan-950/70 text-cyan-200 border-cyan-800 hover:bg-cyan-900/80',
			ringClass: 'ring-cyan-300',
			dotClass: 'bg-cyan-400'
		},
		{
			id: 'neutral',
			label: 'Neutral / Stable',
			shortLabel: 'Neutral',
			score: 0,
			colorHex: '#71717a',
			badgeClass: 'bg-neutral-800 text-neutral-200 border-neutral-700 hover:bg-neutral-700',
			ringClass: 'ring-neutral-300',
			dotClass: 'bg-neutral-400'
		},
		{
			id: 'elevated',
			label: 'Elevated mood',
			shortLabel: 'Good',
			score: 1,
			colorHex: '#22c55e',
			badgeClass: 'bg-emerald-950/70 text-emerald-200 border-emerald-700 hover:bg-emerald-900/80',
			ringClass: 'ring-emerald-400',
			dotClass: 'bg-emerald-400'
		},
		{
			id: 'hypomania',
			label: 'Hypomania / Euphoria',
			shortLabel: 'Hypomania',
			score: 2,
			colorHex: '#eab308',
			badgeClass: 'bg-amber-950/70 text-amber-200 border-amber-600 hover:bg-amber-900/80',
			ringClass: 'ring-amber-300',
			dotClass: 'bg-amber-400'
		},
		{
			id: 'mania',
			label: 'Mania / Racing thoughts',
			shortLabel: 'Mania',
			score: 3,
			colorHex: '#ec4899',
			badgeClass:
				'bg-fuchsia-950/80 text-fuchsia-100 border-fuchsia-500 hover:bg-fuchsia-900 shadow-[0_0_16px_rgba(217,70,239,0.35)]',
			ringClass: 'ring-fuchsia-300',
			dotClass: 'bg-fuchsia-400'
		}
	];

	let {
		value = $bindable<number>(0),
		onSelect
	}: {
		value?: number;
		onSelect?: (mood: MoodLevel) => void;
	} = $props();

	function pick(mood: MoodLevel) {
		value = mood.score;
		onSelect?.(mood);
	}
</script>

<div class="flex flex-col gap-2">
	<!-- Buttons -->
	<div
		class="flex flex-wrap gap-2 sm:grid-cols-4 lg:grid-cols-7"
		role="radiogroup"
		aria-label="Mood scale"
	>
		{#each MOOD_SCALE as mood (mood.id)}
			{@const active = value === mood.score}
		{/each}
	</div>
</div>
