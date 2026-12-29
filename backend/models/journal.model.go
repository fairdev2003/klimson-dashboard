package models

import (
	"time"

	"gorm.io/gorm"
)

type MoodScale int8

const (
	MoodDeepDepression MoodScale = -3
	MoodLow            MoodScale = -2
	MoodMelancholy     MoodScale = -1
	MoodNeutral        MoodScale = 0
	MoodGood           MoodScale = 1
	MoodHypomania      MoodScale = 2
	MoodMania          MoodScale = 3
)

type EmotionJournalEntry struct {
	ID        uint           `gorm:"primaryKey" json:"id"`
	UserID    uint           `gorm:"index;not null" json:"user_id"`
	MoodScale MoodScale      `gorm:"type:smallint;not null;default:0;index" json:"mood_scale"`
	Note      string         `gorm:"type:text" json:"note"`
	EntryDate time.Time      `gorm:"type:date;not null;index:idx_user_entry_date,unique" json:"entry_date"`
	CreatedAt time.Time      `json:"created_at"`
	UpdatedAt time.Time      `json:"updated_at"`
	DeletedAt gorm.DeletedAt `gorm:"index" json:"-"`
}

func (EmotionJournalEntry) TableName() string {
	return "emotion_journal_entries"
}
