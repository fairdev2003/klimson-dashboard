<script lang="ts">
	import Icon from '@iconify/svelte';
	import { onDestroy, tick } from 'svelte';
	import { fade } from 'svelte/transition';
	import { goto } from '$app/navigation';
	import { console_service } from '$lib/components/dashboard/dev/console/console_service.svelte';
	import type { DropdownItem } from './dropdown.types';
	import KDEDropdown from './KDEDropdown.svelte';

	const DEFAULT_ITEMS: DropdownItem[] = [
		{ label: 'Refresh view', icon: 'akar-icons:arrow-cycle', cmd: 'reload' },
		{ label: 'Toggle hidden', icon: 'akar-icons:eye', cmd: 'toggle-hidden' },
		{ label: 'Open terminal', icon: 'bi:terminal', cmd: 'terminal' },
		{ label: 'Preferences', icon: 'akar-icons:settings-horizontal', cmd: 'settings' },
		{ label: 'About system', icon: 'akar-icons:info', cmd: 'klimsonfetch' }
	];

	type Props = {
		items?: DropdownItem[];
		triggerIcon?: string;
		triggerLabel?: string;
		align?: 'left' | 'right';
		widthClass?: string;
		isSubmenu?: boolean;
		onSelect?: (item: DropdownItem) => void;
		onCloseAll?: () => void;
	};

	let {
		items = DEFAULT_ITEMS,
		triggerIcon = 'charm:menu-hamburger',
		triggerLabel,
		align = 'right',
		widthClass = 'w-60',
		isSubmenu = false,
		onSelect,
		onCloseAll
	}: Props = $props();

	let opened = $state(false);
	let hoveredIndex = $state<number | null>(null);
	let rootEl = $state<HTMLDivElement | null>(null);
	let triggerEl = $state<HTMLButtonElement | null>(null);
	let menuEl = $state<HTMLDivElement | null>(null);
	let menuPos = $state({ top: 0, left: 0 });
	let submenuPos = $state<{ top: number; left: number } | null>(null);
	let closeTimer: ReturnType<typeof setTimeout> | null = null;

	function closeAll() {
		opened = false;
		hoveredIndex = null;
		submenuPos = null;
		onCloseAll?.();
	}

	function handleWindowClick() {
		if (!isSubmenu && opened) {
			closeAll();
		}
	}

	function handleKeydown(e: KeyboardEvent) {
		if (!isSubmenu && e.key === 'Escape' && opened) {
			closeAll();
		}
	}

	function clearSubmenuTimer() {
		if (closeTimer) {
			clearTimeout(closeTimer);
			closeTimer = null;
		}
	}

	function scheduleSubmenuClose() {
		clearSubmenuTimer();
		closeTimer = setTimeout(() => {
			hoveredIndex = null;
			submenuPos = null;
		}, 120);
	}

	async function updateMenuPosition() {
		if (isSubmenu || !triggerEl) return;
		await tick();

		const rect = triggerEl.getBoundingClientRect();
		const gap = 4;
		const pad = 8;

		const menuWidth = menuEl?.offsetWidth ?? 240;
		const menuHeight = menuEl?.offsetHeight ?? Math.min(items.length * 38 + 16, 320);

		const spaceBelow = window.innerHeight - rect.bottom;
		const spaceAbove = rect.top;
		const openUp = spaceBelow < menuHeight + gap && spaceAbove > spaceBelow;

		const top = openUp
			? Math.max(pad, rect.top - menuHeight - gap)
			: Math.min(window.innerHeight - menuHeight - pad, rect.bottom + gap);

		const rawLeft = align === 'right' ? rect.right - menuWidth : rect.left;
		const left = Math.max(pad, Math.min(window.innerWidth - menuWidth - pad, rawLeft));

		menuPos = { top, left };
	}

	async function handleItemEnter(index: number, item: DropdownItem, el: HTMLElement) {
		clearSubmenuTimer();
		hoveredIndex = index;

		if (!item.children?.length) {
			submenuPos = null;
			return;
		}

		const rowRect = el.getBoundingClientRect();
		const parentRect = menuEl?.getBoundingClientRect();
		const subWidth = 208; // ~w-52
		const gap = 4;
		const pad = 8;

		const flipLeft = window.innerWidth - rowRect.right < subWidth + gap;
		const rawLeft = flipLeft ? rowRect.left - subWidth - gap : rowRect.right + gap;
		const left = Math.max(pad, Math.min(window.innerWidth - subWidth - pad, rawLeft));

		const estimatedHeight = Math.min(item.children.length * 38 + 16, 320);
		const anchorTop = parentRect ? parentRect.top : rowRect.top;
		const top = Math.max(pad, Math.min(window.innerHeight - estimatedHeight - pad, anchorTop));

		submenuPos = { top, left };

		await tick();
		const actualHeight = menuEl?.offsetHeight;
		if (actualHeight) {
			const clampedTop = Math.max(
				pad,
				Math.min(window.innerHeight - actualHeight - pad, anchorTop)
			);
			if (clampedTop !== submenuPos.top) {
				submenuPos = { top: clampedTop, left };
			}
		}
	}

	function handleItemClick(item: DropdownItem) {
		if (item.disabled) return;

		if (item.children?.length) {
			hoveredIndex = hoveredIndex === null ? 0 : null;
			return;
		}

		onSelect?.(item);

		if (item.action) {
			item.action();
		} else if (item.href) {
			goto(item.href);
		} else if (item.cmd) {
			console_service.runAndOpenTerminal(item.cmd);
		}

		closeAll();
	}

	onDestroy(() => {
		clearSubmenuTimer();
	});
