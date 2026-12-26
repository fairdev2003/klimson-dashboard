<script lang="ts">
	import Dashboard from '$lib/dashboard/dashboard.svelte.js';
	import { debug, type FastfetchMetadata } from '$lib/dashboard/stores/debug';
	import { Versions } from '$lib/dashboard/versions.js';
	import type { KlimsonFetchType } from '$lib/types/stats';
	import { FairlandInfo } from '$lib/windows/apps';
	import FairLandInfoCentre from '$lib/windows/fairland/FairLandInfoCentre.svelte';
	import Icon from '@iconify/svelte';
	import { onMount } from 'svelte';

	let { data } = $props();

	export function formatTimeAgo(dateInput: string | number | Date): string {
		const date = dateInput instanceof Date ? dateInput : new Date(dateInput);
		const timestamp = date.getTime();

		if (Number.isNaN(timestamp)) {
			return '';
		}

		const diffSeconds = Math.round((timestamp - Date.now()) / 1000);
		const absSeconds = Math.abs(diffSeconds);

		const rtf = new Intl.RelativeTimeFormat('en', { numeric: 'auto' });

		if (absSeconds < 60) {
			return rtf.format(diffSeconds, 'second');
		}

		const diffMinutes = Math.round(diffSeconds / 60);
		if (Math.abs(diffMinutes) < 60) {
			return rtf.format(diffMinutes, 'minute');
		}

		const diffHours = Math.round(diffMinutes / 60);
		if (Math.abs(diffHours) < 24) {
			return rtf.format(diffHours, 'hour');
		}

		const diffDays = Math.round(diffHours / 24);
		if (Math.abs(diffDays) < 7) {
			return rtf.format(diffDays, 'day');
		}

		const diffWeeks = Math.round(diffDays / 7);
		if (Math.abs(diffWeeks) < 4) {
			return rtf.format(diffWeeks, 'week');
		}

		const diffMonths = Math.round(diffDays / 30);
		if (Math.abs(diffMonths) < 12) {
			return rtf.format(diffMonths, 'month');
		}

		const diffYears = Math.round(diffDays / 365);
		return rtf.format(diffYears, 'year');
	}
</script>

<div
	class="flex flex-col w-3xl mx-auto gap-5 my-5 py-10 border border-neutral-800 rounded-md h-full"
>
	<div class="flex w-xl mx-auto justify-center gap-5">
		<img
			aria-hidden="true"
			src="https://api.klimson.dev/interface/bucket/klimson-icon.png"
			alt="fastfetch-image"
			class="size-30 rounded-lg"
		/>
		<div class="flex flex-col items-center justify-center">
			<h1 class="text-lg">Klimson Dashboard</h1>
			<a class="text-blue-500 text-sm underline" href="https://www.klimson.dev" target="_blank">
				https://www.klimson.dev
			</a>
		</div>
	</div>
	<div class="mt-5">
		<h1 class="text-md text-center font-black">Software</h1>
		<div class="mt-2">
			<div class="flex gap-3 justify-center">
				<p class="text-sm w-1/4 text-right">Author:</p>
				<p class="text-sm w-1/2">Jakub Klimkiewicz</p>
			</div>
			<div class="flex gap-3 justify-center">
				<p class="text-sm w-1/4 text-right">Last Commit:</p>
				<p class="text-sm w-1/2">
					{#if data.github}
						{formatTimeAgo(data.github[0].commit.author.date)}
					{/if}
				</p>
			</div>
			<div class="flex gap-3 justify-center">
				<p class="text-sm w-1/4 text-right">Last Commit Name:</p>
				<p class="text-sm w-1/2">
					{#if data.github}
						{data.github[0].commit.message}
					{/if}
				</p>
			</div>
			<div class="flex gap-3 justify-center">
				<p class="text-sm w-1/4 text-right">Commit Author:</p>
				<p class="text-sm w-1/2">
					{#if data.github}
						{data.github[0].commit.author.name}
					{/if}
				</p>
			</div>
			<div class="flex gap-3 justify-center">
				<p class="text-sm w-1/4 text-right">Go version:</p>
				<p class="text-sm w-1/2">{data.fastfetch.go_version}</p>
			</div>
			<div class="flex gap-3 justify-center">
				<p class="text-sm w-1/4 text-right">Goroutines:</p>
				<p class="text-sm w-1/2">{data.fastfetch.goroutines}</p>
			</div>
			<div class="flex gap-3 justify-center">
				<p class="text-sm w-1/4 text-right">Dashboard version:</p>
				<p class="text-sm w-1/2">{Versions.DASHBOARD_VERSION}</p>
			</div>
			<div class="flex gap-3 justify-center items-center">
				<p class="text-sm w-1/4 text-right">Fairland version:</p>
				<div class="flex gap-1 justify-start items-center w-1/2">
					<p class="text-sm items-center">1.2</p>
					<button
						onclick={() => {
							FairlandInfo.open();
						}}
						type="button"
						class="flex h-6 w-6 items-center justify-center rounded-md border border-neutral-900 hover:border-blue-500"
					>
						<Icon icon="ant-design:question-outlined" class="text-white" />
					</button>
				</div>
			</div>
		</div>
	</div>
	<div>
		<h1 class="text-md text-center font-black">Hardware</h1>
		<div class="mt-2">
			<div class="flex gap-3 justify-center">
				<p class="text-sm w-1/4 text-right">Operating System:</p>
				<p class="text-sm w-1/2">{data.fastfetch.system_os}</p>
			</div>
			<div class="flex gap-3 justify-center">
				<p class="text-sm w-1/4 text-right">Uptime:</p>
				<p class="text-sm w-1/2">
					{data.fastfetch.uptime}
				</p>
			</div>

			<div class="flex gap-3 justify-center">
				<p class="text-sm w-1/4 text-right">Architecture:</p>
				<p class="text-sm w-1/2">{data.fastfetch.arch}</p>
			</div>
			<div class="flex gap-3 justify-center">
				<p class="text-sm w-1/4 text-right">Number of cores:</p>
				<p class="text-sm w-1/2">{data.fastfetch.num_cpu}</p>
			</div>
		</div>
	</div>
</div>

<svelte:head>
	<title>Settings - Information</title>
	<meta name="description" content="Dashboard Information" />
</svelte:head>
