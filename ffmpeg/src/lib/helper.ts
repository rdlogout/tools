export async function safeWrapper<T>(fn: () => Promise<T>): Promise<[Error | null, T | null]> {
	try {
		const data = await fn();
		return [null, data];
	} catch (error) {
		return [error as Error, null];
	}
}

export function getActualValue(value: any) {
	if (value === null || value === undefined || value === "" || value === "null" || value === "undefined" || value?.toLowerCase() === "null") return null;
	else return value;
}

type MediaType = "image" | "audio" | "video" | "unknown";

// Alternative version with more comprehensive checking
export function getMediaTypeExtensive(contentType: string): MediaType {
	const normalizedContentType = contentType.toLowerCase().trim();

	// Remove parameters (everything after semicolon)
	const baseContentType = normalizedContentType.split(";")[0].trim();

	// Image types
	const imageTypes = ["image/jpeg", "image/jpg", "image/png", "image/gif", "image/webp", "image/svg+xml", "image/bmp", "image/tiff", "image/ico", "image/heic", "image/heif", "image/avif"];

	// Audio types
	const audioTypes = [
		"audio/mpeg",
		"audio/mp3",
		"audio/wav",
		"audio/ogg",
		"audio/aac",
		"audio/flac",
		"audio/m4a",
		"audio/wma",
		"audio/opus",
		"audio/webm",
		"audio/x-ms-wma",
		"audio/x-wav",
		"audio/vnd.wave",
	];

	// Video types
	const videoTypes = [
		"video/mp4",
		"video/mpeg",
		"video/quicktime",
		"video/x-msvideo",
		"video/x-ms-wmv",
		"video/webm",
		"video/ogg",
		"video/3gpp",
		"video/x-flv",
		"video/x-matroska",
		"video/h264",
		"video/h265",
	];

	if (baseContentType.startsWith("image/") || imageTypes.includes(baseContentType)) {
		return "image";
	}

	if (baseContentType.startsWith("audio/") || audioTypes.includes(baseContentType)) {
		return "audio";
	}

	if (baseContentType.startsWith("video/") || videoTypes.includes(baseContentType)) {
		return "video";
	}

	// Handle application types
	const applicationMediaTypes: Record<string, MediaType> = {
		"application/ogg": "audio",
		"application/x-mpegurl": "video",
		"application/vnd.apple.mpegurl": "video",
		"application/dash+xml": "video",
		"application/x-shockwave-flash": "video",
	};

	if (baseContentType in applicationMediaTypes) {
		return applicationMediaTypes[baseContentType];
	}

	return "unknown";
}
