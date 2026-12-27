<script lang="ts">
	import { locale } from '$lib/dashboard/dashboard.svelte';
	import Icon from '@iconify/svelte';

	type Locale = 'pl-PL' | 'en-US';
	let currentTime = $state('');
	let currentDate = $state('');
	let currentWeek = $state('');

	const activeLocale = $derived<Locale>(
		$locale?.toLowerCase().startsWith('en') ? 'en-US' : 'pl-PL'
	);

	const updateDateTime = () => {
		const now = new Date();
		currentTime = now.toLocaleTimeString(activeLocale, {
			hour: '2-digit',
			minute: '2-digit',
			second: '2-digit'
		});
		currentDate = now.toLocaleDateString(activeLocale, {
			day: 'numeric',
			month: 'short'
		});
		currentWeek = now.toLocaleDateString(activeLocale, {
			weekday: 'short'
		});
	};

	$effect(() => {
		updateDateTime();
		const interval = setInterval(updateDateTime, 1000);
		return () => clearInterval(interval);
	});

	function cycleLocale(e: MouseEvent) {
		e.stopPropagation();
		$locale = activeLocale === 'pl-PL' ? 'en-US' : 'pl-PL';
	}
</script>

<button
	type="button"
	onclick={cycleLocale}
	title="Switch locale (PL / US)"
	class="border-r border-b gap-1 px-2 border-neutral-800 items-start justify-center w-80 h-20 flex flex-col text-left hover:bg-neutral-900/40 transition-colors"
>
	<div class="flex justify-between items-center w-full pr-1">
		<div class="flex gap-1 px-2 items-center min-w-0">
			<Icon icon="material-symbols:schedule" class="shrink-0" />
			<p class="truncate text-sm">Time</p>
		</div>
		<p class="text-xs text-neutral-400 truncate shrink-0">
			{currentWeek}, {currentDate}
		</p>
	</div>

	<div class="w-full flex items-center gap-2 px-2">
		<p class="text-sm text-neutral-400 tabular-nums shrink-0">{currentTime}</p>

		<div class="w-full h-1 bg-neutral-700 flex overflow-hidden rounded-full">
			<div
				class="h-1 bg-green-500 transition-all duration-300"
				class:w-full={activeLocale === 'en-US'}
			></div>
		</div>

		<p class="text-xs text-neutral-400 shrink-0">
			{activeLocale === 'pl-PL' ? 'PL' : 'US'}
		</p>
	</div>
</button>
