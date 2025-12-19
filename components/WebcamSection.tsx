import React, { useEffect, useRef, useState } from 'react';
import { FilesetResolver, HandLandmarker } from '@mediapipe/tasks-vision';
import { isHeartGesture } from '../utils/gestureUtils';
import { processPhoto } from '../utils/imageUtils';

interface WebcamSectionProps {
  onPhotoTaken: (img: HTMLImageElement) => void;
}

const WebcamSection: React.FC<WebcamSectionProps> = ({ onPhotoTaken }) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [isLoaded, setIsLoaded] = useState(false);
  const [gestureDetected, setGestureDetected] = useState(false);
  const [progress, setProgress] = useState(0);
  const lastVideoTimeRef = useRef(-1);
  const handLandmarkerRef = useRef<HandLandmarker | null>(null);
  const requestRef = useRef<number | null>(null);
  
  // Detection State
  const heartHoldStartRef = useRef<number | null>(null);

  // Initialize Camera
  useEffect(() => {
    const startCamera = async () => {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ 
            video: { width: 600, height: 600, facingMode: "user" } 
        });
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          videoRef.current.addEventListener('loadeddata', () => {
              setIsLoaded(true);
              startDetection();
          });
        }
      } catch (err) {
        console.error("Error accessing webcam:", err);
      }
    };

    // Initialize MediaPipe
    const setupVision = async () => {
      try {
        const vision = await FilesetResolver.forVisionTasks(
          "https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.9/wasm"
        );
        handLandmarkerRef.current = await HandLandmarker.createFromOptions(vision, {
          baseOptions: {
            modelAssetPath: `https://storage.googleapis.com/mediapipe-models/hand_landmarker/hand_landmarker/float16/1/hand_landmarker.task`,
            delegate: "GPU"
          },
          runningMode: "VIDEO",
          numHands: 2
        });
        startCamera();
      } catch (error) {
        console.error("Error initializing MediaPipe:", error);
      }
    };

    setupVision();

    return () => {
        if(requestRef.current) cancelAnimationFrame(requestRef.current);
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const startDetection = () => {
      const detectLoop = async () => {
        if (videoRef.current && handLandmarkerRef.current && !videoRef.current.paused) {
            let startTimeMs = performance.now();
            if (lastVideoTimeRef.current !== videoRef.current.currentTime) {
                lastVideoTimeRef.current = videoRef.current.currentTime;
                // Safely handle detection
                try {
                    const result = handLandmarkerRef.current.detectForVideo(videoRef.current, startTimeMs);
                
                    if (result.landmarks) {
                        const isHeart = isHeartGesture(result.landmarks);
                        setGestureDetected(isHeart);

                        if (isHeart) {
                            if (heartHoldStartRef.current === null) {
                                heartHoldStartRef.current = Date.now();
                            }
                            
                            const duration = Date.now() - heartHoldStartRef.current;
                            const p = Math.min(100, (duration / 800) * 100);
                            setProgress(p);

                            if (duration > 800) {
                                // Trigger Capture
                                heartHoldStartRef.current = null; // Reset immediately to prevent double trigger
                                setProgress(0);
                                setGestureDetected(false);
                                
                                // Visual Flash effect could go here
                                const photo = await processPhoto(videoRef.current);
                                onPhotoTaken(photo);
                            }
                        } else {
                            heartHoldStartRef.current = null;
                            setProgress(0);
                        }
                    }
                } catch (e) {
                    console.warn("Detection error", e);
                }
            }
        }
        requestRef.current = requestAnimationFrame(detectLoop);
      };
      detectLoop();
  };

  return (
    <div className="flex flex-col items-center gap-8">
      {/* Container for Video & Overlay */}
      <div className="relative w-[600px] h-[600px] bg-gray-900 rounded-3xl overflow-hidden border-4 border-gray-700 shadow-2xl">
        <video 
            ref={videoRef}
            autoPlay 
            playsInline
            muted
            className="w-full h-full object-cover scale-x-[-1]" // Fixed mirror effect
        />
        
        {/* Loading State */}
        {!isLoaded && (
            <div className="absolute inset-0 flex items-center justify-center text-white">
                Loading AI Vision...
            </div>
        )}

        {/* Heart Detection Feedback Overlay */}
        {gestureDetected && (
            <div className="absolute inset-0 pointer-events-none flex items-center justify-center">
                <div className="relative">
                     {/* Progress Ring or Heart Pulse */}
                     <div 
                        className="text-9xl text-red-500 animate-pulse drop-shadow-lg"
                        style={{ opacity: 0.5 + (progress / 200) }}
                    >
                        ❤️
                     </div>
                     <div className="absolute top-full left-1/2 -translate-x-1/2 mt-4 w-32 h-4 bg-gray-800 rounded-full overflow-hidden border border-white/20">
                        <div 
                            className="h-full bg-red-500 transition-all duration-75 ease-linear"
                            style={{ width: `${progress}%` }}
                        />
                     </div>
                </div>
            </div>
        )}
      </div>

      <div className="text-center space-y-3">
        <div className="text-9xl mb-3 drop-shadow-xl select-none">
            🫶🫶🏿🫶🏾🫶🏼🫶🏽🫶🏻
        </div>
        <h2 className="text-5xl font-bold text-white tracking-wide drop-shadow-lg">
            比心 1 秒，跳入池塘！
        </h2>
        <p className="text-2xl text-gray-400">
            按 <kbd className="bg-gray-800 px-3 py-1 rounded text-white font-mono">1</kbd> 清空池塘
        </p>
      </div>
    </div>
  );
};

export default WebcamSection;