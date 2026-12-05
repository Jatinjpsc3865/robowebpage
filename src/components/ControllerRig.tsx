import { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  Bot,
  Cpu,
  Flame,
  Gamepad2,
  Globe,
  Keyboard,
  RotateCcw,
  Wifi,
} from 'lucide-react';
import { motion } from 'framer-motion';
import { GoalImpactHeader } from './GoalImpactHeader';
import { HudTiltCard } from './HudTiltCard';

type ControlKey = 'FWD' | 'REV' | 'LEFT' | 'RIGHT' | 'TURBO';

interface TelemetryOutput {
  leftPwm: number;
  rightPwm: number;
  driveState: string;
  turboActive: boolean;
}

function computeTelemetry(active: Record<ControlKey, boolean>): TelemetryOutput {
  const turboActive = active.TURBO;
  const maxPwm = turboActive ? 255 : 180;
  const spinPwm = turboActive ? 255 : 180;

  const fwd = active.FWD && !active.REV;
  const rev = active.REV && !active.FWD;
  const left = active.LEFT && !active.RIGHT;
  const right = active.RIGHT && !active.LEFT;

  if (fwd && left) {
    return {
      leftPwm: Math.round(maxPwm * 0.45),
      rightPwm: maxPwm,
      driveState: turboActive ? 'BOOST_ARC_LEFT' : 'ARC_VECTOR_LEFT',
      turboActive,
    };
  }
  if (fwd && right) {
    return {
      leftPwm: maxPwm,
      rightPwm: Math.round(maxPwm * 0.45),
      driveState: turboActive ? 'BOOST_ARC_RIGHT' : 'ARC_VECTOR_RIGHT',
      turboActive,
    };
  }
  if (rev && left) {
    return {
      leftPwm: -Math.round(maxPwm * 0.45),
      rightPwm: -maxPwm,
      driveState: 'REV_ARC_LEFT',
      turboActive,
    };
  }
  if (rev && right) {
    return {
      leftPwm: -maxPwm,
      rightPwm: -Math.round(maxPwm * 0.45),
      driveState: 'REV_ARC_RIGHT',
      turboActive,
    };
  }
  if (fwd) {
    return {
      leftPwm: maxPwm,
      rightPwm: maxPwm,
      driveState: turboActive ? 'BOOST_100_OVERDRIVE' : 'FORWARD_THRUST',
      turboActive,
    };
  }
  if (rev) {
    return {
      leftPwm: -maxPwm,
      rightPwm: -maxPwm,
      driveState: turboActive ? 'BOOST_REVERSE' : 'REVERSE_DRIVE',
      turboActive,
    };
  }
  if (left) {
    return {
      leftPwm: -spinPwm,
      rightPwm: spinPwm,
      driveState: turboActive ? 'BOOST_SPIN_CCW' : 'SKID_STEER_LEFT',
      turboActive,
    };
  }
  if (right) {
    return {
      leftPwm: spinPwm,
      rightPwm: -spinPwm,
      driveState: turboActive ? 'BOOST_SPIN_CW' : 'SKID_STEER_RIGHT',
      turboActive,
    };
  }
  if (turboActive) {
    return {
      leftPwm: 0,
      rightPwm: 0,
      driveState: 'BOOST_FLICK_ARMED',
      turboActive: true,
    };
  }
  return {
    leftPwm: 0,
    rightPwm: 0,
    driveState: 'READY TO TEST DRIVE',
    turboActive: false,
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

const INITIAL_BOT = { x: 82, y: 120, angle: 0 };
const INITIAL_BALL = { x: 172, y: 120, vx: 0, vy: 0 };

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

  const telemetry = useMemo(() => computeTelemetry(activeControls), [activeControls]);

  const pwmRef = useRef({ left: 0, right: 0, turbo: false });
  pwmRef.current.left = telemetry.leftPwm;
  pwmRef.current.right = telemetry.rightPwm;
  pwmRef.current.turbo = telemetry.turboActive;

  // Physics state refs for 60fps mini-pitch simulation (zero per-frame React re-renders)
  const simRef = useRef({
    botX: INITIAL_BOT.x,
    botY: INITIAL_BOT.y,
    botAngle: INITIAL_BOT.angle,
    ballX: INITIAL_BALL.x,
    ballY: INITIAL_BALL.y,
    ballVx: INITIAL_BALL.vx,
    ballVy: INITIAL_BALL.vy,
    cradled: false,
    flickCooldown: 0,
    goalLocked: false,
  });

  const botGroupRef = useRef<SVGGElement | null>(null);
  const ballGroupRef = useRef<SVGGElement | null>(null);
  const flTreadRef = useRef<SVGLineElement | null>(null);
  const rlTreadRef = useRef<SVGLineElement | null>(null);
  const frTreadRef = useRef<SVGLineElement | null>(null);
  const rrTreadRef = useRef<SVGLineElement | null>(null);
  const resetTimerRef = useRef<number | null>(null);

  const syncDomTransforms = () => {
    const s = simRef.current;
    if (botGroupRef.current) {
      const deg = (s.botAngle * 180) / Math.PI;
      botGroupRef.current.setAttribute(
        'transform',
        `translate(${s.botX.toFixed(2)}, ${s.botY.toFixed(2)}) rotate(${deg.toFixed(2)})`
      );
    }
    if (ballGroupRef.current) {
      ballGroupRef.current.setAttribute(
        'transform',
        `translate(${s.ballX.toFixed(2)}, ${s.ballY.toFixed(2)})`
      );
    }
  };

  const resetMiniPitch = () => {
    if (resetTimerRef.current !== null) {
      window.clearTimeout(resetTimerRef.current);
      resetTimerRef.current = null;
    }
    simRef.current = {
      botX: INITIAL_BOT.x,
      botY: INITIAL_BOT.y,
      botAngle: INITIAL_BOT.angle,
      ballX: INITIAL_BALL.x,
      ballY: INITIAL_BALL.y,
      ballVx: INITIAL_BALL.vx,
      ballVy: INITIAL_BALL.vy,
      cradled: false,
      flickCooldown: 0,
      goalLocked: false,
    };
    setGoalFlash(false);
    syncDomTransforms();
  };

  const triggerMiniGoal = () => {
    if (simRef.current.goalLocked) return;
    simRef.current.goalLocked = true;
    simRef.current.cradled = false;
    setGoalFlash(true);

    if (resetTimerRef.current !== null) {
      window.clearTimeout(resetTimerRef.current);
    }
    resetTimerRef.current = window.setTimeout(() => {
      resetMiniPitch();
    }, 1500);
  };

  const flickBallToGoal = () => {
    const s = simRef.current;
    if (s.goalLocked) return;
    const targetX = 304;
    const targetY = 120;
    const dx = targetX - s.ballX;
    const dy = targetY - s.ballY;
    const dist = Math.hypot(dx, dy) || 1;
    s.cradled = false;
    s.flickCooldown = 0.28;
    s.ballVx = (dx / dist) * 390;
    s.ballVy = (dy / dist) * 390;
  };

  useEffect(() => {
    syncDomTransforms();
    let rafId = 0;
    let lastTime = performance.now();
    let leftOffset = 0;
    let rightOffset = 0;

    const tick = (now: number) => {
      const dt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;

      const { left, right, turbo } = pwmRef.current;
      const s = simRef.current;

      if (s.flickCooldown > 0) {
        s.flickCooldown = Math.max(0, s.flickCooldown - dt);
      }

      // Animate wheel tread stripe offsets proportional to PWM
      const maxRate = 95;
      if (left !== 0) {
        leftOffset -= (left / 255) * maxRate * dt;
        const val = `${leftOffset.toFixed(2)}`;
        if (flTreadRef.current) flTreadRef.current.style.strokeDashoffset = val;
        if (rlTreadRef.current) rlTreadRef.current.style.strokeDashoffset = val;
      }
      if (right !== 0) {
        rightOffset -= (right / 255) * maxRate * dt;
        const val = `${rightOffset.toFixed(2)}`;
        if (frTreadRef.current) frTreadRef.current.style.strokeDashoffset = val;
        if (rrTreadRef.current) rrTreadRef.current.style.strokeDashoffset = val;
      }

      // Differential skid-steer physics inside 320x240 mini-pitch
      if (!s.goalLocked) {
        const linearSpeed = ((left + right) / 2 / 255) * 165;
        const angularVel = ((left - right) / 2 / 255) * 4.2;

        s.botAngle += angularVel * dt;
        const fx = Math.cos(s.botAngle);
        const fy = Math.sin(s.botAngle);

        s.botX += fx * linearSpeed * dt;
        s.botY += fy * linearSpeed * dt;

        // Clamp bot inside pitch boundaries (10..294 x 12..228)
        s.botX = Math.max(28, Math.min(272, s.botX));
        s.botY = Math.max(28, Math.min(212, s.botY));

        // U-holder front pocket coordinate
        const pocketX = s.botX + fx * 22;
        const pocketY = s.botY + fy * 22;
        const dx = s.ballX - pocketX;
        const dy = s.ballY - pocketY;
        const distToPocket = Math.hypot(dx, dy);

        // If BOOST pressed while cradling or near front U-holder, flick ball forward
        if (turbo && s.flickCooldown <= 0 && (s.cradled || distToPocket < 26)) {
          s.cradled = false;
          s.flickCooldown = 0.25;
          s.ballVx = fx * 365;
          s.ballVy = fy * 365;
        } else if (s.flickCooldown <= 0 && distToPocket < 15 && linearSpeed >= -10) {
          // Cradle ball smoothly inside the front U-shaped holder while driving
          s.cradled = true;
          const lerp = Math.min(1, dt * 22);
          s.ballX += (pocketX - s.ballX) * lerp;
          s.ballY += (pocketY - s.ballY) * lerp;
          s.ballVx = fx * Math.max(0, linearSpeed);
          s.ballVy = fy * Math.max(0, linearSpeed);
        } else {
          s.cradled = false;
          // Free ball physics with smooth pitch friction
          s.ballX += s.ballVx * dt;
          s.ballY += s.ballVy * dt;
          const drag = Math.pow(0.955, dt * 60);
          s.ballVx *= drag;
          s.ballVy *= drag;
          if (Math.hypot(s.ballVx, s.ballVy) < 2) {
            s.ballVx = 0;
            s.ballVy = 0;
          }
        }

        // Mini-pitch wall bounces & Right-Edge Goal detection (y: 78..162)
        const r = 8;
        if (s.ballY - r < 14) {
          s.ballY = 14 + r;
          s.ballVy = Math.abs(s.ballVy) * 0.75;
        } else if (s.ballY + r > 226) {
          s.ballY = 226 - r;
          s.ballVy = -Math.abs(s.ballVy) * 0.75;
        }

        if (s.ballX - r < 12) {
          s.ballX = 12 + r;
          s.ballVx = Math.abs(s.ballVx) * 0.75;
        }

        const inGoalMouth = s.ballY >= 78 && s.ballY <= 162;
        if (!inGoalMouth && s.ballX + r > 294) {
          s.ballX = 294 - r;
          s.ballVx = -Math.abs(s.ballVx) * 0.75;
        } else if (inGoalMouth && s.ballX >= 294) {
          s.ballX = Math.min(304, s.ballX);
          s.ballVx = 0;
          s.ballVy = 0;
          triggerMiniGoal();
        }
      }

      syncDomTransforms();
      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(rafId);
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
      setControl(key, true);
    },
    onPointerUp: () => setControl(key, false),
    onPointerLeave: () => setControl(key, false),
    onPointerCancel: () => setControl(key, false),
  });

  const leftActive = telemetry.leftPwm !== 0;
  const rightActive = telemetry.rightPwm !== 0;
  const accentStroke = telemetry.turboActive ? '#FFB300' : '#00E676';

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
      className="relative w-full border-b border-[#00E676]/20 bg-[#0B0F19] py-20 sm:py-28 focus:outline-none"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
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

        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-center">
          {/* Left: Smartphone Controller Preview (flat at rest, tilts dynamically toward pointer on hover) */}
          <motion.div
            initial={{ opacity: 0, x: -18 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ duration: 0.45, ease: 'easeOut' }}
            className="lg:col-span-7 flex flex-col items-center"
          >
            <div className="w-full max-w-[560px]">
              <HudTiltCard
                as="div"
                className="relative w-full border-2 border-[#00E676]/45 bg-[#090D16] p-3 sm:p-4 shadow-[0_24px_60px_rgba(0,0,0,0.65)] hud-chamfer"
              >
                {/* Landscape Phone Status Bar */}
                <div className="flex items-center justify-between border-b border-[#00E676]/20 pb-2.5 mb-3 font-mono-hud text-[10px] sm:text-xs">
                  <div className="flex items-center gap-2 text-[#00E676]">
                    <Wifi className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>ARENA-WIFI // ESP32-ESP8266</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-[#94A3B8] hidden sm:inline">NO APP INSTALL</span>
                    <span className="bg-[#00E676]/15 border border-[#00E676]/40 px-2 py-0.5 text-[#00E676]">
                      WEBPAGE LIVE
                    </span>
                  </div>
                </div>

                {/* Landscape Gamepad Surface */}
                <div className="pitch-grid-bg border border-white/10 bg-[#0B0F19]/90 p-3 sm:p-5 grid grid-cols-12 gap-3 items-center touch-none select-none">
                  {/* Left-Thumb: FWD / REV Drive Pad */}
                  <div className="col-span-4 flex flex-col items-center gap-2.5">
                    <span className="font-mono-hud text-[10px] tracking-[0.18em] text-[#94A3B8]">
                      DRIVE PAD
                    </span>
                    <button
                      type="button"
                      aria-label="Drive Forward"
                      aria-pressed={activeControls.FWD}
                      {...makePointerProps('FWD')}
                      className={`hud-chamfer-sm w-full max-w-[116px] py-3 sm:py-4 flex flex-col items-center justify-center gap-1 border transition-transform active:scale-95 cursor-pointer select-none touch-none ${
                        activeControls.FWD
                          ? 'bg-[#00E676] text-[#0B0F19] border-[#00E676] shadow-[0_0_20px_rgba(0,230,118,0.55)]'
                          : 'bg-[#111827] text-[#F8FAFC] border-[#00E676]/35 hover:border-[#00E676]'
                      }`}
                    >
                      <ArrowUp className="h-5 w-5 stroke-[2.5]" aria-hidden="true" />
                      <span className="font-mono-hud text-xs font-bold tracking-wider">FWD</span>
                    </button>

                    <button
                      type="button"
                      aria-label="Drive Reverse"
                      aria-pressed={activeControls.REV}
                      {...makePointerProps('REV')}
                      className={`hud-chamfer-sm w-full max-w-[116px] py-3 sm:py-4 flex flex-col items-center justify-center gap-1 border transition-transform active:scale-95 cursor-pointer select-none touch-none ${
                        activeControls.REV
                          ? 'bg-[#FF1744] text-[#F8FAFC] border-[#FF1744] shadow-[0_0_20px_rgba(255,23,68,0.5)]'
                          : 'bg-[#111827] text-[#F8FAFC] border-[#00E676]/35 hover:border-[#FF1744]/80'
                      }`}
                    >
                      <ArrowDown className="h-5 w-5 stroke-[2.5]" aria-hidden="true" />
                      <span className="font-mono-hud text-xs font-bold tracking-wider">REV</span>
                    </button>
                  </div>

                  {/* Center: BOOST (100% PWM) + Live Mini HUD */}
                  <div className="col-span-4 flex flex-col items-center justify-center gap-2.5">
                    <div className="flex items-center gap-1.5 font-mono-hud text-[10px] text-[#94A3B8]">
                      <Gamepad2 className="h-3.5 w-3.5 text-[#00E676]" aria-hidden="true" />
                      <span className="hidden xs:inline">4WD-BOT</span>
                    </div>

                    <button
                      type="button"
                      aria-label="Boost 100% PWM"
                      aria-pressed={activeControls.TURBO}
                      {...makePointerProps('TURBO')}
                      className={`hud-chamfer-sm w-full max-w-[124px] py-3 sm:py-4 px-2 flex flex-col items-center justify-center gap-1 border transition-transform active:scale-95 cursor-pointer select-none touch-none ${
                        activeControls.TURBO
                          ? 'bg-[#FFB300] text-[#0B0F19] border-[#FFB300] shadow-[0_0_24px_rgba(255,179,0,0.75)]'
                          : 'bg-[#111827] text-[#FFB300] border-[#FFB300]/55 hover:border-[#FFB300]'
                      }`}
                    >
                      <Flame className="h-5 w-5 stroke-[2.4]" aria-hidden="true" />
                      <span className="font-display text-xs sm:text-sm font-bold italic tracking-wider">
                        BOOST
                      </span>
                      <span className="font-mono-hud text-[9px] tracking-wider opacity-90">
                        100% PWM
                      </span>
                    </button>

                    <div className="w-full border border-white/10 bg-[#111827] px-2 py-1.5 text-center font-mono-hud text-[9px] sm:text-[10px] tracking-wider text-[#94A3B8] truncate">
                      {goalFlash ? 'GOAL SCORED!' : telemetry.driveState}
                    </div>
                  </div>

                  {/* Right-Thumb: LEFT / RIGHT Steer Pad */}
                  <div className="col-span-4 flex flex-col items-center gap-2.5">
                    <span className="font-mono-hud text-[10px] tracking-[0.18em] text-[#94A3B8]">
                      STEER PAD
                    </span>
                    <div className="grid grid-cols-2 gap-2 w-full">
                      <button
                        type="button"
                        aria-label="Steer Left"
                        aria-pressed={activeControls.LEFT}
                        {...makePointerProps('LEFT')}
                        className={`hud-chamfer-sm py-5 sm:py-7 flex flex-col items-center justify-center gap-1 border transition-transform active:scale-95 cursor-pointer select-none touch-none ${
                          activeControls.LEFT
                            ? 'bg-[#00E676] text-[#0B0F19] border-[#00E676] shadow-[0_0_20px_rgba(0,230,118,0.55)]'
                            : 'bg-[#111827] text-[#F8FAFC] border-[#00E676]/35 hover:border-[#00E676]'
                        }`}
                      >
                        <ArrowLeft className="h-5 w-5 stroke-[2.5]" aria-hidden="true" />
                        <span className="font-mono-hud text-[11px] font-bold">LEFT</span>
                      </button>

                      <button
                        type="button"
                        aria-label="Steer Right"
                        aria-pressed={activeControls.RIGHT}
                        {...makePointerProps('RIGHT')}
                        className={`hud-chamfer-sm py-5 sm:py-7 flex flex-col items-center justify-center gap-1 border transition-transform active:scale-95 cursor-pointer select-none touch-none ${
                          activeControls.RIGHT
                            ? 'bg-[#00E676] text-[#0B0F19] border-[#00E676] shadow-[0_0_20px_rgba(0,230,118,0.55)]'
                            : 'bg-[#111827] text-[#F8FAFC] border-[#00E676]/35 hover:border-[#00E676]'
                        }`}
                      >
                        <ArrowRight className="h-5 w-5 stroke-[2.5]" aria-hidden="true" />
                        <span className="font-mono-hud text-[11px] font-bold">RIGHT</span>
                      </button>
                    </div>
                  </div>
                </div>

                {/* Keyboard Shortcut Bar */}
                <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2 px-1 font-mono-hud text-[10px]">
                  <span
                    className={`inline-flex items-center gap-1.5 transition-colors ${
                      isKeyboardEngaged ? 'text-[#00E676]' : 'text-[#94A3B8]'
                    }`}
                  >
                    <Keyboard className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>
                      {isKeyboardEngaged
                        ? 'KEYBOARD LINKED: WASD / ARROWS + SPACE (BOOST)'
                        : 'HOLD BUTTONS OR HOVER/FOCUS FOR WASD / ARROWS + SPACE'}
                    </span>
                  </span>
                  <span className="text-[#94A3B8]">BASE 180 • BOOST 255</span>
                </div>
              </HudTiltCard>
            </div>
          </motion.div>

          {/* Right: Playable 320x240 Dark-Glass Test Pitch + Live PWM Telemetry */}
          <motion.div
            initial={{ opacity: 0, x: 18 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ duration: 0.45, ease: 'easeOut' }}
            className="lg:col-span-5"
          >
            <HudTiltCard as="div" className="hud-chamfer hud-brackets pitch-grid-bg p-5 sm:p-6">
              <div className="flex items-center justify-between border-b border-[#00E676]/25 pb-3">
                <div>
                  <span className="font-mono-hud text-[10px] tracking-[0.2em] text-[#00E676] block">
                    TEST PITCH // U-HOLDER PHYSICS
                  </span>
                  <h3 className="font-display text-xl font-bold italic uppercase text-[#F8FAFC]">
                    MINI-ARENA DRIVE RIG
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={resetMiniPitch}
                  title="Reset Bot & Ball"
                  className="font-mono-hud text-[10px] px-2.5 py-1 border border-[#00E676]/35 bg-[#0B0F19] text-[#94A3B8] hover:text-[#00E676] hover:border-[#00E676] transition-colors inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <RotateCcw className="h-3 w-3" aria-hidden="true" />
                  RESET
                </button>
              </div>

              {/* 320px x 240px Top-Down Dark-Glass Test Pitch */}
              <div className="my-4 flex flex-col items-center">
                <div className="relative w-full max-w-[320px] aspect-[4/3] border border-[#00E676]/30 bg-[#070B14] overflow-hidden">
                  {/* Clean Green Goal Flash Overlay */}
                  <div
                    aria-hidden="true"
                    className={`pointer-events-none absolute inset-0 z-10 flex items-center justify-center bg-[#00E676]/20 transition-opacity duration-200 ${
                      goalFlash ? 'opacity-100' : 'opacity-0'
                    }`}
                  >
                    <span className="font-display text-2xl font-bold italic uppercase tracking-widest text-[#00E676] bg-[#0B0F19]/90 border border-[#00E676] px-4 py-1.5">
                      GOAL!
                    </span>
                  </div>

                  <svg
                    viewBox="0 0 320 240"
                    className="h-full w-full block"
                    role="img"
                    aria-label="Top-down dark-glass 320 by 240 test pitch with drivable 4WD robot, U-shaped ball holder, match ball, and target goal"
                  >
                    {/* Pitch Touchlines */}
                    <rect
                      x="12"
                      y="14"
                      width="282"
                      height="212"
                      fill="none"
                      stroke="#00E676"
                      strokeOpacity="0.22"
                      strokeWidth="1"
                    />
                    <line
                      x1="153"
                      y1="14"
                      x2="153"
                      y2="226"
                      stroke="#00E676"
                      strokeOpacity="0.16"
                      strokeWidth="1"
                    />
                    <circle
                      cx="153"
                      cy="120"
                      r="28"
                      fill="none"
                      stroke="#00E676"
                      strokeOpacity="0.18"
                      strokeWidth="1"
                    />
                    {/* Right Penalty Box */}
                    <rect
                      x="246"
                      y="58"
                      width="48"
                      height="124"
                      fill="none"
                      stroke="#00E676"
                      strokeOpacity="0.18"
                      strokeWidth="1"
                    />

                    {/* Glowing Target Goal on Right Edge (Tappable to shoot) */}
                    <g
                      onClick={flickBallToGoal}
                      className="cursor-pointer"
                      role="button"
                      tabIndex={0}
                      aria-label="Target Goal - click or tap to flick ball into net"
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                          e.preventDefault();
                          flickBallToGoal();
                        }
                      }}
                    >
                      <rect
                        x="294"
                        y="78"
                        width="20"
                        height="84"
                        fill={goalFlash ? 'rgba(0, 230, 118, 0.4)' : 'rgba(0, 230, 118, 0.12)'}
                        stroke="#00E676"
                        strokeWidth="1.5"
                      />
                      <text
                        x="304"
                        y="120"
                        textAnchor="middle"
                        dominantBaseline="middle"
                        transform="rotate(90 304 120)"
                        fill="#00E676"
                        fontSize="7"
                        fontWeight="bold"
                        fontFamily="JetBrains Mono, monospace"
                      >
                        GOAL
                      </text>
                    </g>

                    {/* Match Ball */}
                    <g ref={ballGroupRef} transform={`translate(${INITIAL_BALL.x}, ${INITIAL_BALL.y})`}>
                      <circle cx="0" cy="0" r="13" fill="rgba(0, 230, 118, 0.22)" />
                      <circle
                        cx="0"
                        cy="0"
                        r="7"
                        fill="#FFFFFF"
                        stroke="#00E676"
                        strokeWidth="1.5"
                      />
                    </g>

                    {/* Drivable Top-Down 4WD Bot (Local frame: +x is forward) */}
                    <g
                      ref={botGroupRef}
                      transform={`translate(${INITIAL_BOT.x}, ${INITIAL_BOT.y}) rotate(0)`}
                    >
                      {/* Rear Amber Thruster Flames on BOOST */}
                      {telemetry.turboActive && (
                        <g>
                          <motion.polygon
                            points="-18,-8 -18,-2 -34,-5"
                            fill="#FFB300"
                            style={{ transformOrigin: '-18px -5px' }}
                            animate={{ scaleX: [0.7, 1.3, 0.8], opacity: [0.85, 1, 0.75] }}
                            transition={{ duration: 0.2, repeat: Infinity }}
                          />
                          <motion.polygon
                            points="-18,2 -18,8 -34,5"
                            fill="#FFB300"
                            style={{ transformOrigin: '-18px 5px' }}
                            animate={{ scaleX: [0.8, 1.3, 0.7], opacity: [0.75, 1, 0.85] }}
                            transition={{ duration: 0.2, repeat: Infinity }}
                          />
                        </g>
                      )}

                      {/* 4 Independent TT Wheels with Animated Treads */}
                      {/* FL Wheel */}
                      <rect
                        x="5"
                        y="-16"
                        width="12"
                        height="5.5"
                        rx="1.5"
                        fill="#111827"
                        stroke={leftActive ? accentStroke : '#475569'}
                        strokeWidth="1.2"
                      />
                      <line
                        ref={flTreadRef}
                        x1="6"
                        y1="-13.25"
                        x2="16"
                        y2="-13.25"
                        stroke={leftActive ? accentStroke : '#64748B'}
                        strokeWidth="3.5"
                        strokeDasharray="2 3"
                      />
                      {/* RL Wheel */}
                      <rect
                        x="-14"
                        y="-16"
                        width="12"
                        height="5.5"
                        rx="1.5"
                        fill="#111827"
                        stroke={leftActive ? accentStroke : '#475569'}
                        strokeWidth="1.2"
                      />
                      <line
                        ref={rlTreadRef}
                        x1="-13"
                        y1="-13.25"
                        x2="-3"
                        y2="-13.25"
                        stroke={leftActive ? accentStroke : '#64748B'}
                        strokeWidth="3.5"
                        strokeDasharray="2 3"
                      />
                      {/* FR Wheel */}
                      <rect
                        x="5"
                        y="10.5"
                        width="12"
                        height="5.5"
                        rx="1.5"
                        fill="#111827"
                        stroke={rightActive ? accentStroke : '#475569'}
                        strokeWidth="1.2"
                      />
                      <line
                        ref={frTreadRef}
                        x1="6"
                        y1="13.25"
                        x2="16"
                        y2="13.25"
                        stroke={rightActive ? accentStroke : '#64748B'}
                        strokeWidth="3.5"
                        strokeDasharray="2 3"
                      />
                      {/* RR Wheel */}
                      <rect
                        x="-14"
                        y="10.5"
                        width="12"
                        height="5.5"
                        rx="1.5"
                        fill="#111827"
                        stroke={rightActive ? accentStroke : '#475569'}
                        strokeWidth="1.2"
                      />
                      <line
                        ref={rrTreadRef}
                        x1="-13"
                        y1="13.25"
                        x2="-3"
                        y2="13.25"
                        stroke={rightActive ? accentStroke : '#64748B'}
                        strokeWidth="3.5"
                        strokeDasharray="2 3"
                      />

                      {/* Clear 4WD Chassis Body */}
                      <rect
                        x="-17"
                        y="-11"
                        width="34"
                        height="22"
                        rx="3"
                        fill="rgba(17, 24, 39, 0.92)"
                        stroke={accentStroke}
                        strokeWidth="1.5"
                      />

                      {/* ESP32 + L298N Core Indicator + Pulsing LED */}
                      <rect
                        x="-10"
                        y="-6"
                        width="16"
                        height="12"
                        rx="1.5"
                        fill="#0B0F19"
                        stroke="#00E676"
                        strokeOpacity="0.6"
                        strokeWidth="1"
                      />
                      <circle
                        cx="-2"
                        cy="0"
                        r="2.2"
                        fill={telemetry.turboActive ? '#FFB300' : '#00E676'}
                      />

                      {/* Front U-Shaped Ball Holder (+x nose) */}
                      <path
                        d="M 17 -10 L 27 -10 M 17 10 L 27 10 M 17 -10 L 17 10"
                        fill="none"
                        stroke="#FFB300"
                        strokeWidth="2.2"
                        strokeLinecap="round"
                      />
                    </g>
                  </svg>
                </div>

                <p className="mt-2 font-mono-hud text-[10px] text-[#94A3B8] text-center">
                  DRIVE INTO BALL TO CRADLE IN U-HOLDER • PRESS BOOST (OR TAP GOAL) TO SHOOT
                </p>
              </div>

              {/* Live Dual PWM Telemetry Bars & Readouts */}
              <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                <div className="border border-[#00E676]/25 bg-[#0B0F19] px-3.5 py-2.5">
                  <div className="flex items-center justify-between">
                    <span className="font-mono-hud text-[10px] tracking-[0.16em] text-[#94A3B8]">
                      LEFT CH-A PWM
                    </span>
                    <span className="font-mono-hud text-[10px] text-[#94A3B8]">
                      {telemetry.leftPwm < 0 ? 'REV' : telemetry.leftPwm > 0 ? 'FWD' : 'IDLE'}
                    </span>
                  </div>
                  <div
                    className={`mt-1 font-mono-hud text-lg font-bold ${
                      telemetry.leftPwm !== 0
                        ? telemetry.turboActive
                          ? 'text-[#FFB300]'
                          : telemetry.leftPwm < 0
                            ? 'text-[#FF1744]'
                            : 'text-[#00E676]'
                        : 'text-[#F8FAFC]'
                    }`}
                  >
                    {formatPwm(telemetry.leftPwm)}{' '}
                    <span className="text-xs text-[#94A3B8]">/ 255</span>
                  </div>
                  <div className="mt-2 h-1.5 w-full overflow-hidden bg-[#1E293B]">
                    <motion.div
                      className={`h-full w-full ${getBarColor(telemetry.leftPwm)}`}
                      style={{ transformOrigin: 'left' }}
                      initial={false}
                      animate={{ scaleX: Math.abs(telemetry.leftPwm) / 255 }}
                      transition={{ type: 'spring', stiffness: 320, damping: 28 }}
                    />
                  </div>
                </div>

                <div className="border border-[#00E676]/25 bg-[#0B0F19] px-3.5 py-2.5">
                  <div className="flex items-center justify-between">
                    <span className="font-mono-hud text-[10px] tracking-[0.16em] text-[#94A3B8]">
                      RIGHT CH-B PWM
                    </span>
                    <span className="font-mono-hud text-[10px] text-[#94A3B8]">
                      {telemetry.rightPwm < 0 ? 'REV' : telemetry.rightPwm > 0 ? 'FWD' : 'IDLE'}
                    </span>
                  </div>
                  <div
                    className={`mt-1 font-mono-hud text-lg font-bold ${
                      telemetry.rightPwm !== 0
                        ? telemetry.turboActive
                          ? 'text-[#FFB300]'
                          : telemetry.rightPwm < 0
                            ? 'text-[#FF1744]'
                            : 'text-[#00E676]'
                        : 'text-[#F8FAFC]'
                    }`}
                  >
                    {formatPwm(telemetry.rightPwm)}{' '}
                    <span className="text-xs text-[#94A3B8]">/ 255</span>
                  </div>
                  <div className="mt-2 h-1.5 w-full overflow-hidden bg-[#1E293B]">
                    <motion.div
                      className={`h-full w-full ${getBarColor(telemetry.rightPwm)}`}
                      style={{ transformOrigin: 'left' }}
                      initial={false}
                      animate={{ scaleX: Math.abs(telemetry.rightPwm) / 255 }}
                      transition={{ type: 'spring', stiffness: 320, damping: 28 }}
                    />
                  </div>
                </div>

                <div className="sm:col-span-2 border border-[#FFB300]/30 bg-[#0B0F19] px-3.5 py-2.5 flex items-center justify-between gap-2">
                  <span className="font-mono-hud text-[10px] tracking-[0.16em] text-[#94A3B8]">
                    TELEMETRY
                  </span>
                  <span
                    className={`inline-flex items-center gap-2 font-mono-hud text-xs font-bold tracking-wider ${
                      goalFlash
                        ? 'text-[#00E676]'
                        : telemetry.turboActive
                          ? 'text-[#FFB300]'
                          : telemetry.driveState !== 'READY TO TEST DRIVE'
                            ? 'text-[#00E676]'
                            : 'text-[#94A3B8]'
                    }`}
                  >
                    {!goalFlash && telemetry.driveState === 'READY TO TEST DRIVE' && (
                      <motion.span
                        aria-hidden="true"
                        animate={{ opacity: [0.35, 1, 0.35] }}
                        transition={{ duration: 2.2, repeat: Infinity, ease: 'easeInOut' }}
                        className="h-2 w-2 rounded-full bg-[#00E676]"
                      />
                    )}
                    {goalFlash ? 'GOAL SCORED • RESETTING...' : telemetry.driveState}
                  </span>
                </div>
              </div>
            </HudTiltCard>
          </motion.div>
        </div>

        {/* 4-Step Control Flow Strip */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: 0.4, delay: 0.1, ease: 'easeOut' }}
          className="mt-10"
        >
          <HudTiltCard as="div" className="hud-chamfer hud-brackets p-5">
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
          </HudTiltCard>
        </motion.div>
      </div>
    </section>
  );
}
