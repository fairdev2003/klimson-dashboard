<script>
	import SettingsModal from '$lib/components/dashboard/settings/(modal)/SettingsModal.svelte';
	import Dashboard from '$lib/dashboard/dashboard.svelte';
	import { useLocalStorage } from '@ariefsn/svelte-use';
	import Icon from '@iconify/svelte';
	let settingsModalOpened = $state(false);
	const settings_page_open = useLocalStorage('settings_page_open', 'main');
	let { children } = $props();
</script>

<div class="grid grid-rows-20 h-full w-full bg-neutral-900">
	<div
		class="row-span-1 flex justify-end px-3 items-center bg-neutral-900 border-b border-neutral-800"
	>
		<h2 class="text-lg mx-4">{Dashboard.state.sidebarItem?.name}</h2>
		<button
			onclick={() => {
				settingsModalOpened = true;
				/**
				 * TODO
				 */

				// goto('/dashboard/settings/appearence');
				settings_page_open.set('main');
			}}
			class="size-8 items-center flex justify-center border-neutral-900 border hover:border-blue-500 rounded-md"
		>
			<Icon icon="boxicons:edit-filled" />
		</button>
	</div>

	<div class="flex row-span-19 flex-col w-3xl mx-auto">
		{@render children()}
	</div>
</div>

<SettingsModal bind:opened={settingsModalOpened} />
