<script lang="ts">
	import Icon from '@iconify/svelte';

	let audio: HTMLAudioElement | null = null;

	function playSound() {
		if (!audio) {
			audio = new Audio('https://api.klimson.dev/interface/bucket//m-e-o-w.mp3');
		}
		audio.currentTime = 0;

		audio.play().catch(() => {});
	}
</script>

<Icon
	width="500"
	height="500"
	icon="withicons-plush:black-cat"
	class="cursor-crosshair"
	onclick={playSound}
/>
