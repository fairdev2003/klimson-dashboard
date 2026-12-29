<script lang="ts">
	import { api } from '$lib/api/api';
	import type { EmotionJournalEntry, MoodScale } from '$lib/api/requests/journal';
	import KDEButton from '$lib/kde/KDEButton.svelte';
	import { window_manager } from '$lib/window/window_manager.svelte';
	import Icon from '@iconify/svelte';

	let {
		entry,
		value = $bindable<number>(entry?.mood_scale ?? 0),
		note = $bindable<string>(entry?.note ?? ''),
		entryDate = $bindable<string>(entry?.entry_date ?? ''),
		onSelect,
		onSaved,
		index
	}: {
		entry?: EmotionJournalEntry;
		value?: number;
		index: string;
		note?: string;
		entryDate?: string;
		onSelect?: (option: ScaleOption) => void;
		onSaved?: (updated: EmotionJournalEntry) => void;
	} = $props();

	export type ScaleOption = {
		value: MoodScale;
		label: string;
		icon: string;
		activeClass: string;
		dotClass: string;
	};

	const scaleOptions: ScaleOption[] = [
		{
			value: -3,
			label: 'Deep depression (-3)',
			icon: 'mdi:emoticon-cry-outline',
			activeClass: 'bg-blue-700 border-blue-500 text-white',
			dotClass: 'bg-blue-500'
		},
		{
			value: -2,
			label: 'Low mood (-2)',
			icon: 'mdi:emoticon-sad-outline',
			activeClass: 'bg-blue-500 border-blue-400 text-white',
			dotClass: 'bg-blue-400'
		},
		{
			value: -1,
			label: 'Melancholy (-1)',
			icon: 'mdi:emoticon-frown-outline',
			activeClass: 'bg-cyan-600 border-cyan-400 text-white',
			dotClass: 'bg-cyan-400'
		},
		{
			value: 0,
			label: 'Neutral (0)',
			icon: 'mdi:emoticon-neutral-outline',
			activeClass: 'bg-neutral-600 border-neutral-400 text-white',
			dotClass: 'bg-neutral-400'
		},
		{
			value: 1,
			label: 'Good (+1)',
			icon: 'mdi:emoticon-outline',
			activeClass: 'bg-emerald-600 border-emerald-400 text-white',
			dotClass: 'bg-emerald-400'
		},
		{
			value: 2,
			label: 'Hypomania (+2)',
			icon: 'mdi:emoticon-excited-outline',
			activeClass: 'bg-amber-500 border-amber-300 text-neutral-950',
			dotClass: 'bg-amber-400'
		},
		{
			value: 3,
			label: 'Mania (+3)',
			icon: 'mdi:lightning-bolt',
			activeClass:
				'bg-fuchsia-600 border-fuchsia-400 text-white shadow-[0_0_16px_rgba(217,70,239,0.45)] animate-unstable',
			dotClass: 'bg-fuchsia-400'
		}
	];

	let submitting = $state(false);
	let errorMessage = $state<string | null>(null);

	$effect(() => {
		if (entry) {
			value = entry.mood_scale;
			note = entry.note ?? '';
			entryDate = normalizeDateInput(entry.entry_date);
		}
	});

	function normalizeDateInput(raw?: string): string {
		if (!raw) return '';
		const match = raw.match(/^(\d{4}-\d{2}-\d{2})/);
		if (match) return match[1];
		const parsed = new Date(raw);
		if (Number.isNaN(parsed.getTime())) return '';
		return `${parsed.getFullYear()}-${String(parsed.getMonth() + 1).padStart(2, '0')}-${String(
			parsed.getDate()
		).padStart(2, '0')}`;
	}

	function selectScale(option: ScaleOption) {
		value = option.value;
		onSelect?.(option);
	}

	const selectedOption = $derived(scaleOptions.find((e) => e.value === value));

	const displayDateLabel = $derived.by(() => {
		const normalized = normalizeDateInput(entryDate || entry?.entry_date);
		const target = normalized ? new Date(`${normalized}T00:00:00`) : new Date();
		if (Number.isNaN(target.getTime())) return normalized || '';
		return new Intl.DateTimeFormat('pl-PL', {
			day: '2-digit',
			month: '2-digit',
			year: 'numeric'
		}).format(target);
	});

	async function handleSubmit() {
		if (submitting) return;
		if (!entry?.id) {
			errorMessage = 'Missing journal entry ID';
			return;
		}

		errorMessage = null;
		submitting = true;

		const normalizedDate = normalizeDateInput(entryDate);

		try {
			const res = await api.journal.UpdateEntry(entry.id, {
				mood_scale: value as MoodScale,
				note: note.trim(),
				...(normalizedDate ? { entry_date: normalizedDate } : {})
			});

			const updated: EmotionJournalEntry = res.data?.data ?? {
				...entry,
				mood_scale: value as MoodScale,
				note: note.trim(),
				entry_date: normalizedDate || entry.entry_date
			};
			window_manager.getByIndexName(index)?.close();
			onSaved?.(updated);
		} catch (err: any) {
			errorMessage =
				err?.response?.data?.message ??
				err?.response?.data?.error ??
				err?.message ??
				'Failed to update journal entry';
		} finally {
			submitting = false;
		}
	}

	function autosize(node: HTMLTextAreaElement, _value?: string) {
		const resize = () => {
			node.style.height = 'auto';
			node.style.height = `${node.scrollHeight}px`;
		};

		resize();
		node.addEventListener('input', resize);

		return {
			update() {
				resize();
			},
			destroy() {
				node.removeEventListener('input', resize);
			}
		};
	}
