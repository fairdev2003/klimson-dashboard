import type { AxiosInstance } from 'axios';
import type { ServerResponse } from '../types';
import type { StorageRecord, V2StorageRecord } from './storage';
import { Api } from '../api';

export class StorageV2 {
	/**
	 * Tworzy nową instancję ImageApi.
	 *
	 * @param {AxiosInstance} api - Instancja axios używana do wykonywania requestów.
	 * @param {ApiConfig} api_config - Konfiguracja API (np. host, dev_server, baseURL).
	 */
	constructor(private api: AxiosInstance) {
		this.api = api;
	}

	public async GetStorageRecords(path: string): Promise<ServerResponse<{ data: V2StorageRecord[] }>> {
		const pathname = path ? path : '';
		console.log(path);

		const response: ServerResponse<{ data: V2StorageRecord[] }> = await this.api.get(
			`/admin/v2/storage/get/${pathname}`
		);

		return response;
	}

	public async GetLatestStorageRecords(): Promise<ServerResponse<{ data: V2StorageRecord[] }>> {

		const response: ServerResponse<{ data: V2StorageRecord[] }> = await this.api.get(
			`/admin/v2/storage/get-latest`
		);

		return response;
	}



	public async SendFile(file: File, path: string) {
		let pathName: string = "";
		if (path === "/") {
			pathName = "/"
		} else {
			pathName = path
		}

		const formData = new FormData();
		formData.append('file', file);
		const response: ServerResponse<{ success: boolean; message: string }> = await this.api.post(
			`/admin/v2/storage/new-file${pathName}`,
			formData
		);

		return response;
	}

	public async CreateFolder(name: string, path: string) {
		let pathName: string = "";
		if (path === "/") {
			pathName = "/"
		} else {
			pathName = path
		}


		const response: ServerResponse<{ success: boolean; message: string }> = await this.api.post(
			`/admin/v2/storage/create-folder`,
			{ name: `${name}`, path: pathName }
		);

		return response;
	}

	public async RemoveFile(id: string) {
		const response: ServerResponse<{ success: boolean; message: string }> = await this.api.delete(
			`/admin/v2/storage/remove/${id}`
		);

		return response;
	}

	public async RenameRecord(path: string, data: { old_name: string | undefined, new_name: string | undefined }) {
		const response: ServerResponse<{ success: boolean; message: string }> = await this.api.patch(
			`/admin/v2/storage/rename${path}`,
			data
		);

		return response.data;
	}

	public async ChangeDescription(body: { id: number, description: string }) {
		const response: ServerResponse<{ success: boolean; message: string }> = await this.api.patch(
			`/admin/v2/storage/update-description`,
			body
		);

		return response.data;
	}

	public async ChangeVisibility(body: { id: number, public: boolean }) {
		const response: ServerResponse<{ success: boolean; message: string }> = await this.api.put(
			`/admin/v2/storage/update-visibility`,
			body
		);

		return response.data;
	}
}
