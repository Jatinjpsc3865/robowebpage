import { useState } from 'react';
import { playUiTick } from '../utils/sfx';

type LayerId = 'L01' | 'L02' | 'L03' | 'L04';

interface HardwareLayer {
  id: LayerId;
  shortTitle: string;
  fullLabel: string;
  detail: string;
  specs: string;
  accent: '#FFB800' | '#00FF88';
}

const HARDWARE_LAYERS: HardwareLayer[] = [
  {
    id: 'L01',
    shortTitle: 'U-SHAPED BALL HOLDER',
    fullLabel: 'L01 // U-SHAPED BALL HOLDER',
    detail:
      'Front-mounted amber U-scoop cradle and protective front bumper engineered to trap, dribble, and flick the match ball cleanly.',
    specs: 'FRONT SCOOP • HIGH-GRIP DRIBBLE POCKET',
    accent: '#FFB800',
  },
  {
    id: 'L02',
    shortTitle: 'ESP32 WI-FI CONTROL BOARD',
    fullLabel: 'L02 // ESP32 WI-FI CONTROL BOARD',
    detail:
      'Onboard ESP32 microcontroller with wireless telemetry bus receiving zero-lag browser gamepad commands over dedicated arena Wi-Fi.',
    specs: 'ESP32 MCU • ZERO APP INSTALL WEBSOCKET LINK',
    accent: '#00FF88',
  },
  {
    id: 'L03',
    shortTitle: '4WD MOTOR DRIVER',
    fullLabel: 'L03 // 4WD MOTOR DRIVER',
    detail:
      'L298N dual H-bridge driver with independent CH-A / CH-B PWM signal lines delivering differential skid-steer torque to left and right channels.',
    specs: 'L298N DUAL H-BRIDGE • CH-A / CH-B PWM LINES',
    accent: '#00FF88',
  },
  {
    id: 'L04',
    shortTitle: '4WD CHASSIS + BO MOTORS & 65MM WHEELS',
    fullLabel: 'L04 // 4WD CHASSIS + 4× BO MOTORS & 65MM WHEELS',
    detail:
      'Full assembled view: clear 4WD acrylic chassis locked together with 4× BO gear motors and 65mm high-traction wheels across our 6-bot fleet.',
    specs: '4× BO GEAR MOTORS • 65MM WHEELS • 6 IDENTICAL BOTS',
    accent: '#FFB800',
  },
];

