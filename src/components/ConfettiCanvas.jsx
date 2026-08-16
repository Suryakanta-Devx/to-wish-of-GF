import { useEffect, useRef } from 'react';
import { ConfettiPiece } from '../canvasEngine';

// Physics-based confetti rain — used in Scene 5
export function ConfettiCanvas({ active, count = 120 }) {
  const canvasRef = useRef(null);
  const animRef = useRef(null);

  useEffect(() => {
    if (!active) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    let w = canvas.width = window.innerWidth;
    let h = canvas.height = window.innerHeight;

    // Stagger spawn so they don't all appear at once
    const pieces = Array.from({ length: count }, (_, i) => {
      const p = new ConfettiPiece(w);
      // Randomize starting y so they rain continuously
      p.y = -Math.random() * h;
      return p;
    });

    const resize = () => {
      w = canvas.width = window.innerWidth;
      h = canvas.height = window.innerHeight;
    };
    window.addEventListener('resize', resize);

    const render = () => {
      ctx.clearRect(0, 0, w, h);
      // Set shadow once for all pieces instead of per-piece (130× cheaper)
      ctx.save();
      ctx.shadowBlur = 4;
      pieces.forEach(p => {
        p.update(h);
        // Draw inline to reuse shadow state
        ctx.shadowColor = p.color;
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rotation);
        ctx.fillStyle = p.color;
        ctx.globalAlpha = 0.85;
        ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
        ctx.restore();
      });
      ctx.restore();
      animRef.current = requestAnimationFrame(render);
    };

    animRef.current = requestAnimationFrame(render);

    return () => {
      cancelAnimationFrame(animRef.current);
      window.removeEventListener('resize', resize);
    };
  }, [active, count]);

  return (
    <canvas
      ref={canvasRef}
      style={{
        position: 'fixed', inset: 0,
        width: '100vw', height: '100vh',
        pointerEvents: 'none',
        zIndex: 3,
      }}
    />
  );
}

export default ConfettiCanvas;
