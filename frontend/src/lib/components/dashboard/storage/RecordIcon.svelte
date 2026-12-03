<script lang="ts">
	import Icon from '@iconify/svelte';

	type Props = {
		file_name: string;
	};
	let { file_name }: Props = $props();
</script>

{#if file_name.endsWith('.txt')}
	<Icon width={50} height={50} icon="bi:file-earmark-text-fill" />
{/if}

