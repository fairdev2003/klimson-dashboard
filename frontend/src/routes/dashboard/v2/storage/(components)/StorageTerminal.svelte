<script lang="ts">
	type Props = {
		opened: boolean;
	};

	let { opened = $bindable(false) }: Props = $props();
</script>

<div class="bg-neutral-900 row-span-5 border-t border-neutral-800"></div>
