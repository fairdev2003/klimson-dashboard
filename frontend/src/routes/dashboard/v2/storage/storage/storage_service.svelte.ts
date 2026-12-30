import { goto } from "$app/navigation";
import type { V2StorageRecord } from "$lib/api/requests/storage";
import { debug } from "$lib/terminal/logic";
import { get } from "svelte/store";
import StorageState from "./storage_state.svelte"
import { base_url } from "$lib/api/api.store";
import { toast } from "$lib/dashboard/stores/toast";
import SearchService from "./search_service.svelte";


class StorageService {

    private _storage_state: StorageState
    private _search: SearchService

    constructor() {
        this._storage_state = new StorageState(this)
        this._search = new SearchService(this)
    }

    public get search() {
        return this._search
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

    public onDoubleClickRecord(storage_record: V2StorageRecord) {
        if (storage_record.file_type === 'folder') {
            const folderName = (storage_record.file_name || storage_record.name || '').replace(
                /^\/+|\/+$/g,
                ''
            );
            const basePath = (storage_record.path || '').replace(/^\/+|\/+$/g, '');

            const normalizedPath = [basePath, folderName].filter(Boolean).join('/');
            const targetUrl = normalizedPath
                ? `/dashboard/v2/storage/${normalizedPath}`
                : '/dashboard/v2/storage';

            debug.log('Navigating to folder:', targetUrl);
            goto(targetUrl);
            return;
        }

        const url = `${get(base_url)}/admin/v2/storage/get-file${storage_record.path}/${storage_record.file_name}`;
        debug.log(`Opening file: ${url}`);

        window.open(url, '_blank', 'noopener,noreferrer');
    }

    public onClickRecord(event: MouseEvent, storage_record: V2StorageRecord) {
        event.stopPropagation();
        if (storage_record.id) {
            this.storage_state.SetSelectedRecord(storage_record.id);
        }
    }

    public onMouseEnterRecord(storage_record: V2StorageRecord) {
        this.storage_state.SetStorageRecord(storage_record);
        debug.log(this.storage_state.storage_record?.file_type);
    }

    public onContextMenuRecord(event: MouseEvent, storage_record: V2StorageRecord) {
        event.preventDefault();
        event.stopPropagation();

        if (storage_record.id) {
            this.storage_state.selected_record = storage_record.id;
        }
        this.storage_state.record_context_menu = {
            open: true,
            x: event.clientX,
            y: event.clientY,
            storage_record
        };
    }

    public onContextMenuStorage(event: MouseEvent, storage_record: V2StorageRecord) {
        event.preventDefault();
        event.stopPropagation();

        if (storage_record.id) {
            this.storage_state.selected_record = storage_record.id;
        }
        this.storage_state.storage_context_menu = {
            open: true,
            x: event.clientX,
            y: event.clientY,
            storage_record
        };
    }

    public CloseRecordContextMenu() {
        this.storage_state.record_context_menu.open = false;
        this.storage_state.record_context_menu.storage_record = null;
    }

    public CloseStorageContextMenu() {
        this.storage_state.storage_context_menu.open = false;
        this.storage_state.storage_context_menu.storage_record = null;
    }

    public PickFileFromDialog(): Promise<File | null> {
        return new Promise((resolve) => {
            const input = document.createElement("input");
            input.type = "file";
            input.onchange = () => {
                resolve(input.files?.[0] ?? null);
            };
            input.oncancel = () => {
                resolve(null);
            };
            input.click();
        });
    }

    public CopyLinkRecord(storage_record: V2StorageRecord) {
        if (storage_record.file_type === 'folder') {
            const folderName = (storage_record.file_name || storage_record.name || '').replace(
                /^\/+|\/+$/g,
                ''
            );
            const basePath = (storage_record.path || '').replace(/^\/+|\/+$/g, '');

            const normalizedPath = [basePath, folderName].filter(Boolean).join('/');
            const targetUrl = normalizedPath
                ? `/dashboard/v2/storage/${normalizedPath}`
                : '/dashboard/v2/storage';

            navigator.clipboard.writeText(targetUrl)
            toast.show({ message: "Copied folder url to clipboard!" })
            return;
        }

        const url = `${get(base_url)}/admin/v2/storage/get-file${storage_record.path}/${storage_record.file_name}`;
        navigator.clipboard.writeText(url)
        toast.show({ message: "Copied file link to clipboard!" })
    }

    public CopyPath(path: string) {
        debug.log(this.storage_state.storage_path)
    }

    public SetCutRecordId(id: number) {

        if (this.storage_state.cut_record === id) {
            this.storage_state.cut_record = -1
            return
        }
        this.storage_state.cut_record = id
    }

    public DownloadFile(storage_record: V2StorageRecord) {
        const url = `${get(base_url)}/admin/v2/storage/get-file${storage_record.path}/${storage_record.file_name}?download=1`;
        debug.log(`Opening file: ${url}`);

        window.open(url, '_blank', 'noopener,noreferrer');
    }
}


const storage_service = new StorageService()

export { StorageService }

export default storage_service