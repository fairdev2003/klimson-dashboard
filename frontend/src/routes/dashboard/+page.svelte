<script lang="ts">
	import tippy from 'tippy.js';
	import type { Attachment } from 'svelte/attachments';

	import {
		dashboardLoaded,
		requestTimes,
		type TimeResponse
	} from '$lib/dashboard/stores/data.store';

	import Modal from '$lib/components/Modal.svelte';
	import { dev } from '$app/environment';
	import { api } from '$lib/api/api';
	import { base_url } from '$lib/api/api.store';
	import DiskSpaceWidget from './widgets/DiskSpaceWidget.svelte';
	import Icon from '@iconify/svelte';
	import { goto } from '$app/navigation';
	import DatabaseWidget from './widgets/DatabaseWidget.svelte';
	import SpotifyWidget from './widgets/SpotifyWidget.svelte';
	import DropdownButton from '$lib/components/dashboard/settings/components/DropdownButton.svelte';
	import { type SettingKey } from '$lib/components/dashboard/settings/store.svelte';
	import { toast } from '$lib/dashboard/stores/toast';
	import CPUWidget from './widgets/CPUWidget.svelte';
	import WidgetContainer from './widgets/containers/WidgetContainer.svelte';
	import Heading from '$lib/components/dashboard/typography/Heading.svelte';
	import {
		dashboard_load_date,
		settings_startup_modal
	} from '$lib/components/dashboard/stores/main';
	import { onMount } from 'svelte';
	import SecondHubContainer from './widgets/containers/SecondHubContainer.svelte';
	import BaseDockComponent from '$lib/components/dashboard/dock/boxes/BaseDockComponent.svelte';
	import { blur, fade } from 'svelte/transition';
	import { Dashboard } from '$lib/dashboard/logic';
	import SettingsModal from '$lib/components/dashboard/settings/(modal)/SettingsModal.svelte';
	import { useLocalStorage } from '@ariefsn/svelte-use';

	let loading: boolean = $state(false);

	let BenchmarkModalOpened: boolean = $state(false);

	let benchmarkKey: TimeResponse = $state('blogResponseTime');

	onMount(() => {
		Dashboard.state.setDockComponent(BaseDockComponent);
	});
	let settingsModalOpened = $state(false);

	const settings_page_open = useLocalStorage<SettingKey>('settings_page_open', 'main');
</script>

<div class="h-full bg-neutral-900">
	<div class="h-12 flex px-4 justify-between items-center border-b border-neutral-800">
		<h2 class="text-lg">Hub</h2>
		<div class="flex gap-1">
			<button
				onclick={() => {
					settingsModalOpened = true;
					/**
					 * TODO
					 */

					// goto('/dashboard/settings/appearence');
					settings_page_open.set('customization');
				}}
				class="size-8 items-center flex justify-center border-neutral-900 border hover:border-blue-500 rounded-md"
			>
				<Icon icon="boxicons:edit-filled" />
			</button>
			<button
				onclick={() => {
					settingsModalOpened = true;
					/**
					 * TODO
					 */

					// goto('/dashboard/settings/appearence');
					settings_page_open.set('customization');
				}}
				class="size-8 items-center flex justify-center border-neutral-900 border hover:border-blue-500 rounded-md"
			>
				<Icon icon="boxicons:cog" />
			</button>
		</div>
	</div>

	<div in:blur={{ duration: 300 }} class="  text-text bg-neutral-900 flex flex-col gap-5">
		<WidgetContainer />
		<!-- <div class="flex flex-col gap-1">
			{#if Dashboard.state.fastfetch}
				{#each Object.keys(Dashboard.state.fastfetch) as key}
					<p>{key}: {JSON.stringify(Dashboard.state.fastfetch[key])}</p>
				{/each}
			{/if}
		</div> -->

		<!-- <div class="flex gap-5">
			<div class="h-45 rounded-md bg-neutral-950 relative border border-neutral-800 w-1/2">
				<div
					class="w-0.5 h-4/5 absolute right-1/2 translate-x-1/2 translate-y-1/2 bottom-1/2 bg-neutral-800"
				></div>
			</div>
			<div
				class="h-45 rounded-md bg-neutral-950 border relative grid grid-cols-2 border-neutral-800 w-1/2"
			>
				<div class="col-span-1 h-full"></div>

				<div class="col-span-1">
					<SpotifyWidget />
				</div>

				<div
					class="w-0.5 h-4/5 absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 bg-neutral-800"
				></div>
			</div>
		</div>

		<div class="flex gap-5">
			<div class="h-45 rounded-md bg-neutral-950 relative border border-neutral-800 w-1/2"></div>
			<div class="h-45 rounded-md bg-neutral-950 border relative border-neutral-800 w-1/2"></div>
		</div> -->
	</div>
</div>

<SettingsModal bind:opened={settingsModalOpened} />

{#snippet GradientLeft()}
	<div
		class="absolute -left-5 w-50 h-50 rounded-full blur-[60px] pointer-events-none -z-10 bg-linear-to-tl bg-linear-to-tb from-blue-700 to-blue-500"
	></div>
{/snippet}

<Modal
	onClose={() => {
		BenchmarkModalOpened = false;
	}}
	title={benchmarkKey}
	bind:opened={BenchmarkModalOpened}
	className="w-[400px]"
>
	{@render Benchmark(benchmarkKey)}
</Modal>

{#snippet Benchmark(key: TimeResponse)}
	{@const entry: Record<TimeResponse, number> = $requestTimes}
	<div class="flex max-w-[550px] flex-col gap-4 rounded-lg">
		<div class="flex flex-col gap-1">
			<div class="flex justify-end text-xs font-medium">
				<span
					class={entry[key] < 300
						? 'text-green-500'
						: entry[key] < 1800
							? 'text-orange-500'
							: 'text-red-500'}
				>
					{$dashboardLoaded ? entry[key] + 'ms' : '-'}
				</span>
			</div>
			{#if $dashboardLoaded}
				<div class="h-2 w-full overflow-hidden rounded-full bg-neutral-800">
					<div
						class="h-full transition-all duration-500 ease-out {entry[key] < 300
							? 'bg-green-500'
							: entry[key] < 1800
								? 'bg-orange-500'
								: 'animate-pulse bg-red-500'}"
						style="width: {Math.min((entry[key] / 2000) * 100, 100)}%"
					></div>
				</div>
			{:else}
				<div class="h-2 w-full animate-pulse overflow-hidden rounded-full bg-green-800"></div>
			{/if}
		</div>
	</div>
{/snippet}

<svelte:head>
	<title>Dashboard Hub</title>
	<meta name="description" content="Panel Admina HarcQuiz" />
</svelte:head>
