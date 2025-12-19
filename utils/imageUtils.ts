// Generate a random red color
const getRandomRed = () => {
    // Hue: around 0 (Red) or 340-360
    // Saturation: 70-100%
    // Lightness: 40-70%
    const hue = Math.random() < 0.5 ? Math.random() * 10 : 350 + Math.random() * 10;
    const saturation = 70 + Math.random() * 30;
    const lightness = 40 + Math.random() * 30;
    return `hsl(${hue}, ${saturation}%, ${lightness}%)`;
};

export const processPhoto = (videoElement: HTMLVideoElement): Promise<HTMLImageElement> => {
  return new Promise((resolve) => {
    const canvas = document.createElement('canvas');
    const size = Math.min(videoElement.videoWidth, videoElement.videoHeight);
    
    // We want a high res crop
    canvas.width = 600; 
    canvas.height = 600;
    const ctx = canvas.getContext('2d');

    if (!ctx) return;

    // 1. Draw Random Red Circle Background (The border)
    ctx.fillStyle = getRandomRed();
    ctx.beginPath();
    ctx.arc(300, 300, 300, 0, Math.PI * 2);
    ctx.fill();

    // 2. Create the inner circle for the image (slightly smaller to leave colored border)
    const borderThickness = 20;
    const imageRadius = 300 - borderThickness;

    ctx.save();
    ctx.beginPath();
    ctx.arc(300, 300, imageRadius, 0, Math.PI * 2);
    ctx.clip();

    // 3. Draw the video frame centered and cropped
    // Calculate aspect ratio to center crop the video
    const videoAspect = videoElement.videoWidth / videoElement.videoHeight;
    let sWidth, sHeight, sx, sy;

    if (videoAspect > 1) {
        sHeight = videoElement.videoHeight;
        sWidth = sHeight;
        sx = (videoElement.videoWidth - sWidth) / 2;
        sy = 0;
    } else {
        sWidth = videoElement.videoWidth;
        sHeight = sWidth;
        sx = 0;
        sy = (videoElement.videoHeight - sHeight) / 2;
    }

    // Mirror the captured image to match the mirror view of the webcam
    ctx.translate(canvas.width, 0);
    ctx.scale(-1, 1);
    
    ctx.drawImage(videoElement, sx, sy, sWidth, sHeight, borderThickness, borderThickness, imageRadius * 2, imageRadius * 2);
    ctx.restore();

    // Convert to Image object
    const img = new Image();
    img.src = canvas.toDataURL('image/png');
    img.onload = () => resolve(img);
  });
};