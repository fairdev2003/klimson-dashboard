package controllers

import (
	"context"

	"github.com/gin-gonic/gin"
	"github.com/redis/go-redis/v9"
	"github.com/zgierz/klimson/backend/helpers"
	"github.com/zgierz/klimson/backend/models"
	"github.com/zgierz/klimson/backend/permission"
	"gorm.io/gorm"
)

type GlobalController struct {
	db         *gorm.DB
	ctx        context.Context
	publicPath *gin.RouterGroup
	adminPath  *gin.RouterGroup
	Hub        *models.WebsocketIsland
	rdb        *redis.Client
	fileDB     *gorm.DB
}

func NewQuizController(db *gorm.DB, ctx context.Context, publicPath *gin.RouterGroup, adminPath *gin.RouterGroup, hub *models.WebsocketIsland, rdb *redis.Client, fileDb *gorm.DB) GlobalController {
	return GlobalController{
		db:         db,
		ctx:        ctx,
		publicPath: publicPath,
		adminPath:  adminPath,
		Hub:        hub,
		rdb:        rdb,
		fileDB:     fileDb,
	}
}

func (controller GlobalController) RefreshCPU(ctx *gin.Context) {

	conn, err := helpers.Upgrader.Upgrade(ctx.Writer, ctx.Request, nil)
	if err != nil {
		return
	}

	controller.Hub.CPUHub.Mu.Lock()
	controller.Hub.CPUHub.Clients[conn] = true
	controller.Hub.CPUHub.Mu.Unlock()

	defer func() {
		controller.Hub.CPUHub.Mu.Lock()
		delete(controller.Hub.CPUHub.Clients, conn)
		controller.Hub.CPUHub.Mu.Unlock()
		conn.Close()
	}()

	for {
		_, _, err := conn.ReadMessage()
		if err != nil {
			break
		}
	}
}

func (controller GlobalController) RefreshSpotify(ctx *gin.Context) {

	conn, err := helpers.Upgrader.Upgrade(ctx.Writer, ctx.Request, nil)
	if err != nil {
		return
	}

	controller.Hub.SpotifyHub.Mu.Lock()
	controller.Hub.SpotifyHub.Clients[conn] = true
	controller.Hub.SpotifyHub.Mu.Unlock()

	defer func() {
		controller.Hub.SpotifyHub.Mu.Lock()
		delete(controller.Hub.SpotifyHub.Clients, conn)
		controller.Hub.SpotifyHub.Mu.Unlock()
		conn.Close()
	}()

	for {
		_, _, err := conn.ReadMessage()

		if err != nil {
			break
		}
	}
}

