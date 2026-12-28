import type { Component } from "svelte";

export interface WindowCoords {
    x: number;
    y: number;
}

export interface WindowMeta {
    indexName: string;
    name: string;
    icon?: string;
    modal: boolean;
    width: string;
    height: string;
    minimized: boolean;
    description?: string;
    data: unknown;
    cords?: WindowCoords;
    closeOnBackdrop: boolean;
    singleton: boolean;
}

export interface WindowInstance<
    TProps extends Record<string, unknown> = Record<string, unknown>,
    TResult = unknown
> {
    id: string;
    indexName: string;
    name: string;
    icon?: string;
    minimized: boolean;
    description: string;
    onResult?: (result: TResult | undefined) => void;
    onClose?: () => void;
    component: Component<any>;
    data: unknown;
    info_component?: Component<any>;
    cords?: WindowCoords;
    props: TProps;
    meta: WindowMeta;
    zIndex: number;
    focused?: boolean;
    resolve?: (value: TResult | undefined) => void;
}
