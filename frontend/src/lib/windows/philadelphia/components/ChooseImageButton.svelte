<script lang="ts">
	import Icon from '@iconify/svelte';

	type Props = {
		onclick: () => void;
	};

	let { onclick }: Props = $props();
</script>

<button
	{onclick}
	class="flex cursor-pointer w-40 items-center h-25 text-white justify-center flex-col gap-2 group"
>
	<Icon
		icon="mdi:image-plus"
		width="100"
		height="100"
		class="text-neutral-400 group-hover:text-white"
	/>
	<p class="text-neutral-400 group-hover:text-white">Select image</p>
</button>