export function BotBlueprintScroll() {
  const [activeLayer, setActiveLayer] = useState<LayerId>('L01');

  const activeIndex = HARDWARE_LAYERS.findIndex((layer) => layer.id === activeLayer);
  const currentLayer = HARDWARE_LAYERS[activeIndex] ?? HARDWARE_LAYERS[0];
  const isAssembled = activeLayer === 'L04';

  const selectLayer = (id: LayerId) => {
    playUiTick();
    setActiveLayer(id);
  };

  const handlePrev = () => {
    const prevIdx = (activeIndex - 1 + HARDWARE_LAYERS.length) % HARDWARE_LAYERS.length;
    selectLayer(HARDWARE_LAYERS[prevIdx].id);
  };

  const handleNext = () => {
    const nextIdx = (activeIndex + 1) % HARDWARE_LAYERS.length;
    selectLayer(HARDWARE_LAYERS[nextIdx].id);
  };

  // Layer visual state (exploded Y offsets for L01-L03; locked together at 0 for L04)
  const layerStyle = (idx: number, explodedY: number) => {
    const isFocused = isAssembled || activeIndex === idx;
    const translateY = isAssembled ? 0 : explodedY;
    const scale = isAssembled ? 1 : activeIndex === idx ? 1.035 : 0.985;
    const opacity = isFocused ? 1 : 0.22;

    return {
      transform: `translate3d(0, ${translateY}px, 0) scale(${scale})`,
      transformOrigin: '180px 175px',
      transformBox: 'view-box',
      opacity,
      transition: 'transform 360ms cubic-bezier(0.16, 1, 0.3, 1), opacity 260ms ease',
    } as const;
  };

  return (
    <section
      id="bot-blueprint"
      aria-labelledby="blueprint-heading"
      className="relative w-full h-auto border-b border-[#00FF88]/20 bg-transparent py-16 px-4 sm:px-6 lg:px-8"
    >
      <div className="mx-auto w-full max-w-6xl">
        {/* Section Title Row */}
        <div className="mb-8 flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="font-mono-hud text-[10px] sm:text-xs font-semibold uppercase tracking-[0.22em] text-[#00FF88]">
              [ HARDWARE ARCHITECTURE // X-RAY EXPLODED VIEW ]
            </p>
            <h2
              id="blueprint-heading"
              className="mt-1 font-display text-3xl sm:text-4xl lg:text-5xl font-bold italic uppercase tracking-tight text-[#F8FAFC]"
            >
              INSIDE THE 4WD ARENA BOT
            </h2>
          </div>

          <span className="border border-[#00FF88]/35 bg-[#111827] px-3.5 py-2 font-mono-hud text-[11px] sm:text-xs font-bold tracking-[0.16em] text-[#00FF88] hud-chamfer-sm">
            SELECT COMPONENT LAYER
          </span>
        </div>

        {/* Main Content Grid (Normal Document Flow) */}
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:gap-8 lg:items-center">
          {/* Desktop Left Column: 4 Clickable Hardware Layer Cards */}
          <div className="hidden lg:flex lg:col-span-5 flex-col gap-3">
            {HARDWARE_LAYERS.map((layer) => {
              const isActive = activeLayer === layer.id;
              return (
                <button
                  key={layer.id}
                  type="button"
                  onClick={() => selectLayer(layer.id)}
                  aria-pressed={isActive}
                  className={`w-full text-left border px-4 py-3.5 hud-chamfer-sm transition-[background-color,border-color,box-shadow,opacity] duration-150 cursor-pointer flex items-start gap-3.5 ${
                    isActive
                      ? 'bg-[#111827] opacity-100'
                      : 'border-white/10 bg-[#111827]/50 opacity-60 hover:opacity-95'
                  }`}
                  style={
                    isActive
                      ? {
                          borderColor: layer.accent,
                          boxShadow: `0 0 22px ${layer.accent}26`,
                        }
                      : undefined
                  }
                >
                  <span
                    className="font-mono-hud text-xs font-bold border px-2 py-1 shrink-0 bg-[#0B0F19]"
                    style={{
                      color: layer.accent,
                      borderColor: `${layer.accent}66`,
                    }}
                  >
                    {layer.id}
                  </span>
                  <div className="min-w-0 flex-1">
                    <h3 className="font-display text-base font-bold italic uppercase text-[#F8FAFC] leading-snug">
                      {layer.shortTitle}
                    </h3>
                    <p className="mt-1 text-xs leading-relaxed text-[#94A3B8]">{layer.detail}</p>
                  </div>
                </button>
              );
            })}
          </div>

          {/* Right / Mobile Stacked CAD Diagram Viewport + Controls */}
          <div className="lg:col-span-7 flex justify-center">
            <div className="w-full max-w-[580px] border border-[#00FF88]/30 bg-[#111827]/85 p-3.5 sm:p-6 hud-chamfer pitch-grid-bg">
              {/* CAD Card Header */}
              <div className="border-b border-white/10 pb-2.5 mb-2.5 sm:mb-4">
                <div className="flex items-center justify-between gap-2 font-mono-hud text-[10px] sm:text-[11px] tracking-[0.16em] text-[#94A3B8]">
                  <span className="text-[#00FF88] truncate">
                    CAD // TOP-DOWN EXPLODED ASSEMBLY
                  </span>
                  <span className="shrink-0 text-[#FFB800]">
                    {isAssembled ? 'FULL ASSEMBLY' : `${currentLayer.id} ACTIVE`}
                  </span>
                </div>
                {/* Step indicator bar */}
                <div className="mt-2 h-1 w-full bg-[#0B0F19] overflow-hidden">
                  <div
                    className="h-full w-full bg-gradient-to-r from-[#FFB800] via-[#00FF88] to-[#00FF88]"
                    style={{
                      transformOrigin: 'left',
                      transform: `scaleX(${(activeIndex + 1) / HARDWARE_LAYERS.length})`,
                      transition: 'transform 260ms cubic-bezier(0.16, 1, 0.3, 1)',
                    }}
                  />
                </div>
              </div>

              {/* Responsive SVG Blueprint */}
              <div className="flex items-center justify-center">
                <svg
                  viewBox="0 0 360 350"
                  preserveAspectRatio="xMidYMid meet"
                  style={{ width: '100%', maxHeight: '44dvh' }}
                  className="block sm:!max-h-[50dvh]"
                  role="img"
                  aria-label="Interactive exploded CAD blueprint of the ROBO-FOOTBALL 4WD robot car"
                >
                  {/* L04: 4WD CHASSIS + 4x BO GEAR MOTORS & 65MM WHEELS */}
                  <g style={layerStyle(3, 24)}>
                    <polygon
                      points="116,92 244,92 256,110 256,240 242,256 118,256 104,240 104,110"
                      fill="rgba(148, 163, 184, 0.07)"
                      stroke={activeIndex === 3 ? '#00FF88' : '#64748B'}
                      strokeWidth="1.4"
                    />

                    {/* 4× BO Gear Motors */}
                    <rect
                      x="84"
                      y="116"
                      width="34"
                      height="18"
                      rx="2"
                      fill="rgba(255, 184, 0, 0.18)"
                      stroke="#FFB800"
                      strokeWidth="1.2"
                    />
                    <rect
                      x="84"
                      y="212"
                      width="34"
                      height="18"
                      rx="2"
                      fill="rgba(255, 184, 0, 0.18)"
                      stroke="#FFB800"
                      strokeWidth="1.2"
                    />
                    <rect
                      x="242"
                      y="116"
                      width="34"
                      height="18"
                      rx="2"
                      fill="rgba(255, 184, 0, 0.18)"
                      stroke="#FFB800"
                      strokeWidth="1.2"
                    />
                    <rect
                      x="242"
                      y="212"
                      width="34"
                      height="18"
                      rx="2"
                      fill="rgba(255, 184, 0, 0.18)"
                      stroke="#FFB800"
                      strokeWidth="1.2"
                    />

                    {/* 4× 65mm High-Traction Wheels */}
                    <rect
                      x="52"
                      y="102"
                      width="26"
                      height="48"
                      rx="3"
                      fill="#0B0F19"
                      stroke={activeIndex === 3 ? '#00FF88' : '#475569'}
                      strokeWidth="1.5"
                    />
                    <rect
                      x="52"
                      y="198"
                      width="26"
                      height="48"
                      rx="3"
                      fill="#0B0F19"
                      stroke={activeIndex === 3 ? '#00FF88' : '#475569'}
                      strokeWidth="1.5"
                    />
                    <rect
                      x="282"
                      y="102"
                      width="26"
                      height="48"
                      rx="3"
                      fill="#0B0F19"
                      stroke={activeIndex === 3 ? '#00FF88' : '#475569'}
                      strokeWidth="1.5"
                    />
                    <rect
                      x="282"
                      y="198"
                      width="26"
                      height="48"
                      rx="3"
                      fill="#0B0F19"
                      stroke={activeIndex === 3 ? '#00FF88' : '#475569'}
                      strokeWidth="1.5"
                    />

                    {/* Protective Side & Rear Perimeter Rails */}
                    <path
                      d="M 98 92 L 82 110 L 82 242 L 96 260 M 262 92 L 278 110 L 278 242 L 264 260 M 102 264 H 258"
                      fill="none"
                      stroke="#64748B"
                      strokeOpacity="0.65"
                      strokeWidth="2"
                      strokeLinecap="round"
                    />

                    <text
                      x="180"
                      y="284"
                      textAnchor="middle"
                      fill={activeIndex === 3 ? '#FFB800' : '#94A3B8'}
                      fontSize="7.6"
                      fontWeight="bold"
                      fontFamily="JetBrains Mono, monospace"
                    >
                      L04 // 4WD CHASSIS + 4× BO GEAR MOTORS + 65MM WHEELS
                    </text>
                  </g>

                  {/* L03: 4WD MOTOR DRIVER (L298N Dual H-Bridge & PWM Signal Lines) */}
                  <g style={layerStyle(2, 8)}>
                    <path
                      d="M 116 196 H 106 V 125 H 100"
                      fill="none"
                      stroke="#00FF88"
                      strokeWidth="1.4"
                    />
                    <path
                      d="M 116 208 H 106 V 221 H 100"
                      fill="none"
                      stroke="#00FF88"
                      strokeWidth="1.4"
                    />
                    <path
                      d="M 244 196 H 254 V 125 H 260"
                      fill="none"
                      stroke="#00FF88"
                      strokeWidth="1.4"
                    />
                    <path
                      d="M 244 208 H 254 V 221 H 260"
                      fill="none"
                      stroke="#00FF88"
                      strokeWidth="1.4"
                    />

                    <rect
                      x="116"
                      y="182"
                      width="128"
                      height="42"
                      rx="3"
                      fill="#0B0F19"
                      stroke="#00FF88"
                      strokeWidth="1.6"
                    />
                    <text
                      x="180"
                      y="200"
                      textAnchor="middle"
                      fill="#00FF88"
                      fontSize="7.4"
                      fontWeight="bold"
                      fontFamily="JetBrains Mono, monospace"
                    >
                      L03 // 4WD MOTOR DRIVER
                    </text>
                    <text
                      x="180"
                      y="214"
                      textAnchor="middle"
                      fill="#F8FAFC"
                      fontSize="6.6"
                      fontFamily="JetBrains Mono, monospace"
                    >
                      L298N H-BRIDGE • PWM LINES
                    </text>
                  </g>

                  {/* L02: ESP32 WI-FI CONTROL BOARD */}
                  <g style={layerStyle(1, -10)}>
                    <path
                      d="M 168 122 Q 180 112 192 122 M 162 117 Q 180 103 198 117"
                      fill="none"
                      stroke="#00FF88"
                      strokeWidth="1.4"
                      strokeLinecap="round"
                    />
                    <line
                      x1="180"
                      y1="170"
                      x2="180"
                      y2="184"
                      stroke="#00FF88"
                      strokeWidth="1.5"
                      strokeDasharray="3 2"
                    />

                    <rect
                      x="114"
                      y="126"
                      width="132"
                      height="46"
                      rx="3"
                      fill="#0B0F19"
                      stroke="#00FF88"
                      strokeWidth="1.7"
                    />
                    <circle cx="236" cy="136" r="3" fill="#00FF88" />
                    <text
                      x="180"
                      y="147"
                      textAnchor="middle"
                      fill="#00FF88"
                      fontSize="7.4"
                      fontWeight="bold"
                      fontFamily="JetBrains Mono, monospace"
                    >
                      ESP32 WI-FI CONTROL BOARD
                    </text>
                    <text
                      x="180"
                      y="161"
                      textAnchor="middle"
                      fill="#94A3B8"
                      fontSize="6.6"
                      fontFamily="JetBrains Mono, monospace"
                    >
                      WIRELESS TELEMETRY BUS
                    </text>
                  </g>

                  {/* L01: FRONT U-SHAPED BALL HOLDER */}
                  <g style={layerStyle(0, -24)}>
                    <path
                      d="M 122 48 L 122 92 L 238 92 L 238 48 L 222 48 L 222 76 L 138 76 L 138 48 Z"
                      fill="rgba(255, 184, 0, 0.14)"
                      stroke="#FFB800"
                      strokeWidth="2"
                      strokeLinejoin="round"
                    />
                    <circle
                      cx="180"
                      cy="56"
                      r="12"
                      fill="rgba(255, 184, 0, 0.08)"
                      stroke="#FFB800"
                      strokeOpacity="0.7"
                      strokeWidth="1.1"
                      strokeDasharray="3 3"
                    />
                    <text
                      x="180"
                      y="34"
                      textAnchor="middle"
                      fill="#FFB800"
                      fontSize="8.2"
                      fontWeight="bold"
                      fontFamily="JetBrains Mono, monospace"
                    >
                      L01 // U-SHAPED BALL HOLDER
                    </text>
                  </g>
                </svg>
              </div>

              {/* Clickable Layer Tabs (L01-L04) + < PREV / NEXT > Quick-Step Buttons */}
              <div className="mt-3 flex flex-wrap items-center gap-1.5 sm:gap-2">
                <button
                  type="button"
                  onClick={handlePrev}
                  aria-label="Previous hardware layer"
                  className="min-h-[38px] px-2.5 sm:px-3 py-1.5 border border-white/15 bg-[#0B0F19] font-mono-hud text-[10px] sm:text-xs font-bold tracking-wider text-[#94A3B8] hover:border-[#00FF88]/60 hover:text-[#F8FAFC] transition-colors cursor-pointer hud-chamfer-sm shrink-0"
                >
                  &lt; PREV
                </button>

                <div
                  role="tablist"
                  aria-label="Robot assembly layers"
                  className="grid flex-1 grid-cols-4 gap-1.5"
                >
                  {HARDWARE_LAYERS.map((layer) => {
                    const isActive = activeLayer === layer.id;
                    return (
                      <button
                        key={layer.id}
                        type="button"
                        role="tab"
                        aria-selected={isActive}
                        onClick={() => selectLayer(layer.id)}
                        className={`min-h-[38px] px-1.5 py-1.5 border font-mono-hud text-[11px] sm:text-xs font-bold tracking-wider transition-colors cursor-pointer hud-chamfer-sm ${
                          isActive
                            ? layer.accent === '#FFB800'
                              ? 'border-[#FFB800] bg-[#FFB800] text-[#0B0F19]'
                              : 'border-[#00FF88] bg-[#00FF88] text-[#0B0F19]'
                            : 'border-white/15 bg-[#0B0F19] text-[#94A3B8] hover:border-[#00FF88]/60 hover:text-[#F8FAFC]'
                        }`}
                      >
                        {layer.id}
                      </button>
                    );
                  })}
                </div>

                <button
                  type="button"
                  onClick={handleNext}
                  aria-label="Next hardware layer"
                  className="min-h-[38px] px-2.5 sm:px-3 py-1.5 border border-white/15 bg-[#0B0F19] font-mono-hud text-[10px] sm:text-xs font-bold tracking-wider text-[#94A3B8] hover:border-[#00FF88]/60 hover:text-[#F8FAFC] transition-colors cursor-pointer hud-chamfer-sm shrink-0"
                >
                  NEXT &gt;
                </button>
              </div>

              {/* Spec Readout Card Below Diagram */}
              <div
                className="mt-2.5 border bg-[#0B0F19]/95 px-3.5 py-3 transition-colors"
                style={{ borderColor: `${currentLayer.accent}55` }}
              >
                <div className="flex flex-wrap items-center justify-between gap-1.5">
                  <span
                    className="font-mono-hud text-[11px] sm:text-xs font-bold tracking-wider"
                    style={{ color: currentLayer.accent }}
                  >
                    {currentLayer.fullLabel}
                  </span>
                  <span className="font-mono-hud text-[10px] text-[#94A3B8]">
                    {currentLayer.specs}
                  </span>
                </div>
                <p className="mt-1.5 text-xs sm:text-sm leading-relaxed text-[#94A3B8]">
                  {currentLayer.detail}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
