import { getFileCategory, type FileCategory } from "./file";

export const FILE_TYPE_ICONS: Record<string, string> = {
	folder: 'ant-design:folder-filled',
	'application/pdf': 'bxs:file-pdf',
	'application/vnd.rar': 'ic:round-folder-zip',
	'application/x-rar-compressed': 'ic:round-folder-zip',
	'application/x-7z-compressed': 'ic:round-folder-zip',
	'application/zip': 'ic:round-folder-zip',
	'application/x-tar': 'ic:round-folder-zip',
	'application/gzip': 'ic:round-folder-zip',
	'application/zstd': 'ic:round-folder-zip',
	'application/json': 'vscode-icons:file-type-json',
	'text/markdown': 'vscode-icons:file-type-markdown',
	'application/typescript': 'vscode-icons:file-type-typescript',
	'text/javascript': 'vscode-icons:file-type-js',
	'application/javascript': 'vscode-icons:file-type-js',
	'text/html': 'vscode-icons:file-type-html',
	'text/css': 'vscode-icons:file-type-css',
	'application/vnd.openxmlformats-officedocument.wordprocessingml.document': 'vscode-icons:file-type-word',
	'application/msword': 'vscode-icons:file-type-word',
	'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet': 'vscode-icons:file-type-excel',
	'application/vnd.ms-excel': 'vscode-icons:file-type-excel'
};

export const CATEGORY_ICONS: Record<FileCategory, string> = {
	image: 'solar:gallery-bold',
	video: 'solar:videocamera-record-bold',
	audio: 'solar:music-note-2-bold',
	document: 'solar:document-text-bold',
	code: 'solar:code-file-bold',
	archive: 'ic:round-folder-zip',
	font: 'solar:text-bold',
	binary: 'solar:cpu-bolt-bold',
	unknown: 'solar:file-bold'
};

export function getFileIcon(opts: {
	mimeType?: string | null;
	isFolder?: boolean;
	fileName?: string;
}): string {
	if (opts.isFolder) return FILE_TYPE_ICONS.folder;

	const normalizedMime = opts.mimeType?.split(';')[0].trim().toLowerCase();
	if (normalizedMime && normalizedMime in FILE_TYPE_ICONS) {
		return FILE_TYPE_ICONS[normalizedMime];
	}

	if (opts.fileName) {
		const ext = opts.fileName.split('.').pop()?.toLowerCase();
		if (ext === 'go') return 'vscode-icons:file-type-go';
		if (ext === 'svelte') return 'vscode-icons:file-type-svelte';
		if (ext === 'sfm') return 'bi:disc-fill';
		if (ext === 'ts') return 'akar-icons:typescript-fill';
		if (ext === 'rs') return 'vscode-icons:file-type-rust';
		if (ext === 'py') return 'vscode-icons:file-type-python';
		if (ext === 'toml' || ext === 'yaml' || ext === 'yml') return 'solar:settings-bold';
	}

	const category = getFileCategory(normalizedMime);
	return CATEGORY_ICONS[category];
}
