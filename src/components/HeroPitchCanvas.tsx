import { useEffect, useRef } from 'react';
import { playGoalHorn } from '../utils/sfx';

interface HeroPitchCanvasProps {
  containerRef: React.RefObject<HTMLElement | null>;
  onGoalScored?: (scorer: 'green' | 'amber') => void;
}

interface SkidMark {
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  life: number;
  maxLife: number;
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
  goalWidth: number;
  carWidth: number;
  carHeight: number;
  ballRadius: number;
  maxSpeed: number;
  acceleration: number;
  maxBallSpeed: number;
}

function computePitchBounds(width: number, height: number): PitchBounds {
  const padX = Math.max(12, Math.min(44, width * 0.032));
  const padY = Math.max(12, Math.min(36, height * 0.048));
  const left = padX;
  const right = Math.max(left + 120, width - padX);
  const top = padY;
  const bottom = Math.max(top + 120, height - padY);
  const pitchW = right - left;
  const pitchH = bottom - top;
  const minDim = Math.min(width, height);
  const scaleFactor = Math.max(0.48, Math.min(1.12, minDim / 640));

  const chamfer = Math.min(46, Math.min(pitchW, pitchH) * 0.11);
  const goalWidth = Math.max(76, Math.min(200, pitchH * 0.28));
  const goalHalf = goalWidth * 0.5;
  const cy = (top + bottom) * 0.5;
  const goalDepth = Math.max(20, Math.min(46, minDim * 0.065));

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
    goalWidth,
    carWidth: Math.max(16, Math.round(26 * scaleFactor)),
    carHeight: Math.max(11, Math.round(18 * scaleFactor)),
    ballRadius: Math.max(6, Math.round(10 * scaleFactor)),
    maxSpeed: Math.round(335 * scaleFactor),
    acceleration: Math.round(620 * scaleFactor),
    maxBallSpeed: Math.max(240, pitchW * 0.85),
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

function drawBot(
  ctx: CanvasRenderingContext2D,
  bot: BotState,
  carWidth: number,
  carHeight: number,
  kickoffArmingPulse: number
): void {
  const sx = carWidth / 26;
  const sy = carHeight / 18;

  // 1. Tapering neon tire ribbon trail behind rear axle
  if (bot.trail.length > 1) {
    for (let i = 1; i < bot.trail.length; i++) {
      const p0 = bot.trail[i - 1];
      const p1 = bot.trail[i];
      const t = i / (bot.trail.length - 1);
      ctx.strokeStyle = `rgba(${bot.accentRgb}, ${(t * 0.42).toFixed(3)})`;
      ctx.lineWidth = (1.5 + t * 5.5) * Math.max(0.65, sx);
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(p0.x, p0.y);
      ctx.lineTo(p1.x, p1.y);
      ctx.stroke();
    }
  }

  // 2. Top-down 4WD Chassis (proportional carWidth x carHeight) + 4 dark wheel treads + front U-shaped ball holder
  ctx.save();
  ctx.translate(bot.x, bot.y);
  ctx.rotate(bot.angle);
  ctx.scale(sx, sy);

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

  // Inner ESP32/core indicator (pulses while arming during 1.2s kickoff hold)
  if (kickoffArmingPulse > 0) {
    ctx.fillStyle = `rgba(${bot.accentRgb}, ${(0.45 + 0.55 * kickoffArmingPulse).toFixed(3)})`;
    ctx.beginPath();
    ctx.arc(-1, 0, 5.5, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = kickoffArmingPulse > 0.5 ? '#FFFFFF' : bot.color;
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

export function HeroPitchCanvas({ containerRef, onGoalScored }: HeroPitchCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const onGoalScoredRef = useRef(onGoalScored);
  onGoalScoredRef.current = onGoalScored;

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

    const initPitchW = bounds.right - bounds.left;
    const initPitchH = bounds.bottom - bounds.top;
    const initCenterX = (bounds.left + bounds.right) * 0.5;
    const initCenterY = (bounds.top + bounds.bottom) * 0.5;

    const getKickoffState = () => {
      const pw = bounds.right - bounds.left;
      const ph = bounds.bottom - bounds.top;
      const cx = (bounds.left + bounds.right) * 0.5;
      const cy = (bounds.top + bounds.bottom) * 0.5;

      const ballYOffset = (Math.random() * 2 - 1) * (ph * 0.08);
      const ballVyDrift = (Math.random() > 0.5 ? 1 : -1) * 25;

      const b0x = bounds.left + pw * 0.2;
      const b0y = bounds.top + ph * 0.32;
      const b1x = bounds.left + pw * 0.8;
      const b1y = bounds.top + ph * 0.68;

      return {
        bx: cx,
        by: cy + ballYOffset,
        bvx: 0,
        bvy: ballVyDrift,
        b0x,
        b0y,
        b0Angle: Math.atan2(cy - b0y, cx - b0x),
        b1x,
        b1y,
        b1Angle: Math.atan2(cy - b1y, cx - b1x),
      };
    };

    const kickoff = getKickoffState();

    // Simulation state
    const ball: BallState = {
      x: kickoff.bx,
      y: kickoff.by,
      vx: kickoff.bvx,
      vy: kickoff.bvy,
      radius: bounds.ballRadius,
      respawnTimer: 0,
      scale: 1,
    };

    const bots: [BotState, BotState] = [
      {
        x: kickoff.b0x,
        y: kickoff.b0y,
        vx: 0,
        vy: 0,
        angle: kickoff.b0Angle,
        color: '#00E676',
        accentRgb: '0, 230, 118',
        trail: [],
        kickCooldown: 0,
      },
      {
        x: kickoff.b1x,
        y: kickoff.b1y,
        vx: 0,
        vy: 0,
        angle: kickoff.b1Angle,
        color: '#FFB300',
        accentRgb: '255, 179, 0',
        trail: [],
        kickCooldown: 0,
      },
    ];

    void initPitchW;
    void initPitchH;
    void initCenterX;
    void initCenterY;

    const particles: SparkParticle[] = [];
    const shockwaves: ShockwaveRing[] = [];
    const skidMarks: SkidMark[] = [];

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
    let kickoffPauseTimer = 1.2;
    let timeSinceKickoff = 0;
    let goalScored = false;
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
      const launchSpeed = Math.min(
        bounds.maxBallSpeed,
        Math.max(currentSpeed, bounds.maxSpeed * 0.85) * 1.5
      );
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
        ball.radius = bounds.ballRadius;
        // Clamp existing entities smoothly inside updated bounds without resetting
        ball.x = Math.min(bounds.right - ball.radius, Math.max(bounds.left + ball.radius, ball.x));
        ball.y = Math.min(bounds.bottom - ball.radius, Math.max(bounds.top + ball.radius, ball.y));
        const botPad = Math.max(12, bounds.carWidth * 0.55);
        for (const bot of bots) {
          bot.x = Math.min(bounds.right - botPad, Math.max(bounds.left + botPad, bot.x));
          bot.y = Math.min(bounds.bottom - botPad, Math.max(bounds.top + botPad, bot.y));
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
      if (goalScored) return;
      goalScored = true;

      spawnSparks(goalX, goalY, 35, scoringColor, 140, 520, false);
      spawnShockwave(goalX, goalY, 175, scoringColor);
      shakeTimer = 0.18;
      kickoffPauseTimer = 1.2;
      timeSinceKickoff = 0;

      playGoalHorn();
      onGoalScoredRef.current?.(scoringColor === '#00E676' ? 'green' : 'amber');

      const resetState = getKickoffState();
      ball.x = resetState.bx;
      ball.y = resetState.by;
      ball.vx = resetState.bvx;
      ball.vy = resetState.bvy;
      ball.respawnTimer = 0.42;
      ball.scale = 0.1;

      // Asymmetric defensive-zone kickoff spawns
      bots[0].x = resetState.b0x;
      bots[0].y = resetState.b0y;
      bots[0].vx = 0;
      bots[0].vy = 0;
      bots[0].angle = resetState.b0Angle;
      bots[0].trail = [];
      bots[0].kickCooldown = 0.3;

      bots[1].x = resetState.b1x;
      bots[1].y = resetState.b1y;
      bots[1].vx = 0;
      bots[1].vy = 0;
      bots[1].angle = resetState.b1Angle;
      bots[1].trail = [];
      bots[1].kickCooldown = 0.3;
    };

    let rafId = 0;
    let lastTime = performance.now();

    const tick = (now: number) => {
      const dt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;
      totalTime += dt;

      if (shakeTimer > 0) shakeTimer = Math.max(0, shakeTimer - dt);
      if (kickoffPauseTimer > 0) {
        kickoffPauseTimer = Math.max(0, kickoffPauseTimer - dt);
      } else {
        timeSinceKickoff += dt;
        if (goalScored && timeSinceKickoff > 0.2) {
          goalScored = false;
        }
      }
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
        const progress = 1 - ball.respawnTimer / 0.42;
        // Pop-in spring overshoot curve
        ball.scale = progress < 0.7 ? (progress / 0.7) * 1.2 : 1.2 - ((progress - 0.7) / 0.3) * 0.2;
      } else {
        ball.scale = 1;

        // Two-Stage Magnetic Pull + Explosive Deflection
        if (kickoffPauseTimer <= 0 && pointer.alpha > 0.08) {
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

        // Cap maximum ball shot velocity relative to pitch width
        const ballSpeed = Math.hypot(ball.vx, ball.vy);
        if (ballSpeed > bounds.maxBallSpeed) {
          ball.vx = (ball.vx / ballSpeed) * bounds.maxBallSpeed;
          ball.vy = (ball.vy / ballSpeed) * bounds.maxBallSpeed;
        }

        // Realistic ball-wall bounce damping (0.78); block goal crossing during 3.0s grace period
        clampToChamferedWalls(ball, ball.radius, 0.78, timeSinceKickoff > 3.0);

        // Angled goalpost deflection so off-center shots bounce back into play for longer rallies
        const postRadius = Math.max(4, ball.radius * 0.55);
        const posts = [
          { px: bounds.left, py: bounds.goalTop },
          { px: bounds.left, py: bounds.goalBottom },
          { px: bounds.right, py: bounds.goalTop },
          { px: bounds.right, py: bounds.goalBottom },
        ];
        for (const post of posts) {
          const pdx = ball.x - post.px;
          const pdy = ball.y - post.py;
          const pDist = Math.hypot(pdx, pdy);
          const minDist = ball.radius + postRadius;
          if (pDist > 0.001 && pDist < minDist) {
            const nx = pdx / pDist;
            const ny = pdy / pDist;
            ball.x = post.px + nx * minDist;
            ball.y = post.py + ny * minDist;
            const vDotN = ball.vx * nx + ball.vy * ny;
            if (vDotN < 0) {
              ball.vx -= 1.82 * vDotN * nx;
              ball.vy -= 1.82 * vDotN * ny;
            }
          }
        }

        // Goal Cooldown & Anti-Insta-Goal Guard (3.0s grace period + full radius cross)
        if (timeSinceKickoff > 3.0 && !goalScored) {
          const insidePostsY =
            ball.y > bounds.goalTop + ball.radius && ball.y < bounds.goalBottom - ball.radius;
          if (insidePostsY) {
            if (ball.x + ball.radius <= bounds.left) {
              triggerGoal('#FFB300', bounds.left + 8, ball.y);
            } else if (ball.x - ball.radius >= bounds.right) {
              triggerGoal('#00E676', bounds.right - 8, ball.y);
            }
          }
        }
      }

      // Update 2 Autonomous 4WD RC Bots (hold cleanly during 1.2s kickoff pause)
      const predX = ball.x + ball.vx * 0.25;
      const predY = ball.y + ball.vy * 0.25;

      trailTimer += dt;
      const recordTrail = kickoffPauseTimer <= 0 && trailTimer >= 0.022;
      if (recordTrail) trailTimer = 0;

      if (kickoffPauseTimer <= 0) {
        const botScale = bounds.carWidth / 26;
        const botRadius = Math.max(10, bounds.carWidth * 0.58);
        const pitchCenterY = (bounds.top + bounds.bottom) * 0.5;

        for (let i = 0; i < bots.length; i++) {
          const bot = bots[i];
          if (bot.kickCooldown > 0) bot.kickCooldown = Math.max(0, bot.kickCooldown - dt);

          // Smart Flanking & Offset Approach AI (aim behind ball relative to target goal)
          const targetGoalX = i === 0 ? bounds.right : bounds.left;
          const targetGoalY = pitchCenterY;
          const gdx = predX - targetGoalX;
          const gdy = predY - targetGoalY;
          const gDist = Math.hypot(gdx, gdy) || 1;

          // Offset point slightly behind ball on bot's attacking side
          const behindOffset = 26 * botScale;
          let aimX = predX + (gdx / gDist) * behindOffset;
          let aimY = predY + (gdy / gDist) * behindOffset;

          // If bot is on the wrong side of the ball, flank around laterally instead of own-goaling
          const onWrongSide = i === 0 ? bot.x > predX - 8 * botScale : bot.x < predX + 8 * botScale;
          if (onWrongSide) {
            const flankDir = bot.y <= predY ? -1 : 1;
            aimY += flankDir * (48 * botScale);
          }

          // Subtle sinusoidal steering jitter (±12 deg = ±0.209 rad) + post-shot curve-away
          const jitterRad =
            (Math.sin(totalTime * (2.1 + i * 0.7) + i * 2.4) * 0.14 +
              Math.cos(totalTime * (3.7 - i * 0.5) + i) * 0.069);
          const postShotCurve =
            bot.kickCooldown > 0 ? (i === 0 ? 0.95 : -0.95) * (bot.kickCooldown / 0.6) : 0;

          const desiredAngle =
            Math.atan2(aimY - bot.y, aimX - bot.x) + jitterRad + postShotCurve;
          const angleDiff = normalizeAngle(desiredAngle - bot.angle);
          const maxTurnRate = i === 0 ? 4.2 : 3.9;
          const maxTurnStep = maxTurnRate * dt;
          bot.angle = normalizeAngle(
            bot.angle + Math.max(-maxTurnStep, Math.min(maxTurnStep, angleDiff))
          );

          const fx = Math.cos(bot.angle);
          const fy = Math.sin(bot.angle);
          const rx = -fy;
          const ry = fx;

          // Forward acceleration modulated by turn sharpness for drift corners (proportional)
          const alignment = Math.max(0.35, Math.cos(angleDiff));
          const accel = bounds.acceleration * (i === 0 ? 1 : 0.95) * alignment;
          bot.vx += fx * accel * dt;
          bot.vy += fy * accel * dt;

          // Skid-steer lateral tire friction + forward drag
          const forwardVel = bot.vx * fx + bot.vy * fy;
          const lateralVel = bot.vx * rx + bot.vy * ry;

          const dampedForward = forwardVel * Math.exp(-1.55 * dt);
          const dampedLateral = lateralVel * Math.exp(-5.4 * dt);

          bot.vx = fx * dampedForward + rx * dampedLateral;
          bot.vy = fy * dampedForward + ry * dampedLateral;

          // Cap max bot speed proportionally
          const speed = Math.hypot(bot.vx, bot.vy);
          if (speed > bounds.maxSpeed) {
            bot.vx = (bot.vx / speed) * bounds.maxSpeed;
            bot.vy = (bot.vy / speed) * bounds.maxSpeed;
          }

          const prevBotX = bot.x;
          const prevBotY = bot.y;
          const prevFx = fx;
          const prevFy = fy;

          bot.x += bot.vx * dt;
          bot.y += bot.vy * dt;

          clampToChamferedWalls(bot, botRadius, 0.45, false);

          // Leave subtle dark-emerald tire skid marks during sharp skid-steer spins
          if (Math.abs(angleDiff) > 0.35 || Math.abs(lateralVel) > 55 * botScale) {
            const prevAxleX = prevBotX - prevFx * (10 * botScale);
            const prevAxleY = prevBotY - prevFy * (10 * botScale);
            const curAxleX = bot.x - fx * (10 * botScale);
            const curAxleY = bot.y - fy * (10 * botScale);
            for (const side of [-1, 1]) {
              skidMarks.push({
                x1: prevAxleX + rx * side * (9 * botScale),
                y1: prevAxleY + ry * side * (9 * botScale),
                x2: curAxleX + rx * side * (9 * botScale),
                y2: curAxleY + ry * side * (9 * botScale),
                life: 1.5,
                maxLife: 1.5,
              });
            }
            if (skidMarks.length > 180) {
              skidMarks.splice(0, skidMarks.length - 180);
            }
          }

          if (recordTrail) {
            bot.trail.push({
              x: bot.x - fx * (12 * botScale),
              y: bot.y - fy * (12 * botScale),
            });
            if (bot.trail.length > 18) {
              bot.trail.shift();
            }
          }

          // Front U-shaped ball holder collision & capped Kick Impulse
          if (ball.respawnTimer <= 0 && bot.kickCooldown <= 0) {
            const holderX = bot.x + fx * (14 * botScale);
            const holderY = bot.y + fy * (14 * botScale);
            const dx = ball.x - holderX;
            const dy = ball.y - holderY;
            const dist = Math.hypot(dx, dy);
            const hitDist = ball.radius + 11 * botScale;

            if (dist < hitDist) {
              const nx = dist > 0.01 ? dx / dist : fx;
              const ny = dist > 0.01 ? dy / dist : fy;
              const overlap = hitDist - dist;
              ball.x += nx * overlap;
              ball.y += ny * overlap;

              const kickImpulse = bounds.maxSpeed * 0.78 + Math.hypot(bot.vx, bot.vy) * 0.55;
              ball.vx = fx * kickImpulse + nx * (95 * botScale);
              ball.vy = fy * kickImpulse + ny * (95 * botScale);

              const shotSpeed = Math.hypot(ball.vx, ball.vy);
              if (shotSpeed > bounds.maxBallSpeed) {
                ball.vx = (ball.vx / shotSpeed) * bounds.maxBallSpeed;
                ball.vy = (ball.vy / shotSpeed) * bounds.maxBallSpeed;
              }
              bot.kickCooldown = 0.6; // 0.6s post-shot cooldown so bot curves away cleanly

              const kickAngle = Math.atan2(ball.vy, ball.vx);
              spawnSparks(holderX, holderY, 8, bot.color, 130, 340, false, kickAngle, 1.1);
            }
          }
        }

        // Bot-to-bot separation impulse
        const sepDist = bounds.carWidth * 1.08;
        const bdx = bots[1].x - bots[0].x;
        const bdy = bots[1].y - bots[0].y;
        const bDist = Math.hypot(bdx, bdy);
        if (bDist > 0 && bDist < sepDist) {
          const nx = bdx / bDist;
          const ny = bdy / bDist;
          const push = (sepDist - bDist) * 0.5;
          bots[0].x -= nx * push;
          bots[0].y -= ny * push;
          bots[1].x += nx * push;
          bots[1].y += ny * push;

          bots[0].vx -= nx * 55;
          bots[0].vy -= ny * 55;
          bots[1].vx += nx * 55;
          bots[1].vy += ny * 55;
        }
      }

      // Update skid marks
      for (let i = skidMarks.length - 1; i >= 0; i--) {
        skidMarks[i].life -= dt;
        if (skidMarks[i].life <= 0) {
          skidMarks.splice(i, 1);
        }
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

      // 1b. Subtle fading dark-emerald tire skid marks
      if (skidMarks.length > 0) {
        ctx.lineCap = 'round';
        ctx.lineWidth = 2.6;
        for (const m of skidMarks) {
          const alpha = Math.max(0, m.life / m.maxLife);
          ctx.strokeStyle = `rgba(0, 168, 92, ${(alpha * 0.28).toFixed(3)})`;
          ctx.beginPath();
          ctx.moveTo(m.x1, m.y1);
          ctx.lineTo(m.x2, m.y2);
          ctx.stroke();
        }
      }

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

      // Draw bots & motion ribbon tire trails (pulse LEDs during 1.2s kickoff hold)
      const kickoffArmingPulse =
        kickoffPauseTimer > 0 ? 0.5 + 0.5 * Math.sin(totalTime * 14) : 0;
      drawBot(ctx, bots[0], bounds.carWidth, bounds.carHeight, kickoffArmingPulse);
      drawBot(ctx, bots[1], bounds.carWidth, bounds.carHeight, kickoffArmingPulse);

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
