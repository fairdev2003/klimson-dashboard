import type { KnownMimeType } from "$lib/dev/file";

export type AcceptType = KnownMimeType[] // TODO: change 

export type AdolphinViewMode = 'select' | 'normal';

export type AdolphinWindowProps = {
    index: string
    accept: AcceptType
    view_mode?: AdolphinViewMode
}

export type AdolphinHeaderProps = {
    index: string
}

export type AdolphinBottomBarProps = {
    accept: AcceptType
}

export type AdolphinScrollAreaProps = {
    accept: AcceptType
    view_mode: AdolphinViewMode
    index: string
}