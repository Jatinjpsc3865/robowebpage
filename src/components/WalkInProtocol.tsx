import { CheckCircle2, ClipboardCheck, QrCode, Users } from 'lucide-react';
import { motion } from 'framer-motion';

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
  return (
    <section
      id="walk-in-protocol"
      aria-labelledby="protocol-heading"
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
              [ PROTOCOL // ZERO ONLINE FORMS ]
            </p>
            <h2
              id="protocol-heading"
              className="mt-1.5 font-display text-3xl sm:text-4xl lg:text-5xl font-bold italic uppercase tracking-tight text-[#F8FAFC]"
            >
              HOW WALK-IN REGISTRATION WORKS
            </h2>
          </div>
          <div className="font-mono-hud text-xs uppercase tracking-widest text-[#FFB300] border border-[#FFB300]/35 bg-[#111827] px-3.5 py-2 hud-chamfer-sm self-start md:self-auto">
            ON-SPOT DESK CHECK-IN ONLY
          </div>
        </motion.div>

        {/* 3-Step HUD Cards */}
        <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
          {PROTOCOL_STEPS.map((item, index) => {
            const Icon = item.icon;
            return (
              <motion.article
                key={item.step}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.25 }}
                transition={{ duration: 0.4, delay: index * 0.08, ease: 'easeOut' }}
                whileHover={{ y: -4 }}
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
              </motion.article>
            );
          })}
        </div>

        {/* "Before You Walk Up" Tactical Checklist Bar */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: 0.4, delay: 0.12, ease: 'easeOut' }}
          className="mt-8 hud-chamfer hud-brackets p-4 sm:p-5"
        >
          <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
            <div className="shrink-0">
              <span className="font-mono-hud text-[11px] uppercase tracking-[0.2em] text-[#FFB300] block">
                PRE-MATCH CHECKLIST
              </span>
              <h3 className="font-display text-lg sm:text-xl font-bold italic uppercase text-[#F8FAFC]">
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
          </div>
        </motion.div>
      </div>
    </section>
  );
}
