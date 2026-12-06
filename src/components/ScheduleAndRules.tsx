import { useEffect, useRef, useState } from 'react';
import { ChevronDown, Clock, MapPin, ShieldCheck } from 'lucide-react';
import { AnimatePresence, motion } from 'framer-motion';
import { GoalImpactHeader } from './GoalImpactHeader';
import { HudTiltCard } from './HudTiltCard';
import { playUiTick } from '../utils/sfx';

interface ScheduleBlock {
  time: string;
  title: string;
  tag: string;
  detail: string;
  highlight?: 'green' | 'amber' | 'red';
}

interface DaySchedule {
  id: string;
  tabLabel: string;
  shortLabel: string;
  subtitle: string;
  blocks: ScheduleBlock[];
}

const SCHEDULE_DAYS: DaySchedule[] = [
  {
    id: 'day-1',
    tabLabel: 'DAY 01: OPEN PLAY & REGISTRATIONS',
    shortLabel: 'DAY 01',
    subtitle: 'Open Play (1v1 & 2v2 Walk-In Matches) + On-Spot Event 2 Tournament Registrations',
    blocks: [
      {
        time: 'WALK-IN SESSIONS',
        title: '1v1 & 2v2 Open Play (Walk-In Matches)',
        tag: 'OPEN PLAY',
        detail:
          'Open to all Techfest visitors. Walk up, pay at the Arena Desk (₹50/player for 1v1 • ₹100/team for 2v2), and play 8-minute friendly matches (2 × 4-minute halves).',
        highlight: 'green',
      },
      {
        time: 'ARENA DESK',
        title: 'On-Spot Event 2 Tournament Registrations',
        tag: 'DESK REG OPEN',
        detail:
          'Lock your slot on the spot for the 1v1 Knockout (₹200/player) and 2v2 Knockout (₹300/team) brackets. Target 16 slots per bracket (minimum 12 entries required).',
        highlight: 'red',
      },
      {
        time: 'BROWSER CONTROL',
        title: 'ESP32/ESP8266 Wi-Fi Pairing & Bot Allocation',
        tag: 'ZERO APP INSTALL',
        detail:
          'Connect your smartphone or laptop to the dedicated arena Wi-Fi and test one of 6 identical organiser-supplied 4WD bots (with 2 dedicated backup bots on standby).',
        highlight: 'amber',
      },
    ],
  },
  {
    id: 'day-2',
    tabLabel: 'DAY 02: OPEN PLAY & 1V1 TOURNAMENT',
    shortLabel: 'DAY 02',
    subtitle: 'Open Play + 1v1 Knockout Tournament (~3 hours)',
    blocks: [
      {
        time: 'WALK-IN SESSIONS',
        title: '1v1 & 2v2 Open Play Matches',
        tag: 'OPEN PLAY',
        detail:
          'Friendly walk-in matches continue at the Arena Desk (₹50/player for 1v1 • ₹100/team for 2v2). All matches run 8 minutes total (2 × 4-minute halves).',
        highlight: 'green',
      },
      {
        time: '~3 HOURS • KNOCKOUT',
        title: '1v1 Knockout Tournament',
        tag: '1V1 BRACKET',
        detail:
          'Single-elimination bracket for 16 target players (min 12 entries). One match at a time, 8 minutes (2 × 4-minute halves), no third-place match. Prizes: ₹1,200 (1st) & ₹800 (2nd) + Certificates.',
        highlight: 'amber',
      },
    ],
  },
  {
    id: 'day-3',
    tabLabel: 'DAY 03: 2V2 TOURNAMENT & FINALS',
    shortLabel: 'DAY 03',
    subtitle: 'Open Play + 2v2 Knockout Tournament, Grand Finals & Prize Distribution (~3 hours)',
    blocks: [
      {
        time: 'WALK-IN SESSIONS',
        title: 'Final Day Open Play Matches',
        tag: 'OPEN PLAY',
        detail:
          'Walk-in 1v1 (2 robots in play) and 2v2 (4 robots in play) friendly matches—8 minutes total (2 × 4-minute halves).',
        highlight: 'green',
      },
      {
        time: '~3 HOURS • KNOCKOUT',
        title: '2v2 Knockout Tournament',
        tag: '2V2 BRACKET',
        detail:
          'Single-elimination bracket for 16 target teams (min 12 entries). Four active bots on pitch, one match at a time (2 × 4-minute halves, no third-place playoff).',
        highlight: 'amber',
      },
      {
        time: 'GRAND FINALE',
        title: 'Grand Finals & Prize Distribution',
        tag: 'FINALS & PRIZES',
        detail:
          'Championship match for ₹1,700 (1st) & ₹1,000 (2nd) + Certificates, final prize pool announcement, and Official Participation Certificates for all participants.',
        highlight: 'red',
      },
    ],
  },
];

