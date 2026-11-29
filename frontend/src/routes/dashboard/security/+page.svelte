<script lang="ts">
	import { base_url } from '$lib/api/api.store';
	import { terminal } from '$lib/terminal/logic';
	import type { SpotifyPlaybackState } from '$lib/types/spotify';
	import { onMount } from 'svelte';

	let spotifyStatus: SpotifyPlaybackState | undefined = $state();
	let ws_connection_opened: boolean = $state(false);

	onMount(() => {
		const statement = $base_url == 'https://api.klimson.dev';
		const replace = statement ? 'https://' : 'http://';
		const websocket = statement ? 'wss://' : 'ws://';

		const socket = new WebSocket(`${$base_url.replace(replace, websocket)}/ws/spotify`);

		socket.onmessage = (event) => {
			const data: SpotifyPlaybackState = JSON.parse(event.data);
			spotifyStatus = data;
			let artistsString: string = '';

			data.item?.artists.forEach((artist, i) => {
				if (i === 0) {
					artistsString = artistsString + artist.name;
					return;
				}
				artistsString = artistsString + ', ' + artist.name;
			});
			terminal.debug.system(artistsString + ' - ' + data.item?.name + ``);
		};

		socket.onopen = (event) => {
			ws_connection_opened = true;
		};

		return () => socket.close();
	});
</script>
