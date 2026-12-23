<script lang="ts">
	import Icon from '@iconify/svelte';
	import { tick } from 'svelte';
	import { cubicIn } from 'svelte/easing';
	import { fly, slide } from 'svelte/transition';
	import { dash_search } from './search.svelte';
	import EndpointRecord from './EndpointRecord.svelte';
	import Dashboard from '$lib/dashboard/dashboard.svelte';

	let index = $state(-1);
	let query = $state('');

	const filteredItems = $derived.by(() => {
		const q = query.trim().toLowerCase();
		const items = Dashboard.constants.SidebarContents;
		if (!q) return items;
		return items.filter(
			(item) =>
				item.name.toLowerCase().includes(q) ||
				item.description?.toLowerCase().includes(q) ||
				item.category?.toLowerCase().includes(q)
		);
	});

	function moveSelection(delta: number) {
		const total = filteredItems.length;
		if (total === 0) {
			index = -1;
			return;
		}
		if (index === -1) {
			index = delta > 0 ? 0 : total - 1;
			return;
		}
		index = (index + delta + total) % total;
	}

	function closeSearch() {
		dash_search.search_opened = false;
		index = -1;
	}

	$effect(() => {
		if (!dash_search.search_opened) {
			index = -1;
		}
	});
</script>

{#if dash_search.search_opened}
	<div class="fixed inset-0 z-[998] bg-black/65" onclick={closeSearch}></div>

	<div
		class="fixed top-2 flex flex-col gap-2 left-1/2 z-[999] w-full max-w-xl -translate-x-1/2 rounded-md border border-neutral-800 bg-neutral-900 p-1"
	>
		{@render SearchToolbar()}

		<div class="flex flex-col max-h-[70vh] overflow-y-auto">
			{#each filteredItems as sidebar, i (sidebar.name)}
				<div data-search-index={i} onmouseenter={() => (index = i)}>
					<EndpointRecord
						name={sidebar.name}
						image={sidebar.icon}
						description={sidebar.description}
						category={sidebar.category}
						selected={i === index}
					/>
				</div>
			{/each}
		</div>
	</div>
{/if}

{#snippet SearchToolbar()}
	<div class="flex gap-1 w-full h-8">
		<button
			type="button"
			class="w-8 h-8 flex justify-center rounded-md items-center border border-neutral-900 hover:border-blue-500"
		>
			<Icon icon="ant-design:question-outlined" class="text-white" />
		</button>
		<div class="relative h-8 w-full">
			<input
				bind:this={dash_search.inputRef}
				bind:value={query}
				oninput={() => (index = filteredItems.length > 0 ? 0 : -1)}
				placeholder="Search..."
				spellcheck={false}
				class="h-8 w-full rounded-md border border-neutral-800 bg-neutral-950 pr-8 pl-3 text-sm text-white"
			/>
			<button
				type="button"
				aria-label="Clear search"
				onclick={() => {
					query = '';
					index = -1;
					dash_search.inputRef?.focus();
				}}
				class="absolute top-1/2 right-2.5 -translate-y-1/2 text-sm text-white hover:text-neutral-300"
			>
				<Icon icon="entypo:erase" />
			</button>
		</div>

		<button
			type="button"
			class="w-8 h-8 flex justify-center rounded-md items-center border border-neutral-900 hover:border-blue-500"
		>
			<Icon icon="uix-solid:setup-sliders" class="text-white" />
		</button>
		<button
			type="button"
			class="w-8 h-8 flex justify-center rounded-md items-center border border-neutral-900 hover:border-blue-500"
		>
			<Icon icon="bi:pin-angle-fill" class="text-white" />
		</button>
	</div>
{/snippet}

<svelte:document
	onkeydown={async (e) => {
		if (e.ctrlKey && !e.metaKey && e.key.toLowerCase() === 'p') {
			e.preventDefault();
			dash_search.search_opened = !dash_search.search_opened;
			if (dash_search.search_opened) {
				index = -1;
				await tick();
				dash_search.inputRef?.focus();
			}
			return;
		}

		if (!dash_search.search_opened) return;

		if (e.key === 'Escape') {
			e.preventDefault();
			closeSearch();
			return;
		}

		if (e.key === 'ArrowDown') {
			e.preventDefault();
			moveSelection(1);
			await tick();
			document
				.querySelector(`[data-search-index="${index}"]`)
				?.scrollIntoView({ block: 'nearest' });
			return;
		}

		if (e.key === 'ArrowUp') {
			e.preventDefault();
			moveSelection(-1);
			await tick();
			document
				.querySelector(`[data-search-index="${index}"]`)
				?.scrollIntoView({ block: 'nearest' });
			return;
		}

		if (e.key === 'Enter' && index >= 0 && filteredItems[index]) {
			e.preventDefault();
			// tu podepnij nawigację / akcję dla filteredItems[index], np. goto(filteredItems[index].href)
			closeSearch();
		}
	}}
/>
