<script lang="ts">
	import { base_url } from '$lib/api/api.store';
	import type { V2StorageRecord } from '$lib/api/requests/storage';
	import { images } from '$lib/dashboard/stores/images';
	import { get } from 'svelte/store';
	import ChooseImageButton from './components/ChooseImageButton.svelte';
	import LatestImagesButton from './components/LatestImagesButton.svelte';
	import ChooseImageWithExplorer from './components/ChooseImageWithExplorer.svelte';
	import Icon from '@iconify/svelte';

	type Props = {
		record?: V2StorageRecord;
		src: string;
	};

	let { record, src }: Props = $props();
</script>

{#if src}
	<div class="relative h-full w-full overflow-hidden">
		<img {src} alt="" class="h-full w-full object-contain" />
	</div>
{:else}
	<div class="flex justify-center gap-15 flex-col items-center w-full h-full">
		<div class="flex flex-col gal-5 items-center">
			<Icon width="100" height="100" icon="withicons-soft3d:palm-tree" />
			<h1 class="text-bold text-white text-xl">Welcome in Philadelphia</h1>
			<p class="text-neutral-400">Image Viewer</p>
		</div>
		<div class="flex gap-20 border-neutral-700 border p-5 rounded-md">
			<ChooseImageButton />
			<LatestImagesButton />
			<ChooseImageWithExplorer />
		</div>
	</div>
{/if}
