package models

type Storage struct {
	BaseModel

	// Name is the display name of the resource (defaults to the original filename).
	Name string `json:"name" gorm:"column:name;not null;comment:Resource display name"`

	// Description is an optional text note describing the resource.
	Description string `json:"description" gorm:"type:text;comment:Optional resource description"`

	// Filename is the actual file name stored on disk, including its extension (e.g., image.png).
	Filename string `json:"file_name" gorm:"index;not null;comment:Actual filename on disk including extension"`

	// Filetype is the MIME type or category of the resource (e.g., image/png, folder).
	Filetype string `json:"file_type" gorm:"size:50;comment:MIME type or resource category"`

	// Path is the relative directory path without the filename (e.g., /klimson.dev/images).
	Path string `json:"path" gorm:"comment:Relative directory path excluding filename"`

	// Public determines whether the resource is publicly accessible without authentication (defaults to false).
	Public bool `json:"public" gorm:"not null;default:false;comment:Whether the resource is publicly accessible"`

	// FileSize is the size of the file in bytes (0 for folders).
	FileSize int64 `json:"file_size" gorm:"column:file_size;comment:File size in bytes"`
}
