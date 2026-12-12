<script>
	import Dashboard from '$lib/dashboard/dashboard.svelte';

	let { children } = $props();
</script>

<div class="grid grid-rows-20 h-full w-full bg-neutral-900">
	<div class="row-span-1 flex items-center bg-neutral-900 border-b border-neutral-800">
		<h2 class="text-lg mx-4">{Dashboard.state.sidebarItem?.name}</h2>
	</div>
	<div class="flex row-span-19 flex-col w-3xl mx-auto">
		{@render children()}
	</div>
</div>
