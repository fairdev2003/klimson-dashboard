<script lang="ts">
	import Icon from '@iconify/svelte';
	import { onDestroy } from 'svelte';
	import { window_manager } from '$lib/window/window_manager.svelte';
	import type { WindowInstance } from '$lib/window/window.types';

	let { item }: { item: WindowInstance } = $props();

	let hovered = $state(false);
	let hideTimeout: ReturnType<typeof setTimeout> | null = null;

	function showPreview() {
		if (hideTimeout) {
			clearTimeout(hideTimeout);
			hideTimeout = null;
		}
		hovered = true;
	}

	function scheduleHidePreview() {
		if (hideTimeout) clearTimeout(hideTimeout);
		hideTimeout = setTimeout(() => {
			hovered = false;
		}, 120);
	}

	onDestroy(() => {
		if (hideTimeout) clearTimeout(hideTimeout);
	});

	let boxW = $state(0);
	let boxH = $state(0);
	let contentW = $state(0);
	let contentH = $state(0);

	const previewScale = $derived.by(() => {
		if (!boxW || !boxH || !contentW || !contentH) return 0.25;
		return Math.min(boxW / contentW, boxH / contentH, 1);
	});
</script>

<!-- svelte-ignore a11y_no_static_element_interactions -->
<div class="relative h-full w-full" onmouseenter={showPreview} onmouseleave={scheduleHidePreview}>
	<button
		type="button"
		onclick={() => {
			window_manager.toggleMinimize(item.id);
		}}
		class={`group relative flex h-10 w-10 items-center justify-center border border-transparent hover:bg-blue-500/30 ${
			item.minimized ? 'border-neutral-800 bg-neutral-800' : 'bg-blue-500/30'
		}`}
	>
		{#if item.icon}
			{#if item.icon.includes('https')}
				<img
					src={item.icon}
					alt=""
					class="h-5 w-5 shrink-0 rounded-full object-cover text-neutral-300"
				/>
			{:else}
				<Icon icon={item.icon} class="h-7 w-7 shrink-0 text-neutral-300" />
			{/if}
		{/if}
		<div
			class={`absolute top-0 h-1 w-full group-hover:bg-blue-500 ${
				item.minimized ? 'bg-neutral-700' : 'bg-blue-500'
			}`}
		></div>
	</button>

	{#if hovered}
		<div
			onmouseenter={showPreview}
			onmouseleave={scheduleHidePreview}
			class="absolute transition-discrete delay-75 top-full left-1/2 z-[1200] -translate-x-1/2 pt-2"
		>
			<div
				class="flex flex-col gap-1.5 rounded-md border w-70 border-neutral-700 bg-neutral-900/95 p-1.5 shadow-xl backdrop-blur"
			>
				<div
					class="flex items-center justify-between gap-1.5 px-1 text-xs font-medium text-neutral-200"
				>
					<div class="flex justify-between min-w-0 w-full items-center gap-1.5">
						<div class="flex gap-1.5">
							{#if item.icon}
								{#if item.icon.includes('https')}
									<img
										src={item.icon}
										alt=""
										class="h-3.5 w-3.5 shrink-0 rounded-full object-cover"
									/>
								{:else}
									<Icon icon={item.icon} class="h-3.5 w-3.5 shrink-0 text-neutral-300" />
								{/if}
							{/if}
							<span class="truncate">{item.name}</span>
						</div>
						<button
							onclick={async () => {
								window_manager.get(item.id)?.close();
							}}
							class="text-neutral-400 p-1 rounded-md hover:text-white justify-center hover:bg-white/20 items-center"
						>
							<Icon icon="biskit:close" class="" />
						</button>
					</div>
				</div>

				<div
					bind:clientWidth={boxW}
					bind:clientHeight={boxH}
					class="relative h-30 my-2 verflow-hidden rounded bg-neutral-900"
				>
					<div
						class="pointer-events-none absolute top-1/2 left-1/2 w-full transform-gpu"
						style={`transform: translate(-50%, -50%) scale(${previewScale});`}
					>
						<div
							bind:clientWidth={contentW}
							class="backdrop-blur-xl w-full"
							bind:clientHeight={contentH}
						>
							<div class="w-full h-full">
								<item.component {...item.props} />
							</div>
						</div>
					</div>
				</div>
			</div>
		</div>
	{/if}
</div>
