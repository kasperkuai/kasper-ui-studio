import { useEffect, useRef } from 'react';

export type ParticleMode = 'off' | 'ambient' | 'interactive';

interface ParticleFieldProps {
  mode: ParticleMode;
  darkMode: boolean;
}

interface DustMote {
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  alpha: number;
  phase: number;
}

interface BurstSpark {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  size: number;
}

export function ParticleField({ mode, darkMode }: ParticleFieldProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const pointerRef = useRef<{ x: number; y: number; active: boolean }>({
    x: -9999,
    y: -9999,
    active: false,
  });
  const sparksRef = useRef<BurstSpark[]>([]);

  useEffect(() => {
    if (mode === 'off') return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animId = 0;
    let width = window.innerWidth;
    let height = window.innerHeight;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();

    const moteCount = Math.min(56, Math.max(24, Math.floor((width * height) / 28000)));
    const motes: DustMote[] = Array.from({ length: moteCount }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      vx: (Math.random() - 0.5) * 0.24,
      vy: -0.08 - Math.random() * 0.22,
      radius: 0.7 + Math.random() * 1.3,
      alpha: 0.14 + Math.random() * 0.36,
      phase: Math.random() * Math.PI * 2,
    }));

    const onPointerMove = (e: PointerEvent) => {
      pointerRef.current = { x: e.clientX, y: e.clientY, active: true };
    };

    const onPointerLeave = () => {
      pointerRef.current.active = false;
    };

    const onPointerDown = (e: PointerEvent) => {
      if (mode !== 'interactive') return;
      const count = 12;
      for (let i = 0; i < count; i++) {
        const angle = (i / count) * Math.PI * 2 + (Math.random() - 0.5) * 0.35;
        const speed = 1.4 + Math.random() * 2.6;
        sparksRef.current.push({
          x: e.clientX,
          y: e.clientY,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          life: 0,
          maxLife: 28 + Math.random() * 16,
          size: 1.2 + Math.random() * 1.4,
        });
      }
      if (sparksRef.current.length > 120) {
        sparksRef.current.splice(0, sparksRef.current.length - 120);
      }
    };

    window.addEventListener('resize', resize);
    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('pointerleave', onPointerLeave);
    window.addEventListener('pointerdown', onPointerDown, { passive: true });

    let frame = 0;
    const render = () => {
      frame += 1;
      ctx.clearRect(0, 0, width, height);

      const baseRgb = darkMode ? '244, 244, 248' : '24, 24, 27';
      const ptr = pointerRef.current;

      // Ambient floating studio motes
      for (let i = 0; i < motes.length; i++) {
        const m = motes[i];
        m.x += m.vx + Math.sin(frame * 0.01 + m.phase) * 0.08;
        m.y += m.vy;

        if (m.y < -8) m.y = height + 8;
        if (m.x < -8) m.x = width + 8;
        if (m.x > width + 8) m.x = -8;

        // Gentle magnetic cursor drift in interactive mode
        if (mode === 'interactive' && ptr.active) {
          const dx = m.x - ptr.x;
          const dy = m.y - ptr.y;
          const dist = Math.hypot(dx, dy);
          if (dist > 1 && dist < 130) {
            const force = ((130 - dist) / 130) * 0.35;
            m.x += (dx / dist) * force;
            m.y += (dy / dist) * force;

            // Subtle constellation filament near cursor
            ctx.beginPath();
            ctx.moveTo(m.x, m.y);
            ctx.lineTo(ptr.x, ptr.y);
            ctx.strokeStyle = `rgba(${baseRgb}, ${((130 - dist) / 130) * 0.1})`;
            ctx.lineWidth = 0.6;
            ctx.stroke();
          }
        }

        const twinkle = 0.65 + 0.35 * Math.sin(frame * 0.025 + m.phase);
        ctx.beginPath();
        ctx.arc(m.x, m.y, m.radius, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(${baseRgb}, ${m.alpha * twinkle})`;
        ctx.fill();
      }

      // Click particle bursts
      if (sparksRef.current.length > 0) {
        const alive: BurstSpark[] = [];
        for (const s of sparksRef.current) {
          s.life += 1;
          if (s.life >= s.maxLife) continue;
          s.vx *= 0.94;
          s.vy = s.vy * 0.94 + 0.04;
          s.x += s.vx;
          s.y += s.vy;
          const progress = 1 - s.life / s.maxLife;
          ctx.beginPath();
          ctx.arc(s.x, s.y, s.size * progress, 0, Math.PI * 2);
          ctx.fillStyle = `rgba(${baseRgb}, ${progress * 0.72})`;
          ctx.fill();
          alive.push(s);
        }
        sparksRef.current = alive;
      }

      animId = window.requestAnimationFrame(render);
    };

    animId = window.requestAnimationFrame(render);

    return () => {
      window.cancelAnimationFrame(animId);
      window.removeEventListener('resize', resize);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerleave', onPointerLeave);
      window.removeEventListener('pointerdown', onPointerDown);
    };
  }, [mode, darkMode]);

  if (mode === 'off') return null;

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="fixed inset-0 z-10 pointer-events-none"
    />
  );
}
