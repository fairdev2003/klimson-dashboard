import { getContext, setContext } from 'svelte';
import type { WindowInstance } from './window.types';

const WINDOW_CONTEXT_KEY = Symbol('WINDOW_CONTEXT');

export function setWindowContext(win: WindowInstance) {
    setContext(WINDOW_CONTEXT_KEY, win);
}

export function useWindow(): WindowInstance {
    const ctx = getContext<WindowInstance | undefined>(WINDOW_CONTEXT_KEY);
    if (!ctx) {
        throw new Error('useWindow() must be called inside a mounted Window component');
    }
    return ctx;
}


