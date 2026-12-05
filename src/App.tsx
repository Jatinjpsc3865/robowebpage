import { BroadcastTicker } from './components/BroadcastTicker';
import { HeroArena } from './components/HeroArena';
import { WalkInProtocol } from './components/WalkInProtocol';
import { ControllerRig } from './components/ControllerRig';
import { ScheduleAndRules } from './components/ScheduleAndRules';

export function App() {
  return (
    <div className="min-h-screen w-full overflow-x-hidden bg-[#0B0F19] text-[#F8FAFC]">
      <BroadcastTicker />
      <main>
        <HeroArena />
        <WalkInProtocol />
        <ControllerRig />
        <ScheduleAndRules />
      </main>
      <footer className="border-t border-[#00E676]/20 bg-[#0B0F19] py-6 px-4 text-center">
        <p className="font-mono-hud text-[11px] uppercase tracking-[0.18em] text-[#94A3B8]">
          ROBO-FOOTBALL // 4WD RC ARENA SHOWDOWN • IRL WALK-IN REGISTRATION ONLY • BRING YOUR SMARTPHONE
        </p>
      </footer>
    </div>
  );
}

export default App;
