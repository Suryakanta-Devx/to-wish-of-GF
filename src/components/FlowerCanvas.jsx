import { useEffect, useRef, useCallback } from 'react';
import { ProceduralFlower, Particle, heartPositions } from '../canvasEngine';

// ---- FLOWER CANVAS: Scene 2 ----
// Upgraded: staggered petal bloom, pollen, wind gusts, spiral heart vortex, petal rain, animated soil spots
export function FlowerCanvas({ onHeartFormed, flowerCount, setFlowerCount }) {
  const canvasRef = useRef(null);
  const animRef = useRef(null);
  const stateRef = useRef({
    flowers: [],
    particles: [],
    petalRain: [],
    glowSpots: [],
    heartFormed: false,
    heartStartT: 0,
    t: 0,
    windGust: 0,
    windGustTimer: 0,
    vortexPhase: 0,
    vortexActive: false,
    heartTraceProgress: 0,
    heartTraceDone: false,
  });

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    let w = canvas.width = window.innerWidth;
    let h = canvas.height = window.innerHeight;
    const groundY = h * 0.78;
    const state = stateRef.current;

    const generateSpots = () => {
      state.glowSpots = Array.from({ length: 8 }, (_, i) => ({
        x: w * 0.12 + (w * 0.76 * i) / 7,
        y: groundY,
        pulse: Math.random() * Math.PI * 2,
        active: true,
        // Ring expand animation
        ring: 0,
        ringing: false,
      }));
    };
    generateSpots();

    const resize = () => {
      w = canvas.width = window.innerWidth;
      h = canvas.height = window.innerHeight;
      generateSpots();
    };
    window.addEventListener('resize', resize);

    const emitBloomParticles = ({ x, y }) => {
      const colors = ['#ff6b9d', '#ffd700', '#c084fc', '#6ee7b7', '#fda4af', '#7dd3fc'];
      for (let i = 0; i < 30; i++) {
        const angle = Math.random() * Math.PI * 2;
        const speed = 1.5 + Math.random() * 4;
        state.particles.push(new Particle(x, y, {
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - 1.5,
          size: 2 + Math.random() * 5,
          color: colors[Math.floor(Math.random() * colors.length)],
          decay: 0.01 + Math.random() * 0.015,
          gravity: 0.04,
          shape: i % 3 === 0 ? 'petal' : i % 5 === 0 ? 'star' : 'circle',
        }));
      }
    };

    const formHeart = () => {
      if (state.heartFormed) return;
      state.heartFormed = true;
      state.vortexActive = true;
      const cx = w / 2;
      const cy = h * 0.45;
      const positions = heartPositions(state.flowers.length, cx, cy, 14);

      // Spiral vortex: first move to center, then to heart positions
      state.flowers.forEach((f, i) => {
        f.isMovingToHeart = true;
        // First target: vortex center
        f.heartX = cx + (Math.random() - 0.5) * 30;
        f.heartY = cy + (Math.random() - 0.5) * 30;
        // Final target stored separately
        f._finalHeartX = positions[i].x;
        f._finalHeartY = positions[i].y;
        f._vortexDone = false;
      });

      // After 1.2s switch to heart positions
      setTimeout(() => {
        state.flowers.forEach(f => {
          f.heartX = f._finalHeartX;
          f.heartY = f._finalHeartY;
          f._vortexDone = true;
        });
        state.vortexPhase = 1;
        // Draw heart trace
        state.heartTraceProgress = 0;
      }, 1200);

      setTimeout(() => {
        state.heartTraceDone = true;
        onHeartFormed?.();
      }, 2800);

      // Petal rain starts after heart forms
      setTimeout(() => {
        const cx2 = w / 2;
        const cy2 = h * 0.45;
        for (let i = 0; i < 60; i++) {
          const hue = Math.random() * 60 + 300;
          state.petalRain.push(new Particle(
            cx2 + (Math.random() - 0.5) * 200,
            cy2 - 20,
            {
              vx: (Math.random() - 0.5) * 2,
              vy: 0.5 + Math.random() * 2,
              size: 4 + Math.random() * 6,
              color: `hsl(${hue}, 90%, 75%)`,
              decay: 0.004 + Math.random() * 0.004,
              gravity: 0.03,
              shape: 'petal',
              glow: true,
            }
          ));
        }
      }, 3000);
    };

    // Wind gust timer
    let windGustTimer = 0;

    const render = (t) => {
      state.t = t;
      ctx.clearRect(0, 0, w, h);

      // Sky gradient
      const skyGrad = ctx.createLinearGradient(0, 0, 0, h);
      skyGrad.addColorStop(0, '#020c18');
      skyGrad.addColorStop(0.55, '#060d20');
      skyGrad.addColorStop(0.75, '#0a1508');
      skyGrad.addColorStop(1, '#0d0900');
      ctx.fillStyle = skyGrad;
      ctx.fillRect(0, 0, w, h);

      // Stars — draw all at once with batched alpha changes
      ctx.save();
      ctx.fillStyle = 'rgba(255,255,255,0.5)';
      for (let i = 0; i < 40; i++) {
        const sx = ((i * 237 + 13) % w);
        const sy = ((i * 181 + 7) % (h * 0.6));
        const sa = 0.1 + Math.sin(t * 0.001 + i) * 0.1;
        ctx.globalAlpha = sa;
        ctx.beginPath();
        ctx.arc(sx, sy, 0.8, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();

      // Ground
      const groundGrad = ctx.createLinearGradient(0, groundY, 0, h);
      groundGrad.addColorStop(0, '#1a0f05');
      groundGrad.addColorStop(1, '#0a0603');
      ctx.fillStyle = groundGrad;
      ctx.fillRect(0, groundY, w, h - groundY);

      // Ground glow
      const gGlow = ctx.createLinearGradient(0, groundY - 20, 0, groundY + 10);
      gGlow.addColorStop(0, 'rgba(100, 180, 60, 0.15)');
      gGlow.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = gGlow;
      ctx.fillRect(0, groundY - 20, w, 30);

      // Wind gust: periodically apply
      windGustTimer++;
      if (windGustTimer > 180 + Math.random() * 200) {
        windGustTimer = 0;
        state.windGust = (Math.random() - 0.5) * 0.06;
      }
      // Decay gust
      state.windGust *= 0.97;

      // Glow spots (animated rings)
      if (!state.heartFormed) {
        state.glowSpots.forEach(spot => {
          if (!spot.active) return;
          const pulse = Math.sin(t * 0.003 + spot.pulse) * 0.4 + 0.6;

          // Expanding ring on click
          if (spot.ringing) {
            spot.ring += 0.04;
            const ringAlpha = Math.max(0, 1 - spot.ring);
            ctx.save();
            ctx.globalAlpha = ringAlpha * 0.6;
            ctx.strokeStyle = '#ffd700';
            ctx.lineWidth = 3 * ringAlpha;
            ctx.shadowBlur = 15;
            ctx.shadowColor = '#ffd700';
            ctx.beginPath();
            ctx.arc(spot.x, spot.y - 5, spot.ring * 60, 0, Math.PI * 2);
            ctx.stroke();
            ctx.restore();
            if (spot.ring >= 1) { spot.ringing = false; spot.ring = 0; }
          }

          // Main glow dot
          ctx.save();
          ctx.shadowBlur = 25 * pulse;
          ctx.shadowColor = 'rgba(255, 215, 0, 0.9)';
          ctx.globalAlpha = 0.6 * pulse;
          ctx.fillStyle = '#ffd700';
          ctx.beginPath();
          ctx.arc(spot.x, spot.y - 5, 9 * pulse, 0, Math.PI * 2);
          ctx.fill();
          // Outer soft halo
          ctx.globalAlpha = 0.15 * pulse;
          ctx.fillStyle = '#ffd700';
          ctx.beginPath();
          ctx.arc(spot.x, spot.y - 5, 22 * pulse, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        });
      }

      // Wind gust shared across flowers
      state.flowers.forEach(f => {
        f.windGust = state.windGust;
        f.update(t, emitBloomParticles);
        f.draw(ctx, t);
      });

      // Global particles
      state.particles = state.particles.filter(p => p.update());
      state.particles.forEach(p => p.draw(ctx));

      // Petal rain
      if (state.petalRain.length > 0) {
        // Refill rain continuously
        if (Math.random() < 0.3) {
          const cx = w / 2;
          const cy = h * 0.45;
          const hue = Math.random() * 60 + 300;
          state.petalRain.push(new Particle(
            cx + (Math.random() - 0.5) * 250, cy - 20,
            {
              vx: (Math.random() - 0.5) * 2, vy: 0.5 + Math.random() * 2,
              size: 4 + Math.random() * 6,
              color: `hsl(${hue}, 90%, 75%)`,
              decay: 0.004 + Math.random() * 0.004,
              gravity: 0.03, shape: 'petal', glow: true,
            }
          ));
        }
        state.petalRain = state.petalRain.filter(p => p.update());
        state.petalRain.forEach(p => p.draw(ctx));
      }

      // Vortex spiral visual (spinning glow when flowers spiral in)
      if (state.vortexActive && state.vortexPhase === 0) {
        const cx = w / 2;
        const cy = h * 0.45;
        const vortexAlpha = 0.15;
        ctx.save();
        ctx.globalAlpha = vortexAlpha;
        const vg = ctx.createRadialGradient(cx, cy, 0, cx, cy, 80);
        vg.addColorStop(0, 'rgba(255,107,157,0.8)');
        vg.addColorStop(0.5, 'rgba(192,132,252,0.4)');
        vg.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = vg;
        ctx.beginPath();
        ctx.arc(cx, cy, 80, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      // Heart outline trace animation
      if (state.vortexPhase === 1 && !state.heartTraceDone) {
        state.heartTraceProgress = Math.min(1, state.heartTraceProgress + 0.012);
        const cx = w / 2;
        const cy = h * 0.45;
        const scale = 14;
        const prog = state.heartTraceProgress;
        const steps = Math.floor(prog * 80);

        ctx.save();
        ctx.beginPath();
        for (let i = 0; i <= steps; i++) {
          const t2 = (i / 80) * Math.PI * 2;
          const x = 16 * Math.pow(Math.sin(t2), 3);
          const y = -(13 * Math.cos(t2) - 5 * Math.cos(2 * t2) - 2 * Math.cos(3 * t2) - Math.cos(4 * t2));
          if (i === 0) ctx.moveTo(cx + x * scale, cy + y * scale);
          else ctx.lineTo(cx + x * scale, cy + y * scale);
        }
        ctx.strokeStyle = 'rgba(255,107,157,0.6)';
        ctx.lineWidth = 2;
        ctx.shadowBlur = 20;
        ctx.shadowColor = 'rgba(255,107,157,0.9)';
        ctx.stroke();
        ctx.restore();
      }

      // Heart label after formation
      if (state.heartFormed) {
        const labelAlpha = Math.min(1, (t - state.heartStartT) / 2000);
        ctx.save();
        ctx.globalAlpha = labelAlpha || 0;
        ctx.shadowBlur = 20;
        ctx.shadowColor = 'rgba(255, 107, 157, 0.8)';
        ctx.fillStyle = 'rgba(255, 192, 203, 0.9)';
        ctx.font = `${w < 600 ? 28 : 44}px 'Dancing Script', cursive`;
        ctx.textAlign = 'center';
        ctx.fillText('💕', w / 2, h * 0.45);
        ctx.restore();
      }

      animRef.current = requestAnimationFrame(render);
    };

    animRef.current = requestAnimationFrame(render);

    const handleClick = (e) => {
      if (state.heartFormed) return;
      const rect = canvas.getBoundingClientRect();
      const cx = (e.clientX ?? e.touches?.[0]?.clientX) - rect.left;
      const cy = (e.clientY ?? e.touches?.[0]?.clientY) - rect.top;

      let nearest = null;
      let nearestDist = Infinity;
      state.glowSpots.forEach(spot => {
        if (!spot.active) return;
        const d = Math.sqrt((cx - spot.x) ** 2 + (cy - spot.y) ** 2);
        if (d < nearestDist) { nearestDist = d; nearest = spot; }
      });

      const plantFlower = (spot) => {
        spot.active = false;
        spot.ringing = true;
        spot.ring = 0;
        const hue = Math.random() * 360;
        const flower = new ProceduralFlower(spot.x, groundY, {
          hue,
          height: 90 + Math.random() * 70,
          petalCount: 5 + Math.floor(Math.random() * 5),
          petalRadius: 18 + Math.random() * 14,
        });
        state.flowers.push(flower);

        setFlowerCount(c => {
          const next = c + 1;
          if (next >= 6 && !state.heartFormed) {
            state.heartStartT = state.t;
            setTimeout(formHeart, 1500);
          }
          return next;
        });
      };

      if (nearest && nearestDist < 80) {
        plantFlower(nearest);
      } else {
        const activeSpots = state.glowSpots.filter(s => s.active);
        if (activeSpots.length > 0) {
          const spot = activeSpots[Math.floor(Math.random() * activeSpots.length)];
          plantFlower(spot);
        }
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
  }, [onHeartFormed, setFlowerCount]);

  return (
    <canvas
      ref={canvasRef}
      style={{
        position: 'fixed', inset: 0,
        width: '100vw', height: '100vh',
        zIndex: 2,
        cursor: 'none',
      }}
    />
  );
}

export default FlowerCanvas;
