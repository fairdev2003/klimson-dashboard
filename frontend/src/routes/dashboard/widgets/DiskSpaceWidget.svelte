<script lang="ts">
	import Heading from '$lib/components/dashboard/typography/Heading.svelte';
	import Icon from '@iconify/svelte';
	import { onMount, tick } from 'svelte';
	import { derived } from 'svelte/store';
	import gsap from 'gsap';
	import { api } from '$lib/api/api';
	import type { DiskData } from '$lib/api/requests/misc';
	import { debug } from '$lib/dashboard/stores/debug';
	import { goto, preloadData } from '$app/navigation';
	import { base_url } from '$lib/api/api.store';
	import { blur } from 'svelte/transition';
	import Loader from '$lib/components/dashboard/Loader.svelte';
	import { dashboard_config } from '$lib/dashboard/stores/persist';

	let percent: number = $state(0);
	let power = $derived(Math.floor(percent * 10));
	let disk: DiskData | undefined = $state();
	let usedGb = $derived(formatBytes(disk?.used ?? 0));
	let totalGb = $derived(formatBytes(disk?.total ?? 0));
	let loadingRoute = $state(false);
	let os = $state('');

	onMount(async () => {
		const response = await api.misc.GetDisk();
		disk = response.data;
		os = response.data.os;
		percent = Number(disk.percentage) / 100;

		const rootStyles = getComputedStyle(document.documentElement);

		const primaryColor = rootStyles.getPropertyValue('--color-primary').trim();
		const mutedColor = rootStyles.getPropertyValue('--color-foreground').trim();

		gsap.to('.blob-item', {
			backgroundColor: (i) => (i < power ? primaryColor : mutedColor),
			duration: 1,
			stagger: 0.1,
			ease: 'power1.inOut'
		});
	});

	$effect(() => {
		// Śledzimy zmianę motywu poprzez obserwowanie atrybutu data-theme na html
		const observer = new MutationObserver(async () => {
			await tick(); // Czekamy na przetworzenie DOM przez Svelte

			const rootStyles = getComputedStyle(document.documentElement);
			const primaryColor = rootStyles.getPropertyValue('--color-primary').trim();
			const mutedColor = rootStyles.getPropertyValue('--color-foreground').trim();

			gsap.to('.blob-item', {
				backgroundColor: (i) => (i < power ? primaryColor : mutedColor),
				duration: 0.5,
				overwrite: 'auto'
			});
		});

		observer.observe(document.documentElement, {
			attributes: true,
			attributeFilter: ['data-theme']
		});

		return () => observer.disconnect();
	});
	function formatBytes(bytes: number | string, decimals = 2) {
		const b = Number(bytes);
		if (b === 0) return '0 GB';

		const gb = b / (1024 * 1024 * 1024);

		return `${gb.toFixed(decimals)} GB`;
	}
</script>

<div
	class="border-r border-b gap-1 px-2 border-neutral-800 items-start justify-center w-80 h-20 flex flex-col"
>
	<div class="flex justify-between items-center w-full pr-1">
		<div class="flex gap-1 px-2 items-center">
			<Icon icon="entypo:drive" />
			<p>Disk space</p>
		</div>
		<p class="text-xs text-neutral-400">{usedGb}/{totalGb}</p>
	</div>
	<div class="w-full flex items-center gap-2 px-2">
		<p class="text-sm text-neutral-400">{(Math.floor(percent * 1000) / 10).toFixed(1)}%</p>

		<div class="w-full h-1 bg-neutral-700 flex overflow-hidden rounded-full">
			<div
				class="h-1 bg-green-500 transition-all delay-100 duration-300"
				style="width: {String(percent * 100).split('.')[0]}%;"
			></div>
		</div>
	</div>
</div>

<style>
	@import 'tailwindcss';

	.powered {
		@apply bg-green-500 transition-colors duration-300;
	}
</style>
