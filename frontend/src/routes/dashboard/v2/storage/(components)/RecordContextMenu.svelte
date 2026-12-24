<script lang="ts">
	import storage_service from '../storage/storage_service.svelte';
	import { base_url } from '$lib/api/api.store';
	import { get } from 'svelte/store';
	import Icon from '@iconify/svelte';
	import { api } from '$lib/api/api';
	import { debug } from '$lib/terminal/logic';
	import KDEModal from '../../../../../lib/window/KDEModal.svelte';
	import { window_manager } from '$lib/window/window_manager.svelte';
	import Fix from './fix.svelte';
	import { FileX } from '@lucide/svelte';

	type Props = {
		path: string;
	};

	let { path }: Props = $props();

	const menu = $derived(storage_service.storage_state.record_context_menu);

	function handleWindowClick() {
		if (menu.open) {
			storage_service.CloseRecordContextMenu();
		}
	}

	function handleKeydown(e: KeyboardEvent) {
		if (e.key === 'Escape' && menu.open) {
			storage_service.CloseRecordContextMenu();
		}
	}

	const promise = window_manager
		.index_name<{ itemId: string; itemName: string | undefined }, boolean>('delete_storage_record')
		.setName('Deleting: ' + menu.storage_record?.file_name)
		.setComponent(Fix)
		.setIcon('withicons-plush:trash-x')
		.setCloseOnBackdrop(false)
		.setProps({ itemId: '1', itemName: menu.storage_record?.file_name })
		.setWidth('45rem')
		.setModal(false);

	const promise2 = window_manager
		.index_name<{ itemId: string; itemName: string | undefined }, boolean>('delete_storage_record2')
		.setName('Deleting2: ' + menu.storage_record?.file_name)
		.setComponent(Fix)
		.setCloseOnBackdrop(false)
		.setProps({ itemId: '2', itemName: menu.storage_record?.file_name })
		.setWidth('45rem')
		.setModal(false);

	async function openDeleteModal(record: { id: string; name: string | undefined }) {
		storage_service.CloseRecordContextMenu();

		promise.open();

		debug.system(window_manager.get('delete_storage_record')?.name);

		try {
			// Tu okno już jest w mapie (o ile singleton nie przechwycił starszego):
			const activeWin = window_manager.getByIndexName('delete_storage_record');
			debug.log(activeWin?.name ?? title);

			const confirmed = await promise;
			console.log('[WM] closed with:', confirmed);
		} catch (err) {
			console.error('[WM] open failed:', err);
		}
	}
</script>

<svelte:window onclick={handleWindowClick} onkeydown={handleKeydown} />

{#if menu.open && menu.storage_record}
	<!-- svelte-ignore a11y_click_events_have_key_events -->
	<!-- svelte-ignore a11y_no_static_element_interactions -->
	<div
		style={`top: ${menu.y}px; left: ${menu.x}px;`}
		onclick={(e) => e.stopPropagation()}
		class="fixed z-50 min-w-70 rounded-md border border-neutral-800 bg-neutral-900 p-1 shadow-xl text-sm text-neutral-200 flex flex-col gap-0.5"
	>
		<button
			type="button"
			class="w-full flex gap-2 items-center text-left px-3 py-1.5 rounded hover:bg-blue-700/20 border border-neutral-900 hover:border-blue-700 cursor-pointer"
			onclick={() => {
				const record = menu.storage_record!;
				storage_service.CloseStorageContextMenu();
				storage_service.onDoubleClickRecord(record);
			}}
		>
			<Icon icon="at-icons:play" />
			<p>
				{menu.storage_record.file_type === 'folder' ? 'Open folder' : 'Open'}
			</p>
		</button>

		<button
			type="button"
			class="w-full flex gap-2 items-center text-left px-3 py-1.5 rounded hover:bg-blue-700/20 border border-neutral-900 hover:border-blue-700 cursor-pointer"
			onclick={() => {}}
		>
			<Icon icon="akar-icons:copy" />
			<p>Copy</p>
		</button>
		{#if menu.storage_record.file_type !== 'folder'}
			<button
				type="button"
				class="w-full flex gap-2 items-center text-left px-3 py-1.5 rounded hover:bg-blue-700/20 border border-neutral-900 hover:border-blue-700 cursor-pointer"
				onclick={() => {
					const record = menu.storage_record!;
					storage_service.DownloadFile(record);
				}}
			>
				<Icon icon="akar-icons:download" />
				<p>Download</p>
			</button>
		{/if}

		<button
			type="button"
			class="w-full flex gap-2 items-center text-left px-3 py-1.5 rounded hover:bg-blue-700/20 border border-neutral-900 hover:border-blue-700 cursor-pointer"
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
			onclick={(event) => {
				window_manager.closeByIndexName('delete_storage_record');
			}}
			type="button"
			class="w-full flex gap-2 items-center text-left px-3 py-1.5 rounded hover:bg-red-800/40 cursor-pointer"
		>
			<Icon icon="ant-design:delete-filled" />
			<p>Close All</p>
		</button>

		<button
			onclick={(event) => {
				event.stopPropagation();
				openDeleteModal({ id: '1', name: menu.storage_record?.file_name });
			}}
			type="button"
			class="w-full flex gap-2 items-center text-left px-3 py-1.5 rounded hover:bg-red-800/40 cursor-pointer"
		>
			<Icon icon="ant-design:delete-filled" />
			<p>Delete</p>
		</button>
	</div>
{/if}
