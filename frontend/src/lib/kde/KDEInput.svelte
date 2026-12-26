<script lang="ts">
	import { tv } from 'tailwind-variants';

	type Props = {
		inputEl?: HTMLInputElement;
		placeholder?: string;
		spellcheck?: boolean;
		value?: string;
		oninput?: (e: Event) => void;
		className?: string;
		width?: 'auto' | 'full';
	};

	let {
		inputEl = $bindable(),
		placeholder = 'Type here....',
		spellcheck = false,
		value = $bindable(),
		oninput,
		className,
		width
	}: Props = $props();

	const kde_input_styles = tv({
		base: 'h-8 text-sm bg-neutral-950 border border-neutral-800 rounded-md',
		variants: {
			width: {
				auto: 'w-auto',
				full: 'w-full'
			}
		},
		defaultVariants: {
			width: 'auto'
		}
	});
</script>

<input
	bind:this={inputEl}
	{placeholder}
	{spellcheck}
	bind:value
	{oninput}
	class={kde_input_styles({ width, className })}
/>
