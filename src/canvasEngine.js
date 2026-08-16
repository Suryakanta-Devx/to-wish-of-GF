// ============================================
// CANVAS ENGINE — Particles, Flowers, Fireworks
// ============================================

// ---- PARTICLE CLASS ----
export class Particle {
  constructor(x, y, options = {}) {
    this.x = x;
    this.y = y;
    this.vx = options.vx ?? (Math.random() - 0.5) * 2;
    this.vy = options.vy ?? (Math.random() - 0.5) * 2;
    this.life = 1;
    this.decay = options.decay ?? 0.008 + Math.random() * 0.015;
    this.size = options.size ?? 2 + Math.random() * 3;
    this.color = options.color ?? `hsl(${Math.random() * 60 + 300}, 90%, 70%)`;
    this.gravity = options.gravity ?? 0;
    this.glow = options.glow ?? true;
    this.shape = options.shape ?? 'circle';
    this.rotation = Math.random() * Math.PI * 2;
    this.rotSpeed = (Math.random() - 0.5) * 0.15;
  }

  update() {
    this.x += this.vx;
    this.y += this.vy;
    this.vy += this.gravity;
    this.vx *= 0.99;
    this.life -= this.decay;
    this.size *= 0.995;
    this.rotation += this.rotSpeed;
    return this.life > 0;
  }

  draw(ctx) {
    ctx.save();
    ctx.globalAlpha = Math.max(0, this.life);
    if (this.glow) {
      ctx.shadowBlur = 12;
      ctx.shadowColor = this.color;
    }
    ctx.fillStyle = this.color;
    ctx.translate(this.x, this.y);
    ctx.rotate(this.rotation);
    ctx.beginPath();
    if (this.shape === 'petal') {
      ctx.ellipse(0, 0, this.size * 1.5, this.size * 0.7, 0, 0, Math.PI * 2);
    } else if (this.shape === 'star') {
      drawStar(ctx, 0, 0, 5, this.size, this.size * 0.5);
    } else if (this.shape === 'heart') {
      drawHeart(ctx, 0, 0, this.size);
    } else {
      ctx.arc(0, 0, this.size, 0, Math.PI * 2);
    }
    ctx.fill();
    ctx.restore();
  }
}

function drawStar(ctx, x, y, spikes, outer, inner) {
  let rot = (Math.PI / 2) * 3;
  const step = Math.PI / spikes;
  ctx.beginPath();
  ctx.moveTo(x, y - outer);
  for (let i = 0; i < spikes; i++) {
    ctx.lineTo(x + Math.cos(rot) * outer, y + Math.sin(rot) * outer);
    rot += step;
    ctx.lineTo(x + Math.cos(rot) * inner, y + Math.sin(rot) * inner);
    rot += step;
  }
  ctx.lineTo(x, y - outer);
  ctx.closePath();
}

function drawHeart(ctx, x, y, size) {
  const s = size * 0.7;
  ctx.beginPath();
  ctx.moveTo(x, y + s * 0.4);
  ctx.bezierCurveTo(x, y - s * 0.2, x - s, y - s * 0.2, x - s, y + s * 0.2);
  ctx.bezierCurveTo(x - s, y + s * 0.7, x, y + s, x, y + s);
  ctx.bezierCurveTo(x, y + s, x + s, y + s * 0.7, x + s, y + s * 0.2);
  ctx.bezierCurveTo(x + s, y - s * 0.2, x, y - s * 0.2, x, y + s * 0.4);
  ctx.closePath();
}

// ---- SHOOTING STAR ----
export class ShootingStar {
  constructor(w, h) {
    this.reset(w, h);
  }

  reset(w, h) {
    this.x = Math.random() * w * 0.7;
    this.y = Math.random() * h * 0.5;
    this.len = 80 + Math.random() * 120;
    const angle = Math.PI / 5 + Math.random() * 0.3;
    const speed = 8 + Math.random() * 6;
    this.vx = Math.cos(angle) * speed;
    this.vy = Math.sin(angle) * speed;
    this.life = 1;
    this.decay = 0.02 + Math.random() * 0.02;
    this.hue = Math.random() < 0.5 ? 50 : 200;
    this.w = w;
    this.h = h;
    this.active = false;
    this.delay = 2000 + Math.random() * 5000;
    this.born = performance.now();
  }

  update() {
    if (!this.active) {
      if (performance.now() - this.born > this.delay) this.active = true;
      return true;
    }
    this.x += this.vx;
    this.y += this.vy;
    this.life -= this.decay;
    if (this.life <= 0 || this.x > this.w + 50 || this.y > this.h + 50) {
      this.reset(this.w, this.h);
    }
    return true;
  }

