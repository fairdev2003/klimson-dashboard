package controllers

import (
	"errors"
	"strconv"
	"strings"
	"time"

	"github.com/gin-gonic/gin"
	"github.com/zgierz/klimson/backend/api"
	"github.com/zgierz/klimson/backend/logger"
	"github.com/zgierz/klimson/backend/models"
	"gorm.io/gorm"
)

type CreateJournalEntryRequest struct {
	MoodScale *models.MoodScale `json:"mood_scale" binding:"required"`
	Note      string            `json:"note"`
	EntryDate string            `json:"entry_date"` // opcjonalnie "YYYY-MM-DD", domyślnie dzisiaj
}

type UpdateJournalEntryRequest struct {
	MoodScale *models.MoodScale `json:"mood_scale"`
	Note      *string           `json:"note"`
	EntryDate *string           `json:"entry_date"`
}

func parseJournalEntryDate(raw string) (time.Time, error) {
	trimmed := strings.TrimSpace(raw)
	if trimmed == "" {
		now := time.Now().UTC()
		return time.Date(now.Year(), now.Month(), now.Day(), 0, 0, 0, 0, time.UTC), nil
	}

	parsed, err := time.Parse("2006-01-02", trimmed)
	if err != nil {
		return time.Time{}, err
	}
	return time.Date(parsed.Year(), parsed.Month(), parsed.Day(), 0, 0, 0, 0, time.UTC), nil
}

func isValidMoodScale(scale models.MoodScale) bool {
	return scale >= models.MoodDeepDepression && scale <= models.MoodMania
}

func (gc GlobalController) CreateJournalEntry(ctx *gin.Context) {
	var req CreateJournalEntryRequest
	if err := ctx.ShouldBindJSON(&req); err != nil {
		api.BadRequestResponse(ctx, nil, "Invalid request payload: "+err.Error())
		return
	}

	if req.MoodScale == nil || !isValidMoodScale(*req.MoodScale) {
		api.BadRequestResponse(ctx, nil, "Mood scale must be between -3 and +3")
		return
	}

	entryDate, err := parseJournalEntryDate(req.EntryDate)
	if err != nil {
		api.BadRequestResponse(ctx, nil, "Invalid entry_date format, expected YYYY-MM-DD")
		return
	}

	entry := &models.EmotionJournalEntry{
		MoodScale: *req.MoodScale,
		Note:      strings.TrimSpace(req.Note),
		EntryDate: entryDate,
	}

	if err := gc.db.Debug().Create(entry).Error; err != nil {
		logger.ServerLog(err.Error())
		api.InternalServerErrorResponse(ctx, nil, "Failed to create journal entry: "+err.Error())
		return
	}

	api.SuccessResponse(ctx, gin.H{"data": entry}, "Journal entry created")
}

func (gc GlobalController) GetJournalEntries(ctx *gin.Context) {
	limit := 30
	if rawLimit := strings.TrimSpace(ctx.Query("limit")); rawLimit != "" {
		parsed, err := strconv.Atoi(rawLimit)
		if err != nil || parsed <= 0 || parsed > 365 {
			api.BadRequestResponse(ctx, nil, "Invalid limit parameter")
			return
		}
		limit = parsed
	}

	db := gc.db.Debug().Model(&models.EmotionJournalEntry{})

	if fromStr := strings.TrimSpace(ctx.Query("from")); fromStr != "" {
		fromDate, err := parseJournalEntryDate(fromStr)
		if err != nil {
			api.BadRequestResponse(ctx, nil, "Invalid from date, expected YYYY-MM-DD")
			return
		}
		db = db.Where("entry_date >= ?", fromDate)
	}

	if toStr := strings.TrimSpace(ctx.Query("to")); toStr != "" {
		toDate, err := parseJournalEntryDate(toStr)
		if err != nil {
			api.BadRequestResponse(ctx, nil, "Invalid to date, expected YYYY-MM-DD")
			return
		}
		db = db.Where("entry_date <= ?", toDate)
	}

	if moodStr := strings.TrimSpace(ctx.Query("mood")); moodStr != "" {
		parsedMood, err := strconv.Atoi(moodStr)
		if err != nil || !isValidMoodScale(models.MoodScale(parsedMood)) {
			api.BadRequestResponse(ctx, nil, "Invalid mood filter")
			return
		}
		db = db.Where("mood_scale = ?", parsedMood)
	}

	var entries []models.EmotionJournalEntry
	if err := db.Order("entry_date DESC, id DESC").Limit(limit).Find(&entries).Error; err != nil {
		api.InternalServerErrorResponse(ctx, nil, "Failed to fetch journal entries: "+err.Error())
		return
	}

	api.SuccessResponse(ctx, gin.H{"data": entries})
}

