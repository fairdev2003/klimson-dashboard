import { api } from '$lib/api/api';
import { error } from '@sveltejs/kit';
import type { PageLoad } from './$types';

export const load: PageLoad = async ({ params, url }) => {
    const currentPath = (params.path ?? '').replace(/^\/+|\/+$/g, '');
    const q = url.searchParams.get('q')?.trim() ?? '';
    const scope = url.searchParams.get('scope') === 'everywhere' ? 'everywhere' : 'here';
    const path_table = currentPath ? currentPath.split('/').filter(Boolean) : [];

    const searchParams = new URLSearchParams();
    if (q) {
        searchParams.set('q', q);
        searchParams.set('scope', scope);
    }
    const queryString = searchParams.toString();
    const endpointPath = queryString ? `${currentPath}?${queryString}` : currentPath;

    try {
        const response = await api.storage_v2.GetStorageRecords(endpointPath);

        return {
            storage_records: response?.data?.data ?? [],
            path_table,
            currentPath,
            search: { q, scope }
        };
    } catch (err: any) {
        const status = err?.response?.status ?? 500;
        throw error(status, err?.response?.data?.message ?? 'Failed to load storage records');
    }
};