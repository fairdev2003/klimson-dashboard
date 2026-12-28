import { api } from "$lib/api/api"
import type { V2StorageRecord } from "$lib/api/requests/storage"
import { error } from "@sveltejs/kit"
import type { AcceptType } from "./adolphin.types"

class AdolphinManager {
    public path: string = $state('/images/dogs/candi')
    public selectedFileIds: number[] = $state([])
    public records: V2StorageRecord[] | undefined = $state([])

    public setPath(path: string) {
        this.path = path
        return this
    }

    public async GetRecords(accept: string) {
        try {
            const response = await api.storage_v2.GetStorageRecords(this.path);

            this.records = response.data.data
        } catch (err: any) {
            const status = err?.response?.status ?? 500;
            throw error(status, err?.response?.data?.message ?? 'Failed to load storage records');
        }
    }
}

const adolphin_manager = new AdolphinManager()
export default adolphin_manager
