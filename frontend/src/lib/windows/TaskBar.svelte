<script lang="ts">
	import TaskbarItem from '$lib/components/dashboard/search/TaskbarItem.svelte';
	import { window_manager } from '$lib/window/window_manager.svelte';
</script>

<div class="flex gap-1">
	{#each window_manager.list as item (item.id)}
		<TaskbarItem {item} />
	{/each}
</div>
