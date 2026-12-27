<script lang="ts">
	import KDEButton from '$lib/kde/KDEButton.svelte';
	import { window_manager } from '$lib/window/window_manager.svelte';

	type Props = {
		index: string;
	};

	let { index }: Props = $props();
</script>

<p>Skur2wiel</p>

<KDEButton
	onclick={() => {
		window_manager.getByIndexName(index)?.data;
	}}
>
	Pick file
</KDEButton>
