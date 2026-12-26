<script>
	import { Versions } from '$lib/dashboard/versions';
</script>

<div class="text-white w-full mb-10">
	<div class="flex items-center gap-4 border-b border-neutral-800 px-5 py-4 text-neutral-100">
		<div
			class="flex h-20 w-20 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-neutral-700/70 bg-neutral-950 shadow-sm"
		>
			<img
				src="https://api.klimson.dev/interface/bucket//adolfin.jpeg"
				alt="Adolphin"
				class="h-full w-full object-cover"
			/>
		</div>

		<div class="min-w-0">
			<h2 class="truncate text-xl font-semibold text-white">Adolphin</h2>
			<p class="text-sm text-neutral-400">File Manager</p>
		</div>
	</div>

	<div class="flex flex-col gap-1 mt-4">
		<div class="flex gap-3 justify-center">
			<p class="text-sm w-1/3 text-right">Software:</p>
			<p class="text-sm w-1/2">Adolphin Software</p>
		</div>
		<div class="flex gap-3 justify-center">
			<p class="text-sm w-1/3 text-right">Publisher:</p>
			<p class="text-sm w-1/2">Klimson</p>
		</div>
		<div class="flex gap-3 justify-center">
			<p class="text-sm w-1/3 text-right">Version:</p>
			<p class="text-sm w-1/2">{Versions.ADOLPHIN_VERSION}</p>
		</div>
		<div class="flex gap-3 justify-center">
			<p class="text-sm w-1/3 text-right">Last Updated:</p>
			<p class="text-sm w-1/2">Friday, December 25 at 2026 at 7:57 PM</p>
		</div>
	</div>
</div>
