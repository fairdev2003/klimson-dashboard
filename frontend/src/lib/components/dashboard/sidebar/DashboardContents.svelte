<script lang="ts">
	import Dashboard from '$lib/dashboard/dashboard.svelte';
	import { type SidebarItemType } from './sidebar.types';
	import SidebarItem from './SidebarItem.svelte';
</script>

<div class="flex flex-col px-2 gap-2 overflow-auto pb-40">
	{#each Dashboard.constants.SidebarContents as content, i}
		<SidebarItem {content} />
	{/each}
</div>
