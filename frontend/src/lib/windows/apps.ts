import HttpTerminalLogger from "$lib/components/dashboard/dev/HttpTerminalLogger.svelte";
import TerminalContent from "$lib/components/dashboard/dev/TerminalContent.svelte";
import SmeggCatContent from "$lib/components/dashboard/search/SmeggCatContent.svelte";
import type { WindowBuilder } from "$lib/window/window_builder.svelte";
import { window_manager } from "$lib/window/window_manager.svelte";
import SpotifyWidget from "../../routes/dashboard/widgets/SpotifyWidget.svelte";
import AdolphinInfoCenter from "./adolphin/AdolphinInfoCenter.svelte";
import AdolphinWindow from "./adolphin/AdolphinWindow.svelte";
import PhiladelphiaInfoCentre from "./philadelphia/PhiladelphiaInfoCentre.svelte";
import PhiladelphiaWindow from "./philadelphia/PhiladelphiaWindow.svelte";
import FairLandInfoCentre from "./fairland/FairLandInfoCentre.svelte";


export const AdolphinApp = window_manager
    .index_name<{ window: WindowBuilder }, boolean>(typeof crypto !== 'undefined' && 'randomUUID' in crypto
        ? crypto.randomUUID().slice(0, 6)
        : Math.random().toString(36).slice(2, 8))
    .setName('Adolphin')
    .setComponent(AdolphinWindow)
    .setInfoComponent(AdolphinInfoCenter)
    .setCloseOnBackdrop(false)
    .setIcon('https://api.klimson.dev/interface/bucket//adolfin.jpeg')
    .setWidth('60rem')
    .setHeight('40rem')
    .setModal(false);


export const TerminalApp = window_manager
    .index_name<{ itemId: string }, boolean>(`$window-${typeof crypto !== 'undefined' && 'randomUUID' in crypto
        ? crypto.randomUUID().slice(0, 6)
        : Math.random().toString(36).slice(2, 8)}`)
    .setName('Terminal')
    .setComponent(TerminalContent)
    .setCloseOnBackdrop(false)
    .setIcon('withicons-soft3d:terminal')
    .setWidth('auto')
    .setHeight('auto')
    .setModal(false)

export const HttpLoggerApp = window_manager
    .index_name<{ itemId: string }, boolean>(`$window-${typeof crypto !== 'undefined' && 'randomUUID' in crypto
        ? crypto.randomUUID().slice(0, 6)
        : Math.random().toString(36).slice(2, 8)}`)
    .setName('HttpLogger App')
    .setComponent(HttpTerminalLogger)
    .setCloseOnBackdrop(false)
    .setIcon('withicons-soft3d:webhook')
    .setWidth('40rem')
    .setHeight('25rem')
    .setModal(false)

export const SpotifyApp = window_manager
    .index_name<{ itemId: string; class: string }, boolean>('spotify-status')
    .setName('Spotify')
    .setComponent(SpotifyWidget)
    .setCloseOnBackdrop(false)
    .setIcon('selfhst:spotify')
    .setWidth('calc(auto + 1px)')
    .setHeight('calc(14rem - 12px)')
    .setModal(false)

export const SmeggApp = window_manager
    .index_name<{ itemId: string }, boolean>(`$smeg-${typeof crypto !== 'undefined' && 'randomUUID' in crypto
        ? crypto.randomUUID().slice(0, 6)
        : Math.random().toString(36).slice(2, 8)}`)
    .setName('Smegg Cat')
    .setComponent(SmeggCatContent)
    .setCloseOnBackdrop(false)
    .setIcon('withicons-plush:black-cat')
    .setWidth('auto')
    .setHeight('auto')
    .setModal(false)

export const PhiladelphiaApp = window_manager
    .index_name(`$phil-${typeof crypto !== 'undefined' && 'randomUUID' in crypto
        ? crypto.randomUUID().slice(0, 6)
        : Math.random().toString(36).slice(2, 8)}`)
    .setComponent(PhiladelphiaWindow)
    .setInfoComponent(PhiladelphiaInfoCentre)
    .setIcon('withicons-soft3d:palm-tree')
    .setCloseOnBackdrop(false)
    .setHeight('25rem')
    .setWidth('50rem')
    .setModal(false)

export const FairlandInfo = window_manager
    .index_name<{ index_name: string }, boolean>("fairlandinfocentre")
    .setName(`About Fairland`)
    .setComponent(FairLandInfoCentre)
    .setCloseOnBackdrop(false)
    .setIcon("https://api.klimson.dev/interface/bucket/fairland.webp")
    .setWidth('30rem')
    .setHeight('auto')
    .setProps({ index_name: "fairlandinfocentre" })
    .setModal(false);
