import { useRef } from 'react';
import { motion, useScroll, useSpring, useTransform } from 'framer-motion';
import { GoalImpactHeader } from './GoalImpactHeader';

const HARDWARE_LAYERS = [
  {
    layer: '01',
    title: 'Front U-Shaped Ball Holder',
    detail: 'Amber-framed front dribbling cradle designed to trap, carry, and strike the match ball.',
    accent: '#FFB300',
  },
  {
    layer: '02',
    title: 'Protective Perimeter Bumper',
    detail: 'Impact-absorbing outer guard shielding wheels and electronics during 1v1 & 2v2 clashes.',
    accent: '#94A3B8',
  },
  {
    layer: '03',
    title: 'ESP32 / ESP8266 Wi-Fi + Motor Driver',
    detail: 'Receives live browser commands over dedicated arena Wi-Fi with zero app installation.',
    accent: '#00E676',
  },
  {
    layer: '04',
    title: 'Clear 4WD Chassis & 4× TT Gear Motors',
    detail: '6 identical organiser-supplied bots (4 active + 2 backups) powered by 4 yellow TT motors.',
    accent: '#00E676',
  },
];

export function BotBlueprintScroll() {
  const sectionRef = useRef<HTMLElement | null>(null);

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start end', 'end start'],
  });

  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 110,
    damping: 26,
    restDelta: 0.001,
  });

  // Scroll-driven layer separation (slow, damped, reversible)
  const uHolderY = useTransform(smoothProgress, [0.22, 0.62], [0, -28]);
  const bumperLeftX = useTransform(smoothProgress, [0.22, 0.62], [0, -14]);
  const bumperRightX = useTransform(smoothProgress, [0.22, 0.62], [0, 14]);
  const bumperRearY = useTransform(smoothProgress, [0.22, 0.62], [0, 14]);
  const boardY = useTransform(smoothProgress, [0.22, 0.62], [0, -10]);
  const traceOpacity = useTransform(smoothProgress, [0.22, 0.58], [0.28, 0.9]);
  const chassisY = useTransform(smoothProgress, [0.22, 0.62], [0, 12]);

  return (
    <section
      ref={sectionRef}
      id="bot-blueprint"
      aria-labelledby="blueprint-heading"
      className="relative w-full border-b border-[#00E676]/20 bg-[#0B0F19] py-20 sm:py-28"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <GoalImpactHeader
          eyebrow="[ HARDWARE ARCHITECTURE // X-RAY EXPLODED VIEW ]"
          title="INSIDE THE 4WD ARENA BOT"
          headingId="blueprint-heading"
          rightSlot={
            <span className="font-mono-hud text-xs uppercase tracking-[0.16em] text-[#94A3B8] border border-[#00E676]/25 bg-[#111827] px-3.5 py-2 hud-chamfer-sm self-start lg:self-auto">
              SCROLL TO EXPLODE LAYERS
            </span>
          }
        />

        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-center">
          {/* Left: 4 Concise Hardware Callout Pills */}
          <div className="lg:col-span-5 space-y-3.5">
            {HARDWARE_LAYERS.map((item) => (
              <div
                key={item.layer}
                className="border border-white/10 bg-[#111827]/85 px-4 py-4 hud-chamfer-sm flex items-start gap-3.5"
              >
                <span
                  className="font-mono-hud text-xs font-bold border px-2 py-1 shrink-0 bg-[#0B0F19]"
                  style={{
                    color: item.accent,
                    borderColor: `${item.accent}55`,
                  }}
                >
                  L{item.layer}
                </span>
                <div className="min-w-0">
                  <h3 className="font-display text-base sm:text-lg font-bold italic uppercase text-[#F8FAFC]">
                    {item.title}
                  </h3>
                  <p className="mt-1 text-xs sm:text-sm leading-relaxed text-[#94A3B8]">
                    {item.detail}
                  </p>
                </div>
              </div>
            ))}
          </div>

          {/* Right: Centered Scroll-Driven Exploded SVG Blueprint */}
          <div className="lg:col-span-7 flex justify-center">
            <div className="w-full max-w-[540px] border border-[#00E676]/25 bg-[#111827]/70 p-5 sm:p-8 hud-chamfer pitch-grid-bg">
              <div className="flex items-center justify-between border-b border-white/10 pb-3 mb-4 font-mono-hud text-[10px] tracking-[0.18em] text-[#94A3B8]">
                <span className="text-[#00E676]">CAD // TOP-DOWN EXPLODED ASSEMBLY</span>
                <span>4WD • ESP32/8266</span>
              </div>

              <svg
                viewBox="0 0 360 340"
                className="w-full h-auto"
                role="img"
                aria-label="Scroll-driven exploded technical blueprint of the ROBO-FOOTBALL 4WD car"
              >
                {/* Layer 4: Base Clear 4WD Chassis & 4x Yellow TT Gear Motors */}
                <motion.g style={{ y: chassisY }}>
                  {/* Clear 4WD Acrylic Chassis */}
                  <polygon
                    points="118,86 242,86 254,104 254,234 240,250 120,250 106,234 106,104"
                    fill="rgba(148, 163, 184, 0.06)"
                    stroke="#00E676"
                    strokeOpacity="0.45"
                    strokeWidth="1.2"
                  />

                  {/* 4 Yellow TT Gear Motors */}
                  <rect
                    x="86"
                    y="112"
                    width="34"
                    height="18"
                    rx="2"
                    fill="rgba(250, 204, 21, 0.16)"
                    stroke="#FFB300"
                    strokeWidth="1.2"
                  />
                  <rect
                    x="86"
                    y="206"
                    width="34"
                    height="18"
                    rx="2"
                    fill="rgba(250, 204, 21, 0.16)"
                    stroke="#FFB300"
                    strokeWidth="1.2"
                  />
                  <rect
                    x="240"
                    y="112"
                    width="34"
                    height="18"
                    rx="2"
                    fill="rgba(250, 204, 21, 0.16)"
                    stroke="#FFB300"
                    strokeWidth="1.2"
                  />
                  <rect
                    x="240"
                    y="206"
                    width="34"
                    height="18"
                    rx="2"
                    fill="rgba(250, 204, 21, 0.16)"
                    stroke="#FFB300"
                    strokeWidth="1.2"
                  />

                  {/* 4 Wheels */}
                  <rect
                    x="56"
                    y="98"
                    width="24"
                    height="46"
                    rx="3"
                    fill="#0B0F19"
                    stroke="#475569"
                    strokeWidth="1.4"
                  />
                  <rect
                    x="56"
                    y="192"
                    width="24"
                    height="46"
                    rx="3"
                    fill="#0B0F19"
                    stroke="#475569"
                    strokeWidth="1.4"
                  />
                  <rect
                    x="280"
                    y="98"
                    width="24"
                    height="46"
                    rx="3"
                    fill="#0B0F19"
                    stroke="#475569"
                    strokeWidth="1.4"
                  />
                  <rect
                    x="280"
                    y="192"
                    width="24"
                    height="46"
                    rx="3"
                    fill="#0B0F19"
                    stroke="#475569"
                    strokeWidth="1.4"
                  />

                  <text
                    x="180"
                    y="270"
                    textAnchor="middle"
                    fill="#94A3B8"
                    fontSize="8"
                    fontFamily="JetBrains Mono, monospace"
                  >
                    L04 // CLEAR 4WD CHASSIS + 4× TT MOTORS
                  </text>
                </motion.g>

                {/* Layer 2: Protective Perimeter Bumper (slides outward 14px) */}
                <motion.path
                  style={{ x: bumperLeftX }}
                  d="M 100 84 L 82 104 L 82 238 L 96 254"
                  fill="none"
                  stroke="#94A3B8"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                <motion.path
                  style={{ x: bumperRightX }}
                  d="M 260 84 L 278 104 L 278 238 L 264 254"
                  fill="none"
                  stroke="#94A3B8"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                <motion.path
                  style={{ y: bumperRearY }}
                  d="M 104 260 L 256 260"
                  fill="none"
                  stroke="#94A3B8"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                />

                {/* Layer 3: ESP32/ESP8266 Wi-Fi Control Board & Motor Driver + Circuit Traces */}
                <motion.g style={{ y: boardY }}>
                  {/* Circuit traces connecting board to 4 TT motors */}
                  <motion.g style={{ opacity: traceOpacity }}>
                    <path
                      d="M 134 146 H 116 V 121 H 103"
                      fill="none"
                      stroke="#00E676"
                      strokeWidth="1.1"
                    />
                    <path
                      d="M 134 196 H 116 V 215 H 103"
                      fill="none"
                      stroke="#00E676"
                      strokeWidth="1.1"
                    />
                    <path
                      d="M 226 146 H 244 V 121 H 257"
                      fill="none"
                      stroke="#00E676"
                      strokeWidth="1.1"
                    />
                    <path
                      d="M 226 196 H 244 V 215 H 257"
                      fill="none"
                      stroke="#00E676"
                      strokeWidth="1.1"
                    />
                  </motion.g>

                  {/* ESP32 / ESP8266 Wi-Fi Control Board */}
                  <rect
                    x="134"
                    y="122"
                    width="92"
                    height="48"
                    rx="3"
                    fill="#0B0F19"
                    stroke="#00E676"
                    strokeWidth="1.3"
                  />
                  <path
                    d="M 171 134 Q 180 127 189 134"
                    fill="none"
                    stroke="#00E676"
                    strokeWidth="1.2"
                  />
                  <text
                    x="180"
                    y="148"
                    textAnchor="middle"
                    fill="#00E676"
                    fontSize="9"
                    fontWeight="bold"
                    fontFamily="JetBrains Mono, monospace"
                  >
                    ESP32 / ESP8266
                  </text>
                  <text
                    x="180"
                    y="161"
                    textAnchor="middle"
                    fill="#94A3B8"
                    fontSize="7"
                    fontFamily="JetBrains Mono, monospace"
                  >
                    WI-FI CONTROL BOARD
                  </text>

                  {/* Motor Driver */}
                  <rect
                    x="138"
                    y="178"
                    width="84"
                    height="36"
                    rx="2"
                    fill="#111827"
                    stroke="#00E676"
                    strokeOpacity="0.8"
                    strokeWidth="1.1"
                  />
                  <text
                    x="180"
                    y="196"
                    textAnchor="middle"
                    fill="#F8FAFC"
                    fontSize="8"
                    fontWeight="bold"
                    fontFamily="JetBrains Mono, monospace"
                  >
                    4WD MOTOR DRIVER
                  </text>
                  <text
                    x="180"
                    y="207"
                    textAnchor="middle"
                    fill="#94A3B8"
                    fontSize="6.5"
                    fontFamily="JetBrains Mono, monospace"
                  >
                    PWM SIGNAL BUS
                  </text>
                </motion.g>

                {/* Layer 1: Front U-Shaped Ball Holder (amber #FFB300, slides forward/up 28px) */}
                <motion.g style={{ y: uHolderY }}>
                  <path
                    d="M 124 44 L 124 84 L 236 84 L 236 44 L 222 44 L 222 70 L 138 70 L 138 44 Z"
                    fill="rgba(255, 179, 0, 0.1)"
                    stroke="#FFB300"
                    strokeWidth="1.8"
                    strokeLinejoin="round"
                  />
                  <circle
                    cx="180"
                    cy="52"
                    r="11"
                    fill="none"
                    stroke="#FFB300"
                    strokeOpacity="0.6"
                    strokeWidth="1"
                    strokeDasharray="3 3"
                  />
                  <text
                    x="180"
                    y="32"
                    textAnchor="middle"
                    fill="#FFB300"
                    fontSize="8"
                    fontWeight="bold"
                    fontFamily="JetBrains Mono, monospace"
                  >
                    L01 // U-SHAPED BALL HOLDER
                  </text>
                </motion.g>
              </svg>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
