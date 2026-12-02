<script lang="ts">
	import { goto } from '$app/navigation';
	import type { V2StorageRecord } from '$lib/api/requests/storage';
	import { storage_logic } from '$lib/dashboard/storage/storage.svelte';
	import Icon from '@iconify/svelte';
	import { scale } from 'svelte/transition';
	import RecordIcon from './RecordIcon.svelte';

	type Props = {
		storage_record: V2StorageRecord;
		path: string;
	};

	let showInfo = $state(false);

	let { storage_record, path }: Props = $props();
</script>

<div
	onclick={() => {
		if (storage_record.file_type === 'folder') {
			console.log('Storage record: ', storage_record);

			storage_logic.selected_path = path;
			console.log('Path', storage_logic.selected_path);

			return;
		}
	}}
	class="w-40 min-h-24 flex justify-center flex-col items-center gap-y-3 text-xs h-auto p-3 rounded-lg cursor-pointer bg-neutral-800/60 text-white relative break-all"
>
	<RecordIcon file_name={storage_record.file_name} />
	{storage_record.file_name}
</div>
