import type { V2StorageRecord } from "$lib/api/requests/storage"
import type { StorageService } from "./storage_service.svelte"

class StorageState {


    public storage_path: string = '/'


    public storage_records: V2StorageRecord[] = $state([])
    public storage_record: V2StorageRecord | undefined = $state()

    constructor(private storage_service: StorageService) {

    }

    public SetStorageRecord(record: V2StorageRecord) {
        this.storage_record = record
    }

}

export default StorageState