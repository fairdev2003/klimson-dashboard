import { window_manager } from "$lib/window/window_manager.svelte";
import { randomIndex } from "./apps";
import CreateNewFolderWindow from "./storage/CreateNewFolderWindow.svelte";
import DeleteRecordWindow from "./storage/DeleteRecordWindow.svelte";
import UpdateDescriptionWindow from "./storage/UpdateDescriptionWindow.svelte";

export const adolphin_icon = 'https://api.klimson.dev/interface/bucket/adolfin.jpeg'

export const CreateNewFolderComponent = window_manager
    .index_name(randomIndex({ name: "create-folder" }))
    .setComponent(CreateNewFolderWindow)
    .setIcon(adolphin_icon)
    .setCloseOnBackdrop(false)
    .setWidth('30rem')
    .setHeight('auto')
    .setModal(false)

export const UpdateDescComponent = window_manager
    .index_name(randomIndex({ name: "update_desc" }))
    .setComponent(UpdateDescriptionWindow)
    .setIcon(adolphin_icon)
    .setCloseOnBackdrop(false)
    .setWidth('30rem')
    .setHeight('auto')
    .setModal(false)

export const DeleteRecordComponent = window_manager
    .index_name(randomIndex({ name: "delete_record" }))
    .setComponent(DeleteRecordWindow)
    .setIcon(adolphin_icon)
    .setCloseOnBackdrop(false)
    .setWidth('35rem')
    .setHeight('auto')
    .setModal(false)