interface ArenaRule {
  num: string;
  title: string;
  detail: string;
  highlightBadge?: string;
}

const ARENA_RULES: ArenaRule[] = [
  {
    num: '01',
    title: 'Identical Organiser Bots',
    detail: 'All players use identical organiser-supplied 4WD robots (no personal bots allowed).',
    highlightBadge: '6 IDENTICAL BOTS',
  },
  {
    num: '02',
    title: 'Match Format',
    detail:
      'All Open Play and Tournament matches run for 8 minutes (two 4-minute halves), played one match at a time.',
    highlightBadge: '2 × 4-MINUTE HALVES',
  },
  {
    num: '03',
    title: 'Single-Elimination & No 3rd-Place Match',
    detail: 'Tournament brackets follow single elimination with no third-place playoff.',
    highlightBadge: 'NO 3RD-PLACE MATCH',
  },
  {
    num: '04',
    title: 'Minimum Bracket Threshold',
    detail:
      'Target minimum of 12 entries per bracket; otherwise, the bracket may be merged or postponed.',
    highlightBadge: '12-ENTRY MINIMUM RULE',
  },
  {
    num: '05',
    title: 'Referee Authority',
    detail: 'Referee decisions on the pitch are final.',
  },
];

function getTagClasses(highlight?: ScheduleBlock['highlight']) {
  if (highlight === 'red') {
    return 'border-[#FF1744]/50 bg-[#FF1744]/15 text-[#FF1744]';
  }
  if (highlight === 'amber') {
    return 'border-[#FFB300]/50 bg-[#FFB300]/15 text-[#FFB300]';
  }
  return 'border-[#00E676]/50 bg-[#00E676]/15 text-[#00E676]';
}

const DAY_THRESHOLDS = [0.12, 0.48, 0.82];

