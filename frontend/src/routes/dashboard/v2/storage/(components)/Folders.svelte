<script>
	import Icon from '@iconify/svelte';
</script>

<div class="col-span-2 bg-neutral-900 border-r border-neutral-800 w-full px-1">
	<p class="text-sm p-1 px-2 text-neutral-400">Places</p>
	<button
		class="flex items-center p-1.5 px-2 gap-1.5 text-neutral-200 text-sm w-full rounded-md bg-blue-600/20"
	>
		<Icon icon="ant-design:home-outlined" width="20" height="20" />
		<p>Home</p>
	</button>
	<p class="text-sm p-1 px-2 text-neutral-400">Devices</p>
	<div class="flex gap-1 p-1 px-2 text-sm items-center">
		<Icon icon="carbon:vmdk-disk" />
		<div class="flex flex-col w-full">
			<p class="text-sm">root</p>
			<div class="h-1 w-full bg-blue-500"></div>
		</div>
	</div>
</div>
