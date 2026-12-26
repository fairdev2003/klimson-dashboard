package controllers

import (
	"errors"
	"fmt"
	"io"
	"mime/multipart"
	"net/http"
	"net/url"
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

func (gc GlobalController) RenameRecord(ctx *gin.Context) {
	oldPath := ctx.Param("path")
	logger.ServerLog(oldPath)

	var req struct {
		OldName string `json:"old_name"`
		NewName string `json:"new_name"`
	}
	if err := ctx.ShouldBindJSON(&req); err != nil {
		ctx.JSON(http.StatusBadRequest, gin.H{"error": "Błędne dane"})
		return
	}

	cleanNewName := filepath.Base(strings.TrimSpace(req.NewName))
	if cleanNewName == "" || cleanNewName == "." || cleanNewName == ".." || strings.ContainsAny(cleanNewName, `/\`) {
		ctx.JSON(http.StatusBadRequest, gin.H{"error": "Nieprawidłowa nazwa"})
		return
	}

	var storage models.Storage
	err := gc.fileDB.Debug().Where("path = ? AND name = ?", oldPath, req.OldName).First(&storage).Error
	if err != nil {
		api.NotFoundResponse(ctx)
		return
	}

	cleanRelPath := strings.Trim(filepath.ToSlash(oldPath), "/")
	oldFullPath := filepath.Join("./static/private", cleanRelPath, storage.Filename)
	newFullPath := filepath.Join("./static/private", cleanRelPath, cleanNewName)

	logger.ServerLog(oldFullPath)

	if err := os.Rename(oldFullPath, newFullPath); err != nil {
		api.InternalServerErrorResponse(ctx, nil, "Changing file name failed")
		return
	}

	err = gc.fileDB.Debug().Model(&storage).Updates(map[string]any{
		"filename": cleanNewName,
		"name":     cleanNewName,
	}).Error
	if err != nil {
		_ = os.Rename(newFullPath, oldFullPath)
		api.InternalServerErrorResponse(ctx, nil, "Changing file name on the database failed")
		return
	}

	storage.Filename = cleanNewName
	storage.Name = cleanNewName

	api.SuccessResponse(ctx, gin.H{"data": storage, "old_path": oldPath})
}

func (gc GlobalController) saveSingleFile(ctx *gin.Context, file *multipart.FileHeader, folderPath string) {
	dst := filepath.Join("./static/private", folderPath, filepath.Base(file.Filename))
	if err := ctx.SaveUploadedFile(file, dst); err != nil {
		api.InternalServerErrorResponse(ctx, nil, err.Error())
		return
	}

	storageEntry := &models.Storage{
		Name:        filepath.Base(file.Filename),
		Description: "",
		Filename:    filepath.Base(file.Filename),
		Path:        folderPath,
		Filetype:    file.Header.Get("Content-Type"),
		FileSize:    file.Size,
	}

	if errDB := gc.fileDB.Debug().Create(storageEntry).Error; errDB != nil {
		fmt.Printf("Database error: %v\n", errDB)
		api.InternalServerErrorResponse(ctx, nil, errDB.Error())
		return
	}

	api.SuccessResponse(ctx, gin.H{"completed": true}, "File sent successfully")
}

func (gc GlobalController) UploadNewFile(ctx *gin.Context) {
	file, err := ctx.FormFile("file")
	if err != nil {
		api.BadRequestResponse(ctx, nil, "No file in response")
		return
	}

	folderPath := strings.TrimPrefix(ctx.Param("folder"), "/")
	uploadID := ctx.PostForm("uploadId")
	totalChunksStr := ctx.PostForm("totalChunks")

	// Tryb zwykły (bez chunków) - fallback
	if uploadID == "" || totalChunksStr == "" {
		gc.saveSingleFile(ctx, file, folderPath)
		return
	}

	chunkIndex, err := strconv.Atoi(ctx.PostForm("chunkIndex"))
	totalChunks, errTotal := strconv.Atoi(totalChunksStr)
	if err != nil || errTotal != nil || totalChunks <= 0 || chunkIndex < 0 || chunkIndex >= totalChunks {
		api.BadRequestResponse(ctx, nil, "Invalid chunk metadata")
		return
	}

	fileName := filepath.Base(ctx.DefaultPostForm("fileName", file.Filename))
	fileSize, errSize := strconv.ParseInt(ctx.PostForm("fileSize"), 10, 64)
	if errSize != nil {
		fileSize = file.Size
	}
	fileType := ctx.DefaultPostForm("fileType", file.Header.Get("Content-Type"))
	if fileType == "" {
		fileType = "application/octet-stream"
	}

	// Prosta walidacja uploadID (żeby uniknąć path traversal)
	safeUploadID := filepath.Base(uploadID)
	if safeUploadID == "." || safeUploadID == "/" || safeUploadID != uploadID {
		api.BadRequestResponse(ctx, nil, "Invalid uploadId")
		return
	}

	chunkDir := filepath.Join("./static/private/.chunks", safeUploadID)
	if err := os.MkdirAll(chunkDir, 0o755); err != nil {
		api.InternalServerErrorResponse(ctx, nil, err.Error())
		return
	}

	chunkPath := filepath.Join(chunkDir, fmt.Sprintf("chunk_%d", chunkIndex))
	if err := ctx.SaveUploadedFile(file, chunkPath); err != nil {
		api.InternalServerErrorResponse(ctx, nil, err.Error())
		return
	}

	// Sprawdź, czy mamy już wszystkie chunki
	entries, err := os.ReadDir(chunkDir)
	if err != nil {
		api.InternalServerErrorResponse(ctx, nil, err.Error())
		return
	}
	if len(entries) < totalChunks {
		api.SuccessResponse(ctx, gin.H{
			"completed":      false,
			"uploadedChunks": len(entries),
			"totalChunks":    totalChunks,
		}, "Chunk uploaded")
		return
	}

	// Składanie pliku docelowego
	targetDir := filepath.Join("./static/private", folderPath)
	if err := os.MkdirAll(targetDir, 0o755); err != nil {
		api.InternalServerErrorResponse(ctx, nil, err.Error())
		return
	}

	dst := filepath.Join(targetDir, fileName)
	outFile, err := os.Create(dst)
	if err != nil {
		api.InternalServerErrorResponse(ctx, nil, err.Error())
		return
	}
	defer outFile.Close()

	var writtenBytes int64
	for i := 0; i < totalChunks; i++ {
		partPath := filepath.Join(chunkDir, fmt.Sprintf("chunk_%d", i))
		inFile, err := os.Open(partPath)
		if err != nil {
			api.InternalServerErrorResponse(ctx, nil, err.Error())
			return
		}
		n, copyErr := io.Copy(outFile, inFile)
		_ = inFile.Close()
		if copyErr != nil {
			api.InternalServerErrorResponse(ctx, nil, copyErr.Error())
			return
		}
		writtenBytes += n
	}

	// Sprzątanie katalogu tymczasowego
	_ = os.RemoveAll(chunkDir)

	if fileSize == 0 {
		fileSize = writtenBytes
	}

	storageEntry := &models.Storage{
		Name:        fileName,
		Description: "",
		Filename:    fileName,
		Path:        folderPath,
		Filetype:    fileType,
		FileSize:    fileSize,
	}

	if errDB := gc.fileDB.Debug().Create(storageEntry).Error; errDB != nil {
		fmt.Printf("Database error: %v\n", errDB)
		api.InternalServerErrorResponse(ctx, nil, errDB.Error())
		return
	}

	api.SuccessResponse(ctx, gin.H{
		"completed": true,
	}, "File sent successfully")
}

type DiskEntry struct {
	Name     string `json:"file_name"`
	FileType string `json:"file_type"`
	Size     int64  `json:"size"`
}

func applyPathFilter(db *gorm.DB, cleanPath string) *gorm.DB {
	if cleanPath == "" {
		return db.Where("path IN ?", []string{"", "/"})
	}
	return db.Where("path IN ?", []string{cleanPath, "/" + cleanPath})
}

func (gc GlobalController) GetRecords(ctx *gin.Context) {
	rawPath := ctx.Param("filepath")
	cleanPath := strings.Trim(filepath.ToSlash(rawPath), "/")

	q := strings.TrimSpace(ctx.Query("q"))
	scope := ctx.DefaultQuery("scope", "here")
	if scope != "here" && scope != "everywhere" {
		scope = "here"
	}

	db := gc.fileDB.Debug().Model(&models.Storage{})

	if q != "" {
		pattern := "%" + q + "%"
		db = db.Where("(name LIKE ? OR filename LIKE ?)", pattern, pattern)

		if scope == "here" {
			db = applyPathFilter(db, cleanPath)
		}
	} else {
		db = applyPathFilter(db, cleanPath)
	}

	var storage []models.Storage
	if err := db.Find(&storage).Error; err != nil {
		api.InternalServerErrorResponse(ctx, nil, err.Error())
		return
	}

	api.SuccessResponse(ctx, gin.H{"data": storage})
}

func (gc GlobalController) GetLatestRecords(ctx *gin.Context) {
	var storage []models.Storage
	err := gc.fileDB.Debug().
		Order("id DESC").
		Limit(5).
		Find(&storage).Error

	if err != nil {
		api.InternalServerErrorResponse(ctx, nil, err.Error())
		return
	}
	api.SuccessResponse(ctx, gin.H{"data": storage})
}
func (gc GlobalController) DeleteAllRecords(ctx *gin.Context) {
	result := gc.fileDB.Session(&gorm.Session{AllowGlobalUpdate: true}).Delete(&models.Storage{})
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
	errCheck := gc.fileDB.Where("path = ? AND name = ? AND filetype = ?", cleanRelPath, req.Name, "folder").First(&existing).Error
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
		FileSize:    0,
	}

	if errDB := gc.fileDB.Create(newFolder).Error; errDB != nil {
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
	if err := gc.fileDB.Where("id = ?", parsedID).First(&item).Error; err != nil {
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

	if err := gc.fileDB.Delete(&item).Error; err != nil {
		api.InternalServerErrorResponse(ctx, nil, "Failed to remove record from database: "+err.Error())
		return
	}

	api.SuccessResponse(ctx, nil, "Removed "+item.Name)
}

func (gc GlobalController) GetV2File(ctx *gin.Context) {
	rawParam := strings.TrimSpace(ctx.Param("filepath"))
	if rawParam == "" {
		api.BadRequestResponse(ctx, nil, "Missing filepath parameter")
		return
	}

	unescaped, err := url.PathUnescape(rawParam)
	if err != nil {
		api.BadRequestResponse(ctx, nil, "Invalid filepath encoding")
		return
	}

	cleanRelPath := filepath.Clean("/" + strings.TrimSpace(unescaped))
	baseDir := filepath.Clean("./static/private")
	fullPath := filepath.Join(baseDir, cleanRelPath)

	// Zabezpieczenie przed wyjściem poza ./static/private
	if fullPath == baseDir || !strings.HasPrefix(fullPath, baseDir+string(filepath.Separator)) {
		api.BadRequestResponse(ctx, nil, "Invalid file path")
		return
	}

	info, err := os.Stat(fullPath)
	if err != nil {
		if os.IsNotExist(err) {
			api.NotFoundResponse(ctx)
			return
		}
		api.InternalServerErrorResponse(ctx, nil, "Failed to access file: "+err.Error())
		return
	}

	if info.IsDir() {
		api.BadRequestResponse(ctx, nil, "Target is a directory")
		return
	}

	ctx.Header("Cache-Control", "no-store, no-cache, must-revalidate, private")
	ctx.Header("Pragma", "no-cache")
	ctx.Header("Expires", "0")

	if ctx.Query("download") == "1" {
		ctx.FileAttachment(fullPath, info.Name())
		return
	}

	ctx.File(fullPath)
}

type UpdateDescriptionRequest struct {
	ID          uint   `json:"id" binding:"required"`
	Description string `json:"description"`
}

func (gc GlobalController) UpdateStorageV2Description(ctx *gin.Context) {
	var req UpdateDescriptionRequest
	if err := ctx.ShouldBindJSON(&req); err != nil {
		api.BadRequestResponse(ctx, nil, "Błędne dane")
		return
	}

	if rawID := strings.TrimSpace(ctx.Param("id")); rawID != "" && req.ID == 0 {
		parsedID, err := strconv.ParseUint(rawID, 10, 64)
		if err != nil || parsedID == 0 {
			api.BadRequestResponse(ctx, nil, "Nieprawidłowe ID")
			return
		}
		req.ID = uint(parsedID)
	}

	var storage models.Storage
	if err := gc.fileDB.Debug().Where("id = ?", req.ID).First(&storage).Error; err != nil {
		if errors.Is(err, gorm.ErrRecordNotFound) {
			api.NotFoundResponse(ctx)
			return
		}
		api.InternalServerErrorResponse(ctx, nil, "Failed to fetch record")
		return
	}

	description := strings.TrimSpace(req.Description)
	if err := gc.fileDB.Debug().Model(&storage).Update("description", description).Error; err != nil {
		api.InternalServerErrorResponse(ctx, nil, "Updating description failed")
		return
	}

	storage.Description = description
	api.SuccessResponse(ctx, gin.H{"data": storage}, "Description updated")
}

type UpdateVisibilityRequest struct {
	ID     uint `json:"id" binding:"required"`
	Public bool `json:"public"`
}

func (gc GlobalController) UpdateStorageV2Visibility(ctx *gin.Context) {
	var req UpdateVisibilityRequest
	if err := ctx.ShouldBindJSON(&req); err != nil {
		api.BadRequestResponse(ctx, nil, "Invalid request payload")
		return
	}

	if rawID := strings.TrimSpace(ctx.Param("id")); rawID != "" && req.ID == 0 {
		parsedID, err := strconv.ParseUint(rawID, 10, 64)
		if err != nil || parsedID == 0 {
			api.BadRequestResponse(ctx, nil, "Invalid item ID")
			return
		}
		req.ID = uint(parsedID)
	}

	var storage models.Storage
	if err := gc.fileDB.Debug().Where("id = ?", req.ID).First(&storage).Error; err != nil {
		if errors.Is(err, gorm.ErrRecordNotFound) {
			api.NotFoundResponse(ctx)
			return
		}
		api.InternalServerErrorResponse(ctx, nil, "Failed to fetch record")
		return
	}

	if err := gc.fileDB.Debug().Model(&storage).UpdateColumn("public", req.Public).Error; err != nil {
		api.InternalServerErrorResponse(ctx, nil, "Failed to update visibility")
		return
	}

	storage.Public = req.Public
	api.SuccessResponse(ctx, gin.H{"data": storage}, "Visibility updated")
}
