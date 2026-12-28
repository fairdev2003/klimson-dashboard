export const IMAGE_TYPE_LIST = [
    'image/png',
    'image/jpeg',
    'image/webp',
    'image/gif',
    'image/avif',
    'image/svg+xml',
    'image/bmp',
    'image/tiff',
    'image/heic',
    'image/heif',
    'image/x-icon',
    'image/jxl'
] as const;

const VIDEO_TYPE_LIST = [
    'video/mp4',
    'video/webm',
    'video/ogg',
    'video/quicktime', // .mov
    'video/x-matroska', // .mkv
    'video/x-msvideo', // .avi
    'video/x-ms-wmv',
    'video/3gpp'
] as const;

const AUDIO_TYPE_LIST = [
    'audio/mpeg', // .mp3
    'audio/ogg',
    'audio/wav',
    'audio/x-wav',
    'audio/flac',
    'audio/aac',
    'audio/mp4', // .m4a
    'audio/webm',
    'audio/opus'
] as const;

const DOCUMENT_TYPE_LIST = [
    'application/pdf',
    'application/msword',
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document', // .docx
    'application/vnd.ms-excel',
    'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet', // .xlsx
    'application/vnd.ms-powerpoint',
    'application/vnd.openxmlformats-officedocument.presentationml.presentation', // .pptx
    'application/vnd.oasis.opendocument.text', // .odt
    'application/vnd.oasis.opendocument.spreadsheet', // .ods
    'application/rtf'
] as const;

const TEXT_AND_CODE_TYPE_LIST = [
    'text/plain',
    'text/markdown',
    'text/csv',
    'text/tab-separated-values',
    'text/html',
    'text/css',
    'text/javascript',
    'application/javascript',
    'application/typescript',
    'application/json',
    'application/xml',
    'text/xml',
    'application/yaml',
    'text/yaml',
    'application/x-sh',
    'application/sql'
] as const;

export const ARCHIVE_TYPE_LIST = [
    'application/zip',
    'application/x-tar',
    'application/gzip',
    'application/x-7z-compressed',
    'application/x-rar-compressed',
    'application/zstd'
] as const;

export const FONT_TYPE_LIST = [
    'font/ttf',
    'font/otf',
    'font/woff',
    'font/woff2'
] as const;

export const BINARY_DATA_TYPE_LIST = [
    'application/octet-stream',
    'application/wasm',
    'application/vnd.sqlite3'
] as const;

// Sety (zostawione jako Set<string>, żeby .has(string) działało bez rzutowania)
export const IMAGE_TYPES = new Set<string>(IMAGE_TYPE_LIST);
export const VIDEO_TYPES = new Set<string>(VIDEO_TYPE_LIST);
export const AUDIO_TYPES = new Set<string>(AUDIO_TYPE_LIST);
export const DOCUMENT_TYPES = new Set<string>(DOCUMENT_TYPE_LIST);
export const TEXT_AND_CODE_TYPES = new Set<string>(TEXT_AND_CODE_TYPE_LIST);
export const ARCHIVE_TYPES = new Set<string>(ARCHIVE_TYPE_LIST);
export const FONT_TYPES = new Set<string>(FONT_TYPE_LIST);
export const BINARY_DATA_TYPES = new Set<string>(BINARY_DATA_TYPE_LIST);

export const ALL_KNOWN_MIME_TYPES = new Set<string>([
    ...IMAGE_TYPE_LIST,
    ...VIDEO_TYPE_LIST,
    ...AUDIO_TYPE_LIST,
    ...DOCUMENT_TYPE_LIST,
    ...TEXT_AND_CODE_TYPE_LIST,
    ...ARCHIVE_TYPE_LIST,
    ...FONT_TYPE_LIST,
    ...BINARY_DATA_TYPE_LIST
]);

// Typy per kategoria
export type ImageMimeType = (typeof IMAGE_TYPE_LIST)[number];
export type VideoMimeType = (typeof VIDEO_TYPE_LIST)[number];
export type AudioMimeType = (typeof AUDIO_TYPE_LIST)[number];
export type DocumentMimeType = (typeof DOCUMENT_TYPE_LIST)[number];
export type TextAndCodeMimeType = (typeof TEXT_AND_CODE_TYPE_LIST)[number];
export type ArchiveMimeType = (typeof ARCHIVE_TYPE_LIST)[number];
export type FontMimeType = (typeof FONT_TYPE_LIST)[number];
export type BinaryDataMimeType = (typeof BINARY_DATA_TYPE_LIST)[number];

// Główny typ zbierający WSZYSTKIE typy MIME ze wszystkich setów
export type KnownMimeType =
    | ImageMimeType
    | VideoMimeType
    | AudioMimeType
    | DocumentMimeType
    | TextAndCodeMimeType
    | ArchiveMimeType
    | FontMimeType
    | BinaryDataMimeType;

export type FileCategory =
    | 'image'
    | 'video'
    | 'audio'
    | 'document'
    | 'code'
    | 'archive'
    | 'font'
    | 'binary'
    | 'unknown';

export function getFileCategory(mimeType?: string | null): FileCategory {
    if (!mimeType) return 'unknown';
    const normalized = mimeType.split(';')[0].trim().toLowerCase();

    if (IMAGE_TYPES.has(normalized)) return 'image';
    if (VIDEO_TYPES.has(normalized)) return 'video';
    if (AUDIO_TYPES.has(normalized)) return 'audio';
    if (DOCUMENT_TYPES.has(normalized)) return 'document';
    if (TEXT_AND_CODE_TYPES.has(normalized)) return 'code';
    if (ARCHIVE_TYPES.has(normalized)) return 'archive';
    if (FONT_TYPES.has(normalized)) return 'font';
    if (BINARY_DATA_TYPES.has(normalized)) return 'binary';

    return 'unknown';
}
