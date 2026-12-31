import type { EmotionJournalEntry } from "$lib/api/requests/journal"

export type EmotionJournalRecordProps = {
    entry: EmotionJournalEntry;
    refreshing: boolean;
    openDeleteWindow: (entry: EmotionJournalEntry) => void;
    openEditWindow: (entry: EmotionJournalEntry) => void;
    isShown: boolean;
}

export type EmotionJournalStatsProps = {
    entries: EmotionJournalEntry[]
}