import { goto, invalidate, invalidateAll, preloadCode } from '$app/navigation';
import { api } from '$lib/api/api';
import type { BackendResponse, ServerResponse } from '$lib/api/types';
import { terminal } from '$lib/components/dashboard/dev/console/terminal.svelte';
import BaseDockComponent from '$lib/components/dashboard/dock/boxes/BaseDockComponent.svelte';
import { dashboard_load_date } from '$lib/components/dashboard/stores/main';
import { clan_info } from '$lib/components/dashboard/table/pg3d/clan.store';
import {
	dashboardLoadState,
	routes,
	updateResponseTime,
	dashboardLoaded
} from '$lib/dashboard/stores/data.store';
import { debug } from '$lib/dashboard/stores/debug';
import { writable } from 'svelte/store';
import { DashboardState } from '$lib/dashboard/logic';
import { DashboardMisc } from './dashboard_misc.svelte';
import Constants from './constants';
import type { Component } from 'svelte';
import { DashboardHttpLogger } from './http.svelte';
import { dashboard_config, persistedWritable, userLogin } from './stores/persist';
import { use } from 'marked';
import { useCycleList, useTimeout } from '@ariefsn/svelte-use';
import axios from 'axios';
import type { Uploader } from './file_upload.svelte';
import { Versions } from './versions';
import { AdolphinApp, TerminalApp } from '$lib/windows/apps';
import { window_manager } from '$lib/window/window_manager.svelte';

export let locale = persistedWritable<string>('locale', 'pl-PL');

type WindowAppBuilder = {
	index_name: (name: string) => { open: () => Promise<unknown> | unknown };
	open: () => Promise<unknown> | unknown;
};

type AutoStartApp = {
	name: string;
	app: WindowAppBuilder;
	indexName?: string;
	enabled?: boolean;
	delayMs?: number;
	minimized?: boolean;
};

const autoStartApps: AutoStartApp[] = [
	{
		name: 'Terminal',
		app: TerminalApp,
		indexName: 'terminal_startup_1',
		enabled: true,
		minimized: true
	},
	{
		name: 'Terminal',
		app: TerminalApp,
		indexName: 'terminal_startup_2',
		enabled: true,
		minimized: true
	},
	{
		name: 'Terminal',
		app: TerminalApp,
		indexName: 'terminal_startup_3',
		enabled: true,
		minimized: true
	},
	{
		name: 'Terminal',
		app: TerminalApp,
		indexName: 'terminal_startup_4',
		enabled: true,
		minimized: true
	},
	{
		name: 'Terminal',
		app: TerminalApp,
		indexName: 'terminal_startup_5',
		enabled: true,
		minimized: true
	},
	{
		name: 'Terminal',
		app: TerminalApp,
		indexName: 'terminal_startup_6',
		enabled: true,
		minimized: true
	},
];




class DashboardClass {
	private _constants: Constants;
	private _http: DashboardHttpLogger;

	constructor() {
		this._constants = new Constants();
		this._http = new DashboardHttpLogger();
	}

	public get state() {
		return DashboardState;
	}

	public get versions() {
		return Versions
	}

	public get miscellaneous() {
		return DashboardMisc;
	}

	public get constants() {
		return this._constants;
	}

	public get http() {
		return this._http;
	}

	private async runAutoStartApps(): Promise<void> {
		const enabledApps = autoStartApps.filter((app) => app.enabled !== false);

		const results = await Promise.allSettled(
			enabledApps.map(async (item) => {
				if (item.delayMs) {
					await this.sleep(item.delayMs);
				}

				const opened = item.indexName
					? await item.app.index_name(item.indexName).open()
					: await item.app.open();

				if (item.minimized && item.indexName) {
					window_manager.getByIndexName(item.indexName)?.minimize();
				}

				return opened;
			})
		);

		results.forEach((res, idx) => {
			if (res.status === 'rejected') {
				debug.error(`Autostart failed for ${enabledApps[idx].name}: ${res.reason}`);
			}
		});
	}


	public sleep = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms));

	public async Load(): Promise<boolean> {
		debug.image('https://api.klimson.dev/interface/bucket/random/nugget_cat.png');

		dashboardLoadState.set('Autorization...');
		dashboardLoaded.set(false);
		try {
			const verify: ServerResponse<{ access: boolean }> = await api.api.get('/admin/verify');

			if (!verify.data.access) return false;
		} catch (error) {
			console.log(error);
			goto('/login');
		}
		try {
			const current_user: ServerResponse<
				BackendResponse<{
					token: string;
					claims: {
						name: string;
						login: string;
						exp: string;
					};
				}>
			> = await api.api.get('/admin/users/me');

			userLogin.set(current_user.data.claims.login);
		} catch (error) {
			console.log(error);
			goto('/login');
		}


		dashboardLoadState.set('Loading Dashboard Components');
		const routesResponse = await Promise.all([api.misc.GetRoutes()]);
		const fastfetch = await Promise.all([api.misc.Fastfetch()]);

		dashboardLoadState.set('Loading User Config');


		try {
			const user_config_response = await api.api.get(`/admin/redis/user-config/get?user_id=root`);

			if (user_config_response.status === 200) {
				dashboard_config.set(user_config_response.data.client_config);
				debug.system('Client configuration successfully loaded!');
			}
		} catch (error) {
			if (axios.isAxiosError(error)) {
				debug.error(error.message);
			}
		}

		dashboardLoadState.set('Loading places');
		await invalidate("/settings/info")
		await invalidate("/settings/session")
		await invalidate("/dashboard/v2/storage")
		await invalidate("/dashboard/storage")



		routes.set(routesResponse[0].data);
		this.state.fastfetch = fastfetch[0].data;

		console.log(routesResponse[0].data);

		updateResponseTime('routesResponseTime', routesResponse[0].duration);

		debug.system('Server is up and ready!');

		dashboard_load_date.set(this.miscellaneous.GetDateTime());

		dashboardLoaded.set(true);
		debug.system("Terminal initialized. Type 'cmds' to view available commands");
		terminal.set_terminal_naming(this.constants.TerminalNaming);

		// void this.runAutoStartApps();
		return true;
	}
}

const Dashboard = new DashboardClass();
export default Dashboard;
