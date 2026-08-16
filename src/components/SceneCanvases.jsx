import { useEffect, useRef } from 'react';
import { Star, Particle, Firework, SmokeWisp, HeartRainDrop, drawCanvasFlame, getTextParticlePositions } from '../canvasEngine';

// ============================================================
// Scene 4: Universe Canvas — nebula, planets, canvas flame, smoke wisps
// ============================================================
export function UniverseCanvas({ active, onWishMade }) {
  const canvasRef = useRef(null);
  const animRef = useRef(null);
  const stateRef = useRef({
    stars: [],
    particles: [],
    fireworks: [],
    smokeWisps: [],
    wishMade: false,
    explosionT: 0,
    shootingStarT: 0,
    shootingStarX: -100,
    shootingStarY: -100,
    shootingStarVX: 0,
    shootingStarVY: 0,
    shootingStarLife: 0,
    shootingStarActive: false,
    nextShootingStarT: 0,
  });

  const micRef = useRef(null);

  const triggerWish = () => {
    const state = stateRef.current;
    if (state.wishMade) return;
    state.wishMade = true;
    state.explosionT = performance.now();

    const canvas = canvasRef.current;
    if (!canvas) return;
    const w = canvas.width;
    const h = canvas.height;
    const cx = w / 2;
    const cy = h / 2;

    // Smoke wisps first (candle out)
    for (let i = 0; i < 8; i++) {
      state.smokeWisps.push(new SmokeWisp(cx, cy - 80));
    }

    // Wish star burst after 600ms
    setTimeout(() => {
      const colors = ['#ffd700', '#ff6b9d', '#c084fc', '#7dd3fc', '#6ee7b7', '#fbbf24', '#f9a8d4', '#fff'];
      for (let i = 0; i < 200; i++) {
        const angle = Math.random() * Math.PI * 2;
        const speed = 2 + Math.random() * 7;
        state.particles.push(new Particle(cx, cy - 80, {
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - 2,
          size: 3 + Math.random() * 5,
          color: colors[Math.floor(Math.random() * colors.length)],
          decay: 0.007 + Math.random() * 0.012,
          gravity: 0.08,
          glow: true,
          shape: ['circle', 'petal', 'star'][Math.floor(Math.random() * 3)],
        }));
      }
    }, 600);

    // Fireworks
    for (let i = 0; i < 6; i++) {
      setTimeout(() => {
        state.fireworks.push(new Firework(
          cx + (Math.random() - 0.5) * w * 0.6,
          h,
          cx + (Math.random() - 0.5) * w * 0.5,
          h * 0.1 + Math.random() * h * 0.35,
        ));
      }, i * 350);
    }

    setTimeout(() => onWishMade?.(), 3500);
  };

  useEffect(() => {
    if (!active) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    let w = canvas.width = window.innerWidth;
    let h = canvas.height = window.innerHeight;
    const state = stateRef.current;

    state.stars = Array.from({ length: 150 }, () => new Star(w, h));
    state.nextShootingStarT = 6000;

    const resize = () => {
      w = canvas.width = window.innerWidth;
      h = canvas.height = window.innerHeight;
      state.stars = Array.from({ length: 150 }, () => new Star(w, h));
    };
    window.addEventListener('resize', resize);

    // Orbiting planet data
    const planets = [
      { orbitR: 0.35, orbitSpeed: 0.0004, angle: 0, size: 14, hue: 220, ringRatio: 1.9 },
      { orbitR: 0.25, orbitSpeed: 0.0007, angle: 2.1, size: 8,  hue: 30,  ringRatio: 0 },
    ];

    // Milky Way band — precompute dots
    const milkyWayDots = Array.from({ length: 200 }, () => ({
      x: Math.random() * w,
      y: h * 0.2 + Math.random() * h * 0.45,
      size: 0.3 + Math.random() * 0.8,
      alpha: 0.05 + Math.random() * 0.15,
    }));

    // Mic setup
    let analyser = null;
    let micDataArray = null;
    let micActive = false;

    const setupMic = async () => {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
        const audioCtx = new AudioContext();
        const source = audioCtx.createMediaStreamSource(stream);
        analyser = audioCtx.createAnalyser();
        analyser.fftSize = 256;
        source.connect(analyser);
        micDataArray = new Uint8Array(analyser.frequencyBinCount);
        micActive = true;
        micRef.current = { stream, audioCtx };
      } catch (e) {
        console.log('Mic not available, using button fallback');
      }
    };
    setupMic();

    const render = (t) => {
      ctx.clearRect(0, 0, w, h);

      // Night sky gradient
      const sky = ctx.createLinearGradient(0, 0, 0, h);
      sky.addColorStop(0, '#000510');
      sky.addColorStop(0.4, '#000820');
      sky.addColorStop(1, '#020c18');
      ctx.fillStyle = sky;
      ctx.fillRect(0, 0, w, h);

      // Milky Way band — draw without blur filter (ctx.filter is slow; use pre-dimmed alpha instead)
      ctx.save();
      ctx.shadowBlur = 3;
      ctx.shadowColor = 'rgba(255,255,255,0.3)';
      milkyWayDots.forEach(dot => {
        ctx.globalAlpha = dot.alpha;
        ctx.fillStyle = 'rgba(255,255,255,0.8)';
        ctx.beginPath();
        ctx.arc(dot.x, dot.y, dot.size, 0, Math.PI * 2);
        ctx.fill();
      });
      ctx.restore();

      // Stars — batch under one shadow state
      ctx.save();
      ctx.shadowBlur = 6;
      state.stars.forEach(s => s.draw(ctx, t));
      ctx.restore();

      // Nebula clouds — animated drift
      [
        { cx: 0.3, cy: 0.3, r: 0.4, hue: 270, alpha: 0.06, driftX: Math.sin(t * 0.0002) * 0.02 },
        { cx: 0.72, cy: 0.55, r: 0.35, hue: 200, alpha: 0.05, driftX: Math.cos(t * 0.0003) * 0.015 },
        { cx: 0.15, cy: 0.65, r: 0.25, hue: 340, alpha: 0.04, driftX: Math.sin(t * 0.00025) * 0.01 },
      ].forEach(n => {
        const nx = (n.cx + n.driftX) * w;
        const ny = n.cy * h;
        const nr = n.r * Math.min(w, h);
        const neb = ctx.createRadialGradient(nx, ny, 0, nx, ny, nr);
        neb.addColorStop(0, `hsla(${n.hue}, 80%, 55%, ${n.alpha * 2})`);
        neb.addColorStop(0.5, `hsla(${n.hue}, 70%, 45%, ${n.alpha})`);
        neb.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = neb;
        ctx.fillRect(0, 0, w, h);
      });

      // Orbiting planets
      planets.forEach(p => {
        p.angle += p.orbitSpeed * t * 0.01;
        const px = w * 0.5 + Math.cos(p.angle) * w * p.orbitR;
        const py = h * 0.5 + Math.sin(p.angle) * h * 0.18;
        ctx.save();
        // Planet glow
        const pg = ctx.createRadialGradient(px, py, 0, px, py, p.size * 1.5);
        pg.addColorStop(0, `hsla(${p.hue}, 70%, 65%, 0.9)`);
        pg.addColorStop(0.7, `hsla(${p.hue}, 60%, 40%, 0.6)`);
        pg.addColorStop(1, `hsla(${p.hue}, 50%, 20%, 0)`);
        ctx.fillStyle = pg;
        ctx.shadowBlur = p.size * 2;
        ctx.shadowColor = `hsl(${p.hue}, 70%, 60%)`;
        ctx.beginPath();
        ctx.arc(px, py, p.size, 0, Math.PI * 2);
        ctx.fill();
        // Ring
        if (p.ringRatio > 1) {
          ctx.save();
          ctx.globalAlpha = 0.35;
          ctx.strokeStyle = `hsl(${p.hue + 30}, 60%, 70%)`;
          ctx.lineWidth = 3;
          ctx.beginPath();
          ctx.ellipse(px, py, p.size * p.ringRatio, p.size * 0.35, 0.3, 0, Math.PI * 2);
          ctx.stroke();
          ctx.restore();
        }
        ctx.restore();
      });

      // Shooting star (every ~8s)
      state.shootingStarT += 16;
      if (state.shootingStarT > state.nextShootingStarT) {
        state.shootingStarT = 0;
        state.nextShootingStarT = 6000 + Math.random() * 6000;
        state.shootingStarX = Math.random() * w * 0.6;
        state.shootingStarY = Math.random() * h * 0.3;
        const angle = Math.PI / 5 + (Math.random() - 0.5) * 0.2;
        const speed = 12 + Math.random() * 6;
        state.shootingStarVX = Math.cos(angle) * speed;
        state.shootingStarVY = Math.sin(angle) * speed;
        state.shootingStarLife = 1;
        state.shootingStarActive = true;
      }
      if (state.shootingStarActive) {
        state.shootingStarX += state.shootingStarVX;
        state.shootingStarY += state.shootingStarVY;
        state.shootingStarLife -= 0.025;
        if (state.shootingStarLife <= 0) state.shootingStarActive = false;
        else {
          const sl = state.shootingStarLife;
          const tailLen = 120 * sl;
          const grad = ctx.createLinearGradient(
            state.shootingStarX, state.shootingStarY,
            state.shootingStarX - state.shootingStarVX * tailLen / 12,
            state.shootingStarY - state.shootingStarVY * tailLen / 12,
          );
          grad.addColorStop(0, `rgba(255,255,220, ${sl})`);
          grad.addColorStop(1, 'rgba(255,255,200,0)');
          ctx.save();
          ctx.strokeStyle = grad;
          ctx.lineWidth = 2 * sl;
          ctx.shadowBlur = 8;
          ctx.shadowColor = 'rgba(255,255,200,0.8)';
          ctx.beginPath();
          ctx.moveTo(state.shootingStarX, state.shootingStarY);
          ctx.lineTo(
            state.shootingStarX - state.shootingStarVX * tailLen / 12,
            state.shootingStarY - state.shootingStarVY * tailLen / 12,
          );
          ctx.stroke();
          ctx.restore();
        }
      }

      // Canvas flame (only if wish not made)
      const cx = w / 2;
      const cy = h * 0.5;
      if (!state.wishMade) {
        drawCanvasFlame(ctx, cx, cy - 80, 16, t, 1.0);
      }

      // Smoke wisps
      state.smokeWisps = state.smokeWisps.filter(s => s.update());
      state.smokeWisps.forEach(s => s.draw(ctx));

      // Mic check
      if (micActive && analyser && !state.wishMade) {
        analyser.getByteFrequencyData(micDataArray);
        const volume = micDataArray.reduce((a, b) => a + b, 0) / micDataArray.length;
        if (volume > 25) triggerWish();
      }

      // Particles + fireworks
      state.particles = state.particles.filter(p => p.update());
      state.particles.forEach(p => p.draw(ctx));

      state.fireworks = state.fireworks.filter(f => f.update(state.particles));
      state.fireworks.forEach(f => f.draw(ctx));

      animRef.current = requestAnimationFrame(render);
    };

    animRef.current = requestAnimationFrame(render);

    return () => {
      cancelAnimationFrame(animRef.current);
      window.removeEventListener('resize', resize);
      if (micRef.current) {
        micRef.current.stream?.getTracks().forEach(t => t.stop());
        micRef.current.audioCtx?.close();
      }
    };
  }, [active]);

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

