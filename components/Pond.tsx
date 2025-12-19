import React, { useEffect, useRef } from 'react';
import { PondItem } from '../types';

interface PondProps {
  items: HTMLImageElement[];
}

// Physics Constants
const POND_DIAMETER = 1500;
const POND_RADIUS = POND_DIAMETER / 2;
const ITEM_RADIUS = 120; // Radius of the floating photos

const Pond: React.FC<PondProps> = ({ items }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const physicsState = useRef<PondItem[]>([]);
  const requestRef = useRef<number | null>(null);

  // Sync props to physics state
  useEffect(() => {
    // Check for new items to add
    items.forEach((img, index) => {
      const exists = physicsState.current.find(p => p.id === (img as any)._id);
      if (!exists) {
        // Spawn in center with random slow velocity
        const angle = Math.random() * Math.PI * 2;
        const speed = 0.5 + Math.random() * 1.5;
        
        // Tag image with an ID if not present
        if (!(img as any)._id) (img as any)._id = `img_${Date.now()}_${index}`;

        physicsState.current.push({
          id: (img as any)._id,
          image: img,
          x: 0, // Relative to center (0,0)
          y: 0,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          radius: ITEM_RADIUS
        });
      }
    });

    // Remove items that are no longer in props (handling clear)
    if (items.length === 0) {
      physicsState.current = [];
    } else {
        // Filter out stale ones
        const currentIds = items.map(i => (i as any)._id);
        physicsState.current = physicsState.current.filter(p => currentIds.includes(p.id));
    }
  }, [items]);

  const updatePhysics = () => {
    const balls = physicsState.current;
    
    for (let i = 0; i < balls.length; i++) {
      const ball = balls[i];

      // 1. Move
      ball.x += ball.vx;
      ball.y += ball.vy;

      // 2. Boundary Collision (Circle Container)
      const distFromCenter = Math.sqrt(ball.x * ball.x + ball.y * ball.y);
      const maxDist = POND_RADIUS - ball.radius;

      if (distFromCenter > maxDist) {
        // Normal vector at collision point
        const nx = ball.x / distFromCenter;
        const ny = ball.y / distFromCenter;

        // Reflect velocity vector: v' = v - 2(v.n)n
        const dot = ball.vx * nx + ball.vy * ny;
        ball.vx = ball.vx - 2 * dot * nx;
        ball.vy = ball.vy - 2 * dot * ny;

        // Push back inside
        ball.x = nx * maxDist;
        ball.y = ny * maxDist;
      }

      // 3. Ball to Ball Collision
      for (let j = i + 1; j < balls.length; j++) {
        const other = balls[j];
        const dx = other.x - ball.x;
        const dy = other.y - ball.y;
        const distance = Math.sqrt(dx * dx + dy * dy);
        const minDist = ball.radius + other.radius;

        if (distance < minDist) {
          // Collision detected
          // Normal vector
          const nx = dx / distance;
          const ny = dy / distance;

          // Relative velocity
          const dvx = ball.vx - other.vx;
          const dvy = ball.vy - other.vy;
          const dot = dvx * nx + dvy * ny;

          if (dot > 0) {
            // Balls are moving towards each other
            // Simple elastic collision for equal mass
            const impulseX = nx * dot;
            const impulseY = ny * dot;

            ball.vx -= impulseX;
            ball.vy -= impulseY;
            other.vx += impulseX;
            other.vy += impulseY;

            // Separate balls to prevent sticking
            const overlap = minDist - distance;
            const separationX = nx * overlap * 0.5;
            const separationY = ny * overlap * 0.5;
            ball.x -= separationX;
            ball.y -= separationY;
            other.x += separationX;
            other.y += separationY;
          }
        }
      }
    }
  };

  const draw = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Clear
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // Draw Background (Black Pond)
    // We draw a large black circle
    ctx.fillStyle = '#000000';
    ctx.beginPath();
    ctx.arc(canvas.width / 2, canvas.height / 2, POND_RADIUS, 0, Math.PI * 2);
    ctx.fill();

    // Draw Items
    ctx.save();
    // Translate to center so (0,0) is the middle of the pond
    ctx.translate(canvas.width / 2, canvas.height / 2);

    physicsState.current.forEach(ball => {
      ctx.save();
      ctx.beginPath();
      ctx.arc(ball.x, ball.y, ball.radius, 0, Math.PI * 2);
      ctx.clip();
      // Draw image centered at x,y
      try {
        ctx.drawImage(
            ball.image, 
            ball.x - ball.radius, 
            ball.y - ball.radius, 
            ball.radius * 2, 
            ball.radius * 2
        );
      } catch (e) {
          // Image might not be loaded yet
      }
      ctx.restore();
    });

    ctx.restore();
  };

  const loop = () => {
    updatePhysics();
    draw();
    requestRef.current = requestAnimationFrame(loop);
  };

  useEffect(() => {
    requestRef.current = requestAnimationFrame(loop);
    return () => {
      if (requestRef.current) cancelAnimationFrame(requestRef.current);
    };
  }, []);

  return (
    <div className="relative rounded-full overflow-hidden shadow-2xl border-4 border-gray-800" style={{ width: POND_DIAMETER, height: POND_DIAMETER, backgroundColor: 'black' }}>
        <canvas
            ref={canvasRef}
            width={POND_DIAMETER}
            height={POND_DIAMETER}
            className="w-full h-full block"
        />
    </div>
  );
};

export default Pond;