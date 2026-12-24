<script lang="ts">
	import { invalidateAll } from '$app/navigation';
	import { api } from '$lib/api/api';
	import { base_url } from '$lib/api/api.store';
	import type { V2StorageRecord } from '$lib/api/requests/storage';
	import { debug } from '$lib/terminal/logic';
	import { window_manager } from '$lib/window/window_manager.svelte';
	import Icon from '@iconify/svelte';
	import { get } from 'svelte/store';

	type Props = {
		record: V2StorageRecord;
		path: string;
		terminal_index: string;
	};

	let { record, path, terminal_index }: Props = $props();

	let value: string = $state(record.file_name);

	async function RenameRecord() {
		try {
			const response = await api.storage_v2.RenameRecord('/' + path, {
				old_name: record.file_name,
				new_name: value
			});
			debug.log(response);
			await invalidateAll();
			window_manager.closeByIndexName(terminal_index);
		} catch (error) {
			debug.error(error);
		}
	}

	const src = `${get(base_url)}/admin/v2/storage/get-file${record.path}/${record.file_name}`;
</script>

<div class="p-2 text-white flex flex-col gap-2">
	<img
		src={`${get(base_url)}/admin/v2/storage/get-file${record.path}/${record.file_name}`}
		alt=""
		class="w-full h-30 object-contain"
	/>
	<div class="relative w-full h-8">
		<input
			placeholder="Search..."
			spellcheck={false}
			bind:value
			class="h-8 w-full text-sm bg-neutral-950 border border-neutral-800 rounded-md"
		/>
		<Icon icon="entypo:erase" class="absolute right-3 top-1/2 -translate-y-1/2" />
	</div>

	<div class="flex justify-end">
		<button
			onclick={RenameRecord}
			type="button"
			class="h-8 px-2 flex gap-1 justify-center rounded-md items-center border border-neutral-900 hover:border-blue-500"
		>
			<Icon icon="ic:baseline-drive-file-rename-outline" />
			<p class="text-sm">Rename</p>
		</button>
	</div>
</div>
