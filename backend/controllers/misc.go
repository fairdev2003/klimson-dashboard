package controllers

import (
	"bytes"
	"fmt"
	"net/http"
	"os"
	"os/exec"
	"runtime"
	"time"

	"github.com/gin-gonic/gin"
	"github.com/shirou/gopsutil/disk"
	"github.com/shirou/gopsutil/host"
	"github.com/zgierz/klimson/backend/api"
	"github.com/zgierz/klimson/backend/handlers"
	"github.com/zgierz/klimson/backend/helpers"
	"github.com/zgierz/klimson/backend/models"
)

func GetDiskUsage() (uint64, uint64, error) {
	usage, err := disk.Usage("/")
	if err != nil {
		return 0, 0, err
	}
	return usage.Used, usage.Total, nil
}

func (controller GlobalController) GetPermissionsList(ctx *gin.Context) {
	perms := helpers.GetAllDefinedPermissions()
	api.SuccessResponse(ctx, gin.H{"perms": perms})
}

func (controller GlobalController) GetPermissionCategoriesList(ctx *gin.Context) {
	categories := helpers.GetAllDefinedPermissionCategories()
	api.SuccessResponse(ctx, gin.H{"categories": categories})
}

func (controller GlobalController) Neofetch(ctx *gin.Context) {
	cmd := exec.Command("fastfetch", "--logo", "none")

	var out bytes.Buffer
	var stderr bytes.Buffer
	cmd.Stdout = &out
	cmd.Stderr = &stderr

	err := cmd.Run()
	if err != nil {
		api.InternalServerErrorResponse(ctx, nil, fmt.Sprintf("Error durinng executing the command neofetch: %v, %v", err, stderr.String()))
		return
	}

	api.SuccessResponse(ctx, gin.H{"data": out.String()})

}

func formatDurationHMS(d time.Duration) string {
	if d < 0 {
		d = 0
	}
	totalSeconds := int64(d.Seconds())
	hours := totalSeconds / 3600
	minutes := (totalSeconds % 3600) / 60
	seconds := totalSeconds % 60
	return fmt.Sprintf("%dh %dm %ds", hours, minutes, seconds)
}

func setToken(ctx *gin.Context, tokenName string, token string) {
	ctx.SetCookie(tokenName, token, 86400, "/", ".klimson.dev", false, true)
	ctx.SetCookie(tokenName, token, 86400, "/", "", false, true)
}

func (controller GlobalController) ExtendSession(ctx *gin.Context) {
	var isRoot = ctx.GetBool("isRoot")

	if isRoot {
		token, err := handlers.GenerateRootToken(false)
		if err != nil {
			api.InternalServerErrorResponse(ctx, nil, "Error during generating the token:"+err.Error())
			return
		}

		setToken(ctx, "k-token", token)
		api.SuccessResponse(ctx, nil, "Token successfully created")
	} else {

		api.SuccessResponse(ctx, nil, "Token successfully created")
	}
}

func (controller GlobalController) GetExp(ctx *gin.Context) {
	var exp int64
	if val, exists := ctx.Get("exp"); exists {
		switch v := val.(type) {
		case int64:
			exp = v
		case float64:
			exp = int64(v)
		case int:
			exp = int64(v)
		}
	}

	remaining := time.Until(time.Unix(exp, 0))
	formatted := formatDurationHMS(remaining)

	api.SuccessResponse(ctx, gin.H{
		"exp":       exp,
		"remaining": formatted,
		"expired":   remaining <= 0,
	})
}

func ListFiles(folderPath string) ([]models.ListRecord, error) {
	fullPath := "./static/uploads" + folderPath

	entries, err := os.ReadDir(fullPath)
	if err != nil {
		return nil, err
	}

	var fileList []models.ListRecord
	for _, entry := range entries {
		info, err := entry.Info()
		if err != nil {
			continue
		}

		fileList = append(fileList, models.ListRecord{
			Name:         entry.Name(),
			IsDir:        entry.IsDir(),
			ModifiedTime: info.ModTime(),
			Size:         info.Size(),
		})
	}

	return fileList, nil
}

func (controller GlobalController) TestRedirect(ctx *gin.Context) {
	ctx.Redirect(http.StatusTemporaryRedirect, "/login")
}

func (controller GlobalController) LegalReasonsTest(ctx *gin.Context) {
	ctx.JSON(http.StatusUnavailableForLegalReasons, gin.H{"message": "451"})
}

func getSystemInfo() (string, string) {
	arch := runtime.GOARCH

	hostInfo, err := host.Info()
	osName := "Unknown"
	if err == nil {
		osName = hostInfo.Platform + " " + hostInfo.PlatformVersion
	}

	return arch, osName
}

func (controller GlobalController) GetStorageLeftPercentage(ctx *gin.Context) {
	used, total, err := GetDiskUsage()
	arch, osName := getSystemInfo()

	if err != nil {
		api.InternalServerErrorResponse(ctx, nil, err.Error())
		return
	}

	if total == 0 {
		api.SuccessResponse(ctx, gin.H{"percentage": 0, "used": 0, "total": 0, "arch": arch, "os": osName})
		return
	}

	percentage := (float64(used) / float64(total)) * 100

	api.SuccessResponse(ctx, gin.H{
		"percentage": percentage,
		"used":       used,
		"total":      total,
		"label":      fmt.Sprintf("%.2f%%", percentage),
		"arch":       arch,
		"os":         osName,
	})
}

func (controller GlobalController) KlimsonFetch(ctx *gin.Context) {
	var m runtime.MemStats
	runtime.ReadMemStats(&m)

	stats := helpers.SystemStats{
		SystemOS:    helpers.GetUbuntuVersion(),
		GoVersion:   runtime.Version(),
		Arch:        runtime.GOARCH,
		NumCPU:      runtime.NumCPU(),
		Goroutines:  runtime.NumGoroutine(),
		ThreadCount: getThreadCountSafe(),

		MemoryAlloc: helpers.FormatBytes(m.Alloc),
		MemoryTotal: helpers.FormatBytes(m.TotalAlloc),
		MemorySys:   helpers.FormatBytes(m.Sys),
		HeapObjects: m.HeapObjects,
		NumGC:       m.NumGC,

		Uptime:     helpers.GetSystemUptime(),
		ServerTime: time.Now(),
		Timestamp:  time.Now(),
	}

	ctx.JSON(http.StatusOK, stats)
}

func getThreadCountSafe() int {
	return 0
}

func (controller GlobalController) RegisterMiscEndpoints(groupPrefix string) {

	miscGroupAdmin := controller.adminPath.Group(groupPrefix)

	miscGroupAdmin.GET("/klimson-fetch", controller.KlimsonFetch)
	miscGroupAdmin.GET("/exp", controller.GetExp)
	miscGroupAdmin.PATCH("/extend-session", controller.ExtendSession)

}
