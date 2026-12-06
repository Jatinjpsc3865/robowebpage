import { useEffect, useRef, useState } from 'react';
import { Award, Bot, Clock, Info, Medal, Swords, Trophy, Users, Zap } from 'lucide-react';
import { AnimatePresence, motion } from 'framer-motion';
import { GoalImpactHeader } from './GoalImpactHeader';
import { HudTiltCard } from './HudTiltCard';
import { TournamentBracket } from './TournamentBracket';
import { OdometerNumber } from './OdometerNumber';
import { triggerCtaShockwave } from '../utils/shockwave';
import { playUiTick } from '../utils/sfx';

type EventViewMode = 'all' | 'open-play' | 'tournaments';

const VIEW_TABS: { id: EventViewMode; label: string }[] = [
  { id: 'all', label: 'SIDE-BY-SIDE VIEW' },
  { id: 'open-play', label: 'EVENT 1: OPEN PLAY' },
  { id: 'tournaments', label: 'EVENT 2: TOURNAMENTS' },
];

export function EventFormatsAndPrizes() {
  const [viewMode, setViewMode] = useState<EventViewMode>('all');
  const [cardsEntered, setCardsEntered] = useState(false);
  const cardsGridRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const el = cardsGridRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') {
      setCardsEntered(true);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setCardsEntered(true);
            observer.disconnect();
            break;
          }
        }
      },
      { threshold: 0.15 }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const showOpenPlay = viewMode === 'all' || viewMode === 'open-play';
  const showTournaments = viewMode === 'all' || viewMode === 'tournaments';

  const cardRevealStyle = (staggerIdx: number) =>
    ({
      transform: cardsEntered
        ? 'translate3d(0, 0, 0) scale(1)'
        : 'translate3d(0, 28px, 0) scale(0.96)',
      opacity: cardsEntered ? 1 : 0,
      transition: `transform 460ms cubic-bezier(0.16, 1, 0.3, 1) ${staggerIdx * 90}ms, opacity 320ms ease ${staggerIdx * 90}ms`,
    }) as const;

  return (
    <section
      id="event-formats"
      aria-labelledby="formats-heading"
      className="relative w-full border-b border-[#00E676]/20 bg-transparent py-20 sm:py-28"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        {/* Section Header + Mode Toggle */}
        <GoalImpactHeader
          eyebrow="[ EVENT FORMATS // ENTRY FEES & PRIZE POOL ]"
          title="CHOOSE YOUR ARENA MODE"
          headingId="formats-heading"
          rightSlot={
            <div
              role="tablist"
              aria-label="Event format view filter"
              className="flex flex-wrap gap-2"
            >
              {VIEW_TABS.map((tab) => {
                const active = viewMode === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onPointerDown={triggerCtaShockwave}
                    onClick={() => {
                      playUiTick();
                      setViewMode(tab.id);
                    }}
                    className={`cta-shockwave hud-chamfer-sm px-3.5 py-2 font-mono-hud text-[11px] font-bold tracking-[0.14em] border transition-colors cursor-pointer ${
                      active
                        ? 'border-[#00E676] bg-[#00E676] text-[#0B0F19]'
                        : 'border-[#00E676]/30 bg-[#111827] text-[#F8FAFC] hover:border-[#00E676]/70'
                    }`}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </div>
          }
        />

        {/* Side-by-Side Comparison Cards */}
        <div ref={cardsGridRef}>
          <AnimatePresence mode="wait">
            <motion.div
              key={viewMode}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.22, ease: 'easeOut' }}
              className={`grid grid-cols-1 gap-6 ${
                viewMode === 'all' ? 'lg:grid-cols-12' : 'max-w-4xl mx-auto'
              }`}
            >
              {/* EVENT 1: OPEN PLAY */}
              {showOpenPlay && (
                <div
                  style={cardRevealStyle(0)}
                  className={viewMode === 'all' ? 'lg:col-span-5' : ''}
                >
                  <HudTiltCard className="hud-chamfer hud-brackets pitch-grid-bg p-6 flex flex-col justify-between">
                    {/* Neon Arrival Border Glow Flash */}
                    {cardsEntered && (
                      <motion.div
                        aria-hidden="true"
                        initial={{ opacity: 0.85 }}
                        animate={{ opacity: 0 }}
                        transition={{ duration: 0.65, delay: 0.1, ease: 'easeOut' }}
                        className="pointer-events-none absolute inset-0 z-10 border-2 border-[#00E676] shadow-[inset_0_0_26px_rgba(0,230,118,0.4)]"
                      />
                    )}

                    <div>
                      <div className="flex items-start justify-between gap-3 border-b border-[#00E676]/25 pb-4">
                        <div>
                          <span className="font-mono-hud text-[11px] font-bold uppercase tracking-[0.2em] text-[#00E676] block">
                            EVENT 01 // WALK-IN FRIENDLIES
                          </span>
                          <h3 className="mt-1 font-display text-2xl sm:text-3xl font-bold italic uppercase text-[#F8FAFC]">
                            OPEN PLAY
                          </h3>
                        </div>
                        <div className="flex h-10 w-10 shrink-0 items-center justify-center border border-[#00E676]/40 bg-[#0B0F19] hud-chamfer-sm">
                          <Zap className="h-5 w-5 text-[#00E676]" aria-hidden="true" />
                        </div>
                      </div>

                      <p className="mt-4 text-sm sm:text-base leading-relaxed text-[#94A3B8]">
                        Open to all Techfest visitors. Walk up, pay at the desk, and play friendly
                        matches—and register for Event 2 tournaments on the spot.
                      </p>

                      {/* 1v1 & 2v2 Open Play Tier Cards */}
                      <div className="mt-6 space-y-4">
                        {/* 1v1 Open Play */}
                        <div
                          style={cardRevealStyle(1)}
                          className="border border-[#00E676]/30 bg-[#0B0F19]/90 p-4"
                        >
                          <div className="flex items-center justify-between gap-2 border-b border-white/10 pb-2.5">
                            <div className="flex items-center gap-2">
                              <Swords className="h-4 w-4 text-[#00E676]" aria-hidden="true" />
                              <span className="font-display text-lg font-bold italic uppercase text-[#F8FAFC]">
                                1v1 OPEN PLAY
                              </span>
                            </div>
                            <span className="font-mono-hud text-base sm:text-lg font-bold text-[#00E676]">
                              <OdometerNumber value={50} prefix="₹" />{' '}
                              <span className="text-xs font-normal text-[#94A3B8]">/ player</span>
                            </span>
                          </div>

                          <div className="mt-3 grid grid-cols-1 sm:grid-cols-2 gap-2 font-mono-hud text-xs text-[#94A3B8]">
                            <div className="flex items-center gap-2">
                              <Bot className="h-3.5 w-3.5 text-[#00E676] shrink-0" aria-hidden="true" />
                              <span>2 robots in play</span>
                            </div>
                            <div className="flex items-center gap-2">
                              <Clock className="h-3.5 w-3.5 text-[#00E676] shrink-0" aria-hidden="true" />
                              <span>
                                <OdometerNumber value={8} suffix=" MIN" /> (2 × 4-min halves)
                              </span>
                            </div>
                          </div>
                        </div>

                        {/* 2v2 Open Play */}
                        <div
                          style={cardRevealStyle(2)}
                          className="border border-[#00E676]/30 bg-[#0B0F19]/90 p-4"
                        >
                          <div className="flex items-center justify-between gap-2 border-b border-white/10 pb-2.5">
                            <div className="flex items-center gap-2">
                              <Users className="h-4 w-4 text-[#00E676]" aria-hidden="true" />
                              <span className="font-display text-lg font-bold italic uppercase text-[#F8FAFC]">
                                2v2 OPEN PLAY
                              </span>
                            </div>
                            <span className="font-mono-hud text-base sm:text-lg font-bold text-[#00E676]">
                              <OdometerNumber value={100} prefix="₹" />{' '}
                              <span className="text-xs font-normal text-[#94A3B8]">/ team</span>
                            </span>
                          </div>

                          <div className="mt-3 grid grid-cols-1 sm:grid-cols-2 gap-2 font-mono-hud text-xs text-[#94A3B8]">
                            <div className="flex items-center gap-2">
                              <Bot className="h-3.5 w-3.5 text-[#00E676] shrink-0" aria-hidden="true" />
                              <span>4 robots in play</span>
                            </div>
                            <div className="flex items-center gap-2">
                              <Clock className="h-3.5 w-3.5 text-[#00E676] shrink-0" aria-hidden="true" />
                              <span>
                                <OdometerNumber value={8} suffix=" MIN" /> (2 × 4-min halves)
                              </span>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>

                    <div className="mt-6 border-t border-white/10 pt-3.5 flex items-center justify-between font-mono-hud text-[11px] tracking-wider text-[#94A3B8]">
                      <span>DAYS 1, 2 &amp; 3</span>
                      <span className="text-[#00E676]">PAY &amp; PLAY AT DESK</span>
                    </div>
                  </HudTiltCard>
                </div>
              )}

              {/* EVENT 2: KNOCKOUT TOURNAMENTS */}
              {showTournaments && (
                <div
                  style={cardRevealStyle(1)}
                  className={viewMode === 'all' ? 'lg:col-span-7' : ''}
                >
                  <HudTiltCard
                    accentColor="#FFB300"
                    glareRgb="255, 179, 0"
                    className="hud-chamfer hud-brackets pitch-grid-bg p-6 flex flex-col justify-between border-[#FFB300]/45"
                  >
                    {/* Neon Arrival Border Glow Flash */}
                    {cardsEntered && (
                      <motion.div
                        aria-hidden="true"
                        initial={{ opacity: 0.85 }}
                        animate={{ opacity: 0 }}
                        transition={{ duration: 0.65, delay: 0.2, ease: 'easeOut' }}
                        className="pointer-events-none absolute inset-0 z-10 border-2 border-[#FFB300] shadow-[inset_0_0_26px_rgba(255,179,0,0.35)]"
                      />
                    )}

                    <div>
                      <div className="flex items-start justify-between gap-3 border-b border-[#FFB300]/30 pb-4">
                        <div>
                          <span className="font-mono-hud text-[11px] font-bold uppercase tracking-[0.2em] text-[#FFB300] block">
                            EVENT 02 // SINGLE-ELIMINATION BRACKETS
                          </span>
                          <h3 className="mt-1 font-display text-2xl sm:text-3xl font-bold italic uppercase text-[#F8FAFC]">
                            KNOCKOUT TOURNAMENTS
                          </h3>
                        </div>
                        <div className="flex items-center gap-2">
                          <span className="hidden sm:inline-block font-mono-hud text-[11px] font-bold tracking-wider border border-[#FFB300]/50 bg-[#FFB300]/15 text-[#FFB300] px-2.5 py-1 hud-chamfer-sm">
                            <OdometerNumber value={4700} prefix="₹" suffix="+" formatLocale /> POOL
                          </span>
                          <div className="flex h-10 w-10 shrink-0 items-center justify-center border border-[#FFB300]/45 bg-[#0B0F19] hud-chamfer-sm">
                            <Trophy className="h-5 w-5 text-[#FFB300]" aria-hidden="true" />
                          </div>
                        </div>
                      </div>

                      <p className="mt-4 text-sm sm:text-base leading-relaxed text-[#94A3B8]">
                        Separate Single-Elimination Knockout Brackets for{' '}
                        <span className="text-[#F8FAFC] font-medium">1v1</span> and{' '}
                        <span className="text-[#F8FAFC] font-medium">2v2</span>. One match conducted
                        at a time. All matches run{' '}
                        <span className="text-[#F8FAFC] font-medium">
                          8 minutes (2 × 4-minute halves)
                        </span>
                        .
                      </p>

                      {/* 1v1 & 2v2 Tournament Bracket Cards */}
                      <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2">
                        {/* 1v1 Tournament */}
                        <div
                          style={cardRevealStyle(2)}
                          className="relative border border-[#FFB300]/35 bg-[#0B0F19]/95 p-4 flex flex-col justify-between"
                        >
                          <div>
                            <div className="flex items-center justify-between gap-2 border-b border-white/10 pb-2.5">
                              <div className="flex items-center gap-2">
                                <span className="font-display text-xl font-bold italic uppercase text-[#F8FAFC]">
                                  1v1 TOURNAMENT
                                </span>
                                {/* Animated Pulsing VS Spark Indicator */}
                                <motion.span
                                  aria-hidden="true"
                                  animate={{ scale: [1, 1.12, 1], opacity: [0.7, 1, 0.7] }}
                                  transition={{ duration: 1.8, repeat: Infinity, ease: 'easeInOut' }}
                                  className="font-mono-hud text-[9px] font-bold tracking-widest border border-[#00E676]/50 bg-[#00E676]/15 text-[#00E676] px-1.5 py-0.5"
                                >
                                  VS
                                </motion.span>
                              </div>
                              <span className="font-mono-hud text-[10px] font-bold tracking-wider bg-[#00E676]/15 border border-[#00E676]/40 text-[#00E676] px-2 py-0.5">
                                DAY 2 (~3 HRS)
                              </span>
                            </div>

                            <div className="mt-3 flex items-baseline justify-between">
                              <span className="font-mono-hud text-[11px] uppercase tracking-wider text-[#94A3B8]">
                                ENTRY FEE
                              </span>
                              <span className="font-mono-hud text-xl font-bold text-[#FFB300]">
                                <OdometerNumber value={200} prefix="₹" />{' '}
                                <span className="text-xs font-normal text-[#94A3B8]">/ player</span>
                              </span>
                            </div>

                            <div className="mt-2.5 space-y-1.5 font-mono-hud text-[11px] text-[#94A3B8]">
                              <div>
                                • Target Slots:{' '}
                                <span className="text-[#F8FAFC]">
                                  <OdometerNumber value={16} /> players (Min 12 entries)
                                </span>
                              </div>
                              <div>
                                • Match Duration:{' '}
                                <span className="text-[#F8FAFC]">
                                  <OdometerNumber value={8} suffix=" MIN" /> (2 × 4-min halves)
                                </span>
                              </div>
                            </div>
                          </div>

                          {/* 1v1 Prizes */}
                          <div className="mt-4 space-y-2 border-t border-white/10 pt-3">
                            <div className="flex items-center justify-between border border-[#FFB300]/40 bg-[#FFB300]/10 px-3 py-2">
                              <span className="inline-flex items-center gap-1.5 font-mono-hud text-xs font-bold text-[#FFB300]">
                                <Trophy className="h-3.5 w-3.5" aria-hidden="true" />
                                1ST PRIZE
                              </span>
                              <span className="font-mono-hud text-xs sm:text-sm font-bold text-[#F8FAFC]">
                                ₹1,200 + Certificate
                              </span>
                            </div>
                            <div className="flex items-center justify-between border border-white/15 bg-[#111827] px-3 py-2">
                              <span className="inline-flex items-center gap-1.5 font-mono-hud text-xs font-bold text-[#94A3B8]">
                                <Medal className="h-3.5 w-3.5 text-[#00E676]" aria-hidden="true" />
                                2ND PRIZE
                              </span>
                              <span className="font-mono-hud text-xs sm:text-sm font-bold text-[#F8FAFC]">
                                ₹800 + Certificate
                              </span>
                            </div>
                          </div>
                        </div>

                        {/* 2v2 Tournament */}
                        <div
                          style={cardRevealStyle(3)}
                          className="relative border border-[#FFB300]/35 bg-[#0B0F19]/95 p-4 flex flex-col justify-between"
                        >
                          <div>
                            <div className="flex items-center justify-between gap-2 border-b border-white/10 pb-2.5">
                              <div className="flex items-center gap-2">
                                <span className="font-display text-xl font-bold italic uppercase text-[#F8FAFC]">
                                  2v2 TOURNAMENT
                                </span>
                                {/* Animated Pulsing VS Spark Indicator */}
                                <motion.span
                                  aria-hidden="true"
                                  animate={{ scale: [1, 1.12, 1], opacity: [0.7, 1, 0.7] }}
                                  transition={{
                                    duration: 1.8,
                                    delay: 0.4,
                                    repeat: Infinity,
                                    ease: 'easeInOut',
                                  }}
                                  className="font-mono-hud text-[9px] font-bold tracking-widest border border-[#FFB300]/50 bg-[#FFB300]/15 text-[#FFB300] px-1.5 py-0.5"
                                >
                                  VS
                                </motion.span>
                              </div>
                              <span className="font-mono-hud text-[10px] font-bold tracking-wider bg-[#FF1744]/15 border border-[#FF1744]/40 text-[#FF1744] px-2 py-0.5">
                                DAY 3 (~3 HRS)
                              </span>
                            </div>

                            <div className="mt-3 flex items-baseline justify-between">
                              <span className="font-mono-hud text-[11px] uppercase tracking-wider text-[#94A3B8]">
                                ENTRY FEE
                              </span>
                              <span className="font-mono-hud text-xl font-bold text-[#FFB300]">
                                <OdometerNumber value={300} prefix="₹" />{' '}
                                <span className="text-xs font-normal text-[#94A3B8]">/ team</span>
                              </span>
                            </div>

                            <div className="mt-2.5 space-y-1.5 font-mono-hud text-[11px] text-[#94A3B8]">
                              <div>
                                • Target Slots:{' '}
                                <span className="text-[#F8FAFC]">
                                  <OdometerNumber value={16} /> teams (Min 12 entries)
                                </span>
                              </div>
                              <div>
                                • Match Duration:{' '}
                                <span className="text-[#F8FAFC]">
                                  <OdometerNumber value={8} suffix=" MIN" /> (2 × 4-min halves)
                                </span>
                              </div>
                            </div>
                          </div>

                          {/* 2v2 Prizes */}
                          <div className="mt-4 space-y-2 border-t border-white/10 pt-3">
                            <div className="flex items-center justify-between border border-[#FFB300]/40 bg-[#FFB300]/10 px-3 py-2">
                              <span className="inline-flex items-center gap-1.5 font-mono-hud text-xs font-bold text-[#FFB300]">
                                <Trophy className="h-3.5 w-3.5" aria-hidden="true" />
                                1ST PRIZE
                              </span>
                              <span className="font-mono-hud text-xs sm:text-sm font-bold text-[#F8FAFC]">
                                ₹1,700 + Certificates
                              </span>
                            </div>
                            <div className="flex items-center justify-between border border-white/15 bg-[#111827] px-3 py-2">
                              <span className="inline-flex items-center gap-1.5 font-mono-hud text-xs font-bold text-[#94A3B8]">
                                <Medal className="h-3.5 w-3.5 text-[#00E676]" aria-hidden="true" />
                                2ND PRIZE
                              </span>
                              <span className="font-mono-hud text-xs sm:text-sm font-bold text-[#F8FAFC]">
                                ₹1,000 + Certificates
                              </span>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Dynamic Prize Pool Note + Participation Certificate */}
                    <div className="mt-5 space-y-2.5 border-t border-white/10 pt-4">
                      <div className="flex items-start gap-2.5 border border-[#FFB300]/30 bg-[#0B0F19] px-3.5 py-2.5">
                        <Info className="h-4 w-4 text-[#FFB300] shrink-0 mt-0.5" aria-hidden="true" />
                        <p className="text-xs leading-relaxed text-[#94A3B8]">
                          Prize pool may increase depending on total registrations and participants
                          in each event. Final prize amounts announced after registrations close.
                        </p>
                      </div>

                      <div className="flex flex-wrap items-center justify-between gap-2 font-mono-hud text-[11px] tracking-wider">
                        <span className="inline-flex items-center gap-2 text-[#00E676] font-semibold">
                          <Award className="h-4 w-4 shrink-0" aria-hidden="true" />
                          OFFICIAL PARTICIPATION CERTIFICATE AWARDED TO ALL PARTICIPANTS
                        </span>
                        <span className="text-[#94A3B8]">NO 3RD-PLACE MATCH</span>
                      </div>
                    </div>
                  </HudTiltCard>
                </div>
              )}
            </motion.div>
          </AnimatePresence>
        </div>

        {/* Interactive Path-to-Trophy Knockout Bracket */}
        <TournamentBracket />
      </div>
    </section>
  );
}
