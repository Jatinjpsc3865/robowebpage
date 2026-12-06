import { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  Bot,
  Cpu,
  Flame,
  Globe,
  Keyboard,
  RotateCcw,
  Wifi,
} from 'lucide-react';
import { GoalImpactHeader } from './GoalImpactHeader';
import { playGoalHorn, playUiTick } from '../utils/sfx';

type ControlKey = 'FWD' | 'REV' | 'LEFT' | 'RIGHT' | 'TURBO';

interface TelemetryOutput {
  leftPwm: number;
  rightPwm: number;
  driveState: string;
  turboActive: boolean;
  dutyPct: number;
}

function computeTelemetry(active: Record<ControlKey, boolean>): TelemetryOutput {
  const turboActive = active.TURBO;
  const maxPwm = turboActive ? 255 : 191;
  const spinPwm = turboActive ? 255 : 191;

  const fwd = active.FWD && !active.REV;
  const rev = active.REV && !active.FWD;
  const left = active.LEFT && !active.RIGHT;
  const right = active.RIGHT && !active.LEFT;

  const calcDuty = (l: number, r: number) =>
    Math.round((Math.max(Math.abs(l), Math.abs(r)) / 255) * 100);

  if (fwd && left) {
    const l = Math.round(maxPwm * 0.45);
    return {
      leftPwm: l,
      rightPwm: maxPwm,
      driveState: turboActive ? 'TURBO_ARC_L' : 'ARC_LEFT',
      turboActive,
      dutyPct: calcDuty(l, maxPwm),
    };
  }
  if (fwd && right) {
    const r = Math.round(maxPwm * 0.45);
    return {
      leftPwm: maxPwm,
      rightPwm: r,
      driveState: turboActive ? 'TURBO_ARC_R' : 'ARC_RIGHT',
      turboActive,
      dutyPct: calcDuty(maxPwm, r),
    };
  }
  if (rev && left) {
    const l = -Math.round(maxPwm * 0.45);
    return {
      leftPwm: l,
      rightPwm: -maxPwm,
      driveState: 'REV_ARC_L',
      turboActive,
      dutyPct: calcDuty(l, -maxPwm),
    };
  }
  if (rev && right) {
    const r = -Math.round(maxPwm * 0.45);
    return {
      leftPwm: -maxPwm,
      rightPwm: r,
      driveState: 'REV_ARC_R',
      turboActive,
      dutyPct: calcDuty(-maxPwm, r),
    };
  }
  if (fwd) {
    return {
      leftPwm: maxPwm,
      rightPwm: maxPwm,
      driveState: turboActive ? 'TURBO_100' : 'DRIVE_FWD',
      turboActive,
      dutyPct: calcDuty(maxPwm, maxPwm),
    };
  }
  if (rev) {
    return {
      leftPwm: -maxPwm,
      rightPwm: -maxPwm,
      driveState: turboActive ? 'TURBO_REV' : 'DRIVE_REV',
      turboActive,
      dutyPct: calcDuty(-maxPwm, -maxPwm),
    };
  }
  if (left) {
    return {
      leftPwm: -spinPwm,
      rightPwm: spinPwm,
      driveState: turboActive ? 'TURBO_SPIN_L' : 'SKID_LEFT',
      turboActive,
      dutyPct: calcDuty(-spinPwm, spinPwm),
    };
  }
  if (right) {
    return {
      leftPwm: spinPwm,
      rightPwm: -spinPwm,
      driveState: turboActive ? 'TURBO_SPIN_R' : 'SKID_RIGHT',
      turboActive,
      dutyPct: calcDuty(spinPwm, -spinPwm),
    };
  }
  if (turboActive) {
    return {
      leftPwm: 0,
      rightPwm: 0,
      driveState: 'TURBO_ARMED',
      turboActive: true,
      dutyPct: 100,
    };
  }
  return {
    leftPwm: 0,
    rightPwm: 0,
    driveState: 'READY TO TEST DRIVE',
    turboActive: false,
    dutyPct: 0,
  };
}

function formatPwm(val: number): string {
  const sign = val > 0 ? '+' : val < 0 ? '-' : ' ';
  return `${sign}${String(Math.abs(val)).padStart(3, '0')}`;
}

function mapKeyboardToControl(key: string): ControlKey | null {
  switch (key) {
    case 'w':
    case 'W':
    case 'ArrowUp':
      return 'FWD';
    case 's':
    case 'S':
    case 'ArrowDown':
      return 'REV';
    case 'a':
    case 'A':
    case 'ArrowLeft':
      return 'LEFT';
    case 'd':
    case 'D':
    case 'ArrowRight':
      return 'RIGHT';
    case ' ':
      return 'TURBO';
    default:
      return null;
  }
}

interface SkidSegment {
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  life: number;
}

interface MiniSpark {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  color: string;
  size: number;
}

interface MiniShockwave {
  x: number;
  y: number;
  radius: number;
  maxRadius: number;
  life: number;
  maxLife: number;
  color: string;
}

