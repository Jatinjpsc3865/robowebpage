import { useEffect, useRef } from 'react';

interface HeroPitchCanvasProps {
  containerRef: React.RefObject<HTMLElement | null>;
}

interface Vec2 {
  x: number;
  y: number;
}

interface BallState {
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  respawnTimer: number;
  scale: number;
}

interface BotState {
  x: number;
  y: number;
  vx: number;
  vy: number;
  angle: number;
  color: string;
  accentRgb: string;
  trail: Vec2[];
  kickCooldown: number;
}

interface SparkParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  color: string;
  size: number;
  hasGravity: boolean;
}

interface ShockwaveRing {
  x: number;
  y: number;
  radius: number;
  maxRadius: number;
  life: number;
  maxLife: number;
  color: string;
}

interface PitchBounds {
  width: number;
  height: number;
  left: number;
  right: number;
  top: number;
  bottom: number;
  chamfer: number;
  goalTop: number;
  goalBottom: number;
  goalDepth: number;
}

function computePitchBounds(width: number, height: number): PitchBounds {
  const padX = Math.max(14, Math.min(44, width * 0.032));
  const padY = Math.max(14, Math.min(36, height * 0.048));
  const left = padX;
  const right = Math.max(left + 120, width - padX);
  const top = padY;
  const bottom = Math.max(top + 120, height - padY);
  const pitchW = right - left;
  const pitchH = bottom - top;
  const chamfer = Math.min(46, Math.min(pitchW, pitchH) * 0.11);
  const goalHalf = Math.min(92, pitchH * 0.18);
  const cy = (top + bottom) * 0.5;
  const goalDepth = Math.min(46, pitchW * 0.045);

  return {
    width,
    height,
    left,
    right,
    top,
    bottom,
    chamfer,
    goalTop: cy - goalHalf,
    goalBottom: cy + goalHalf,
    goalDepth,
  };
}

function drawOffscreenPitch(
  offscreen: HTMLCanvasElement,
  bounds: PitchBounds,
  dpr: number
): void {
  const { width, height, left, right, top, bottom, chamfer, goalTop, goalBottom, goalDepth } =
    bounds;

  offscreen.width = Math.max(1, Math.floor(width * dpr));
  offscreen.height = Math.max(1, Math.floor(height * dpr));

  const ctx = offscreen.getContext('2d');
  if (!ctx) return;

  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

  // 1. Deep obsidian turf
  ctx.fillStyle = '#0B0F19';
  ctx.fillRect(0, 0, width, height);

  // 2. Subtle 40px tactical coordinate grid
  ctx.strokeStyle = 'rgba(0, 230, 118, 0.04)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  for (let x = 0; x <= width; x += 40) {
    ctx.moveTo(x + 0.5, 0);
    ctx.lineTo(x + 0.5, height);
  }
  for (let y = 0; y <= height; y += 40) {
    ctx.moveTo(0, y + 0.5);
    ctx.lineTo(width, y + 0.5);
  }
  ctx.stroke();

  const cx = (left + right) * 0.5;
  const cy = (top + bottom) * 0.5;
  const pitchW = right - left;
  const pitchH = bottom - top;

  // 3. Glowing neon pitch boundary with chamfered stadium corners
  ctx.strokeStyle = 'rgba(0, 230, 118, 0.25)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(left + chamfer, top);
  ctx.lineTo(right - chamfer, top);
  ctx.lineTo(right, top + chamfer);
  ctx.lineTo(right, bottom - chamfer);
  ctx.lineTo(right - chamfer, bottom);
  ctx.lineTo(left + chamfer, bottom);
  ctx.lineTo(left, bottom - chamfer);
  ctx.lineTo(left, top + chamfer);
  ctx.closePath();
  ctx.stroke();

  // 4. Center halfway line & kickoff circle
  ctx.strokeStyle = 'rgba(0, 230, 118, 0.22)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(cx, top);
  ctx.lineTo(cx, bottom);
  ctx.stroke();

  const kickoffRadius = Math.min(96, Math.min(pitchW, pitchH) * 0.18);
  ctx.beginPath();
  ctx.arc(cx, cy, kickoffRadius, 0, Math.PI * 2);
  ctx.stroke();

  ctx.fillStyle = 'rgba(0, 230, 118, 0.35)';
  ctx.beginPath();
  ctx.arc(cx, cy, 4, 0, Math.PI * 2);
  ctx.fill();

  // 5. Penalty boxes
  const penaltyW = Math.min(130, pitchW * 0.14);
  const penaltyH = Math.min(280, pitchH * 0.52);
  ctx.strokeStyle = 'rgba(0, 230, 118, 0.18)';
  ctx.strokeRect(left, cy - penaltyH * 0.5, penaltyW, penaltyH);
  ctx.strokeRect(right - penaltyW, cy - penaltyH * 0.5, penaltyW, penaltyH);

  // 6. Left & Right Goal Zones
  const goalH = goalBottom - goalTop;
  ctx.fillStyle = 'rgba(0, 230, 118, 0.08)';
  ctx.fillRect(left, goalTop, goalDepth, goalH);
  ctx.strokeStyle = 'rgba(0, 230, 118, 0.45)';
  ctx.lineWidth = 2;
  ctx.strokeRect(left, goalTop, goalDepth, goalH);

  ctx.fillStyle = 'rgba(255, 179, 0, 0.08)';
  ctx.fillRect(right - goalDepth, goalTop, goalDepth, goalH);
  ctx.strokeStyle = 'rgba(255, 179, 0, 0.45)';
  ctx.strokeRect(right - goalDepth, goalTop, goalDepth, goalH);
}

