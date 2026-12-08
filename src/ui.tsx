import { useEffect, useRef } from 'react';
import { useReducedMotion } from 'motion/react';

const paths = {
  pulse: 'M1 12h3l2.5-6 3.2 14 3.5-18 3.3 20 2.8-14 2.1 4H24',
  wave: 'M1 12c3.5 0 3-8 6.5-8s3.5 16 7 16 3.5-8 8.5-8',
  bars: 'M3 10v4m4-8v12m5-16v20m5-16v12m4-8v4',
  ear: 'M4.6 10a7.4 7.4 0 0 1 14.8 0c0 3.6-2 5.2-4.1 7.1-1.6 1.4-1.4 4.7-4.6 4.7a3.6 3.6 0 0 1-3.5-3.4M8 10a4 4 0 1 1 8 0m-7.9.4c2.8-.9 4.5 1.1 3.8 3.6',
  arrow: 'M4 12h15m-6-6 6 6-6 6',
  corner: 'M6 18 18 6M6 6h12v12',
  down: 'M12 4v15m-6-6 6 6 6-6',
  up: 'M12 20V5m-6 6 6-6 6 6',
  pause: 'M8 5v14m8-14v14',
  play: 'm7 4 12 8-12 8z',
  stop: 'M6 6h12v12H6z',
  mute: 'M3 9h4l5-4v14l-5-4H3zm13 1 5 5m0-5-5 5',
  audio: 'M3 9h4l5-4v14l-5-4H3zm13-1a6 6 0 0 1 0 8m3-11a10 10 0 0 1 0 14',
  flask: 'M9 3h6m-5 0v6L4.5 18a2 2 0 0 0 1.7 3h11.6a2 2 0 0 0 1.7-3L14 9V3M7 15h10',
  menu: 'M3 8h18M3 16h18',
  close: 'M5 5l14 14m0-14L5 19',
  plus: 'M5 12h14m-7-7v14',
  check: 'm4 12 5 5L20 6',
  next: 'm6 5 10 7-10 7zm13 0v14',
};
export function Icon({ name, size = 20 }: { name: keyof typeof paths; size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d={paths[name]} />
    </svg>
  );
}
export function Brand() {
  return (
    <a className="brand" href="#inicio" aria-label="SOM / LAB, início">
      <Icon name="pulse" size={33} />
      <span>
        SOM <i>/</i> LAB
      </span>
    </a>
  );
}
export function SectionLabel({ number, children }: { number: string; children: React.ReactNode }) {
  return (
    <div className="section-label">
      <span>{number}</span>
      <b aria-hidden="true" /> {children}
    </div>
  );
}
export function useDrawing(
  draw: (ctx: CanvasRenderingContext2D, width: number, height: number, time: number) => void,
  paused = false,
) {
  const ref = useRef<HTMLCanvasElement>(null);
  const time = useRef(0);
  const reduce = useReducedMotion();
  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx) return;
    let frame = 0,
      last = 0,
      visible = false;
    let width = 0,
      height = 0;
    function paint() {
      ctx!.clearRect(0, 0, width, height);
      draw(ctx!, width, height, time.current);
    }
    function tick(now: number) {
      if (now - last >= 1000 / 32) {
        time.current += last ? Math.min((now - last) / 1000, 0.075) : 0;
        last = now;
        paint();
      }
      frame = requestAnimationFrame(tick);
    }
    function sync() {
      cancelAnimationFrame(frame);
      last = 0;
      if (visible && !paused && !reduce && !document.hidden) frame = requestAnimationFrame(tick);
    }
    function resize() {
      const rect = canvas!.getBoundingClientRect();
      width = rect.width;
      height = rect.height;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas!.width = Math.round(width * dpr);
      canvas!.height = Math.round(height * dpr);
      ctx!.setTransform(dpr, 0, 0, dpr, 0, 0);
      paint();
    }
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      sync();
    });
    const size = new ResizeObserver(resize);
    observer.observe(canvas);
    size.observe(canvas);
    resize();
    document.addEventListener('visibilitychange', sync);
    return () => {
      observer.disconnect();
      size.disconnect();
      cancelAnimationFrame(frame);
      document.removeEventListener('visibilitychange', sync);
    };
  }, [draw, paused, reduce]);
  return ref;
}
export const format = (n: number, digits = 0) =>
  n.toLocaleString('pt-PT', { maximumFractionDigits: digits });
