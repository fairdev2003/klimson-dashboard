import { setContext, type Component } from 'svelte';
import type { WindowManager } from './window_manager.svelte';

/**
 * Fluent builder used to configure and open a window/modal via `WindowManager`.
 *
 * @template TProps Props object passed into the target Svelte component.
 * @template TResult Expected return value when the window resolves on close.
 *
 * @example
 * const confirmed = await window_manager
 *   .create<{ itemName: string }, boolean>()
 *   .index_name('delete_storage_record')
 *   .setName('Delete Storage Record')
 *   .setIcon('mdi:trash-can-outline')
 *   .setComponent(KDEModal)
 *   .setProps({ itemName: 'archive.zip' })
 *   .open();
 */
export class WindowBuilder<
    TProps extends Record<string, unknown> = Record<string, unknown>,
    TResult = unknown
> {
    /** Logical identifier used for singleton deduplication, closing by name, and debugging. */
    private _indexName = '';

    /** Human-readable title displayed in the window header. */
    private _name = '';

    /** Optional Iconify icon identifier rendered next to the title. */
    private _icon?: string;

    /** Svelte component mounted inside the window body. */
    private _component?: Component<any>;

    /** Svelte component mounted inside mounted component binded to inforamtion icon (app info). */
    private _info_component?: Component<any>;

    /** Initial props forwarded to the Svelte component. */
    private _props: TProps = {} as TProps;

    /** Whether the window renders a dimmed backdrop that blocks clicks behind it. */
    private _modal = true;

    /** CSS width expression applied to the window container. */
    private _width = 'auto';

    /** CSS width expression applied to the window container. */
    private _height = 'auto';

    /** Horizontal X coordinate in pixels of modal. */
    private _x = 0;

    /** Vertical Y coordinate in pixels of modal. */
    private _y = 0;

    /** Whether clicking the backdrop closes the window. */
    private _closeOnBackdrop = true;

    /** Whether only one window with the same `_indexName` can stay open at a time. */
    private _singleton = true;

    /** Optional callback invoked when the window resolves with a result or closes without one. */
    private _onResult?: (result: TResult | undefined) => void;

    /** Optional callback invoked when the window finishes closing. */
    private _onClose?: () => void;

    /**
     * Registers a callback called with the window's return value on close (or `undefined` when dismissed).
     *
     * @param cb Handler receiving the resolved `TResult` or `undefined`.
     * @returns The builder instance for method chaining.
     *
     * @example
     * builder.onResult((record) => {
     *   if (record) selectedFile = record;
     * });
     */
    public onResult(cb: (result: TResult | undefined) => void): this {
        this._onResult = cb;
        return this;
    }

    /**
     * Registers a callback invoked when the window is closed by the manager.
     *
     * @param cb Handler run after the window teardown begins.
     * @returns The builder instance for method chaining.
     *
     * @example
     * builder.onClose(() => {
     *   pickerOpen = false;
     * });
     */
    public onClose(cb: () => void): this {
        this._onClose = cb;
        return this;
    }


    /**
     * Creates a builder bound to a specific `WindowManager` instance.
     *
     * @example
     * const builder = new WindowBuilder(window_manager);
     */
    constructor(private manager: WindowManager) { }

    /**
     * Sets the logical identifier (`indexName`) for this window.
     *
     * @example
     * builder.index_name('delete_storage_record');
     */
    public index_name(value: string): this {
        this._indexName = value; // Store logical window key
        return this; // Return `this` to allow method chaining
    }

    /**
     * Sets the display title shown in the window header.
     *
     * @example
     * builder.setName('Delete Storage Record');
     */
    public setName(value: string): this {
        this._name = value; // Store display title
        return this; // Continue fluent chain
    }


    public setCords(cords: { x: number, y: number }) {
        this._x = cords.x
        this._y = cords.y
        return this
    }

    /**
     * Sets an optional Iconify icon name for the window header.
     *
     * @example
     * builder.setIcon('mdi:database-remove');
     */
    public setIcon(value: string): this {
        this._icon = value; // Store icon identifier
        return this; // Continue fluent chain
    }

    /**
     * Sets the Svelte component to render inside the window.
     *
     * @example
     * builder.setComponent(KDEModal);
     */
    public setComponent<C extends Component<any>>(component: C): this {
        this._component = component; // Store target Svelte component

        return this; // Continue fluent chain
    }

    /**
     * Sets the Svelte component to render inside the window.
     *
     * @example
     * builder.setComponent(KDEModal);
     */
    public setInfoComponent<C extends Component<any>>(component: C): this {
        this._info_component = component; // Store target Svelte component
        return this; // Continue fluent chain
    }


    /**
     * Sets the props object forwarded to the component when opened.
     *
     * @example
     * builder.setProps({ recordId: '42', allowForce: false });
     */
    public setProps(props: TProps): this {
        this._props = props; // Replace initial props payload
        return this; // Continue fluent chain
    }

    /**
     * Toggles modal backdrop behavior (true = modal dialog, false = floating window).
     *
     * @example
     * builder.setModal(false);
     */
    public setModal(value: boolean): this {
        this._modal = value; // Update modal flag
        return this; // Continue fluent chain
    }

    /**
     * Sets the CSS width of the window container.
     *
     * @example
     * builder.setWidth('32rem');
     */
    public setWidth(value: string): this {
        this._width = value; // Update width override
        return this; // Continue fluent chain
    }

    public setHeight(value: string): this {
        this._height = value; // Update width override
        return this; // Continue fluent chain
    }

    /**
     * Controls whether clicking outside on the backdrop dismisses the window.
     *
     * @example
     * builder.setCloseOnBackdrop(false);
     */
    public setCloseOnBackdrop(value: boolean): this {
        this._closeOnBackdrop = value; // Update backdrop-dismiss flag
        return this; // Continue fluent chain
    }

    /**
     * Controls whether opening another window with the same `indexName` focuses the existing one.
     *
     * @example
     * builder.setSingleton(false);
     */
    public setSingleton(value: boolean): this {
        this._singleton = value; // Update singleton deduplication flag
        return this; // Continue fluent chain
    }

    /**
     * Validates configuration and registers the window instance in `WindowManager`.
     * Resolves when the window is closed with an optional result value.
     *
     * @example
     * const result = await builder.open();
     */
    public open<T = TResult>(): Promise<T | undefined> {
        // Guard against missing component before delegating to the manager.
        if (!this._component) {
            throw new Error(`WindowBuilder "${this._indexName || 'unnamed'}" requires setComponent().`);
        }

        // Delegate creation, z-index assignment, and Promise lifecycle to WindowManager.
        return this.manager.openInstance<TProps, T>({
            indexName: this._indexName || crypto.randomUUID(), // Fallback to UUID if no logical key was set
            name: this._name || 'Window', // Fallback title if omitted
            icon: this._icon, // Optional header icon
            component: this._component, // Component to mount
            props: this._props,
            onResult: this._onResult, // <--- tutaj
            onClose: this._onClose,   // <--- i tutaj
            info_component: this._info_component, // Component props
            cords: { x: this._x, y: this._y },
            meta: {
                indexName: this._indexName, // Preserve original metadata key
                name: this._name, // Preserve original title
                icon: this._icon, // Preserve icon in metadata
                modal: this._modal, // Modal backdrop setting
                width: this._width, // Container width
                cords: { x: this._x, y: this._y },
                closeOnBackdrop: this._closeOnBackdrop, // Backdrop click behavior
                singleton: this._singleton, // Singleton behavior
                height: this._height
            }
        });
    }


}
