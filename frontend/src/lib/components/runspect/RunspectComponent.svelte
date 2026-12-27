<script lang="ts">
	import { dev } from '$app/environment';
	import { checkRunespectStatus } from '$lib/dev/runspect';
	import { debug } from '$lib/terminal/logic';
	import Icon from '@iconify/svelte';
	import { onMount } from 'svelte';

	console.log('[runespect-check] script init');

	onMount(async () => {
		console.log('[runespect-check] onMount start');
		try {
			const response = await checkRunespectStatus();
			console.log('[runespect-check] response:', response);
			debug.log(String(response.hasDebugGlobals));
		} catch (error) {
			console.error('[runespect-check] error:', error);
			debug.error(error);
		}
	});
</script>

{#if dev}
	<button
		title="Runspect (Svelte)"
		class="bg-orange-400/30 p-0.5 mt-1.5 rounded-full px-2.5 items-center justify-center border h-8 w-auto border-orange-400 flex gap-1"
	>
		<Icon icon="devicon:svelte" />
		<p class="text-white text-sm">ALT + X</p>
	</button>
{/if}
