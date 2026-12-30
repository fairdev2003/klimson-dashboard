import type { Component } from 'svelte';
import { SvelteMap } from 'svelte/reactivity';
import { WindowBuilder } from './window_builder.svelte';
import type { WindowCoords, WindowInstance, WindowMeta } from './window.types';
import { WindowHandle } from './window.handle';
import { randomIndex } from '$lib/windows/apps';

/**
 * Manages all open windows/modals using a reactive Svelte 5 Map.
 * Acts as a centralized registry so components don't need local `$state()` flags to control modals.
 */
export class WindowManager {
	/** Reactive map storing active windows keyed by their unique runtime `id`. */
	public windows = new SvelteMap<string, WindowInstance>();

	/** Internal counter incremented whenever a window is opened or focused to manage stacking order. */
	private baseZIndex = 1000;

	/**
	 * Returns all active window instances as an array.
	 * Useful for iterating in Svelte templates via `{#each window_manager.list as win (win.id)}`.
	 */
	public get list(): WindowInstance[] {
		return Array.from(this.windows.values());
	}

	/** Returns only windows that are currently visible (not minimized). */
	public get visibleList(): WindowInstance[] {
		return this.list.filter((w) => !w.minimized);
	}

	/** Returns only windows currently minimized to the taskbar/dock. */
	public get minimizedList(): WindowInstance[] {
		return this.list.filter((w) => Boolean(w.minimized));
	}

	public create<
		TProps extends Record<string, unknown> = Record<string, unknown>,
		TResult = unknown
	>(): WindowBuilder<TProps, TResult> {
		return new WindowBuilder<TProps, TResult>(this);
	}

	public index_name<
		TProps extends Record<string, unknown> = Record<string, unknown>,
		TResult = unknown
	>(value: string): WindowBuilder<TProps, TResult> {
		return this.create<TProps, TResult>().index_name(value);
	}

	public openInstance<
		TProps extends Record<string, unknown> = Record<string, unknown>,
		TResult = unknown
	>(config: {
		indexName: string;
		name: string;
		icon?: string;
		description: string;
		id: string;
		cords: WindowCoords;
		data: unknown
		minimized: boolean,
		onResult: (result: TResult | undefined) => void,
		onClose: () => void,
		info_component: Component<any>
		component: Component<any>;
		props: TProps;
		meta: WindowMeta;
	}): Promise<TResult | undefined> {
		if (config.meta.singleton) {
			for (const win of this.windows.values()) {
				if (win.indexName === config.indexName) {
					if (win.minimized) {
						this.restore(win.id);
					} else {
						this.focus(win.id);
					}
					return Promise.resolve(undefined);
				}
			}
		}

		const id = randomIndex({ name: "win" })

		for (const win of this.windows.values()) {
			win.focused = false;
		}

		return new Promise<TResult | undefined>((resolve) => {
			const instance = $state<WindowInstance<TProps, TResult>>({
				id,
				indexName: config.indexName,
				name: config.name,
				data: config.data,
				icon: config.icon,
				cords: config.cords,
				onClose: config.onClose,
				onResult: config.onResult,
				description: config.description,
				info_component: config.info_component,
				component: config.component,
				props: config.props,
				meta: config.meta,
				zIndex: this.nextZIndex(),
				focused: true,
				minimized: false,
				resolve
			});


			this.windows.set(id, instance);
		});
	}


	/** Looks up a window by runtime `id` and returns a mutable handle. */
	public get<TResult = unknown>(id: string): WindowHandle<TResult> | undefined {
		const instance = this.windows.get(id);
		if (!instance) return undefined;
		return new WindowHandle<TResult>(this, instance);
	}

	/** Looks up the first window with the given `indexName` and returns a mutable handle. */
	public getByIndexName<TResult = unknown>(indexName: string): WindowHandle<TResult> | undefined {
		for (const instance of this.windows.values()) {
			if (instance.indexName === indexName) {
				return new WindowHandle<TResult>(this, instance);
			}
		}
		return undefined;
	}