export function ScheduleAndRules() {
  const timelineRef = useRef<HTMLDivElement | null>(null);
  const [timelineProgress, setTimelineProgress] = useState(0);
  const [openRules, setOpenRules] = useState<Record<string, boolean>>({
    '01': true,
    '02': true,
    '03': true,
    '04': true,
    '05': true,
  });

  useEffect(() => {
    let rafId: number | null = null;

    const measure = () => {
      rafId = null;
      const el = timelineRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const startY = window.innerHeight * 0.78;
      const endY = window.innerHeight * 0.28;
      const travel = Math.max(1, rect.height + (startY - endY) * 0.35);
      const raw = (startY - rect.top) / travel;
      const clamped = Math.max(0, Math.min(1, raw));
      setTimelineProgress((prev) => (Math.abs(prev - clamped) < 0.004 ? prev : clamped));
    };

    const schedule = () => {
      if (rafId !== null) return;
      rafId = window.requestAnimationFrame(measure);
    };

    measure();
    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule, { passive: true });

    return () => {
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', schedule);
      if (rafId !== null) window.cancelAnimationFrame(rafId);
    };
  }, []);

  const toggleRule = (num: string) => {
    playUiTick();
    setOpenRules((prev) => ({ ...prev, [num]: !prev[num] }));
  };

  return (
    <section
      id="schedule-and-rules"
      aria-labelledby="schedule-heading"
      className="relative w-full bg-transparent py-20 sm:py-28"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <GoalImpactHeader
          eyebrow="[ BROADCAST SCHEDULE & ARENA REGULATIONS ]"
          title="3-DAY MATCH TIMETABLE & RULES"
          headingId="schedule-heading"
        />

        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
          {/* Left 7 cols: Scroll-Driven Neon Laser Timeline + Venue Pin */}
          <div className="lg:col-span-7 flex flex-col gap-6">
            <div ref={timelineRef} className="relative pl-7 sm:pl-9 space-y-5">
              {/* Vertical Progress Track + Glowing #00FF88 Fill Line */}
              <div
                aria-hidden="true"
                className="absolute left-[11px] sm:left-[15px] top-4 bottom-4 w-[2px] bg-[#1E293B]"
              >
                <div
                  className="h-full w-full bg-[#00FF88] shadow-[0_0_12px_rgba(0,255,136,0.75)]"
                  style={{
                    transformOrigin: 'top',
                    transform: `scaleY(${timelineProgress})`,
                    transition: 'transform 80ms linear',
                  }}
                />
              </div>

              {SCHEDULE_DAYS.map((day, idx) => {
                const isLit = timelineProgress >= DAY_THRESHOLDS[idx];
                return (
                  <div key={day.id} className="relative">
                    {/* Timeline Day Node + Pulsing Sonar Ring */}
                    <div
                      aria-hidden="true"
                      className="absolute -left-7 sm:-left-9 top-6 flex h-6 w-6 sm:h-8 sm:w-8 items-center justify-center"
                    >
                      {isLit && (
                        <motion.span
                          animate={{ scale: [1, 1.9], opacity: [0.75, 0] }}
                          transition={{ duration: 1.6, repeat: Infinity, ease: 'easeOut' }}
                          className="absolute inset-0 rounded-full border border-[#00FF88]"
                        />
                      )}
                      <span
                        className={`relative h-3 w-3 rounded-full border-2 transition-colors duration-300 ${
                          isLit
                            ? 'border-[#00FF88] bg-[#00FF88] shadow-[0_0_12px_#00FF88]'
                            : 'border-[#475569] bg-[#0B0F19]'
                        }`}
                      />
                    </div>

                    {/* Day Card (opacity: 0.55 dimmed -> 1.0 illuminated, zero horizontal shift) */}
                    <div
                      style={{
                        opacity: isLit ? 1 : 0.55,
                        transition: 'opacity 320ms ease',
                      }}
                    >
                      <HudTiltCard
                        as="div"
                        accentColor={isLit ? '#00FF88' : '#00E676'}
                        className={`hud-chamfer hud-brackets p-4 sm:p-5 transition-colors ${
                          isLit ? 'border-[#00FF88]/55' : 'border-white/10'
                        }`}
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#00E676]/20 pb-2.5 mb-3">
                          <div className="flex items-center gap-2.5">
                            <span
                              className={`font-mono-hud text-[10px] font-bold px-2 py-0.5 border ${
                                isLit
                                  ? 'border-[#00FF88] bg-[#00FF88]/15 text-[#00FF88]'
                                  : 'border-white/15 bg-[#0B0F19] text-[#94A3B8]'
                              }`}
                            >
                              {day.shortLabel}
                            </span>
                            <h3 className="font-display text-base sm:text-lg font-bold italic uppercase text-[#F8FAFC]">
                              {day.tabLabel.replace(`${day.shortLabel}: `, '')}
                            </h3>
                          </div>
                          <span className="font-mono-hud text-[11px] text-[#94A3B8]">
                            {day.subtitle}
                          </span>
                        </div>

                        <div className="space-y-2.5">
                          {day.blocks.map((block) => (
                            <div
                              key={block.title}
                              className="border border-white/10 bg-[#0B0F19]/90 p-3 flex flex-col gap-1.5"
                            >
                              <div className="flex flex-wrap items-center justify-between gap-2">
                                <div className="inline-flex items-center gap-1.5 font-mono-hud text-[11px] font-semibold text-[#00E676]">
                                  <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                                  <span>{block.time}</span>
                                </div>
                                <span
                                  className={`font-mono-hud text-[10px] font-bold tracking-[0.15em] px-2 py-0.5 border hud-chamfer-sm ${getTagClasses(
                                    block.highlight
                                  )}`}
                                >
                                  {block.tag}
                                </span>
                              </div>
                              <h4 className="font-display text-sm sm:text-base font-bold italic uppercase text-[#F8FAFC]">
                                {block.title}
                              </h4>
                              <p className="text-xs text-[#94A3B8] leading-relaxed">
                                {block.detail}
                              </p>
                            </div>
                          ))}
                        </div>
                      </HudTiltCard>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Arena Venue Pin Card */}
            <HudTiltCard
              as="div"
              accentColor="#FFB300"
              glareRgb="255, 179, 0"
              className="hud-chamfer p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-[#FFB300]/35"
            >
              <div className="flex items-start gap-3.5">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center border border-[#FFB300]/45 bg-[#0B0F19] hud-chamfer-sm">
                  <MapPin className="h-5 w-5 text-[#FFB300]" aria-hidden="true" />
                </div>
                <div>
                  <span className="font-mono-hud text-[10px] uppercase tracking-[0.2em] text-[#FFB300]">
                    ARENA VENUE PIN
                  </span>
                  <h3 className="font-display text-lg font-bold italic uppercase text-[#F8FAFC]">
                    CENTRAL ROBO-ARENA • MAIN TECHFEST QUAD
                  </h3>
                  <p className="text-xs sm:text-sm text-[#94A3B8]">
                    Walk-In Desk sits directly beside the floodlit 4WD turf enclosure.
                  </p>
                </div>
              </div>
              <div className="font-mono-hud text-xs text-[#00E676] border border-[#00E676]/35 bg-[#0B0F19] px-3 py-2 hud-chamfer-sm shrink-0 self-start sm:self-center">
                GATE_02 // ARENA DESK
              </div>
            </HudTiltCard>
          </div>

          {/* Right 5 cols: 5-Point Official Arena Rules */}
          <div className="lg:col-span-5">
            <HudTiltCard as="div" className="hud-chamfer hud-brackets pitch-grid-bg p-5 sm:p-6 h-full flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between border-b border-[#00E676]/25 pb-3 mb-5">
                  <div>
                    <span className="font-mono-hud text-[10px] uppercase tracking-[0.2em] text-[#FFB300] block">
                      RULEBOOK // COMPACT HUD
                    </span>
                    <h3 className="font-display text-xl sm:text-2xl font-bold italic uppercase text-[#F8FAFC]">
                      OFFICIAL ARENA RULES
                    </h3>
                  </div>
                  <ShieldCheck className="h-6 w-6 text-[#00E676]" aria-hidden="true" />
                </div>

                <ol className="space-y-3">
                  {ARENA_RULES.map((rule) => {
                    const isOpen = !!openRules[rule.num];
                    return (
                      <li
                        key={rule.num}
                        className="border border-[#00E676]/25 bg-[#0B0F19]/90"
                      >
                        <button
                          type="button"
                          aria-expanded={isOpen}
                          onClick={() => toggleRule(rule.num)}
                          className="w-full p-3.5 flex items-start justify-between gap-3 text-left cursor-pointer hover:bg-[#111827]/60 transition-colors"
                        >
                          <div className="flex items-start gap-3 min-w-0">
                            <span className="font-mono-hud text-sm font-bold text-[#00E676] border border-[#00E676]/40 bg-[#111827] px-2 py-1 hud-chamfer-sm shrink-0">
                              {rule.num}
                            </span>
                            <div className="min-w-0">
                              <h4 className="font-display text-sm sm:text-base font-bold italic uppercase text-[#F8FAFC]">
                                {rule.title}
                              </h4>
                              {rule.highlightBadge && (
                                <span className="mt-1 inline-block font-mono-hud text-[10px] font-bold tracking-[0.14em] border border-[#FFB300]/50 bg-[#FFB300]/15 text-[#FFB300] px-2 py-0.5">
                                  {rule.highlightBadge}
                                </span>
                              )}
                            </div>
                          </div>
                          <ChevronDown
                            className={`h-4 w-4 text-[#00E676] shrink-0 mt-1 transition-transform duration-200 ${
                              isOpen ? 'rotate-180' : ''
                            }`}
                            aria-hidden="true"
                          />
                        </button>

                        <AnimatePresence initial={false}>
                          {isOpen && (
                            <motion.div
                              initial={{ opacity: 0, y: -4 }}
                              animate={{ opacity: 1, y: 0 }}
                              exit={{ opacity: 0, y: -4 }}
                              transition={{ duration: 0.18, ease: 'easeOut' }}
                              className="px-3.5 pb-3.5 pl-14 border-t border-white/5 pt-2"
                            >
                              <p className="text-xs sm:text-sm text-[#94A3B8] leading-relaxed">
                                {rule.detail}
                              </p>
                            </motion.div>
                          )}
                        </AnimatePresence>
                      </li>
                    );
                  })}
                </ol>
              </div>

              <div className="mt-6 border-t border-white/10 pt-4 font-mono-hud text-[11px] tracking-wider text-[#94A3B8] flex items-center justify-between">
                <span>REFEREE CALLS ARE FINAL</span>
                <span className="text-[#00E676]">FAIR PLAY // 4WD</span>
              </div>
            </HudTiltCard>
          </div>
        </div>
      </div>
    </section>
  );
}
