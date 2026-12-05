<script lang="ts">
	import Icon from '@iconify/svelte';
	import storage_service from '../storage/storage_service.svelte';

	type Props = {
		path: string;
	};

	let pathToggled: boolean = $state(false);

	let { path }: Props = $props();
</script>

<div class="row-span-1 grid grid-cols-20 border-b border-neutral-800 bg-neutral-900">
	<div class="col-span-2 flex items-center px-2">
		<button
			class="w-9 h-9 flex justify-center rounded-md items-center hover:bg-neutral-800"
			onclick={() => {
				window.history.back();
			}}
		>
			<Icon icon="akar-icons:chevron-left" />
		</button>
		<button
			class="w-9 h-9 flex justify-center rounded-md items-center hover:bg-neutral-800"
			onclick={() => {
				window.history.forward();
			}}
		>
			<Icon icon="akar-icons:chevron-right" />
		</button>
	</div>
	<div class="col-span-15 flex gap-1 cursor-text items-center bg-neutral-800 m-1.5 rounded-md px-3">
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
	<div class="col-span-3"></div>
</div>
