import { api } from '$lib/api/api';
import { error } from '@sveltejs/kit';
import type { PageLoad } from './$types';
import axios from 'axios';
import type { GitHubCommit } from './github.types';
import type { KlimsonFetchType } from '$lib/types/stats';

export const load: PageLoad = async ({ params, url }) => {


    let fastfetch_response
    let github_response

    try {
        fastfetch_response = await api.misc.Fastfetch();
        github_response = await fetchCommits();

    } catch (error) {
        console.log(error)
    }



    return {
        fastfetch: fastfetch_response.data,
        github: github_response
    };

};

async function fetchCommits(): Promise<GitHubCommit[]> {
    const baseLink = `https://api.github.com/repos/fairdev2003/klimson-dashboard/commits`;
    const response = await axios.get<GitHubCommit[]>(baseLink);
    return response.data;
}