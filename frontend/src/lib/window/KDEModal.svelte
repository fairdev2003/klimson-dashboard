<script lang="ts">
	import Icon from '@iconify/svelte';
	import type { Snippet } from 'svelte';
	import { scale, slide } from 'svelte/transition';

	type Props = {
		opened: boolean;
		minimized?: boolean;
		windowName?: string;
		windowIcon?: string;
		zIndex?: number;
		width?: string;
		height?: string;
		modal?: boolean;
		closeOnBackdrop?: boolean;
		onClose?: () => void;
		onMinimize?: () => void;
		onFocus?: () => void;
		children: Snippet;
	};

	let {
		opened = $bindable(true),
		minimized = false,
		windowName,
		windowIcon,
		zIndex = 990,
		width = '35rem', // ~w-140~
		height = '60rem',
		modal = true,
		closeOnBackdrop = true,
		onClose,
		onMinimize,
		onFocus,
		children
	}: Props = $props();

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

{#if opened && !minimized}
	<div class="fixed inset-0 pointer-events-none" style={`z-index: ${zIndex}`}>
		{#if modal}
			<div
				class="pointer-events-auto absolute inset-0 bg-black/50"
				onclick={() => {
					if (closeOnBackdrop) handleClose();
				}}
			></div>
		{/if}

		<div class="relative flex h-full w-full items-center justify-center p-4">
			<div
				transition:scale={{ duration: 300, start: 0.9 }}
				class="pointer-events-auto flex h-90 flex-col overflow-hidden rounded-md border border-neutral-700 bg-neutral-900 shadow-2xl"
				style={`width: ${width}; height: ${height}; transform: translate3d(${offset.x}px, ${offset.y}px, 0);`}
				onmousedown={() => onFocus?.()}
			>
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
								<img src={windowIcon} class="shrink-0 text-neutral-300 w-3 h-3 rounded-full" />
							{:else}
								<Icon icon={windowIcon} class="shrink-0 text-neutral-300" />
							{/if}
						{/if}
						<p class="truncate text-sm text-neutral-300 select-none">{windowName}</p>
					</div>

					<div class="flex items-center gap-0.5">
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

				<div class="flex-1 overflow-y-auto">
					{@render children?.()}
				</div>
			</div>
		</div>
	</div>
{/if}
