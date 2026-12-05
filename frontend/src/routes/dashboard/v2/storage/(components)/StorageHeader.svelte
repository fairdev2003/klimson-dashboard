<script lang="ts">
	import storage_service from '../storage/storage_service.svelte';

	type Props = {
		path: string;
	};

	let pathToggled: boolean = $state(false);

	let { path }: Props = $props();
</script>

<div class="row-span-1 grid grid-cols-20 border-b border-neutral-800 bg-neutral-900">
	<div class="col-span-2"></div>
	<div class="col-span-16 flex gap-1 cursor-text items-center bg-neutral-800 m-1.5 rounded-md px-3">
		{#if pathToggled}
			<input bind:value={path} />
		{:else}
			<div
				class="flex"
				onclick={() => {
					pathToggled = !path;
				}}
			>
				{#each path.split('/') as pathName}
					<p>/{pathName}</p>
				{/each}
			</div>
		{/if}
	</div>
	<div class="col-span-2"></div>
</div>
