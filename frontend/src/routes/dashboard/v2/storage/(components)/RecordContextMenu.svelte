<script lang="ts">
	import storage_service from '../storage/storage_service.svelte';
	import { base_url } from '$lib/api/api.store';
	import { get } from 'svelte/store';
	import Icon from '@iconify/svelte';
	import { api } from '$lib/api/api';
	import { debug } from '$lib/terminal/logic';
	import KDEModal from '../../../../../lib/kde/KDEModal.svelte';
	import { window_manager } from '$lib/window/window_manager.svelte';
	import Fix from './fix.svelte';
	import { FileX } from '@lucide/svelte';
	import DeleteContent from './(modal)/DeleteContent.svelte';

	import RenameContent from './(modal)/RenameContent.svelte';
	import { PhiladelphiaApp, randomIndex } from '$lib/windows/apps';
	import {
		adolphin_icon,
		DeleteRecordComponent,
		PublicToggleComponent,
		RecordInformationComponent,
		UpdateDescComponent
	} from '$lib/windows/adolphin_components';
	import ToggleResourceWindow from '$lib/windows/storage/ToggleResourceWindow.svelte';
	import { IMAGE_TYPES } from '$lib/dev/file';
	import type { V2StorageRecord } from '$lib/api/requests/storage';
	import { toast } from '$lib/dashboard/stores/toast';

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

	async function openDeleteModal(record: V2StorageRecord) {
		const index = randomIndex({ name: 'delete_record' });
		debug.log('Delete record:', record);

		DeleteRecordComponent.index_name(index)
			.setName('Delete record - Adolphin')
			.setProps({
				path,
				index,
				file_name: record.file_name,
				id: record.id
			})
			.open();
	}

	function closeMenu() {
		storage_service.CloseRecordContextMenu();
	}

	let menuEl = $state<HTMLDivElement | null>(null);

	function handleOutsidePointer(e: MouseEvent) {
		if (!menu.open) return;
		const target = e.target as Node | null;
		if (menuEl && target && menuEl.contains(target)) return;
		closeMenu();
	}
</script>

<svelte:window
	onclickcapture={handleOutsidePointer}
	oncontextmenucapture={handleOutsidePointer}
	onkeydown={handleKeydown}
/>

