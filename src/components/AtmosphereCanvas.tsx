import { useEffect, useRef } from 'react';
import type { GraphicsMode } from '../types/game';

interface AtmosphereCanvasProps {
  mode: 'rain' | 'fog' | 'drizzle' | 'calm';
  graphicsMode?: GraphicsMode;
  className?: string;
}

interface Drop {
  x: number;
  y: number;
  len: number;
  speed: number;
  alpha: number;
}

interface FogPuff {
  x: number;
  y: number;
  r: number;
  speed: number;
  alpha: number;
}

export function AtmosphereCanvas({
  mode,
  graphicsMode = 'high',
  className = '',
}: AtmosphereCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || mode === 'calm' || graphicsMode === 'low') return;

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let rafId = 0;
    let width = 0;
    let height = 0;

    const resize = () => {
      width = canvas.clientWidth;
      height = canvas.clientHeight;
      canvas.width = width;
      canvas.height = height;
    };
    resize();
    window.addEventListener('resize', resize);

    const isMedium = graphicsMode === 'medium';
    const dropCount =
      mode === 'rain' ? (isMedium ? 38 : 88) : mode === 'drizzle' ? (isMedium ? 20 : 40) : 0;
    const drops: Drop[] = Array.from({ length: dropCount }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      len: mode === 'rain' ? 14 + Math.random() * 18 : 8 + Math.random() * 10,
      speed: mode === 'rain' ? 520 + Math.random() * 240 : 280 + Math.random() * 120,
      alpha: mode === 'rain' ? 0.14 + Math.random() * 0.18 : 0.08 + Math.random() * 0.1,
    }));

    const fogCount = mode === 'fog' ? (isMedium ? 5 : 10) : isMedium ? 2 : 5;
    const fogs: FogPuff[] = Array.from({ length: fogCount }, () => ({
      x: Math.random() * width,
      y: height * (0.25 + Math.random() * 0.72),
      r: 140 + Math.random() * 180,
      speed: 10 + Math.random() * 18,
      alpha: mode === 'fog' ? 0.055 + Math.random() * 0.045 : 0.025,
    }));

    let last = performance.now();
    const loop = (now: number) => {
      const dt = Math.min((now - last) / 1000, 0.05);
      last = now;

      ctx.clearRect(0, 0, width, height);

      for (let i = 0; i < fogs.length; i++) {
        const f = fogs[i];
        f.x += f.speed * dt;
        if (f.x - f.r > width) f.x = -f.r;
        const grad = ctx.createRadialGradient(f.x, f.y, 0, f.x, f.y, f.r);
        grad.addColorStop(0, `rgba(210, 214, 222, ${f.alpha})`);
        grad.addColorStop(1, 'rgba(210, 214, 222, 0)');
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
        ctx.fill();
      }

      if (drops.length > 0) {
        ctx.lineWidth = 1;
        for (let i = 0; i < drops.length; i++) {
          const d = drops[i];
          d.x -= d.speed * 0.16 * dt;
          d.y += d.speed * dt;
          if (d.y > height + 20) {
            d.y = -20 - Math.random() * 80;
            d.x = Math.random() * (width + 120);
          }
          ctx.strokeStyle = `rgba(220, 225, 235, ${d.alpha})`;
          ctx.beginPath();
          ctx.moveTo(d.x, d.y);
          ctx.lineTo(d.x - d.len * 0.16, d.y + d.len);
          ctx.stroke();
        }
      }

      rafId = requestAnimationFrame(loop);
    };

    rafId = requestAnimationFrame(loop);
    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
    };
  }, [mode, graphicsMode]);

  if (mode === 'calm' || graphicsMode === 'low') return null;

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className={`pointer-events-none absolute inset-0 h-full w-full ${className}`}
    />
  );
}
