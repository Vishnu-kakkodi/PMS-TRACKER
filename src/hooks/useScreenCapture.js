import { useState, useEffect, useRef, useCallback } from 'react';

export function useScreenCapture({ isWorking, intervalSeconds = 60 }) {
  const [screenshots, setScreenshots] = useState([]);
  const [permissionDenied, setPermissionDenied] = useState(false);
  const streamRef = useRef(null);
  const videoRef = useRef(null);
  const intervalRef = useRef(null);

  const captureFrame = useCallback(() => {
    if (!videoRef.current || !streamRef.current) return;
    const video = videoRef.current;
    const canvas = document.createElement('canvas');
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    const ctx = canvas.getContext('2d');
    ctx.drawImage(video, 0, 0);
    const dataUrl = canvas.toDataURL('image/jpeg', 0.6);
    const timestamp = new Date().toLocaleTimeString();
    setScreenshots(prev => [...prev.slice(-19), { dataUrl, timestamp }]);
  }, []);

  const stopCapture = useCallback(() => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(t => t.stop());
      streamRef.current = null;
    }
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
  }, []);

  const startCapture = useCallback(async () => {
    try {
      const stream = await navigator.mediaDevices.getDisplayMedia({
        video: { cursor: 'always' },
        audio: false,
      });
      streamRef.current = stream;

      const video = document.createElement('video');
      video.srcObject = stream;
      video.autoplay = true;
      video.muted = true;
      videoRef.current = video;

      video.onloadedmetadata = () => {
        video.play();
        // First capture immediately
        setTimeout(captureFrame, 500);
        // Start interval after stream is ready
        intervalRef.current = setInterval(captureFrame, intervalSeconds * 1000);
      };

      stream.getVideoTracks()[0].onended = () => stopCapture();
    } catch (err) {
      setPermissionDenied(true);
    }
  }, [captureFrame, intervalSeconds, stopCapture]);

//   const startCapture = useCallback(async () => {
//   try {
//     // For Electron — use getUserMedia with desktop capturer source
//     const stream = await navigator.mediaDevices.getUserMedia({
//       audio: false,
//       video: {
//         mandatory: {
//           chromeMediaSource: 'desktop',
//         }
//       }
//     });

//     streamRef.current = stream;
//     const video = document.createElement('video');
//     video.srcObject = stream;
//     video.autoplay = true;
//     video.muted = true;
//     videoRef.current = video;

//     video.onloadedmetadata = () => {
//       video.play();
//       setTimeout(captureFrame, 500);
//       intervalRef.current = setInterval(captureFrame, intervalSeconds * 1000);
//     };

//     stream.getVideoTracks()[0].onended = () => stopCapture();
//   } catch (err) {
//     console.error('Capture error:', err);
//     setPermissionDenied(true);
//   }
// }, [captureFrame, intervalSeconds, stopCapture]);

  // Stop when work ends
  useEffect(() => {
    if (!isWorking) stopCapture();
    return () => stopCapture();
  }, [isWorking, stopCapture]);

  return { screenshots, permissionDenied, startCapture, stopCapture };
}