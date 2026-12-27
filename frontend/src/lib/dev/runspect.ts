import { browser } from '$app/environment';

export async function checkRunespectStatus(): Promise<{
    dev: boolean;
    endpointReachable: boolean;
    hasDebugGlobals: boolean;
}> {
    const dev = import.meta.env.DEV;
    if (!browser || !dev) {
        return { dev, endpointReachable: false, hasDebugGlobals: false };
    }

    let endpointReachable = false;
    try {
        const res = await fetch('/__runespect/', { method: 'GET' });
        endpointReachable = res.ok;
    } catch {
        endpointReachable = false;
    }

    const win = window as unknown as Record<string, unknown>;
    const hasDebugGlobals = Object.keys(win).some((key) =>
        key.toLowerCase().includes('runespect')
    );

    return { dev, endpointReachable, hasDebugGlobals };
}