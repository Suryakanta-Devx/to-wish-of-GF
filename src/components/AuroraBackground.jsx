import { useEffect, useRef } from 'react';
import { AmbientParticle, ShootingStar } from '../canvasEngine';

// Aurora borealis background with shooting stars — used in Scene 1
export function AuroraBackground() {
  const canvasRef = useRef(null);
  const animRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    let w = canvas.width = window.innerWidth;
    let h = canvas.height = window.innerHeight;

    // Reduced: 220→80 particles, 5→3 shooting stars
    const particles = Array.from({ length: 80 }, () => new AmbientParticle(w, h));
    const shootingStars = Array.from({ length: 3 }, () => new ShootingStar(w, h));

    // Aurora bands
    const auroraBands = [
      { hue: 150, phase: 0,   speed: 0.0004, baseY: 0.15, amp: 0.08, alpha: 0.13 },
      { hue: 190, phase: 1.2, speed: 0.0006, baseY: 0.22, amp: 0.07, alpha: 0.10 },
      { hue: 270, phase: 2.5, speed: 0.0005, baseY: 0.10, amp: 0.10, alpha: 0.08 },
      { hue: 130, phase: 0.8, speed: 0.0003, baseY: 0.30, amp: 0.06, alpha: 0.07 },
    ];

    const resize = () => {
      w = canvas.width = window.innerWidth;
      h = canvas.height = window.innerHeight;
    };
    window.addEventListener('resize', resize);

    const drawAurora = (t) => {
      auroraBands.forEach(band => {
        const phase = band.phase + t * band.speed;
        const points = 12;
        for (let i = 0; i <= points; i++) {
          const x = (i / points) * w;
          const yBase = (band.baseY + Math.sin(phase + i * 0.6) * band.amp) * h;
          const bandH = h * (0.15 + Math.sin(phase * 0.7 + i * 0.4) * 0.06);
          const grad = ctx.createLinearGradient(x, yBase, x, yBase + bandH);
          grad.addColorStop(0, `hsla(${band.hue}, 80%, 55%, 0)`);
          grad.addColorStop(0.3, `hsla(${band.hue}, 90%, 60%, ${band.alpha})`);
          grad.addColorStop(0.7, `hsla(${band.hue + 20}, 80%, 50%, ${band.alpha * 0.5})`);
          grad.addColorStop(1, `hsla(${band.hue}, 70%, 40%, 0)`);
          ctx.fillStyle = grad;
          ctx.fillRect(x - 1, yBase, w / points + 2, bandH);
        }
      });
    };

    const render = (t) => {
      ctx.clearRect(0, 0, w, h);

      // Deep space background
      const bg = ctx.createRadialGradient(w * 0.5, h * 0.4, 0, w * 0.5, h * 0.5, Math.max(w, h));
      bg.addColorStop(0, '#020c1a');
      bg.addColorStop(0.5, '#010810');
      bg.addColorStop(1, '#000205');
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, w, h);

      drawAurora(t);

      // Batch all particle draws under one shadowBlur state (huge GPU win vs per-particle)
      ctx.save();
      ctx.shadowBlur = 14;
      particles.forEach(p => {
        p.update(t);
        const alpha = p.life < 0.2 ? p.life / 0.2 : p.life > 0.8 ? (1 - p.life) / 0.2 : 1;
        const pulse = Math.sin(t * 0.002 + p.pulseOffset) * 0.3 + 0.7;
        ctx.globalAlpha = alpha * 0.8;
        ctx.shadowColor = `hsl(${p.hue}, 90%, 70%)`;
        ctx.fillStyle = `hsl(${p.hue}, 90%, 80%)`;
        ctx.beginPath();
        if (p.shape === 'petal') {
          ctx.ellipse(p.x, p.y, (p.displaySize || p.baseSize) * 1.8, (p.displaySize || p.baseSize) * 0.7, pulse * Math.PI, 0, Math.PI * 2);
        } else {
          ctx.arc(p.x, p.y, p.displaySize || p.baseSize, 0, Math.PI * 2);
        }
        ctx.fill();
      });
      ctx.restore();

      // Shooting stars
      ctx.save();
      ctx.shadowBlur = 10;
      ctx.shadowColor = 'rgba(255,255,200,0.8)';
      shootingStars.forEach(s => { s.update(); s.draw(ctx); });
      ctx.restore();

      animRef.current = requestAnimationFrame(render);
    };

    animRef.current = requestAnimationFrame(render);

    return () => {
      cancelAnimationFrame(animRef.current);
      window.removeEventListener('resize', resize);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      style={{
        position: 'fixed', inset: 0,
        width: '100%', height: '100%',
        pointerEvents: 'none',
        zIndex: 1,
      }}
    />
  );
}

export default AuroraBackground;
