import { BroadcastTicker } from './components/BroadcastTicker';
import { HeroArena } from './components/HeroArena';
import { EventFormatsAndPrizes } from './components/EventFormatsAndPrizes';
import { WalkInProtocol } from './components/WalkInProtocol';
import { BotBlueprintScroll } from './components/BotBlueprintScroll';
import { ControllerRig } from './components/ControllerRig';
import { ScheduleAndRules } from './components/ScheduleAndRules';
import { CertificatePreview } from './components/CertificatePreview';
import { TelemetryBootScreen } from './components/TelemetryBootScreen';
import { KickoffSweepDivider } from './components/KickoffSweepDivider';
import { FloatingHudDock } from './components/FloatingHudDock';

export function App() {
  return (
    <div className="min-h-screen w-full overflow-x-clip bg-[#0B0F19] text-[#F8FAFC]">
      <TelemetryBootScreen />
      <BroadcastTicker />
      <main>
        <HeroArena />

        {/* Unified Below-Hero Ambient Telemetry Backdrop (sticky-safe, GPU-composited) */}
        <div className="relative ambient-blueprint-grid">
          <div
            aria-hidden="true"
            className="pointer-events-none sticky top-0 z-0 h-dvh-safe -mb-[100dvh] w-full overflow-hidden"
          >
            <div className="ambient-radar-pulse h-full w-full" />
          </div>

          <div className="relative z-10">
            <KickoffSweepDivider label="ARENA MODES" />
            <EventFormatsAndPrizes />
            <KickoffSweepDivider label="DESK PROTOCOL" />
            <WalkInProtocol />
            <KickoffSweepDivider label="HARDWARE CAD" />
            <BotBlueprintScroll />
            <KickoffSweepDivider label="LIVE RIG" />
            <ControllerRig />
            <KickoffSweepDivider label="TIMETABLE & RULES" />
            <ScheduleAndRules />
            <KickoffSweepDivider label="RECOGNITION" />
            <CertificatePreview />
          </div>
        </div>
      </main>
      <footer className="border-t border-[#00E676]/20 bg-[#0B0F19] pt-6 pb-20 sm:pb-24 px-4 text-center">
        <p className="font-mono-hud text-[11px] uppercase tracking-[0.18em] text-[#94A3B8]">
          ROBO-FOOTBALL // REMOTE-CONTROLLED ROBOT FOOTBALL EVENT • ON-SPOT IRL DESK REGISTRATION ONLY
        </p>
      </footer>
      <FloatingHudDock />
    </div>
  );
}

export default App;
