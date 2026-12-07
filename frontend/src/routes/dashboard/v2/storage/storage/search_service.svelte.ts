import { goto } from "$app/navigation";
import { page } from "$app/state";
import type { StorageService } from "./storage_service.svelte"

class SearchService {
    public opened: boolean = $state(false)
    constructor(private storage_service: StorageService) {

    }

    public debounceTimer: ReturnType<typeof setTimeout> | undefined;
    public inputEl: HTMLInputElement | undefined = $state();

    searchState = $state({
        opened: false,
        query: '',
        scope: 'here' as 'here' | 'everywhere'
    });

    public syncUrl(q: string, scope: 'here' | 'everywhere') {
        const nextUrl = new URL(page.url);
        const trimmed = q.trim();

        if (trimmed) {
            nextUrl.searchParams.set('q', trimmed);
            nextUrl.searchParams.set('scope', scope);
        } else {
            nextUrl.searchParams.delete('q');
            nextUrl.searchParams.delete('scope');
        }

        goto(nextUrl.toString(), {
            keepFocus: true,
            noScroll: true,
            replaceState: true
        });
    }

    public handleInput(value: string) {
        this.searchState.query = value;
        clearTimeout(this.debounceTimer);
        this.debounceTimer = setTimeout(() => {
            this.syncUrl(value, this.searchState.scope);
        }, 250);
    }

    public setScope(scope: 'here' | 'everywhere') {
        if (this.storage_service.search.searchState.scope === scope) return;
        this.storage_service.search.searchState.scope = scope;
        if (this.storage_service.search.searchState.query.trim()) {
            this.syncUrl(this.storage_service.search.searchState.query, scope);
        }
    }

    public closeSearch() {
        clearTimeout(this.debounceTimer);
        this.storage_service.search.searchState.opened = false;
        this.storage_service.search.searchState.query = '';
        this.syncUrl('', 'here');
    }
}

export default SearchService