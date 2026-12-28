export const IMAGE_TYPES = new Set([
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
]);

export const VIDEO_TYPES = new Set([
    'video/mp4',
    'video/webm',
    'video/ogg',
    'video/quicktime', // .mov
    'video/x-matroska', // .mkv
    'video/x-msvideo', // .avi
    'video/x-ms-wmv',
    'video/3gpp'
]);

export const AUDIO_TYPES = new Set([
    'audio/mpeg', // .mp3
    'audio/ogg',
    'audio/wav',
    'audio/x-wav',
    'audio/flac',
    'audio/aac',
    'audio/mp4', // .m4a
    'audio/webm',
    'audio/opus'
]);

export const DOCUMENT_TYPES = new Set([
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
]);

export const TEXT_AND_CODE_TYPES = new Set([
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
]);

export const ARCHIVE_TYPES = new Set([
    'application/zip',
    'application/x-tar',
    'application/gzip',
    'application/x-7z-compressed',
    'application/x-rar-compressed',
    'application/zstd'
]);

export const FONT_TYPES = new Set([
    'font/ttf',
    'font/otf',
    'font/woff',
    'font/woff2'
]);

export const BINARY_DATA_TYPES = new Set([
    'application/octet-stream',
    'application/wasm',
    'application/vnd.sqlite3'
]);

export const ALL_KNOWN_MIME_TYPES = new Set([
    ...IMAGE_TYPES,
    ...VIDEO_TYPES,
    ...AUDIO_TYPES,
    ...DOCUMENT_TYPES,
    ...TEXT_AND_CODE_TYPES,
    ...ARCHIVE_TYPES,
    ...FONT_TYPES,
    ...BINARY_DATA_TYPES
]);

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
