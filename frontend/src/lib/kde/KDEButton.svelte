<script lang="ts">
	import Loader from '$lib/components/dashboard/Loader.svelte';
	import Icon from '@iconify/svelte';
	import type { Snippet } from 'svelte';
	import { tv } from 'tailwind-variants';

	type Props = {
		buttonEl?: HTMLButtonElement | undefined;
		theme?: 'base' | 'transparent' | 'icon';
		icon?: string;
		icon_theme?: 'base' | 'warning' | 'danger';
		children?: Snippet;
		className?: string;
		onclick?: () => void;
		loading?: boolean;
		disabled?: boolean;
		selected?: boolean;
		focused?: boolean;
		loadingText?: string;
		size?: 'small' | 'medium' | 'large';
	};

	const kde_button_styles = tv({
		base: 'flex gap-1 justify-center rounded-md items-center border hover:border-blue-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3daee9]/60',
		variants: {
			theme: {
				base: 'bg-neutral-800 border p-1.5 px-2 hover:border-blue-500 border-neutral-700',
				transparent:
					'bg-transparent p-1 px-2 border hover:border-blue-500 border-neutral-700 border-neutral-900',
				icon: 'p-2 bg-transparent border hover:border-blue-500 border-neutral-700 border-neutral-900'
			},
			loading: {
				true: 'opacity-50',
				false: 'opacity-100'
			},
			focused: {
				true: 'border-[#3daee9] ring-2 ring-[#3daee9]/60 bg-blue-500/10',
				false: ''
			},
			disabled: {
				true: 'bg-neutral-600 hover:bg-neutral-600 border-neutral-700 text-neutral-400 cursor-not-allowed grayscale-[0.5] opacity-60',
				false: 'cursor-pointer'
			},
			size: {
				small: 'p-1.5 px-3 text-sm rounded-md',
				medium: 'text-base px-4 py-2 rounded-lg',
				large: 'text-lg px-6 py-3'
			}
		},
		compoundVariants: [
			{
				focused: true,
				disabled: true,
				class: 'ring-0 border-neutral-700 bg-neutral-600'
			}
		],
		defaultVariants: {
			size: 'small',
			focused: false
		}
	});

	const kde_icon_styles = tv({
		base: 'shrink-0 transition-colors',
		variants: {
			icon_theme: {
				base: 'text-white',
				warning: 'text-amber-400',
				danger: 'text-red-400'
			}
		},
		defaultVariants: {
			icon_theme: 'base'
		}
	});

	let {
		theme = 'base',
		icon,
		icon_theme = 'base',
		children,
		className = '',
		onclick,
		loading,
		disabled = false,
		selected = false,
		focused = false,
		loadingText,
		size,
		buttonEl
	}: Props = $props();
</script>

<button
	bind:this={buttonEl}
	type="button"
	aria-pressed={selected}
	data-focused={focused || undefined}
	{disabled}
	class={kde_button_styles({ theme, className, loading, size, disabled, focused })}
	onclick={() => {
		if (disabled) return;

		if (!loading) {
			onclick?.();
		}
	}}
>
	{#if loading}
		<Loader theme="regular" />
	{/if}

	<div class="flex gap-1.5 items-center">
		{#if icon}
			<Icon {icon} class={kde_icon_styles({ icon_theme: disabled ? 'base' : icon_theme })} />
		{/if}

		{#if loadingText && loading}
			{loadingText}
		{:else}
			{@render children?.()}
		{/if}
	</div>
</button>
