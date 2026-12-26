import { window_manager } from "$lib/window/window_manager.svelte";
import { randomIndex } from "./apps";
import CreateNewFolderWindow from "./storage/CreateNewFolderWindow.svelte";

export const CreateNewFolderComponent = window_manager
    .index_name(randomIndex({ name: "create-folder" }))
    .setComponent(CreateNewFolderWindow)
    .setIcon('https://api.klimson.dev/interface/bucket/adolfin.jpeg')
    .setCloseOnBackdrop(false)
    .setWidth('30rem')
    .setHeight('auto')
    .setModal(false)