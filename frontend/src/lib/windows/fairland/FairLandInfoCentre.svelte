<script lang="ts">
	import Icon from '@iconify/svelte';
	import { FairlandInfo } from '../apps';
	import { window_manager } from '$lib/window/window_manager.svelte';
	import { Versions } from '$lib/dashboard/versions';
	import KDEButton from '$lib/kde/KDEButton.svelte';
	import { useWindow } from '$lib/window/window_context';

	type Props = {
		index_name: string;
	};

	let { index_name }: Props = $props();

	const win = useWindow();

	function handleChangeName() {
		console.log(win);
		const new_name = 'About Wayland :3';
		if (!win) return;

		if (win.name !== new_name) {
			win.name = new_name;
			win.icon = 'https://api.klimson.dev/interface/bucket/wayland.webp';
		} else {
			win.name = 'About Fairland';
			win.icon = 'https://api.klimson.dev/interface/bucket/fairland.webp';
		}
	}
</script>

<div class="text-white w-full mb-4">
	<div class="flex items-center gap-4 border-b border-neutral-800 px-5 py-4 text-neutral-100">
		<div
			class="flex h-20 w-20 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-neutral-700/70 bg-neutral-950 shadow-sm"
		>
			<img
				src="https://api.klimson.dev/interface/bucket/fairland.webp"
				alt="Fairland"
				class="h-15 w-15 object-cover"
			/>
		</div>

		<div class="min-w-0">
			<h2 class="truncate text-xl font-semibold text-white">Fairland</h2>
			<p class="text-sm text-neutral-400">Klimson Dashboard Window Manager</p>
		</div>
	</div>

	<div class="flex flex-col gap-1 mt-4">
		<div class="flex gap-3 justify-center">
			<p class="text-sm w-1/3 text-right">Software:</p>
			<p class="text-sm w-1/2">Fairland Software</p>
		</div>
		<div class="flex gap-3 justify-center">
			<p class="text-sm w-1/3 text-right">Publisher:</p>
			<p class="text-sm w-1/2">Klimson</p>
		</div>
		<div class="flex gap-3 justify-center">
			<p class="text-sm w-1/3 text-right">Version:</p>
			<p class="text-sm w-1/2">{Versions.FAIRLAND_VERSION}</p>
		</div>
		<div class="flex gap-3 justify-center">
			<p class="text-sm w-1/3 text-right">Last Updated:</p>
			<p class="text-sm w-1/2">Saturday, December 26 at 2026 at 12:33 PM</p>
		</div>

		<div class="flex justify-end px-2">
			<KDEButton onclick={handleChangeName} icon="withicons-soft3d:edit" theme="base">
				Change Name
			</KDEButton>
		</div>
	</div>
</div>
