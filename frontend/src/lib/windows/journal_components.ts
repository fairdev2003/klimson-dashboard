import { window_manager } from "$lib/window/window_manager.svelte"
import { randomIndex } from "./apps"
import type { EmotionJournalStatsProps } from "./emotion-journal/emotion_journal.types"
import EmotionalJournalDelete from "./emotion-journal/EmotionalJournalDelete.svelte"
import EmotionalJournalStats from "./emotion-journal/EmotionalJournalStats.svelte"
import EmotionJournalAdd from "./emotion-journal/EmotionJournalAdd.svelte"
import EmotionJournalUpdate from "./emotion-journal/EmotionJournalUpdate.svelte"

export const emotional_journal_icon = "withicons-soft3d:notebook-pen"

export const CreateNewJournalWindow = window_manager
    .index_name("journal-add")
    .setComponent(EmotionJournalAdd)
    .setIcon(emotional_journal_icon)
    .setCloseOnBackdrop(false)
    .setWidth('35rem')
    .setHeight('auto')
    .setModal(false)

export const UpdateJournalWindow = window_manager
    .index_name("journal-update")
    .setComponent(EmotionJournalUpdate)
    .setIcon(emotional_journal_icon)
    .setCloseOnBackdrop(false)
    .setWidth('35rem')
    .setHeight('auto')
    .setModal(false)

export const DeleteJournalWindow = window_manager
    .index_name("journal-delete")
    .setComponent(EmotionalJournalDelete)
    .setIcon(emotional_journal_icon)
    .setCloseOnBackdrop(false)
    .setWidth('35rem')
    .setHeight('auto')
    .setModal(false)

export const JournalStatsWindow = window_manager
    .index_name<EmotionJournalStatsProps>("journal-stats")
    .setComponent(EmotionalJournalStats)
    .setIcon(emotional_journal_icon)
    .setCloseOnBackdrop(false)
    .setWidth('40rem')
    .setHeight('auto')
    .setModal(false)