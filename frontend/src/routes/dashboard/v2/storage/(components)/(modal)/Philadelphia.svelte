<script lang="ts">
	import { base_url } from '$lib/api/api.store';
	import type { V2StorageRecord } from '$lib/api/requests/storage';
	import { get } from 'svelte/store';

	type Props = {
		record: V2StorageRecord;
	};

	let { record }: Props = $props();

	const src = `${get(base_url)}/admin/v2/storage/get-file${record.path}/${record.file_name}`;
</script>

<div class="relative h-full w-full overflow-hidden">
	<img {src} alt="" class="h-full w-full object-contain" />
</div>
