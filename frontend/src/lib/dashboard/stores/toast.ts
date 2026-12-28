// toast.ts
import { writable } from 'svelte/store';

export type ToastType = 'success' | 'error' | 'info' | 'warning';
export type Toast = {
	id: string;
	message: string;
	header?: string
	icon?: string
	title?: string
	type: ToastType;
	duration: number;
	createdAt: number;
	place?: string
};

function getCallSite(skipFrames = 3): string {
	const stack = new Error().stack;
	if (!stack) return 'unknown';

	const lines = stack
		.split('\n')
		.map((l) => l.trim())
		.filter((l) => l.startsWith('at ') || l.includes('@'));

	// Pomijamy: [0] Error/getCallSite, [1] show, oraz ewentualne wrappery
	const frame = lines[skipFrames] ?? lines[lines.length - 1];
	if (!frame) return 'unknown';

	// Upraszczamy ścieżkę (np. wycinamy origin i query string z Vite/SvelteKit)
	return frame
		.replace(/^at\s+/, '')
		.replace(/https?:\/\/[^/]+/, '')
		.replace(/\?.*(?=\)|$)/, '');
}

function createToastStore() {
	const { subscribe, update } = writable<Toast[]>([]);

	type ToastInput = Omit<Toast, 'id' | 'createdAt' | 'place'> &
		Partial<Pick<Toast, 'id' | 'createdAt' | 'place'>>;

	function show(toast: ToastInput, placeShown: boolean = false) {
		const id = toast.id ?? 'toast-' + crypto.randomUUID();
		const place = toast.place ?? getCallSite(2);

		update((toasts) => [
			...toasts,
			{
				...toast,
				id,
				place: placeShown ? place : undefined,
				createdAt: toast.createdAt ?? Date.now()
			}
		]);
	}


	function info(message: any, duration = 3000) {
		const id = 'toast-' + crypto.randomUUID();
		update((toasts) => [...toasts, { id, message, type: "info", duration, createdAt: Date.now() }]);
	}

	function success(message: any, duration = 3000) {
		const id = 'toast-' + crypto.randomUUID();
		update((toasts) => [...toasts, { id, message, type: "success", duration, createdAt: Date.now() }]);
	}

	function warning(message: any, duration = 3000) {
		const id = 'toast-' + crypto.randomUUID();
		update((toasts) => [...toasts, { id, message, type: "warning", duration, createdAt: Date.now() }]);
	}

	function error(message: any, duration = 3000) {
		const id = 'toast-' + crypto.randomUUID();
		update((toasts) => [...toasts, { id, message, type: "error", duration, createdAt: Date.now() }]);
	}

	function remove(id: string) {
		update((toasts) => toasts.filter((t) => t.id !== id));
	}

	return { subscribe, show, remove, info, success, warning, error };
}

export const toast = createToastStore();
