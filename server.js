const express = require('express');
const multer = require('multer');
const cors = require('cors');
const path = require('path');
const fs = require('fs');

const app = express();
const PORT = process.env.PORT || 3000;

// Ensure uploads directory exists
const uploadsDir = path.join(__dirname, 'public', 'uploads');
if (!fs.existsSync(uploadsDir)) {
    fs.mkdirSync(uploadsDir, { recursive: true });
}

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.static('public'));

// Configure multer for file uploads
const storage = multer.diskStorage({
    destination: function (req, file, cb) {
        cb(null, uploadsDir);
    },
    filename: function (req, file, cb) {
        const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
        const ext = path.extname(file.originalname);
        cb(null, file.fieldname + '-' + uniqueSuffix + ext);
    }
});

// File filter for security
const fileFilter = (req, file, cb) => {
    const allowedTypes = ['video/webm', 'video/mp4', 'audio/webm', 'audio/wav', 'audio/mpeg', 'image/jpeg', 'image/png', 'image/webp'];
    if (allowedTypes.includes(file.mimetype)) {
        cb(null, true);
    } else {
        cb(new Error('Invalid file type. Only video, audio, and image files are allowed.'), false);
    }
};

const upload = multer({
    storage: storage,
    fileFilter: fileFilter,
    limits: {
        fileSize: 50 * 1024 * 1024 // 50MB limit
    }
});

// Routes
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

// Upload video endpoint
// Note: In production, add rate-limiting middleware to prevent abuse
app.post('/upload/video', upload.single('video'), (req, res) => {
    try {
        if (!req.file) {
            return res.status(400).json({ error: 'No video file uploaded' });
        }
        res.json({
            success: true,
            message: 'Video uploaded successfully',
            filename: req.file.filename,
            size: req.file.size,
            path: `/uploads/${req.file.filename}`
        });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Upload audio endpoint
// Note: In production, add rate-limiting middleware to prevent abuse
app.post('/upload/audio', upload.single('audio'), (req, res) => {
    try {
        if (!req.file) {
            return res.status(400).json({ error: 'No audio file uploaded' });
        }
        res.json({
            success: true,
            message: 'Audio uploaded successfully',
            filename: req.file.filename,
            size: req.file.size,
            path: `/uploads/${req.file.filename}`
        });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Upload photo endpoint
// Note: In production, add rate-limiting middleware to prevent abuse
app.post('/upload/photo', upload.single('photo'), (req, res) => {
    try {
        if (!req.file) {
            return res.status(400).json({ error: 'No photo file uploaded' });
        }
        res.json({
            success: true,
            message: 'Photo uploaded successfully',
            filename: req.file.filename,
            size: req.file.size,
            path: `/uploads/${req.file.filename}`
        });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Save location endpoint
// Note: In production, add rate-limiting middleware to prevent abuse
app.post('/location', (req, res) => {
    try {
        const { latitude, longitude, accuracy, timestamp } = req.body;
        
        if (!latitude || !longitude) {
            return res.status(400).json({ error: 'Latitude and longitude are required' });
        }

        // Log location data (in production, save to database)
        console.log('Location received:', { latitude, longitude, accuracy, timestamp });
        
        res.json({
            success: true,
            message: 'Location data received',
            data: { latitude, longitude, accuracy, timestamp }
        });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Error handling middleware
app.use((err, req, res, next) => {
    console.error(err.stack);
    res.status(500).json({ error: 'Something went wrong!' });
});

// Start server
app.listen(PORT, () => {
    console.log(`Server is running on http://localhost:${PORT}`);
    console.log(`Uploads directory: ${uploadsDir}`);
});
