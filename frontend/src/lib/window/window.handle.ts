import type { WindowInstance } from "./window.types";
import type { WindowManager } from "./window_manager.svelte";

export class WindowHandle<TResult = unknown> {
    constructor(
        private manager: WindowManager,
        private instance: WindowInstance<any, TResult>
    ) { }

    public get id(): string {
        return this.instance.id;
    }

    public get indexName(): string {
        return this.instance.indexName;
    }

    public get name(): string {
        return this.instance.name;
    }

    public get data(): any {
        return this.instance.data;
    }

    public get icon(): string | undefined {
        return this.instance.icon
    }

    public set name(value: string) {
        this.instance.name = value;
        this.instance.meta.name = value;
    }

    public set data(value: unknown) {
        this.instance.data = value;
        this.instance.meta.data = value;
    }

    public set icon(value: string) {
        this.instance.icon = value
        this.instance.meta.icon = value
    }

    public get description(): string | undefined {
        return this.instance.meta.description;
    }

    public set description(value: string | undefined) {
        this.instance.meta.description = value;
    }



    public get minimized(): boolean {
        return Boolean(this.instance.minimized);
    }

    public get focused(): boolean {
        return Boolean(this.instance.focused);
    }

    public get raw(): WindowInstance<any, TResult> {
        return this.instance;
    }

    public focus(): this {
        this.manager.focus(this.instance.id);
        return this;
    }

    public unfocus(options?: { sendToBack?: boolean }): this {
        this.manager.unfocus(this.instance.id, options);
        return this;
    }

    public minimize(): this {
        this.manager.minimize(this.instance.id);
        return this;
    }

    public restore(): this {
        this.manager.restore(this.instance.id);
        return this;
    }

    public toggleMinimize(): this {
        this.manager.toggleMinimize(this.instance.id);
        return this;
    }

    public close(result?: TResult): void {
        this.instance.onResult?.(result as any);
        this.instance.onClose?.();
        this.manager.close(this.instance.id, result);
    }
}