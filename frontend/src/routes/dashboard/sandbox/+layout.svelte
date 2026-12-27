<script lang="ts">
	import SandboxWindow from './components/SandboxWindow.svelte';

	let { children } = $props();
</script>

<div class="p-5 w-full h-full bg-neutral-900">
	<SandboxWindow>
		{@render children?.()}
	</SandboxWindow>
</div>
