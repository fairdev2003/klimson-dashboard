<script>
	import { window_manager } from '$lib/window/window_manager.svelte';
	import Icon from '@iconify/svelte';
</script>

<div class="relative rounded-md border border-neutral-900 p-2 hover:border-blue-500">
	<Icon
		icon="fa-regular:window-maximize"
		width="20"
		height="20"
		class={window_manager.list.length > 0 ? 'text-blue-500' : 'text-white'}
	/>
	<span
		class="size-4 absolute rounded-full text-neutral-700 flex items-center justify-center -bottom-1 -right-1 text-sm bg-white"
	>
		{window_manager.list.length}
	</span>
</div>