  draw(ctx) {
    if (!this.active || this.life <= 0) return;
    ctx.save();
    ctx.globalAlpha = this.life * 0.9;
    const grad = ctx.createLinearGradient(
      this.x, this.y,
      this.x - this.vx * (this.len / (Math.abs(this.vx) + 0.01)),
      this.y - this.vy * (this.len / (Math.abs(this.vy) + 0.01))
    );
    grad.addColorStop(0, `hsla(${this.hue}, 90%, 95%, 1)`);
    grad.addColorStop(1, `hsla(${this.hue}, 80%, 70%, 0)`);
    ctx.strokeStyle = grad;
    ctx.lineWidth = 2 * this.life;
    ctx.shadowBlur = 10;
    ctx.shadowColor = `hsl(${this.hue}, 90%, 80%)`;
    ctx.beginPath();
    ctx.moveTo(this.x, this.y);
    ctx.lineTo(
      this.x - this.vx * (this.len / (Math.abs(this.vx) + 0.01)) * this.life,
      this.y - this.vy * (this.len / (Math.abs(this.vy) + 0.01)) * this.life
    );
    ctx.stroke();
    ctx.restore();
  }
}

// ---- POLLEN ORB ----
export class PollenOrb {
  constructor(cx, cy, index, total) {
    this.cx = cx;
    this.cy = cy;
    this.angle = (index / total) * Math.PI * 2;
    this.radius = 22 + Math.random() * 16;
    this.speed = (0.6 + Math.random() * 0.8) * (Math.random() < 0.5 ? 1 : -1);
    this.size = 2 + Math.random() * 2.5;
    this.hue = 40 + Math.random() * 30;
    this.life = 0;
    this.growRate = 0.008 + Math.random() * 0.006;
    this.pulseOffset = Math.random() * Math.PI * 2;
  }

  update(t) {
    this.angle += this.speed * 0.02;
    if (this.life < 1) this.life = Math.min(1, this.life + this.growRate);
    this.x = this.cx + Math.cos(this.angle) * this.radius;
    this.y = this.cy + Math.sin(this.angle) * this.radius;
  }

