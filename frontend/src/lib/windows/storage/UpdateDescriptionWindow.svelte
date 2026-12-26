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
		file_name: string;
		index: string;
		id: number;
		description: string;
	};

	let { file_name, index, description, id }: Props = $props();

	let descriptionName = $state(description);

	async function updateDesc() {
		try {
			const response = await api.storage_v2.ChangeDescription({ id, description: descriptionName });

			debug.system(response);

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
	<p class="text-sm">Update name for record with name '/{file_name}'</p>

	<!-- folder creation -->
	<div class="px-2 flex gap-2 my-4 items-center">
		<div class="size-8 bg-neutral-800 rounded-md flex items-center justify-center">
			<Icon icon="basil:edit-alt-solid" />
		</div>
		<KDEInput width="full" bind:value={descriptionName} />
	</div>
	<div class="flex justify-end p-1">
		<KDEButton
			size="small"
			icon="icon-park-solid:correct"
			theme="transparent"
			onclick={async () => await updateDesc()}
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
