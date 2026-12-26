<script lang="ts">
	import { invalidateAll } from '$app/navigation';
	import KDEButton from '$lib/kde/KDEButton.svelte';
	import KDEInput from '$lib/kde/KDEInput.svelte';
	import { debug } from '$lib/terminal/logic';
	import Icon from '@iconify/svelte';
	import axios from 'axios';
	import storage_service from '../../../routes/dashboard/v2/storage/storage/storage_service.svelte';
	import { api } from '$lib/api/api';
	import { window_manager } from '$lib/window/window_manager.svelte';

	type Props = {
		path: string;
		index: string;
	};

	let { path, index }: Props = $props();

	let folderName = $state('');

	async function createFolder() {
		try {
			const response = await api.storage_v2.CreateFolder(
				folderName,
				storage_service.storage_state.storage_path
			);

			debug.system(response.data);

			await invalidateAll();
			window_manager.getByIndexName(index)?.close();
		} catch (error) {
			if (axios.isAxiosError(error)) {
				debug.log(error.response?.data);
			}
		}
	}
</script>

<div class="text-white flex-col p-2">
	<!-- message where you see the path -->
	<p class="text-sm">Create new folder in '/{path}'</p>

	<!-- folder creation -->
	<div class="px-5 flex gap-2 items-center">
		<Icon icon="ant-design:folder-filled" width="90" height="90" class="text-blue-400" />
		<KDEInput width="full" bind:value={folderName} />
	</div>
	<div class="flex justify-end p-1">
		<KDEButton
			size="small"
			icon="icon-park-solid:correct"
			theme="transparent"
			onclick={async () => await createFolder()}
		>
			OK
		</KDEButton>
		<KDEButton
			size="small"
			icon="clarity:cancel-line"
			theme="transparent"
			onclick={() => {
				window_manager.getByIndexName(index)?.close();
			}}
		>
			Cancel
		</KDEButton>
	</div>
</div>
