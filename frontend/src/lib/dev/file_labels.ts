import { getFileCategory, type FileCategory } from "./file";

export const FILE_LABELS = {
    folder: 'Folder',
    'application/pdf': 'PDF File',
    'application/vnd.rar': 'RAR Archive',
    'application/x-rar-compressed': 'RAR Archive',
    'application/x-7z-compressed': '7z Archive',
    'application/zip': 'ZIP Archive',
    'application/x-tar': 'TAR Archive',
    'application/gzip': 'GZIP Archive',
    'application/zstd': 'Zstandard Archive',
    'image/png': 'PNG Image',
    'image/jpeg': 'JPEG Image',
    'image/webp': 'WebP Image',
    'image/gif': 'GIF File',
    'image/avif': 'AVIF Image',
    'image/svg+xml': 'SVG Vector',
    'image/bmp': 'BMP Image',
    'image/tiff': 'TIFF Image',
    'image/heic': 'HEIC Image',
    'image/heif': 'HEIF Image',
    'image/x-icon': 'Icon File',
    'image/jxl': 'JPEG XL Image',
    'video/mp4': 'MP4 Video',
    'video/webm': 'WebM Video',
    'video/quicktime': 'QuickTime Video',
    'video/x-matroska': 'MKV Video',
    'video/x-msvideo': 'AVI Video',
    'audio/mpeg': 'MP3 Audio',
    'audio/ogg': 'OGG Audio',
    'audio/wav': 'WAV Audio',
    'audio/flac': 'FLAC Audio',
    'application/json': 'JSON File',
    'text/markdown': 'Markdown File',
    'text/plain': 'Text File',
    'text/csv': 'CSV File',
    'application/typescript': 'TypeScript File',
    'text/javascript': 'JavaScript File',
    'application/javascript': 'JavaScript File',
    'text/html': 'HTML File',
    'text/css': 'CSS File',
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document': 'Word Document',
    'application/msword': 'Word Document',
    'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet': 'Excel Spreadsheet',
    'application/vnd.ms-excel': 'Excel Spreadsheet',
    'application/vnd.openxmlformats-officedocument.presentationml.presentation': 'PowerPoint Presentation'
} as const satisfies Record<string, string>;

export type FileLabelKey = keyof typeof FILE_LABELS;

const CATEGORY_LABELS: Record<FileCategory, string> = {
    image: 'Image',
    video: 'Video',
    audio: 'Audio',
    document: 'Document',
    code: 'Code / Text',
    archive: 'Archive',
    font: 'Font File',
    binary: 'Binary File',
    unknown: 'File'
};

export function getFileLabel(opts: {
    mimeType?: string | null;
    isFolder?: boolean;
    fileName?: string;
}): string {
    if (opts.isFolder) return FILE_LABELS.folder;

    const normalizedMime = opts.mimeType?.split(';')[0].trim().toLowerCase();
    if (normalizedMime && normalizedMime in FILE_LABELS) {
        return FILE_LABELS[normalizedMime as FileLabelKey];
    }

    if (opts.fileName) {
        const ext = opts.fileName.split('.').pop()?.toLowerCase();
        if (ext === 'go') return 'Go Source';
        if (ext === 'sfm') return 'SFM Script';
        if (ext === 'svelte') return 'Svelte Component';
        if (ext === 'rs') return 'Rust Source';
        if (ext === 'ts') return 'TypeScript File';
        if (ext === 'py') return 'Python Script';
        if (ext === 'toml') return 'TOML Config';
        if (ext === 'yaml' || ext === 'yml') return 'YAML Config';
    }

    return CATEGORY_LABELS[getFileCategory(normalizedMime)];
}