	public getAllByIndexName(indexName: string): WindowInstance[] {
		const matches: WindowInstance[] = [];
		for (const win of this.windows.values()) {
			if (win.indexName === indexName) {
				matches.push(win);
			}
		}
		return matches;
	}

	/** Minimizes a window (fades out & detaches from hit-testing while keeping state + Promise alive). */
	public minimize(id: string) {
		const target = this.windows.get(id);
		if (!target) return;
		target.minimized = true;
		target.focused = false;
	}

	public minimizeAll() {
		const target = this.windows
		if (!target) return;

		target.forEach((window) => {
			window.minimized = true
			window.focused = false;

		})
	}

	public toggleMinimizeAll() {
		const target = this.windows
		if (!target) return;

		target.forEach((window) => {
			if (!window.minimized) {
				window.minimized = true
				return
			}

			window.minimized = false
			window.focused = false;




		})
	}

	/** Restores a minimized window (fades back in and focuses it). */
	public restore(id: string) {
		const target = this.windows.get(id);
		if (!target) return;
		target.minimized = false;
		this.focus(id);
	}

	public toggleMinimize(id: string) {
		const target = this.windows.get(id);
		if (!target) return;
		if (target.minimized) {
			this.restore(id);
		} else {
			this.minimize(id);
		}
	}

	public minimizeByIndexName(indexName: string) {
		for (const win of this.getAllByIndexName(indexName)) {
			this.minimize(win.id);
		}
	}

	public restoreByIndexName(indexName: string) {
		const target = this.getByIndexName(indexName);
		if (target) {
			this.restore(target.id);
		}
	}

	public close<TResult = unknown>(id: string, result?: TResult) {
		const target = this.windows.get(id);
		if (!target) return;

		this.windows.delete(id);
		target.resolve?.(result);
	}

	public closeByIndexName(indexName: string) {
		const idsToClose: string[] = [];
		for (const [id, win] of this.windows.entries()) {
			if (win.indexName === indexName) {
				idsToClose.push(id);
			}
		}
		for (const id of idsToClose) {
			this.close(id);
		}
	}

	public closeTop() {
		if (this.windows.size === 0) return;

		let top: WindowInstance | undefined;
		for (const win of this.windows.values()) {
			if (win.minimized) continue;
			if (!top || win.zIndex > top.zIndex) {
				top = win;
			}
		}

		if (top) {
			this.close(top.id);
		}
	}

	public closeAll() {
		for (const win of this.windows.values()) {
			win.resolve?.(undefined);
		}
		this.windows.clear();
	}

	private nextZIndex() {
		this.baseZIndex += 1;
		return this.baseZIndex;
	}

	public focus(id: string) {
		const target = this.windows.get(id);
		if (!target) return;

		target.minimized = false;
		for (const win of this.windows.values()) {
			win.focused = win.id === id;
		}
		target.zIndex = this.nextZIndex();
	}

	public focusByIndexName(indexName: string) {
		const target = this.getByIndexName(indexName);
		if (!target) return;
		this.focus(target.id);
	}

	public unfocus(id: string, options: { sendToBack?: boolean } = {}) {
		const target = this.windows.get(id);
		if (!target) return;

		target.focused = false;
		if (options.sendToBack) {
			let minZ = Infinity;
			for (const win of this.windows.values()) {
				if (win.zIndex < minZ) minZ = win.zIndex;
			}
			target.zIndex = (Number.isFinite(minZ) ? minZ : 1000) - 1;
		}
	}

	public unfocusByIndexName(indexName: string, options: { sendToBack?: boolean } = {}) {
		const matches = this.getAllByIndexName(indexName);
		if (matches.length === 0) return;

		for (const win of matches) {
			this.unfocus(win.id, options);
		}
	}
}

export const window_manager = new WindowManager();

/**
 * Example builder chain:
 * Note: you need to call `.open()` at the end to actually mount and display the modal.
 */

