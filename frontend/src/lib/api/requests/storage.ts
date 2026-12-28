import type { AxiosInstance } from 'axios';
import type { BaseModel, ServerResponse } from '../types';
import { Api } from '../api';
import type { FontMimeType } from '$lib/dev/file';

export type StorageRecord = {
	name: string;
	is_dir: boolean;
	file_size: number;
	modified: string;
};

export type FileType = "image/png" | "image/webp" | "application/pdf" | "folder" | "image/jpeg" | "image/gif" | "application/vnd.rar" | "application/x-7z-compressed" | "application/zip"

export type V2StorageRecord = BaseModel & {
	name: string;
	file_type: FontMimeType;
	file_name: string;
	path: string;
	description: string;
	file_size: number
	public: boolean
};

type FolderCreationBody = {
	folder_name: string;
};

class Storage {
	/**
	 * Tworzy nową instancję ImageApi.
	 *
	 * @param {AxiosInstance} api - Instancja axios używana do wykonywania requestów.
	 * @param {ApiConfig} api_config - Konfiguracja API (np. host, dev_server, baseURL).
	 */
	constructor(private api: AxiosInstance) {
		this.api = api;
	}

	/**
	 * Zwraca pełną ścieżkę bazową do katalogu `/uploads/`.
	 *
	 * @returns {string} - URL bazowy do uploadów.
	 *
	 * @example
	 * console.log(api.image.upload_url);
	 */

	public async GetStorageRecords(path: string): Promise<ServerResponse<StorageRecord[]>> {
		const pathname = path ? path : '';

		const response: ServerResponse<StorageRecord[]> = await this.api.get(
			`/storage/list/${pathname}`
		);

		return response;
	}

	public async GetLatestStorageRecords(): Promise<ServerResponse<{ files: StorageRecord[] }>> {
		const response: ServerResponse<{ files: StorageRecord[] }> =
			await this.api.get(`/admin/storage/latest`);

		return response;
	}

	public async PushChangedTextFile(
		content: { content: string },
		path: string
	): Promise<ServerResponse> {
		const response: ServerResponse = await this.api.post(
			`/admin/storage/interface/edit-file/${path}`,
			content
		);

		return response;
	}

	public async AddFile(path: string): Promise<ServerResponse<{}>> {
		const response: ServerResponse<{}> = await this.api.post(
			`/admin/storage/interface/new-file/${path}`,
			{ content: '' }
		);

		return response;
	}

	public async CreateFolder(
		path: string,
		folder: FolderCreationBody
	): Promise<ServerResponse<{ message: string; success: boolean }>> {
		const pathname = path ? path : '';

		const response: ServerResponse<{ message: string; success: boolean }> = await this.api.post(
			`/admin/storage/interface/create-folder/${pathname}`,
			folder
		);

		return response;
	}

	// W pliku, gdzie masz klasę Storage
	public async UploadFile(
		path: string,
		file: File
	): Promise<ServerResponse<{ message: string; success: boolean }>> {
		const pathname = path ? path : '';

		const formData = new FormData();
		formData.append('file', file);

		const response: ServerResponse<{ message: string; success: boolean }> = await this.api.post(
			`/admin/storage/interface/upload-file/${pathname}`,
			formData,
			{
				headers: {
					'Content-Type': 'multipart/form-data'
				}
			}
		);

		return response;
	}

	public async DeleteItem(
		path: string
	): Promise<ServerResponse<{ success: boolean; message: string }>> {
		const response: ServerResponse<{ success: boolean; message: string }> = await this.api.delete(
			`/admin/storage/interface/delete/${path}`
		);
		return response;
	}

	public async RenameItem(
		path: string,
		newName: string
	): Promise<ServerResponse<{ success: boolean }>> {
		const response: ServerResponse<{ success: boolean }> = await this.api.post(
			`/admin/storage/interface/rename/${path}`,
			{ newName }
		);
		return response;
	}
}

export { Storage };
