<script lang="ts">
	import { base_url } from '$lib/api/api.store';
	import type { V2StorageRecord } from '$lib/api/requests/storage';
	import { images } from '$lib/dashboard/stores/images';
	import { get } from 'svelte/store';
	import ChooseImageButton from './components/ChooseImageButton.svelte';
	import LatestImagesButton from './components/LatestImagesButton.svelte';
	import ChooseImageWithExplorer from './components/ChooseImageWithExplorer.svelte';
	import Icon from '@iconify/svelte';
	import { AdolphinApp, randomIndex } from '../apps';
	import { PickFileComponent } from '../adolphin_components';
	import PickFileWindow from '../storage/PickFileWindow.svelte';
	import KDEButton from '$lib/kde/KDEButton.svelte';
	import { IMAGE_TYPE_LIST, IMAGE_TYPES } from '$lib/dev/file';

	type Props = {
		record?: V2StorageRecord;
		src?: string;
	};

	let { record, src = $bindable() }: Props = $props();

	let image: string = $state('');
</script>

{#if src}
	<div class="relative h-full w-120 group overflow-hidden">
		<div
			class="absolute top-5 left-5 opacity-0 transition-opacity duration-150 group-hover:opacity-100 pointer-events-none group-hover:pointer-events-auto"
		>
			<KDEButton
				icon="at-icons:cross"
				className="bg-neutral-900 size-10"
				theme="icon"
				onclick={() => {
					src = '';
				}}
			></KDEButton>
		</div>
		<img {src} alt="" class="h-full object-contain mx-auto" />
	</div>
{:else}
	<div class="flex justify-center gap-15 w-200 h-160 flex-col items-center">
		<div class="flex flex-col gal-5 items-center">
			<Icon width="100" height="100" icon="withicons-soft3d:palm-tree" />
			<h1 class="text-bold text-white text-xl">Welcome in Philadelphia</h1>
			<p class="text-neutral-400">Image Viewer</p>
		</div>
		<div class="flex gap-20 border-neutral-700 border p-5 rounded-md">
			<ChooseImageButton
				onclick={async () => {
					const index = randomIndex({ name: 'pick' });
					console.log('pick:', index);
					const result = (await PickFileComponent.index_name(index)
						.setProps({ index: index, view_mode: 'select' })
						.onClose(() => {
							src = '';
						})
						.setName('Pick file - Adolphin')
						.open()) as string | undefined;

					src = result;
				}}
			/>
			<LatestImagesButton onclick={() => {}} />
			<ChooseImageWithExplorer
				onclick={async () => {
					const index = randomIndex({ name: 'adolphin' });
					console.log('pick:', index);
					const result = (await AdolphinApp.index_name(index)
						.setProps({ index, view_mode: 'select', accept: IMAGE_TYPE_LIST })
						.setName('Pick file - Adolphin')
						.open()) as string | undefined;

					src = result;
				}}
			/>
		</div>
	</div>
{/if}
