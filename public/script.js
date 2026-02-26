// Global variables
let videoStream = null;
let audioStream = null;
let mediaRecorder = null;
let audioRecorder = null;
let recordedChunks = [];
let audioChunks = [];
let currentLocation = null;

// DOM Elements
const startVideoBtn = document.getElementById('startVideo');
const stopVideoBtn = document.getElementById('stopVideo');
const startRecordingBtn = document.getElementById('startRecording');
const stopRecordingBtn = document.getElementById('stopRecording');
const takePhotoBtn = document.getElementById('takePhoto');
const videoPreview = document.getElementById('videoPreview');
const videoStatus = document.getElementById('videoStatus');
const recordingInfo = document.getElementById('recordingInfo');

const photoCanvas = document.getElementById('photoCanvas');
const photoPreview = document.getElementById('photoPreview');
const photoSection = document.getElementById('photoSection');
const uploadPhotoBtn = document.getElementById('uploadPhoto');
const photoStatus = document.getElementById('photoStatus');

const startAudioBtn = document.getElementById('startAudio');
const stopAudioBtn = document.getElementById('stopAudio');
const audioPreview = document.getElementById('audioPreview');
const audioStatus = document.getElementById('audioStatus');

const getLocationBtn = document.getElementById('getLocation');
const sendLocationBtn = document.getElementById('sendLocation');
const locationDisplay = document.getElementById('locationDisplay');
const locationStatus = document.getElementById('locationStatus');

const uploadHistory = document.getElementById('uploadHistory');

// Video Capture Functions
startVideoBtn.addEventListener('click', async () => {
    try {
        videoStream = await navigator.mediaDevices.getUserMedia({
            video: { width: 1280, height: 720 },
            audio: false
        });
        
        videoPreview.srcObject = videoStream;
        
        startVideoBtn.disabled = true;
        stopVideoBtn.disabled = false;
        startRecordingBtn.disabled = false;
        takePhotoBtn.disabled = false;
        
        showStatus(videoStatus, 'Camera started successfully', 'success');
    } catch (error) {
        console.error('Error accessing camera:', error);
        showStatus(videoStatus, `Error: ${error.message}. Please grant camera permissions.`, 'error');
    }
});

stopVideoBtn.addEventListener('click', () => {
    if (videoStream) {
        videoStream.getTracks().forEach(track => track.stop());
        videoPreview.srcObject = null;
        
        startVideoBtn.disabled = false;
        stopVideoBtn.disabled = true;
        startRecordingBtn.disabled = true;
        takePhotoBtn.disabled = true;
        
        showStatus(videoStatus, 'Camera stopped', 'info');
    }
});

// Video Recording Functions
startRecordingBtn.addEventListener('click', async () => {
    try {
        // Get video with audio for recording
        const stream = await navigator.mediaDevices.getUserMedia({
            video: { width: 1280, height: 720 },
            audio: true
        });
        
        videoPreview.srcObject = stream;
        videoStream = stream;
        
        recordedChunks = [];
        
        const options = { mimeType: 'video/webm;codecs=vp9,opus' };
        if (!MediaRecorder.isTypeSupported(options.mimeType)) {
            options.mimeType = 'video/webm';
        }
        
        mediaRecorder = new MediaRecorder(stream, options);
        
        mediaRecorder.ondataavailable = (event) => {
            if (event.data.size > 0) {
                recordedChunks.push(event.data);
            }
        };
        
        mediaRecorder.onstop = async () => {
            const blob = new Blob(recordedChunks, { type: 'video/webm' });
            await uploadVideo(blob);
        };
        
        mediaRecorder.start();
        
        startRecordingBtn.disabled = true;
        stopRecordingBtn.disabled = false;
        takePhotoBtn.disabled = true;
        
        showStatus(videoStatus, '🔴 Recording in progress...', 'recording');
        showInfo(recordingInfo, 'Video is being recorded with audio');
    } catch (error) {
        console.error('Error starting recording:', error);
        showStatus(videoStatus, `Recording error: ${error.message}`, 'error');
    }
});

stopRecordingBtn.addEventListener('click', () => {
    if (mediaRecorder && mediaRecorder.state !== 'inactive') {
        mediaRecorder.stop();
        
        startRecordingBtn.disabled = false;
        stopRecordingBtn.disabled = true;
        takePhotoBtn.disabled = false;
        
        showStatus(videoStatus, 'Recording stopped. Processing...', 'info');
        hideInfo(recordingInfo);
    }
});

