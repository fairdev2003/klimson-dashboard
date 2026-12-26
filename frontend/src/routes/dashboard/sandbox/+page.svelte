<script>
	import KDEButton from '$lib/kde/KDEButton.svelte';
	import KDEInput from '$lib/kde/KDEInput.svelte';
	import { FairlandInfo, SmeggApp } from '$lib/windows/apps';
	import SandboxWindow from './components/SandboxWindow.svelte';

	let value = $state('');
</script>

<div class="p-5 w-full h-full bg-neutral-900">
	<SandboxWindow></SandboxWindow>
</div>
