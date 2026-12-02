package controllers

import (
	"errors"
	"fmt"
	"os"
	"path/filepath"
	"strconv"
	"strings"

	"github.com/gin-gonic/gin"
	"github.com/zgierz/klimson/backend/api"
	"github.com/zgierz/klimson/backend/logger"
	"github.com/zgierz/klimson/backend/models"
	"gorm.io/gorm"
)

func (gc GlobalController) UploadNewFile(ctx *gin.Context) {
	file, err := ctx.FormFile("file")

	if err != nil {
		api.BadRequestResponse(ctx, nil, "Brak pliku w żądaniu")
		return
	}

	folderPath := ctx.Param("folder")
	dst := filepath.Join("./static/private", folderPath, file.Filename)

	if err := ctx.SaveUploadedFile(file, dst); err != nil {
		api.InternalServerErrorResponse(ctx, nil, err.Error())
		return
	}

	storageEntry := &models.Storage{
		Name:        file.Filename,
		Description: "",
		Filename:    file.Filename,
		Path:        folderPath,
		Filetype:    file.Header.Get("Content-Type"),
	}

	errDB := gc.db.Debug().Create(storageEntry).Error
	if errDB != nil {
		fmt.Printf("BŁĄD BAZY: %v\n", errDB)
		api.InternalServerErrorResponse(ctx, nil, errDB.Error())
		return
	}

	api.SuccessResponse(ctx, nil, "Plik przesłany pomyślnie")
}

func (gc GlobalController) GetV2File(c *gin.Context) {
	filePath := c.Param("filepath")

	fullPath := "/" + filePath

	c.File(fullPath)
}

type DiskEntry struct {
	Name     string `json:"file_name"`
	FileType string `json:"file_type"`
	Size     int64  `json:"size"`
}

func (gc GlobalController) GetRecords(ctx *gin.Context) {
	filePath := ctx.Param("filepath")
	var storage []models.Storage
	err := gc.db.Debug().Where("path = ?", filePath).Find(&storage).Error

	if err != nil {
		api.InternalServerErrorResponse(ctx, nil, err.Error())
		return
	}
	api.SuccessResponse(ctx, gin.H{"data": storage})
}

func (gc GlobalController) DeleteAllRecords(ctx *gin.Context) {
	result := gc.db.Session(&gorm.Session{AllowGlobalUpdate: true}).Delete(&models.Storage{})
	if result.Error != nil {
		api.InternalServerErrorResponse(ctx, nil, result.Error.Error())
		return
	}

	api.SuccessResponse(ctx, gin.H{
		"deleted_rows": result.RowsAffected,
	})
}

type CreateFolderRequest struct {
	Name string `json:"name" binding:"required"`
	Path string `json:"path" binding:"required"`
}

func (gc GlobalController) CreateV2Folder(ctx *gin.Context) {
	var req CreateFolderRequest

	if err := ctx.ShouldBindJSON(&req); err != nil {
		api.BadRequestResponse(ctx, nil, "Invalid request payload: "+err.Error())
		return
	}

	req.Name = strings.TrimSpace(req.Name)
	req.Path = strings.TrimSpace(req.Path)

	if req.Name == "" {
		api.BadRequestResponse(ctx, nil, "Folder name cannot be empty")
		return
	}

	if strings.ContainsAny(req.Name, `/\`) || req.Name == "." || req.Name == ".." {
		api.BadRequestResponse(ctx, nil, "Invalid folder name")
		return
	}

	if req.Path == "" {
		req.Path = "/"
	}
	cleanRelPath := filepath.Clean("/" + req.Path)

	baseDir := filepath.Clean("./static/private")
	fullPath := filepath.Join(baseDir, cleanRelPath, req.Name)

	if fullPath != baseDir && !strings.HasPrefix(fullPath, baseDir+string(filepath.Separator)) {
		api.BadRequestResponse(ctx, nil, "Invalid target path")
		return
	}

	if _, err := os.Stat(fullPath); err == nil {
		api.BadRequestResponse(ctx, nil, "A folder with this name already exists")
		return
	} else if !os.IsNotExist(err) {
		api.InternalServerErrorResponse(ctx, nil, "Failed to check directory: "+err.Error())
		return
	}

	var existing models.Storage
	errCheck := gc.db.Where("path = ? AND name = ? AND filetype = ?", cleanRelPath, req.Name, "folder").First(&existing).Error
	if errCheck == nil {
		api.BadRequestResponse(ctx, nil, "A folder with this name already exists")
		return
	} else if !errors.Is(errCheck, gorm.ErrRecordNotFound) {
		api.InternalServerErrorResponse(ctx, nil, "Failed to check database: "+errCheck.Error())
		return
	}

	if err := os.MkdirAll(fullPath, 0755); err != nil {
		api.InternalServerErrorResponse(ctx, nil, "Failed to create folder: "+err.Error())
		return
	}

	newFolder := &models.Storage{
		Name:        req.Name,
		Description: "Folder created via dashboard",
		Filename:    req.Name,
		Filetype:    "folder",
		Path:        cleanRelPath,
	}

	if errDB := gc.db.Create(newFolder).Error; errDB != nil {
		_ = os.RemoveAll(fullPath)
		api.InternalServerErrorResponse(ctx, nil, "Failed to save folder in database: "+errDB.Error())
		return
	}

	api.SuccessResponse(ctx, nil, "Folder "+req.Name+" created")
}

type RemoveFileRequest struct {
	ID uint `json:"id" binding:"required"`
}

func (gc GlobalController) RemoveFile(ctx *gin.Context) {
	rawID := ctx.Param("id")
	logger.ServerLog(rawID)
	parsedID, err := strconv.ParseUint(rawID, 10, 64)
	if err != nil || parsedID == 0 {
		api.BadRequestResponse(ctx, nil, "Invalid item ID")
		return
	}

	var item models.Storage
	if err := gc.db.Where("id = ?", parsedID).First(&item).Error; err != nil {
		if errors.Is(err, gorm.ErrRecordNotFound) {
			api.NotFoundResponse(ctx)
			return
		}
		api.InternalServerErrorResponse(ctx, nil, "Failed to fetch item: "+err.Error())
		return
	}

	baseDir := filepath.Clean("./static/private")
	cleanParentPath := filepath.Clean("/" + strings.TrimSpace(item.Path))

	targetName := strings.TrimSpace(item.Filename)
	if targetName == "" {
		targetName = strings.TrimSpace(item.Name)
	}

	fullPath := filepath.Join(baseDir, cleanParentPath, targetName)

	if fullPath == baseDir || !strings.HasPrefix(fullPath, baseDir+string(filepath.Separator)) {
		api.BadRequestResponse(ctx, nil, "Invalid target path")
		return
	}

	if item.Filetype == "folder" {
		if err := os.RemoveAll(fullPath); err != nil && !os.IsNotExist(err) {
			api.InternalServerErrorResponse(ctx, nil, "Failed to remove folder from disk: "+err.Error())
			return
		}
	} else {
		if err := os.Remove(fullPath); err != nil && !os.IsNotExist(err) {
			api.InternalServerErrorResponse(ctx, nil, "Failed to remove file from disk: "+err.Error())
			return
		}
	}

	if err := gc.db.Delete(&item).Error; err != nil {
		api.InternalServerErrorResponse(ctx, nil, "Failed to remove record from database: "+err.Error())
		return
	}

	api.SuccessResponse(ctx, nil, "Removed "+item.Name)
}
