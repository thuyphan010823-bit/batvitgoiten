import React, { useEffect, useRef } from 'react';

interface ConfettiBurstProps {
  active: boolean;
  burstKey: number;
}

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  color: string;
  rotation: number;
  vRot: number;
  shape: 'rect' | 'circle' | 'star';
  alpha: number;
  gravity: number;
}

const COLORS = [
  '#FACC15',
  '#FB7185',
  '#38BDF8',
  '#4ADE80',
  '#F97316',
  '#A78BFA',
  '#FEF08A',
];

function drawStar(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  spikes: number,
  outerR: number,
  innerR: number
) {
  let rot = (Math.PI / 2) * 3;
  const step = Math.PI / spikes;
  ctx.beginPath();
  ctx.moveTo(cx, cy - outerR);
  for (let i = 0; i < spikes; i++) {
    ctx.lineTo(cx + Math.cos(rot) * outerR, cy + Math.sin(rot) * outerR);
    rot += step;
    ctx.lineTo(cx + Math.cos(rot) * innerR, cy + Math.sin(rot) * innerR);
    rot += step;
  }
  ctx.lineTo(cx, cy - outerR);
  ctx.closePath();
  ctx.fill();
}

export const ConfettiBurst: React.FC<ConfettiBurstProps> = ({ active, burstKey }) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    if (!active) return;
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const resize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    resize();
    window.addEventListener('resize', resize);

    const particles: Particle[] = [];
    const total = 110;
    const origins = [
      { x: canvas.width * 0.28, y: canvas.height * 0.38 },
      { x: canvas.width * 0.72, y: canvas.height * 0.38 },
      { x: canvas.width * 0.5, y: canvas.height * 0.25 },
    ];

    for (let i = 0; i < total; i++) {
      const o = origins[i % origins.length];
      const angle = Math.random() * Math.PI * 2;
      const speed = 4 + Math.random() * 11;
      const shapes: Particle['shape'][] = ['rect', 'circle', 'star'];
      particles.push({
        x: o.x + (Math.random() - 0.5) * 60,
        y: o.y + (Math.random() - 0.5) * 40,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 6.5,
        size: 6 + Math.random() * 9,
        color: COLORS[i % COLORS.length],
        rotation: Math.random() * Math.PI * 2,
        vRot: (Math.random() - 0.5) * 0.25,
        shape: shapes[i % shapes.length],
        alpha: 1,
        gravity: 0.22 + Math.random() * 0.14,
      });
    }

    let rafId = 0;
    let frame = 0;

    const animate = () => {
      frame += 1;
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      let alive = 0;

      for (const p of particles) {
        p.x += p.vx;
        p.y += p.vy;
        p.vy += p.gravity;
        p.vx *= 0.99;
        p.rotation += p.vRot;
        if (frame > 75) {
          p.alpha = Math.max(0, p.alpha - 0.018);
        }

        if (p.alpha > 0.02 && p.y < canvas.height + 60) {
          alive += 1;
          ctx.save();
          ctx.globalAlpha = p.alpha;
          ctx.translate(p.x, p.y);
          ctx.rotate(p.rotation);
          ctx.fillStyle = p.color;

          if (p.shape === 'rect') {
            ctx.fillRect(-p.size / 2, -p.size / 3, p.size, p.size * 0.65);
          } else if (p.shape === 'circle') {
            ctx.beginPath();
            ctx.arc(0, 0, p.size * 0.48, 0, Math.PI * 2);
            ctx.fill();
          } else {
            drawStar(ctx, 0, 0, 5, p.size * 0.68, p.size * 0.32);
          }

          ctx.restore();
        }
      }

      if (alive > 0 && frame < 200) {
        rafId = requestAnimationFrame(animate);
      } else {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
      }
    };

    rafId = requestAnimationFrame(animate);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
    };
  }, [active, burstKey]);

  if (!active) return null;

  return (
    <canvas
      ref={canvasRef}
      className="fixed inset-0 pointer-events-none z-[120]"
      aria-hidden="true"
    />
  );
};