// Photo Capture Function
takePhotoBtn.addEventListener('click', () => {
    const context = photoCanvas.getContext('2d');
    photoCanvas.width = videoPreview.videoWidth;
    photoCanvas.height = videoPreview.videoHeight;
    
    context.drawImage(videoPreview, 0, 0, photoCanvas.width, photoCanvas.height);
    
    const photoDataUrl = photoCanvas.toDataURL('image/jpeg', 0.95);
    photoPreview.src = photoDataUrl;
    photoSection.style.display = 'block';
    
    showStatus(videoStatus, 'Photo captured! Scroll down to upload.', 'success');
});

uploadPhotoBtn.addEventListener('click', async () => {
    try {
        photoCanvas.toBlob(async (blob) => {
            await uploadPhoto(blob);
        }, 'image/jpeg', 0.95);
    } catch (error) {
        console.error('Error uploading photo:', error);
        showStatus(photoStatus, `Upload error: ${error.message}`, 'error');
    }
});

// Audio Recording Functions
startAudioBtn.addEventListener('click', async () => {
    try {
        audioStream = await navigator.mediaDevices.getUserMedia({ audio: true });
        
        audioChunks = [];
        audioRecorder = new MediaRecorder(audioStream);
        
        audioRecorder.ondataavailable = (event) => {
            if (event.data.size > 0) {
                audioChunks.push(event.data);
            }
        };
        
        audioRecorder.onstop = async () => {
            const blob = new Blob(audioChunks, { type: 'audio/webm' });
            audioPreview.src = URL.createObjectURL(blob);
            audioPreview.style.display = 'block';
            await uploadAudio(blob);
        };
        
        audioRecorder.start();
        
        startAudioBtn.disabled = true;
        stopAudioBtn.disabled = false;
        
        showStatus(audioStatus, '🎙️ Recording audio...', 'recording');
    } catch (error) {
        console.error('Error accessing microphone:', error);
        showStatus(audioStatus, `Error: ${error.message}. Please grant microphone permissions.`, 'error');
    }
});

stopAudioBtn.addEventListener('click', () => {
    if (audioRecorder && audioRecorder.state !== 'inactive') {
        audioRecorder.stop();
        
        if (audioStream) {
            audioStream.getTracks().forEach(track => track.stop());
        }
        
        startAudioBtn.disabled = false;
        stopAudioBtn.disabled = true;
        
        showStatus(audioStatus, 'Audio recording stopped. Processing...', 'info');
    }
});

// Location Functions
getLocationBtn.addEventListener('click', () => {
    if (!navigator.geolocation) {
        showStatus(locationStatus, 'Geolocation is not supported by your browser', 'error');
        return;
    }
    
    showStatus(locationStatus, 'Getting location...', 'info');
    
    navigator.geolocation.getCurrentPosition(
        (position) => {
            currentLocation = {
                latitude: position.coords.latitude,
                longitude: position.coords.longitude,
                accuracy: position.coords.accuracy,
                timestamp: new Date(position.timestamp).toLocaleString()
            };
            
            displayLocation(currentLocation);
            sendLocationBtn.disabled = false;
            showStatus(locationStatus, 'Location retrieved successfully!', 'success');
        },
        (error) => {
            let errorMessage = 'Error getting location: ';
            switch (error.code) {
                case error.PERMISSION_DENIED:
                    errorMessage += 'Permission denied. Please allow location access.';
                    break;
                case error.POSITION_UNAVAILABLE:
                    errorMessage += 'Location information unavailable.';
                    break;
                case error.TIMEOUT:
                    errorMessage += 'Request timeout.';
                    break;
                default:
                    errorMessage += 'Unknown error.';
            }
            showStatus(locationStatus, errorMessage, 'error');
        },
        {
            enableHighAccuracy: true,
            timeout: 10000,
            maximumAge: 0
        }
    );
});

sendLocationBtn.addEventListener('click', async () => {
    if (!currentLocation) {
        showStatus(locationStatus, 'No location data available', 'error');
        return;
    }
    
    try {
        const response = await fetch('/location', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(currentLocation)
        });
        
        const result = await response.json();
        
        if (result.success) {
            showStatus(locationStatus, 'Location sent to server successfully!', 'success');
            addToUploadHistory('Location Data', 'N/A', currentLocation.timestamp);
        } else {
            showStatus(locationStatus, 'Error sending location to server', 'error');
        }
    } catch (error) {
        console.error('Error sending location:', error);
        showStatus(locationStatus, `Error: ${error.message}`, 'error');
    }
});