func (controller GlobalController) RegisterRoutes() {

	controller.publicPath.GET("/ws/stats/cpu", controller.RefreshCPU)
	controller.publicPath.GET("/ws/spotify", controller.RefreshSpotify)

	controller.RegisterUserController()
	controller.RegisterRedisEndpoints("/redis")
	controller.RegisterMiscEndpoints("/misc")
	controller.RegisterRoleController()

	// file storage
	storagePath := controller.publicPath.Group("/storage")
	storagePath.GET("/file/*filepath", controller.GetFile)
	storagePath.GET("/list/*folder", controller.ListFiles)
	storagePath.GET("/interface/*folder", controller.Interface)

	controller.publicPath.GET("/interface/bucket/*folder", controller.Interface)

	// protected file storage
	// protected file storage
	controller.adminPath.POST("/storage/interface/create-folder/*folder", helpers.RequirePermission(permission.STORAGE_CREATE_FOLDER), controller.CreateFolder)
	controller.adminPath.POST("/storage/interface/upload-file/*folder", helpers.RequirePermission(permission.STORAGE_UPLOAD_FILE), controller.UploadFile)
	controller.adminPath.DELETE("/storage/interface/delete/*folder", helpers.RequirePermission(permission.STORAGE_DELETE), controller.DeleteFileOrFolder)
	controller.adminPath.POST("/storage/interface/rename/*folder", helpers.RequirePermission(permission.STORAGE_RENAME), controller.RenameItem)
	controller.adminPath.POST("/storage/interface/edit-file/*filepath", helpers.RequirePermission(permission.STORAGE_EDIT_FILE), controller.PushChangedTextFile)
	controller.adminPath.POST("/storage/interface/new-file/*filepath", helpers.RequirePermission(permission.STORAGE_NEW_FILE), controller.NewFile)
	controller.publicPath.GET("/legal", controller.LegalReasonsTest)

	// context storage crud operations
	controller.adminPath.POST("/context_storage/create", controller.CreateContextStorage)
	controller.adminPath.PUT("/context_storage/update/:key", controller.UpdateContextStorage)
	controller.adminPath.GET("/context_storage/private", controller.GetPrivateContextStorages)
	controller.publicPath.GET("/context_storage/public/single/:key", controller.GetPublicContextStorage)
	controller.adminPath.DELETE("/context_storage/delete/:id", controller.DeleteContextStorageRecord)
	controller.adminPath.GET("/context_storage/private/single/:key", controller.GetPrivateContext)

	controller.adminPath.POST("/v2/storage/new-file/*folder", helpers.RequirePermission(permission.V2_NEW_FILE), controller.UploadNewFile)
	controller.adminPath.GET("/v2/storage/get/*filepath", helpers.RequirePermission(permission.V2_GET_FILE), controller.GetRecords)
	controller.adminPath.GET("/v2/storage/get-latest", controller.GetLatestRecords)
	controller.adminPath.POST("/v2/storage/create-folder", helpers.RequirePermission(permission.V2_CREATE_FOLDER), controller.CreateV2Folder)
	controller.adminPath.DELETE("/v2/storage/remove/:id", helpers.RequirePermission(permission.V2_CREATE_FOLDER), controller.RemoveFile)
	controller.adminPath.GET("/v2/storage/get-file/*filepath", controller.GetV2File)
	controller.adminPath.PATCH("/v2/storage/update-description", controller.UpdateStorageV2Description)
	controller.adminPath.PUT("/v2/storage/update-visibility", controller.UpdateStorageV2Visibility)

	// emotion journal
	journalPath := controller.adminPath.Group("/v2/journal")
	journalPath.Use(helpers.RequirePermission(permission.ADMIN))
	{
		journalPath.GET("", controller.GetJournalEntries)
		journalPath.POST("", controller.CreateJournalEntry)
		journalPath.GET("/:id", controller.GetJournalEntryByID)
		journalPath.PATCH("/:id", controller.UpdateJournalEntry)
		journalPath.DELETE("/:id", controller.DeleteJournalEntry)
	}

	controller.adminPath.PATCH("/v2/storage/rename/*path", controller.RenameRecord)

	controller.adminPath.GET("/admin/v2/storage/test", func(ctx *gin.Context) {
		ctx.JSON(200, gin.H{"test": "test"})
	})

	// spotify
	controller.publicPath.GET("/spotify/currently_playing", controller.GetPlaybackState)
	controller.publicPath.GET("/spotify/websocket", controller.GetPlaybackWebsocketState)

	// misc
	controller.adminPath.GET("/disk", helpers.RequirePermission(permission.DISK_INFO), controller.GetStorageLeftPercentage)
	controller.adminPath.GET("/cv/security", controller.ReturnSecurityCV)
	controller.adminPath.GET("/cv/it", controller.ReturnDevCV)

	controller.adminPath.GET("/permissions/all", controller.GetPermissionsList)
	controller.adminPath.GET("/permissions/categories", controller.GetPermissionCategoriesList)

	// dev endpoints
	controller.adminPath.POST("/dev/send", helpers.RequirePermission(permission.ADMIN), controller.SendBinary)

	// download file endpoints
	controller.publicPath.GET("/public-drive/download/*path", controller.ServeFile)

	// database crud
	controller.adminPath.GET("/database/list/tables", helpers.RequirePermission(permission.GET_DB_TABLES), controller.GetTables)
	controller.adminPath.GET("/database/table/:table_name", helpers.RequirePermission(permission.GET_DB_TABLE), controller.GetTableData)
}