</script>

<svelte:window
	onclick={handleWindowClick}
	onkeydown={handleKeydown}
	onresize={() => opened && updateMenuPosition()}
	onscroll={() => opened && updateMenuPosition()}
/>

<!-- svelte-ignore a11y_no_static_element_interactions -->
<div
	bind:this={rootEl}
	class={isSubmenu ? 'relative block' : 'relative inline-flex shrink-0'}
	onmouseleave={() => {
		if (!isSubmenu) scheduleSubmenuClose();
	}}
>
	{#if !isSubmenu}
		<button
			bind:this={triggerEl}
			type="button"
			onclick={async (e) => {
				e.stopPropagation();
				opened = !opened;
				hoveredIndex = null;
				submenuPos = null;
				if (opened) {
					await updateMenuPosition();
				}
			}}
			class="flex h-9 min-w-9 shrink-0 items-center justify-center gap-1.5 rounded-md border border-neutral-900 bg-neutral-900 px-2 text-sm text-neutral-200 hover:border-blue-500"
		>
			<Icon icon={triggerIcon} />
			{#if triggerLabel}
				<span>{triggerLabel}</span>
			{/if}
		</button>
	{/if}

	{#if isSubmenu || opened}
		<!-- svelte-ignore a11y_click_events_have_key_events -->
		<div
			bind:this={menuEl}
			transition:fade={{ duration: 100 }}
			onclick={(e) => e.stopPropagation()}
			onmouseenter={clearSubmenuTimer}
			style={!isSubmenu
				? `position: fixed; top: ${menuPos.top}px; left: ${menuPos.left}px;`
				: undefined}
			class={`z-[1300] flex flex-col gap-0.5 rounded-md border border-neutral-800 bg-neutral-900 p-1 text-sm text-neutral-200 shadow-xl ${widthClass}`}
		>
			{#each items as item, i (item.id ?? `${item.label}-${i}`)}
				{#if item.separator}
					<div class="my-1 h-px w-full bg-neutral-800"></div>
				{:else}
					<div class="relative" onmouseenter={(e) => handleItemEnter(i, item, e.currentTarget)}>
						<button
							type="button"
							disabled={item.disabled}
							class={`flex w-full items-center justify-between gap-2 rounded border border-neutral-900 px-3 py-1.5 text-left ${
								item.disabled
									? 'cursor-not-allowed opacity-40'
									: 'cursor-pointer hover:border-blue-700 hover:bg-blue-700/20'
							} ${hoveredIndex === i && item.children?.length ? 'border-blue-700/70 bg-blue-700/15' : ''}`}
							onclick={() => handleItemClick(item)}
						>
							<span class="flex min-w-0 items-center gap-2">
								{#if item.icon}
									<Icon icon={item.icon} class="shrink-0" />
								{/if}
								<span class="truncate">{item.label}</span>
							</span>

							<span class="flex shrink-0 items-center gap-1.5 text-xs text-neutral-400">
								{#if item.shortcut}
									<span>{item.shortcut}</span>
								{/if}
								{#if item.children?.length}
									<Icon icon="akar-icons:chevron-right" />
								{/if}
							</span>
						</button>

						{#if item.children?.length && hoveredIndex === i && submenuPos}
							<div
								style={`position: fixed; top: ${submenuPos.top}px; left: ${submenuPos.left}px;`}
								class="z-[1350]"
								onmouseenter={clearSubmenuTimer}
							>
								<KDEDropdown
									items={item.children}
									widthClass="w-52"
									isSubmenu={true}
									{onSelect}
									onCloseAll={closeAll}
								/>
							</div>
						{/if}
					</div>
				{/if}
			{/each}
		</div>
	{/if}
</div>
