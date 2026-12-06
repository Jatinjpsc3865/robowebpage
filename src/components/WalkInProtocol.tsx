import { useState } from 'react';
import { CheckCircle2, ClipboardCheck, QrCode, Ticket, Users } from 'lucide-react';
import { motion } from 'framer-motion';
import { GoalImpactHeader } from './GoalImpactHeader';
import { HudTiltCard } from './HudTiltCard';
import { triggerCtaShockwave } from '../utils/shockwave';
import { playUiTick } from '../utils/sfx';

const PROTOCOL_STEPS = [
  {
    step: '01',
    tag: 'SQUAD_ASSEMBLY',
    title: 'CHOOSE 1V1 OR 2V2',
    description:
      'Go solo for 1v1 (₹50 Open Play / ₹200 Tournament) or pair up for 2v2 (₹100 Open Play / ₹300 Tournament).',
    icon: Users,
    accent: '#00E676',
  },
  {
    step: '02',
    tag: 'DESK_LOCK_IN',
    title: 'WALK UP, PAY & REGISTER',
    description:
      'Pay at the Arena Desk on the spot to play friendly Open Play matches or enter the 16-slot Knockout Brackets.',
    icon: ClipboardCheck,
    accent: '#FFB300',
  },
  {
    step: '03',
    tag: 'WIFI_PAIRING',
    title: 'OPEN WEBPAGE & DRIVE',
    description:
      'Open the control webpage on your smartphone or laptop, join arena Wi-Fi, and drive—zero app installation required.',
    icon: QrCode,
    accent: '#00E676',
  },
];

const CHECKLIST_ITEMS = [
  'Charged Smartphone or Laptop (Browser)',
  'On-Spot Entry Fee Ready (from ₹50)',
  'College ID Card & Team Name',
  'Zero App Installation Required',
];

