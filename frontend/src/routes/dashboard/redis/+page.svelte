<script lang="ts">
	import { Api, api } from '$lib/api/api';
	import type { BackendResponse, ServerResponse } from '$lib/api/types';
	import { onMount, untrack } from 'svelte';
	import RedisWritableDocky from '$lib/components/dashboard/dock/boxes/RedisWritableDocky.svelte';
	import Heading from '$lib/components/dashboard/typography/Heading.svelte';
	import Icon from '@iconify/svelte';
	import Button from '$lib/components/Button.svelte';
	import './redis_hub.css';
	import { blur, slide } from 'svelte/transition';
	import { toast } from '$lib/dashboard/stores/toast';
	import FancyLoader from './(components)/FancyLoader.svelte';
	import { goto } from '$app/navigation';
	import RDBModal from '$lib/components/modal/RDBModal.svelte';
	import { debug } from '$lib/dashboard/stores/debug';
	import Dashboard from '$lib/dashboard/dashboard.svelte';

	async function get_tables(id: any): Promise<ServerResponse<BackendResponse<{ rdbs: string[] }>>> {
		Dashboard.state.setLoaderPercent(70);
		const response: ServerResponse<BackendResponse<{ rdbs: string[] }>> =
			await api.api.get('/redis/keys');

		return response;
	}

	async function get(key: string) {
		const response: ServerResponse<BackendResponse<{ result: any }>> = await api.api.get(
			`/redis/get?key=${key}`
		);
		untrack(() => {
			Dashboard.state.setLoaderPercent(100, { delay: 1000 });
		});

		return response;
	}

	onMount(() => {
		Dashboard.state.setDockComponent(RedisWritableDocky);
	});

	type RedisHubView = 'start' | 'react' | 'auth';
	let current_view: RedisHubView = $state('start');

	function change_view(view: RedisHubView) {
		current_view = view;
	}

	let redisWritableForm: { key: string; value: string } = $state({ key: '', value: '' });
	let savedFirstValue = $state('');
	let savedFirstKey = $state('');

	let editModalOpened: boolean = $state(false);
	let addRedisRecordModalOpened: boolean = $state(false);
	let deleteRedisKeyModalOpened: boolean = $state(false);

	let id = $state();

	function forceRefresh() {
		id = Math.random();
	}
</script>

