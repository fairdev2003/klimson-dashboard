import { api } from '$lib/api/api';
import { tick } from 'svelte';
import type { PageLoad } from './$types';

export const load: PageLoad = async ({ params }) => {

    console.log("Params path", params.path)
    const response = await api.storage_v2.GetStorageRecords(params.path || '');
    const path_table = (params.path as string).split('/');

    return {
        storage_records: response.data.data,
        path_table
    };

};
