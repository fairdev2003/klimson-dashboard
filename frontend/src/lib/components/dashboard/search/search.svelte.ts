class DashboardSearch {
    public search_opened = $state(false);
    public inputRef: HTMLInputElement | undefined = $state();
}

const dash_search = new DashboardSearch()
export { dash_search }