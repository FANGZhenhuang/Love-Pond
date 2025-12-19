import React, { useEffect, useState, useRef } from 'react';
import WebcamSection from './components/WebcamSection';
import Pond from './components/Pond';

// The logical resolution requested
const DESIGN_WIDTH = 2560;
const DESIGN_HEIGHT = 1600;
const MAX_POND_ITEMS = 26;

export default function App() {
  const [scale, setScale] = useState(1);
  const [pondItems, setPondItems] = useState<HTMLImageElement[]>([]);
  const containerRef = useRef<HTMLDivElement>(null);

  // Handle Window Resize to Fit 2560x1600 design into viewport
  useEffect(() => {
    const handleResize = () => {
      const scaleX = window.innerWidth / DESIGN_WIDTH;
      const scaleY = window.innerHeight / DESIGN_HEIGHT;
      // Fit contain logic: preserve aspect ratio, show full stage
      const newScale = Math.min(scaleX, scaleY);
      setScale(newScale);
    };

    window.addEventListener('resize', handleResize);
    handleResize(); // Initial

    return () => window.removeEventListener('resize', handleResize);
  }, []);

  // Keyboard controls
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === '1') {
        setPondItems([]);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  const handleNewPhoto = (img: HTMLImageElement) => {
    setPondItems(prev => {
      const newItems = [...prev, img];
      if (newItems.length > MAX_POND_ITEMS) {
        // Remove the oldest (first elements) to keep only the last MAX_POND_ITEMS
        return newItems.slice(newItems.length - MAX_POND_ITEMS);
      }
      return newItems;
    });
  };

  return (
    <div className="fixed inset-0 w-screen h-screen bg-black flex items-center justify-center overflow-hidden">
        {/* Scaled Container - Added flex-shrink-0 to prevent layout collapse */}
        <div 
            ref={containerRef}
            style={{
                width: DESIGN_WIDTH,
                height: DESIGN_HEIGHT,
                transform: `scale(${scale})`,
            }}
            className="flex-shrink-0 origin-center relative bg-[#1a1a1a] shadow-2xl overflow-hidden"
        >
            {/* Background Texture/Gradient */}
            <div className="absolute inset-0 bg-gradient-to-br from-gray-900 to-black opacity-50 pointer-events-none" />

            {/* Top Title - Moved to left align with webcam area */}
            <div className="absolute top-24 left-[150px] w-[900px] text-left z-50 pointer-events-none">
                <h1 className="text-8xl font-black text-white tracking-widest drop-shadow-2xl leading-tight" style={{ textShadow: '0 4px 8px rgba(0,0,0,0.8)' }}>
                    镜头前找回“心” ❤️<br/>
                    转身让池塘充满“愛” 
                </h1>
            </div>

            {/* Content Layer */}
            <div className="relative w-full h-full">
                
                {/* Left Side: Webcam (Small) - Absolute positioning */}
                <div className="absolute top-[60%] -translate-y-1/2 left-[150px] z-40">
                     <WebcamSection onPhotoTaken={handleNewPhoto} />
                </div>

                {/* Right Side: Pond (Big) - Absolute positioning */}
                <div className="absolute top-1/2 -translate-y-1/2 right-[50px] z-10">
                    <Pond items={pondItems} />
                </div>
            </div>
        </div>
    </div>
  );
}