<script lang="ts">
	import KDEButton from '$lib/kde/KDEButton.svelte';
	import type { WindowBuilder } from '$lib/window/window_builder.svelte';
	import Icon from '@iconify/svelte';
	import { PickFileComponent } from '../adolphin_components';
	import { randomIndex } from '../apps';
	import { window_manager } from '$lib/window/window_manager.svelte';
	import AdolphinContent from './components/AdolphinContent.svelte';

	type Props = {
		index: string;
		view_mode?: 'select' | 'normal';
	};

	let { index, view_mode = 'normal' }: Props = $props();
</script>

{#if view_mode === 'select'}
	<div class="text-white h-full flex flex-col gap-3 p-3">
		<div class="flex justify-end">
			<KDEButton
				onclick={async () => {
					window_manager
						.getByIndexName(index)
						?.close(
							'http://localhost:8090/admin/v2/storage/get-file/images/wallpapers/fireplace.gif'
						);
				}}
			>
				wallpapers
			</KDEButton>
		</div>
	</div>
{/if}
{#if view_mode === 'normal'}
	<AdolphinContent />
{/if}
