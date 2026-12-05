import { useMemo, useState } from 'react';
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
  Wifi,
} from 'lucide-react';
import { motion } from 'framer-motion';

type ControlKey = 'FWD' | 'REV' | 'LEFT' | 'RIGHT' | 'TURBO';

interface TelemetryOutput {
  leftPwm: number;
  rightPwm: number;
  driveState: string;
  turboActive: boolean;
}

function computeTelemetry(active: Record<ControlKey, boolean>): TelemetryOutput {
  const turboActive = active.TURBO;
  const maxPwm = turboActive ? 255 : 185;
  const spinPwm = turboActive ? 240 : 165;

  const fwd = active.FWD && !active.REV;
  const rev = active.REV && !active.FWD;
  const left = active.LEFT && !active.RIGHT;
  const right = active.RIGHT && !active.LEFT;

  if (fwd && left) {
    return {
      leftPwm: Math.round(maxPwm * 0.45),
      rightPwm: maxPwm,
      driveState: turboActive ? 'TURBO_ARC_LEFT' : 'ARC_VECTOR_LEFT',
      turboActive,
    };
  }
  if (fwd && right) {
    return {
      leftPwm: maxPwm,
      rightPwm: Math.round(maxPwm * 0.45),
      driveState: turboActive ? 'TURBO_ARC_RIGHT' : 'ARC_VECTOR_RIGHT',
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
      driveState: turboActive ? 'TURBO_OVERDRIVE' : 'FORWARD_THRUST',
      turboActive,
    };
  }
  if (rev) {
    return {
      leftPwm: -Math.round(maxPwm * 0.92),
      rightPwm: -Math.round(maxPwm * 0.92),
      driveState: turboActive ? 'BOOST_REVERSE' : 'REVERSE_DRIVE',
      turboActive,
    };
  }
  if (left) {
    return {
      leftPwm: -spinPwm,
      rightPwm: spinPwm,
      driveState: turboActive ? 'TURBO_SPIN_CCW' : 'PIVOT_LEFT_CCW',
      turboActive,
    };
  }
  if (right) {
    return {
      leftPwm: spinPwm,
      rightPwm: -spinPwm,
      driveState: turboActive ? 'TURBO_SPIN_CW' : 'PIVOT_RIGHT_CW',
      turboActive,
    };
  }
  if (turboActive) {
    return {
      leftPwm: 0,
      rightPwm: 0,
      driveState: 'BOOST_ARMED',
      turboActive: true,
    };
  }
  return {
    leftPwm: 0,
    rightPwm: 0,
    driveState: 'IDLE_STANDBY',
    turboActive: false,
  };
}

function formatPwm(val: number): string {
  const sign = val > 0 ? '+' : val < 0 ? '-' : ' ';
  return `${sign}${String(Math.abs(val)).padStart(3, '0')}`;
}

