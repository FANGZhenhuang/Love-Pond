// Simple distance function
const distance = (p1: { x: number; y: number }, p2: { x: number; y: number }) => {
  return Math.sqrt(Math.pow(p1.x - p2.x, 2) + Math.pow(p1.y - p2.y, 2));
};

// Check if landmarks form a "Two Hand Heart" or "Finger Heart"
export const isHeartGesture = (landmarks: any[]): boolean => {
  if (!landmarks || landmarks.length === 0) return false;

  // We need to convert normalized coordinates to aspect ratio agnostic roughly
  // But strictly speaking, we check relative proximity.

  // MediaPipe Hand Landmarks:
  // 4 = Thumb Tip
  // 8 = Index Finger Tip
  
  // CASE 1: Two hands detected
  if (landmarks.length === 2) {
    const hand1 = landmarks[0];
    const hand2 = landmarks[1];

    // Check if Index tips (8) are touching
    const indexDist = distance(hand1[8], hand2[8]);
    
    // Check if Thumb tips (4) are touching
    const thumbDist = distance(hand1[4], hand2[4]);

    // Thresholds (normalized coordinates, usually 0.0 to 1.0)
    // 0.05 is roughly 5% of screen width closeness
    const isTipsTouching = indexDist < 0.1 && thumbDist < 0.1;

    // Check if hands are generally upright to avoid false positives from random crossing
    const isUpright = hand1[8].y < hand1[5].y && hand2[8].y < hand2[5].y;

    return isTipsTouching && isUpright;
  }

  // CASE 2: Single hand "Finger Heart" (Thumb and Index crossed)
  if (landmarks.length === 1) {
    const hand = landmarks[0];
    // Thumb tip (4) close to Index tip (8)
    const tipDist = distance(hand[4], hand[8]);
    
    // Check if other fingers are curled (tips below PIP joints) logic omitted for simplicity,
    // relying purely on tip proximity for 'pinch' style heart.
    // However, specifically for "Heart", usually user uses two hands in this context.
    
    // Let's stick to strict Two-Hand heart for the installation as specifically requested "Move body/turn around"
    // usually implies big gestures.
    return false;
  }

  return false;
};