func (gc GlobalController) GetJournalEntryByID(ctx *gin.Context) {
	parsedID, err := strconv.ParseUint(ctx.Param("id"), 10, 64)
	if err != nil || parsedID == 0 {
		api.BadRequestResponse(ctx, nil, "Invalid journal entry ID")
		return
	}

	var entry models.EmotionJournalEntry
	if err := gc.db.Debug().Where("id = ?", parsedID).First(&entry).Error; err != nil {
		if errors.Is(err, gorm.ErrRecordNotFound) {
			api.NotFoundResponse(ctx)
			return
		}
		api.InternalServerErrorResponse(ctx, nil, "Failed to fetch journal entry: "+err.Error())
		return
	}

	api.SuccessResponse(ctx, gin.H{"data": entry})
}

func (gc GlobalController) UpdateJournalEntry(ctx *gin.Context) {
	parsedID, err := strconv.ParseUint(ctx.Param("id"), 10, 64)
	if err != nil || parsedID == 0 {
		api.BadRequestResponse(ctx, nil, "Invalid journal entry ID")
		return
	}

	var entry models.EmotionJournalEntry
	if err := gc.db.Debug().Where("id = ?", parsedID).First(&entry).Error; err != nil {
		if errors.Is(err, gorm.ErrRecordNotFound) {
			api.NotFoundResponse(ctx)
			return
		}
		api.InternalServerErrorResponse(ctx, nil, "Failed to fetch journal entry: "+err.Error())
		return
	}

	var req UpdateJournalEntryRequest
	if err := ctx.ShouldBindJSON(&req); err != nil {
		api.BadRequestResponse(ctx, nil, "Invalid request payload: "+err.Error())
		return
	}

	updates := map[string]any{}

	if req.MoodScale != nil {
		if !isValidMoodScale(*req.MoodScale) {
			api.BadRequestResponse(ctx, nil, "Mood scale must be between -3 and +3")
			return
		}
		updates["mood_scale"] = *req.MoodScale
	}

	if req.Note != nil {
		updates["note"] = strings.TrimSpace(*req.Note)
	}

	if req.EntryDate != nil {
		entryDate, err := parseJournalEntryDate(*req.EntryDate)
		if err != nil {
			api.BadRequestResponse(ctx, nil, "Invalid entry_date format, expected YYYY-MM-DD")
			return
		}
		updates["entry_date"] = entryDate
	}

	if len(updates) == 0 {
		api.BadRequestResponse(ctx, nil, "No fields to update")
		return
	}

	if err := gc.db.Debug().Model(&entry).Updates(updates).Error; err != nil {
		api.InternalServerErrorResponse(ctx, nil, "Failed to update journal entry: "+err.Error())
		return
	}

	if err := gc.db.Where("id = ?", entry.ID).First(&entry).Error; err != nil {
		api.InternalServerErrorResponse(ctx, nil, "Failed to reload journal entry: "+err.Error())
		return
	}

	api.SuccessResponse(ctx, gin.H{"data": entry}, "Journal entry updated")
}

func (gc GlobalController) DeleteJournalEntry(ctx *gin.Context) {
	parsedID, err := strconv.ParseUint(ctx.Param("id"), 10, 64)
	if err != nil || parsedID == 0 {
		api.BadRequestResponse(ctx, nil, "Invalid journal entry ID")
		return
	}

	var entry models.EmotionJournalEntry
	if err := gc.db.Debug().Where("id = ?", parsedID).First(&entry).Error; err != nil {
		if errors.Is(err, gorm.ErrRecordNotFound) {
			api.NotFoundResponse(ctx)
			return
		}
		api.InternalServerErrorResponse(ctx, nil, "Failed to fetch journal entry: "+err.Error())
		return
	}

	if err := gc.db.Debug().Delete(&entry).Error; err != nil {
		api.InternalServerErrorResponse(ctx, nil, "Failed to delete journal entry: "+err.Error())
		return
	}

	api.SuccessResponse(ctx, nil, "Journal entry deleted")
}
