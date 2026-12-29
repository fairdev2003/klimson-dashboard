import type { AxiosInstance } from 'axios';
import type { BaseModel, ServerResponse } from '../types';

export type MoodScale = -3 | -2 | -1 | 0 | 1 | 2 | 3;

export type EmotionJournalEntry = BaseModel & {
    user_id: number;
    mood_scale: MoodScale;
    note: string;
    medications: string;
    sleep_hours: number | null;
    created_at: string;
    updated_at: string;
};

export type CreateJournalEntryPayload = {
    mood_scale: MoodScale;
    note?: string;
    medications?: string;
    sleep_hours?: number | null;
};

export type UpdateJournalEntryPayload = {
    mood_scale?: MoodScale;
    note?: string;
    medications?: string;
    sleep_hours?: number | null;
    clear_sleep?: boolean;
};

export type GetJournalEntriesParams = {
    limit?: number;
    from?: string; // "YYYY-MM-DD"
    to?: string; // "YYYY-MM-DD"
    mood?: MoodScale;
};

type JournalDataResponse = {
    data: EmotionJournalEntry;
};

type JournalListResponse = {
    data: EmotionJournalEntry[];
};

class EmotionJournal {
    private readonly basePath = '/admin/v2/journal';

    constructor(private api: AxiosInstance) {
        this.api = api;
    }

    public async GetEntries(
        params?: GetJournalEntriesParams
    ): Promise<ServerResponse<JournalListResponse>> {
        const response: ServerResponse<JournalListResponse> = await this.api.get(this.basePath, {
            params
        });
        return response;
    }

    public async GetEntryById(id: number): Promise<ServerResponse<JournalDataResponse>> {
        const response: ServerResponse<JournalDataResponse> = await this.api.get(
            `${this.basePath}/${id}`
        );
        return response;
    }

    public async CreateEntry(
        payload: CreateJournalEntryPayload
    ): Promise<ServerResponse<JournalDataResponse>> {
        const response: ServerResponse<JournalDataResponse> = await this.api.post(
            this.basePath,
            payload
        );
        return response;
    }

    public async UpdateEntry(
        id: number,
        payload: UpdateJournalEntryPayload
    ): Promise<ServerResponse<JournalDataResponse>> {
        const response: ServerResponse<JournalDataResponse> = await this.api.patch(
            `${this.basePath}/${id}`,
            payload
        );
        return response;
    }

    public async DeleteEntry(id: number): Promise<ServerResponse<null>> {
        const response: ServerResponse<null> = await this.api.delete(`${this.basePath}/${id}`);
        return response;
    }
}

export { EmotionJournal };
