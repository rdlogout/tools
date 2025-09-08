import { Hono } from "hono";
import { cors } from "hono/cors";
import { ffmpegRouter } from "./ffmpeg";

const app = new Hono();

// Enable CORS
app.use("*", cors());

// Health check endpoint
app.get("/", (c) => {
	return c.json({ message: "Container API is running", status: "healthy" });
});
app.get("/api/test", async (c) => {
	return c.json({ message: "Container API is running", status: "healthy" });
});

// Mount ffmpeg routes
app.route("/", ffmpegRouter);
// Start server
const port = 8080;
console.log(`Server running on port ${port}`);

export default {
	port,
	fetch: app.fetch,
};
