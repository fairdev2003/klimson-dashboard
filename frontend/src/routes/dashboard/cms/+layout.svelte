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
	<div class="flex row-span-19 flex-col w-3xl mx-auto">
		{@render children()}
	</div>
</div>

<SettingsModal bind:opened={settingsModalOpened} />
