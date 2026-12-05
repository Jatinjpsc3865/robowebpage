import { useState } from 'react';
import { Clock, MapPin, ShieldCheck } from 'lucide-react';
import { AnimatePresence, motion } from 'framer-motion';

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
    tabLabel: 'DAY 01: KICKOFF & OPEN PLAY',
    shortLabel: 'DAY 01',
    subtitle: 'Walk-In Desk Launches • 1v1 & 2v2 Practice Runs • First Bracket Locks',
    blocks: [
      {
        time: '09:30 AM – 10:30 AM',
        title: 'Walk-In Desk Opening & Bracket Check-In',
        tag: 'DESK OPEN',
        detail: 'First-come, first-served registration opens for the 16-Squad Knockout & Open Play.',
        highlight: 'red',
      },
      {
        time: '10:30 AM – 01:30 PM',
        title: '1v1 & 2v2 Open Play Arena',
        tag: 'OPEN PLAY',
        detail: 'Drop in with your phone controller, test 4WD handling, and challenge rival squads.',
        highlight: 'green',
      },
      {
        time: '02:30 PM – 05:30 PM',
        title: 'Knockout Bracket Seeding & Exhibition Scrims',
        tag: 'SEEDING',
        detail: 'Locked squads run official calibration bouts and lock Day 2 Round of 16 fixtures.',
        highlight: 'amber',
      },
    ],
  },
  {
    id: 'day-2',
    tabLabel: 'DAY 02: KNOCKOUT QUALIFIERS',
    shortLabel: 'DAY 02',
    subtitle: 'Round of 16 Eliminations • Quarter-Final Brackets • Mid-Day Open Play',
    blocks: [
      {
        time: '09:30 AM – 10:15 AM',
        title: 'Day 2 Desk Re-Check & Standby Waitlist',
        tag: 'DESK CHECK',
        detail: 'Confirmed squads check in 10 mins prior; standby duos fill any forfeited slots.',
        highlight: 'red',
      },
      {
        time: '10:30 AM – 01:30 PM',
        title: 'Round of 16 Knockout Qualifiers',
        tag: 'R16 BRACKET',
        detail: '8 high-intensity 2v2 elimination matches (2 × 2-min halves + Golden Goal).',
        highlight: 'amber',
      },
      {
        time: '02:00 PM – 03:30 PM',
        title: '1v1 Speed-Dribble Open Play Window',
        tag: 'OPEN PLAY',
        detail: 'Arena opens between tournament blocks for walk-in solo players and fresh challengers.',
        highlight: 'green',
      },
      {
        time: '03:45 PM – 05:45 PM',
        title: 'Quarter-Finals Showdown',
        tag: 'TOP 8',
        detail: 'Top 8 squads battle for the 4 Semi-Final berths under full arena telemetry.',
        highlight: 'amber',
      },
    ],
  },
  {
    id: 'day-3',
    tabLabel: 'DAY 03: SEMIS & GRAND FINALE',
    shortLabel: 'DAY 03',
    subtitle: 'Semi-Finals • All-Star 1v1 Showcase • Championship Trophy Match',
    blocks: [
      {
        time: '10:00 AM – 11:30 AM',
        title: 'Final Open Play & Fan Showmatches',
        tag: 'OPEN PLAY',
        detail: 'Last chance for walk-in challengers to take the 4WD bots onto the turf.',
        highlight: 'green',
      },
      {
        time: '12:00 PM – 01:30 PM',
        title: 'Knockout Semi-Finals',
        tag: 'TOP 4',
        detail: 'Two back-to-back best-of-one semi-finals with live referee kill-switch oversight.',
        highlight: 'amber',
      },
      {
        time: '03:00 PM – 04:30 PM',
        title: 'Grand Finale & Championship Ceremony',
        tag: 'FINALS',
        detail: 'Crown the 4WD Robo-Football Champions at the Central Arena Pitch.',
        highlight: 'red',
      },
    ],
  },
];

