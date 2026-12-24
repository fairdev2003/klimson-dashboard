<script lang="ts">
	import type { Attachment } from 'svelte/attachments';
	import { isMobile, mobile_sidebar_open, sidebar_open } from '$lib/dashboard/stores/persist';
	import PowerOffDashboard from './navbar/PowerOffDashboard.svelte';
	import { Dashboard } from '$lib/dashboard/logic';
	import { blur } from 'svelte/transition';
	import Notification from './navbar/NotificationPanel.svelte';
	import SearchNavbarBox from './SearchNavbarBox.svelte';
	import { window_manager } from '$lib/window/window_manager.svelte';
	import WindowCount from './navbar/WindowCount.svelte';
	import Icon from '@iconify/svelte';

	const SendHeightInfo: Attachment<HTMLDivElement> = (element) => {
		return () => {
			console.log('Detached element:', element.clientHeight);
		};
	};

	function toggleSidebar() {
		if ($isMobile) {
			$mobile_sidebar_open = !$mobile_sidebar_open;
			if (!$mobile_sidebar_open) {
				document.body.style.overflow = 'hidden';
				return;
			}
			document.body.style.overflow = 'auto';
		} else {
			$sidebar_open = !$sidebar_open;
		}
	}
</script>

<div
	class="absolute top-0 left-0 px-3 flex h-12 z-110 w-full items-center justify-between bg-background text-[14px] text-white"
>
	{#if Dashboard.state.dashboard_loader_on}
		<div
			out:blur={{ duration: 300 }}
			class="bg-primary duration-1000 bottom-0 h-0.5 left-0 absolute transition-all"
			style="width: {Dashboard.state.loaded_percent}%;"
		></div>
	{/if}

	<!-- Lewa strona -->
	<div class="flex flex-1 items-center h-full min-w-0">
		<!-- Logo (tylko desktop) -->

		<div class="w-66.25 border-r border-neutral-800">
			{@render CMSLogotype()}
		</div>
		<!-- Wyszukiwarka (min-w-0 pozwala jej się kurczyć) -->
		<!-- <div class="flex-1 max-w-sm min-w-0">
			<SearchNavbarBox />
		</div> -->

		<div class="flex h-full ml-3 gap-0.5 items-center">
			{#each window_manager.list as item (item.id)}
				<button
					type="button"
					onclick={() => window_manager.toggleMinimize(item.id)}
					class={`w-10 h-10 items-center group flex hover:bg-blue-500/30 border border-transparent relative ${item.minimized ? 'bg-neutral-800 border-neutral-800' : 'bg-blue-500/30 '} justify-center `}
				>
					<Icon icon={item.icon ?? ''} width="20" height="20" />
					<div
						class={`w-full absolute h-1 group-hover:bg-blue-500 top-0 ${item.minimized ? 'bg-neutral-700' : 'bg-blue-500'}`}
					></div>
				</button>
			{/each}
		</div>
	</div>

	<div class="flex items-center gap-1 shrink-0">
		<Notification />
		<div
			class="size-9 bg-neutral-900 border border-neutral-900 hover:border-blue-700 rounded-md flex justify-center items-center"
		>
			{window_manager.windows.values.length}
		</div>
		<WindowCount />
		<PowerOffDashboard />
	</div>
</div>

{#snippet CMSLogotype()}
	<a class="pr-5 ml-5 flex items-center" href="/dashboard">
		<div class="font-black text-lg items-center flex text-blue-400 p-1 px-2">
			<h3>KD_</h3>
		</div>
	</a>
{/snippet}
