<script lang="ts">
	import { contextMenuOptions } from '$lib/dashboard/stores/store';
	import { type Snippet } from 'svelte';
	import { dashboard_config, isMobile, sidebar_open } from '$lib/dashboard/stores/persist';
	import { fade, slide } from 'svelte/transition';
	import ContextMenu from './ContextMenu.svelte';

	import Sidebar from './sidebar/Sidebar.svelte';
	import CMSNavbar from './CMSNavbar.svelte';
	import DashboardDock from './dock/DashboardDock.svelte';
	import { storage_logic } from '$lib/dashboard/storage/storage.svelte';
	import Icon from '@iconify/svelte';
	import { page } from '$app/state';
	import { debug } from '$lib/terminal/logic';
	import BlockyCMSNavbar from '../blocky/BlockyCMSNavbar.svelte';
	import KDEDashboardSearch from '../../kde/KDEDashboardSearch.svelte';

	type Props = {
		children: Snippet;
	};

	let menuPos: { x: number; y: number } = $state({ x: 0, y: 0 });
	let showMenu: boolean = $state(false);
	let currentTarget: HTMLDivElement | null = $state(null);

	function handleRightClick(e: MouseEvent) {
		e.preventDefault();
		menuPos = { x: e.clientX, y: e.clientY };
		debug.log(page.route);
	}

	let { children }: Props = $props();
</script>

<!-- svelte-ignore a11y_no_static_element_interactions -->
<div
	oncontextmenu={(e) => handleRightClick(e)}
	class="flex flex-col h-screen bg-primary-background ring-1 ring-black text-text"
>
	<header class="flex items-center bg-slate-900 mt-12">
		<CMSNavbar />
	</header>

	<div class="flex flex-1 relative overflow-hidden">
		<aside class="hidden lg:flex z-20 bg-background border-r border-border transition-all shrink-0">
			<Sidebar />
		</aside>

		<main
			in:fade={{ duration: 150 }}
			out:fade={{ duration: 150 }}
			class="flex-1 flex flex-col min-h-0 relative"
		>
			<div class="shrink-0">
				<DashboardDock />
			</div>

			<div class="flex-1 overflow-y-auto">
				{@render children()}
			</div>
		</main>
	</div>

	{#if showMenu}
		<ContextMenu
			{...menuPos}
			title="Opcje sektora"
			context={$contextMenuOptions}
			close={() => (showMenu = false)}
		/>
	{/if}
</div>

<style>
	@import 'tailwindcss';

	.dock-visible {
		@apply h-[calc(100dvh-80px-100px)] overflow-y-auto;
	}

	.dock-invisible {
		@apply h-[calc(100dvh)] overflow-y-auto;
	}
</style>
