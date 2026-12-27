package controllers

import (
	"bytes"
	"fmt"
	"math"
	"net/http"
	"os"
	"os/exec"
	"runtime"
	"strconv"
	"strings"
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

type HostMemoryStats struct {
	Total       string  `json:"total"`
	Available   string  `json:"available"`
	Used        string  `json:"used"`
	UsedPercent float64 `json:"used_percent"`
}

type SystemStats struct {
	SystemOS string `json:"system_os"`
	Hostname string `json:"hostname"`
	CPUModel string `json:"cpu_model"`

	GoVersion string `json:"go_version"`
	Arch      string `json:"arch"`
	NumCPU    int    `json:"num_cpu"`

	Goroutines  int `json:"goroutines"`
	ThreadCount int `json:"thread_count"`

	MemoryAlloc string `json:"memory_alloc"`
	MemoryTotal string `json:"memory_total"`
	MemorySys   string `json:"memory_sys"`
	HeapObjects uint64 `json:"heap_objects"`
	NumGC       uint32 `json:"num_gc"`

	HostMemory HostMemoryStats `json:"host_memory"`
	LoadAvg    string          `json:"load_avg"`

	Uptime     string    `json:"uptime"`
	ServerTime time.Time `json:"server_time"`
	Timestamp  time.Time `json:"timestamp"`
}

func (controller GlobalController) KlimsonFetch(ctx *gin.Context) {
	var m runtime.MemStats
	runtime.ReadMemStats(&m)

	hostname, _ := os.Hostname()

	stats := helpers.SystemStats{
		SystemOS:    helpers.GetUbuntuVersion(),
		Hostname:    hostname,
		CPUModel:    getCPUModel(),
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

		HostMemory: getHostMemoryStats(),
		LoadAvg:    getLoadAvg(),

		Uptime:     helpers.GetSystemUptime(),
		ServerTime: time.Now(),
		Timestamp:  time.Now(),
	}

	ctx.JSON(http.StatusOK, stats)
}

func getCPUModel() string {
	data, err := os.ReadFile("/proc/cpuinfo")
	if err != nil {
		return "unknown"
	}
	for _, line := range strings.Split(string(data), "\n") {
		if strings.HasPrefix(line, "model name") {
			parts := strings.SplitN(line, ":", 2)
			if len(parts) == 2 {
				return strings.TrimSpace(parts[1])
			}
		}
	}
	return "unknown"
}

func getLoadAvg() string {
	data, err := os.ReadFile("/proc/loadavg")
	if err != nil {
		return ""
	}
	fields := strings.Fields(string(data))
	if len(fields) >= 3 {
		return strings.Join(fields[:3], " ")
	}
	return strings.TrimSpace(string(data))
}

func getHostMemoryStats() helpers.HostMemoryStats {
	data, err := os.ReadFile("/proc/meminfo")
	if err != nil {
		return helpers.HostMemoryStats{}
	}

	var totalKB, availKB uint64
	for _, line := range strings.Split(string(data), "\n") {
		fields := strings.Fields(line)
		if len(fields) < 2 {
			continue
		}
		val, err := strconv.ParseUint(fields[1], 10, 64)
		if err != nil {
			continue
		}
		switch fields[0] {
		case "MemTotal:":
			totalKB = val
		case "MemAvailable:":
			availKB = val
		}
	}

	if totalKB == 0 {
		return helpers.HostMemoryStats{}
	}

	usedKB := totalKB - min(availKB, totalKB)
	usedPct := (float64(usedKB) / float64(totalKB)) * 100

	return helpers.HostMemoryStats{
		Total:       helpers.FormatBytes(totalKB * 1024),
		Available:   helpers.FormatBytes(availKB * 1024),
		Used:        helpers.FormatBytes(usedKB * 1024),
		UsedPercent: math.Round(usedPct*10) / 10,
	}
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
