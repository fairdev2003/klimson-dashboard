import type { V2StorageRecord } from "$lib/api/requests/storage"
import type { StorageService } from "./storage_service.svelte"

type ContextMenu = {
    open: boolean,
    x: number,
    y: number,
    storage_record: V2StorageRecord | null
}

class StorageState {


    public storage_path: string = $state('/');

    public record_context_menu: ContextMenu = $state({
        open: false,
        x: 0,
        y: 0,
        storage_record: null as V2StorageRecord | null
    })

    public storage_context_menu: ContextMenu = $state({
        open: false,
        x: 0,
        y: 0,
        storage_record: null as V2StorageRecord | null
    })



    public storage_records: V2StorageRecord[] = $state([])
    public storage_record: V2StorageRecord | undefined = $state()
    public selected_record: number = $state(-1)
    public cut_record: number = $state(-1)

    constructor(private storage_service: StorageService) {

    }

    public SetStorageRecord(record: V2StorageRecord) {
        this.storage_record = record
    }

    public SetSelectedRecord(id: number) {
        this.selected_record = id
    }

}

export default StorageState