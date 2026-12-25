<script lang="ts">
	import Icon from '@iconify/svelte';

	type SearchRecord = {
		id?: string;
		name?: string;
		description?: string;
		image?: string;
		category?: string;
		selected: boolean;
		index?: number;
	};

	const uid = $props.id();

	let {
		id,
		name = 'Example name',
		description = 'Example descriptive description about this',
		image = 'https://api.klimson.dev/interface/bucket/klimson.dev/sfm/sfm.png',
		category = 'Games',
		selected = $bindable(false),
		index = -1
	}: SearchRecord = $props();

	const recordId = $derived(id ?? uid);
</script>

<div
	id={recordId}
	class="w-full h-10 select-none flex items-center gap-4 border border-neutral-900 hover:bg-blue-500/20 hover:border-blue-500 rounded-md"
	class:selected
>
	<div class="w-1/3 flex gap-4 text-white items-center justify-end">
		{#if index === 0}
			<p class="text-neutral-400 text-sm">{category}</p>
		{/if}
		{#if image}
			{#if image.includes('https')}
				<img src={image} class="shrink-0 text-neutral-300 w-6 h-6 rounded-full" />
			{:else}
				<Icon icon={image} />
			{/if}
		{/if}
	</div>
	<div class="flex min-w-0 flex-1 items-center gap-2">
		<p class="shrink-0 whitespace-nowrap text-sm text-neutral-300">{name}</p>
		{#if selected}
			<p class="min-w-0 flex-1 truncate text-sm text-neutral-400">{description}</p>
		{/if}
	</div>
</div>

<style>
	@import 'tailwindcss';

	.selected {
		@apply bg-blue-500/20 border-blue-500;
	}
</style>