export function ControllerRig() {
  const [activeControls, setActiveControls] = useState<Record<ControlKey, boolean>>({
    FWD: false,
    REV: false,
    LEFT: false,
    RIGHT: false,
    TURBO: false,
  });

  const telemetry = useMemo(() => computeTelemetry(activeControls), [activeControls]);

  const setControl = (key: ControlKey, isPressed: boolean) => {
    setActiveControls((prev) => {
      if (prev[key] === isPressed) return prev;
      return { ...prev, [key]: isPressed };
    });
  };

  const makePointerProps = (key: ControlKey) => ({
    onPointerDown: (e: React.PointerEvent) => {
      e.preventDefault();
      setControl(key, true);
    },
    onPointerUp: () => setControl(key, false),
    onPointerLeave: () => setControl(key, false),
    onPointerCancel: () => setControl(key, false),
    onKeyDown: (e: React.KeyboardEvent) => {
      if (e.key === ' ' || e.key === 'Enter') {
        e.preventDefault();
        setControl(key, true);
      }
    },
    onKeyUp: (e: React.KeyboardEvent) => {
      if (e.key === ' ' || e.key === 'Enter') {
        e.preventDefault();
        setControl(key, false);
      }
    },
  });

  const leftActive = telemetry.leftPwm !== 0;
  const rightActive = telemetry.rightPwm !== 0;
  const accentStroke = telemetry.turboActive ? '#FFB300' : '#00E676';

  return (
    <section
      id="controller-rig"
      aria-labelledby="rig-heading"
      className="relative w-full border-b border-[#00E676]/20 bg-[#0B0F19] py-14 sm:py-20"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: 0.4, ease: 'easeOut' }}
          className="mb-10 flex flex-col gap-3 md:flex-row md:items-end md:justify-between"
        >
          <div>
            <p className="font-mono-hud text-xs font-semibold uppercase tracking-[0.22em] text-[#00E676]">
              [ HARDWARE LINK // ESP32/ESP8266 BROWSER CONTROL ]
            </p>
            <h2
              id="rig-heading"
              className="mt-1.5 font-display text-3xl sm:text-4xl lg:text-5xl font-bold italic uppercase tracking-tight text-[#F8FAFC]"
            >
              INSTANT BROWSER-TO-CHASSIS CONTROL
            </h2>
          </div>
          <div className="flex flex-col items-start md:items-end gap-2">
            <span className="font-mono-hud text-xs font-bold tracking-wider text-[#FFB300] border border-[#FFB300]/45 bg-[#111827] px-3.5 py-1.5 hud-chamfer-sm inline-flex items-center gap-2">
              <Bot className="h-4 w-4 shrink-0" aria-hidden="true" />
              6 IDENTICAL BOTS (4 ACTIVE + 2 BACKUPS)
            </span>
            <p className="font-mono-hud text-[11px] text-[#94A3B8]">
              2 ACTIVE FOR 1V1 • 4 ACTIVE FOR 2V2 • ZERO APP INSTALL
            </p>
          </div>
        </motion.div>

        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-center">
          {/* Left: Tilted Landscape Smartphone Controller Preview */}
          <motion.div
            initial={{ opacity: 0, x: -18 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ duration: 0.45, ease: 'easeOut' }}
            className="lg:col-span-7 flex flex-col items-center"
          >
            <div className="w-full max-w-[560px] perspective-[1100px]">
              {/* Tilted Landscape Phone Frame */}
              <motion.div
                whileHover={{ rotateX: 4, rotateY: -2 }}
                transition={{ type: 'spring', stiffness: 260, damping: 24 }}
                style={{ transformStyle: 'preserve-3d' }}
                className="relative w-full border-2 border-[#00E676]/45 bg-[#090D16] p-3 sm:p-4 shadow-[0_24px_60px_rgba(0,0,0,0.65)] hud-chamfer [transform:rotateX(6deg)_rotateZ(-1deg)]"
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
                  {/* Left Side: FWD / REV Throttle Pad */}
                  <div className="col-span-4 flex flex-col items-center gap-2.5">
                    <span className="font-mono-hud text-[10px] tracking-[0.18em] text-[#94A3B8]">
                      THROTTLE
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

                  {/* Center: TURBO + Live Mini HUD */}
                  <div className="col-span-4 flex flex-col items-center justify-center gap-3">
                    <div className="flex items-center gap-1.5 font-mono-hud text-[10px] text-[#94A3B8]">
                      <Gamepad2 className="h-3.5 w-3.5 text-[#00E676]" aria-hidden="true" />
                      <span className="hidden xs:inline">4WD-BOT</span>
                    </div>

                    <button
                      type="button"
                      aria-label="Turbo Boost"
                      aria-pressed={activeControls.TURBO}
                      {...makePointerProps('TURBO')}
                      className={`hud-chamfer-sm w-full max-w-[116px] py-3.5 sm:py-5 px-2 flex flex-col items-center justify-center gap-1.5 border transition-transform active:scale-95 cursor-pointer select-none touch-none ${
                        activeControls.TURBO
                          ? 'bg-[#FFB300] text-[#0B0F19] border-[#FFB300] shadow-[0_0_24px_rgba(255,179,0,0.65)]'
                          : 'bg-[#111827] text-[#FFB300] border-[#FFB300]/50 hover:border-[#FFB300]'
                      }`}
                    >
                      <Flame className="h-5 w-5 stroke-[2.4]" aria-hidden="true" />
                      <span className="font-display text-xs sm:text-sm font-bold italic tracking-wider">
                        TURBO
                      </span>
                    </button>

                    <div className="w-full border border-white/10 bg-[#111827] px-2 py-1.5 text-center font-mono-hud text-[9px] sm:text-[10px] tracking-wider text-[#94A3B8] truncate">
                      {telemetry.driveState}
                    </div>
                  </div>

                  {/* Right Side: LEFT / RIGHT Steering Pad */}
                  <div className="col-span-4 flex flex-col items-center gap-2.5">
                    <span className="font-mono-hud text-[10px] tracking-[0.18em] text-[#94A3B8]">
                      STEER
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
              </motion.div>
            </div>
          </motion.div>

          {/* Right: Top-Down 4WD Robot Wireframe Schematic + Live Telemetry Readouts */}
          <motion.div
            initial={{ opacity: 0, x: 18 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ duration: 0.45, ease: 'easeOut' }}
            className="lg:col-span-5"
          >
            <div className="hud-chamfer hud-brackets pitch-grid-bg p-5 sm:p-6">
              <div className="flex items-center justify-between border-b border-[#00E676]/25 pb-3">
                <div>
                  <span className="font-mono-hud text-[10px] tracking-[0.2em] text-[#00E676] block">
                    CLEAR 4WD CHASSIS // TOP-DOWN
                  </span>
                  <h3 className="font-display text-xl font-bold italic uppercase text-[#F8FAFC]">
                    ORGANISER 4WD BOT
                  </h3>
                </div>
                <span
                  className={`font-mono-hud text-[11px] px-2.5 py-1 border hud-chamfer-sm ${
                    telemetry.turboActive
                      ? 'border-[#FFB300] bg-[#FFB300]/15 text-[#FFB300]'
                      : 'border-[#00E676]/40 bg-[#0B0F19] text-[#00E676]'
                  }`}
                >
                  {telemetry.turboActive ? 'BOOST ON' : '6-BOT FLEET'}
                </span>
              </div>

              {/* Inline SVG Top-Down 4WD Robot Schematic */}
              <div className="my-4 flex items-center justify-center">
                <svg
                  viewBox="0 0 300 265"
                  className="w-full max-w-[285px] h-auto"
                  role="img"
                  aria-label="Top-down clear 4WD robot wireframe schematic with front U-shaped ball holder, 4 yellow TT gear motors, protective bumper, and ESP32/ESP8266 Wi-Fi board"
                >
                  {/* Outer Protective Bumper Shell */}
                  <path
                    d="M 76 62 L 64 78 L 64 202 L 82 222 L 218 222 L 236 202 L 236 78 L 224 62"
                    fill="none"
                    stroke="#94A3B8"
                    strokeOpacity="0.65"
                    strokeWidth="3.5"
                    strokeLinejoin="round"
                  />
                  <text
                    x="150"
                    y="236"
                    textAnchor="middle"
                    fill="#94A3B8"
                    fontSize="8"
                    fontFamily="JetBrains Mono, monospace"
                  >
                    PROTECTIVE BUMPER
                  </text>

                  {/* Front U-Shaped Ball Holder (Dribbling / Shooting Cradle) */}
                  <path
                    d="M 102 18 L 102 58 L 198 58 L 198 18 L 184 18 L 184 46 L 116 46 L 116 18 Z"
                    fill={telemetry.driveState !== 'IDLE_STANDBY' ? 'rgba(0,230,118,0.22)' : '#111827'}
                    stroke={telemetry.turboActive ? '#FFB300' : '#00E676'}
                    strokeWidth="2"
                    strokeLinejoin="round"
                  />
                  {/* Ball Target Circle inside U-Holder */}
                  <circle
                    cx="150"
                    cy="27"
                    r="11"
                    fill="rgba(255, 179, 0, 0.12)"
                    stroke="#FFB300"
                    strokeWidth="1.2"
                    strokeDasharray="3 2"
                  />
                  <text
                    x="150"
                    y="55"
                    textAnchor="middle"
                    fill="#00E676"
                    fontSize="7"
                    fontWeight="bold"
                    fontFamily="JetBrains Mono, monospace"
                  >
                    U-SHAPED BALL HOLDER
                  </text>

                  {/* Clear 4WD Acrylic Chassis Frame */}
                  <polygon
                    points="94,58 206,58 214,72 214,198 202,212 98,212 86,198 86,72"
                    fill="rgba(148, 163, 184, 0.08)"
                    stroke={accentStroke}
                    strokeWidth="2"
                  />

                  {/* 4 Yellow TT Gear Motors (Mounted Inside Wheels) */}
                  {/* Front-Left TT Motor */}
                  <rect
                    x="66"
                    y="82"
                    width="34"
                    height="18"
                    rx="2"
                    fill="#FACC15"
                    fillOpacity="0.9"
                    stroke="#FFB300"
                    strokeWidth="1.2"
                  />
                  {/* Rear-Left TT Motor */}
                  <rect
                    x="66"
                    y="166"
                    width="34"
                    height="18"
                    rx="2"
                    fill="#FACC15"
                    fillOpacity="0.9"
                    stroke="#FFB300"
                    strokeWidth="1.2"
                  />
                  {/* Front-Right TT Motor */}
                  <rect
                    x="200"
                    y="82"
                    width="34"
                    height="18"
                    rx="2"
                    fill="#FACC15"
                    fillOpacity="0.9"
                    stroke="#FFB300"
                    strokeWidth="1.2"
                  />
                  {/* Rear-Right TT Motor */}
                  <rect
                    x="200"
                    y="166"
                    width="34"
                    height="18"
                    rx="2"
                    fill="#FACC15"
                    fillOpacity="0.9"
                    stroke="#FFB300"
                    strokeWidth="1.2"
                  />
                  <text
                    x="150"
                    y="75"
                    textAnchor="middle"
                    fill="#FACC15"
                    fontSize="7.5"
                    fontWeight="bold"
                    fontFamily="JetBrains Mono, monospace"
                  >
                    4 × YELLOW TT GEAR MOTORS
                  </text>

                  {/* 4WD Wheels - Left Channel A */}
                  <rect
                    x="38"
                    y="68"
                    width="24"
                    height="46"
                    rx="3"
                    fill={leftActive ? 'rgba(0, 230, 118, 0.28)' : '#111827'}
                    stroke={leftActive ? accentStroke : '#475569'}
                    strokeWidth="2"
                  />
                  <rect
                    x="38"
                    y="152"
                    width="24"
                    height="46"
                    rx="3"
                    fill={leftActive ? 'rgba(0, 230, 118, 0.28)' : '#111827'}
                    stroke={leftActive ? accentStroke : '#475569'}
                    strokeWidth="2"
                  />

                  {/* 4WD Wheels - Right Channel B */}
                  <rect
                    x="238"
                    y="68"
                    width="24"
                    height="46"
                    rx="3"
                    fill={rightActive ? 'rgba(0, 230, 118, 0.28)' : '#111827'}
                    stroke={rightActive ? accentStroke : '#475569'}
                    strokeWidth="2"
                  />
                  <rect
                    x="238"
                    y="152"
                    width="24"
                    height="46"
                    rx="3"
                    fill={rightActive ? 'rgba(0, 230, 118, 0.28)' : '#111827'}
                    stroke={rightActive ? accentStroke : '#475569'}
                    strokeWidth="2"
                  />

                  {/* ESP32 / ESP8266 Wi-Fi Control Board + Motor Driver */}
                  <rect
                    x="108"
                    y="102"
                    width="84"
                    height="66"
                    rx="3"
                    fill="#111827"
                    stroke={accentStroke}
                    strokeWidth="1.5"
                    strokeDasharray="4 3"
                  />
                  {/* Wi-Fi Antenna Trace */}
                  <path
                    d="M 142 112 Q 150 105 158 112"
                    fill="none"
                    stroke="#00E676"
                    strokeWidth="1.5"
                  />
                  <text
                    x="150"
                    y="128"
                    textAnchor="middle"
                    fill={accentStroke}
                    fontSize="9.5"
                    fontWeight="bold"
                    fontFamily="JetBrains Mono, monospace"
                  >
                    ESP32 / ESP8266
                  </text>
                  <text
                    x="150"
                    y="142"
                    textAnchor="middle"
                    fill="#F8FAFC"
                    fontSize="7.5"
                    fontFamily="JetBrains Mono, monospace"
                  >
                    WI-FI CONTROL BOARD
                  </text>
                  <text
                    x="150"
                    y="156"
                    textAnchor="middle"
                    fill="#94A3B8"
                    fontSize="7"
                    fontFamily="JetBrains Mono, monospace"
                  >
                    + 4WD MOTOR DRIVER
                  </text>

                  {/* Rear Exhaust / Turbo Indicators */}
                  <rect
                    x="110"
                    y="212"
                    width="24"
                    height="7"
                    fill={telemetry.turboActive ? '#FFB300' : '#1E293B'}
                  />
                  <rect
                    x="166"
                    y="212"
                    width="24"
                    height="7"
                    fill={telemetry.turboActive ? '#FFB300' : '#1E293B'}
                  />
                </svg>
              </div>

              {/* Live Telemetry Readouts */}
              <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                <div className="border border-[#00E676]/25 bg-[#0B0F19] px-3.5 py-2.5">
                  <div className="font-mono-hud text-[10px] tracking-[0.16em] text-[#94A3B8]">
                    LEFT CH-A PWM
                  </div>
                  <div
                    className={`mt-1 font-mono-hud text-lg font-bold ${
                      telemetry.leftPwm !== 0 ? 'text-[#00E676]' : 'text-[#F8FAFC]'
                    }`}
                  >
                    {formatPwm(telemetry.leftPwm)} <span className="text-xs text-[#94A3B8]">/ 255</span>
                  </div>
                </div>

                <div className="border border-[#00E676]/25 bg-[#0B0F19] px-3.5 py-2.5">
                  <div className="font-mono-hud text-[10px] tracking-[0.16em] text-[#94A3B8]">
                    RIGHT CH-B PWM
                  </div>
                  <div
                    className={`mt-1 font-mono-hud text-lg font-bold ${
                      telemetry.rightPwm !== 0 ? 'text-[#00E676]' : 'text-[#F8FAFC]'
                    }`}
                  >
                    {formatPwm(telemetry.rightPwm)} <span className="text-xs text-[#94A3B8]">/ 255</span>
                  </div>
                </div>

                <div className="sm:col-span-2 border border-[#FFB300]/30 bg-[#0B0F19] px-3.5 py-2.5 flex items-center justify-between gap-2">
                  <span className="font-mono-hud text-[10px] tracking-[0.16em] text-[#94A3B8]">
                    DRIVE STATE
                  </span>
                  <span
                    className={`font-mono-hud text-xs sm:text-sm font-bold tracking-wider ${
                      telemetry.turboActive
                        ? 'text-[#FFB300]'
                        : telemetry.driveState !== 'IDLE_STANDBY'
                          ? 'text-[#00E676]'
                          : 'text-[#F8FAFC]'
                    }`}
                  >
                    {telemetry.driveState}
                  </span>
                </div>
              </div>
            </div>
          </motion.div>
        </div>

        {/* 4-Step Control Flow & Fleet Specs Strip */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: 0.4, delay: 0.1, ease: 'easeOut' }}
          className="mt-8 hud-chamfer hud-brackets p-5"
        >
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
        </motion.div>
      </div>
    </section>
  );
}