</script>

<div class="flex flex-col gap-3 p-2">
	<p class="px-1 text-sm">Update emotion journal '{displayDateLabel}'</p>

	<div class="flex flex-col gap-2">
		<div class="flex items-center justify-between px-1">
			<p class="text-sm text-neutral-400">Mood Scale</p>
			<span class="font-mono text-xs text-neutral-400">
				{selectedOption?.label}
			</span>
		</div>

		<div class="flex flex-wrap gap-2 px-1" role="radiogroup" aria-label="Mood scale">
			{#each scaleOptions as option (option.value)}
				{@const isActive = value === option.value}
				<button
					type="button"
					role="radio"
					aria-checked={isActive}
					title={option.label}
					aria-label={option.label}
					disabled={submitting}
					onclick={() => selectScale(option)}
					class="flex size-10 items-center justify-center rounded border select-none disabled:opacity-50 {isActive
						? `${option.activeClass}`
						: 'border-neutral-700 bg-neutral-800 text-neutral-300 opacity-85 hover:bg-neutral-700 hover:opacity-100'}"
				>
					<Icon icon={option.icon} class="size-5" />
				</button>
			{/each}
		</div>
	</div>

	<div class="flex flex-col gap-1">
		<label for="mood-note" class="px-1 text-sm text-neutral-400">Mood Note</label>
		<textarea
			id="mood-note"
			bind:value={note}
			use:autosize={note}
			disabled={submitting}
			rows="3"
			spellcheck={false}
			class="max-h-64 min-h-20 w-full resize-none overflow-y-auto rounded-md border border-neutral-800 bg-neutral-950 p-2 text-sm text-neutral-100 outline-none focus:border-neutral-600 disabled:opacity-60"
		></textarea>
	</div>

	{#if errorMessage}
		<p class="px-1 text-xs text-red-400">{errorMessage}</p>
	{/if}

	<div class="flex justify-end gap-1 p-1">
		<KDEButton
			size="small"
			icon={submitting ? 'eos-icons:loading' : 'icon-park-solid:correct'}
			theme="transparent"
			disabled={submitting}
			onclick={handleSubmit}
		>
			{submitting ? 'Saving...' : 'OK'}
		</KDEButton>
		<KDEButton
			size="small"
			icon="clarity:cancel-line"
			theme="transparent"
			disabled={submitting}
			onclick={() => {
				window_manager.getByIndexName(index)?.close();
			}}
		>
			Cancel
		</KDEButton>
	</div>
</div>

<style>
	@keyframes unstable-jitter {
		0%,
		100% {
			transform: translate(0, 0) rotate(0deg);
		}
		20% {
			transform: translate(-1px, 0.5px) rotate(-0.8deg);
		}
		40% {
			transform: translate(1px, -0.5px) rotate(0.8deg);
		}
		60% {
			transform: translate(-0.5px, -1px) rotate(-0.4deg);
		}
		80% {
			transform: translate(0.5px, 1px) rotate(0.4deg);
		}
	}

	.animate-unstable {
		animation: unstable-jitter 0.35s infinite ease-in-out;
	}
</style>
