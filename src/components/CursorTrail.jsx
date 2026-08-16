import { useEffect, useRef } from 'react';

// Cursor trail — canvas-based comet tail (no DOM element churn)
export function CursorTrail() {
  const canvasRef = useRef(null);
  const dotRef = useRef(null);
  const ringRef = useRef(null);
  const posRef = useRef({ x: -200, y: -200 });
  const prevPosRef = useRef({ x: -200, y: -200 });
  const smoothRef = useRef({ x: -200, y: -200 });
  const animRef = useRef(null);
  // Trail stored as array of {x, y, hue, size, life}
  const trailRef = useRef([]);

  useEffect(() => {
    const canvas = canvasRef.current;
    const dot = dotRef.current;
    const ring = ringRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;

    const resize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    window.addEventListener('resize', resize);

    const move = (e) => {
      const x = e.clientX ?? e.touches?.[0]?.clientX;
      const y = e.clientY ?? e.touches?.[0]?.clientY;
      if (x == null) return;
      prevPosRef.current = { ...posRef.current };
      posRef.current = { x, y };
      // Push into canvas trail buffer instead of creating DOM nodes
      trailRef.current.push({
        x, y,
        hue: Math.random() * 80 + 280,
        size: 2 + Math.random() * 4,
        life: 1,
      });
      // Cap trail length
      if (trailRef.current.length > 40) trailRef.current.shift();
    };

    const animate = () => {
      const { width: w, height: h } = canvas;
      ctx.clearRect(0, 0, w, h);

      // Draw trail dots on canvas
      const trail = trailRef.current;
      for (let i = trail.length - 1; i >= 0; i--) {
        const pt = trail[i];
        pt.life -= 0.04;
        if (pt.life <= 0) { trail.splice(i, 1); continue; }
        ctx.save();
        ctx.globalAlpha = pt.life * 0.75;
        ctx.shadowBlur = pt.size * 2.5;
        ctx.shadowColor = `hsl(${pt.hue}, 90%, 72%)`;
        ctx.fillStyle = `hsl(${pt.hue}, 90%, 72%)`;
        ctx.beginPath();
        ctx.arc(pt.x, pt.y, pt.size * pt.life, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      const px = posRef.current;
      const pp = prevPosRef.current;
      const smooth = smoothRef.current;
      smooth.x += (px.x - smooth.x) * 0.12;
      smooth.y += (px.y - smooth.y) * 0.12;

      const dvx = px.x - pp.x;
      const dvy = px.y - pp.y;
      const speed = Math.sqrt(dvx * dvx + dvy * dvy);
      const angle = Math.atan2(dvy, dvx);
      const scaleX = 1 + Math.min(speed * 0.04, 0.6);
      const scaleY = 1 / scaleX;

      if (dot) {
        dot.style.left = `${px.x}px`;
        dot.style.top = `${px.y}px`;
      }
      if (ring) {
        ring.style.left = `${smooth.x}px`;
        ring.style.top = `${smooth.y}px`;
        ring.style.transform = `translate(-50%, -50%) rotate(${angle}rad) scaleX(${scaleX}) scaleY(${scaleY})`;
        ring.style.opacity = 0.4 + Math.min(speed * 0.05, 0.5);
      }

      animRef.current = requestAnimationFrame(animate);
    };

    window.addEventListener('mousemove', move);
    window.addEventListener('touchmove', move, { passive: true });
    animRef.current = requestAnimationFrame(animate);

    return () => {
      window.removeEventListener('mousemove', move);
      window.removeEventListener('touchmove', move);
      window.removeEventListener('resize', resize);
      cancelAnimationFrame(animRef.current);
    };
  }, []);

  return (
    <>
      <canvas
        ref={canvasRef}
        style={{
          position: 'fixed', inset: 0,
          pointerEvents: 'none',
          zIndex: 9999,
          width: '100vw', height: '100vh',
        }}
      />
      <div ref={dotRef} className="cursor-dot" />
      <div ref={ringRef} className="cursor-ring" />
    </>
  );
}

export default CursorTrail;
