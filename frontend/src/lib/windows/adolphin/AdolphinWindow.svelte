<script lang="ts">
	import AdolphinSidebar from './components/AdolphinSidebar.svelte';
	import AdolphinHeader from './components/AdolphinHeader.svelte';
	import AdolphinScrollArea from './components/AdolphinScrollArea.svelte';
	import AdolphinBottomBar from './components/AdolphinBottomBar.svelte';
	import type { AdolphinWindowProps } from './helpers/adolphin.types';

	let { index, view_mode = 'normal', accept = [] }: AdolphinWindowProps = $props();
</script>

<div class="w-full h-full bg-neutral-950 flex">
	<AdolphinSidebar />
	<div class="flex-1 flex-col">
		<AdolphinHeader {index} />
		<AdolphinScrollArea {accept} {view_mode} {index} />
		<AdolphinBottomBar {accept} />
	</div>
</div>
