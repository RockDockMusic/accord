'use client';

import { useEffect, useRef } from 'react';

export interface LamplightCanvasProps {
  // Higher intensity drifts more, brighter motes (used during the synthesis moment).
  intensity?: number;
  className?: string;
}

interface Mote {
  x: number;
  y: number;
  r: number;
  vy: number;
  vx: number;
  life: number;
  maxLife: number;
  hue: 0 | 1; // 0 = brass lamplight, 1 = teal accord glow
}

const BRASS = '201, 162, 75';
const ACCORD = '63, 174, 143';

// Soft lamplight drift over the chamber. devicePixelRatio aware, paused while
// the tab is hidden, and fully disabled under prefers-reduced-motion.
export function LamplightCanvas({ intensity = 1, className }: LamplightCanvasProps) {
  const ref = useRef<HTMLCanvasElement | null>(null);
  const intensityRef = useRef(intensity);
  intensityRef.current = intensity;

  useEffect(() => {
    const reduce =
      typeof window !== 'undefined' &&
      window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduce) return;

    const canvas = ref.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let raf = 0;
    let w = 0;
    let h = 0;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const motes: Mote[] = [];

    const resize = () => {
      const parent = canvas.parentElement;
      w = parent ? parent.clientWidth : window.innerWidth;
      h = parent ? parent.clientHeight : window.innerHeight;
      canvas.width = Math.floor(w * dpr);
      canvas.height = Math.floor(h * dpr);
      canvas.style.width = `${w}px`;
      canvas.style.height = `${h}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const spawn = (): Mote => {
      const maxLife = 180 + Math.random() * 220;
      return {
        x: Math.random() * w,
        y: Math.random() * h,
        r: 0.7 + Math.random() * 2.1,
        vy: -(0.05 + Math.random() * 0.4),
        vx: (Math.random() - 0.5) * 0.3,
        life: 0,
        maxLife,
        hue: Math.random() < 0.7 ? 0 : 1,
      };
    };

    const target = () => Math.floor(34 + 46 * (intensityRef.current - 1));

    const tick = () => {
      ctx.clearRect(0, 0, w, h);
      const want = Math.max(30, target());
      while (motes.length < want) motes.push(spawn());

      const speed = intensityRef.current;
      for (let i = motes.length - 1; i >= 0; i--) {
        const p = motes[i];
        p.life += 1;
        p.y += p.vy * speed;
        p.x += p.vx * speed + Math.sin(p.life * 0.02) * 0.18;
        const t = p.life / p.maxLife;
        if (t >= 1 || p.y < -12) {
          motes.splice(i, 1);
          continue;
        }
        const alpha = Math.sin(Math.PI * t) * 0.55;
        const color = p.hue === 0 ? BRASS : ACCORD;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(${color}, ${alpha.toFixed(3)})`;
        ctx.shadowBlur = 10;
        ctx.shadowColor = `rgba(${color}, ${(alpha * 0.8).toFixed(3)})`;
        ctx.fill();
      }
      raf = window.requestAnimationFrame(tick);
    };

    const start = () => {
      if (!raf) raf = window.requestAnimationFrame(tick);
    };
    const stop = () => {
      if (raf) {
        window.cancelAnimationFrame(raf);
        raf = 0;
      }
    };

    const onVisibility = () => {
      if (document.hidden) stop();
      else start();
    };

    resize();
    start();
    window.addEventListener('resize', resize);
    document.addEventListener('visibilitychange', onVisibility);

    return () => {
      stop();
      window.removeEventListener('resize', resize);
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, []);

  return (
    <canvas
      ref={ref}
      aria-hidden
      className={`pointer-events-none absolute inset-0 z-[1] ${className ?? ''}`}
    />
  );
}
