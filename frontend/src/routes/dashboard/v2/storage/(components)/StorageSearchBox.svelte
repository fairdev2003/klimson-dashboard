<script>
	import Icon from '@iconify/svelte';
	import storage_service from '../storage/storage_service.svelte';

	$effect(() => {
		if (storage_service.search.searchState.opened) {
			storage_service.search.inputEl?.focus();
			storage_service.search.inputEl?.select();
		}
	});
</script>

{#if storage_service.search.searchState.opened}
	<div class="bg-neutral-900 flex flex-col p-1 gap-0.5">
		<div class="flex gap-0.5">
			<div class="relative w-full h-8">
				<input
					bind:this={storage_service.search.inputEl}
					placeholder="Search..."
					spellcheck={false}
					value={storage_service.search.searchState.query}
					oninput={(e) => storage_service.search.handleInput(e.currentTarget.value)}
					class="h-8 w-full text-sm bg-neutral-950 border border-neutral-800 rounded-md"
				/>
				<Icon icon="entypo:erase" class="absolute right-3 top-1/2 -translate-y-1/2" />
			</div>

			<button
				type="button"
				class="h-8 px-2 flex gap-1 justify-center rounded-md items-center border border-neutral-900 hover:border-blue-500"
			>
				<Icon icon="bx:filter-alt" />
				<p class="text-sm mr-1">Filter</p>
				<Icon icon="akar-icons:chevron-down" />
			</button>

			<button
				onclick={() => {
					storage_service.search.closeSearch();
				}}
				type="button"
				class="h-8 px-2 flex gap-1 justify-center rounded-md items-center border border-neutral-900 hover:border-blue-500"
			>
				<Icon icon="ant-design:close-outlined" />
			</button>
		</div>
		<div class="flex gap-0.5">
			<button
				onclick={() => {
					storage_service.search.setScope('here');
				}}
				type="button"
				class:bg-neutral-800={storage_service.search.searchState.scope === 'here'}
				class="h-8 px-2 flex gap-1 justify-center rounded-md items-center border border-neutral-900 hover:border-blue-500"
			>
				<p class="text-sm text-neutral-300">Here</p>
			</button>
			<button
				onclick={() => {
					storage_service.search.setScope('everywhere');
				}}
				type="button"
				class:bg-neutral-800={storage_service.search.searchState.scope === 'everywhere'}
				class="h-8 px-2 flex gap-1 justify-center rounded-md items-center border border-neutral-900 hover:border-blue-500"
			>
				<p class="text-sm text-neutral-300">Everywhere</p>
			</button>
		</div>
	</div>
{/if}

<svelte:document
	onkeydown={(e) => {
		if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'f') {
			e.preventDefault();
			storage_service.search.searchState.opened = !storage_service.search.searchState.opened;
		}
	}}
/>
