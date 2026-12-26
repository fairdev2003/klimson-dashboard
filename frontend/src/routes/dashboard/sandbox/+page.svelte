<script>
	import KDEButton from '$lib/kde/KDEButton.svelte';
	import { FairlandInfo } from '$lib/windows/apps';
</script>

<div class="p-5 w-full h-full bg-neutral-900">
	<KDEButton
		icon="ant-design:upload-outlined"
		onclick={() => {
			FairlandInfo.open();
		}}
		theme="icon"
		size="small"
	></KDEButton>
</div>
