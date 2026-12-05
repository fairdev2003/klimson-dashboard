import type { V2StorageRecord } from "$lib/api/requests/storage"
import type { StorageService } from "./storage_service.svelte"

class StorageState {


    public storage_path: string = '/'


    public storage_records: V2StorageRecord[] = $state([])
    public storage_record: V2StorageRecord | undefined = $state()
    public selected_record: number = $state(-1)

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