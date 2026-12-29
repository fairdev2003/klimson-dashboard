package controllers

import (
	"errors"
	"math"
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
	MoodScale   *models.MoodScale `json:"mood_scale" binding:"required"`
	Note        string            `json:"note"`
	Medications string            `json:"medications"`
	SleepHours  *float32          `json:"sleep_hours"`
}

type UpdateJournalEntryRequest struct {
	MoodScale   *models.MoodScale `json:"mood_scale"`
	Note        *string           `json:"note"`
	Medications *string           `json:"medications"`
	SleepHours  *float32          `json:"sleep_hours"`
	ClearSleep  bool              `json:"clear_sleep"`
}

func parseDateBoundary(raw string, endOfDay bool) (time.Time, error) {
	trimmed := strings.TrimSpace(raw)
	parsed, err := time.Parse("2006-01-02", trimmed)
	if err != nil {
		return time.Time{}, err
	}
	if endOfDay {
		return time.Date(parsed.Year(), parsed.Month(), parsed.Day(), 23, 59, 59, 999999999, time.UTC), nil
	}
	return time.Date(parsed.Year(), parsed.Month(), parsed.Day(), 0, 0, 0, 0, time.UTC), nil
}

func isValidMoodScale(scale models.MoodScale) bool {
	return scale >= models.MoodDeepDepression && scale <= models.MoodMania
}

func isValidSleepHours(hours float32) bool {
	return !math.IsNaN(float64(hours)) && !math.IsInf(float64(hours), 0) && hours >= 0 && hours <= 24
}

func normalizeSleepHours(hours float32) float32 {
	return float32(math.Round(float64(hours)*10) / 10)
}

func extractUserID(ctx *gin.Context) (uint, bool) {
	for _, key := range []string{"user_id", "userID", "uid"} {
		val, exists := ctx.Get(key)
		if !exists {
			continue
		}
		switch v := val.(type) {
		case uint:
			return v, v > 0
		case int:
			return uint(v), v > 0
		case int64:
			return uint(v), v > 0
		case float64:
			return uint(v), v > 0
		}
	}
	return 0, false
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

	var sleepHours *float32
	if req.SleepHours != nil {
		if !isValidSleepHours(*req.SleepHours) {
			api.BadRequestResponse(ctx, nil, "Sleep hours must be between 0 and 24")
			return
		}
		rounded := normalizeSleepHours(*req.SleepHours)
		sleepHours = &rounded
	}

	entry := &models.EmotionJournalEntry{
		MoodScale:   *req.MoodScale,
		Note:        strings.TrimSpace(req.Note),
		Medications: strings.TrimSpace(req.Medications),
		SleepHours:  sleepHours,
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

	if userID, ok := extractUserID(ctx); ok {
		db = db.Where("user_id = ?", userID)
	}

	if fromStr := strings.TrimSpace(ctx.Query("from")); fromStr != "" {
		fromDate, err := parseDateBoundary(fromStr, false)
		if err != nil {
			api.BadRequestResponse(ctx, nil, "Invalid from date, expected YYYY-MM-DD")
			return
		}
		db = db.Where("created_at >= ?", fromDate)
	}

	if toStr := strings.TrimSpace(ctx.Query("to")); toStr != "" {
		toDate, err := parseDateBoundary(toStr, true)
		if err != nil {
			api.BadRequestResponse(ctx, nil, "Invalid to date, expected YYYY-MM-DD")
			return
		}
		db = db.Where("created_at <= ?", toDate)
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
	if err := db.Order("created_at DESC, id DESC").Limit(limit).Find(&entries).Error; err != nil {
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

	if req.Medications != nil {
		updates["medications"] = strings.TrimSpace(*req.Medications)
	}

	if req.ClearSleep {
		updates["sleep_hours"] = nil
	} else if req.SleepHours != nil {
		if !isValidSleepHours(*req.SleepHours) {
			api.BadRequestResponse(ctx, nil, "Sleep hours must be between 0 and 24")
			return
		}
		updates["sleep_hours"] = normalizeSleepHours(*req.SleepHours)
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
