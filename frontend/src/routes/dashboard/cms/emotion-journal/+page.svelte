<script lang="ts">
	import { randomIndex } from '$lib/windows/apps';
	import { CreateNewJournalWindow } from '$lib/windows/journal_components';
	import Icon from '@iconify/svelte';
</script>

<div
	class="flex flex-col w-2xl mx-auto gap-5 border bg-neutral-960 border-neutral-700 rounded-md h-full"
>
	<div class="py-2 flex px-2 justify-between bg-neutral-800 border-b border-neutral-700">
		<div class="flex items-center gap-1">
			<Icon icon="withicons-soft3d:notebook-pen" />
			<p class="text-sm">Emotion Journal</p>
		</div>

		<button
			onclick={() => {
				CreateNewJournalWindow.setName('Add Emotion Journal')
					.setProps({ index: 'journal-add' })
					.open();
			}}
			class="rounded-md p-1 hover:bg-white/10"
		>
			<Icon icon="biskit:add" />
		</button>
	</div>
</div>
