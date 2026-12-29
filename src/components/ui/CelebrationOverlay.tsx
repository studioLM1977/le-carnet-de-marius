import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import { createPortal } from 'react-dom';

export type CelebrationTheme = 'stars' | 'hearts' | 'petals';

interface CelebrationContextValue {
  celebrate: (theme?: CelebrationTheme) => void;
}

const CelebrationContext = createContext<CelebrationContextValue>({
  celebrate: () => {},
});

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  rotation: number;
  vRot: number;
  color: string;
  shape: 'star' | 'heart' | 'petal' | 'dot';
  alpha: number;
}

function drawStar(ctx: CanvasRenderingContext2D, r: number): void {
  ctx.beginPath();
  for (let i = 0; i < 5; i += 1) {
    const angleOuter = (i * 2 * Math.PI) / 5 - Math.PI / 2;
    const angleInner = angleOuter + Math.PI / 5;
    if (i === 0) ctx.moveTo(Math.cos(angleOuter) * r, Math.sin(angleOuter) * r);
    else ctx.lineTo(Math.cos(angleOuter) * r, Math.sin(angleOuter) * r);
    ctx.lineTo(Math.cos(angleInner) * r * 0.45, Math.sin(angleInner) * r * 0.45);
  }
  ctx.closePath();
  ctx.fill();
}

function drawHeart(ctx: CanvasRenderingContext2D, r: number): void {
  ctx.beginPath();
  ctx.moveTo(0, r * 0.45);
  ctx.bezierCurveTo(-r, -r * 0.25, -r * 0.9, -r * 1.15, 0, -r * 0.45);
  ctx.bezierCurveTo(r * 0.9, -r * 1.15, r, -r * 0.25, 0, r * 0.45);
  ctx.fill();
}

function drawPetal(ctx: CanvasRenderingContext2D, r: number): void {
  ctx.beginPath();
  ctx.ellipse(0, 0, r * 0.48, r, 0, 0, Math.PI * 2);
  ctx.fill();
}

const THEME_PALETTES: Record<CelebrationTheme, { colors: string[]; shapes: Particle['shape'][] }> = {
  stars: {
    colors: ['#D4A857', '#E0A890', '#6B9080', '#5C85A3'],
    shapes: ['star', 'dot', 'star'],
  },
  hearts: {
    colors: ['#E0A890', '#C98A8B', '#D4A857', '#6B9080'],
    shapes: ['heart', 'dot', 'heart'],
  },
  petals: {
    colors: ['#6B9080', '#89B09E', '#E0A890', '#D4A857'],
    shapes: ['petal', 'dot', 'star'],
  },
};

export function CelebrationProvider({
  enabled = true,
  children,
}: {
  enabled?: boolean;
  children: ReactNode;
}) {
  const [burstKey, setBurstKey] = useState(0);
  const [activeTheme, setActiveTheme] = useState<CelebrationTheme>('stars');
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const rafRef = useRef<number | null>(null);

  const celebrate = useCallback(
    (theme: CelebrationTheme = 'stars') => {
      if (!enabled) return;
      if (typeof window === 'undefined') return;
      if (
        document.documentElement.getAttribute('data-reduced-motion') === 'true' ||
        window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
      ) {
        return;
      }
      setActiveTheme(theme);
      setBurstKey((k) => k + 1);
    },
    [enabled]
  );

  useEffect(() => {
    if (burstKey === 0) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const width = window.innerWidth;
    const height = window.innerHeight;
    canvas.width = width * dpr;
    canvas.height = height * dpr;
    ctx.scale(dpr, dpr);

    const palette = THEME_PALETTES[activeTheme];
    const originX = width * 0.5;
    const originY = height * 0.34;

    const particles: Particle[] = Array.from({ length: 34 }, (_, idx) => {
      const spreadAngle = -Math.PI * 0.85 + Math.random() * Math.PI * 0.7;
      const speed = 3.6 + Math.random() * 6.2;
      return {
        x: originX + (Math.random() - 0.5) * 60,
        y: originY + (Math.random() - 0.5) * 30,
        vx: Math.cos(spreadAngle) * speed,
        vy: Math.sin(spreadAngle) * speed - 1.5,
        size: 6 + Math.random() * 6,
        rotation: Math.random() * Math.PI * 2,
        vRot: (Math.random() - 0.5) * 0.16,
        color: palette.colors[idx % palette.colors.length],
        shape: palette.shapes[idx % palette.shapes.length],
        alpha: 1,
      };
    });

    const startTime = performance.now();
    const durationMs = 1650;

    const tick = (now: number) => {
      const elapsed = now - startTime;
      ctx.clearRect(0, 0, width, height);

      const progress = elapsed / durationMs;
      if (progress >= 1) {
        setBurstKey(0);
        return;
      }

      for (const p of particles) {
        p.x += p.vx;
        p.y += p.vy;
        p.vy += 0.18; // gentle gravity
        p.vx *= 0.99;
        p.rotation += p.vRot;
        p.alpha = progress > 0.65 ? Math.max(0, 1 - (progress - 0.65) / 0.35) : 1;

        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rotation);
        ctx.globalAlpha = p.alpha * 0.9;
        ctx.fillStyle = p.color;
        if (p.shape === 'star') drawStar(ctx, p.size);
        else if (p.shape === 'heart') drawHeart(ctx, p.size * 0.9);
        else if (p.shape === 'petal') drawPetal(ctx, p.size);
        else {
          ctx.beginPath();
          ctx.arc(0, 0, p.size * 0.42, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      }

      rafRef.current = window.requestAnimationFrame(tick);
    };

    rafRef.current = window.requestAnimationFrame(tick);
    return () => {
      if (rafRef.current !== null) window.cancelAnimationFrame(rafRef.current);
    };
  }, [burstKey, activeTheme]);

  return (
    <CelebrationContext.Provider value={{ celebrate }}>
      {children}
      {burstKey > 0 &&
        createPortal(
          <canvas
            ref={canvasRef}
            aria-hidden="true"
            className="no-print pointer-events-none fixed inset-0 z-[90] h-full w-full"
          />,
          document.body
        )}
    </CelebrationContext.Provider>
  );
}

export function useCelebration() {
  return useContext(CelebrationContext);
}
