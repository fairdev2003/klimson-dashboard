<script lang="ts">
	import { checkRunespectStatus } from '$lib/dev/runspect';
	import { debug } from '$lib/terminal/logic';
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
