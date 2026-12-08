<script lang="ts">
	import Icon from '@iconify/svelte';
	import { debug } from '$lib/terminal/logic';
	import { fade } from 'svelte/transition';
	import { console_service } from '$lib/components/dashboard/dev/console/console_service.svelte';

	let opened = $state(false);

	const actions = [
		{ label: 'Refresh view', icon: 'akar-icons:arrow-cycle', cmd: 'reload' },
		{ label: 'Toggle hidden', icon: 'akar-icons:eye', cmd: 'toggle-hidden' },
		{ label: 'Open terminal', icon: 'bi:terminal', cmd: 'terminal' },
		{ label: 'Preferences', icon: 'akar-icons:settings-horizontal', cmd: 'settings' },
		{ label: 'About system', icon: 'akar-icons:info', cmd: 'klimsonfetch' }
	];

	function closeMenu() {
		opened = false;
	}

	function handleWindowClick() {
		if (opened) {
			closeMenu();
		}
	}

	function handleKeydown(e: KeyboardEvent) {
		if (e.key === 'Escape' && opened) {
			closeMenu();
		}
	}

	function handleAction(cmd: string) {
		closeMenu();
		console_service.runAndOpenTerminal(cmd);
	}
</script>

<svelte:window onclick={handleWindowClick} onkeydown={handleKeydown} />

<div class="relative inline-flex">
	<button
		type="button"
		onclick={(e) => {
			e.stopPropagation();
			opened = !opened;
		}}
		class="w-9 h-9 flex gap-1 justify-center rounded-md items-center border border-neutral-900 hover:border-blue-500 bg-neutral-900 cursor-pointer"
	>
		<Icon icon="charm:menu-hamburger" />
	</button>

	{#if opened}
		<!-- svelte-ignore a11y_click_events_have_key_events -->
		<!-- svelte-ignore a11y_no_static_element_interactions -->
		<div
			transition:fade={{ duration: 100 }}
			onclick={(e) => e.stopPropagation()}
			class="absolute top-full right-0 mt-1 z-50 w-60 rounded-md border border-neutral-800 bg-neutral-900 p-1 shadow-xl text-sm text-neutral-200 flex flex-col gap-0.5"
		>
			{#each actions as item}
				<button
					type="button"
					class="w-full flex gap-2 items-center text-left px-3 py-1.5 rounded hover:bg-blue-700/20 border border-neutral-900 hover:border-blue-700 cursor-pointer"
					onclick={() => handleAction(item.cmd)}
				>
					<Icon icon={item.icon} />
					<p>{item.label}</p>
				</button>
			{/each}
		</div>
	{/if}
</div>
