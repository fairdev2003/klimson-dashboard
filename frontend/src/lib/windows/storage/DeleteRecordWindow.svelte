<script lang="ts">
	import { invalidateAll } from '$app/navigation';
	import { debug } from '$lib/terminal/logic';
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

	async function deleteFolder() {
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
