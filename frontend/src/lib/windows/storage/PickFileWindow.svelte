<script lang="ts">
	import KDEButton from '$lib/kde/KDEButton.svelte';
	import type { WindowInstance } from '$lib/window/window.types';
	import { window_manager } from '$lib/window/window_manager.svelte';

	type Props = {
		index: string;
	};

	let { index }: Props = $props();
</script>

<p>Skur2wiel</p>

<div class="h-120">
	<div class="flex text-white">
		<KDEButton
			onclick={() => {
				window_manager
					.getByIndexName(index)
					?.close('http://localhost:8090/admin/v2/storage/get-file/images/dogs/candi/candi2.jpg');
			}}
		>
			Candi 2
		</KDEButton>
		<KDEButton
			onclick={() => {
				window_manager
					.getByIndexName(index)
					?.close(
						'http://localhost:8090/admin/v2/storage/get-file/images/dogs/candi/candiiiiiiiiiiii.jpg'
					);
			}}
		>
			Candiiii
		</KDEButton>
		<KDEButton
			onclick={() => {
				window_manager
					.getByIndexName(index)
					?.close(
						'http://localhost:8090/admin/v2/storage/get-file/images/dogs/candi/jurek_candi.jpg'
					);
			}}
		>
			Jurek Candi
		</KDEButton>
		<KDEButton
			onclick={() => {
				window_manager.getByIndexName(index)?.close();
			}}
		>
			cacncel
		</KDEButton>
	</div>
</div>