  draw(ctx, t) {
    const pulse = Math.sin(t * 0.004 + this.pulseOffset) * 0.3 + 0.7;
    ctx.save();
    ctx.globalAlpha = this.life * 0.85 * pulse;
    ctx.shadowBlur = 10;
    ctx.shadowColor = `hsl(${this.hue}, 90%, 70%)`;
    ctx.fillStyle = `hsl(${this.hue}, 95%, 85%)`;
    ctx.beginPath();
    ctx.arc(this.x, this.y, this.size * pulse, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
}

// ---- HEART RAIN DROP ----
export class HeartRainDrop {
  constructor(w) {
    this.reset(w);
  }

  reset(w) {
    this.x = Math.random() * w;
    this.y = -20 - Math.random() * 100;
    this.vy = 1.5 + Math.random() * 2.5;
    this.vx = (Math.random() - 0.5) * 0.5;
    this.size = 8 + Math.random() * 12;
    this.rotation = Math.random() * Math.PI * 2;
    this.rotSpeed = (Math.random() - 0.5) * 0.04;
    this.hue = Math.random() < 0.6 ? 340 + Math.random() * 20 : 300 + Math.random() * 40;
    this.alpha = 0.4 + Math.random() * 0.5;
    this.w = w;
    this.active = true;
  }

  update(h) {
    this.y += this.vy;
    this.x += this.vx;
    this.rotation += this.rotSpeed;
    if (this.y > h + 30) {
      this.reset(this.w);
    }
    return true;
  }

  draw(ctx) {
    ctx.save();
    ctx.globalAlpha = this.alpha;
    ctx.translate(this.x, this.y);
    ctx.rotate(this.rotation);
    ctx.shadowBlur = 8;
    ctx.shadowColor = `hsl(${this.hue}, 90%, 70%)`;
    ctx.fillStyle = `hsl(${this.hue}, 85%, 68%)`;
    drawHeart(ctx, 0, 0, this.size);
    ctx.fill();
    ctx.restore();
  }
}

// ---- CONFETTI PIECE ----
export class ConfettiPiece {
  constructor(w) {
    this.reset(w);
  }

  reset(w) {
    this.x = Math.random() * w;
    this.y = -20 - Math.random() * 150;
    this.vy = 2 + Math.random() * 3;
    this.vx = (Math.random() - 0.5) * 1.5;
    this.flutterAmp = 1 + Math.random() * 2;
    this.flutterFreq = 0.03 + Math.random() * 0.04;
    this.flutterOffset = Math.random() * Math.PI * 2;
    this.rotation = Math.random() * Math.PI * 2;
    this.rotSpeed = (Math.random() - 0.5) * 0.12;
    this.w = 6 + Math.random() * 8;
    this.h = this.w * 0.4;
    const palettes = [
      '#ff6b9d', '#c084fc', '#ffd700', '#7dd3fc',
      '#f9a8d4', '#6ee7b7', '#fbbf24', '#fb7185', '#fff',
    ];
    this.color = palettes[Math.floor(Math.random() * palettes.length)];
    this.t = 0;
    this.canvasW = w;
    this.life = 1;
  }

  update(h) {
    this.t++;
    this.x += this.vx + Math.sin(this.t * this.flutterFreq + this.flutterOffset) * this.flutterAmp;
    this.y += this.vy;
    this.vy += 0.04; // gravity
    this.rotation += this.rotSpeed;
    if (this.y > h + 30) this.reset(this.canvasW);
    return true;
  }

  draw(ctx) {
    ctx.save();
    ctx.translate(this.x, this.y);
    ctx.rotate(this.rotation);
    ctx.fillStyle = this.color;
    ctx.shadowBlur = 4;
    ctx.shadowColor = this.color;
    ctx.globalAlpha = 0.85;
    ctx.fillRect(-this.w / 2, -this.h / 2, this.w, this.h);
    ctx.restore();
  }
}

// ---- SMOKE WISP ----
export class SmokeWisp {
  constructor(x, y) {
    this.x = x;
    this.y = y;
    this.startX = x;
    this.startY = y;
    this.vx = (Math.random() - 0.5) * 1.5;
    this.vy = -1.5 - Math.random() * 1.5;
    this.size = 4 + Math.random() * 6;
    this.life = 1;
    this.decay = 0.012 + Math.random() * 0.008;
    this.waveAmp = 8 + Math.random() * 12;
    this.waveFreq = 0.04 + Math.random() * 0.03;
    this.waveOffset = Math.random() * Math.PI * 2;
    this.t = 0;
  }

  update() {
    this.t++;
    this.x = this.startX + this.vx * this.t + Math.sin(this.t * this.waveFreq + this.waveOffset) * this.waveAmp;
    this.y = this.startY + this.vy * this.t;
    this.life -= this.decay;
    this.size += 0.3;
    return this.life > 0;
  }

  draw(ctx) {
    ctx.save();
    ctx.globalAlpha = this.life * 0.35;
    ctx.shadowBlur = 0;
    ctx.fillStyle = `rgba(220, 220, 240, ${this.life})`;
    ctx.beginPath();
    ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
}

// ---- FIREWORK CLASS (with named patterns) ----
export class Firework {
  constructor(x, y, targetX, targetY) {
    this.x = x;
    this.y = y;
    this.targetX = targetX;
    this.targetY = targetY;
    this.speed = 8 + Math.random() * 4;
    const angle = Math.atan2(targetY - y, targetX - x);
    this.vx = Math.cos(angle) * this.speed;
    this.vy = Math.sin(angle) * this.speed;
    this.life = 1;
    this.exploded = false;
    this.hue = Math.random() * 360;
    this.trail = [];
    // Named pattern: ring | willow | crossette | chrysanthemum
    const patterns = ['ring', 'willow', 'crossette', 'chrysanthemum'];
    this.pattern = patterns[Math.floor(Math.random() * patterns.length)];
  }

  update(particles) {
    if (!this.exploded) {
      this.trail.push({ x: this.x, y: this.y });
      if (this.trail.length > 8) this.trail.shift();
      this.x += this.vx;
      this.y += this.vy;
      const dx = this.targetX - this.x;
      const dy = this.targetY - this.y;
      if (Math.sqrt(dx * dx + dy * dy) < 15) {
        this.explode(particles);
        return false;
      }
      return true;
    }
    return false;
  }

  explode(particles) {
    this.exploded = true;
    const h = this.hue;
    const cx = this.x;
    const cy = this.y;

    if (this.pattern === 'ring') {
      // Perfect ring burst
      const count = 80;
      const speed = 4;
      for (let i = 0; i < count; i++) {
        const angle = (i / count) * Math.PI * 2;
        particles.push(new Particle(cx, cy, {
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          size: 2.5 + Math.random() * 2,
          color: `hsl(${h + Math.random() * 30}, 95%, 70%)`,
          decay: 0.01 + Math.random() * 0.01,
          gravity: 0.05,
          glow: true,
          shape: 'circle',
        }));
      }

    } else if (this.pattern === 'willow') {
      // Drooping willow — particles shoot up then droop with strong gravity
      const count = 70;
      for (let i = 0; i < count; i++) {
        const angle = (i / count) * Math.PI * 2;
        const speed = 3 + Math.random() * 4;
        particles.push(new Particle(cx, cy, {
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - 1,
          size: 2 + Math.random() * 3,
          color: `hsl(${h + Math.random() * 50 - 25}, 90%, 65%)`,
          decay: 0.008 + Math.random() * 0.006,
          gravity: 0.12,
          glow: true,
          shape: i % 4 === 0 ? 'star' : 'circle',
        }));
      }

    } else if (this.pattern === 'crossette') {
      // 4 sub-bursts
      const subCount = 4;
      for (let s = 0; s < subCount; s++) {
        const subAngle = (s / subCount) * Math.PI * 2;
        const subSpeed = 5;
        const subX = cx + Math.cos(subAngle) * 20;
        const subY = cy + Math.sin(subAngle) * 20;
        const subHue = h + s * 30;
        const inner = 20;
        for (let i = 0; i < inner; i++) {
          const angle = (i / inner) * Math.PI * 2;
          const speed = 1.5 + Math.random() * 2.5;
          particles.push(new Particle(subX, subY, {
            vx: Math.cos(angle) * speed + Math.cos(subAngle) * 2,
            vy: Math.sin(angle) * speed + Math.sin(subAngle) * 2,
            size: 2 + Math.random() * 2,
            color: `hsl(${subHue}, 90%, 70%)`,
            decay: 0.013 + Math.random() * 0.01,
            gravity: 0.07,
            glow: true,
            shape: 'circle',
          }));
        }
      }

    } else if (this.pattern === 'chrysanthemum') {
      // Dense floral — multiple speed rings
      [2, 4, 6].forEach((speed, ri) => {
        const count = 50 + ri * 20;
        for (let i = 0; i < count; i++) {
          const angle = (i / count) * Math.PI * 2;
          particles.push(new Particle(cx, cy, {
            vx: Math.cos(angle) * speed,
            vy: Math.sin(angle) * speed,
            size: 1.5 + Math.random() * 2.5,
            color: `hsl(${h + ri * 20 + Math.random() * 20}, 90%, ${65 + ri * 5}%)`,
            decay: 0.009 + Math.random() * 0.008,
            gravity: 0.04,
            glow: true,
            shape: ri === 0 ? 'petal' : 'circle',
          }));
        }
      });
    }
  }

  draw(ctx) {
    if (!this.exploded) {
      ctx.save();
      this.trail.forEach((pt, i) => {
        const alpha = i / this.trail.length;
        ctx.globalAlpha = alpha * 0.6;
        ctx.shadowBlur = 6;
        ctx.shadowColor = `hsl(${this.hue}, 90%, 70%)`;
        ctx.fillStyle = `hsl(${this.hue}, 90%, 70%)`;
        ctx.beginPath();
        ctx.arc(pt.x, pt.y, 2 * alpha, 0, Math.PI * 2);
        ctx.fill();
      });
      ctx.globalAlpha = 1;
      ctx.shadowBlur = 15;
      ctx.shadowColor = `hsl(${this.hue}, 90%, 70%)`;
      ctx.fillStyle = `hsl(${this.hue}, 90%, 80%)`;
      ctx.beginPath();
      ctx.arc(this.x, this.y, 3, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }
}

// ---- AMBIENT PARTICLE SYSTEM (Scene 1 background) ----
export class AmbientParticle {
  constructor(w, h) {
    this.reset(w, h);
  }

  reset(w, h) {
    this.x = Math.random() * w;
    this.y = Math.random() * h;
    this.size = 0.5 + Math.random() * 2.5;
    this.baseSize = this.size;
    this.vx = (Math.random() - 0.5) * 0.4;
    this.vy = (Math.random() - 0.5) * 0.4 - 0.1;
    this.life = Math.random();
    this.growRate = 0.003 + Math.random() * 0.005;
    this.hue = 200 + Math.random() * 160;
    this.w = w;
    this.h = h;
    this.pulseOffset = Math.random() * Math.PI * 2;
    this.glowSize = 8 + Math.random() * 20;
    this.shape = Math.random() < 0.15 ? 'petal' : 'circle';
  }

  update(t) {
    this.x += this.vx;
    this.y += this.vy;
    this.life += this.growRate;
    const pulse = Math.sin(t * 0.002 + this.pulseOffset) * 0.3 + 0.7;
    this.displaySize = this.baseSize * pulse;
    if (this.life > 1 || this.x < -20 || this.x > this.w + 20 || this.y < -20) {
      this.life = 0;
      this.x = Math.random() * this.w;
      this.y = this.h + 10;
    }
  }

  draw(ctx, t) {
    const alpha = this.life < 0.2 ? this.life / 0.2 : this.life > 0.8 ? (1 - this.life) / 0.2 : 1;
    const pulse = Math.sin(t * 0.002 + this.pulseOffset) * 0.3 + 0.7;
    ctx.save();
    ctx.globalAlpha = alpha * 0.8;
    ctx.shadowBlur = this.glowSize * pulse;
    ctx.shadowColor = `hsl(${this.hue}, 90%, 70%)`;
    ctx.fillStyle = `hsl(${this.hue}, 90%, 80%)`;
    ctx.beginPath();
    if (this.shape === 'petal') {
      ctx.ellipse(this.x, this.y, this.displaySize * 1.8, this.displaySize * 0.7, pulse * Math.PI, 0, Math.PI * 2);
    } else {
      ctx.arc(this.x, this.y, this.displaySize, 0, Math.PI * 2);
    }
    ctx.fill();
    ctx.restore();
  }
}

// ---- STAR FIELD (Scene 4 / Scene 7) ----
export class Star {
  constructor(w, h) {
    this.x = Math.random() * w;
    this.y = Math.random() * h;
    this.size = 0.3 + Math.random() * 2;
    this.twinkleOffset = Math.random() * Math.PI * 2;
    this.twinkleSpeed = 0.5 + Math.random() * 2;
    this.hue = Math.random() < 0.2 ? (Math.random() < 0.5 ? 45 : 290) : 210;
    this.alpha = 0.3 + Math.random() * 0.7;
  }

  draw(ctx, t) {
    const twinkle = Math.sin(t * 0.001 * this.twinkleSpeed + this.twinkleOffset) * 0.4 + 0.6;
    ctx.save();
    ctx.globalAlpha = this.alpha * twinkle;
    ctx.shadowBlur = this.size > 1.3 ? 12 : 4;
    ctx.shadowColor = `hsl(${this.hue}, 80%, 80%)`;
    ctx.fillStyle = `hsl(${this.hue}, 80%, 95%)`;
    ctx.beginPath();
    ctx.arc(this.x, this.y, this.size * twinkle, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
}

// ---- FLOWER RENDERER (Canvas procedural) ----
export class ProceduralFlower {
  constructor(x, groundY, options = {}) {
    this.x = x;
    this.groundY = groundY;
    this.targetHeight = options.height ?? (120 + Math.random() * 80);
    this.hue = options.hue ?? (Math.random() * 360);
    this.petalCount = options.petalCount ?? (5 + Math.floor(Math.random() * 4));
    this.stemHeight = 0;
    this.stemMaxHeight = this.targetHeight;
    this.petalRadius = options.petalRadius ?? (16 + Math.random() * 14);
    this.stage = 'growing'; // growing | blooming | bloomed | heart
    // Staggered petal opening — each petal has own progress
    this.petalProgress = Array.from({ length: this.petalCount }, () => 0);
    this.petalDelay = Array.from({ length: this.petalCount }, (_, i) => i * 0.06);
    this.petalOpen = 0;
    this.windAngle = 0;
    this.windOffset = Math.random() * Math.PI * 2;
    this.windGust = 0; // shared wind gust, set externally
    this.particleTimer = 0;
    this.particles = [];
    this.pollenOrbs = [];
    this.heartX = null;
    this.heartY = null;
    this.isMovingToHeart = false;
    this.currentX = x;
    this.currentY = groundY;
    this.scale = 1;
    this.seedlingPhase = 0; // 0-1 seedling appear
  }

  update(t, emitParticles) {
    // Seedling phase
    if (this.stage === 'growing' && this.stemHeight < 8) {
      this.seedlingPhase = Math.min(1, this.seedlingPhase + 0.04);
    }

    const windBase = Math.sin(t * 0.001 + this.windOffset) * 0.06;
    this.windAngle = windBase + this.windGust * 0.4;

    if (this.stage === 'growing') {
      this.stemHeight = Math.min(this.stemHeight + 1.5, this.stemMaxHeight);
      if (this.stemHeight >= this.stemMaxHeight) this.stage = 'blooming';
    } else if (this.stage === 'blooming') {
      // Advance overall open progress
      this.petalOpen = Math.min(this.petalOpen + 0.025, 1);
      // Each petal opens with delay
      let allDone = true;
      for (let i = 0; i < this.petalCount; i++) {
        const progress = Math.max(0, this.petalOpen - this.petalDelay[i]);
        this.petalProgress[i] = Math.min(1, progress / (1 - this.petalDelay[i] + 0.001));
        if (this.petalProgress[i] < 1) allDone = false;
      }
      if (allDone && this.petalOpen >= 1) {
        this.stage = 'bloomed';
        if (emitParticles) emitParticles(this.getHeadPos());
        // Spawn pollen orbs
        for (let i = 0; i < 12; i++) {
          this.pollenOrbs.push(new PollenOrb(
            this.getHeadPos().x,
            this.getHeadPos().y,
            i, 12
          ));
        }
      }
    } else if (this.stage === 'bloomed') {
      this.particleTimer++;
      // Update pollen
      const headPos = this.getHeadPos();
      this.pollenOrbs.forEach(p => {
        p.cx = headPos.x;
        p.cy = headPos.y;
        p.update(t);
      });
    }

    // Move to heart position
    if (this.isMovingToHeart && this.heartX !== null) {
      const dx = this.heartX - this.currentX;
      const dy = this.heartY - this.currentY;
      this.currentX += dx * 0.04;
      this.currentY += dy * 0.04;
    }

    // Update own particles
    this.particles = this.particles.filter(p => p.update());
  }

  getHeadPos() {
    return {
      x: this.currentX + Math.sin(this.windAngle) * this.stemHeight * 0.3,
      y: this.currentY - this.stemHeight,
    };
  }

  draw(ctx, t) {
    const stemTipX = this.currentX + Math.sin(this.windAngle) * this.stemHeight * 0.3;
    const stemTipY = this.currentY - this.stemHeight;
    const isStem = !this.isMovingToHeart;

    ctx.save();

    if (isStem && this.stemHeight > 0) {
      // Seedling glow at base
      if (this.seedlingPhase < 1) {
        ctx.save();
        ctx.globalAlpha = (1 - this.seedlingPhase) * 0.5;
        ctx.shadowBlur = 20;
        ctx.shadowColor = 'rgba(100, 255, 100, 0.8)';
        ctx.fillStyle = 'rgba(100, 255, 100, 0.3)';
        ctx.beginPath();
        ctx.arc(this.currentX, this.currentY, 12 * (1 - this.seedlingPhase + 0.1), 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      // Stem
      ctx.beginPath();
      ctx.moveTo(this.currentX, this.currentY);
      ctx.quadraticCurveTo(
        this.currentX + Math.sin(this.windAngle) * this.stemHeight * 0.5,
        this.currentY - this.stemHeight * 0.5,
        stemTipX, stemTipY
      );
      ctx.strokeStyle = `hsl(130, 50%, 28%)`;
      ctx.lineWidth = 3.5;
      ctx.lineCap = 'round';
      ctx.shadowBlur = 4;
      ctx.shadowColor = 'rgba(100, 200, 100, 0.3)';
      ctx.stroke();

      // Leaves
      if (this.stemHeight > 40) {
        this.drawLeaf(ctx, this.currentX, this.currentY - this.stemHeight * 0.45, this.windAngle);
      }
    }

    // Flower head
    const headX = isStem ? stemTipX : this.currentX;
    const headY = isStem ? stemTipY : this.currentY;

    if (this.petalOpen > 0) {
      this.drawPetals(ctx, headX, headY);
      this.drawCenter(ctx, headX, headY);
    }

    // Pollen orbs (only when bloomed and not moving to heart)
    if (this.stage === 'bloomed' && !this.isMovingToHeart) {
      this.pollenOrbs.forEach(p => p.draw(ctx, t || 0));
    }

    // Own particles
    this.particles.forEach(p => p.draw(ctx));

    ctx.restore();
  }

  drawLeaf(ctx, x, y, windAngle) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(Math.PI / 4 + windAngle);
    ctx.beginPath();
    ctx.ellipse(8, 0, 14, 5, 0, 0, Math.PI * 2);
    ctx.fillStyle = `hsl(130, 55%, 32%)`;
    ctx.shadowBlur = 4;
    ctx.shadowColor = 'rgba(100, 200, 100, 0.2)';
    ctx.fill();
    ctx.restore();

    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(-Math.PI / 4 + windAngle);
    ctx.beginPath();
    ctx.ellipse(-8, 0, 14, 5, 0, 0, Math.PI * 2);
    ctx.fillStyle = `hsl(130, 55%, 32%)`;
    ctx.fill();
    ctx.restore();
  }

  drawPetals(ctx, x, y) {
    for (let i = 0; i < this.petalCount; i++) {
      const eased = this.easeOutBack(this.petalProgress[i]);
      const pr = this.petalRadius * eased;
      const dist = pr * 0.85;
      const angle = (i / this.petalCount) * Math.PI * 2 + this.windAngle;
      const px = x + Math.cos(angle) * dist;
      const py = y + Math.sin(angle) * dist;

      ctx.save();
      ctx.translate(px, py);
      ctx.rotate(angle + Math.PI / 2);

      const gradient = ctx.createRadialGradient(0, -pr * 0.3, 0, 0, 0, pr);
      gradient.addColorStop(0, `hsla(${this.hue + 20}, 90%, 85%, 0.95)`);
      gradient.addColorStop(0.6, `hsla(${this.hue}, 85%, 70%, 0.9)`);
      gradient.addColorStop(1, `hsla(${this.hue - 20}, 80%, 55%, 0.7)`);

      ctx.beginPath();
      ctx.ellipse(0, 0, pr * 0.55, pr, 0, 0, Math.PI * 2);
      ctx.fillStyle = gradient;
      ctx.shadowBlur = 10;
      ctx.shadowColor = `hsla(${this.hue}, 80%, 70%, 0.5)`;
      ctx.fill();
      ctx.restore();
    }
  }

  drawCenter(ctx, x, y) {
    const eased = this.easeOutBack(this.petalOpen);
    ctx.save();
    const grad = ctx.createRadialGradient(x, y, 0, x, y, 12 * eased);
    grad.addColorStop(0, `hsla(50, 95%, 90%, 1)`);
    grad.addColorStop(0.5, `hsla(45, 90%, 70%, 0.9)`);
    grad.addColorStop(1, `hsla(40, 85%, 55%, 0.7)`);
    ctx.beginPath();
    ctx.arc(x, y, 12 * eased, 0, Math.PI * 2);
    ctx.fillStyle = grad;
    ctx.shadowBlur = 20;
    ctx.shadowColor = 'rgba(255, 215, 0, 0.7)';
    ctx.fill();
    ctx.restore();
  }

  easeOutBack(t) {
    const c1 = 1.70158;
    const c3 = c1 + 1;
    return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2);
  }
}

// ---- BUTTERFLY RENDERER ----
export class Butterfly {
  constructor(startX, startY) {
    this.x = startX;
    this.y = startY;
    this.pathProgress = 0;
    this.wingAngle = 0;
    this.wingDir = 1;
    this.size = 30;
    this.hue = 270 + Math.random() * 60;
    this.glowTrail = [];
    this.path = []; // set externally
    this.speed = 0.004;
    this.landed = false;
    this.visible = true;
  }

  update() {
    this.wingAngle += 0.12 * this.wingDir;
    if (Math.abs(this.wingAngle) > 0.8) this.wingDir *= -1;

    if (!this.landed && this.path.length > 0) {
      this.pathProgress = Math.min(this.pathProgress + this.speed, 1);
      const pos = this.getPathPos(this.pathProgress);
      this.glowTrail.push({ x: pos.x, y: pos.y, life: 1 });
      if (this.glowTrail.length > 20) this.glowTrail.shift();
      this.x = pos.x;
      this.y = pos.y;
      if (this.pathProgress >= 1) this.landed = true;
    }

    this.glowTrail.forEach(p => { p.life -= 0.04; });
    this.glowTrail = this.glowTrail.filter(p => p.life > 0);
  }

  getPathPos(t) {
    if (this.path.length < 2) return { x: this.x, y: this.y };
    const totalSegments = this.path.length - 1;
    const segment = Math.floor(t * totalSegments);
    const segT = (t * totalSegments) - segment;
    const p0 = this.path[Math.min(segment, totalSegments - 1)];
    const p1 = this.path[Math.min(segment + 1, totalSegments)];
    return {
      x: p0.x + (p1.x - p0.x) * segT,
      y: p0.y + (p1.y - p0.y) * segT,
    };
  }

  draw(ctx) {
    if (!this.visible) return;

    // Trail
    this.glowTrail.forEach((p) => {
      ctx.save();
      ctx.globalAlpha = p.life * 0.5;
      ctx.shadowBlur = 12;
      ctx.shadowColor = `hsl(${this.hue}, 90%, 70%)`;
      ctx.fillStyle = `hsl(${this.hue}, 90%, 80%)`;
      ctx.beginPath();
      ctx.arc(p.x, p.y, 3 * p.life, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    });

    ctx.save();
    ctx.translate(this.x, this.y);

    // Wings
    const wingSpread = Math.abs(Math.sin(this.wingAngle));
    const wingWidth = this.size * wingSpread;

    // Left wing
    ctx.save();
    ctx.scale(-1, 1);
    this.drawWing(ctx, wingWidth);
    ctx.restore();

    // Right wing
    this.drawWing(ctx, wingWidth);

    // Body
    ctx.save();
    const bodyGrad = ctx.createLinearGradient(0, -8, 0, 12);
    bodyGrad.addColorStop(0, `hsl(${this.hue + 30}, 60%, 50%)`);
    bodyGrad.addColorStop(1, `hsl(${this.hue}, 60%, 30%)`);
    ctx.fillStyle = bodyGrad;
    ctx.shadowBlur = 8;
    ctx.shadowColor = `hsl(${this.hue}, 80%, 60%)`;
    ctx.beginPath();
    ctx.ellipse(0, 2, 4, 12, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // Antennae
    ctx.strokeStyle = `hsl(${this.hue}, 60%, 60%)`;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(0, -8);
    ctx.quadraticCurveTo(-6, -18, -4, -22);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(0, -8);
    ctx.quadraticCurveTo(6, -18, 4, -22);
    ctx.stroke();

    ctx.restore();
  }

  drawWing(ctx, width) {
    const h = this.hue;
    const wg = ctx.createRadialGradient(width * 0.4, -5, 0, width * 0.3, 0, width);
    wg.addColorStop(0, `hsla(${h + 20}, 90%, 80%, 0.9)`);
    wg.addColorStop(0.5, `hsla(${h}, 85%, 65%, 0.8)`);
    wg.addColorStop(1, `hsla(${h - 10}, 80%, 50%, 0.4)`);

    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.bezierCurveTo(width * 0.3, -this.size * 0.8, width * 1.1, -this.size * 0.5, width, this.size * 0.2);
    ctx.bezierCurveTo(width * 0.9, this.size * 0.7, width * 0.3, this.size * 0.5, 0, this.size * 0.3);
    ctx.fillStyle = wg;
    ctx.shadowBlur = 20;
    ctx.shadowColor = `hsla(${h}, 80%, 70%, 0.7)`;
    ctx.fill();

    // Wing details
    ctx.strokeStyle = `hsla(${h + 30}, 90%, 90%, 0.3)`;
    ctx.lineWidth = 0.8;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.quadraticCurveTo(width * 0.5, -this.size * 0.3, width * 0.8, 0);
    ctx.stroke();
  }
}

// ---- UTILITY: Heart formation positions ----
export function heartPositions(count, cx, cy, scale = 1) {
  const positions = [];
  for (let i = 0; i < count; i++) {
    const t = (i / count) * Math.PI * 2;
    const x = 16 * Math.pow(Math.sin(t), 3);
    const y = -(13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t));
    positions.push({
      x: cx + x * scale,
      y: cy + y * scale,
    });
  }
  return positions;
}

// ---- TEXT PARTICLES (form name) ----
export function getTextParticlePositions(text, ctx, canvasW, canvasH, fontSize = 80) {
  const offscreen = document.createElement('canvas');
  offscreen.width = canvasW;
  offscreen.height = canvasH;
  const offCtx = offscreen.getContext('2d');
  offCtx.fillStyle = '#fff';
  offCtx.font = `bold ${fontSize}px 'Dancing Script', cursive`;
  offCtx.textAlign = 'center';
  offCtx.textBaseline = 'middle';
  offCtx.fillText(text, canvasW / 2, canvasH / 2);

  const imageData = offCtx.getImageData(0, 0, canvasW, canvasH);
  const positions = [];
  const gap = 6;

  for (let y = 0; y < canvasH; y += gap) {
    for (let x = 0; x < canvasW; x += gap) {
      const idx = (y * canvasW + x) * 4;
      if (imageData.data[idx + 3] > 128) {
        positions.push({ x, y });
      }
    }
  }
  return positions;
}

// ---- PROCEDURAL CANVAS FLAME ----
export function drawCanvasFlame(ctx, x, y, size, t, intensity = 1) {
  ctx.save();
  // Turbulence-based flicker
  const flicker1 = Math.sin(t * 0.018 + 1.0) * 0.15;
  const flicker2 = Math.sin(t * 0.025 + 2.3) * 0.1;
  const flicker3 = Math.sin(t * 0.012 + 0.5) * 0.12;
  const sw = size * (0.7 + flicker1 + flicker2) * intensity;
  const sh = size * (1.1 + flicker3) * intensity;

  // Outer glow
  const outer = ctx.createRadialGradient(x, y - sh * 0.3, 0, x, y, sh * 1.2);
  outer.addColorStop(0, `rgba(255, 120, 20, 0)`);
  outer.addColorStop(0.4, `rgba(255, 80, 10, 0.12)`);
  outer.addColorStop(1, `rgba(255, 50, 0, 0)`);
  ctx.fillStyle = outer;
  ctx.beginPath();
  ctx.ellipse(x, y - sh * 0.3, sw * 1.8, sh * 1.5, 0, 0, Math.PI * 2);
  ctx.fill();

  // Main flame body
  const flamGrad = ctx.createRadialGradient(x, y, 0, x, y - sh * 0.5, sh);
  flamGrad.addColorStop(0, `rgba(255, 255, 200, ${0.95 * intensity})`);
  flamGrad.addColorStop(0.25, `rgba(255, 200, 50, ${0.9 * intensity})`);
  flamGrad.addColorStop(0.55, `rgba(255, 100, 20, ${0.85 * intensity})`);
  flamGrad.addColorStop(0.8, `rgba(220, 40, 10, ${0.6 * intensity})`);
  flamGrad.addColorStop(1, `rgba(100, 0, 0, 0)`);

  ctx.shadowBlur = 20 * intensity;
  ctx.shadowColor = 'rgba(255, 150, 20, 0.8)';
  ctx.fillStyle = flamGrad;
  ctx.beginPath();
  // Teardrop flame shape
  ctx.moveTo(x, y);
  ctx.bezierCurveTo(x - sw, y - sh * 0.3, x - sw * 0.6, y - sh, x, y - sh * 1.1);
  ctx.bezierCurveTo(x + sw * 0.6, y - sh, x + sw, y - sh * 0.3, x, y);
  ctx.fill();

  // Inner bright core
  const coreGrad = ctx.createRadialGradient(x, y - sh * 0.2, 0, x, y - sh * 0.3, sw * 0.6);
  coreGrad.addColorStop(0, `rgba(255, 255, 255, ${0.95 * intensity})`);
  coreGrad.addColorStop(0.5, `rgba(255, 240, 120, ${0.6 * intensity})`);
  coreGrad.addColorStop(1, `rgba(255, 150, 30, 0)`);
  ctx.fillStyle = coreGrad;
  ctx.beginPath();
  ctx.ellipse(x, y - sh * 0.2, sw * 0.4, sh * 0.6, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();
}
