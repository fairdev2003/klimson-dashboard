<script lang="ts">
	import { invalidateAll } from '$app/navigation';
	import { api } from '$lib/api/api';
	import { debug } from '$lib/terminal/logic';
	import { useWindow } from '$lib/window/window_context';
	import { window_manager } from '$lib/window/window_manager.svelte';
	import Icon from '@iconify/svelte';
	import axios from 'axios';

	type Props = {
		id: number;
		terminal_index: string;
	};

	let { id, terminal_index }: Props = $props();

	const win = useWindow();

	async function deleteFileOrFolder() {
		try {
			const response = await api.storage_v2.RemoveFile(String(id));

			debug.system(response.data);
			await invalidateAll();
		} catch (error) {
			if (axios.isAxiosError(error)) {
				debug.log(error.response?.data);
			}
		}
	}
</script>

<div class="text-white p-3">
	<p>Are you sure you want delete record with id {id}?</p>

	<button
		onclick={async () => {
			await deleteFileOrFolder();
		}}
		type="button"
		class="h-9 px-2 flex gap-1 justify-center rounded-md items-center border border-neutral-900 hover:border-blue-500"
	>
		<Icon icon="ant-design:trash" />
		<p class="text-sm">Upload</p>
	</button>
</div>
