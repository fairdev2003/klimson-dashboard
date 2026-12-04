package main

import (
	"context"
	"encoding/json"
	"fmt"
	"log"
	"os"
	"path/filepath"
	"strconv"
	"time"

	"github.com/fatih/color"
	"github.com/gin-gonic/gin"
	"github.com/joho/godotenv"
	"github.com/zgierz/klimson/backend/config"
	"github.com/zgierz/klimson/backend/helpers"
	"github.com/zgierz/klimson/backend/logger"
	"github.com/zgierz/klimson/backend/models"

	"github.com/redis/go-redis/v9"
	"gorm.io/driver/postgres"
	"gorm.io/driver/sqlite"
	"gorm.io/gorm"
)

var (
	server          *gin.Engine
	cfg             *models.Config
	db              *gorm.DB
	fileDB          *gorm.DB
	auth_token      string
	hashed_password string
	db_conn_string  string
	rdb             *redis.Client
)

func LoadConfig() {
	mainFolderEntries, err := os.ReadDir("./")
	if err != nil {
		fmt.Print(err.Error())
	}

	found := false
	for _, entry := range mainFolderEntries {
		found = false
		if entry.Name() == "server-config" {
			found = true
			break
		}

	}

	if !found {
		config, config_err := json.MarshalIndent(config.PreGeneratedConfig, "", "  ")
		if config_err != nil {
			fmt.Println("Error marshaling config:", err)
			return
		}

		os.Mkdir(serverConfigPath, 0755)
		err := os.WriteFile(serverConfigPath+"/config.json", config, 0644)
		if err != nil {
			fmt.Print(err.Error())
		}
		fmt.Print("\n")
		color.Green("✓ Config Created.")
	}

	cfg, err = config.GetConfig(mainPath, serverConfigPath)
	if err != nil {
		logger.ErrorLog(err.Error())
	}

	if !cfg.Debug {
		gin.SetMode(gin.ReleaseMode)
	}
	logger.GreenServerLog("✓ " + "Config successfully loaded!")
}

func Db() *gorm.DB {

	dsn := db_conn_string

	DB, err := gorm.Open(postgres.Open(dsn), &gorm.Config{})
	if err != nil {
		logger.ErrorLog(err.Error())
	}
	logger.GreenServerLog("✓ Sucessfully connected to the database")

	return DB
}

func FileDb() *gorm.DB {
	sqlitePath := "./data/storage.db"

	if err := os.MkdirAll(filepath.Dir(sqlitePath), 0755); err != nil {
		logger.ErrorLog("Failed to create sqlite directory: " + err.Error())
		return nil
	}

	dsn := sqlitePath + "?_journal_mode=WAL&_busy_timeout=5000"

	fileDB, err := gorm.Open(sqlite.Open(dsn), &gorm.Config{})
	if err != nil {
		logger.ErrorLog("Failed to connect to SQLite database: " + err.Error())
		return nil
	}

	if err := fileDB.AutoMigrate(&models.Storage{}); err != nil {
		logger.ErrorLog("Failed to migrate SQLite database: " + err.Error())
		return nil
	}

	logger.GreenServerLog("✓ Successfully connected to the SQLite file database")
	return fileDB
}

func Redis() *redis.Client {
	client := redis.NewClient(&redis.Options{
		Addr:     os.Getenv("RDB_URL"),
		Password: os.Getenv("RDB_PASS"),
		DB:       0,
	})

	ctx, cancel := context.WithTimeout(context.Background(), 5*time.Second)
	defer cancel()

	response, err := client.Ping(ctx).Result()
	if err != nil {
		logger.ErrorLog("Error during connecting to redis database: %v", err)

	}

	logger.GreenServerLog("✓ Connected to redis storage successfully with message: ", response)
	return client
}

func AutoMigrateModels() {
	if os.Getenv("AUTO_MIGRATE") == "true" || os.Getenv("APP_ENV") == "prod" {
		var modelsToMigrate []any
		for _, m := range models.MigratableModels {
			modelsToMigrate = append(modelsToMigrate, m.Model)
		}

		if err := db.AutoMigrate(modelsToMigrate...); err != nil {
			logger.ErrorLog("Error while migrating models to postgres database")
			return
		}
		logger.GreenServerLog("✓ " + "Migrated database models")
	} else {
		logger.BlueServerLog("x " + "Database migration is skipped.")
	}
}

func StartGinServer() {
	server = gin.New()

	server.Static("/static", "/var/file_storage")
	InitRoutes()

	server.NoRoute(func(c *gin.Context) {
		c.JSON(404, gin.H{"code": 404, "error": "Page not found", "message": "Page not found"})
	})

	logger.GreenServerLog("✓ " + cfg.DisplayName + " started listening on port " + strconv.Itoa(cfg.Port))
	if err := server.Run(":" + strconv.Itoa(cfg.Port)); err != nil {
		log.Fatalf("Failed to run server: %s", err)
	}
}

func FetchEnvVariables() {
	err := godotenv.Load("../.env")
	if err != nil {
		log.Fatalf("Nie udało się załadować pliku .env: %v", err)
	}

	hashed_password = os.Getenv("PASSWORD")
	auth_token = os.Getenv("TOKEN")
	db_conn_string = os.Getenv("DB_STRING")

	if hashed_password == "" || auth_token == "" || db_conn_string == "" {
		log.Fatal("Brakuje wymaganych zmiennych środowiskowych (PASSWORD lub TOKEN)")
	}

	logger.GreenServerLog("✓ Enviroment variables loaded correctly!")
}

func Init() {
	helpers.ClearConsole()
	LoadConfig()
	FetchEnvVariables()
	db = Db()
	fileDB = FileDb()
	rdb = Redis()
	AutoMigrateModels()
	StartGinServer()
}
