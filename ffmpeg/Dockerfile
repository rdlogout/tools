FROM oven/bun:latest

WORKDIR /app

# Install FFmpeg
RUN apt-get update && apt-get install -y ffmpeg && rm -rf /var/lib/apt/lists/*

# Copy pre-built dist folder
COPY dist ./dist

# Expose port
EXPOSE 8080

# Start the application from pre-built dist
CMD ["bun", "run", "dist/index.js"]