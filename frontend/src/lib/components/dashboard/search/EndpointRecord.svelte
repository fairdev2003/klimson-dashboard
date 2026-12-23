<script lang="ts">
	import Icon from '@iconify/svelte';

	type SearchRecord = {
		name?: string;
		description?: string;
		image?: string;
		category?: string;
		selected: boolean;
	};

	let {
		name = 'Example name',
		description = 'Example descriptive description about this',
		image = 'https://api.klimson.dev/interface/bucket/klimson.dev/sfm/sfm.png',
		category = 'Games',
		selected = $bindable(false)
	}: SearchRecord = $props();
</script>

<div
	class="w-full h-9 flex items-center gap-4 border border-neutral-900 hover:bg-blue-500/20 hover:border-blue-500 rounded-md"
>
	<div class="w-1/3 flex gap-1 items-center justify-end">
		<Icon icon={image} />
	</div>
	<p class="text-neutral-300 text-sm">{name}</p>
</div>

<style>
	@import 'tailwindcss';

	.selected {
		@apply bg-blue-500/20 border-blue-500;
	}
</style>