const ARENA_RULES = [
  {
    num: '01',
    title: 'Match Duration: 2 × 2-Min Halves',
    detail: 'Each match runs two 2-minute halves with a 30-second side swap & battery check.',
  },
  {
    num: '02',
    title: 'Golden Goal Tiebreaker',
    detail: 'Tied at full time? Sudden-death overtime starts immediately — next goal wins.',
  },
  {
    num: '03',
    title: 'Zero Physical Interference',
    detail: 'Drivers stay behind the perimeter rail. Touching bots or the ball on pitch = instant foul.',
  },
  {
    num: '04',
    title: 'Referee Kill-Switch Authority',
    detail: 'Track marshals hold master RF cutoffs for flipped bots, battery swaps, or unsafe pins.',
  },
  {
    num: '05',
    title: 'Walk-In Forfeit Timer',
    detail: 'Report to the Arena Desk 10 mins early. A 3-minute no-show at match call forfeits the slot.',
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

export function ScheduleAndRules() {
  const [activeDayId, setActiveDayId] = useState<string>(SCHEDULE_DAYS[0].id);
  const currentDay = SCHEDULE_DAYS.find((d) => d.id === activeDayId) ?? SCHEDULE_DAYS[0];

  return (
    <section
      id="schedule-and-rules"
      aria-labelledby="schedule-heading"
      className="relative w-full bg-[#0B0F19] py-14 sm:py-20"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: 0.4, ease: 'easeOut' }}
          className="mb-10"
        >
          <p className="font-mono-hud text-xs font-semibold uppercase tracking-[0.22em] text-[#00E676]">
            [ BROADCAST SCHEDULE &amp; ARENA REGULATIONS ]
          </p>
          <h2
            id="schedule-heading"
            className="mt-1.5 font-display text-3xl sm:text-4xl lg:text-5xl font-bold italic uppercase tracking-tight text-[#F8FAFC]"
          >
            3-DAY MATCH TIMETABLE &amp; RULES
          </h2>
        </motion.div>

        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
          {/* Left 7 cols: 3-Day Schedule Tabs + Venue Pin */}
          <div className="lg:col-span-7 flex flex-col gap-5">
            {/* Day Tabs */}
            <div
              role="tablist"
              aria-label="Event schedule by day"
              className="grid grid-cols-1 sm:grid-cols-3 gap-2.5"
            >
              {SCHEDULE_DAYS.map((day) => {
                const isSelected = day.id === activeDayId;
                return (
                  <button
                    key={day.id}
                    type="button"
                    role="tab"
                    aria-selected={isSelected}
                    onClick={() => setActiveDayId(day.id)}
                    className={`hud-chamfer-sm px-3.5 py-3 text-left border transition-colors cursor-pointer ${
                      isSelected
                        ? 'border-[#00E676] bg-[#00E676] text-[#0B0F19]'
                        : 'border-[#00E676]/30 bg-[#111827] text-[#F8FAFC] hover:border-[#00E676]/70'
                    }`}
                  >
                    <div className="font-mono-hud text-[10px] font-bold tracking-[0.16em] opacity-80">
                      {day.shortLabel}
                    </div>
                    <div className="font-display text-xs sm:text-sm font-bold italic uppercase leading-tight mt-0.5">
                      {day.tabLabel.replace(`${day.shortLabel}: `, '')}
                    </div>
                  </button>
                );
              })}
            </div>

            {/* Active Day Panel */}
            <div className="hud-chamfer hud-brackets p-5 sm:p-6">
              <AnimatePresence mode="wait">
                <motion.div
                  key={currentDay.id}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  transition={{ duration: 0.22, ease: 'easeOut' }}
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#00E676]/20 pb-3 mb-4">
                    <h3 className="font-display text-lg sm:text-xl font-bold italic uppercase text-[#F8FAFC]">
                      {currentDay.tabLabel}
                    </h3>
                    <span className="font-mono-hud text-[11px] text-[#94A3B8]">
                      {currentDay.subtitle}
                    </span>
                  </div>

                  <div className="space-y-3">
                    {currentDay.blocks.map((block) => (
                      <div
                        key={block.title}
                        className="border border-white/10 bg-[#0B0F19]/90 p-3.5 sm:p-4 flex flex-col gap-2"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div className="inline-flex items-center gap-2 font-mono-hud text-xs font-semibold text-[#00E676]">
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
                        <h4 className="font-display text-base sm:text-lg font-bold italic uppercase text-[#F8FAFC]">
                          {block.title}
                        </h4>
                        <p className="text-xs sm:text-sm text-[#94A3B8] leading-relaxed">
                          {block.detail}
                        </p>
                      </div>
                    ))}
                  </div>
                </motion.div>
              </AnimatePresence>
            </div>

            {/* Arena Venue Pin Card */}
            <div className="hud-chamfer p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-[#FFB300]/35">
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
            </div>
          </div>

          {/* Right 5 cols: 5-Point Official Arena Rules */}
          <div className="lg:col-span-5">
            <div className="hud-chamfer hud-brackets pitch-grid-bg p-5 sm:p-6 h-full flex flex-col justify-between">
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
                  {ARENA_RULES.map((rule) => (
                    <li
                      key={rule.num}
                      className="border border-[#00E676]/20 bg-[#0B0F19]/90 p-3.5 flex items-start gap-3.5"
                    >
                      <span className="font-mono-hud text-sm font-bold text-[#00E676] border border-[#00E676]/40 bg-[#111827] px-2 py-1 hud-chamfer-sm shrink-0">
                        {rule.num}
                      </span>
                      <div className="min-w-0">
                        <h4 className="font-display text-sm sm:text-base font-bold italic uppercase text-[#F8FAFC]">
                          {rule.title}
                        </h4>
                        <p className="mt-1 text-xs sm:text-sm text-[#94A3B8] leading-relaxed">
                          {rule.detail}
                        </p>
                      </div>
                    </li>
                  ))}
                </ol>
              </div>

              <div className="mt-6 border-t border-white/10 pt-4 font-mono-hud text-[11px] tracking-wider text-[#94A3B8] flex items-center justify-between">
                <span>REFEREE CALLS ARE FINAL</span>
                <span className="text-[#00E676]">FAIR PLAY // 4WD</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
