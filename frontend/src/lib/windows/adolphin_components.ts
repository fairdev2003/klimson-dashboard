import { window_manager } from "$lib/window/window_manager.svelte";
import { randomIndex } from "./apps";
import CreateNewFolderWindow from "./storage/CreateNewFolderWindow.svelte";
import DeleteRecordWindow from "./storage/DeleteRecordWindow.svelte";
import RecordInformationWindow from "./storage/RecordInformationWindow.svelte";
import ToggleResourceWindow from "./storage/ToggleResourceWindow.svelte";
import UpdateDescriptionWindow from "./storage/UpdateDescriptionWindow.svelte";
import PickFileWindow from "./storage/PickFileWindow.svelte";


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
    .index_name(randomIndex({ name: "update-desc" }))
    .setComponent(UpdateDescriptionWindow)
    .setIcon(adolphin_icon)
    .setCloseOnBackdrop(false)
    .setWidth('30rem')
    .setHeight('auto')
    .setModal(false)

export const DeleteRecordComponent = window_manager
    .index_name(randomIndex({ name: "delete-record" }))
    .setComponent(DeleteRecordWindow)
    .setIcon(adolphin_icon)
    .setCloseOnBackdrop(false)
    .setWidth('35rem')
    .setHeight('auto')
    .setModal(false)

export const PublicToggleComponent = window_manager
    .index_name(randomIndex({ name: "public-toggle" }))
    .setComponent(ToggleResourceWindow)
    .setIcon(adolphin_icon)
    .setCloseOnBackdrop(false)
    .setWidth('35rem')
    .setHeight('auto')
    .setModal(false)

export const RecordInformationComponent = window_manager
    .index_name(randomIndex({ name: "record-info" }))
    .setComponent(RecordInformationWindow)
    .setIcon(adolphin_icon)
    .setCloseOnBackdrop(false)
    .setWidth('35rem')
    .setHeight('auto')
    .setModal(false)

export const PickFileComponent = window_manager
    .create()
    .index_name(randomIndex({ name: "pick-file" }))
    .setComponent(PickFileWindow)
    .setIcon(adolphin_icon)
    .setCloseOnBackdrop(false)
    .setWidth('35rem')
    .setHeight('auto')
    .setModal(false)