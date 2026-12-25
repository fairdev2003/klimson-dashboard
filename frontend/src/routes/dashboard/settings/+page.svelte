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
	import { animation_preset, debugOn, sidebar_open } from '$lib/dashboard/stores/persist';
	import RDBModal from '$lib/components/modal/RDBModal.svelte';
	import type { Component, Snippet } from 'svelte';
	import { blur } from 'svelte/transition';
	import KDEDropdown from '$lib/kde/KDEDropdown.svelte';
	import type { DropdownItem } from '$lib/kde/types';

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

	const menuItems: DropdownItem[] = [
		{ label: 'Refresh view', icon: 'akar-icons:arrow-cycle', cmd: 'reload' },
		{
			label: 'View options',
			icon: 'akar-icons:eye',
			children: [
				{ label: 'Toggle hidden', cmd: 'toggle-hidden' },
				{ label: 'Compact rows', action: () => console.log('compact') },
				{
					label: 'Sorting',
					children: [
						{ label: 'Name (A-Z)', action: () => console.log('sort name') },
						{ label: 'Size', action: () => console.log('sort size') }
					]
				}
			]
		},
		{ separator: true, label: '' },
		{ label: 'Open terminal', icon: 'bi:terminal', shortcut: 'Ctrl+`', cmd: 'terminal' }
	];
</script>

<div class="flex justify-center w-2xl h-full">
	<div class="flex gap-4">
		<p>Developer Console:</p>
		<input id="c1-13" type="checkbox" bind:checked={$debugOn} class="size-5 rounded-sm" />
	</div>
	<KDEDropdown items={menuItems} align="right">Sigma</KDEDropdown>
</div>

<svelte:head>
	<title>Settings - General</title>
	<meta name="description" content="General Settings" />
</svelte:head>

<style>
	@supports (-webkit-appearance: none) or (-moz-appearance: none) {
		.checkbox-wrapper-13 input[type='checkbox'] {
			--active: #275efe;
			--active-inner: #fff;
			--focus: 2px rgba(39, 94, 254, 0.3);
			--border: #bbc1e1;
			--border-hover: #275efe;
			--background: #fff;
			--disabled: #f6f8ff;
			--disabled-inner: #e1e6f9;
			-webkit-appearance: none;
			-moz-appearance: none;
			height: 21px;
			outline: none;
			display: inline-block;
			vertical-align: top;
			position: relative;
			margin: 0;
			cursor: pointer;
			border: 1px solid var(--bc, var(--border));
			background: var(--b, var(--background));
			transition:
				background 0.3s,
				border-color 0.3s,
				box-shadow 0.2s;
		}
		.checkbox-wrapper-13 input[type='checkbox']:after {
			content: '';
			display: block;
			left: 0;
			top: 0;
			position: absolute;
			transition:
				transform var(--d-t, 0.3s) var(--d-t-e, ease),
				opacity var(--d-o, 0.2s);
		}
		.checkbox-wrapper-13 input[type='checkbox']:checked {
			--b: var(--active);
			--bc: var(--active);
			--d-o: 0.3s;
			--d-t: 0.6s;
			--d-t-e: cubic-bezier(0.2, 0.85, 0.32, 1.2);
		}
		.checkbox-wrapper-13 input[type='checkbox']:disabled {
			--b: var(--disabled);
			cursor: not-allowed;
			opacity: 0.9;
		}
		.checkbox-wrapper-13 input[type='checkbox']:disabled:checked {
			--b: var(--disabled-inner);
			--bc: var(--border);
		}
		.checkbox-wrapper-13 input[type='checkbox']:disabled + label {
			cursor: not-allowed;
		}
		.checkbox-wrapper-13 input[type='checkbox']:hover:not(:checked):not(:disabled) {
			--bc: var(--border-hover);
		}
		.checkbox-wrapper-13 input[type='checkbox']:focus {
			box-shadow: 0 0 0 var(--focus);
		}
		.checkbox-wrapper-13 input[type='checkbox']:not(.switch) {
			width: 21px;
		}
		.checkbox-wrapper-13 input[type='checkbox']:not(.switch):after {
			opacity: var(--o, 0);
		}
		.checkbox-wrapper-13 input[type='checkbox']:not(.switch):checked {
			--o: 1;
		}
		.checkbox-wrapper-13 input[type='checkbox'] + label {
			display: inline-block;
			vertical-align: middle;
			cursor: pointer;
			margin-left: 4px;
		}

		.checkbox-wrapper-13 input[type='checkbox']:not(.switch) {
			border-radius: 7px;
		}
		.checkbox-wrapper-13 input[type='checkbox']:not(.switch):after {
			width: 5px;
			height: 9px;
			border: 2px solid var(--active-inner);
			border-top: 0;
			border-left: 0;
			left: 7px;
			top: 4px;
			transform: rotate(var(--r, 20deg));
		}
		.checkbox-wrapper-13 input[type='checkbox']:not(.switch):checked {
			--r: 43deg;
		}
	}

	.checkbox-wrapper-13 * {
		box-sizing: inherit;
	}
	.checkbox-wrapper-13 *:before,
	.checkbox-wrapper-13 *:after {
		box-sizing: inherit;
	}
</style>
