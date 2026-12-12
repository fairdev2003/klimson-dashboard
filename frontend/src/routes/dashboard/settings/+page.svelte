<script lang="ts">
	import AccountSettings from '$lib/components/dashboard/settings/categories/AccountSettings.svelte';
	import CustomizationSettings from '$lib/components/dashboard/settings/categories/CustomizationSettings.svelte';
	import MainSettings from '$lib/components/dashboard/settings/categories/MainSettings.svelte';
	import ServerSettings from '$lib/components/dashboard/settings/categories/ServerSettings.svelte';
	import {
		settings_page_open,
		type Setting,
		type SettingKey
	} from '$lib/components/dashboard/settings/store.svelte';
	import Heading from '$lib/components/dashboard/typography/Heading.svelte';
	import RDBModal from '$lib/components/modal/RDBModal.svelte';
	import type { Component, Snippet } from 'svelte';
	import { blur } from 'svelte/transition';

	const settings: Setting[] = [
		{ component: MainSettings, description: '', name: 'Main Settings', slug: 'main' },
		{ component: ServerSettings, description: '', name: 'Server Settings', slug: 'server' },
		{
			component: CustomizationSettings,
			description: '',
			name: 'Customization',
			slug: 'customization'
		},
		{ component: AccountSettings, description: '', name: 'Account', slug: 'account' }
	];

	const current_page = $derived(settings.find((e) => e.slug === $settings_page_open)?.name);
</script>

<svelte:head>
	<title>Settings - General</title>
	<meta name="description" content="General Settings" />
</svelte:head>

<style>
	@import 'tailwindcss';

	.selected {
		@apply text-blue-400 bg-blue-500/20 hover:bg-blue-500/40;
	}
</style>
