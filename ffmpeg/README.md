# Container Service

A containerized service built with Bun runtime that provides FFmpeg operations through a REST API.

## Features

- **Video Format Conversion**: Convert between different video formats
- **Audio Extraction**: Extract audio tracks from video files
- **Video Resizing**: Resize videos to specified dimensions
- **Video Information**: Get detailed information about video files
- **Video Trimming**: Trim videos by specifying start time and duration

## API Endpoints

### Health Check
- `GET /` - Returns service status

### FFmpeg Operations
- `POST /ffmpeg/convert` - Convert video format
- `POST /ffmpeg/extract-audio` - Extract audio from video
- `POST /ffmpeg/resize` - Resize video dimensions
- `POST /ffmpeg/info` - Get video information
- `POST /ffmpeg/trim` - Trim video by time range

## Usage

### Development
```bash
bun install
bun run dev
```

### Production
```bash
docker build -t container-service .
docker run -p 3000:3000 container-service
```

## Requirements

- Bun runtime
- FFmpeg (for video processing)
- Docker (for containerization)

## Example Requests

### Convert Video
```bash
curl -X POST http://localhost:3000/ffmpeg/convert \
  -F "file=@input.mp4" \
  -F "outputFormat=webm" \
  -F "quality=23"
```

### Extract Audio
```bash
curl -X POST http://localhost:3000/ffmpeg/extract-audio \
  -F "file=@input.mp4" \
  -F "audioFormat=mp3"
```

### Resize Video
```bash
curl -X POST http://localhost:3000/ffmpeg/resize \
  -F "file=@input.mp4" \
  -F "width=1280" \
  -F "height=720" \
  -F "outputFormat=mp4"
```

### Get Video Info
```bash
curl -X POST http://localhost:3000/ffmpeg/info \
  -F "file=@input.mp4"
```

### Trim Video
```bash
curl -X POST http://localhost:3000/ffmpeg/trim \
  -F "file=@input.mp4" \
  -F "startTime=00:00:10" \
  -F "duration=00:00:30" \
  -F "outputFormat=mp4"
```