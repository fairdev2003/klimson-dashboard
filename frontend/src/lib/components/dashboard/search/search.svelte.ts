import { get } from 'svelte/store';
import { goto } from '$app/navigation';
import Dashboard from '$lib/dashboard/dashboard.svelte';
import { routes } from '$lib/dashboard/stores/data.store';
import { console_service } from '../dev/console/console_service.svelte';
import type { RoutesResponse } from '../../../../routes/dashboard/routes/types';
import { window_manager } from '$lib/window/window_manager.svelte';

import { toast } from '$lib/dashboard/stores/toast';

import { AdolphinApp, FairlandInfo, HttpLoggerApp, PhiladelphiaApp, randomIndex, SmeggApp, SpotifyApp, TerminalApp } from '$lib/windows/apps';
import { PickFileComponent } from '$lib/windows/adolphin_components';
import { IMAGE_TYPE_LIST, IMAGE_TYPES } from '$lib/dev/file';

export type QuickAction = {
    name: string;
    description: string;
    search_aliases: string;
    icon: string;
    action: () => void;
};

export type App = {
    name: string;
    description: string;
    search_aliases: string;
    icon: string;
    action: () => void;
};

export const apps: App[] = [
    {
        name: 'Smeggman',
        description: 'Easter Egg showing black cat',
        search_aliases: 'smegg smeg smeggman smegman',
        icon: 'withicons-plush:black-cat',
        action: () => {
            SmeggApp.open()
        }
    },
    {
        name: 'Adolphin',
        description: 'File Manager',
        search_aliases: 'file manager filemanager files',
        icon: 'https://api.klimson.dev/interface/bucket/adolfin.jpeg',
        action: () => {
            const index = randomIndex({ name: "adolphin" })
            AdolphinApp.setProps({ index, accept: IMAGE_TYPE_LIST, view_mode: "select" }).open()
        }
    },
    {
        name: 'Philadelphia',
        description: 'Media Player',
        search_aliases: 'media video png jpg jpeg mp4 mp3 player',
        icon: 'withicons-soft3d:palm-tree',
        action: () => {
            PhiladelphiaApp.index_name(`$phil-${typeof crypto !== 'undefined' && 'randomUUID' in crypto
                ? crypto.randomUUID().slice(0, 6)
                : Math.random().toString(36).slice(2, 8)}`).setName("Philadelphia - Hello!")
                .setProps({ image: "" })
                .open()
        }
    },
    {
        name: 'Terminal',
        description: 'Opening terminal',
        search_aliases: 'modal window popup',
        icon: 'withicons-soft3d:terminal',
        action: () => {
            TerminalApp.open()
        }
    },
    {
        name: 'HttpLogger App',
        description: 'App that logs http request in/out',
        search_aliases: 'server golang http logger log gin',
        icon: 'withicons-soft3d:webhook',
        action: () => {
            HttpLoggerApp.open()
        }
    },
    {
        name: 'Spotify',
        description: 'Opening spotify window',
        search_aliases: 'spotify music rustify',
        icon: 'selfhst:spotify',
        action: () => {
            SpotifyApp.open()
        }
    },
    {
        name: 'Fairland',
        description: 'Information about fairland compositor.',
        search_aliases: 'window manager wayland fairshooter',
        icon: 'https://api.klimson.dev/interface/bucket/fairland.webp',
        action: () => {
            FairlandInfo.open()
        }
    }
];

const quickActions: QuickAction[] = [
    {
        name: 'Reload',
        description: 'Reloading the page',
        search_aliases: 'reload refresh reset',
        icon: 'withicons-plush:refresh',
        action: () => {
            console_service.run('reload');
        }
    },
    {
        name: 'Toast',
        description: 'Run Toast!',
        search_aliases: 'toast notify notification',
        icon: 'withicons-soft3d:bread',
        action: () => {
            toast.show({
                title: 'Klimson',
                message: 'Hello, World!',
                type: 'success',
                duration: 3000,
                icon: 'withicons-plush:baguette'
            }, true);
        }
    },

    {
        name: 'Logout',
        description: 'Ends the session',
        search_aliases: 'logout exit end',
        icon: 'withicons-plush:log-out',
        action: () => {
            console_service.run('logout');
        }
    },
    {
        name: 'Lockscreen',
        description: 'Logout to lockscreen',
        search_aliases: 'lockscreen lock logout',
        icon: 'withicons-plush:screen-share-off',
        action: () => {
            console_service.run('lockscreen');
        }
    }, {
        name: 'Close All Windows',
        description: 'Reloading the page',
        search_aliases: 'reload refresh reset',
        icon: 'withicons-soft3d:panel-left-close',
        action: () => {
            window_manager.closeAll()
        }
    },
    {
        name: 'Pick File Test',
        description: 'Pick File Test',
        search_aliases: 'pick file manager explorer folder',
        icon: 'withicons-soft3d:file-output',
        action: async () => {

            const index = randomIndex({ name: "pick-file" })
            const pick_file_comp = await PickFileComponent.index_name(index).setName("Pick File - Adolphin").setProps({ index }).open()
        }
    },
];

