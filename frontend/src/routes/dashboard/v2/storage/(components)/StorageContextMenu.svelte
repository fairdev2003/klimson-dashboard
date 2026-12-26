<script lang="ts">
	import storage_service from '../storage/storage_service.svelte';
	import { base_url } from '$lib/api/api.store';
	import { get } from 'svelte/store';
	import Icon from '@iconify/svelte';
	import { api } from '$lib/api/api';
	import { debug } from '$lib/terminal/logic';
	import CreateNewFolderModal from './CreateNewFolderModal.svelte';
	import { window_manager } from '$lib/window/window_manager.svelte';
	import CreateNewFolderWindow from '$lib/windows/storage/CreateNewFolderWindow.svelte';
	import { CreateNewFolderComponent } from '$lib/windows/adolphin_components';
	import { randomIndex } from '$lib/windows/apps';

	type Props = {
		path: string;
	};

	let { path }: Props = $props();

	let createNewOpen = $state(false);
	let closeSubmenuTimer: ReturnType<typeof setTimeout> | undefined;
	let cf_opened: boolean = $state(false);

	const menu = $derived(storage_service.storage_state.storage_context_menu);

	$effect(() => {
		if (!menu.open) {
			createNewOpen = false;
			clearTimeout(closeSubmenuTimer);
		}
	});

	function handleWindowClick() {
		if (menu.open) {
			createNewOpen = false;
			storage_service.CloseStorageContextMenu();
		}
	}

	function handleKeydown(e: KeyboardEvent) {
		if (e.key === 'Escape' && menu.open) {
			if (createNewOpen) {
				createNewOpen = false;
			} else {
				storage_service.CloseStorageContextMenu();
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

		CreateNewFolderComponent.index_name(index)
			.setProps({ path, index })
			.setName('Create New Folder - Adolphin')
			.open();
	}

	function handleCreateFile() {
		createNewOpen = false;
		storage_service.CloseStorageContextMenu();
		debug.log('Create file in:', '/' + path);
	}
</script>

<svelte:window onclick={handleWindowClick} onkeydown={handleKeydown} />

<CreateNewFolderModal bind:cf_opened />

{#if menu.open}
	<!-- svelte-ignore a11y_click_events_have_key_events -->
	<!-- svelte-ignore a11y_no_static_element_interactions -->
	<div
		style={`top: ${menu.y}px; left: ${menu.x}px;`}
		onclick={(e) => e.stopPropagation()}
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

		<button
			type="button"
			class="w-full flex gap-2 items-center text-left px-3 py-1.5 rounded hover:bg-blue-700/20 border border-neutral-900 hover:border-blue-700 cursor-pointer"
			onmouseenter={() => (createNewOpen = false)}
			onclick={() => {}}
		>
			<Icon icon="akar-icons:copy" />
			<p>Copy</p>
		</button>

		<button
			type="button"
			class="w-full flex gap-2 items-center text-left px-3 py-1.5 rounded hover:bg-blue-700/20 border border-neutral-900 hover:border-blue-700 cursor-pointer"
			onmouseenter={() => (createNewOpen = false)}
			onclick={() => {
				if (menu.storage_record && menu.storage_record.id) {
					storage_service.SetCutRecordId(menu.storage_record.id);
				}
			}}
		>
			<Icon icon="akar-icons:cut" />
			<p>Cut</p>
		</button>

		<button
			type="button"
			class="w-full flex gap-2 items-center text-left px-3 py-1.5 rounded hover:bg-blue-700/20 border border-neutral-900 hover:border-blue-700 cursor-pointer"
			onmouseenter={() => (createNewOpen = false)}
			onclick={() => {
				if (menu.storage_record) {
					storage_service.CopyLinkRecord(menu.storage_record);
				}
			}}
		>
			<Icon icon="carbon:copy-link" />
			<p>Copy Link</p>
		</button>

		<button
			type="button"
			class="w-full flex gap-2 items-center text-left px-3 py-1.5 rounded hover:bg-blue-700/20 border border-neutral-900 hover:border-blue-700 cursor-pointer"
			onmouseenter={() => (createNewOpen = false)}
			onclick={async () => {
				try {
					const response = await api.storage_v2.RenameRecord('/' + path, {
						old_name: menu.storage_record?.name,
						new_name: 'siemson'
					});
					debug.log(response);
				} catch (error) {}
			}}
		>
			<Icon icon="ant-design:edit-filled" />
			<p>Rename</p>
		</button>

		<button
			type="button"
			class="w-full flex gap-2 items-center text-left px-3 py-1.5 rounded hover:bg-blue-700/20 border border-neutral-900 hover:border-blue-700 cursor-pointer"
			onmouseenter={() => (createNewOpen = false)}
			onclick={() => {
				if (menu.storage_record) {
					storage_service.CopyPath(menu.storage_record);
				}
			}}
		>
			<Icon icon="gg:path-intersect" />
			<p>Copy Path</p>
		</button>

		<button
			type="button"
			class="w-full flex gap-2 items-center text-left px-3 py-1.5 rounded hover:bg-red-800/40 cursor-pointer"
			onmouseenter={() => (createNewOpen = false)}
			onclick={() => {}}
		>
			<Icon icon="ant-design:delete-filled" />
			<p>Delete</p>
		</button>
	</div>
{/if}
