import { Hono } from "hono";

export const ffmpegRouter = new Hono();

// Helper function to execute ffmpeg commands using Bun.spawn
const executeFFmpeg = async (args: string[]): Promise<{ stdout: string; stderr: string }> => {
	const proc = Bun.spawn(["ffmpeg", ...args], {
		stdout: "pipe",
		stderr: "pipe",
	});

	const [stdout, stderr] = await Promise.all([new Response(proc.stdout).text(), new Response(proc.stderr).text()]);

	await proc.exited;

	if (proc.exitCode !== 0) {
		throw new Error(`FFmpeg process exited with code ${proc.exitCode}: ${stderr}`);
	}

	return { stdout, stderr };
};

// Get audio/video duration
ffmpegRouter.post("/duration", async (c) => {
	try {
		const formData = await c.req.formData();
		const file = formData.get("file");

		if (!file || !(file instanceof File)) {
			return c.json({ success: false, error: "No valid file provided" }, 400);
		}

		const fileExtension = file.name.split(".").pop() || "tmp";
		const inputFile = `/tmp/input_${Date.now()}.${fileExtension}`;

		// Save uploaded file
		const buffer = await file.arrayBuffer();
		await Bun.write(inputFile, new Uint8Array(buffer));

		const args = ["-i", inputFile, "-f", "null", "-"];
		const result = await executeFFmpeg(args);

		// Parse duration from stderr - more flexible regex for both audio and video
		// Matches formats like: Duration: 00:03:45.67, Duration: 0:03:45.67, Duration: 03:45.67
		const durationMatch = result.stderr.match(/Duration: (\d{1,2}:)??(\d{1,2}):(\d{1,2}(?:\.\d{1,3})??)/);
		let duration = 0;
		if (durationMatch) {
			// Extract the full duration string and parse it
			const durationStr = result.stderr.match(/Duration: ([\d:.]+)/)?.[1];
			if (durationStr) {
				const parts = durationStr.split(":");
				if (parts.length === 3) {
					// HH:MM:SS.ms format
					duration = parseInt(parts[0]) * 3600 + parseInt(parts[1]) * 60 + parseFloat(parts[2]);
				} else if (parts.length === 2) {
					// MM:SS.ms format
					duration = parseInt(parts[0]) * 60 + parseFloat(parts[1]);
				}
			}
		}

		// Clean up input file
		await Bun.file(inputFile).delete();

		return c.json({
			success: true,
			message: "Media duration retrieved successfully",
			duration: duration,
		});
	} catch (error) {
		return c.json(
			{
				success: false,
				error: error instanceof Error ? error.message : "Unknown error",
			},
			500
		);
	}
});

// Generate thumbnail from image or video
ffmpegRouter.post("/thumbnail", async (c) => {
	try {
		const formData = await c.req.formData();
		const file = formData.get("file");
		const width = formData.get("width") || "180";
		const height = formData.get("height") || "180";

		if (!file || !(file instanceof File)) {
			return c.json({ success: false, error: "No valid file provided" }, 400);
		}

		const fileExtension = file.name.split(".").pop() || "tmp";
		const inputFile = `/tmp/input_${Date.now()}.${fileExtension}`;
		const outputFile = `/tmp/thumbnail_${Date.now()}.jpg`;

		// Save uploaded file
		const buffer = await file.arrayBuffer();
		await Bun.write(inputFile, new Uint8Array(buffer));

		// FFmpeg args for thumbnail generation
		// For videos: extract frame at 1 second, for images: just resize
		const args = [
			"-i", inputFile,
			"-vf", `scale=${width}:${height}`,
			"-vframes", "1", // Only one frame for videos
			"-q:v", "2", // High quality
			"-y", // Overwrite output file
			outputFile
		];

		await executeFFmpeg(args);

		// Read the generated thumbnail
		const thumbnailBuffer = await Bun.file(outputFile).arrayBuffer();

		// Clean up temporary files
		await Bun.file(inputFile).delete();
		await Bun.file(outputFile).delete();

		// Return the thumbnail as image response
		return new Response(thumbnailBuffer, {
			headers: {
				"Content-Type": "image/jpeg",
				"Content-Length": thumbnailBuffer.byteLength.toString(),
			},
		});
	} catch (error) {
		return c.json(
			{
				success: false,
				error: error instanceof Error ? error.message : "Unknown error",
			},
			500
		);
	}
});
export default ffmpegRouter;