<div class="p-7 flex flex-col gap-4">
	<div
		class="lg:flex-row flex justify-between flex-col lg:items-center gap-4 border-b border-border pb-4"
	>
		<div class="flex-col flex gap-1">
			<Heading>
				<div
					class="flex gap-2 items-center overflow-hidden"
					in:slide={{ duration: 300, delay: 300 }}
				>
					<Icon icon="devicon:redis" />
					<p class="text-red-500">Redis Storage</p>
				</div>
			</Heading>
			<span class="text-sm font-md text-neutral-400">
				<b>Fast</b> and easy solution to store one-way data. Redis data is reactive!
			</span>
			<div class="flex mt-4 gap-2 flex-wrap">
				<button
					onclick={() => change_view('start')}
					class="base-label-pill"
					class:normal-label-pill={current_view !== 'start'}
					class:selected-label-pill={current_view === 'start'}
				>
					Current Redis Keys
				</button>
				<button
					class:normal-label-pill={current_view !== 'auth'}
					class:selected-label-pill={current_view === 'auth'}
					onclick={() => change_view('auth')}
					class="base-label-pill"
				>
					Authorization
				</button>
				<button
					class:normal-label-pill={current_view !== 'react'}
					class:selected-label-pill={current_view === 'react'}
					onclick={() => change_view('react')}
					class="base-label-pill"
				>
					Reactive State
				</button>
			</div>
		</div>

		<div class="flex gap-4">
			<!-- <Button theme="base">Dump data</Button>
			<!-- <Button theme="base">Implement role</Button> -->
			{#if current_view === 'start'}
				<div in:blur={{ duration: 300 }}>
					<Button
						theme="secondary"
						onclick={() => {
							redisWritableForm = { value: '', key: '' };
							addRedisRecordModalOpened = !addRedisRecordModalOpened;
						}}
					>
						Add new key
					</Button>
				</div>
			{/if}
			{#if current_view === 'auth'}
				<div in:blur={{ duration: 300 }}>
					<Button
						theme="secondary"
						onclick={() => {
							redisWritableForm = { value: '', key: '' };
							addRedisRecordModalOpened = !addRedisRecordModalOpened;
						}}
					>
						New key authorization
					</Button>
				</div>
			{/if}
		</div>
	</div>
	{#if current_view === 'start'}
		{#await get_tables(id)}
			<div class="flex mx-auto">
				<FancyLoader />
			</div>
		{:then ping_data}
			<div class="flex flex-col gap-2 lg:w-2xl w-full mx-auto" in:blur={{ duration: 300 }}>
				{#each ping_data.data.rdbs as rdb}
					{#if !rdb.startsWith('password:')}
						{#await get(rdb)}
							<FancyLoader color="red" />
						{:then data}
							<div class="bg-card text-text justify-between flex rounded-lg p-3 px-7 items-center">
								<div class="flex flex-col">
									<span class="flex gap-1 items-center">
										<Icon icon="devicon:redis" />
										<p
											onclick={() => {
												goto(`/dashboard/redis/${rdb}/info`);
											}}
											class="font-black text-red-500 hover:underline cursor-pointer"
										>
											{rdb}
										</p>
									</span>
									<p
										onclick={() => {
											navigator.clipboard.writeText(data.data.result);
											toast.success('Copied to clipboard!');
										}}
										class="hover:underline cursor-pointer"
									>
										{data.data.result}
									</p>
								</div>
								<div class="flex items-center gap-2">
									<button
										onclick={() => {
											editModalOpened = !editModalOpened;
											savedFirstValue = data.data.result;
											redisWritableForm = { key: rdb, value: data.data.result };
										}}
										class="p-2 hover:bg-neutral-700/50 hover:text-blue-400 rounded-xl cursor-pointer"
									>
										<Icon icon="boxicons:edit-filled" width="20" height="20" />
									</button>
									<button
										onclick={() => {
											deleteRedisKeyModalOpened = !deleteRedisKeyModalOpened;
											redisWritableForm = { key: rdb, value: data.data.result };
										}}
										class="p-2 hover:bg-neutral-700/50 hover:text-red-400 rounded-xl cursor-pointer"
									>
										<Icon icon="boxicons:trash-filled" width="20" height="20" />
									</button>
								</div>
							</div>
						{/await}
					{/if}
				{/each}
			</div>
		{/await}
	{/if}

	{#if current_view === 'react'}
		<FancyLoader color="red" />
	{/if}

	{#if current_view === 'auth'}
		{#await get_tables(id)}
			<div class="flex mx-auto">
				<FancyLoader />
			</div>
		{:then ping_data}
			<div class="flex flex-col gap-2 lg:w-2xl w-full mx-auto" in:blur={{ duration: 300 }}>
				{#each ping_data.data.rdbs as rdb}
					{@const key = rdb.split(':')[1]}
					{#if rdb.startsWith('password:')}
						{#await get(rdb)}
							<FancyLoader color="red" />
						{:then data}
							<div class="bg-card justify-between flex rounded-lg p-3 px-7 items-center">
								<div class="flex flex-col">
									<span class="flex gap-1 items-center text-red-500">
										<span class="font-black items-center flex gap-1 text-red-500">
											<p>password</p>
											<Icon icon="humbleicons:arrow-join" />
											<p>{key}</p>
										</span>
									</span>
									<p class=" blur-[4px] select-none">dwa12737</p>
								</div>
								<div class="flex items-center gap-2">
									<button
										onclick={() => {
											editModalOpened = !editModalOpened;
											savedFirstValue = data.data.result;
											redisWritableForm = { key: rdb, value: data.data.result };
										}}
										class="p-2 hover:bg-neutral-700/50 hover:text-blue-400 rounded-xl cursor-pointer"
									>
										<Icon icon="boxicons:edit-filled" width="20" height="20" />
									</button>
									<button
										onclick={() => {
											deleteRedisKeyModalOpened = !deleteRedisKeyModalOpened;
											redisWritableForm = { key: rdb, value: data.data.result };
										}}
										class="p-2 hover:bg-neutral-700/50 hover:text-red-400 rounded-xl cursor-pointer"
									>
										<Icon icon="boxicons:trash-filled" width="20" height="20" />
									</button>
								</div>
							</div>
						{/await}
					{/if}
				{/each}
			</div>
		{/await}
	{/if}
</div>
<RDBModal
	form_config={{
		onSubmit: async () => {
			debug.log(Api.token);
			try {
				const response = await api.redis.Set(redisWritableForm.key, redisWritableForm.value);
				forceRefresh();

				toast.success(response.data.message);
				editModalOpened = false;
				forceRefresh();
			} catch (error) {
				debug.error(error);
			} finally {
				debug.log('[Edit Submit] code is executed');
				editModalOpened = false;
			}
		},

		onLog: () => {
			debug.log(redisWritableForm);
		}
	}}
	title={`Editing "${redisWritableForm.key}"`}
	border="borderless"
	size="form_preset"
	bind:opened={editModalOpened}
>
	<div class="flex gap-4 flex-col">
		<div class="flex flex-col gap-1">
			<p class="text-neutral-400 mb-1 uppercase font-bold text-xs">PREVIEW</p>

			<div class="bg-neutral-800 gap-4 flex rounded-lg justify-between p-3 items-center">
				<div class="flex gap-2 items-center">
					<Icon icon="devicon:redis" />
					<p class="font-black text-red-500">{redisWritableForm.key}</p>
				</div>
				{#key redisWritableForm.value}
					<p
						onclick={() => {
							navigator.clipboard.writeText(redisWritableForm.value);
							toast.success('Copied to clipboard!');
						}}
						in:blur={{ duration: 300, delay: 300 }}
						class="hover:underline cursor-pointer"
					>
						{redisWritableForm.value}
					</p>
				{/key}
			</div>
		</div>
		<div class="flex flex-col gap-1">
			<span class="text-neutral-400 uppercase justify-between items-center flex font-bold text-xs">
				<p>VALUE</p>
				<button
					onclick={() => {
						redisWritableForm = { ...redisWritableForm, value: savedFirstValue };
					}}
					class="hover:text-white cursor-pointer mr-1"
				>
					<Icon icon="material-symbols:undo" width="20" height="20" />
				</button>
			</span>

			<input bind:value={redisWritableForm.value} class="rounded-lg border-0 bg-neutral-800" />
		</div>
	</div>
</RDBModal>

<RDBModal
	form_config={{
		onDelete: async () => {
			try {
				const response = await api.redis.Del(redisWritableForm.key);

				toast.success(response.data.message);
				forceRefresh();
			} catch (error) {
				debug.error(error);
			} finally {
				debug.log('[Add Submit] code is executed');
				deleteRedisKeyModalOpened = false;
			}
		},
		onLog: () => {
			debug.log(redisWritableForm);
		}
	}}
	title={`Removing redis key from existance`}
	border="borderless"
	size="form_preset"
	bind:opened={deleteRedisKeyModalOpened}
>
	<p class="text-red-400">Do u want delete this redis storage key?</p>
</RDBModal>

<RDBModal
	form_config={{
		onSubmit: async () => {
			try {
				const response = await api.redis.Set(redisWritableForm.key, redisWritableForm.value);

				toast.success(response.data.message);
				forceRefresh();
			} catch (error) {
				debug.error(error);
			} finally {
				debug.log('[Add Submit] code is executed');
				addRedisRecordModalOpened = false;
			}
		},
		onLog: () => {
			debug.log(redisWritableForm);
		}
	}}
	title={`Adding new redis storage item`}
	border="borderless"
	size="form_preset"
	bind:opened={addRedisRecordModalOpened}
>
	<div class="flex gap-4 flex-col">
		<div class="flex flex-col gap-1">
			<p class="text-neutral-400 mb-1 uppercase font-bold text-xs">PREVIEW</p>

			<div class="bg-neutral-800 gap-4 flex h-12 rounded-lg justify-between p-3 items-center">
				<div class="flex gap-2 items-center">
					<Icon icon="devicon:redis" />
					{#key redisWritableForm.key}
						<p in:blur={{ duration: 300, delay: 300 }} class="font-black text-red-500">
							{redisWritableForm.key ? redisWritableForm.key : 'key'}
						</p>
					{/key}
				</div>
				{#key redisWritableForm.value}
					<!-- svelte-ignore a11y_click_events_have_key_events -->
					<!-- svelte-ignore a11y_no_noninteractive_element_interactions -->
					<p
						onclick={() => {
							if (redisWritableForm.value) {
								navigator.clipboard.writeText(redisWritableForm.value);
								toast.success('Copied to clipboard!');
							}
						}}
						in:blur={{ duration: 300, delay: 300 }}
						class="hover:underline cursor-pointer"
					>
						{redisWritableForm.value ? redisWritableForm.value : 'value'}
					</p>
				{/key}
			</div>
		</div>
		<div class="flex flex-col gap-1">
			<span class="text-neutral-400 uppercase justify-between items-center flex font-bold text-xs">
				<p>KEY</p>
			</span>

			<input bind:value={redisWritableForm.key} class="rounded-lg border-0 bg-neutral-800" />
		</div>

		<div class="flex flex-col gap-1">
			<span class="text-neutral-400 uppercase justify-between items-center flex font-bold text-xs">
				<p>VALUE</p>
			</span>

			<input bind:value={redisWritableForm.value} class="rounded-lg border-0 bg-neutral-800" />
		</div>
	</div>
</RDBModal>

<svelte:head>
	<title>Redis</title>
	<meta name="description" content="View redis store" />
</svelte:head>
