import type { Component } from "svelte";

export interface WindowMeta {
    indexName: string;
    name: string;
    icon?: string;
    modal: boolean;
    width: string;
    height: string;
    minimized: boolean
    description?: string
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
    minimized: boolean
    description: string
    component: Component<any>;
    info_component: Component<any>;
    props: TProps;
    meta: WindowMeta;
    zIndex: number;
    focused?: boolean;
    resolve?: (value: TResult | undefined) => void;
}