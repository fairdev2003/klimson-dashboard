<script>
	import { onMount } from 'svelte';
	import StorageContent from '../(components)/StorageContent.svelte';
	import { invalidateAll } from '$app/navigation';

	let { data, params } = $props();
</script>

<StorageContent storage_records={data.storage_records} path={params.path} />
