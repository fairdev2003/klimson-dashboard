import StorageState from "./storage_state.svelte"


class StorageService {

    private _storage_state: StorageState

    constructor() {
        this._storage_state = new StorageState(this)
    }

    public get storage_state() {
        return this._storage_state
    }

    public formatBytes(bytes: number, decimals: number = 2): string {
        if (bytes === 0) return '0 Bytes';

        const k = 1024;
        const dm = decimals < 0 ? 0 : decimals;
        const sizes = ['Bytes', 'KiB', 'MiB', 'GiB', 'TiB', 'PiB', 'EiB', 'ZiB', 'YiB'];

        const i = Math.floor(Math.log(bytes) / Math.log(k));

        return parseFloat((bytes / Math.pow(k, i)).toFixed(dm)) + ' ' + sizes[i];
    }

    public formatFileDate(value?: string | Date | null): string {
        if (!value) return '—';
        const date = value instanceof Date ? value : new Date(value);
        if (Number.isNaN(date.getTime())) return String(value);

        const formatted = new Intl.DateTimeFormat('en-US', {
            weekday: 'long',
            month: 'long',
            day: 'numeric',
            year: 'numeric',
            hour: 'numeric',
            minute: '2-digit',
            hour12: true
        }).format(date);

        return formatted.replace(/,\s(?=[^,]+(?:AM|PM)$)/i, ' at ');
    }
}


const storage_service = new StorageService()

export { StorageService }

export default storage_service