import { window_manager } from "$lib/window/window_manager.svelte"
import { randomIndex } from "./apps"
import EmotionJournalAdd from "./emotion-journal/EmotionJournalAdd.svelte"

export const emotional_journal_icon = "withicons-soft3d:notebook-pen"

export const CreateNewJournalWindow = window_manager
    .index_name(randomIndex({ name: "journal-add" }))
    .setComponent(EmotionJournalAdd)
    .setIcon(emotional_journal_icon)
    .setCloseOnBackdrop(false)
    .setWidth('35rem')
    .setHeight('auto')
    .setModal(false)