function normalizeAngle(angle: number): number {
  let a = angle;
  while (a > Math.PI) a -= Math.PI * 2;
  while (a < -Math.PI) a += Math.PI * 2;
  return a;
}

function drawBot(ctx: CanvasRenderingContext2D, bot: BotState): void {
  // 1. Tapering neon tire ribbon trail behind rear axle
  if (bot.trail.length > 1) {
    for (let i = 1; i < bot.trail.length; i++) {
      const p0 = bot.trail[i - 1];
      const p1 = bot.trail[i];
      const t = i / (bot.trail.length - 1);
      ctx.strokeStyle = `rgba(${bot.accentRgb}, ${(t * 0.42).toFixed(3)})`;
      ctx.lineWidth = 1.5 + t * 5.5;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(p0.x, p0.y);
      ctx.lineTo(p1.x, p1.y);
      ctx.stroke();
    }
  }

  // 2. Top-down 4WD Chassis (26px x 18px) + 4 dark wheel treads + front U-shaped ball holder
  ctx.save();
  ctx.translate(bot.x, bot.y);
  ctx.rotate(bot.angle);

  // Outer soft glow halo
  ctx.fillStyle = `rgba(${bot.accentRgb}, 0.16)`;
  ctx.beginPath();
  ctx.roundRect(-16, -13, 34, 26, 4);
  ctx.fill();

  // 4 dark wheel treads
  ctx.fillStyle = '#0F172A';
  ctx.strokeStyle = `rgba(${bot.accentRgb}, 0.7)`;
  ctx.lineWidth = 1;
  const wheels: [number, number][] = [
    [4, -12],
    [-11, -12],
    [4, 9],
    [-11, 9],
  ];
  for (const [wx, wy] of wheels) {
    ctx.fillRect(wx, wy, 8, 3.5);
    ctx.strokeRect(wx, wy, 8, 3.5);
  }

  // 26px x 18px sleek chassis body
  ctx.fillStyle = `rgba(${bot.accentRgb}, 0.25)`;
  ctx.strokeStyle = bot.color;
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.roundRect(-13, -9, 26, 18, 3);
  ctx.fill();
  ctx.stroke();

  // Inner ESP32/core indicator
  ctx.fillStyle = bot.color;
  ctx.fillRect(-5, -3.5, 8, 7);

  // Front U-shaped ball holder (protruding at +x nose)
  ctx.strokeStyle = bot.color;
  ctx.lineWidth = 2.2;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.beginPath();
  ctx.moveTo(13, -7);
  ctx.lineTo(19, -7);
  ctx.moveTo(13, 7);
  ctx.lineTo(19, 7);
  ctx.moveTo(13, -7);
  ctx.lineTo(13, 7);
  ctx.stroke();

  ctx.restore();
}

