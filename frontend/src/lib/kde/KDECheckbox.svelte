<script lang="ts">
	import type { Snippet } from 'svelte';

	type Props = {
		checked?: boolean;
		indeterminate?: boolean;
		disabled?: boolean;
		id?: string;
		name?: string;
		class?: string;
		onchange?: (checked: boolean) => void;
		children?: Snippet;
	};

	let {
		checked = $bindable(false),
		indeterminate = false,
		disabled = false,
		id,
		name,
		class: className = '',
		onchange,
		children
	}: Props = $props();

	let inputEl = $state<HTMLInputElement | null>(null);

	$effect(() => {
		if (inputEl) {
			inputEl.indeterminate = indeterminate;
		}
	});

	function handleChange(event: Event) {
		const target = event.currentTarget as HTMLInputElement;
		checked = target.checked;
		onchange?.(checked);
	}

	const isActive = $derived(checked || indeterminate);
</script>

<label
	class="group inline-flex select-none items-center align-middle gap-2 text-[13px] leading-tight text-[#eff0f1] {disabled
		? 'cursor-not-allowed opacity-45'
		: 'cursor-pointer'} {className}"
>
	<input
		bind:this={inputEl}
		type="checkbox"
		{id}
		{name}
		{disabled}
		{checked}
		onchange={handleChange}
		class="peer sr-only"
	/>

	<span
		aria-hidden="true"
		class="relative inline-flex h-4 w-4 shrink-0 box-border items-center justify-center rounded-xs border transition-colors duration-100 {isActive
			? 'border-blue-500 bg-blue-500 text-white group-hover:border-blue-400 group-hover:bg-blue-400'
			: 'border-white/30 bg-white/5 text-white group-hover:border-[#3daee9]'} {!disabled
			? 'peer-focus-visible:ring-2 peer-focus-visible:ring-[#3daee9]/50'
			: ''}"
	>
		{#if indeterminate}
			<svg viewBox="0 0 12 12" class="block h-3 w-3" fill="currentColor">
				<rect x="2.2" y="5.2" width="7.6" height="1.6" rx="0.8" />
			</svg>
		{:else if checked}
			<svg
				viewBox="0 0 12 12"
				class="block h-3 w-3"
				fill="none"
				stroke="currentColor"
				stroke-width="1.9"
				stroke-linecap="round"
				stroke-linejoin="round"
			>
				<path d="M2.2 6.3L4.7 8.8L9.8 3.2" />
			</svg>
		{/if}
	</span>

	{#if children}
		<span class="leading-none">
			{@render children()}
		</span>
	{/if}
</label>
