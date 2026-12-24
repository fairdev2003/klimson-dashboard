<script lang="ts">
	let foo = $state();
	let bar = $state();

	async function someAsyncStuff() {}

	$effect(() => {
		// Above the async part, obtain local references to necessary $state vars.
		// This lets the Svelte compiler know these are used for this $effect.
		// https://github.com/sveltejs/svelte/issues/9520#issuecomment-2158918693
		const sync = { foo, bar };

		// Use the good old `.then` instead of `await` to keep TypeScript happy.
		// XD
		someAsyncStuff().then((baz) => {
			// Use local references to $state vars
			// baz.use(sync.foo, sync.bar);
		});
	});
</script>

<h1>Nigga</h1>
