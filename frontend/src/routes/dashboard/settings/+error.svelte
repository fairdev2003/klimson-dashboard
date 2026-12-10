<script lang="ts">
	import { goto, invalidateAll } from '$app/navigation';
	import { page } from '$app/state'; // Svelte 5 style
	import Button from '$lib/components/Button.svelte';
	import { onMount } from 'svelte';

	onMount(() => {
		invalidateAll();
	});
</script>
