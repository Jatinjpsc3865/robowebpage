import { useEffect, useState } from 'react';
import { playUiTick } from '../utils/sfx';

interface NavItem {
  id: string;
  label: string;
}

const NAV_ITEMS: NavItem[] = [
  { id: 'hero-pitch', label: 'PITCH' },
  { id: 'event-formats', label: 'OPEN PLAY' },
  { id: 'tournament', label: 'TOURNAMENT' },
  { id: 'bot-blueprint', label: 'BOT CAD' },
  { id: 'schedule-and-rules', label: 'SCHEDULE' },
  { id: 'walk-in-protocol', label: 'WALK-IN' },
];

export function FloatingHudDock() {
  const [activeId, setActiveId] = useState<string>('hero-pitch');

  useEffect(() => {
    let rafId: number | null = null;

    const updateActive = () => {
      rafId = null;
      const probeY = window.innerHeight * 0.42;
      let bestId = NAV_ITEMS[0].id;
      let bestDist = Infinity;

      for (const item of NAV_ITEMS) {
        const el = document.getElementById(item.id);
        if (!el) continue;
        const rect = el.getBoundingClientRect();
        if (rect.top <= probeY && rect.bottom >= probeY) {
          // Prefer more specific child target (#tournament) when inside #event-formats
          bestId = item.id;
          bestDist = 0;
        } else if (bestDist > 0) {
          const dist = Math.min(Math.abs(rect.top - probeY), Math.abs(rect.bottom - probeY));
          if (dist < bestDist) {
            bestDist = dist;
            bestId = item.id;
          }
        }
      }

      setActiveId((prev) => (prev === bestId ? prev : bestId));
    };

    const schedule = () => {
      if (rafId !== null) return;
      rafId = window.requestAnimationFrame(updateActive);
    };

    updateActive();
    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule, { passive: true });

    return () => {
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', schedule);
      if (rafId !== null) {
        window.cancelAnimationFrame(rafId);
      }
    };
  }, []);

  const handleJump = (id: string) => {
    playUiTick();
    setActiveId(id);
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <nav
      aria-label="Quick section navigation"
      style={{ bottom: 'calc(0.75rem + env(safe-area-inset-bottom))' }}
      className="fixed left-1/2 -translate-x-1/2 z-40 max-w-[calc(100vw-0.75rem)] pb-[env(safe-area-inset-bottom)]"
    >
      <div className="no-scrollbar flex items-center gap-1 overflow-x-auto rounded-full border border-[#00E676]/35 bg-[#0B0F19]/85 px-2 py-1.5 backdrop-blur-md shadow-[0_12px_36px_rgba(0,0,0,0.65)]">
        {NAV_ITEMS.map((item) => {
          const isActive = activeId === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => handleJump(item.id)}
              aria-current={isActive ? 'location' : undefined}
              className={`shrink-0 rounded-full px-2.5 sm:px-3 py-1 font-mono-hud text-[10px] sm:text-[11px] font-bold tracking-wider transition-colors cursor-pointer ${
                isActive
                  ? 'bg-[#00E676] text-[#0B0F19]'
                  : 'text-[#94A3B8] hover:text-[#F8FAFC] hover:bg-white/5'
              }`}
            >
              {item.label}
            </button>
          );
        })}
      </div>
    </nav>
  );
}
