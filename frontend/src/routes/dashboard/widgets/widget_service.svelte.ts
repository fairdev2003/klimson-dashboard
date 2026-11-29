import type { Component } from "svelte";
import WidgetBuiler from "./widget_builer.svelte"
import DiskSpaceWidget from "./DiskSpaceWidget.svelte";
import CPUWidget from "./CPUWidget.svelte";
import DatabaseWidget from "./DatabaseWidget.svelte";
import SpotifyWidget from "./SpotifyWidget.svelte";
import ClockWidget from "./ClockWidget.svelte";

class WidgetService {

    private widgets: Map<string, WidgetBuiler> = new Map();

    public registerWidget(name: string) {
        const widget = new WidgetBuiler(name)
        this.widgets.set(name, widget)
        return widget
    }

    public getWidget(name: string) {
        return this.widgets.get(name)
    }

    public getWidgets(): WidgetBuiler[] {

        let widgets: WidgetBuiler[] = []

        this.widgets.forEach((widget, i) => {
            widgets.push(widget)
        })

        return widgets
    }


}



const widget_service = new WidgetService()


widget_service
    .registerWidget("disk")
    .setComponent(DiskSpaceWidget)
    .setDescription("This is disk space widget")

widget_service
    .registerWidget("cpu")
    .setComponent(CPUWidget)
    .setDescription("This is cpu usage widget")

widget_service
    .registerWidget("database")
    .setComponent(DatabaseWidget)
    .setDescription("This is database widget")

widget_service
    .registerWidget("spotify")
    .setComponent(SpotifyWidget)
    .setDescription("Spotify widget shows current music playback")

widget_service
    .registerWidget("clock")
    .setComponent(ClockWidget)
    .setDescription("This is clock widget")




export default widget_service 