// ============================================================
// Scene 5: Cake canvas — 4 firework patterns, confetti handled by ConfettiCanvas
// ============================================================
export function CakeCanvas({ active }) {
  const canvasRef = useRef(null);
  const animRef = useRef(null);

  useEffect(() => {
    if (!active) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    let w = canvas.width = window.innerWidth;
    let h = canvas.height = window.innerHeight;

    const particles = [];
    const fireworks = [];

    const resize = () => {
      w = canvas.width = window.innerWidth;
      h = canvas.height = window.innerHeight;
    };
    window.addEventListener('resize', resize);

    // Launch fireworks continuously with named patterns
    const launchFirework = () => {
      fireworks.push(new Firework(
        w * 0.05 + Math.random() * w * 0.9,
        h,
        w * 0.1 + Math.random() * w * 0.8,
        h * 0.05 + Math.random() * h * 0.5,
      ));
    };

    const fwInterval = setInterval(launchFirework, 700);
    launchFirework();
    setTimeout(launchFirework, 200);
    setTimeout(launchFirework, 500);

    // Streamer ribbons
    const streamers = Array.from({ length: 8 }, (_, i) => ({
      x: (i / 7) * w * 0.9 + w * 0.05,
      y: -50 - Math.random() * 100,
      vy: 2 + Math.random() * 2,
      amp: 30 + Math.random() * 40,
      freq: 0.02 + Math.random() * 0.03,
      offset: Math.random() * Math.PI * 2,
      hue: Math.random() * 360,
      len: 60 + Math.random() * 80,
      t: 0,
    }));

    const render = (t) => {
      ctx.clearRect(0, 0, w, h);

      // Background
      const bg = ctx.createLinearGradient(0, 0, 0, h);
      bg.addColorStop(0, '#080015');
      bg.addColorStop(1, '#100020');
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, w, h);

      // Streamer ribbons
      streamers.forEach(s => {
        s.t += 1;
        s.y += s.vy;
        if (s.y - s.len > h) {
          s.y = -s.len - 20;
          s.x = Math.random() * w;
        }
        ctx.save();
        ctx.globalAlpha = 0.65;
        ctx.strokeStyle = `hsl(${s.hue}, 85%, 65%)`;
        ctx.lineWidth = 2.5;
        ctx.shadowBlur = 6;
        ctx.shadowColor = `hsl(${s.hue}, 85%, 65%)`;
        ctx.beginPath();
        for (let step = 0; step <= s.len; step += 3) {
          const sx = s.x + Math.sin(s.offset + (s.y + step) * s.freq) * s.amp;
          const sy = s.y + step;
          if (step === 0) ctx.moveTo(sx, sy);
          else ctx.lineTo(sx, sy);
        }
        ctx.stroke();
        ctx.restore();
      });

      // Fireworks
      const toRemove = [];
      fireworks.forEach((fw, i) => {
        if (!fw.update(particles)) toRemove.push(i);
        else fw.draw(ctx);
      });
      toRemove.reverse().forEach(i => fireworks.splice(i, 1));

      // Particles
      const pToRemove = [];
      particles.forEach((p, i) => {
        if (!p.update()) pToRemove.push(i);
        else p.draw(ctx);
      });
      pToRemove.reverse().forEach(i => particles.splice(i, 1));

      animRef.current = requestAnimationFrame(render);
    };

    animRef.current = requestAnimationFrame(render);

    return () => {
      cancelAnimationFrame(animRef.current);
      clearInterval(fwInterval);
      window.removeEventListener('resize', resize);
    };
  }, [active]);

  return (
    <canvas
      ref={canvasRef}
      style={{
        position: 'fixed', inset: 0,
        width: '100vw', height: '100vh',
        zIndex: 2,
        cursor: 'none',
        pointerEvents: 'none',
      }}
    />
  );
}