// Upload Functions
async function uploadVideo(blob) {
    const formData = new FormData();
    formData.append('video', blob, 'recording.webm');
    
    try {
        showStatus(videoStatus, 'Uploading video...', 'info');
        
        const response = await fetch('/upload/video', {
            method: 'POST',
            body: formData
        });
        
        const result = await response.json();
        
        if (result.success) {
            showStatus(videoStatus, `Video uploaded successfully! (${formatBytes(result.size)})`, 'success');
            addToUploadHistory('Video Recording', formatBytes(result.size), new Date().toLocaleString());
        } else {
            showStatus(videoStatus, 'Error uploading video', 'error');
        }
    } catch (error) {
        console.error('Error uploading video:', error);
        showStatus(videoStatus, `Upload error: ${error.message}`, 'error');
    }
}

async function uploadPhoto(blob) {
    const formData = new FormData();
    formData.append('photo', blob, 'photo.jpg');
    
    try {
        showStatus(photoStatus, 'Uploading photo...', 'info');
        
        const response = await fetch('/upload/photo', {
            method: 'POST',
            body: formData
        });
        
        const result = await response.json();
        
        if (result.success) {
            showStatus(photoStatus, `Photo uploaded successfully! (${formatBytes(result.size)})`, 'success');
            addToUploadHistory('Photo', formatBytes(result.size), new Date().toLocaleString());
        } else {
            showStatus(photoStatus, 'Error uploading photo', 'error');
        }
    } catch (error) {
        console.error('Error uploading photo:', error);
        showStatus(photoStatus, `Upload error: ${error.message}`, 'error');
    }
}

async function uploadAudio(blob) {
    const formData = new FormData();
    formData.append('audio', blob, 'audio.webm');
    
    try {
        showStatus(audioStatus, 'Uploading audio...', 'info');
        
        const response = await fetch('/upload/audio', {
            method: 'POST',
            body: formData
        });
        
        const result = await response.json();
        
        if (result.success) {
            showStatus(audioStatus, `Audio uploaded successfully! (${formatBytes(result.size)})`, 'success');
            addToUploadHistory('Audio Recording', formatBytes(result.size), new Date().toLocaleString());
        } else {
            showStatus(audioStatus, 'Error uploading audio', 'error');
        }
    } catch (error) {
        console.error('Error uploading audio:', error);
        showStatus(audioStatus, `Upload error: ${error.message}`, 'error');
    }
}

// Helper Functions
function showStatus(element, message, type) {
    element.textContent = message;
    element.className = `status ${type}`;
}

function showInfo(element, message) {
    element.textContent = message;
    element.classList.add('show');
}

function hideInfo(element) {
    element.classList.remove('show');
}

function displayLocation(location) {
    locationDisplay.innerHTML = `
        <h3>📍 Current Location</h3>
        <div class="location-item">
            <span class="location-label">Latitude:</span>
            <span class="location-value">${location.latitude.toFixed(6)}</span>
        </div>
        <div class="location-item">
            <span class="location-label">Longitude:</span>
            <span class="location-value">${location.longitude.toFixed(6)}</span>
        </div>
        <div class="location-item">
            <span class="location-label">Accuracy:</span>
            <span class="location-value">${location.accuracy.toFixed(2)} meters</span>
        </div>
        <div class="location-item">
            <span class="location-label">Timestamp:</span>
            <span class="location-value">${location.timestamp}</span>
        </div>
    `;
    locationDisplay.classList.add('show');
}

function addToUploadHistory(type, size, timestamp) {
    const historyItem = document.createElement('div');
    historyItem.className = 'upload-item';
    historyItem.innerHTML = `
        <h4>✅ ${type}</h4>
        <p><strong>Size:</strong> ${size}</p>
        <p class="timestamp">Uploaded: ${timestamp}</p>
    `;
    uploadHistory.insertBefore(historyItem, uploadHistory.firstChild);
}

function formatBytes(bytes) {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return Math.round((bytes / Math.pow(k, i)) * 100) / 100 + ' ' + sizes[i];
}

// Cleanup on page unload
window.addEventListener('beforeunload', () => {
    if (videoStream) {
        videoStream.getTracks().forEach(track => track.stop());
    }
    if (audioStream) {
        audioStream.getTracks().forEach(track => track.stop());
    }
});

// Initial message
uploadHistory.innerHTML = '<p style="text-align: center; color: #999;">No uploads yet. Start capturing media!</p>';
