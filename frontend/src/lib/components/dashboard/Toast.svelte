<script lang="ts">
	import { debugOn } from '$lib/dashboard/stores/persist';
	import { toast, type Toast } from '$lib/dashboard/stores/toast';
	import Icon from '@iconify/svelte';
	import { X } from '@lucide/svelte';
	import { flip } from 'svelte/animate';
	import { blur, fly, scale } from 'svelte/transition';

	const colors = {
		success: 'bg-green-600',
		error: 'bg-red-600',
		info: 'bg-neutral-800',
		warning: 'bg-yellow-700 text-black'
	};

	// Reaktywne odliczanie czasu tylko gdy są toasty
	let now = $state(Date.now());
	let interval: any;

	$effect(() => {
		if ($toast.length > 0) {
			interval = setInterval(() => {
				now = Date.now();
				// Sprawdzanie czy któryś toast powinien zniknąć
				$toast.forEach((t) => {
					if (now - t.createdAt >= t.duration) {
						toast.remove(t.id);
					}
				});
			}, 50);
		} else {
			clearInterval(interval);
		}
		return () => clearInterval(interval);
	});

	function getProgress(t: Toast) {
		const elapsed = now - t.createdAt;
		const percentage = 100 - (elapsed / t.duration) * 100;
		return Math.max(0, Math.min(100, percentage));
	}
</script>

<div
	class="absolute z-201 flex flex-col gap-3 transition-all duration-300 w-full max-w-sm px-4"
	class:bottom-20={$debugOn}
	class:bottom-5={!$debugOn}
>
	{#each $toast as t (t.id)}
		<div
			animate:flip={{ duration: 300 }}
			transition:scale={{ duration: 400, start: 0.8 }}
			class="flex flex-col rounded-md relative overflow-hidden text-white shadow-xl bg-neutral-950 border border-neutral-800"
		>
			<div class="h-7 w-full relative items-center flex bg-neutral-900 border-b border-neutral-800">
				<div class="h-0.5 w-full mr-1 absolute bottom-0">
					<div class="h-full bg-blue-500" style="width: {getProgress(t)}%"></div>
				</div>

				<div class="px-2 items-center gap-1 flex w-full">
					{#if t.icon}
						{#if t.icon.includes('http')}
							<img
								src={t.icon}
								alt="window-icon"
								class="shrink-0 text-neutral-300 w-5 h-5 rounded-full"
							/>
						{:else}
							<Icon icon={t.icon} class="shrink-0 text-neutral-300" />
						{/if}
					{/if}
					<div class="flex justify-between w-full">
						<p class="text-sm">{t.title}</p>
						<button
							onclick={async () => {
								toast.remove(t.id);
							}}
							class="text-neutral-400 p-0.5 rounded-md hover:text-white justify-center hover:bg-white/20 items-center"
						>
							<Icon icon="biskit:close" class="" />
						</button>
					</div>
				</div>
			</div>
			<div class="px-4 flex justify-between py-2">
				<div class="flex flex-col">
					<p>{t.header}</p>
					<p class="text-sm">
						{t.message}
					</p>
					<p class="text-xs text-neutral-400 w-3/4">
						{t.place}
					</p>
				</div>
			</div>
		</div>
	{/each}
</div>
