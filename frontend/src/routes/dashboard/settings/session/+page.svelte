<script lang="ts">
	import Icon from '@iconify/svelte';
	import { onMount } from 'svelte';

	let { data } = $props();

	onMount(() => {
		console.log(data);
	});
</script>

<div class="flex flex-col gap-5 h-full">
	<div class="pt-5">
		<h1 class="text-md text-center font-black">Session Info</h1>
		<div class="mt-2">
			<div class="flex gap-3 justify-center">
				<p class="text-sm w-1/4 text-right">Time Remaining:</p>
				<div class="text-sm w-1/2 flex gap-2 items-center">
					<p>
						{data.exp.remaining}
					</p>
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
