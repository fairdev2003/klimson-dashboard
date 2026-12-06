<script lang="ts">
	import Folders from '../(components)/Folders.svelte';
	import Information from '../(components)/StorageInformation.svelte';
	import StorageContent from '../(components)/StorageContent.svelte';
	import StorageHeader from '../(components)/StorageHeader.svelte';
	import { Rows } from '@lucide/svelte';
	import StorageTerminal from '../(components)/StorageTerminal.svelte';
	import { debug } from '$lib/terminal/logic';
	import StorageContextMenu from '../(components)/StorageContextMenu.svelte';

	let terminalOpened: boolean = $state(false);

	let { children, params } = $props();
</script>

<div class="grid h-full grid-rows-20">
	<StorageHeader path={'/' + params.path} />
	<div
		class:row-span-19={!terminalOpened}
		class:row-span-14={terminalOpened}
		class="grid min-h-0 grid-cols-20 content"
	>
		<Folders />
		{@render children()}
		<Information />
	</div>
	<StorageTerminal bind:opened={terminalOpened} />
</div>

<svelte:document
	onkeydown={(e) => {
		if (e.ctrlKey && !e.altKey && !e.metaKey && e.code === 'Backquote') {
			e.preventDefault();
			terminalOpened = !terminalOpened;
		}
	}}
/>

<svelte:head>
	<title>[DEV] Private Storage</title>
	<meta name="description" content="Storage Manager" />
</svelte:head>
