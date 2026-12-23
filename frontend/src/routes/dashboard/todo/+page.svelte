<script lang="ts"></script>

<div class="bg-neutral-900 h-full">
	<div class="h-12 flex px-4 justify-between items-center border-b border-neutral-800">
		<h2 class="text-lg">Todo List For Dashboard Features</h2>
	</div>
	<div class="flex pt-10 items-center flex-col w-full gap-2">
		{@render Task("Wyszukiwarka ala 'systemowa' wbudowana w panel w navbarze", false)}
		{@render Task(
			'Ulepszony terminal z osobna klasa na wiadomosci z danego okna, nowy wyglad itp',
			false
		)}
		{@render Task('Wyglad powiadomienia toast ulepszony', false)}
		{@render Task('Wyglad toastu do przesylania plikow ulepszony', false)}
		{@render Task('Na dole zespol kart z taskami lub oknami', false)}
	</div>
</div>
{#snippet Task(task_name: string, done: boolean)}
	<p class="flex text-start items-start gap-1.5 text-sm">
		<input type="checkbox" checked={done} />{task_name}
	</p>
{/snippet}
