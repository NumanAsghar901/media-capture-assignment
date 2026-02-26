# Media Capture Web Application

A comprehensive web application demonstrating modern media capture capabilities using WebRTC, MediaRecorder, and Geolocation APIs. This educational project showcases video recording, audio capture, photo snapshots, and location tracking with a clean, modern interface.

## Features

### 📹 Video Capture
- Start/stop webcam with live preview
- Record video with audio using MediaRecorder API
- WebM format support with VP9 codec
- Automatic upload to server after recording
- High-quality 1280x720 resolution

### 📷 Photo Capture
- Take snapshots from video feed
- JPEG format with 95% quality
- Preview captured photos before upload
- Manual upload control

### 🎤 Audio Recording
- Capture audio through microphone
- WebM audio format
- Built-in audio player for playback
- Automatic upload after recording stops

### 📍 Location Services
- Get current GPS coordinates
- Display latitude, longitude, and accuracy
- Timestamp for location data
- Send location information to server

### 💾 File Management
- RESTful API endpoints for uploads
- Server-side file storage with Multer
- File type validation and security
- 50MB file size limit
- Upload history tracking

### 🎨 User Interface
- Modern, responsive design
- Color-coded status indicators
- Real-time recording status
- Upload history display
- Mobile-friendly layout

## Technologies Used

### Frontend
- **HTML5** - Structure and media elements
- **CSS3** - Modern styling with gradients and animations
- **JavaScript (ES6+)** - Media APIs and functionality
- **WebRTC API** - Camera and microphone access via `getUserMedia()`
- **MediaRecorder API** - Video and audio recording
- **Canvas API** - Photo capture from video stream
- **Geolocation API** - GPS coordinates
- **Fetch API** - Server communication

### Backend
- **Node.js** - JavaScript runtime
- **Express.js** - Web server framework
- **Multer** - Multipart form data and file uploads
- **CORS** - Cross-origin resource sharing

## Installation

### Prerequisites
- Node.js (v14 or higher)
- npm (comes with Node.js)
- Modern web browser with WebRTC support (Chrome, Firefox, Edge, Safari)

### Setup Steps

1. **Clone the repository**
   ```bash
   git clone https://github.com/NumanAsghar901/media-capture-assignment.git
   cd media-capture-assignment
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Start the server**
   ```bash
   npm start
   ```

4. **Access the application**
   - Open your browser and navigate to: `http://localhost:3000`
   - The application will be running on port 3000 by default

## Usage

### Video Recording
1. Click "Start Camera" to activate your webcam
2. Click "Start Recording" to begin recording video with audio
3. Click "Stop Recording" to end the recording
4. Video will automatically upload to the server
5. Click "Stop Camera" when finished

### Photo Capture
1. Start the camera first
2. Click "Take Photo" to capture a snapshot
3. Review the captured photo in the preview section
4. Click "Upload Photo" to save it to the server

### Audio Recording
1. Click "Start Audio Recording" to begin recording
2. Grant microphone permissions when prompted
3. Click "Stop Audio Recording" to finish
4. Audio will automatically upload and be available for playback

### Location Tracking
1. Click "Get Current Location"
2. Grant location permissions when prompted
3. View your coordinates and accuracy
4. Click "Send to Server" to save location data

## File Structure

```
media-capture-assignment/
├── public/
│   ├── index.html          # Main HTML interface
│   ├── style.css           # CSS styling
│   ├── script.js           # Frontend JavaScript
│   └── uploads/            # Stored media files (git-ignored)
├── server.js               # Express server and API
├── package.json            # Dependencies and scripts
├── .gitignore             # Git ignore rules
└── README.md              # This file
```

## API Endpoints

### POST /upload/video
Upload a video recording
- **Body**: FormData with 'video' field
- **Response**: JSON with success status, filename, size, and path

### POST /upload/audio
Upload an audio recording
- **Body**: FormData with 'audio' field
- **Response**: JSON with success status, filename, size, and path

### POST /upload/photo
Upload a photo
- **Body**: FormData with 'photo' field
- **Response**: JSON with success status, filename, size, and path

### POST /location
Save location data
- **Body**: JSON with latitude, longitude, accuracy, timestamp
- **Response**: JSON with success status and data confirmation

## Security Features

- File type validation (only video, audio, and image files)
- File size limits (50MB maximum)
- CORS enabled for cross-origin requests
- Error handling for permission denials
- User consent messaging
- Secure file storage with unique filenames

## Browser Compatibility

Requires a modern browser with support for:
- WebRTC (`getUserMedia`)
- MediaRecorder API
- Geolocation API
- ES6+ JavaScript
- HTML5 Canvas

**Recommended Browsers:**
- Google Chrome 60+
- Mozilla Firefox 55+
- Microsoft Edge 79+
- Safari 14+

## Permissions Required

The application will request the following permissions:
- 📹 **Camera** - For video capture and photos
- 🎤 **Microphone** - For audio recording
- 📍 **Location** - For GPS coordinates

You must grant these permissions for the respective features to work.

## Educational Purpose

This project demonstrates:
- Modern web APIs for media handling
- Client-server architecture
- File upload and storage
- Real-time media processing
- User permission management
- RESTful API design
- Responsive web design

## Troubleshooting

### Camera/Microphone not working
- Ensure you've granted permissions in your browser
- Check that no other application is using the camera/microphone
- Try refreshing the page
- Use HTTPS or localhost (required for getUserMedia)

### Files not uploading
- Check server console for errors
- Verify file size is under 50MB
- Ensure server is running
- Check network connectivity

### Location not available
- Grant location permissions when prompted
- Ensure location services are enabled on your device
- Try using HTTPS (some browsers require it)

## License

MIT License - Feel free to use this project for educational purposes.

## Author

Created as an educational project for Assignment 2 - Media Capture Web Application

## Acknowledgments

- WebRTC APIs documentation
- MDN Web Docs for media APIs
- Express.js and Multer documentation