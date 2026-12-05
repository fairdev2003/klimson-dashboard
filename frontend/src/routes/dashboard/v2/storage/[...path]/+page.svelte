<script>
	import StorageContent from '../(components)/StorageContent.svelte';

	let { data, params } = $props();
</script>

<StorageContent storage_records={data.storage_records} />
