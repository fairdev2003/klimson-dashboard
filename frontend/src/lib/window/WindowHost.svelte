<script lang="ts">
	import { window_manager } from './window_manager.svelte';
	import KDEModal from '../kde/KDEModal.svelte';

	function handleKeydown(e: KeyboardEvent) {
		if (e.ctrlKey && !e.shiftKey && e.key.toLowerCase() === 'd') {
			e.preventDefault();
			window_manager.toggleMinimizeAll();
		}
	}
</script>

<svelte:window onkeydown={handleKeydown} />

{#each window_manager.list as win (win.id)}
	{@const Content = win.component}
	<KDEModal
		opened={true}
		minimized={Boolean(win.minimized)}
		bind:windowName={win.name}
		windowIcon={win.icon}
		zIndex={win.zIndex}
		width={win.meta.width}
		height={win.meta.height}
		modal={win.meta.modal}
		cords={win.meta.cords}
		info_component={win.info_component}
		closeOnBackdrop={win.meta.closeOnBackdrop}
		onFocus={() => window_manager.focus(win.id)}
		onClose={() => {
			window_manager.close(win.id);
		}}
		onMinimize={() => window_manager.minimize(win.id)}
	>
		<Content
			{...win.props}
			windowId={win.id}
			close={(result?: unknown) => window_manager.close(win.id, result)}
		/>
	</KDEModal>
{/each}
