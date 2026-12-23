import { get } from 'svelte/store';
import { goto } from '$app/navigation';
import Dashboard from '$lib/dashboard/dashboard.svelte';
import { routes } from '$lib/dashboard/stores/data.store';
import { console_service } from '../dev/console/console_service.svelte';
import type { V2StorageRecord } from '$lib/api/requests/storage';
import type { RoutesResponse } from '../../../../routes/dashboard/routes/types';

export type SearchItem =
    | {
        kind: 'endpoint';
        name: string;
        icon: string;
        description?: string;
        category: 'Endpoints';
        raw: (typeof Dashboard.constants.SidebarContents)[number];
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
    }
    | {
        kind: 'files';
        name: string;
        icon: string;
        description?: string;
        category: 'Files';
        raw: V2StorageRecord;
    };;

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

    public readonly endpointEntries = $derived.by<SearchEntry[]>(() =>
        this.filteredEndpoints.map((raw, i) => ({
            globalIndex: i,
            item: {
                kind: 'endpoint',
                name: raw.name,
                icon: raw.icon,
                description: raw.description,
                category: 'Endpoints',
                raw
            }
        }))
    );

    public readonly commandEntries = $derived.by<SearchEntry[]>(() => {
        const offset = this.filteredEndpoints.length;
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
        const offset = this.filteredEndpoints.length + this.filteredCommands.length;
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
        ...this.endpointEntries.map((e) => e.item),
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
        if (entry.kind === 'endpoint') {
            goto(entry.raw.href);
        } else if (entry.kind === 'command') {
            console_service.runAndOpenTerminal(entry.raw.name);
        } else {
            goto('/dashboard/routes');
        }
        this.close();
    }

    public open() {
        if (this.inputRef) {
            this.inputRef.value = ""
        }
        this.search_opened = true;

        this.index = this.allResults.length > 0 ? 0 : -1;
    }

    public close() {
        if (this.inputRef) {
            this.inputRef.value = ""
        }
        this.search_opened = false;
        this.index = -1;
    }

    public toggle() {
        if (this.inputRef) {
            this.inputRef.value = ""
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
