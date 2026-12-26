<script>
	import KDEButton from '$lib/kde/KDEButton.svelte';
	import { FairlandInfo, SmeggApp } from '$lib/windows/apps';
	import SandboxWindow from './components/SandboxWindow.svelte';
</script>

<div class="p-5 w-full h-full bg-neutral-900">
	<SandboxWindow>
		<KDEButton
			icon="ant-design:upload-outlined"
			onclick={() => {
				SmeggApp.open();
			}}
			theme="icon"
			size="small"
		></KDEButton>
	</SandboxWindow>
</div>
