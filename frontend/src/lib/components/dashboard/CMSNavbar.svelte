<script lang="ts">
	import type { Attachment } from 'svelte/attachments';
	import { isMobile, mobile_sidebar_open, sidebar_open } from '$lib/dashboard/stores/persist';
	import PowerOffDashboard from './navbar/PowerOffDashboard.svelte';
	import { Dashboard } from '$lib/dashboard/logic';
	import { blur } from 'svelte/transition';
	import Notification from './navbar/NotificationPanel.svelte';
	import SearchNavbarBox from './SearchNavbarBox.svelte';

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
	<div class="flex flex-1 items-center min-w-0">
		<!-- Logo (tylko desktop) -->
		{@render CMSLogotype()}

		<!-- Wyszukiwarka (min-w-0 pozwala jej się kurczyć) -->
		<!-- <div class="flex-1 max-w-sm min-w-0">
			<SearchNavbarBox />
		</div> -->
	</div>

	<div class="flex items-center gap-1 shrink-0">
		<Notification />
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
