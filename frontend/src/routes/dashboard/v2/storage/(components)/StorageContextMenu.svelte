<script lang="ts">
	import storage_service from '../storage/storage_service.svelte';
	import Icon from '@iconify/svelte';
	import { debug } from '$lib/terminal/logic';
	import CreateNewFolderModal from './CreateNewFolderModal.svelte';
	import { CreateNewFolderComponent } from '$lib/windows/adolphin_components';
	import { randomIndex } from '$lib/windows/apps';

	type Props = {
		path: string;
	};

	let { path }: Props = $props();

	let createNewOpen = $state(false);
	let closeSubmenuTimer: ReturnType<typeof setTimeout> | undefined;
	let cf_opened: boolean = $state(false);
	let menuEl = $state<HTMLDivElement | null>(null);

	const menu = $derived(storage_service.storage_state.storage_context_menu);

	$effect(() => {
		if (!menu.open) {
			createNewOpen = false;
			clearTimeout(closeSubmenuTimer);
		}
	});

	function closeMenu() {
		createNewOpen = false;
		clearTimeout(closeSubmenuTimer);
		storage_service.CloseStorageContextMenu();
	}

	function handleOutsidePointer(e: MouseEvent) {
		if (!menu.open) return;
		const target = e.target as Node | null;
		if (menuEl && target && menuEl.contains(target)) return;
		closeMenu();
	}

	function handleKeydown(e: KeyboardEvent) {
		if (e.key === 'Escape' && menu.open) {
			if (createNewOpen) {
				createNewOpen = false;
			} else {
				closeMenu();
			}
		}
	}

	function openSubmenu() {
		clearTimeout(closeSubmenuTimer);
		createNewOpen = true;
	}

	function scheduleCloseSubmenu() {
		clearTimeout(closeSubmenuTimer);
		closeSubmenuTimer = setTimeout(() => {
			createNewOpen = false;
		}, 120);
	}

	function handleCreateFolder() {
		const index = randomIndex({ name: 'create-folder' });
		closeMenu();

		CreateNewFolderComponent.index_name(index)
			.setProps({ path, index })
			.setName('Create New Folder - Adolphin')
			.open();
	}

	function handleCreateFile() {
		closeMenu();
		debug.log('Create file in:', '/' + path);
	}
</script>

<svelte:window
	onclickcapture={handleOutsidePointer}
	oncontextmenucapture={handleOutsidePointer}
	onkeydown={handleKeydown}
/>

<CreateNewFolderModal bind:cf_opened />

{#if menu.open}
	<!-- svelte-ignore a11y_click_events_have_key_events -->
	<!-- svelte-ignore a11y_no_static_element_interactions -->
	<div
		bind:this={menuEl}
		style={`top: ${menu.y}px; left: ${menu.x}px;`}
		class="fixed z-50 min-w-70 rounded-md border border-neutral-800 bg-neutral-900 p-1 shadow-xl text-sm text-neutral-200 flex flex-col gap-0.5"
	>
		<div class="relative" onmouseenter={openSubmenu} onmouseleave={scheduleCloseSubmenu}>
			<button
				type="button"
				class="w-full flex gap-2 items-center text-left px-3 py-1.5 justify-between rounded hover:bg-blue-700/20 border border-neutral-900 hover:border-blue-700 cursor-pointer"
				onclick={(e) => {
					e.stopPropagation();
					createNewOpen = !createNewOpen;
				}}
			>
				<div class="flex gap-2 items-center">
					<Icon icon="at-icons:plus" />
					<p>Create new</p>
				</div>
				<Icon icon="akar-icons:chevron-right" />
			</button>

			{#if createNewOpen}
				<div
					onmouseenter={openSubmenu}
					onmouseleave={scheduleCloseSubmenu}
					class="absolute left-full top-0 ml-1 z-50 min-w-52 rounded-md border border-neutral-800 bg-neutral-900 p-1 shadow-xl text-sm text-neutral-200 flex flex-col gap-0.5"
				>
					<button
						type="button"
						class="w-full flex gap-2 items-center text-left px-3 py-1.5 rounded hover:bg-blue-700/20 border border-neutral-900 hover:border-blue-700 cursor-pointer"
						onclick={handleCreateFolder}
					>
						<Icon icon="akar-icons:folder-add" />
						<p>New folder</p>
					</button>

					<button
						type="button"
						class="w-full flex gap-2 items-center text-left px-3 py-1.5 rounded hover:bg-blue-700/20 border border-neutral-900 hover:border-blue-700 cursor-pointer"
						onclick={handleCreateFile}
					>
						<Icon icon="akar-icons:file" />
						<p>New file</p>
					</button>
				</div>
			{/if}
		</div>

		<div class="my-1 border-t border-neutral-800/80" role="separator"></div>

		<!-- Usunięte pozycje bez realnej funkcji w kontekście pustego miejsca/folderu:
		     Copy, Cut, Copy Link, Rename (hardcoded "siemson"), Copy Path, Delete -->
	</div>
{/if}
