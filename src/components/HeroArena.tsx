import { CalendarPlus, Coins, Share2, ShieldAlert, Trophy, Users, Zap } from 'lucide-react';
import { motion } from 'framer-motion';

function buildWhatsAppShareUrl(): string {
  const message =
    'Squad up for ROBO-FOOTBALL (Remote-Controlled Robot Football Event) at Techfest! Open Play starts from ₹50 (1v1 ₹50/player, 2v2 ₹100/team) plus 1v1 & 2v2 Knockout Tournaments with a ₹4,700+ prize pool! Identical 4WD bots provided & browser control (no app install). Strictly On-Spot IRL Walk-In Desk Registration. Down to play?';
  return `https://wa.me/?text=${encodeURIComponent(message)}`;
}

function downloadDeskReminderIcs(): void {
  const now = new Date();
  // Schedule reminder for next Friday/upcoming Techfest Day 1 09:30 AM local
  const target = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1, 9, 30, 0);
  const end = new Date(target.getTime() + 60 * 60 * 1000);

  const pad = (n: number) => String(n).padStart(2, '0');
  const formatLocal = (d: Date) =>
    `${d.getFullYear()}${pad(d.getMonth() + 1)}${pad(d.getDate())}T${pad(d.getHours())}${pad(
      d.getMinutes()
    )}${pad(d.getSeconds())}`;

  const uid = `robo-football-desk-${target.getTime()}@techfest.arena`;
  const icsLines = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Techfest//ROBO-FOOTBALL Arena HUD//EN',
    'CALSCALE:GREGORIAN',
    'BEGIN:VEVENT',
    `UID:${uid}`,
    `DTSTAMP:${formatLocal(now)}`,
    `DTSTART:${formatLocal(target)}`,
    `DTEND:${formatLocal(end)}`,
    'SUMMARY:ROBO-FOOTBALL Day 1 Arena Desk Opening',
    'DESCRIPTION:3-Day Interactive Techfest Event. Strictly On-Spot IRL Walk-In Registration at the Arena Desk (Zero online forms). Open Play from ₹50 (1v1 ₹50/player, 2v2 ₹100/team) + 1v1 & 2v2 Knockout Tournaments (₹4,700+ Prize Pool). 6 identical 4WD bots provided, browser control on smartphone/laptop (zero app install).',
    'LOCATION:Techfest Central Robo-Arena (Main Quad)',
    'STATUS:CONFIRMED',
    'BEGIN:VALARM',
    'TRIGGER:-PT15M',
    'ACTION:DISPLAY',
    'DESCRIPTION:ROBO-FOOTBALL Walk-In Desk opens in 15 mins! Bring College ID & charged phone.',
    'END:VALARM',
    'END:VEVENT',
    'END:VCALENDAR',
  ];

  const blob = new Blob([icsLines.join('\r\n')], { type: 'text/calendar;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = 'robo-football-desk-opening.ics';
  document.body.appendChild(anchor);
  anchor.click();
  document.body.removeChild(anchor);
  URL.revokeObjectURL(url);
}

const TELEMETRY_PILLS = [
  {
    icon: Zap,
    label: 'OPEN PLAY FROM ₹50',
    sub: '1V1 ₹50/PLAYER • 2V2 ₹100/TEAM',
    accent: 'text-[#00E676]',
  },
  {
    icon: Users,
    label: '1V1 & 2V2 KNOCKOUTS',
    sub: '16 TARGET SLOTS PER BRACKET',
    accent: 'text-[#00E676]',
  },
  {
    icon: Trophy,
    label: '₹4,700+ PRIZE POOL',
    sub: 'CASH PRIZES + CERTIFICATES',
    accent: 'text-[#FFB300]',
  },
  {
    icon: Coins,
    label: 'ON-SPOT DESK REG',
    sub: 'WALK UP, PAY & PLAY • NO FORM',
    accent: 'text-[#FF1744]',
  },
];

export function HeroArena() {
  return (
    <section
      aria-labelledby="hero-title"
      className="relative min-h-[calc(100svh-2.5rem)] w-full overflow-hidden border-b border-[#00E676]/25 bg-[#0B0F19] pitch-grid-bg flex flex-col justify-between"
    >
      {/* Dedicated Canvas Injection Layer for Future Interactive Pitch Simulation */}
      <div
        id="hero-canvas-layer"
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-0 overflow-hidden"
      />

      {/* Tactical SVG Soccer Pitch Markings Overlay */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-[1] flex items-center justify-center overflow-hidden opacity-35"
      >
        <svg
          viewBox="0 0 1200 700"
          fill="none"
          className="h-full w-full max-w-[1400px] object-cover"
          preserveAspectRatio="xMidYMid slice"
        >
          {/* Outer Touchline */}
          <rect
            x="40"
            y="40"
            width="1120"
            height="620"
            stroke="#00E676"
            strokeWidth="1.5"
            strokeOpacity="0.45"
          />
          {/* Halfway Line */}
          <line
            x1="600"
            y1="40"
            x2="600"
            y2="660"
            stroke="#00E676"
            strokeWidth="1.5"
            strokeOpacity="0.4"
          />
          {/* Center Circle */}
          <circle
            cx="600"
            cy="350"
            r="110"
            stroke="#00E676"
            strokeWidth="1.5"
            strokeOpacity="0.45"
            strokeDasharray="8 6"
          />
          <circle cx="600" cy="350" r="6" fill="#00E676" fillOpacity="0.65" />
          {/* Left Penalty & Goal Boxes */}
          <rect
            x="40"
            y="180"
            width="150"
            height="340"
            stroke="#00E676"
            strokeWidth="1.5"
            strokeOpacity="0.35"
          />
          <rect
            x="40"
            y="260"
            width="55"
            height="180"
            stroke="#FFB300"
            strokeWidth="1.5"
            strokeOpacity="0.45"
          />
          {/* Right Penalty & Goal Boxes */}
          <rect
            x="1010"
            y="180"
            width="150"
            height="340"
            stroke="#00E676"
            strokeWidth="1.5"
            strokeOpacity="0.35"
          />
          <rect
            x="1105"
            y="260"
            width="55"
            height="180"
            stroke="#FFB300"
            strokeWidth="1.5"
            strokeOpacity="0.45"
          />
          {/* Corner Arcs */}
          <path d="M40 65 A25 25 0 0 0 65 40" stroke="#00E676" strokeOpacity="0.4" />
          <path d="M1135 40 A25 25 0 0 0 1160 65" stroke="#00E676" strokeOpacity="0.4" />
          <path d="M40 635 A25 25 0 0 1 65 660" stroke="#00E676" strokeOpacity="0.4" />
          <path d="M1135 660 A25 25 0 0 1 1160 635" stroke="#00E676" strokeOpacity="0.4" />
        </svg>
      </div>

      {/* Radial Stadium Spotlight & Vignette */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-[2] bg-[radial-gradient(ellipse_at_center,rgba(0,230,118,0.12)_0%,rgba(11,15,25,0.72)_58%,rgba(11,15,25,0.96)_100%)]"
      />

      {/* Top HUD Metadata Row */}
      <div className="relative z-10 mx-auto w-full max-w-6xl px-4 pt-6 sm:px-6 lg:px-8 flex flex-wrap items-center justify-between gap-3">
        <div className="font-mono-hud text-[11px] sm:text-xs uppercase tracking-[0.18em] text-[#94A3B8]">
          <span className="text-[#00E676]">SYS://</span>3-DAY INTERACTIVE TECHFEST EVENT
        </div>
        <div className="font-mono-hud text-[11px] sm:text-xs uppercase tracking-[0.16em] text-[#FFB300]">
          ZERO APP INSTALL • BROWSER CONTROL
        </div>
      </div>

      {/* Main Center Broadcast Hero */}
      <div className="relative z-10 mx-auto flex w-full max-w-6xl flex-1 flex-col items-center justify-center px-4 py-10 text-center sm:px-6 lg:px-8">
        {/* Live Pulsing Walk-In Badge */}
        <motion.div
          initial={{ opacity: 0, y: -12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35, ease: 'easeOut' }}
          className="mb-6 inline-flex items-center gap-2.5 border border-[#FF1744]/55 bg-[#111827]/90 px-4 py-1.5 hud-chamfer-sm"
        >
          <span className="relative flex h-2.5 w-2.5 items-center justify-center">
            <span className="animate-pulse-live h-2.5 w-2.5 bg-[#FF1744]" />
          </span>
          <ShieldAlert className="h-3.5 w-3.5 text-[#FF1744]" aria-hidden="true" />
          <span className="font-mono-hud text-[11px] sm:text-xs font-bold tracking-[0.16em] text-[#F8FAFC]">
            ON-SPOT DESK REGISTRATION • WALK UP, PAY &amp; PLAY
          </span>
        </motion.div>

        {/* Esports Broadcast Headline */}
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, delay: 0.08, ease: 'easeOut' }}
          className="max-w-4xl"
        >
          <p className="font-mono-hud text-xs sm:text-sm font-semibold uppercase tracking-[0.22em] text-[#00E676] mb-2">
            [ REMOTE-CONTROLLED ROBOT FOOTBALL EVENT ]
          </p>
          <h1
            id="hero-title"
            className="font-display text-5xl sm:text-7xl lg:text-8xl font-bold italic uppercase tracking-tight text-[#F8FAFC] leading-[0.95] drop-shadow-[0_0_24px_rgba(0,230,118,0.22)]"
          >
            ROBO-<span className="text-[#00E676]">FOOTBALL</span>
          </h1>
          <p className="mt-3 font-mono-hud text-xs sm:text-sm uppercase tracking-[0.2em] text-[#FFB300]">
            HANDS-ON ROBOTICS • TEAMWORK • COMPETITION
          </p>
        </motion.div>

        {/* Subheadline */}
        <motion.p
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, delay: 0.16, ease: 'easeOut' }}
          className="mt-5 max-w-2xl text-base sm:text-lg lg:text-xl leading-relaxed text-[#94A3B8]"
        >
          Walk up, pay at the Arena Desk, and pilot identical 4WD bots straight from your phone or
          laptop across <span className="text-[#F8FAFC] font-medium">Open Play</span> and{' '}
          <span className="text-[#F8FAFC] font-medium">1v1 &amp; 2v2 Knockout Tournaments</span>.
        </motion.p>

        {/* Primary Action Buttons (Zero Forms) */}
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, delay: 0.24, ease: 'easeOut' }}
          className="mt-8 flex w-full max-w-xl flex-col sm:flex-row items-stretch sm:items-center justify-center gap-4"
        >
          <motion.a
            href={buildWhatsAppShareUrl()}
            target="_blank"
            rel="noopener noreferrer"
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.97 }}
            transition={{ type: 'spring', stiffness: 450, damping: 28 }}
            className="hud-chamfer-sm inline-flex items-center justify-center gap-2.5 bg-[#00E676] px-6 py-3.5 font-display text-base font-bold italic uppercase tracking-wider text-[#0B0F19] shadow-[0_0_24px_rgba(0,230,118,0.3)] hover:bg-[#19f58b] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#00E676] cursor-pointer"
          >
            <Share2 className="h-4 w-4 stroke-[2.5]" aria-hidden="true" />
            <span>Challenge a Friend</span>
          </motion.a>

          <motion.button
            type="button"
            onClick={downloadDeskReminderIcs}
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.97 }}
            transition={{ type: 'spring', stiffness: 450, damping: 28 }}
            className="hud-chamfer-sm inline-flex items-center justify-center gap-2.5 border border-[#FFB300]/65 bg-[#111827]/95 px-6 py-3.5 font-display text-base font-bold italic uppercase tracking-wider text-[#FFB300] hover:bg-[#FFB300]/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FFB300] cursor-pointer"
          >
            <CalendarPlus className="h-4 w-4 stroke-[2.2]" aria-hidden="true" />
            <span>Remind Me (Desk Opening)</span>
          </motion.button>
        </motion.div>

        <p className="mt-3 font-mono-hud text-[11px] tracking-wider text-[#94A3B8]">
          STRICTLY ON-SPOT IRL WALK-IN AT THE ARENA DESK • ZERO ONLINE FORMS
        </p>
      </div>

      {/* Bottom Live HUD Telemetry Strip */}
      <div className="relative z-10 mx-auto w-full max-w-6xl px-4 pb-6 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {TELEMETRY_PILLS.map((item, idx) => {
            const Icon = item.icon;
            return (
              <motion.div
                key={item.label}
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4, delay: 0.3 + idx * 0.06, ease: 'easeOut' }}
                className="hud-chamfer hud-brackets px-4 py-3.5 flex items-center gap-3.5"
              >
                <div className="flex h-10 w-10 shrink-0 items-center justify-center border border-[#00E676]/30 bg-[#0B0F19] hud-chamfer-sm">
                  <Icon className={`h-5 w-5 ${item.accent}`} aria-hidden="true" />
                </div>
                <div className="min-w-0">
                  <div className="font-mono-hud text-xs sm:text-sm font-bold tracking-wider text-[#F8FAFC] truncate">
                    {item.label}
                  </div>
                  <div className="font-mono-hud text-[10px] tracking-[0.16em] text-[#94A3B8]">
                    {item.sub}
                  </div>
                </div>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
