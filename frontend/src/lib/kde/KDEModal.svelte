<script lang="ts">
	import Icon from '@iconify/svelte';
	import type { Component, Snippet } from 'svelte';
	import { scale } from 'svelte/transition';
	import { window_manager } from '../window/window_manager.svelte';
	import type { WindowBuilder } from '../window/window_builder.svelte';
	import type { WindowCoords, WindowInstance } from '$lib/window/window.types';
	import { setWindowContext } from '$lib/window/window_context';

	type Props = {
		opened: boolean;
		minimized?: boolean;
		windowName?: string;
		windowIcon?: string;
		zIndex?: number;
		width?: string;
		height?: string;
		cords?: WindowCoords;
		modal?: boolean;
		info_component?: Component<any>;
		closeOnBackdrop?: boolean;
		onClose?: () => void;
		onMinimize?: () => void;
		onFocus?: () => void;
		children: Snippet;
		win: WindowInstance;
	};

	let {
		opened = $bindable(true),
		minimized = false,
		windowName = $bindable(),
		windowIcon,
		zIndex = 990,
		width = '35rem', // ~w-140~
		height = '60rem',
		cords,
		modal = true,
		info_component,
		closeOnBackdrop = true,
		onClose,
		onMinimize,
		onFocus,
		children,
		win
	}: Props = $props();

	if (win) {
		setWindowContext(win);
	}

	let offset = $state({ x: 0, y: 0 });
	let dragging = $state(false);
	let dragStart = { x: 0, y: 0, originX: 0, originY: 0 };

	$effect(() => {
		if (minimized || !opened) {
			dragging = false;
		}
	});

	function handleClose() {
		dragging = false;
		opened = false;
		onClose?.();
	}

	function handleMinimize() {
		dragging = false;
		onMinimize?.();
	}

	function handleInfoCentre() {
		const code =
			typeof crypto !== 'undefined' && 'randomUUID' in crypto
				? crypto.randomUUID().slice(0, 6)
				: Math.random().toString(36).slice(2, 8);

		const window_index: string = `$info_centre-${code}`;

		const info_centre = window_manager
			.index_name<{ terminal_index: string; window: WindowBuilder }, boolean>(windowName ?? '')
			.setName(`About App - ${windowName}`)
			.setComponent(info_component)
			.setCloseOnBackdrop(false)
			.setIcon(windowIcon ?? '')
			.setWidth('30rem')
			.setHeight('auto')
			.setModal(false);

		info_centre.open();

		window_manager.getByIndexName(window_index)?.close;
	}

	function startDrag(e: PointerEvent) {
		if (modal || minimized) return;
		if (e.button !== 0) return;
		if ((e.target as HTMLElement).closest('button')) return;

		onFocus?.();
		dragging = true;
		dragStart = {
			x: e.clientX,
			y: e.clientY,
			originX: offset.x,
			originY: offset.y
		};
	}

	function handlePointerMove(e: PointerEvent) {
		if (!dragging || modal || minimized) return;
		offset = {
			x: dragStart.originX + (e.clientX - dragStart.x),
			y: dragStart.originY + (e.clientY - dragStart.y)
		};
	}

	function stopDrag() {
		dragging = false;
	}
</script>

<svelte:window onpointermove={handlePointerMove} onpointerup={stopDrag} />
<!-- svelte-ignore a11y_no_static_element_interactions -->

{#if opened && !minimized}
	<div class="fixed inset-0 pointer-events-none" style={`z-index: ${zIndex}`}>
		{#if modal}
			<!-- svelte-ignore a11y_click_events_have_key_events -->
			<div
				class="pointer-events-auto absolute inset-0 bg-black/50"
				onclick={() => {
					if (closeOnBackdrop) handleClose();
				}}
			></div>
		{/if}

		<div class="relative flex h-screen w-screen items-center justify-center p-4">
			<div
				transition:scale={{ duration: 300, start: 0.9 }}
				class="pointer-events-auto flex h-90 flex-col rounded-md border border-neutral-700 bg-neutral-900 shadow-2xl"
				style={`width: ${width}; height: ${height}; transform: translate3d(${offset.x}px, ${offset.y}px, 0);`}
				onmousedown={() => onFocus?.()}
			>
				<!-- <img
					src="https://api.klimson.dev/interface/bucket/windows-decorations/nature.svg"
					class="absolute -z-1 -top-14 -left-14"
				/>
				<img
					src="https://api.klimson.dev/interface/bucket/windows-decorations/nature.svg"
					class="absolute -z-1 -top-14 -right-14 rotate-y-180"
				/> -->
				<div
					class="flex h-7 w-full items-center justify-between border-b border-neutral-700 bg-neutral-800/60 px-1 {!modal
						? dragging
							? 'cursor-grabbing'
							: 'cursor-grab'
						: ''}"
					onpointerdown={startDrag}
				>
					<div class="flex min-w-0 items-center gap-1.5">
						{#if windowIcon}
							{#if windowIcon.includes('https')}
								<img
									src={windowIcon}
									alt="window-icon"
									class="shrink-0 text-neutral-300 w-5 h-5 rounded-full"
								/>
							{:else}
								<Icon icon={windowIcon} class="shrink-0 text-neutral-300" />
							{/if}
						{/if}
						<p class="truncate text-sm text-neutral-300 select-none">{windowName}</p>
					</div>

					<div class="flex items-center gap-0.5">
						{#if info_component !== undefined}
							<button
								type="button"
								onclick={handleInfoCentre}
								class="rounded-full p-0.5 text-neutral-300 hover:bg-neutral-700 hover:text-white"
								title="About application"
							>
								<Icon icon="mdi:info" />
							</button>
						{/if}

						<button
							type="button"
							onclick={handleMinimize}
							class="rounded-full p-0.5 text-neutral-300 hover:bg-neutral-700 hover:text-white"
							title="Minimize"
						>
							<Icon icon="mdi:minus" />
						</button>

						<button
							type="button"
							onclick={handleClose}
							class="rounded-full p-0.5 text-neutral-300 hover:bg-red-300 hover:text-black"
							title="Close"
						>
							<Icon icon="ant-design:close-outlined" />
						</button>
					</div>
				</div>

				<div class="flex-1 overflow-y-auto text-white">
					{@render children?.()}
				</div>
			</div>
		</div>
	</div>
{/if}