function drawMagneticBoostPad(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  alpha: number,
  rotation: number,
  pulsePhase: number,
  flash: number
): void {
  if (alpha <= 0.01 && flash <= 0.01) return;

  const effectiveAlpha = Math.max(alpha, flash);
  const radius = 60;
  const pulse = 1 + Math.sin(pulsePhase * 4) * 0.07;

  ctx.save();
  ctx.translate(x, y);

  // Outer Gravity Well aura (135px pull boundary)
  const fieldGrad = ctx.createRadialGradient(0, 0, 8, 0, 0, 135);
  fieldGrad.addColorStop(0, `rgba(34, 211, 238, ${(0.22 * effectiveAlpha).toFixed(3)})`);
  fieldGrad.addColorStop(0.5, `rgba(0, 230, 118, ${(0.09 * effectiveAlpha).toFixed(3)})`);
  fieldGrad.addColorStop(1, 'rgba(0, 230, 118, 0)');
  ctx.fillStyle = fieldGrad;
  ctx.beginPath();
  ctx.arc(0, 0, 135, 0, Math.PI * 2);
  ctx.fill();

  // Core Flash (white-to-green radial burst on deflection)
  if (flash > 0.01) {
    const coreGrad = ctx.createRadialGradient(0, 0, 2, 0, 0, radius);
    coreGrad.addColorStop(0, `rgba(255, 255, 255, ${(0.9 * flash).toFixed(3)})`);
    coreGrad.addColorStop(0.45, `rgba(0, 230, 118, ${(0.65 * flash).toFixed(3)})`);
    coreGrad.addColorStop(1, 'rgba(0, 230, 118, 0)');
    ctx.fillStyle = coreGrad;
    ctx.beginPath();
    ctx.arc(0, 0, radius, 0, Math.PI * 2);
    ctx.fill();
  }

  // Pulsing outer cyan/green ring (60px core)
  ctx.strokeStyle =
    flash > 0.35
      ? `rgba(255, 255, 255, ${(0.85 * effectiveAlpha).toFixed(3)})`
      : `rgba(34, 211, 238, ${(0.58 * effectiveAlpha).toFixed(3)})`;
  ctx.lineWidth = 1.8 + flash * 1.6;
  ctx.beginPath();
  ctx.arc(0, 0, radius * pulse, 0, Math.PI * 2);
  ctx.stroke();

  // Rotating hexagonal tactical boost reticle
  ctx.rotate(rotation);
  ctx.strokeStyle = `rgba(0, 230, 118, ${(0.88 * effectiveAlpha).toFixed(3)})`;
  ctx.lineWidth = 1.9;
  ctx.beginPath();
  for (let i = 0; i < 6; i++) {
    const a = (i * Math.PI) / 3;
    const px = Math.cos(a) * (radius * 0.72);
    const py = Math.sin(a) * (radius * 0.72);
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
  ctx.stroke();

  // Inner crosshair ticks
  ctx.strokeStyle = `rgba(34, 211, 238, ${(0.82 * effectiveAlpha).toFixed(3)})`;
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.moveTo(-12, 0);
  ctx.lineTo(-4, 0);
  ctx.moveTo(4, 0);
  ctx.lineTo(12, 0);
  ctx.moveTo(0, -12);
  ctx.lineTo(0, -4);
  ctx.moveTo(0, 4);
  ctx.lineTo(0, 12);
  ctx.stroke();

  ctx.restore();
}

export function HeroPitchCanvas({ containerRef }: HeroPitchCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const container = containerRef.current;
    if (!canvas || !container) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const offscreen = document.createElement('canvas');
    let dpr = Math.min(window.devicePixelRatio || 1, 2);

    const rect = container.getBoundingClientRect();
    let bounds = computePitchBounds(Math.max(320, rect.width), Math.max(320, rect.height));

    const syncCanvasSize = (width: number, height: number) => {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.max(1, Math.floor(width * dpr));
      canvas.height = Math.max(1, Math.floor(height * dpr));
      bounds = computePitchBounds(width, height);
      drawOffscreenPitch(offscreen, bounds, dpr);
    };

    syncCanvasSize(bounds.width, bounds.height);

    // Simulation state
    const ball: BallState = {
      x: bounds.width * 0.5,
      y: bounds.height * 0.5,
      vx: 220,
      vy: 135,
      radius: 10,
      respawnTimer: 0,
      scale: 1,
    };

    const bots: [BotState, BotState] = [
      {
        x: bounds.left + (bounds.right - bounds.left) * 0.25,
        y: bounds.height * 0.45,
        vx: 0,
        vy: 0,
        angle: 0,
        color: '#00E676',
        accentRgb: '0, 230, 118',
        trail: [],
        kickCooldown: 0,
      },
      {
        x: bounds.left + (bounds.right - bounds.left) * 0.75,
        y: bounds.height * 0.55,
        vx: 0,
        vy: 0,
        angle: Math.PI,
        color: '#FFB300',
        accentRgb: '255, 179, 0',
        trail: [],
        kickCooldown: 0,
      },
    ];

    const particles: SparkParticle[] = [];
    const shockwaves: ShockwaveRing[] = [];

    // Pointer / Touch Magnetic Boost Pad state
    const pointer = {
      x: bounds.width * 0.5,
      y: bounds.height * 0.5,
      vx: 0,
      vy: 0,
      isDragging: false,
      active: false,
      lastSeenMs: -10000,
      alpha: 0,
      rotation: 0,
      flash: 0,
      deflectCooldown: 0,
    };

    let shakeTimer = 0;
    let totalTime = 0;
    let trailTimer = 0;

    const spawnSparks = (
      x: number,
      y: number,
      count: number,
      color: string,
      minSpeed: number,
      maxSpeed: number,
      hasGravity: boolean,
      baseAngle?: number,
      spread?: number
    ) => {
      for (let i = 0; i < count; i++) {
        const a =
          baseAngle !== undefined && spread !== undefined
            ? baseAngle + (Math.random() - 0.5) * spread
            : Math.random() * Math.PI * 2;
        const speed = minSpeed + Math.random() * (maxSpeed - minSpeed);
        particles.push({
          x,
          y,
          vx: Math.cos(a) * speed,
          vy: Math.sin(a) * speed,
          life: 0.35 + Math.random() * 0.45,
          maxLife: 0.8,
          color,
          size: 1.5 + Math.random() * 2.5,
          hasGravity,
        });
      }
      // Cap particles to keep frame budget rock-solid
      if (particles.length > 220) {
        particles.splice(0, particles.length - 220);
      }
    };

    const spawnShockwave = (x: number, y: number, maxRadius: number, color: string) => {
      shockwaves.push({
        x,
        y,
        radius: 10,
        maxRadius,
        life: 0.48,
        maxLife: 0.48,
        color,
      });
    };

    const applyBoostDeflection = (originX: number, originY: number) => {
      const dx = ball.x - originX;
      const dy = ball.y - originY;
      const dist = Math.hypot(dx, dy) || 1;
      const nx = dx / dist;
      const ny = dy / dist;

      // Combine outward normal with pointer velocity vector
      const pSpeed = Math.hypot(pointer.vx, pointer.vy);
      const pvScale = Math.min(1.0, pSpeed / 650);
      const combX = nx + (pSpeed > 15 ? (pointer.vx / pSpeed) * 0.55 * pvScale : 0);
      const combY = ny + (pSpeed > 15 ? (pointer.vy / pSpeed) * 0.55 * pvScale : 0);
      const combLen = Math.hypot(combX, combY) || 1;

      const currentSpeed = Math.hypot(ball.vx, ball.vy);
      const launchSpeed = Math.min(960, Math.max(currentSpeed, 290) * 1.5);
      ball.vx = (combX / combLen) * launchSpeed;
      ball.vy = (combY / combLen) * launchSpeed;
      pointer.deflectCooldown = 0.22;
      pointer.flash = 1.0;

      spawnSparks(ball.x, ball.y, 24, '#22D3EE', 210, 560, true);
      spawnShockwave(originX, originY, 145, '#22D3EE');
    };

    const updatePointerCoords = (clientX: number, clientY: number) => {
      const r = container.getBoundingClientRect();
      const nextX = clientX - r.left;
      const nextY = clientY - r.top;
      const now = performance.now();
      const dtMove = Math.max(0.008, (now - pointer.lastSeenMs) / 1000);
      if (pointer.active && dtMove < 0.25) {
        const instVx = (nextX - pointer.x) / dtMove;
        const instVy = (nextY - pointer.y) / dtMove;
        pointer.vx = pointer.vx * 0.45 + Math.max(-1400, Math.min(1400, instVx)) * 0.55;
        pointer.vy = pointer.vy * 0.45 + Math.max(-1400, Math.min(1400, instVy)) * 0.55;
      } else {
        pointer.vx = 0;
        pointer.vy = 0;
      }
      pointer.x = nextX;
      pointer.y = nextY;
      pointer.active = true;
      pointer.lastSeenMs = now;
    };

    const onPointerMove = (e: PointerEvent) => {
      updatePointerCoords(e.clientX, e.clientY);
    };

    const onPointerDown = (e: PointerEvent) => {
      pointer.isDragging = true;
      updatePointerCoords(e.clientX, e.clientY);
      const target = e.target as HTMLElement | null;
      if (target?.closest('a, button')) return;

      pointer.flash = 0.85;
      spawnShockwave(pointer.x, pointer.y, 125, '#00E676');
      const dist = Math.hypot(ball.x - pointer.x, ball.y - pointer.y);
      if (ball.respawnTimer <= 0 && dist <= 135) {
        applyBoostDeflection(pointer.x, pointer.y);
      }
    };

    const onPointerUp = () => {
      pointer.isDragging = false;
      pointer.lastSeenMs = performance.now();
    };

    const onPointerLeave = () => {
      pointer.isDragging = false;
      pointer.active = false;
      pointer.vx = 0;
      pointer.vy = 0;
    };

    const onTouchMove = (e: TouchEvent) => {
      if (e.touches.length > 0) {
        pointer.isDragging = true;
        updatePointerCoords(e.touches[0].clientX, e.touches[0].clientY);
      }
    };

    container.addEventListener('pointermove', onPointerMove, { passive: true });
    container.addEventListener('pointerdown', onPointerDown, { passive: true });
    container.addEventListener('pointerup', onPointerUp, { passive: true });
    container.addEventListener('pointerleave', onPointerLeave, { passive: true });
    container.addEventListener('touchmove', onTouchMove, { passive: true });

    const resizeObserver = new ResizeObserver((entries) => {
      for (const entry of entries) {
        const w = Math.max(320, Math.round(entry.contentRect.width));
        const h = Math.max(320, Math.round(entry.contentRect.height));
        syncCanvasSize(w, h);
        // Clamp existing entities smoothly inside updated bounds without resetting
        ball.x = Math.min(bounds.right - ball.radius, Math.max(bounds.left + ball.radius, ball.x));
        ball.y = Math.min(bounds.bottom - ball.radius, Math.max(bounds.top + ball.radius, ball.y));
        for (const bot of bots) {
          bot.x = Math.min(bounds.right - 16, Math.max(bounds.left + 16, bot.x));
          bot.y = Math.min(bounds.bottom - 16, Math.max(bounds.top + 16, bot.y));
        }
      }
    });
    resizeObserver.observe(container);

    const clampToChamferedWalls = (
      entity: { x: number; y: number; vx: number; vy: number },
      r: number,
      restitution: number,
      allowGoalMouth: boolean
    ) => {
      const { left, right, top, bottom, chamfer, goalTop, goalBottom } = bounds;
      const inGoalMouthY = allowGoalMouth && entity.y > goalTop + r && entity.y < goalBottom - r;

      if (entity.y - r < top) {
        entity.y = top + r;
        entity.vy = Math.abs(entity.vy) * restitution;
      } else if (entity.y + r > bottom) {
        entity.y = bottom - r;
        entity.vy = -Math.abs(entity.vy) * restitution;
      }

      if (!inGoalMouthY) {
        if (entity.x - r < left) {
          entity.x = left + r;
          entity.vx = Math.abs(entity.vx) * restitution;
        } else if (entity.x + r > right) {
          entity.x = right - r;
          entity.vx = -Math.abs(entity.vx) * restitution;
        }
      }

      // 45-degree chamfered corner collisions
      const corners: { cx: number; cy: number; nx: number; ny: number }[] = [
        { cx: left + chamfer, cy: top + chamfer, nx: Math.SQRT1_2, ny: Math.SQRT1_2 },
        { cx: right - chamfer, cy: top + chamfer, nx: -Math.SQRT1_2, ny: Math.SQRT1_2 },
        { cx: right - chamfer, cy: bottom - chamfer, nx: -Math.SQRT1_2, ny: -Math.SQRT1_2 },
        { cx: left + chamfer, cy: bottom - chamfer, nx: Math.SQRT1_2, ny: -Math.SQRT1_2 },
      ];

      const limit = chamfer * Math.SQRT1_2;
      for (const c of corners) {
        const signedDist = (entity.x - c.cx) * c.nx + (entity.y - c.cy) * c.ny;
        // Check if entity is in the corner quadrant beyond the inner corner pivot
        const inCornerQuad =
          ((c.nx > 0 && entity.x < c.cx) || (c.nx < 0 && entity.x > c.cx)) &&
          ((c.ny > 0 && entity.y < c.cy) || (c.ny < 0 && entity.y > c.cy));

        if (inCornerQuad && signedDist < -limit + r) {
          const push = -limit + r - signedDist;
          entity.x += c.nx * push;
          entity.y += c.ny * push;
          const vDotN = entity.vx * c.nx + entity.vy * c.ny;
          if (vDotN < 0) {
            entity.vx -= (1 + restitution) * vDotN * c.nx;
            entity.vy -= (1 + restitution) * vDotN * c.ny;
          }
        }
      }
    };

    const triggerGoal = (scoringColor: string, goalX: number, goalY: number) => {
      spawnSparks(goalX, goalY, 35, scoringColor, 140, 520, false);
      spawnShockwave(goalX, goalY, 175, scoringColor);
      shakeTimer = 0.18;

      ball.x = (bounds.left + bounds.right) * 0.5;
      ball.y = (bounds.top + bounds.bottom) * 0.5;
      const dir = Math.random() > 0.5 ? 1 : -1;
      ball.vx = dir * (110 + Math.random() * 80);
      ball.vy = (Math.random() - 0.5) * 160;
      ball.respawnTimer = 0.36;
      ball.scale = 0.1;
    };

    let rafId = 0;
    let lastTime = performance.now();

    const tick = (now: number) => {
      const dt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;
      totalTime += dt;

      if (shakeTimer > 0) shakeTimer = Math.max(0, shakeTimer - dt);
      if (pointer.deflectCooldown > 0) {
        pointer.deflectCooldown = Math.max(0, pointer.deflectCooldown - dt);
      }
      if (pointer.flash > 0) {
        pointer.flash = Math.max(0, pointer.flash - dt * 3.6);
      }

      // Decay pointer velocity when stationary
      const pvDecay = Math.exp(-8 * dt);
      pointer.vx *= pvDecay;
      pointer.vy *= pvDecay;

      // Pointer idle fade-out (>2 seconds idle/off-screen)
      const idleSec = (now - pointer.lastSeenMs) / 1000;
      const targetAlpha = pointer.active && idleSec <= 2.0 ? 1 : 0;
      pointer.alpha += (targetAlpha - pointer.alpha) * Math.min(1, dt * 6);
      pointer.rotation += dt * (1.4 + pointer.flash * 4.5);

      let tetherActive = false;

      // Update ball physics
      if (ball.respawnTimer > 0) {
        ball.respawnTimer = Math.max(0, ball.respawnTimer - dt);
        const progress = 1 - ball.respawnTimer / 0.36;
        // Pop-in spring overshoot curve
        ball.scale = progress < 0.7 ? (progress / 0.7) * 1.25 : 1.25 - ((progress - 0.7) / 0.3) * 0.25;
      } else {
        ball.scale = 1;

        // Two-Stage Magnetic Pull + Explosive Deflection
        if (pointer.alpha > 0.08) {
          const dx = pointer.x - ball.x;
          const dy = pointer.y - ball.y;
          const dist = Math.hypot(dx, dy);
          const pointerSweepSpeed = Math.hypot(pointer.vx, pointer.vy);
          const sweepTriggered =
            (pointer.isDragging || pointerSweepSpeed > 420) && dist <= 88;

          if ((dist <= 60 || sweepTriggered) && pointer.deflectCooldown <= 0) {
            applyBoostDeflection(pointer.x, pointer.y);
          } else if (dist < 135 && dist > 1) {
            tetherActive = true;
            const pullStrength = (1 - dist / 135) * 580;
            ball.vx += (dx / dist) * pullStrength * dt;
            ball.vy += (dy / dist) * pullStrength * dt;
          }
        }

        ball.x += ball.vx * dt;
        ball.y += ball.vy * dt;

        // Normalized 0.992 per-frame damping at 60fps
        const damping = Math.pow(0.992, dt * 60);
        ball.vx *= damping;
        ball.vy *= damping;

        clampToChamferedWalls(ball, ball.radius, 0.85, true);

        // Live Goal Detection (Left or Right Goal Box)
        if (ball.x - ball.radius <= bounds.left + bounds.goalDepth * 0.35) {
          if (ball.y > bounds.goalTop && ball.y < bounds.goalBottom) {
            triggerGoal('#FFB300', bounds.left + 12, ball.y);
          }
        } else if (ball.x + ball.radius >= bounds.right - bounds.goalDepth * 0.35) {
          if (ball.y > bounds.goalTop && ball.y < bounds.goalBottom) {
            triggerGoal('#00E676', bounds.right - 12, ball.y);
          }
        }
      }

      // Update 2 Autonomous 4WD RC Bots (Skid-Steer Drift Physics)
      const predX = ball.x + ball.vx * 0.25;
      const predY = ball.y + ball.vy * 0.25;

      trailTimer += dt;
      const recordTrail = trailTimer >= 0.022;
      if (recordTrail) trailTimer = 0;

      for (let i = 0; i < bots.length; i++) {
        const bot = bots[i];
        if (bot.kickCooldown > 0) bot.kickCooldown = Math.max(0, bot.kickCooldown - dt);

        // Slight team offset so both bots don't mirror identical paths when ball is centered
        const angleToTarget = Math.atan2(predY - bot.y, predX - bot.x);
        const angleDiff = normalizeAngle(angleToTarget - bot.angle);
        const maxTurnRate = i === 0 ? 4.8 : 4.4;
        const maxTurnStep = maxTurnRate * dt;
        bot.angle = normalizeAngle(
          bot.angle + Math.max(-maxTurnStep, Math.min(maxTurnStep, angleDiff))
        );

        const fx = Math.cos(bot.angle);
        const fy = Math.sin(bot.angle);
        const rx = -fy;
        const ry = fx;

        // Forward acceleration modulated by turn sharpness for drift corners
        const alignment = Math.max(0.35, Math.cos(angleDiff));
        const accel = (i === 0 ? 640 : 610) * alignment;
        bot.vx += fx * accel * dt;
        bot.vy += fy * accel * dt;

        // Skid-steer lateral tire friction + forward drag
        const forwardVel = bot.vx * fx + bot.vy * fy;
        const lateralVel = bot.vx * rx + bot.vy * ry;

        const dampedForward = forwardVel * Math.exp(-1.55 * dt);
        const dampedLateral = lateralVel * Math.exp(-5.4 * dt);

        bot.vx = fx * dampedForward + rx * dampedLateral;
        bot.vy = fy * dampedForward + ry * dampedLateral;

        // Cap max bot speed
        const speed = Math.hypot(bot.vx, bot.vy);
        const maxSpeed = 350;
        if (speed > maxSpeed) {
          bot.vx = (bot.vx / speed) * maxSpeed;
          bot.vy = (bot.vy / speed) * maxSpeed;
        }

        bot.x += bot.vx * dt;
        bot.y += bot.vy * dt;

        clampToChamferedWalls(bot, 15, 0.45, false);

        if (recordTrail) {
          bot.trail.push({
            x: bot.x - fx * 12,
            y: bot.y - fy * 12,
          });
          if (bot.trail.length > 18) {
            bot.trail.shift();
          }
        }

        // Front U-shaped ball holder collision & Kick Impulse
        if (ball.respawnTimer <= 0 && bot.kickCooldown <= 0) {
          const holderX = bot.x + fx * 14;
          const holderY = bot.y + fy * 14;
          const dx = ball.x - holderX;
          const dy = ball.y - holderY;
          const dist = Math.hypot(dx, dy);
          const hitDist = ball.radius + 11;

          if (dist < hitDist) {
            const nx = dist > 0.01 ? dx / dist : fx;
            const ny = dist > 0.01 ? dy / dist : fy;
            const overlap = hitDist - dist;
            ball.x += nx * overlap;
            ball.y += ny * overlap;

            const kickImpulse = 290 + Math.hypot(bot.vx, bot.vy) * 0.65;
            ball.vx = fx * kickImpulse + nx * 110;
            ball.vy = fy * kickImpulse + ny * 110;
            bot.kickCooldown = 0.1;

            const kickAngle = Math.atan2(ball.vy, ball.vx);
            spawnSparks(holderX, holderY, 8, bot.color, 130, 340, false, kickAngle, 1.1);
          }
        }
      }

      // Bot-to-bot separation impulse
      const bdx = bots[1].x - bots[0].x;
      const bdy = bots[1].y - bots[0].y;
      const bDist = Math.hypot(bdx, bdy);
      if (bDist > 0 && bDist < 28) {
        const nx = bdx / bDist;
        const ny = bdy / bDist;
        const push = (28 - bDist) * 0.5;
        bots[0].x -= nx * push;
        bots[0].y -= ny * push;
        bots[1].x += nx * push;
        bots[1].y += ny * push;

        bots[0].vx -= nx * 65;
        bots[0].vy -= ny * 65;
        bots[1].vx += nx * 65;
        bots[1].vy += ny * 65;
      }

      // Update spark particles
      for (let i = particles.length - 1; i >= 0; i--) {
        const p = particles[i];
        p.life -= dt;
        if (p.life <= 0) {
          particles.splice(i, 1);
          continue;
        }
        if (p.hasGravity) {
          p.vy += 380 * dt;
          const drag = Math.pow(0.96, dt * 60);
          p.vx *= drag;
          p.vy *= drag;
        } else {
          const drag = Math.pow(0.94, dt * 60);
          p.vx *= drag;
          p.vy *= drag;
        }
        p.x += p.vx * dt;
        p.y += p.vy * dt;
      }

      // Update expanding shockwave rings
      for (let i = shockwaves.length - 1; i >= 0; i--) {
        const s = shockwaves[i];
        s.life -= dt;
        if (s.life <= 0) {
          shockwaves.splice(i, 1);
          continue;
        }
        const progress = 1 - s.life / s.maxLife;
        s.radius = 12 + (s.maxRadius - 12) * (1 - Math.pow(1 - progress, 2));
      }

      // --- RENDER PIPELINE ---
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.globalCompositeOperation = 'source-over';

      if (shakeTimer > 0) {
        const mag = (shakeTimer / 0.18) * 6;
        ctx.translate((Math.random() - 0.5) * mag * 2, (Math.random() - 0.5) * mag * 2);
      }

      // 1. Blit offscreen cached static stadium pitch
      ctx.drawImage(offscreen, 0, 0, bounds.width, bounds.height);

      // 2. Additive neon bloom for dynamic entities, trails, reticle & sparks
      ctx.globalCompositeOperation = 'lighter';

      // Draw Magnetic Boost Pad reticle
      drawMagneticBoostPad(
        ctx,
        pointer.x,
        pointer.y,
        pointer.alpha,
        pointer.rotation,
        totalTime,
        pointer.flash
      );

      // Draw faint cyan tether arcs inside Outer Gravity Well (dist < 135px)
      if (tetherActive && pointer.alpha > 0.08) {
        const mx = (pointer.x + ball.x) * 0.5;
        const my = (pointer.y + ball.y) * 0.5;
        const dx = ball.x - pointer.x;
        const dy = ball.y - pointer.y;
        const dist = Math.hypot(dx, dy) || 1;
        const nx = -dy / dist;
        const ny = dx / dist;
        const bend = Math.sin(totalTime * 10) * 14 + 14;

        ctx.strokeStyle = `rgba(34, 211, 238, ${(0.38 * pointer.alpha).toFixed(3)})`;
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.moveTo(pointer.x, pointer.y);
        ctx.quadraticCurveTo(mx + nx * bend, my + ny * bend, ball.x, ball.y);
        ctx.moveTo(pointer.x, pointer.y);
        ctx.quadraticCurveTo(mx - nx * bend, my - ny * bend, ball.x, ball.y);
        ctx.stroke();
      }

      // Draw bots & motion ribbon tire trails
      drawBot(ctx, bots[0]);
      drawBot(ctx, bots[1]);

      // Draw expanding shockwave rings
      for (const s of shockwaves) {
        const alpha = Math.max(0, s.life / s.maxLife);
        ctx.strokeStyle = s.color;
        ctx.globalAlpha = alpha * 0.85;
        ctx.lineWidth = 2.5 * alpha + 0.8;
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.radius, 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.globalAlpha = 1;

      // Draw velocity-aligned spark particle streaks with fade
      for (const p of particles) {
        const alpha = Math.max(0, p.life / p.maxLife);
        ctx.strokeStyle = p.color;
        ctx.globalAlpha = alpha;
        ctx.lineWidth = p.size * (0.5 + 0.5 * alpha);
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(p.x, p.y);
        ctx.lineTo(p.x - p.vx * 0.03, p.y - p.vy * 0.03);
        ctx.stroke();
      }
      ctx.globalAlpha = 1;

      // Draw glowing match ball (#00E676 aura + crisp white core)
      const ballR = ball.radius * ball.scale;
      const auraGrad = ctx.createRadialGradient(
        ball.x,
        ball.y,
        ballR * 0.3,
        ball.x,
        ball.y,
        ballR * 3.2
      );
      auraGrad.addColorStop(0, 'rgba(0, 230, 118, 0.75)');
      auraGrad.addColorStop(0.45, 'rgba(0, 230, 118, 0.25)');
      auraGrad.addColorStop(1, 'rgba(0, 230, 118, 0)');
      ctx.fillStyle = auraGrad;
      ctx.beginPath();
      ctx.arc(ball.x, ball.y, ballR * 3.2, 0, Math.PI * 2);
      ctx.fill();

      ctx.globalCompositeOperation = 'source-over';
      ctx.fillStyle = '#FFFFFF';
      ctx.beginPath();
      ctx.arc(ball.x, ball.y, ballR, 0, Math.PI * 2);
      ctx.fill();

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(rafId);
      resizeObserver.disconnect();
      container.removeEventListener('pointermove', onPointerMove);
      container.removeEventListener('pointerdown', onPointerDown);
      container.removeEventListener('pointerup', onPointerUp);
      container.removeEventListener('pointerleave', onPointerLeave);
      container.removeEventListener('touchmove', onTouchMove);
    };
  }, [containerRef]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 h-full w-full block"
    />
  );
}
