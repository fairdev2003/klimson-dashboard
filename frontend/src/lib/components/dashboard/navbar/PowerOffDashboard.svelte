<script lang="ts">
	import Icon from '@iconify/svelte';
	import { debug } from '$lib/terminal/logic';
	import { console_service } from '../dev/console/console_service.svelte';

	let opened = $state(false);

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

	function handleLogout() {
		closeMenu();
		console_service.run('logout');
		debug.log('Triggered: logout');
	}

	function handleLockscreen() {
		closeMenu();
		console_service.run('lockscreen');
		debug.log('Triggered: lockscreen');
	}
</script>

<svelte:window onclick={handleWindowClick} onkeydown={handleKeydown} />

<div class="flex items-stretch">
	<button
		type="button"
		onclick={handleLogout}
		class="rounded-md rounded-r-none p-1 px-2 h-9 hover:border-blue-600 border border-neutral-900 gap-1 text-text flex justify-center items-center text-danger bg-neutral-900 cursor-pointer"
	>
		<Icon icon="tdesign:poweroff" width="20" height="20" />
		<p class="text-xs">Logout</p>
	</button>

	<div class="relative flex">
		<button
			type="button"
			onclick={(e) => {
				e.stopPropagation();
				opened = !opened;
			}}
			class="px-1.5 h-9 flex border-l-1 items-center justify-center rounded-r-md border border-l-0 hover:border-blue-600 border-neutral-900 bg-neutral-900 cursor-pointer"
		>
			<Icon icon="akar-icons:chevron-down-small" />
		</button>

		{#if opened}
			<!-- svelte-ignore a11y_click_events_have_key_events -->
			<!-- svelte-ignore a11y_no_static_element_interactions -->
			<div
				onclick={(e) => e.stopPropagation()}
				class="absolute top-full right-0 mt-1 z-50 w-44 rounded-md border border-neutral-800 bg-neutral-900 p-1 shadow-xl text-sm text-neutral-200 flex flex-col gap-0.5"
			>
				<button
					type="button"
					class="w-full flex gap-2 items-center text-left px-3 py-1.5 rounded hover:bg-blue-700/20 border border-neutral-900 hover:border-blue-700 cursor-pointer"
					onclick={handleLogout}
				>
					<Icon icon="tdesign:poweroff" />
					<p>Log out</p>
				</button>

				<button
					type="button"
					class="w-full flex gap-2 items-center text-left px-3 py-1.5 rounded hover:bg-blue-700/20 border border-neutral-900 hover:border-blue-700 cursor-pointer"
					onclick={handleLockscreen}
				>
					<Icon icon="akar-icons:lock-on" />
					<p>Lockscreen</p>
				</button>
			</div>
		{/if}
	</div>
</div>
