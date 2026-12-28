<script lang="ts">
	import Icon from '@iconify/svelte';

	type Props = {
		onclick: () => void;
	};

	let { onclick }: Props = $props();
</script>

<button
	{onclick}
	class="flex cursor-pointer w-40 h-25 items-center text-white justify-center flex-col gap-2 group"
>
	<Icon
		icon="mdi:open-in-app"
		width="100"
		height="100"
		class="text-neutral-400 group-hover:text-white"
	/>
	<p class="text-neutral-400 group-hover:text-white">Select from explorer</p>
</button>
