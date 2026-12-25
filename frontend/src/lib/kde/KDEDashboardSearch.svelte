<script lang="ts">
	import Icon from '@iconify/svelte';
	import { onDestroy, tick } from 'svelte';
	import { dash_search } from '../components/dashboard/search/search.svelte';
	import EndpointRecord from '../components/dashboard/search/EndpointRecord.svelte';
	import { toast } from '$lib/dashboard/stores/toast';

	onDestroy(() => {
		dash_search.destroy();
	});

	$effect(() => {
		if (!dash_search.search_opened) {
			dash_search.index = -1;
		}
	});
</script>

<!-- svelte-ignore a11y_no_static_element_interactions -->
{#if dash_search.search_opened}
	<div class="fixed inset-0 z-[980] bg-black/65" onclick={() => dash_search.close()}></div>

	<div
		class="fixed top-2 left-1/2 z-[999] flex w-full max-w-xl -translate-x-1/2 flex-col gap-2 rounded-md border border-neutral-800 bg-neutral-900 p-1"
	>
		{@render SearchToolbar()}

		<div bind:this={dash_search.listRef} class="flex max-h-[70vh] flex-col overflow-y-auto">
			{#if dash_search.placesEntries.length > 0}
				<div class="flex flex-col justify-center">
					{#each dash_search.placesEntries as entry, i (entry.item.name)}
						<div
							data-search-index={entry.globalIndex}
							onmouseenter={() => (dash_search.index = entry.globalIndex)}
							onclick={() => dash_search.executeItem(entry.item)}
							onkeydown={(e) => {
								e.preventDefault();
								if (e.key === 'ArrowRight') {
									dash_search.runItem(entry.item);
								}
							}}
						>
							<EndpointRecord
								name={entry.item.name}
								image={entry.item.icon}
								description={entry.item.description}
								category={entry.item.category}
								selected={entry.globalIndex === dash_search.index}
								index={i}
							/>
						</div>
					{/each}
					<div class="mx-auto my-1 h-0.5 w-full bg-neutral-800"></div>
				</div>
			{/if}

			{#if dash_search.appsEntries.length > 0}
				<div class="flex flex-col justify-center">
					{#each dash_search.appsEntries as entry, i (`apps:${entry.item.name}:${i}`)}
						<div
							data-search-index={entry.globalIndex}
							onmouseenter={() => (dash_search.index = entry.globalIndex)}
							onclick={() => dash_search.executeItem(entry.item)}
							onkeydown={(e) => {
								e.preventDefault();
								if (e.key === 'ArrowRight') {
									dash_search.runItem(entry.item);
								}
							}}
						>
							<EndpointRecord
								name={entry.item.name}
								image={entry.item.icon}
								description={entry.item.description}
								category={entry.item.category}
								selected={entry.globalIndex === dash_search.index}
								index={i}
							/>
						</div>
					{/each}
					<div class="mx-auto my-1 h-0.5 w-full bg-neutral-800"></div>
				</div>
			{/if}

			{#if dash_search.quickactionsEntries.length > 0}
				<div class="flex flex-col justify-center">
					{#each dash_search.quickactionsEntries as entry, i (`quick:${entry.item.name}:${entry.globalIndex}`)}
						<div
							data-search-index={entry.globalIndex}
							onmouseenter={() => (dash_search.index = entry.globalIndex)}
							onclick={() => dash_search.executeItem(entry.item)}
							onkeydown={(e) => {
								e.preventDefault();
								if (e.key === 'ArrowRight') {
									dash_search.runItem(entry.item);
								}
							}}
						>
							<EndpointRecord
								name={entry.item.name}
								image={entry.item.icon}
								description={entry.item.description}
								category={entry.item.category}
								selected={entry.globalIndex === dash_search.index}
								index={i}
							/>
						</div>
					{/each}
					<div class="mx-auto my-1 h-0.5 w-full bg-neutral-800"></div>
				</div>
			{/if}

			{#if dash_search.commandEntries.length > 0}
				<div class="flex flex-col justify-center">
					{#each dash_search.commandEntries as entry, i (entry.item.name)}
						<div
							data-search-index={entry.globalIndex}
							onmouseenter={() => (dash_search.index = entry.globalIndex)}
							onclick={() => dash_search.executeItem(entry.item)}
							onkeydown={(e) => {
								e.preventDefault();
								if (e.key === 'ArrowRight') {
									dash_search.runItem(entry.item);
								}
							}}
						>
							<EndpointRecord
								name={entry.item.name}
								image={entry.item.icon}
								description={entry.item.description}
								category={entry.item.category}
								selected={entry.globalIndex === dash_search.index}
								index={i}
							/>
						</div>
					{/each}
					<div class="mx-auto my-1 h-0.5 w-full bg-neutral-800"></div>
				</div>
			{/if}

			{#if dash_search.apiroutesEntries.length > 0}
				<div class="flex flex-col justify-center">
					{#each dash_search.apiroutesEntries as entry, i (`${entry.item.raw.method}:${entry.item.raw.path}:${i}`)}
						<div
							data-search-index={entry.globalIndex}
							onmouseenter={() => (dash_search.index = entry.globalIndex)}
							onclick={() => dash_search.executeItem(entry.item)}
							onkeydown={(e) => {
								e.preventDefault();
								if (e.key === 'ArrowRight') {
									dash_search.runItem(entry.item);
								}
							}}
						>
							<EndpointRecord
								name={entry.item.name}
								image={entry.item.icon}
								description={entry.item.description}
								category={entry.item.category}
								selected={entry.globalIndex === dash_search.index}
								index={i}
							/>
						</div>
					{/each}
					<div class="mx-auto my-1 h-0.5 w-full bg-neutral-800"></div>
				</div>
			{/if}
		</div>
	</div>
{/if}

{#snippet SearchToolbar()}
	<div class="flex h-8 w-full gap-1">
		<button
			type="button"
			onclick={() => {
				dash_search.setQuery('?');
				dash_search.inputRef?.focus();
			}}
			class="flex h-8 w-8 items-center justify-center rounded-md border border-neutral-900 hover:border-blue-500"
		>
			<Icon icon="ant-design:question-outlined" class="text-white" />
		</button>
		<div class="relative h-8 w-full">
			<input
				bind:this={dash_search.inputRef}
				value={dash_search.query}
				oninput={(e) => dash_search.setQuery(e.currentTarget.value)}
				placeholder="Search..."
				spellcheck={false}
				class="h-8 w-full rounded-md border border-neutral-800 bg-neutral-950 pr-8 pl-3 text-sm text-white"
			/>
			<button
				type="button"
				aria-label="Clear search"
				onclick={() => dash_search.clearQuery()}
				class="absolute top-1/2 right-2.5 -translate-y-1/2 text-sm text-white hover:text-neutral-300"
			>
				<Icon icon="entypo:erase" />
			</button>
		</div>

		<button
			type="button"
			class="flex h-8 w-8 items-center justify-center rounded-md border border-neutral-900 hover:border-blue-500"
		>
			<Icon icon="uix-solid:setup-sliders" class="text-white" />
		</button>
		<button
			type="button"
			class="flex h-8 w-8 items-center justify-center rounded-md border border-neutral-900 hover:border-blue-500"
		>
			<Icon icon="bi:pin-angle-fill" class="text-white" />
		</button>
	</div>
{/snippet}

<svelte:document
	ongamepadconnected={() => {
		toast.success('Gamepad connected');
	}}
	onkeydown={async (e) => {
		// ... Ctrl+P, Escape, ArrowUp/ArrowDown, Enter ...

		if (e.key === 'ArrowRight' && dash_search.index >= 0) {
			const item = dash_search.allResults[dash_search.index];
			if (!item) return;

			const input = dash_search.inputRef;
			const cursorAtEnd =
				!input || document.activeElement !== input || input.selectionStart === input.value.length;

			if (cursorAtEnd) {
				e.preventDefault();
				dash_search.runItem(item);
			}
		}

		if (e.ctrlKey && !e.metaKey && e.key.toLowerCase() === 'p') {
			e.preventDefault();
			dash_search.toggle();
			if (dash_search.search_opened) {
				await tick();
				dash_search.inputRef?.focus();
			}
			return;
		}

		if (!dash_search.search_opened) return;

		if (e.key === 'Escape') {
			e.preventDefault();
			dash_search.close();
			return;
		}

		if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
			e.preventDefault();
			dash_search.moveSelection(e.key === 'ArrowDown' ? 1 : -1);
			await tick();
			dash_search.scrollSelectedIntoView();
			return;
		}

		if (e.key === 'Enter' && dash_search.index >= 0 && dash_search.allResults[dash_search.index]) {
			e.preventDefault();
			dash_search.executeItem(dash_search.allResults[dash_search.index]);
		}
	}}
/>
