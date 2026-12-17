import { useEffect, useRef } from 'react';
import { drawObject } from '../game/objects';

/** Renders one hand-painted magical object into a tiny animated canvas */
export default function ObjIcon({ id, size = 36, animate = false }: { id: string; size?: number; animate?: boolean }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const cv = ref.current; if (!cv) return;
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    cv.width = size * dpr; cv.height = size * dpr;
    const c = cv.getContext('2d')!;
    let raf = 0; const t0 = performance.now();
    const draw = () => {
      const t = (performance.now() - t0) / 1000;
      c.setTransform(dpr, 0, 0, dpr, 0, 0); c.clearRect(0, 0, size, size);
      c.translate(size / 2, size / 2); drawObject(c, id, size * 0.82, t);
      if (animate) raf = requestAnimationFrame(draw);
    };
    draw();
    return () => cancelAnimationFrame(raf);
  }, [id, size, animate]);
  return <canvas ref={ref} style={{ width: size, height: size }} />;
}
