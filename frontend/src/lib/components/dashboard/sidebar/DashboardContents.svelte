<script lang="ts">
	import Dashboard from '$lib/dashboard/dashboard.svelte';
	import Icon from '@iconify/svelte';
	import SidebarItem from './SidebarItem.svelte';
</script>

<div class="flex flex-col px-2 gap-2 overflow-auto pb-40">
	{#if !Dashboard.state.sidebarChild}
		{#each Dashboard.constants.SidebarContents as content, i}
			<SidebarItem {content} />
		{/each}
	{:else}
		<div class="flex flex-col gap-2 overflow-auto">
			<button
				onclick={() => {
					Dashboard.state.sidebarChild = undefined;
				}}
				class="h-8 w-full normal rounded-md relative flex items-center group overflow-hidden"
			>
				<div class="flex w-full items-center relative gap-2 px-4">
					<Icon icon="akar-icons:chevron-left" />
					<p class="text-sm">Back</p>
				</div>
			</button>
			{#each Dashboard.state.sidebarChild.child as content, i}
				<SidebarItem {content} />
			{/each}
		</div>
	{/if}
</div>

<style>
	@import 'tailwindcss';

	.selected {
		@apply bg-blue-500 border-blue-500 text-white transition-colors;
	}

	.normal {
		@apply hover:bg-blue-600/20 border border-neutral-900 hover:border-blue-500 text-neutral-400 transition-colors;
	}
</style>
