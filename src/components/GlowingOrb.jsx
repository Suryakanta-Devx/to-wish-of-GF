import { useEffect, useRef, useState } from 'react';
import { Particle } from '../canvasEngine';

// Glowing orb with proper Bezier butterfly wings and burst-click effect
export function GlowingOrb({ onCatch }) {
  const canvasRef = useRef(null);
  const animRef = useRef(null);
  const orbRef = useRef({ x: 0, y: 0, vx: 1, vy: 0.5, t: 0 });
  const burstRef = useRef({ active: false, x: 0, y: 0, particles: [], scale: 1, ring: 0 });

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    let w = canvas.width = window.innerWidth;
    let h = canvas.height = window.innerHeight;
    const orb = orbRef.current;
    const burst = burstRef.current;
    orb.x = w * 0.6;
    orb.y = h * 0.45;

    let caught = false;

    const resize = () => {
      w = canvas.width = window.innerWidth;
      h = canvas.height = window.innerHeight;
    };
    window.addEventListener('resize', resize);

    const render = (t) => {
      ctx.clearRect(0, 0, w, h);

      // Orb movement (Lissajous path)
      orb.t += 0.008;
      orb.x = w * 0.5 + Math.cos(orb.t * 0.7) * w * 0.28;
      orb.y = h * 0.45 + Math.sin(orb.t) * h * 0.2;

      if (!caught) {
        const pulse = Math.sin(t * 0.003) * 0.3 + 0.7;

        // Outer chromatic aberration halos — R G B offset
        [
          { r: 60, col: 'rgba(192,0,252,', offset: { x: -2, y: 0 } },
          { r: 55, col: 'rgba(0,192,252,', offset: { x: 2, y: 0 } },
        ].forEach(({ r, col, offset }) => {
          ctx.save();
          ctx.globalAlpha = 0.04 * pulse;
          ctx.shadowBlur = 0;
          ctx.fillStyle = `${col}0.8)`;
          ctx.beginPath();
          ctx.arc(orb.x + offset.x, orb.y + offset.y, r * pulse, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        });

        // Main halos with breathing phases — batched under one save
        const halos = [
          { r: 50, a: 0.07, hue: 270 },
          { r: 34, a: 0.15, hue: 300 },
          { r: 20, a: 0.30, hue: 50 },
          { r: 12, a: 0.58, hue: 30 },
          { r: 6,  a: 0.88, hue: 0 },
        ];
        ctx.save();
        halos.forEach(({ r, a, hue }, i) => {
          const phasedPulse = Math.sin(t * 0.003 + i * 0.5) * 0.25 + 0.75;
          ctx.globalAlpha = a * phasedPulse;
          ctx.shadowBlur = r * 0.5;
          ctx.shadowColor = `hsl(${hue}, 90%, 70%)`;
          ctx.fillStyle = `hsl(${hue}, 90%, 70%)`;
          ctx.beginPath();
          ctx.arc(orb.x, orb.y, r * phasedPulse, 0, Math.PI * 2);
          ctx.fill();
        });
        ctx.restore();

        // Bezier butterfly wings
        const wingFlap = Math.sin(t * 0.015);
        const wingOpen = Math.abs(wingFlap);
        ctx.save();
        ctx.translate(orb.x, orb.y);
        ctx.globalAlpha = 0.70 * pulse;
        ctx.shadowBlur = 30;
        ctx.shadowColor = '#c084fc';

        // Draw one wing, mirror for other
        const drawWing = (side) => {
          const s = side; // 1 or -1
          const wx = s * wingOpen * 28;
          const wg = ctx.createRadialGradient(wx * 0.5, -4, 0, wx * 0.4, 0, 30 * wingOpen + 2);
          wg.addColorStop(0, 'hsla(290, 90%, 85%, 0.9)');
          wg.addColorStop(0.5, 'hsla(270, 80%, 65%, 0.7)');
          wg.addColorStop(1, 'hsla(250, 70%, 50%, 0.15)');
          ctx.beginPath();
          ctx.moveTo(0, 0);
          ctx.bezierCurveTo(wx * 0.3, -18, wx * 1.1, -12, wx, s * 4);
          ctx.bezierCurveTo(wx * 0.9, 14, wx * 0.3, 10, 0, 6);
          ctx.fillStyle = wg;
          ctx.fill();
          // Lower wing lobe
          const lwg = ctx.createRadialGradient(wx * 0.4, 8, 0, wx * 0.3, 10, 20 * wingOpen + 1);
          lwg.addColorStop(0, 'hsla(310, 85%, 75%, 0.7)');
          lwg.addColorStop(1, 'hsla(270, 75%, 45%, 0.1)');
          ctx.beginPath();
          ctx.moveTo(0, 6);
          ctx.bezierCurveTo(wx * 0.5, 8, wx * 0.9, 20, wx * 0.5, 22);
          ctx.bezierCurveTo(wx * 0.2, 24, 0, 16, 0, 6);
          ctx.fillStyle = lwg;
          ctx.fill();
        };

        drawWing(1);
        ctx.scale(-1, 1);
        drawWing(1);
        ctx.restore();

        // Orb core with golden radial gradient
        ctx.save();
        ctx.shadowBlur = 40;
        ctx.shadowColor = '#ffd700';
        const coreGrad = ctx.createRadialGradient(orb.x, orb.y, 0, orb.x, orb.y, 12 * pulse);
        coreGrad.addColorStop(0, 'rgba(255, 255, 255, 1)');
        coreGrad.addColorStop(0.4, 'rgba(255, 215, 0, 0.9)');
        coreGrad.addColorStop(1, 'rgba(255, 107, 157, 0)');
        ctx.globalAlpha = pulse;
        ctx.fillStyle = coreGrad;
        ctx.beginPath();
        ctx.arc(orb.x, orb.y, 12 * pulse, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      // Burst effect
      if (burst.active) {
        burst.scale += 0.18;
        burst.ring += 0.06;

        // Shockwave ring
        if (burst.ring < 1) {
          ctx.save();
          const ringR = burst.ring * 150;
          ctx.globalAlpha = (1 - burst.ring) * 0.5;
          ctx.strokeStyle = 'rgba(255, 215, 0, 0.8)';
          ctx.lineWidth = 4 * (1 - burst.ring);
          ctx.shadowBlur = 20;
          ctx.shadowColor = '#ffd700';
          ctx.beginPath();
          ctx.arc(burst.x, burst.y, ringR, 0, Math.PI * 2);
          ctx.stroke();

          // Second ring
          ctx.globalAlpha = (1 - burst.ring) * 0.3;
          ctx.strokeStyle = 'rgba(192, 132, 252, 0.8)';
          ctx.beginPath();
          ctx.arc(burst.x, burst.y, ringR * 0.6, 0, Math.PI * 2);
          ctx.stroke();
          ctx.restore();
        }

        // Burst particles
        burst.particles = burst.particles.filter(p => p.update());
        burst.particles.forEach(p => p.draw(ctx));

        if (burst.particles.length === 0 && burst.ring >= 1) {
          burst.active = false;
        }
      }

      animRef.current = requestAnimationFrame(render);
    };

    animRef.current = requestAnimationFrame(render);

    const handleClick = (e) => {
      if (caught) return;
      const rect = canvas.getBoundingClientRect();
      const cx = (e.clientX ?? e.touches?.[0]?.clientX) - rect.left;
      const cy = (e.clientY ?? e.touches?.[0]?.clientY) - rect.top;
      const dx = cx - orb.x;
      const dy = cy - orb.y;
      if (Math.sqrt(dx * dx + dy * dy) < 70) {
        caught = true;

        // Trigger burst
        burst.active = true;
        burst.x = orb.x;
        burst.y = orb.y;
        burst.scale = 1;
        burst.ring = 0;

        const colors = ['#ffd700', '#ff6b9d', '#c084fc', '#7dd3fc', '#6ee7b7', '#fff'];
        const shapes = ['circle', 'star', 'petal'];
        for (let i = 0; i < 90; i++) {
          const angle = (i / 90) * Math.PI * 2;
          const speed = 3 + Math.random() * 7;
          burst.particles.push(new Particle(orb.x, orb.y, {
            vx: Math.cos(angle) * speed,
            vy: Math.sin(angle) * speed,
            size: 2 + Math.random() * 5,
            color: colors[Math.floor(Math.random() * colors.length)],
            decay: 0.018 + Math.random() * 0.015,
            gravity: 0.08,
            glow: true,
            shape: shapes[Math.floor(Math.random() * shapes.length)],
          }));
        }

        setTimeout(() => onCatch?.(), 600);
      }
    };

    canvas.addEventListener('click', handleClick);
    canvas.addEventListener('touchstart', handleClick);

    return () => {
      cancelAnimationFrame(animRef.current);
      window.removeEventListener('resize', resize);
      canvas.removeEventListener('click', handleClick);
      canvas.removeEventListener('touchstart', handleClick);
    };
  }, [onCatch]);

  return (
    <canvas
      ref={canvasRef}
      style={{
        position: 'absolute', inset: 0,
        width: '100%', height: '100%',
        cursor: 'none',
      }}
    />
  );
}

export default GlowingOrb;
