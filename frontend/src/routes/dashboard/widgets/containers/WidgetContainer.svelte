<script lang="ts">
	import widget_service from '../widget_service.svelte';
</script>

<div class="flex gap-5 lg:flex-row flex-col flex-wrap">
	{#each widget_service.getWidgets() as widget}
		<widget.component />
	{/each}
</div>
