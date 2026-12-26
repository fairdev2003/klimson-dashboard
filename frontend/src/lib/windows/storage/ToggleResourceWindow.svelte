<script lang="ts">
	import { invalidateAll } from '$app/navigation';
	import { debug } from '$lib/terminal/logic';
	import axios from 'axios';
	import storage_service from '../../../routes/dashboard/v2/storage/storage/storage_service.svelte';
	import { api } from '$lib/api/api';
	import { window_manager } from '$lib/window/window_manager.svelte';
	import KDEButton from '$lib/kde/KDEButton.svelte';
	import Icon from '@iconify/svelte';

	type Props = {
		path: string;
		index: string;
		file_name: string;
		id: number;
		public_resource: boolean;
	};

	let { path, index, file_name, public_resource, id }: Props = $props();

	async function makeResourcePublic() {
		try {
			const response = await api.storage_v2.ChangeVisibility({ id, public: true });

			debug.system(response);

			await invalidateAll();
			window_manager.getByIndexName(index)?.close();
		} catch (error) {
			if (axios.isAxiosError(error)) {
				debug.log(error.response?.data);
			}
		}
	}

	async function makeResourcePrivate() {
		try {
			const response = await api.storage_v2.ChangeVisibility({ id, public: false });

			debug.system(response);

			await invalidateAll();
			window_manager.getByIndexName(index)?.close();
		} catch (error) {
			if (axios.isAxiosError(error)) {
				debug.log(error.response?.data);
			}
		}
	}
</script>

<div class="text-white flex-col p-2">
	<!-- resource visibility confirmation -->
	<div class="px-5 flex gap-10 items-center">
		<Icon icon="at-icons:danger" width="90" height="90" class="text-orange-400" />
		<div class="flex flex-col gap-3 my-5">
			<p class="text-sm">Do you really want to change this resource's visibility?</p>
			<code class="text-sm font-stretch-105%">
				{path === '/' ? '' : path.replace(/\/+$/, '')}/{file_name.replace(/^\/+/, '')}
			</code>
			{#if !public_resource}
				<p class="text-sm font-bold">Now: Private resource</p>
			{:else}
				<p class="text-sm font-bold">Now: Public resource</p>
			{/if}
		</div>
	</div>
	<div class="flex justify-end p-1 gap-2">
		{#if !public_resource}
			<KDEButton
				size="small"
				icon="icon-park-solid:correct"
				theme="transparent"
				onclick={async () => await makeResourcePublic()}
			>
				Make public
			</KDEButton>
		{:else}
			<KDEButton
				size="small"
				icon="icon-park-solid:correct"
				theme="transparent"
				onclick={async () => await makeResourcePrivate()}
			>
				Make private
			</KDEButton>
		{/if}
		<KDEButton
			size="small"
			icon="clarity:cancel-line"
			theme="transparent"
			onclick={() => {
				window_manager.getByIndexName(index)?.close();
			}}
		>
			Cancel
		</KDEButton>
	</div>
</div>