export type SearchItem =
    | {
        kind: 'endpoint';
        name: string;
        icon: string;
        description?: string;
        category: 'Places';
        raw: (typeof Dashboard.constants.SidebarContents)[number];
    }
    | {
        kind: 'app';
        name: string;
        icon: string;
        description?: string;
        category: 'Applications';
        raw: App;
    }
    | {
        kind: 'quick_actions';
        name: string;
        icon: string;
        description?: string;
        category: 'Quick Actions';
        raw: QuickAction;
    }
    | {
        kind: 'command';
        name: string;
        icon: string;
        description?: string;
        category: 'Commands';
        raw: ReturnType<typeof console_service.getCommandsRegister>[number];
    }
    | {
        kind: 'api_route';
        name: string;
        icon: string;
        description?: string;
        category: 'API Calls';
        raw: RoutesResponse;
    };

export type SearchEntry = {
    item: SearchItem;
    globalIndex: number;
};

class DashboardSearch {
    public search_opened = $state(false);
    public inputRef: HTMLInputElement | undefined = $state();
    public index = $state(-1);
    public query = $state('');
    public listRef = $state<HTMLDivElement | null>(null);

    private apiRoutes = $state<RoutesResponse[]>(get(routes) ?? []);
    private unsubscribeRoutes: (() => void) | null = null;

    public constructor() {
        this.unsubscribeRoutes = routes.subscribe((value) => {
            this.apiRoutes = value ?? [];
        });
    }

    public destroy() {
        this.unsubscribeRoutes?.();
        this.unsubscribeRoutes = null;
    }

    public readonly filteredEndpoints = $derived.by(() => {
        const q = this.query.trim().toLowerCase();
        const items = Dashboard.constants.SidebarContents ?? [];
        if (!q) return items;
        return items.filter(
            (item) =>
                item.name.toLowerCase().includes(q) ||
                item.description?.toLowerCase().includes(q) ||
                item.category?.toLowerCase().includes(q) ||
                q === 'endpoints'
        );
    });

    public readonly filteredApps = $derived.by(() => {
        const q = this.query.trim().toLowerCase();
        const items = apps ?? [];
        if (!q) return items;
        return items.filter(
            (item) =>
                item.name.toLowerCase().includes(q) ||
                item.description?.toLowerCase().includes(q) ||
                item.search_aliases?.toLowerCase().includes(q) ||
                item.icon?.toLowerCase().includes(q) ||
                'apps'.includes(q) ||
                'applications'.includes(q)
        );
    });

    public readonly filteredQuickActions = $derived.by(() => {
        const q = this.query.trim().toLowerCase();
        const items = quickActions ?? [];
        if (!q) return items;
        return items.filter(
            (item) =>
                item.name.toLowerCase().includes(q) ||
                item.description?.toLowerCase().includes(q) ||
                item.search_aliases?.toLowerCase().includes(q) ||
                item.icon?.toLowerCase().includes(q) ||
                'quick actions'.includes(q)
        );
    });

    public readonly filteredCommands = $derived.by(() => {
        const q = this.query.trim().toLowerCase();
        const items = console_service.getCommandsRegister() ?? [];
        if (!q) return items;
        return items.filter(
            (item) =>
                item.name.toLowerCase().includes(q) ||
                item.description?.toLowerCase().includes(q) ||
                q === 'commands'
        );
    });

    public readonly filteredApiRoutes = $derived.by(() => {
        const q = this.query.trim().toLowerCase();
        const items = this.apiRoutes;
        if (!q) return items;
        return items.filter(
            (item) =>
                item.method.toLowerCase().includes(q) ||
                item.path?.toLowerCase().includes(q) ||
                q === 'routes' ||
                q === 'api'
        );
    });

