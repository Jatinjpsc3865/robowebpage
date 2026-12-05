import { BroadcastTicker } from './components/BroadcastTicker';
import { HeroArena } from './components/HeroArena';
import { EventFormatsAndPrizes } from './components/EventFormatsAndPrizes';
import { WalkInProtocol } from './components/WalkInProtocol';
import { BotBlueprintScroll } from './components/BotBlueprintScroll';
import { ControllerRig } from './components/ControllerRig';
import { ScheduleAndRules } from './components/ScheduleAndRules';
import { CertificatePreview } from './components/CertificatePreview';

export function App() {
  return (
    <div className="min-h-screen w-full overflow-x-hidden bg-[#0B0F19] text-[#F8FAFC]">
      <BroadcastTicker />
      <main>
        <HeroArena />
        <EventFormatsAndPrizes />
        <WalkInProtocol />
        <BotBlueprintScroll />
        <ControllerRig />
        <ScheduleAndRules />
        <CertificatePreview />
      </main>
      <footer className="border-t border-[#00E676]/20 bg-[#0B0F19] py-6 px-4 text-center">
        <p className="font-mono-hud text-[11px] uppercase tracking-[0.18em] text-[#94A3B8]">
          ROBO-FOOTBALL // REMOTE-CONTROLLED ROBOT FOOTBALL EVENT • ON-SPOT IRL DESK REGISTRATION ONLY
        </p>
      </footer>
    </div>
  );
}

export default App;
