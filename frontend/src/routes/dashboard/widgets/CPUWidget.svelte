<script lang="ts">
	import { base_url } from '$lib/api/api.store';
	import Dashboard from '$lib/dashboard/dashboard.svelte';
	import Icon from '@iconify/svelte';
	import { onMount } from 'svelte';

	let cpu = $state(0);
	let cpuFormatted = $derived((Math.floor(cpu * 10) / 10).toFixed(1));
	let cpuWidth = $derived(Math.min(100, Math.max(0, cpu)));
	let os: string = $state('OS_ID');

	let ws_connection_opened = $state(false);

	type CPUObjectType = {
		cpu: number;
		arch: string;
		os: string;
	};

	onMount(() => {
		const statement = $base_url == 'https://api.klimson.dev';
		const replace = statement ? 'https://' : 'http://';
		const websocket = statement ? 'wss://' : 'ws://';

		const socket = new WebSocket(`${$base_url.replace(replace, websocket)}/ws/stats/cpu`);

		socket.onmessage = (event) => {
			const data: CPUObjectType = JSON.parse(event.data);
			cpu = Number(data.cpu) || 0;
			if (data.os) os = data.os;
		};

		socket.onopen = () => {
			ws_connection_opened = true;
		};

		return () => socket.close();
	});

	let opened = $state(false);

	function formatCpuModel(model?: string): string {
		if (!model) return 'Unknown CPU';

		return model
			.replace(/\(R\)|\(TM\)|\(C\)/gi, '')
			.replace(/\b(CPU|Processor|with Radeon.*|Graphics)\b/gi, '')
			.replace(/@.*$/i, '')
			.replace(/\s+/g, ' ')
			.trim();
	}

	let cpuModel = $derived(formatCpuModel(Dashboard.state.fastfetch?.cpu_model));
</script>

<button
	class="border-r border-b gap-1 px-2 border-neutral-800 items-start justify-center w-80 h-20 flex flex-col text-left hover:bg-neutral-900/40 transition-colors"
>
	<div class="flex justify-between items-center w-full pr-1">
		<div class="flex gap-1 px-2 items-center">
			<Icon icon="solar:cpu-bold" />
			<p>CPU usage</p>
		</div>
		<p class="text-xs text-neutral-400">
			{ws_connection_opened
				? formatCpuModel(Dashboard.state.fastfetch?.cpu_model)
				: 'connecting...'}
		</p>
	</div>
	<div class="w-full flex items-center gap-2 px-2">
		<p class="text-sm text-neutral-400">{cpuFormatted}%</p>

		<div class="w-full h-1 bg-neutral-700 flex overflow-hidden rounded-full">
			<div
				class="h-1 bg-green-500 transition-all delay-100 duration-300"
				style="width: {cpuWidth}%;"
			></div>
		</div>
	</div>
</button>
