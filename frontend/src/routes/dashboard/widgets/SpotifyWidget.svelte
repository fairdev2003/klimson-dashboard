<script lang="ts">
	import { goto } from '$app/navigation';
	import { spotifyApp } from '$lib/components/spotify/spotify.svelte';
	import { SpotifyApp } from '$lib/windows/apps';
	import Icon from '@iconify/svelte';
	import { onMount } from 'svelte';

	onMount(async () => {
		await spotifyApp.zamontujKurwe();
	});

	let progressPercent = $derived.by(() => {
		if (!spotifyApp.duration) return 0;
		return Math.min(100, Math.max(0, (spotifyApp.progress / spotifyApp.duration) * 100));
	});

	let artistLabel = $derived.by(() => {
		const artist = spotifyApp.getArtist() ?? '';
		const extra = (spotifyApp.spotify?.item?.artists?.length ?? 0) - 1;
		return extra > 0 ? `${artist} +${extra}` : artist;
	});
</script>

{#if spotifyApp.spotify?.item?.name}
	<button
		onclick={() => {
			SpotifyApp.index_name('spotify').open();
		}}
		type="button"
		class="border-r border-b gap-1 px-2 border-neutral-800 items-start justify-center w-80 h-20 flex flex-col text-left hover:bg-neutral-900/40 transition-colors"
	>
		<div class="flex justify-between items-center w-full pr-1">
			<div class="flex gap-1 px-2 items-center min-w-0">
				<img
					src={spotifyApp.getAlbumCover()}
					alt="album_cover"
					class="w-4 h-4 rounded-sm shrink-0 object-cover"
				/>
				<p class="truncate text-sm">{spotifyApp.getSong()}</p>
			</div>
			<p class="text-xs text-neutral-400 truncate max-w-28 shrink-0">
				{spotifyApp.spotify.is_playing ? artistLabel : 'paused'}
			</p>
		</div>

		<div class="w-full flex items-center gap-2 px-2">
			<p class="text-sm text-neutral-400 tabular-nums shrink-0">
				{spotifyApp.spotify.is_playing ? spotifyApp.formatMs(spotifyApp.progress) : '--:--'}
			</p>

			<div class="w-full h-1 bg-neutral-700 flex overflow-hidden rounded-full">
				<div
					class="h-1 transition-all delay-100 duration-300"
					class:bg-green-500={spotifyApp.spotify.is_playing}
					class:bg-neutral-500={!spotifyApp.spotify.is_playing}
					style="width: {spotifyApp.spotify.is_playing ? progressPercent : 0}%;"
				></div>
			</div>

			<p class="text-xs text-neutral-400 tabular-nums shrink-0">
				{spotifyApp.spotify.is_playing ? spotifyApp.formatMs(spotifyApp.duration) : '--:--'}
			</p>
		</div>
	</button>
{/if}
