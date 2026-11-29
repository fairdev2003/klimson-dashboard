import type { Component } from "svelte";

class WidgetBuiler {

    public component: Component | undefined
    public description: string | undefined

    public setComponent(component: Component) {
        this.component = component
        return this
    }

    public setDescription(description: string) {
        this.description = description
        return this
    }

    constructor(public name: string) { }
}

export default WidgetBuiler