export function ControllerRig() {
  const [activeControls, setActiveControls] = useState<Record<ControlKey, boolean>>({
    FWD: false,
    REV: false,
    LEFT: false,
    RIGHT: false,
    TURBO: false,
  });
  const [isSectionHovered, setIsSectionHovered] = useState(false);
  const [isSectionFocused, setIsSectionFocused] = useState(false);
  const [goalFlash, setGoalFlash] = useState(false);
  const [practiceGoals, setPracticeGoals] = useState(0);

  const telemetry = useMemo(() => computeTelemetry(activeControls), [activeControls]);

  const pwmRef = useRef({ left: 0, right: 0, turbo: false });
  pwmRef.current.left = telemetry.leftPwm;
  pwmRef.current.right = telemetry.rightPwm;
  pwmRef.current.turbo = telemetry.turboActive;

  const canvasWrapRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const resetTimerRef = useRef<number | null>(null);

  // Normalized coordinates (0..1) inside the mini-pitch so resize never breaks entity positions
  const simRef = useRef({
    botX: 0.24,
    botY: 0.5,
    botVx: 0,
    botVy: 0,
    botAngle: 0,
    ballX: 0.5,
    ballY: 0.5,
    ballVx: 0,
    ballVy: 0,
    cradled: false,
    flickCooldown: 0,
    goalScored: false,
    scoredSide: null as 'left' | 'right' | null,
    goalFlashTimer: 0,
    skids: [] as SkidSegment[],
    sparks: [] as MiniSpark[],
    shockwaves: [] as MiniShockwave[],
  });

  const resetMiniPitch = () => {
    if (resetTimerRef.current !== null) {
      window.clearTimeout(resetTimerRef.current);
      resetTimerRef.current = null;
    }
    simRef.current.botX = 0.24;
    simRef.current.botY = 0.5;
    simRef.current.botVx = 0;
    simRef.current.botVy = 0;
    simRef.current.botAngle = 0;
    simRef.current.ballX = 0.5;
    simRef.current.ballY = 0.5;
    simRef.current.ballVx = 0;
    simRef.current.ballVy = 0;
    simRef.current.cradled = false;
    simRef.current.flickCooldown = 0;
    simRef.current.goalScored = false;
    simRef.current.scoredSide = null;
    simRef.current.goalFlashTimer = 0;
    simRef.current.skids = [];
    setGoalFlash(false);
  };

  const triggerMiniGoal = (side: 'left' | 'right', crossX: number, crossY: number) => {
    const s = simRef.current;
    if (s.goalScored) return;

    s.goalScored = true;
    s.scoredSide = side;
    s.goalFlashTimer = 1.0; // 1.0s goal net & post illumination
    s.cradled = false;
    s.ballVx = 0;
    s.ballVy = 0;

    // Spawn 30 glowing neon sparks (#00FF88 and #FFB800) at exact goal entry spot
    const palette = ['#00FF88', '#FFB800'];
    for (let i = 0; i < 30; i++) {
      const angle = Math.random() * Math.PI * 2;
      const speed = 80 + Math.random() * 210;
      s.sparks.push({
        x: crossX,
        y: crossY,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        life: 0.5 + Math.random() * 0.45,
        maxLife: 0.95,
        color: palette[i % palette.length],
        size: 1.5 + Math.random() * 2.2,
      });
    }

    // Expanding circular shockwave ring originating at exact goal crossing point
    const ringColor = side === 'right' ? '#00FF88' : '#FFB800';
    s.shockwaves.push({
      x: crossX,
      y: crossY,
      radius: 8,
      maxRadius: 96,
      life: 0.55,
      maxLife: 0.55,
      color: ringColor,
    });

    setGoalFlash(true);
    setPracticeGoals((prev) => prev + 1);
    playGoalHorn();

    if (resetTimerRef.current !== null) {
      window.clearTimeout(resetTimerRef.current);
    }
    resetTimerRef.current = window.setTimeout(() => {
      resetMiniPitch();
    }, 1200);
  };

  useEffect(() => {
    const wrap = canvasWrapRef.current;
    const canvas = canvasRef.current;
    if (!wrap || !canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let dpr = Math.min(window.devicePixelRatio || 1, 2);
    let width = Math.max(280, wrap.clientWidth);
    let height = Math.max(180, wrap.clientHeight);

    const syncSize = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = Math.max(280, wrap.clientWidth);
      height = Math.max(180, wrap.clientHeight);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
    };
    syncSize();

    const ro = new ResizeObserver(syncSize);
    ro.observe(wrap);

    let rafId = 0;
    let lastTime = performance.now();

    const tick = (now: number) => {
      const dt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;

      const s = simRef.current;
      const { left, right, turbo } = pwmRef.current;

      // Convert normalized coords to current pixel space
      let bx = s.botX * width;
      let by = s.botY * height;
      let mx = s.ballX * width;
      let my = s.ballY * height;

      const padY = 12;
      const goalDepth = 18;
      const pitchLeft = 6 + goalDepth;
      const pitchRight = width - 6 - goalDepth;
      const goalTop = height * 0.25;
      const goalBottom = height * 0.75;
      const chamfer = 18;
      const ballR = 7;

      if (s.flickCooldown > 0) {
        s.flickCooldown = Math.max(0, s.flickCooldown - dt);
      }
      if (s.goalFlashTimer > 0) {
        s.goalFlashTimer = Math.max(0, s.goalFlashTimer - dt);
      }

      if (!s.goalScored) {
        const linearThrust = ((left + right) / 2 / 255) * 460;
        const angularVel = ((left - right) / 2 / 255) * 4.4;

        s.botAngle += angularVel * dt;
        const fx = Math.cos(s.botAngle);
        const fy = Math.sin(s.botAngle);
        const rx = -fy;
        const ry = fx;

        s.botVx += fx * linearThrust * dt;
        s.botVy += fy * linearThrust * dt;

        // Skid-steer lateral drift & forward drag
        const fwdVel = s.botVx * fx + s.botVy * fy;
        const latVel = s.botVx * rx + s.botVy * ry;
        const dampedFwd = fwdVel * Math.exp(-3.2 * dt);
        const dampedLat = latVel * Math.exp(-6.5 * dt);
        s.botVx = fx * dampedFwd + rx * dampedLat;
        s.botVy = fy * dampedFwd + ry * dampedLat;

        const prevBx = bx;
        const prevBy = by;
        bx += s.botVx * dt;
        by += s.botVy * dt;

        by = Math.max(padY + 18, Math.min(height - padY - 18, by));
        // Allow bot nose to push the ball cleanly across either goal line inside the goal mouth
        const botPadX = by > goalTop + 6 && by < goalBottom - 6 ? 10 : 18;
        bx = Math.max(pitchLeft + botPadX, Math.min(pitchRight - botPadX, bx));

        // Subtle skid marks on sharp turns
        if (Math.abs(angularVel) > 1.2 || Math.abs(latVel) > 28) {
          for (const side of [-1, 1]) {
            s.skids.push({
              x1: prevBx - fx * 10 + rx * side * 9,
              y1: prevBy - fy * 10 + ry * side * 9,
              x2: bx - fx * 10 + rx * side * 9,
              y2: by - fy * 10 + ry * side * 9,
              life: 1.1,
            });
          }
          if (s.skids.length > 90) {
            s.skids.splice(0, s.skids.length - 90);
          }
        }

        // Front U-shaped ball holder pocket
        const pocketX = bx + fx * 20;
        const pocketY = by + fy * 20;
        const distToPocket = Math.hypot(mx - pocketX, my - pocketY);

        if (turbo && s.flickCooldown <= 0 && (s.cradled || distToPocket < 26)) {
          s.cradled = false;
          s.flickCooldown = 0.25;
          s.ballVx = fx * 380;
          s.ballVy = fy * 380;
        } else if (s.flickCooldown <= 0 && distToPocket < 16 && fwdVel >= -15) {
          s.cradled = true;
          const lerp = Math.min(1, dt * 24);
          mx += (pocketX - mx) * lerp;
          my += (pocketY - my) * lerp;
          s.ballVx = fx * Math.max(0, fwdVel);
          s.ballVy = fy * Math.max(0, fwdVel);
        } else {
          s.cradled = false;
          mx += s.ballVx * dt;
          my += s.ballVy * dt;
          const drag = Math.pow(0.955, dt * 60);
          s.ballVx *= drag;
          s.ballVy *= drag;
          if (Math.hypot(s.ballVx, s.ballVy) < 2) {
            s.ballVx = 0;
            s.ballVy = 0;
          }

          // Solid chassis-to-ball push so pushing from any angle advances the ball
          const cdx = mx - bx;
          const cdy = my - by;
          const cDist = Math.hypot(cdx, cdy);
          const minSep = 15 + ballR;
          if (cDist > 0.001 && cDist < minSep) {
            const nx = cdx / cDist;
            const ny = cdy / cDist;
            mx = bx + nx * minSep;
            my = by + ny * minSep;
            s.ballVx = s.botVx * 0.9 + nx * 65;
            s.ballVy = s.botVy * 0.9 + ny * 65;
          }
        }

        // Top & bottom pitch wall-slide / bounce
        if (my - ballR < padY) {
          my = padY + ballR;
          s.ballVy = Math.abs(s.ballVy) * 0.78;
        } else if (my + ballR > height - padY) {
          my = height - padY - ballR;
          s.ballVy = -Math.abs(s.ballVy) * 0.78;
        }

        // 45-degree corner deflection physics so ball never wedges in corners
        const corners = [
          { cx: pitchLeft + chamfer, cy: padY + chamfer, nx: Math.SQRT1_2, ny: Math.SQRT1_2 },
          { cx: pitchRight - chamfer, cy: padY + chamfer, nx: -Math.SQRT1_2, ny: Math.SQRT1_2 },
          { cx: pitchRight - chamfer, cy: height - padY - chamfer, nx: -Math.SQRT1_2, ny: -Math.SQRT1_2 },
          { cx: pitchLeft + chamfer, cy: height - padY - chamfer, nx: Math.SQRT1_2, ny: -Math.SQRT1_2 },
        ];
        const cornerLimit = chamfer * Math.SQRT1_2;
        for (const c of corners) {
          const inQuad =
            ((c.nx > 0 && mx < c.cx) || (c.nx < 0 && mx > c.cx)) &&
            ((c.ny > 0 && my < c.cy) || (c.ny < 0 && my > c.cy));
          const signedDist = (mx - c.cx) * c.nx + (my - c.cy) * c.ny;
          if (inQuad && signedDist < -cornerLimit + ballR) {
            s.cradled = false;
            const push = -cornerLimit + ballR - signedDist;
            mx += c.nx * push;
            my += c.ny * push;
            const vDotN = s.ballVx * c.nx + s.ballVy * c.ny;
            if (vDotN < 0) {
              s.ballVx -= 1.78 * vDotN * c.nx;
              s.ballVy -= 1.78 * vDotN * c.ny;
            }
          }
        }

        // Circular goalpost deflection so ball never sticks on goalposts
        const postRadius = 4;
        const posts = [
          { px: pitchLeft, py: goalTop },
          { px: pitchLeft, py: goalBottom },
          { px: pitchRight, py: goalTop },
          { px: pitchRight, py: goalBottom },
        ];
        for (const post of posts) {
          const pdx = mx - post.px;
          const pdy = my - post.py;
          const pDist = Math.hypot(pdx, pdy);
          const minDist = ballR + postRadius;
          if (pDist > 0.001 && pDist < minDist) {
            s.cradled = false;
            const nx = pdx / pDist;
            const ny = pdy / pDist;
            mx = post.px + nx * minDist;
            my = post.py + ny * minDist;
            const vDotN = s.ballVx * nx + s.ballVy * ny;
            if (vDotN < 0) {
              s.ballVx -= 1.82 * vDotN * nx;
              s.ballVy -= 1.82 * vDotN * ny;
            } else if (Math.hypot(s.ballVx, s.ballVy) < 12) {
              s.ballVx += nx * 36;
              s.ballVy += ny * 36;
            }
          }
        }

        // Endline walls outside goal mouths + Goal line crossing detection
        const inGoalMouth = my >= goalTop + 2 && my <= goalBottom - 2;
        if (!inGoalMouth) {
          if (mx - ballR < pitchLeft) {
            s.cradled = false;
            mx = pitchLeft + ballR;
            s.ballVx = Math.abs(s.ballVx) * 0.78;
          } else if (mx + ballR > pitchRight) {
            s.cradled = false;
            mx = pitchRight - ballR;
            s.ballVx = -Math.abs(s.ballVx) * 0.78;
          }
        } else {
          // Ball center crosses either goal line -> lock immediately and hold inside net
          if (mx <= pitchLeft) {
            const crossY = Math.max(goalTop + ballR, Math.min(goalBottom - ballR, my));
            mx = pitchLeft - goalDepth * 0.55;
            my = crossY;
            triggerMiniGoal('left', pitchLeft, crossY);
          } else if (mx >= pitchRight) {
            const crossY = Math.max(goalTop + ballR, Math.min(goalBottom - ballR, my));
            mx = pitchRight + goalDepth * 0.55;
            my = crossY;
            triggerMiniGoal('right', pitchRight, crossY);
          }
        }
      }

      // Fade skid marks, sparks, and shockwaves
      for (let i = s.skids.length - 1; i >= 0; i--) {
        s.skids[i].life -= dt;
        if (s.skids[i].life <= 0) s.skids.splice(i, 1);
      }
      for (let i = s.sparks.length - 1; i >= 0; i--) {
        const sp = s.sparks[i];
        sp.life -= dt;
        if (sp.life <= 0) {
          s.sparks.splice(i, 1);
          continue;
        }
        const drag = Math.pow(0.93, dt * 60);
        sp.vx *= drag;
        sp.vy *= drag;
        sp.x += sp.vx * dt;
        sp.y += sp.vy * dt;
      }
      for (let i = s.shockwaves.length - 1; i >= 0; i--) {
        const sw = s.shockwaves[i];
        sw.life -= dt;
        if (sw.life <= 0) {
          s.shockwaves.splice(i, 1);
          continue;
        }
        const p = 1 - sw.life / sw.maxLife;
        sw.radius = 8 + (sw.maxRadius - 8) * (1 - Math.pow(1 - p, 2));
      }

      // Store normalized coords back
      s.botX = bx / width;
      s.botY = by / height;
      s.ballX = mx / width;
      s.ballY = my / height;

      // --- RENDER ---
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.globalCompositeOperation = 'source-over';
      ctx.fillStyle = '#070B14';
      ctx.fillRect(0, 0, width, height);

      // Subtle tactical grid
      ctx.strokeStyle = 'rgba(0, 230, 118, 0.045)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      for (let gx = 0; gx <= width; gx += 28) {
        ctx.moveTo(gx + 0.5, 0);
        ctx.lineTo(gx + 0.5, height);
      }
      for (let gy = 0; gy <= height; gy += 28) {
        ctx.moveTo(0, gy + 0.5);
        ctx.lineTo(width, gy + 0.5);
      }
      ctx.stroke();

      // Chamfered pitch markings
      const midX = (pitchLeft + pitchRight) * 0.5;
      const midY = height * 0.5;
      ctx.strokeStyle = 'rgba(0, 230, 118, 0.24)';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(pitchLeft + chamfer, padY);
      ctx.lineTo(pitchRight - chamfer, padY);
      ctx.lineTo(pitchRight, padY + chamfer);
      ctx.lineTo(pitchRight, height - padY - chamfer);
      ctx.lineTo(pitchRight - chamfer, height - padY);
      ctx.lineTo(pitchLeft + chamfer, height - padY);
      ctx.lineTo(pitchLeft, height - padY - chamfer);
      ctx.lineTo(pitchLeft, padY + chamfer);
      ctx.closePath();
      ctx.stroke();

      ctx.beginPath();
      ctx.moveTo(midX, padY);
      ctx.lineTo(midX, height - padY);
      ctx.stroke();

      ctx.beginPath();
      ctx.arc(midX, midY, Math.min(28, height * 0.14), 0, Math.PI * 2);
      ctx.stroke();

      // Helper to render left and right goal nets with 1.0s flash illumination
      const drawGoalNet = (side: 'left' | 'right', xStart: number, accentHex: string, rgb: string) => {
        const isLit = s.scoredSide === side && s.goalFlashTimer > 0;
        const flashFactor = isLit ? Math.min(1, s.goalFlashTimer / 1.0) : 0;

        ctx.fillStyle = isLit
          ? `rgba(${rgb}, ${(0.22 + 0.32 * flashFactor).toFixed(3)})`
          : `rgba(${rgb}, 0.08)`;
        ctx.fillRect(xStart, goalTop, goalDepth, goalBottom - goalTop);

        // Net cross-hatch lines
        ctx.strokeStyle = isLit
          ? `rgba(${rgb}, ${(0.55 + 0.4 * flashFactor).toFixed(3)})`
          : `rgba(${rgb}, 0.22)`;
        ctx.lineWidth = 0.8;
        ctx.beginPath();
        for (let ny = goalTop + 8; ny < goalBottom; ny += 10) {
          ctx.moveTo(xStart, ny);
          ctx.lineTo(xStart + goalDepth, ny);
        }
        for (let nx = xStart + 6; nx < xStart + goalDepth; nx += 6) {
          ctx.moveTo(nx, goalTop);
          ctx.lineTo(nx, goalBottom);
        }
        ctx.stroke();

        // Goal frame outline
        ctx.strokeStyle = isLit ? '#FFFFFF' : accentHex;
        ctx.lineWidth = isLit ? 2.2 : 1.5;
        ctx.strokeRect(xStart, goalTop, goalDepth, goalBottom - goalTop);

        // Goalposts
        const postX = side === 'left' ? pitchLeft : pitchRight;
        for (const postY of [goalTop, goalBottom]) {
          ctx.fillStyle = isLit ? '#FFFFFF' : accentHex;
          ctx.beginPath();
          ctx.arc(postX, postY, 3.5, 0, Math.PI * 2);
          ctx.fill();
        }
      };

      drawGoalNet('left', pitchLeft - goalDepth, '#FFB800', '255, 184, 0');
      drawGoalNet('right', pitchRight, '#00FF88', '0, 255, 136');

      // Skid marks
      ctx.lineCap = 'round';
      ctx.lineWidth = 2;
      for (const m of s.skids) {
        ctx.strokeStyle = `rgba(0, 180, 100, ${(Math.max(0, m.life / 1.1) * 0.35).toFixed(3)})`;
        ctx.beginPath();
        ctx.moveTo(m.x1, m.y1);
        ctx.lineTo(m.x2, m.y2);
        ctx.stroke();
      }

      // Glowing practice ball
      const grad = ctx.createRadialGradient(mx, my, 2, mx, my, 16);
      grad.addColorStop(0, 'rgba(0, 230, 118, 0.5)');
      grad.addColorStop(1, 'rgba(0, 230, 118, 0)');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(mx, my, 16, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#FFFFFF';
      ctx.strokeStyle = '#00E676';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.arc(mx, my, 7, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Additive neon goal shockwave rings & 28+ spark particles
      if (s.shockwaves.length > 0 || s.sparks.length > 0) {
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        for (const sw of s.shockwaves) {
          const alpha = Math.max(0, sw.life / sw.maxLife);
          ctx.strokeStyle = sw.color;
          ctx.globalAlpha = alpha * 0.9;
          ctx.lineWidth = 2.2 * alpha + 0.8;
          ctx.beginPath();
          ctx.arc(sw.x, sw.y, sw.radius, 0, Math.PI * 2);
          ctx.stroke();
        }
        for (const sp of s.sparks) {
          const alpha = Math.max(0, sp.life / sp.maxLife);
          ctx.strokeStyle = sp.color;
          ctx.globalAlpha = alpha;
          ctx.lineWidth = sp.size * (0.5 + 0.5 * alpha);
          ctx.lineCap = 'round';
          ctx.beginPath();
          ctx.moveTo(sp.x, sp.y);
          ctx.lineTo(sp.x - sp.vx * 0.03, sp.y - sp.vy * 0.03);
          ctx.stroke();
        }
        ctx.restore();
        ctx.globalAlpha = 1;
      }

      // 4WD RC Bot
      ctx.save();
      ctx.translate(bx, by);
      ctx.rotate(s.botAngle);

      const botColor = turbo ? '#FFB300' : '#00E676';

      // Rear thruster glow on TURBO
      if (turbo) {
        ctx.fillStyle = '#FFB300';
        ctx.beginPath();
        ctx.moveTo(-16, -7);
        ctx.lineTo(-16, -2);
        ctx.lineTo(-28 - Math.random() * 6, -4.5);
        ctx.closePath();
        ctx.fill();

        ctx.beginPath();
        ctx.moveTo(-16, 2);
        ctx.lineTo(-16, 7);
        ctx.lineTo(-28 - Math.random() * 6, 4.5);
        ctx.closePath();
        ctx.fill();
      }

      // 4 Wheels
      ctx.fillStyle = '#111827';
      ctx.strokeStyle = left !== 0 ? botColor : '#475569';
      ctx.lineWidth = 1.2;
      ctx.fillRect(4, -14, 10, 4.5);
      ctx.strokeRect(4, -14, 10, 4.5);
      ctx.fillRect(-12, -14, 10, 4.5);
      ctx.strokeRect(-12, -14, 10, 4.5);

      ctx.strokeStyle = right !== 0 ? botColor : '#475569';
      ctx.fillRect(4, 9.5, 10, 4.5);
      ctx.strokeRect(4, 9.5, 10, 4.5);
      ctx.fillRect(-12, 9.5, 10, 4.5);
      ctx.strokeRect(-12, 9.5, 10, 4.5);

      // Chassis
      ctx.fillStyle = 'rgba(17, 24, 39, 0.92)';
      ctx.strokeStyle = botColor;
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.roundRect(-15, -9.5, 30, 19, 3);
      ctx.fill();
      ctx.stroke();

      // ESP32 core
      ctx.fillStyle = '#0B0F19';
      ctx.strokeStyle = 'rgba(0,230,118,0.6)';
      ctx.lineWidth = 1;
      ctx.fillRect(-8, -5, 13, 10);
      ctx.strokeRect(-8, -5, 13, 10);
      ctx.fillStyle = botColor;
      ctx.beginPath();
      ctx.arc(-1.5, 0, 2, 0, Math.PI * 2);
      ctx.fill();

      // Front U-shaped ball holder
      ctx.strokeStyle = '#FFB300';
      ctx.lineWidth = 2;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(15, -8.5);
      ctx.lineTo(24, -8.5);
      ctx.moveTo(15, 8.5);
      ctx.lineTo(24, 8.5);
      ctx.moveTo(15, -8.5);
      ctx.lineTo(15, 8.5);
      ctx.stroke();

      ctx.restore();

      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);

    return () => {
      window.cancelAnimationFrame(rafId);
      ro.disconnect();
      if (resetTimerRef.current !== null) {
        window.clearTimeout(resetTimerRef.current);
      }
    };
  }, []);

  const setControl = (key: ControlKey, isPressed: boolean) => {
    setActiveControls((prev) => {
      if (prev[key] === isPressed) return prev;
      return { ...prev, [key]: isPressed };
    });
  };

  const resetAllControls = () => {
    setActiveControls({
      FWD: false,
      REV: false,
      LEFT: false,
      RIGHT: false,
      TURBO: false,
    });
  };

  const isKeyboardEngaged = isSectionHovered || isSectionFocused;

  useEffect(() => {
    if (!isKeyboardEngaged) return;

    const onKeyDown = (e: KeyboardEvent) => {
      const mapped = mapKeyboardToControl(e.key);
      if (!mapped) return;
      e.preventDefault();
      setControl(mapped, true);
    };

    const onKeyUp = (e: KeyboardEvent) => {
      const mapped = mapKeyboardToControl(e.key);
      if (!mapped) return;
      e.preventDefault();
      setControl(mapped, false);
    };

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    window.addEventListener('blur', resetAllControls);

    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      window.removeEventListener('blur', resetAllControls);
    };
  }, [isKeyboardEngaged]);

  const makePointerProps = (key: ControlKey) => ({
    onPointerDown: (e: React.PointerEvent) => {
      e.preventDefault();
      playUiTick();
      setControl(key, true);
    },
    onPointerUp: () => setControl(key, false),
    onPointerLeave: () => setControl(key, false),
    onPointerCancel: () => setControl(key, false),
    onContextMenu: (e: React.MouseEvent) => e.preventDefault(),
  });

  const handleCanvasTap = (e: React.PointerEvent<HTMLDivElement>) => {
    const wrap = canvasWrapRef.current;
    if (!wrap) return;
    const rect = wrap.getBoundingClientRect();
    const tapX = (e.clientX - rect.left) / rect.width;
    const s = simRef.current;
    if (s.goalScored) return;

    // Tapping either goal zone flicks the ball cleanly toward that net
    if (tapX > 0.8 || tapX < 0.2) {
      const targetX = tapX > 0.8 ? 0.96 : 0.04;
      const dx = targetX - s.ballX;
      const dy = 0.5 - s.ballY;
      const dist = Math.hypot(dx, dy) || 1;
      s.cradled = false;
      s.flickCooldown = 0.25;
      s.ballVx = (dx / dist) * 390;
      s.ballVy = (dy / dist) * 390;
    }
  };

  const getBarColor = (pwm: number) => {
    if (telemetry.turboActive && pwm !== 0) return 'bg-[#FFB300]';
    if (pwm < 0) return 'bg-[#FF1744]';
    return 'bg-[#00E676]';
  };

  return (
    <section
      id="controller-rig"
      aria-labelledby="rig-heading"
      tabIndex={0}
      onPointerEnter={() => setIsSectionHovered(true)}
      onPointerLeave={() => {
        setIsSectionHovered(false);
        resetAllControls();
      }}
      onFocus={() => setIsSectionFocused(true)}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget)) {
          setIsSectionFocused(false);
          resetAllControls();
        }
      }}
      className="relative w-full border-b border-[#00E676]/20 bg-transparent py-20 sm:py-28 focus:outline-none"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <GoalImpactHeader
          eyebrow="[ HARDWARE LINK // ESP32/ESP8266 TEST DRIVE ]"
          title="INSTANT BROWSER-TO-CHASSIS CONTROL"
          headingId="rig-heading"
          rightSlot={
            <div className="flex flex-col items-start lg:items-end gap-2">
              <span className="font-mono-hud text-xs font-bold tracking-wider text-[#FFB300] border border-[#FFB300]/45 bg-[#111827] px-3.5 py-1.5 hud-chamfer-sm inline-flex items-center gap-2">
                <Bot className="h-4 w-4 shrink-0" aria-hidden="true" />
                6 IDENTICAL BOTS (4 ACTIVE + 2 BACKUPS)
              </span>
              <p className="font-mono-hud text-[11px] text-[#94A3B8]">
                2 ACTIVE FOR 1V1 • 4 ACTIVE FOR 2V2 • ZERO APP INSTALL
              </p>
            </div>
          }
        />

        {/* Single Unified Zero-Wobble HUD Console (max-width: 680px) */}
        <div className="mx-auto w-full max-w-[680px] border border-[#00E676]/45 bg-[#090D16] p-3 sm:p-4 shadow-[0_24px_60px_rgba(0,0,0,0.65)] hud-chamfer">
          {/* Console Status Bar */}
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#00E676]/20 pb-2.5 mb-3 font-mono-hud text-[10px] sm:text-xs">
            <div className="flex items-center gap-2 text-[#00E676]">
              <Wifi className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>ARENA-WIFI // ESP32-ESP8266</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="hidden sm:inline text-[#94A3B8]">ZERO APP INSTALL</span>
              <button
                type="button"
                onClick={resetMiniPitch}
                className="inline-flex items-center gap-1 border border-[#00E676]/35 bg-[#111827] px-2 py-0.5 text-[10px] text-[#94A3B8] hover:text-[#00E676] transition-[background-color,color,border-color] duration-[120ms] ease-out cursor-pointer"
              >
                <RotateCcw className="h-3 w-3" aria-hidden="true" />
                RESET
              </button>
            </div>
          </div>

          {/* Top Window: Fixed Height 220px / 16:9 Live Mini-Pitch <canvas> + Overlaid Telemetry */}
          <div
            ref={canvasWrapRef}
            onPointerDown={handleCanvasTap}
            className="relative w-full h-[220px] sm:h-auto sm:aspect-[16/9] border border-[#00E676]/30 bg-[#070B14] overflow-hidden"
          >
            <canvas
              ref={canvasRef}
              aria-label="Live interactive 4WD mini-pitch test arena"
              className="pointer-events-none block h-full w-full"
            />

            {/* Overlaid Top Telemetry Pills (tabular-nums so widths never shift) */}
            <div className="pointer-events-none absolute top-2 left-2 right-2 flex flex-wrap items-center justify-between gap-1.5">
              <div className="flex items-center gap-2 border border-white/10 bg-[#0B0F19]/85 px-2.5 py-1 backdrop-blur-sm font-mono-hud text-[10px] tabular-nums">
                <span className="text-[#94A3B8]">PWM:</span>
                <span className={telemetry.turboActive ? 'text-[#FFB300] font-bold' : 'text-[#00E676] font-bold'}>
                  {String(telemetry.dutyPct).padStart(3, ' ')}%
                </span>
                <span className="hidden xs:inline text-white/20">|</span>
                <span className="hidden xs:inline text-[#94A3B8]">75% / 100%</span>
              </div>

              <div className="border border-[#00FF88]/30 bg-[#0B0F19]/85 px-2.5 py-1 backdrop-blur-sm font-mono-hud text-[10px] font-bold tabular-nums">
                <span className="text-[#94A3B8]">GOALS: </span>
                <span className="text-[#00FF88]">
                  {String(practiceGoals).padStart(2, '0')}
                </span>
              </div>

              <div className="hidden sm:block border border-white/10 bg-[#0B0F19]/85 px-2.5 py-1 backdrop-blur-sm font-mono-hud text-[10px] tabular-nums">
                <span
                  className={
                    goalFlash
                      ? 'text-[#00FF88] font-bold'
                      : telemetry.turboActive
                        ? 'text-[#FFB300] font-bold'
                        : telemetry.driveState !== 'READY TO TEST DRIVE'
                          ? 'text-[#00E676] font-bold'
                          : 'text-[#94A3B8]'
                  }
                >
                  {goalFlash ? 'GOAL // +1' : telemetry.driveState}
                </span>
              </div>
            </div>

            {/* Overlaid Bottom L-CH / R-CH Telemetry Bars */}
            <div className="pointer-events-none absolute bottom-2 left-7 right-7 grid grid-cols-2 gap-2">
              <div className="border border-white/10 bg-[#0B0F19]/85 px-2.5 py-1 backdrop-blur-sm">
                <div className="flex items-center justify-between font-mono-hud text-[10px] tabular-nums">
                  <span className="text-[#94A3B8]">L-CH</span>
                  <span className="text-[#F8FAFC] font-bold">{formatPwm(telemetry.leftPwm)}</span>
                </div>
                <div className="mt-1 h-1 w-full bg-[#1E293B] overflow-hidden">
                  <div
                    className={`h-full w-full ${getBarColor(telemetry.leftPwm)} transition-transform duration-100 ease-out`}
                    style={{
                      transformOrigin: 'left',
                      transform: `scaleX(${Math.abs(telemetry.leftPwm) / 255})`,
                    }}
                  />
                </div>
              </div>

              <div className="border border-white/10 bg-[#0B0F19]/85 px-2.5 py-1 backdrop-blur-sm">
                <div className="flex items-center justify-between font-mono-hud text-[10px] tabular-nums">
                  <span className="text-[#94A3B8]">R-CH</span>
                  <span className="text-[#F8FAFC] font-bold">{formatPwm(telemetry.rightPwm)}</span>
                </div>
                <div className="mt-1 h-1 w-full bg-[#1E293B] overflow-hidden">
                  <div
                    className={`h-full w-full ${getBarColor(telemetry.rightPwm)} transition-transform duration-100 ease-out`}
                    style={{
                      transformOrigin: 'left',
                      transform: `scaleX(${Math.abs(telemetry.rightPwm) / 255})`,
                    }}
                  />
                </div>
              </div>
            </div>

            {/* Sharp Monospace Canvas Goal Overlay Banner (zero outer card wobble) */}
            <div
              aria-live="polite"
              className="pointer-events-none absolute inset-0 flex items-center justify-center"
            >
              <div
                style={{
                  opacity: goalFlash ? 1 : 0,
                  transform: goalFlash ? 'translate3d(0, 0, 0)' : 'translate3d(0, 8px, 0)',
                  transition: 'opacity 200ms ease-out, transform 220ms cubic-bezier(0.16, 1, 0.3, 1)',
                }}
                className="border border-[#00FF88] bg-[#0B0F19]/90 px-4 py-1.5 font-mono-hud text-sm sm:text-base font-bold tracking-[0.2em] text-[#00FF88] shadow-[0_0_24px_rgba(0,255,136,0.35)]"
              >
                GOAL SCORED // +1
              </div>
            </div>
          </div>

          {/* Bottom Deck: Fixed-Height, Zero-Shift Touch Pad (touch-action: none, no scale/tilt) */}
          <div
            onContextMenu={(e) => e.preventDefault()}
            style={{
              touchAction: 'none',
              userSelect: 'none',
              WebkitUserSelect: 'none',
            }}
            className="mt-3 border border-white/10 bg-[#0B0F19]/95 p-3 sm:p-4 grid grid-cols-12 gap-3 items-stretch"
          >
            {/* Left Side: FWD / REV Drive Buttons */}
            <div className="col-span-5 flex flex-col gap-2">
              <span className="font-mono-hud text-[10px] tracking-[0.16em] text-[#94A3B8] text-center">
                THROTTLE
              </span>
              <div className="grid grid-cols-1 gap-2 flex-1">
                <button
                  type="button"
                  aria-label="Drive Forward"
                  aria-pressed={activeControls.FWD}
                  {...makePointerProps('FWD')}
                  className={`hud-chamfer-sm h-12 sm:h-14 flex items-center justify-center gap-2 border font-mono-hud text-xs font-bold tracking-wider cursor-pointer transition-[background-color,box-shadow,opacity,border-color] duration-[120ms] ease-out ${
                    activeControls.FWD
                      ? 'bg-[#00E676] text-[#0B0F19] border-[#00E676] shadow-[0_0_20px_rgba(0,230,118,0.55)]'
                      : 'bg-[#111827] text-[#F8FAFC] border-[#00E676]/35 hover:bg-[#172133]'
                  }`}
                >
                  <ArrowUp className="h-4 w-4 stroke-[2.5]" aria-hidden="true" />
                  <span>FWD</span>
                </button>

                <button
                  type="button"
                  aria-label="Drive Reverse"
                  aria-pressed={activeControls.REV}
                  {...makePointerProps('REV')}
                  className={`hud-chamfer-sm h-12 sm:h-14 flex items-center justify-center gap-2 border font-mono-hud text-xs font-bold tracking-wider cursor-pointer transition-[background-color,box-shadow,opacity,border-color] duration-[120ms] ease-out ${
                    activeControls.REV
                      ? 'bg-[#FF1744] text-[#F8FAFC] border-[#FF1744] shadow-[0_0_20px_rgba(255,23,68,0.5)]'
                      : 'bg-[#111827] text-[#F8FAFC] border-[#00E676]/35 hover:bg-[#1e1624]'
                  }`}
                >
                  <ArrowDown className="h-4 w-4 stroke-[2.5]" aria-hidden="true" />
                  <span>REV</span>
                </button>
              </div>
            </div>

            {/* Right Side: LEFT / RIGHT Steer + Hold-to-TURBO */}
            <div className="col-span-7 flex flex-col gap-2">
              <span className="font-mono-hud text-[10px] tracking-[0.16em] text-[#94A3B8] text-center">
                STEER &amp; TURBO
              </span>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  aria-label="Steer Left"
                  aria-pressed={activeControls.LEFT}
                  {...makePointerProps('LEFT')}
                  className={`hud-chamfer-sm h-12 sm:h-14 flex items-center justify-center gap-1.5 border font-mono-hud text-xs font-bold cursor-pointer transition-[background-color,box-shadow,opacity,border-color] duration-[120ms] ease-out ${
                    activeControls.LEFT
                      ? 'bg-[#00E676] text-[#0B0F19] border-[#00E676] shadow-[0_0_20px_rgba(0,230,118,0.55)]'
                      : 'bg-[#111827] text-[#F8FAFC] border-[#00E676]/35 hover:bg-[#172133]'
                  }`}
                >
                  <ArrowLeft className="h-4 w-4 stroke-[2.5]" aria-hidden="true" />
                  <span>LEFT</span>
                </button>

                <button
                  type="button"
                  aria-label="Steer Right"
                  aria-pressed={activeControls.RIGHT}
                  {...makePointerProps('RIGHT')}
                  className={`hud-chamfer-sm h-12 sm:h-14 flex items-center justify-center gap-1.5 border font-mono-hud text-xs font-bold cursor-pointer transition-[background-color,box-shadow,opacity,border-color] duration-[120ms] ease-out ${
                    activeControls.RIGHT
                      ? 'bg-[#00E676] text-[#0B0F19] border-[#00E676] shadow-[0_0_20px_rgba(0,230,118,0.55)]'
                      : 'bg-[#111827] text-[#F8FAFC] border-[#00E676]/35 hover:bg-[#172133]'
                  }`}
                >
                  <span>RIGHT</span>
                  <ArrowRight className="h-4 w-4 stroke-[2.5]" aria-hidden="true" />
                </button>
              </div>

              <button
                type="button"
                aria-label="Hold for Turbo 100% PWM"
                aria-pressed={activeControls.TURBO}
                {...makePointerProps('TURBO')}
                className={`hud-chamfer-sm h-12 sm:h-14 flex items-center justify-center gap-2 border font-display text-sm font-bold italic tracking-wider cursor-pointer transition-[background-color,box-shadow,opacity,border-color] duration-[120ms] ease-out ${
                  activeControls.TURBO
                    ? 'bg-[#FFB300] text-[#0B0F19] border-[#FFB300] shadow-[0_0_24px_rgba(255,179,0,0.7)]'
                    : 'bg-[#111827] text-[#FFB300] border-[#FFB300]/55 hover:bg-[#231d12]'
                }`}
              >
                <Flame className="h-4 w-4 stroke-[2.4]" aria-hidden="true" />
                <span>HOLD FOR TURBO (100% PWM)</span>
              </button>
            </div>
          </div>

          {/* Console Footer Hint */}
          <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2 px-1 font-mono-hud text-[10px] text-[#94A3B8]">
            <span className={`inline-flex items-center gap-1.5 ${isKeyboardEngaged ? 'text-[#00E676]' : ''}`}>
              <Keyboard className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>
                {isKeyboardEngaged
                  ? 'KEYBOARD ACTIVE: WASD / ARROWS + SPACE'
                  : 'TOUCH PAD OR WASD / ARROWS + SPACE'}
              </span>
            </span>
            <span>DRIVE INTO BALL TO DRIBBLE • TURBO TO SHOOT</span>
          </div>
        </div>

        {/* 4-Step Control Flow Strip */}
        <div className="mt-10 border border-[#00E676]/25 bg-[#111827]/90 p-5 hud-chamfer">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#00E676]/20 pb-3 mb-4">
            <span className="font-mono-hud text-xs font-bold uppercase tracking-[0.18em] text-[#00E676]">
              CONTROL FLOW // ZERO APP INSTALLATION REQUIRED
            </span>
            <span className="font-mono-hud text-[11px] text-[#94A3B8]">
              CLEAR 4WD CHASSIS • 4 TT GEAR MOTORS • FRONT U-SHAPED BALL HOLDER
            </span>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <div className="border border-white/10 bg-[#0B0F19] p-3.5 flex items-start gap-3">
              <Globe className="h-4 w-4 text-[#00E676] shrink-0 mt-0.5" aria-hidden="true" />
              <div>
                <div className="font-mono-hud text-[10px] text-[#00E676]">STEP 01</div>
                <p className="mt-0.5 text-xs sm:text-sm text-[#F8FAFC]">
                  Open control webpage on Smartphone/Laptop
                </p>
              </div>
            </div>

            <div className="border border-white/10 bg-[#0B0F19] p-3.5 flex items-start gap-3">
              <Wifi className="h-4 w-4 text-[#00E676] shrink-0 mt-0.5" aria-hidden="true" />
              <div>
                <div className="font-mono-hud text-[10px] text-[#00E676]">STEP 02</div>
                <p className="mt-0.5 text-xs sm:text-sm text-[#F8FAFC]">
                  Connect to dedicated arena Wi-Fi
                </p>
              </div>
            </div>

            <div className="border border-white/10 bg-[#0B0F19] p-3.5 flex items-start gap-3">
              <Cpu className="h-4 w-4 text-[#FFB300] shrink-0 mt-0.5" aria-hidden="true" />
              <div>
                <div className="font-mono-hud text-[10px] text-[#FFB300]">STEP 03</div>
                <p className="mt-0.5 text-xs sm:text-sm text-[#F8FAFC]">
                  Commands processed by ESP32/ESP8266
                </p>
              </div>
            </div>

            <div className="border border-white/10 bg-[#0B0F19] p-3.5 flex items-start gap-3">
              <Bot className="h-4 w-4 text-[#00E676] shrink-0 mt-0.5" aria-hidden="true" />
              <div>
                <div className="font-mono-hud text-[10px] text-[#00E676]">STEP 04</div>
                <p className="mt-0.5 text-xs sm:text-sm text-[#F8FAFC]">
                  Motor driver powers all 4 wheels
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
