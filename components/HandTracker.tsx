import React, { useEffect, useRef, useState } from 'react';
import { FilesetResolver, HandLandmarker } from '@mediapipe/tasks-vision';
import { HandInteraction } from '../types';

interface HandTrackerProps {
  onInteractionUpdate: (interaction: HandInteraction) => void;
}

const HandTracker: React.FC<HandTrackerProps> = ({ onInteractionUpdate }) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [permissionGranted, setPermissionGranted] = useState(false);
  const lastVideoTimeRef = useRef(-1);
  const requestRef = useRef<number>();
  const handLandmarkerRef = useRef<HandLandmarker | null>(null);

  useEffect(() => {
    const initHandLandmarker = async () => {
      const vision = await FilesetResolver.forVisionTasks(
        "https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.0/wasm"
      );
      handLandmarkerRef.current = await HandLandmarker.createFromOptions(vision, {
        baseOptions: {
          modelAssetPath: `https://storage.googleapis.com/mediapipe-models/hand_landmarker/hand_landmarker/float16/1/hand_landmarker.task`,
          delegate: "GPU"
        },
        runningMode: "VIDEO",
        numHands: 2
      });
      startWebcam();
    };

    initHandLandmarker();

    return () => {
      if (requestRef.current) cancelAnimationFrame(requestRef.current);
    };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const startWebcam = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: true });
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        videoRef.current.addEventListener('loadeddata', predictWebcam);
        setPermissionGranted(true);
      }
    } catch (err) {
      console.warn("Camera permission denied or error:", err);
      // Fallback interaction mode handled by parent via default props if active is false
    }
  };

  const predictWebcam = () => {
    if (!handLandmarkerRef.current || !videoRef.current) return;

    const video = videoRef.current;
    if (video.currentTime !== lastVideoTimeRef.current) {
      lastVideoTimeRef.current = video.currentTime;
      const startTimeMs = performance.now();
      const results = handLandmarkerRef.current.detectForVideo(video, startTimeMs);

      if (results.landmarks && results.landmarks.length > 0) {
        let scale = 1;
        let spread = 0;

        if (results.landmarks.length === 2) {
            // Two hands: Calculate distance between wrists
            const hand1Wrist = results.landmarks[0][0]; // Wrist is index 0
            const hand2Wrist = results.landmarks[1][0];
            
            const dist = Math.sqrt(
                Math.pow(hand1Wrist.x - hand2Wrist.x, 2) + 
                Math.pow(hand1Wrist.y - hand2Wrist.y, 2)
            );
            
            // Dist usually ranges 0.1 to 0.8
            // Map to scale 0.5 to 2.5
            scale = 0.5 + (dist * 3); 
            // Spread correlates to scale inversely or similarly? 
            // Let's make spread correlate to vertical distance
            spread = Math.abs(hand1Wrist.y - hand2Wrist.y) * 2;

        } else if (results.landmarks.length === 1) {
            // One hand: Pinch (Thumb Tip 4 to Index Tip 8)
            const thumb = results.landmarks[0][4];
            const index = results.landmarks[0][8];
            const dist = Math.sqrt(
                Math.pow(thumb.x - index.x, 2) + 
                Math.pow(thumb.y - index.y, 2)
            );
            // Pinch dist 0.02 (closed) to 0.2 (open)
            scale = 0.5 + (dist * 10); // 0.7 to 2.5
            spread = dist * 2;
        }

        onInteractionUpdate({ active: true, scale, spread });
      } else {
        // No hands detected, slowly return to default or maintain?
        // Let's set active false to let default drift take over or mouse
        onInteractionUpdate({ active: false, scale: 1, spread: 0 });
      }
    }

    requestRef.current = requestAnimationFrame(predictWebcam);
  };

  return (
    <div className="fixed bottom-4 left-4 z-50 opacity-80 hover:opacity-100 transition-opacity">
        <div className="relative w-32 h-24 bg-black/50 rounded-lg overflow-hidden border border-white/20">
            {!permissionGranted && (
                 <div className="absolute inset-0 flex items-center justify-center text-white text-xs text-center p-2">
                    Start Camera for Hand Control
                 </div>
            )}
            <video 
                ref={videoRef} 
                className={`w-full h-full object-cover transform scale-x-[-1] ${permissionGranted ? 'opacity-100' : 'opacity-0'}`} 
                autoPlay 
                playsInline 
                muted
            />
        </div>
    </div>
  );
};

export default HandTracker;