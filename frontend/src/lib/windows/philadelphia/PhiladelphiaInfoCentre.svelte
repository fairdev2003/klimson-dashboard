<script>
	import Dashboard from '$lib/dashboard/dashboard.svelte';
	import { Versions } from '$lib/dashboard/versions';
	import Icon from '@iconify/svelte';
</script>

<div class="text-white w-full mb-10">
	<div class="flex items-center gap-4 border-b border-neutral-800 px-5 py-4 text-neutral-100">
		<div
			class="flex h-20 w-20 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-neutral-700/70 bg-neutral-950 shadow-sm"
		>
			<Icon icon="withicons-soft3d:palm-tree" width="50" height="50" />
		</div>

		<div class="min-w-0">
			<h2 class="truncate text-xl font-semibold text-white">Philadelphia</h2>
			<p class="text-sm text-neutral-400">Media Player</p>
		</div>
	</div>

	<div class="flex flex-col gap-1 mt-4">
		<div class="flex gap-3 justify-center">
			<p class="text-sm w-1/3 text-right">Software:</p>
			<p class="text-sm w-1/2">Philadelphia Software</p>
		</div>
		<div class="flex gap-3 justify-center">
			<p class="text-sm w-1/3 text-right">Publisher:</p>
			<p class="text-sm w-1/2">Klimson</p>
		</div>
		<div class="flex gap-3 justify-center">
			<p class="text-sm w-1/3 text-right">Version:</p>
			<p class="text-sm w-1/2">{Versions.PHILADELPHIA}</p>
		</div>
		<div class="flex gap-3 justify-center">
			<p class="text-sm w-1/3 text-right">Last Updated:</p>
			<p class="text-sm w-1/2">Friday, December 25 at 2026 at 11:40 PM</p>
		</div>
	</div>
</div>