// ============================================================
// Scene 7: Final canvas — heart rain, particle name, bloom sequence
// ============================================================
export function FinalCanvas({ active, name }) {
  const canvasRef = useRef(null);
  const animRef = useRef(null);

  useEffect(() => {
    if (!active) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    let w = canvas.width = window.innerWidth;
    let h = canvas.height = window.innerHeight;

    const particles = [];
    const fireworks = [];
    const stars = Array.from({ length: 120 }, () => new Star(w, h));
    const heartRain = Array.from({ length: 20 }, () => new HeartRainDrop(w));

    // Text particles — assemble name from particles
    let nameParticles = [];
    let namePositions = [];
    const nameAssembleDelay = 5000;
    let assembleStarted = false;
    let assembleT = 0;

    // Pre-compute name positions after small delay
    setTimeout(() => {
      namePositions = getTextParticlePositions(name, ctx, w, h * 0.6, w < 500 ? 60 : 90);
      // Spawn name particles at random positions, then animate to target
      nameParticles = namePositions.map(pos => {
        const colors = ['#ffd700', '#ff6b9d', '#c084fc', '#7dd3fc', '#f9a8d4'];
        return {
          x: Math.random() * w,
          y: Math.random() * h,
          targetX: pos.x,
          targetY: pos.y + h * 0.2,
          color: colors[Math.floor(Math.random() * colors.length)],
          size: 1.5 + Math.random() * 2,
          arrived: false,
          speed: 0.04 + Math.random() * 0.04,
          orbitAngle: Math.random() * Math.PI * 2,
          orbitR: 60 + Math.random() * 60,
        };
      });
      assembleStarted = true;
    }, nameAssembleDelay - 500);

    const resize = () => {
      w = canvas.width = window.innerWidth;
      h = canvas.height = window.innerHeight;
    };
    window.addEventListener('resize', resize);

    const launchFirework = () => {
      fireworks.push(new Firework(
        w * 0.1 + Math.random() * w * 0.8,
        h,
        w * 0.15 + Math.random() * w * 0.7,
        h * 0.05 + Math.random() * h * 0.45,
      ));
    };

    const fwInterval = setInterval(launchFirework, 900);
    launchFirework();

    const render = (t) => {
      ctx.clearRect(0, 0, w, h);

      const bg = ctx.createLinearGradient(0, 0, 0, h);
      bg.addColorStop(0, '#000308');
      bg.addColorStop(1, '#010510');
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, w, h);

      stars.forEach(s => s.draw(ctx, t));

      // Heart rain
      heartRain.forEach(h2 => {
        h2.update(h);
        h2.draw(ctx);
      });

      // Name particle assembly
      if (assembleStarted) {
        assembleT++;
        nameParticles.forEach(p => {
          if (!p.arrived) {
            // Orbit then lock phase
            if (assembleT < 60) {
              // Orbit phase
              p.orbitAngle += 0.08;
              p.x += (p.targetX + Math.cos(p.orbitAngle) * p.orbitR - p.x) * p.speed * 0.3;
              p.y += (p.targetY + Math.sin(p.orbitAngle) * p.orbitR - p.y) * p.speed * 0.3;
            } else {
              // Lock to target
              p.x += (p.targetX - p.x) * p.speed;
              p.y += (p.targetY - p.y) * p.speed;
              if (Math.abs(p.targetX - p.x) < 1.5 && Math.abs(p.targetY - p.y) < 1.5) {
                p.arrived = true;
              }
            }
          }
          ctx.save();
          ctx.globalAlpha = p.arrived ? 0.9 : 0.7;
          ctx.shadowBlur = p.arrived ? 14 : 6;
          ctx.shadowColor = p.color;
          ctx.fillStyle = p.color;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        });
      }

      // Fireworks
      const toRemove = [];
      fireworks.forEach((fw, i) => {
        if (!fw.update(particles)) toRemove.push(i);
        else fw.draw(ctx);
      });
      toRemove.reverse().forEach(i => fireworks.splice(i, 1));

      const pToRemove = [];
      particles.forEach((p, i) => {
        if (!p.update()) pToRemove.push(i);
        else p.draw(ctx);
      });
      pToRemove.reverse().forEach(i => particles.splice(i, 1));

      animRef.current = requestAnimationFrame(render);
    };

    animRef.current = requestAnimationFrame(render);

    return () => {
      cancelAnimationFrame(animRef.current);
      clearInterval(fwInterval);
      window.removeEventListener('resize', resize);
    };
  }, [active, name]);

  return (
    <canvas
      ref={canvasRef}
      style={{
        position: 'fixed', inset: 0,
        width: '100vw', height: '100vh',
        zIndex: 2,
        cursor: 'none',
        pointerEvents: 'none',
      }}
    />
  );
}
