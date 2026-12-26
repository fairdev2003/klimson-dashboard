<script lang="ts">
	import Loader from '$lib/components/dashboard/Loader.svelte';
	import Icon from '@iconify/svelte';
	import type { Snippet } from 'svelte';
	import { tv } from 'tailwind-variants';

	type Props = {
		theme?: 'base' | 'transparent' | 'icon';
		icon?: string;
		children?: Snippet;
		className?: string;
		onclick?: () => void;
		loading?: boolean;
		disabled?: boolean;
		loadingText?: string;
		size?: 'small' | 'medium' | 'large';
	};

	const kde_button_styles = tv({
		base: 'flex gap-1 justify-center rounded-md items-center border hover:border-blue-500',
		variants: {
			theme: {
				base: 'bg-neutral-800 border-1 p-1.5 px-2 hover:border-blue-500 border-neutral-700 border-neutral-900',
				transparent:
					'bg-transparent p-1 px-2 border-1 hover:border-blue-500 border-neutral-700 border-neutral-900',
				icon: 'p-2 bg-transparent border-1 hover:border-blue-500 border-neutral-700 border-neutral-900'
			},
			loading: {
				true: 'opacity-50',
				false: 'opacity-100 hover:bg'
			},
			disabled: {
				true: 'bg-neutral-600 hover:bg-neutral-600 border-neutral-700 text-neutral-400 cursor-not-allowed grayscale-[0.5] opacity-60',
				false: 'cursor-normal'
			},
			size: {
				small: 'p-1.5 px-3 text-sm rounded-md',
				medium: 'text-base px-4 py-2 rounded-lg',
				large: 'text-lg px-6 py-3'
			}
		},
		defaultVariants: {
			size: 'small'
		}
	});

	const {
		theme = 'base',
		icon,
		children,
		className = '',
		onclick,
		loading,
		disabled = false,
		loadingText,
		size
	}: Props = $props();
</script>

<button
	class={kde_button_styles({ theme, className, loading, size, disabled })}
	onclick={() => {
		if (disabled) return;

		if (!loading) {
			if (onclick) {
				onclick();
			}
		}
	}}
>
	{#if loading}
		<Loader theme="regular" />
	{/if}

	<div class="flex gap-1.5 items-center">
		<Icon icon={icon ?? ''} />

		{#if loadingText && loading}
			{loadingText}
		{:else}
			{@render children?.()}
		{/if}
	</div>
</button>
