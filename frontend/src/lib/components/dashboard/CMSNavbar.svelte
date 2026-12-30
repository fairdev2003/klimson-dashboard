<script lang="ts">
	import PowerOffDashboard from './navbar/PowerOffDashboard.svelte';
	import { Dashboard } from '$lib/dashboard/logic';
	import { blur } from 'svelte/transition';
	import Notification from './navbar/NotificationPanel.svelte';
	import { window_manager } from '$lib/window/window_manager.svelte';
	import WindowCount from './navbar/WindowCount.svelte';
	import Icon from '@iconify/svelte';
	import { dash_search } from './search/search.svelte';
	import TaskbarItem from './search/TaskbarItem.svelte';
	import RunspectComponent from '../runspect/RunspectComponent.svelte';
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
	<div class="flex items-center h-full gap-1 min-w-0">
		<!-- Logo (tylko desktop) -->

		<div class="flex items-center">
			{@render CMSLogotype()}
			<RunspectComponent />
		</div>
		<!-- Wyszukiwarka (min-w-0 pozwala jej się kurczyć) -->
		<!-- <div class="flex-1 max-w-sm min-w-0">
			<SearchNavbarBox />
		</div> -->

		<div class="flex h-full gap-0.5 items-center">
			<button
				onclick={() => {
					dash_search.search_opened = true;
				}}
				type="button"
				class:bg-neutral-800={dash_search.search_opened}
				class="w-9 h-9 flex justify-center mr-2 rounded-md items-center border border-neutral-900 hover:border-blue-500"
			>
				<Icon icon="ant-design:search-outlined" />
			</button>
			<div class="flex gap-1">
				{#each window_manager.list as item (item.id)}
					<TaskbarItem {item} />
				{/each}
			</div>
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
		<img
			src="https://api.klimson.dev/interface/bucket//klimson-icon.png"
			alt="dashboard-icon"
			width="40"
			height="40"
		/>
	</a>
{/snippet}
