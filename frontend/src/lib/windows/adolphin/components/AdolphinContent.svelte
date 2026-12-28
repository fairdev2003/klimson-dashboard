<script lang="ts">
	import AdolphinBottomBar from './AdolphinBottomBar.svelte';
	import AdolphinHeader from './AdolphinHeader.svelte';
	import AdolphinScrollArea from './AdolphinScrollArea.svelte';
	import AdolphinSidebar from './AdolphinSidebar.svelte';
</script>

<div class="w-full h-full bg-neutral-950 flex">
	<AdolphinSidebar />
	<div class="flex-1 flex-col">
		<AdolphinHeader />
		<AdolphinScrollArea />
		<AdolphinBottomBar />
	</div>
</div>
