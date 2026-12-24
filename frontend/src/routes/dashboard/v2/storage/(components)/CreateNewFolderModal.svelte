<script lang="ts">
	import KDEModal from '../../../../../lib/window/KDEModal.svelte';

	type Props = {
		cf_opened: boolean;
	};

	let { cf_opened = $bindable() }: Props = $props();
</script>

<KDEModal
	windowName={'Create new folder — Mango'}
	windowIcon={'fluent-emoji-flat:mango'}
	bind:opened={cf_opened}
>
	<div class="p-2">
		<p class="text-sm">Create new folder content modal</p>
	</div>
</KDEModal>
