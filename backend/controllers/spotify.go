package controllers

import (
	"encoding/base64"
	"encoding/json"
	"fmt"
	"io"
	"net/http"
	"net/url"
	"os"
	"strings"
	"sync"
	"time"

	"github.com/gin-gonic/gin"
	"github.com/zgierz/klimson/backend/api"
)

const (
	SPOTIFY_STATUS_URL = "https://api.spotify.com/v1/me/player"
)

var spotifyResp map[string]interface{}

type SpotifyAuthResponse struct {
	AccessToken string `json:"access_token"`
	TokenType   string `json:"token_type"`
	ExpiresIn   int    `json:"expires_in"`
	Scope       string `json:"scope"`
}

type NowPlayingResponse struct {
	IsPlaying bool   `json:"is_playing"`
	TrackName string `json:"track_name,omitempty"`
	Artist    string `json:"artist,omitempty"`
	Album     string `json:"album,omitempty"`
	AlbumArt  string `json:"album_art,omitempty"`
}

type SpotifyTokenCache struct {
	mu          sync.Mutex
	accessToken string
	expiresAt   time.Time
}

var tokenCache = &SpotifyTokenCache{}

func SetSpotifyRaw(s map[string]interface{}) {
	spotifyResp = s
}

func GetSpotifyRaw() map[string]interface{} {
	return spotifyResp
}

func GetOrFetchAccessToken() (string, error) {
	tokenCache.mu.Lock()
	defer tokenCache.mu.Unlock()

	if tokenCache.accessToken != "" && time.Now().Before(tokenCache.expiresAt.Add(-10*time.Second)) {
		return tokenCache.accessToken, nil
	}

	freshToken, err := FetchSpotifyAccessToken()
	if err != nil {
		return "", err
	}

	tokenCache.accessToken = freshToken
	tokenCache.expiresAt = time.Now().Add(1 * time.Hour)

	return tokenCache.accessToken, nil
}

func FetchSpotifyAccessToken() (string, error) {
	clientID := strings.TrimSpace(os.Getenv("SPOTIFY_CLIENT_ID"))
	clientSecret := strings.TrimSpace(os.Getenv("SPOTIFY_CLIENT_SECRET"))
	refreshToken := strings.TrimSpace(os.Getenv("SPOTIFY_REFRESH_TOKEN"))

	if clientID == "" || clientSecret == "" || refreshToken == "" {
		return "", fmt.Errorf("missing spotify credentials in environment variables")
	}

	data := url.Values{}
	data.Set("grant_type", "refresh_token")
	data.Set("refresh_token", refreshToken)

	apiURL := "https://accounts.spotify.com/api/token"
	req, err := http.NewRequest("POST", apiURL, strings.NewReader(data.Encode()))
	if err != nil {
		return "", fmt.Errorf("failed to create request: %v", err)
	}

	authEncoded := base64.StdEncoding.EncodeToString([]byte(clientID + ":" + clientSecret))
	req.Header.Set("Authorization", "Basic "+authEncoded)
	req.Header.Set("Content-Type", "application/x-www-form-urlencoded")

	client := &http.Client{Timeout: 10 * time.Second}
	resp, err := client.Do(req)
	if err != nil {
		return "", fmt.Errorf("request to spotify failed: %v", err)
	}
	defer resp.Body.Close()

	if resp.StatusCode != http.StatusOK {
		var errBody map[string]interface{}
		json.NewDecoder(resp.Body).Decode(&errBody)
		return "", fmt.Errorf("spotify returned non-200 status: %s, details: %v", resp.Status, errBody)
	}

	var authResp SpotifyAuthResponse
	err = json.NewDecoder(resp.Body).Decode(&authResp)
	if err != nil {
		return "", fmt.Errorf("failed to decode spotify response: %v", err)
	}

	return authResp.AccessToken, nil
}

func RequestSpotify(spotifyURL string, m ...string) (map[string]any, error) {
	accessToken, err := GetOrFetchAccessToken()
	if err != nil {
		return nil, fmt.Errorf("fetch token: %w", err)
	}

	method := http.MethodGet
	if len(m) > 0 && m[0] != "" {
		method = strings.ToUpper(m[0])
	}

	req, err := http.NewRequest(method, spotifyURL, nil)
	if err != nil {
		return nil, fmt.Errorf("new request: %w", err)
	}

	req.Header.Set("Authorization", "Bearer "+accessToken)

	client := &http.Client{Timeout: 5 * time.Second}
	resp, err := client.Do(req)
	if err != nil {
		return nil, fmt.Errorf("do request: %w", err)
	}
	defer resp.Body.Close()

	if resp.StatusCode == http.StatusNoContent {
		return nil, nil
	}

	if resp.StatusCode != http.StatusOK {
		bodyBytes, _ := io.ReadAll(resp.Body)
		return nil, fmt.Errorf("spotify HTTP %d: %s", resp.StatusCode, string(bodyBytes))
	}

	var spotifyRaw map[string]any
	if err := json.NewDecoder(resp.Body).Decode(&spotifyRaw); err != nil {
		return nil, fmt.Errorf("decode json: %w", err)
	}

	return spotifyRaw, nil
}

func (controller GlobalController) GetPlaybackState(ctx *gin.Context) {
	playback_state, err := RequestSpotify(SPOTIFY_STATUS_URL)
	if err != nil {
		api.InternalServerErrorResponse(ctx, nil, err.Error())
		return
	}

	api.SuccessResponse(ctx, playback_state)
}

func (controller GlobalController) GetPlaybackWebsocketState(ctx *gin.Context) {
	api.SuccessResponse(ctx, spotifyResp)
}
