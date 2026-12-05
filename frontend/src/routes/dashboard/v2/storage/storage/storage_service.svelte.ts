import StorageState from "./storage_state.svelte"


class StorageService {

    private _storage_state: StorageState

    constructor() {
        this._storage_state = new StorageState(this)
    }

    public get storage_state() {
        return this._storage_state
    }
}


const storage_service = new StorageService()

export { StorageService }

export default storage_service