export function WalkInProtocol() {
  const [passArmed, setPassArmed] = useState(false);

  return (
    <section
      id="walk-in-protocol"
      aria-labelledby="protocol-heading"
      className="relative w-full border-b border-[#00E676]/20 bg-transparent py-20 sm:py-28"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <GoalImpactHeader
          eyebrow="[ PROTOCOL // ZERO ONLINE FORMS ]"
          title="HOW WALK-IN REGISTRATION WORKS"
          headingId="protocol-heading"
          rightSlot={
            <div className="font-mono-hud text-xs uppercase tracking-widest text-[#FFB300] border border-[#FFB300]/35 bg-[#111827] px-3.5 py-2 hud-chamfer-sm self-start md:self-auto">
              ON-SPOT DESK CHECK-IN ONLY
            </div>
          }
        />

        {/* 3-Step HUD Cards */}
        <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
          {PROTOCOL_STEPS.map((item, index) => {
            const Icon = item.icon;
            return (
              <motion.div
                key={item.step}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.25 }}
                transition={{ duration: 0.4, delay: index * 0.08, ease: 'easeOut' }}
              >
                <HudTiltCard
                  accentColor={item.accent}
                  glareRgb={item.accent === '#FFB300' ? '255, 179, 0' : '0, 230, 118'}
                  className="hud-chamfer hud-brackets pitch-grid-bg p-6 flex flex-col justify-between transition-colors"
                >
                  <div>
                    {/* Top Step Row */}
                    <div className="flex items-center justify-between gap-3 border-b border-[#00E676]/20 pb-4">
                      <div className="flex items-center gap-3">
                        <span
                          className="font-mono-hud text-2xl font-bold tracking-tight"
                          style={{ color: item.accent }}
                        >
                          {item.step}
                        </span>
                        <span className="font-mono-hud text-[10px] tracking-[0.18em] text-[#94A3B8]">
                          // {item.tag}
                        </span>
                      </div>
                      <div className="flex h-10 w-10 items-center justify-center border border-[#00E676]/30 bg-[#0B0F19] hud-chamfer-sm">
                        <Icon className="h-5 w-5" style={{ color: item.accent }} aria-hidden="true" />
                      </div>
                    </div>

                    {/* Title & Body */}
                    <h3 className="mt-5 font-display text-xl sm:text-2xl font-bold italic uppercase tracking-wide text-[#F8FAFC]">
                      {item.title}
                    </h3>
                    <p className="mt-2.5 text-sm sm:text-base leading-relaxed text-[#94A3B8]">
                      {item.description}
                    </p>
                  </div>

                  {/* Bottom Telemetry Accent */}
                  <div className="mt-6 flex items-center justify-between pt-3 border-t border-white/5 font-mono-hud text-[11px] tracking-widest text-[#94A3B8]">
                    <span>STATUS: ACTIVE</span>
                    <span style={{ color: item.accent }}>STEP_{item.step}</span>
                  </div>
                </HudTiltCard>
              </motion.div>
            );
          })}
        </div>

        {/* Interactive Chamfered "ARENA PIT-PASS" Walk-In Ticket Block */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: 0.4, delay: 0.12, ease: 'easeOut' }}
          className="mt-10"
        >
          <HudTiltCard
            as="div"
            accentColor="#FFB300"
            glareRgb="255, 179, 0"
            className="hud-chamfer border-[#FFB300]/45 bg-[#111827]/95 overflow-hidden"
          >
            {/* Ticket Header with Animated Horizontal Laser Scanline */}
            <div className="relative overflow-hidden border-b border-dashed border-[#FFB300]/35 bg-[#0B0F19]/90 px-5 py-3.5 flex flex-wrap items-center justify-between gap-2">
              <div
                aria-hidden="true"
                className="pit-scanline pointer-events-none absolute inset-y-0 left-0 w-1/3 bg-gradient-to-r from-transparent via-[#00FF88]/25 to-transparent"
              />
              <div className="relative z-10 flex items-center gap-2.5">
                <Ticket className="h-4 w-4 text-[#FFB300]" aria-hidden="true" />
                <span className="font-mono-hud text-xs font-bold uppercase tracking-[0.2em] text-[#FFB300]">
                  ARENA PIT-PASS // IRL WALK-IN ONLY
                </span>
              </div>
              <span className="relative z-10 font-mono-hud text-[10px] tracking-[0.18em] text-[#00FF88]">
                PASS ID: RF-DESK-001 • NO ONLINE FORM
              </span>
            </div>

            {/* Ticket Body */}
            <div className="p-5 sm:p-6 flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
              <div className="shrink-0">
                <span className="font-mono-hud text-[11px] uppercase tracking-[0.2em] text-[#00E676] block">
                  WALK UP • PAY AT DESK • PLAY
                </span>
                <h3 className="mt-1 font-display text-xl sm:text-2xl font-bold italic uppercase text-[#F8FAFC]">
                  BEFORE YOU WALK UP
                </h3>
              </div>

              <ul className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:flex lg:flex-wrap lg:items-center lg:gap-x-6 lg:gap-y-2">
                {CHECKLIST_ITEMS.map((entry) => (
                  <li
                    key={entry}
                    className="flex items-center gap-2 text-xs sm:text-sm text-[#F8FAFC]"
                  >
                    <CheckCircle2
                      className="h-4 w-4 shrink-0 text-[#00E676]"
                      aria-hidden="true"
                    />
                    <span>{entry}</span>
                  </li>
                ))}
              </ul>

              <button
                type="button"
                onPointerDown={triggerCtaShockwave}
                onClick={() => {
                  playUiTick();
                  setPassArmed((prev) => !prev);
                }}
                className={`cta-shockwave hud-chamfer-sm shrink-0 px-4 py-2.5 font-mono-hud text-xs font-bold tracking-wider border transition-colors cursor-pointer ${
                  passArmed
                    ? 'border-[#00FF88] bg-[#00FF88] text-[#0B0F19]'
                    : 'border-[#FFB300]/60 bg-[#0B0F19] text-[#FFB300] hover:bg-[#FFB300]/10'
                }`}
              >
                {passArmed ? 'PIT-PASS VERIFIED ✓' : 'VERIFY PIT-PASS'}
              </button>
            </div>
          </HudTiltCard>
        </motion.div>
      </div>
    </section>
  );
}
