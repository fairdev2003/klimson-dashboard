import { api } from '$lib/api/api';
import type { PageLoad } from './$types';

export const ssr = false;

export const load: PageLoad = async () => {
    try {
        const res = await api.journal.GetEntries();
        return {
            entries: res.data?.data ?? [],
            error: null
        };
    } catch (err: any) {
        return {
            entries: [],
            error:
                err?.response?.data?.message ??
                err?.response?.data?.error ??
                err?.message ??
                'Failed to load journal entries'
        };
    }
};