{#if menu.open && menu.storage_record}
	<!-- svelte-ignore a11y_click_events_have_key_events -->
	<!-- svelte-ignore a11y_no_static_element_interactions -->
	<div
		bind:this={menuEl}
		style={`top: ${menu.y}px; left: ${menu.x}px;`}
		onclick={(e) => e.stopPropagation()}
		class="fixed z-50 min-w-70 rounded-md border border-neutral-800 bg-neutral-900 p-1 shadow-xl text-sm text-neutral-200 flex flex-col gap-0.5"
	>
		<button
			type="button"
			class="w-full flex gap-2 items-center text-left px-3 py-1.5 rounded hover:bg-blue-700/20 border border-neutral-900 hover:border-blue-700 cursor-pointer"
			onclick={() => {
				const record = menu.storage_record!;
				closeMenu();
				storage_service.onDoubleClickRecord(record);
			}}
		>
			<Icon icon="at-icons:play" />
			<p>
				{menu.storage_record.file_type === 'folder' ? 'Open folder' : 'Open'}
			</p>
		</button>

		{#if menu.storage_record.file_type !== 'folder' && IMAGE_TYPES.has(menu.storage_record?.file_type)}
			<button
				type="button"
				class="w-full flex gap-2 items-center text-left px-3 py-1.5 rounded hover:bg-blue-700/20 border border-neutral-900 hover:border-blue-700 cursor-pointer"
				onclick={async () => {
					const record = menu.storage_record!;
					closeMenu();

					PhiladelphiaApp.index_name(
						`$phil-${
							typeof crypto !== 'undefined' && 'randomUUID' in crypto
								? crypto.randomUUID().slice(0, 6)
								: Math.random().toString(36).slice(2, 8)
						}`
					)
						.setName(`Philadelphia - ${record.file_name}`)
						.setProps({
							src: `${get(base_url)}/admin/v2/storage/get-file${record.path}/${record.file_name}`
						});

					PhiladelphiaApp.open();
				}}
			>
				<Icon icon="withicons-soft3d:palm-tree" />
				<p>Open in "Philadelphia"</p>
			</button>
		{/if}
		<button
			type="button"
			class="w-full flex gap-2 items-center text-left px-3 py-1.5 rounded hover:bg-blue-700/20 border border-neutral-900 hover:border-blue-700 cursor-pointer"
			onclick={async () => {
				const record = menu.storage_record;
				const index = randomIndex();
				closeMenu();

				RecordInformationComponent.index_name(index)
					.setName('Record Information - Adolphin')
					.setProps({ record, index })
					.open();
			}}
		>
			<Icon icon="mdi:information-outline" />
			<p>Open in "Information"</p>
		</button>

		<div class="my-1 border-t border-neutral-800/80" role="separator"></div>

		{#if menu.storage_record.file_type !== 'folder'}
			<button
				type="button"
				class="w-full flex gap-2 items-center text-left px-3 py-1.5 rounded hover:bg-blue-700/20 border border-neutral-900 hover:border-blue-700 cursor-pointer"
				onclick={() => {
					const record = menu.storage_record!;
					closeMenu();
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
				const record = menu.storage_record;
				closeMenu();
				if (record?.id) {
					storage_service.SetCutRecordId(record.id);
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
				const record = menu.storage_record;
				closeMenu();
				if (record) {
					storage_service.CopyLinkRecord(record);
				}
			}}
		>
			<Icon icon="carbon:copy-link" />
			<p>Copy Link</p>
		</button>

		<button
			type="button"
			class="w-full flex gap-2 items-center text-left px-3 py-1.5 rounded hover:bg-blue-700/20 border border-neutral-900 hover:border-blue-700 cursor-pointer"
			onclick={() => {
				const record = menu.storage_record;
				closeMenu();
				if (record) {
					storage_service.CopyPath(record);
				}
			}}
		>
			<Icon icon="gg:path-intersect" />
			<p>Copy Path</p>
		</button>

		<div class="my-1 border-t border-neutral-800/80" role="separator"></div>

		<button
			type="button"
			class="w-full flex gap-2 items-center text-left px-3 py-1.5 rounded hover:bg-blue-700/20 border border-neutral-900 hover:border-blue-700 cursor-pointer"
			onclick={async () => {
				const record = menu.storage_record;
				closeMenu();

				const code =
					typeof crypto !== 'undefined' && 'randomUUID' in crypto
						? crypto.randomUUID().slice(0, 6)
						: Math.random().toString(36).slice(2, 8);
				const uniqueTerminalID = `rename_storage_record-${code}`;
				const promise = await window_manager
					.index_name(uniqueTerminalID)
					.setName('Renaming: ' + record?.file_name)
					.setComponent(RenameContent)
					.setIcon('withicons-plush:trash-x')
					.setCloseOnBackdrop(false)
					.setHeight('auto')
					.setWidth('25rem')
					.setModal(false)
					.setProps({ record, path, terminal_index: uniqueTerminalID });

				promise.open();
			}}
		>
			<Icon icon="mdi:rename-box" />
			<p>Rename</p>
		</button>

		<button
			type="button"
			class="w-full flex gap-2 items-center text-left px-3 py-1.5 rounded hover:bg-blue-700/20 border border-neutral-900 hover:border-blue-700 cursor-pointer"
			onclick={async () => {
				const id = menu.storage_record?.id;
				const description = menu.storage_record?.description;
				const index = randomIndex({ name: 'change-desc' });
				closeMenu();

				UpdateDescComponent.index_name(index)
					.setName('Update description - Adolphin')
					.setProps({ id, description, index, path })
					.open();
			}}
		>
			<Icon icon="mdi:file-document-edit-outline" />
			<p>Change Description</p>
		</button>

		<button
			type="button"
			class="w-full flex gap-2 items-center text-left px-3 py-1.5 rounded hover:bg-blue-700/20 border border-neutral-900 hover:border-blue-700 cursor-pointer"
			onclick={async () => {
				const id = menu.storage_record?.id;
				const file_name = menu.storage_record?.file_name;
				const index = randomIndex({ name: 'change-desc' });
				const public_resource = menu.storage_record?.public;
				closeMenu();

				PublicToggleComponent.index_name(index)
					.setName("Update resource's visibility - Adolphin")
					.setProps({ id, file_name, index, path, public_resource })
					.open();
			}}
		>
			<Icon icon={menu.storage_record.public ? 'mdi:eye-off-outline' : 'mdi:eye-outline'} />
			<p>{menu.storage_record.public ? 'Make private' : 'Make public'}</p>
		</button>

		<div class="my-1 border-t border-neutral-800/80" role="separator"></div>

		<button
			onclick={(event) => {
				const record = menu.storage_record;
				event.stopPropagation();
				closeMenu();
				if (record) {
					openDeleteModal(record);
				} else {
					toast.show(
						{
							message: 'Record is null',
							type: 'warning',
							duration: 3000,
							icon: adolphin_icon,
							title: 'Error spotted',
							header: 'Adolphin - Error'
						},
						true
					);
				}
			}}
			type="button"
			class="w-full flex gap-2 items-center text-left px-3 py-1.5 rounded hover:bg-red-800/40 cursor-pointer"
		>
			<Icon icon="ant-design:delete-filled" />
			<p>Delete</p>
		</button>
	</div>
{/if}