    public readonly placesEntries = $derived.by<SearchEntry[]>(() =>
        this.filteredEndpoints.map((raw, i) => ({
            globalIndex: i,
            item: {
                kind: 'endpoint',
                name: raw.name,
                icon: raw.icon,
                description: raw.description,
                category: 'Places',
                raw
            }
        }))
    );

    public readonly appsEntries = $derived.by<SearchEntry[]>(() => {
        const offset = this.filteredEndpoints.length;
        return this.filteredApps.map((raw, i) => ({
            globalIndex: offset + i,
            item: {
                kind: 'app',
                name: raw.name,
                icon: raw.icon,
                description: raw.description,
                category: 'Applications',
                raw
            }
        }));
    });

    public readonly quickactionsEntries = $derived.by<SearchEntry[]>(() => {
        const offset = this.filteredEndpoints.length + this.filteredApps.length;
        return this.filteredQuickActions.map((raw, i) => ({
            globalIndex: offset + i,
            item: {
                kind: 'quick_actions',
                name: raw.name,
                icon: raw.icon,
                description: raw.description,
                category: 'Quick Actions',
                raw
            }
        }));
    });

    public readonly commandEntries = $derived.by<SearchEntry[]>(() => {
        const offset =
            this.filteredEndpoints.length +
            this.filteredApps.length +
            this.filteredQuickActions.length;
        return this.filteredCommands.map((raw, i) => ({
            globalIndex: offset + i,
            item: {
                kind: 'command',
                name: raw.name,
                icon: 'andrsrxn:terminal',
                description: raw.description,
                category: 'Commands',
                raw
            }
        }));
    });

    public readonly apiroutesEntries = $derived.by<SearchEntry[]>(() => {
        const offset =
            this.filteredEndpoints.length +
            this.filteredApps.length +
            this.filteredQuickActions.length +
            this.filteredCommands.length;
        return this.filteredApiRoutes.map((raw, i) => ({
            globalIndex: offset + i,
            item: {
                kind: 'api_route',
                name: raw.path,
                icon: 'andrsrxn:terminal',
                description: raw.method,
                category: 'API Calls',
                raw
            }
        }));
    });

    public readonly allResults = $derived.by<SearchItem[]>(() => [
        ...this.placesEntries.map((e) => e.item),
        ...this.appsEntries.map((e) => e.item),
        ...this.quickactionsEntries.map((e) => e.item),
        ...this.commandEntries.map((e) => e.item),
        ...this.apiroutesEntries.map((e) => e.item)
    ]);

    public setQuery(value: string) {
        this.query = value;
        this.index = this.allResults.length > 0 ? 0 : -1;
    }

    public clearQuery() {
        this.query = '';
        this.index = -1;
        this.inputRef?.focus();
    }

    public moveSelection(delta: number) {
        const total = this.allResults.length;
        if (total === 0) {
            this.index = -1;
            return;
        }
        if (this.index === -1) {
            this.index = delta > 0 ? 0 : total - 1;
            return;
        }
        this.index = (this.index + delta + total) % total;
    }

    public scrollSelectedIntoView() {
        if (this.index < 0) return;
        const el = this.listRef?.querySelector(
            `[data-search-index="${this.index}"]`
        ) as HTMLElement | null;
        el?.scrollIntoView({ block: 'nearest' });
    }

    public executeItem(entry: SearchItem) {
        this.runItem(entry);
        this.close();
    }

    public runItem(entry: SearchItem) {
        if (entry.kind === 'app' || entry.kind === 'quick_actions') {
            entry.raw.action();
            return;
        }

        if (entry.kind === 'command') {
            console_service.runAndOpenTerminal(entry.raw.name);
            return;
        }

        if (entry.kind === 'endpoint') {
            goto(entry.raw.href);
        }
    }

    public open() {
        if (this.inputRef) {
            this.inputRef.value = '';
        }
        this.search_opened = true;
        this.index = this.allResults.length > 0 ? 0 : -1;
    }

    public close() {
        if (this.inputRef) {
            this.inputRef.value = '';
        }
        this.search_opened = false;
        this.index = -1;
    }

    public toggle() {
        if (this.inputRef) {
            this.inputRef.value = '';
        }
        if (this.search_opened) {
            this.close();
        } else {
            this.open();
        }
    }
}

const dash_search = new DashboardSearch();
export { dash_search };
