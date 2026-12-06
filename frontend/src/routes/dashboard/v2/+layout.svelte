<script lang="ts">
	import Folders from './storage/(components)/Folders.svelte';
	import StorageHeader from './storage/(components)/StorageHeader.svelte';
	import StorageInformation from './storage/(components)/StorageInformation.svelte';
	import StorageTerminal from './storage/(components)/StorageTerminal.svelte';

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
		<StorageInformation />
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
