<script lang="ts">
	import { invalidate, invalidateAll } from '$app/navigation';
	import { api } from '$lib/api/api.js';
	import { debug } from '$lib/terminal/logic.js';
	import Icon from '@iconify/svelte';
	import { onMount } from 'svelte';

	let { data } = $props();

	onMount(() => {
		console.log(data);
	});

	async function extendSession() {
		try {
			const response = await api.api.patch('/admin/misc/extend-session');

			if (response.status === 200) {
				invalidateAll();
			}
		} catch (error) {
			debug.log(error);
		}
	}
</script>

<div
	class="flex flex-col w-3xl mx-auto gap-5 my-5 py-10 border border-neutral-800 rounded-md h-full"
>
	<div class="pt-5">
		<h1 class="text-md text-center font-black">Session Info</h1>
		<div class="mt-2">
			<div class="flex gap-3 justify-center items-center">
				<p class="text-sm w-1/4 text-right">Time Remaining:</p>
				<div class="text-sm w-1/2 flex gap-2 items-center">
					<p>
						{data.exp.remaining}
					</p>
					<button
						type="button"
						onclick={async () => extendSession()}
						class="h-7 gap-1 px-1 flex justify-center rounded-md items-center border border-neutral-900 hover:border-blue-500"
					>
						<Icon icon="boxicons:refresh-ccw-alt-filled" />
						<p>Refresh</p>
					</button>
				</div>
			</div>
			<div class="flex gap-3 justify-center">
				<p class="text-sm w-1/4 text-right">UTC Remaining:</p>
				<div class="text-sm w-1/2 flex gap-2 items-center">
					<p>
						{data.exp.exp}
					</p>
				</div>
			</div>
			<div class="flex gap-3 justify-center">
				<p class="text-sm w-1/4 text-right">Session:</p>
				<div class="text-sm w-1/2 flex gap-2 text-green-500 items-center">
					<p class="">OK</p>
					<Icon icon="icon-park-solid:correct" />
				</div>
			</div>
			<div class="flex gap-3 justify-center">
				<p class="text-sm w-1/4 text-right">Server:</p>
				<div class="text-sm w-1/2 flex gap-2 text-green-500 items-center">
					<p class="">OK</p>
					<Icon icon="icon-park-solid:correct" />
				</div>
			</div>
		</div>
	</div>
</div>

<svelte:head>
	<title>Settings - Session</title>
	<meta name="description" content="Session Settings" />
</svelte:head>
