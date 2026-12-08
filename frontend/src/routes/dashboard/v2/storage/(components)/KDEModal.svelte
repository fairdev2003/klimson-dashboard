<script lang="ts">
	import Icon from '@iconify/svelte';
	import type { Snippet } from 'svelte';

	type Props = {
		opened: boolean;
		windowName?: string;
		windowIcon?: string;
		children: Snippet;
	};

	let { opened = $bindable(), windowName = $bindable(), windowIcon, children }: Props = $props();
</script>

{#if opened}
	<div class="fixed inset-0 z-200">
		<div class="absolute flex flex-col inset-0 bg-black/50"></div>
		<div class="flex flex-col justify-center items-center w-full h-full">
			<div
				class="flex flex-col w-140 h-90 bg-neutral-900 border border-neutral-700 z-100 rounded-md"
			>
				<div
					class="h-7 w-full border-b border-neutral-700 bg-neutral-800/60 flex items-center justify-between px-1"
				>
					{#if windowIcon}
						<Icon icon={windowIcon} />
					{/if}

					<div>
						<p class="text-sm text-neutral-300 select-none">{windowName}</p>
					</div>
					<button
						onclick={() => {
							opened = false;
						}}
						class="rounded-full hover:bg-red-300 p-0.5 hover:text-black"
					>
						<Icon icon="ant-design:close-outlined" />
					</button>
				</div>
				<div>
					{@render children?.()}
				</div>
			</div>
		</div>
	</div>
{/if}
