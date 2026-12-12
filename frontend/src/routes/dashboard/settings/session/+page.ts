import { api } from '$lib/api/api';
import type { PageLoad } from './$types';

export const load: PageLoad = async ({ params, url }) => {

    try {
        const response = await api.api.get("/admin/misc/exp")

        console.log(response.data)
        return {
            exp: response.data
        };
    } catch (error) {
        console.log(error)
    }



};

