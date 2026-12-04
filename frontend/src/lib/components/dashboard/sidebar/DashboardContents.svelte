<script lang="ts">
	import Dashboard from '$lib/dashboard/dashboard.svelte';
	import { type SidebarItemType } from './sidebar.types';
	import SidebarItem from './SidebarItem.svelte';
</script>

<div class="flex flex-col mt-3 px-2 gap-2 overflow-auto pb-40">
	<p class="text-xs font-bold uppercase text-blue-400 px-4 pb-2">Dashboard contents</p>
	{#each Dashboard.constants.SidebarContents as content, i}
		<SidebarItem {content} />
	{/each}
</div>
