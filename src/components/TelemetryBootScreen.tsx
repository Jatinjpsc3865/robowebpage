import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { playUiTick } from '../utils/sfx';

type BootPhase = 'arming' | 'splitting' | 'done';

function getTelemetryStatus(pct: number): string {
  if (pct < 34) return 'INIT ESP32_AP // CH-01';
  if (pct < 72) return 'ARMING L298N H-BRIDGE';
  return 'PITCH TELEMETRY ONLINE';
}

export function TelemetryBootScreen() {
  const [phase, setPhase] = useState<BootPhase>(() => {
    if (
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
    ) {
      return 'done';
    }
    return 'arming';
  });
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    if (phase !== 'arming') return;

    const DURATION_MS = 1500;
    const start = performance.now();
    let rafId = 0;

    const step = (now: number) => {
      const elapsed = now - start;
      const pct = Math.min(100, (elapsed / DURATION_MS) * 100);
      setProgress(pct);

      if (pct >= 100) {
        setPhase('splitting');
        return;
      }
      rafId = window.requestAnimationFrame(step);
    };

    rafId = window.requestAnimationFrame(step);
    return () => window.cancelAnimationFrame(rafId);
  }, [phase]);

  useEffect(() => {
    if (phase !== 'splitting') return;
    const timer = window.setTimeout(() => setPhase('done'), 460);
    return () => window.clearTimeout(timer);
  }, [phase]);

  if (phase === 'done') return null;

  const pctInt = Math.round(progress);
  const statusText = getTelemetryStatus(pctInt);
  const isSplitting = phase === 'splitting';

  const handleSkip = () => {
    playUiTick();
    setProgress(100);
    setPhase('splitting');
  };

  return (
    <div
      role="dialog"
      aria-label="ROBO-FOOTBALL telemetry boot sequence"
      className="fixed inset-0 z-[100] h-dvh-safe w-full overflow-hidden pointer-events-auto"
    >
      {/* Top Arena Blast Door */}
      <motion.div
        initial={{ y: '0%' }}
        animate={{ y: isSplitting ? '-100%' : '0%' }}
        transition={{ duration: 0.44, ease: [0.22, 1, 0.36, 1] }}
        className="absolute inset-x-0 top-0 h-1/2 bg-[#0B0F19] pitch-grid-bg border-b border-[#00E676]/45"
      />

      {/* Bottom Arena Blast Door */}
      <motion.div
        initial={{ y: '0%' }}
        animate={{ y: isSplitting ? '100%' : '0%' }}
        transition={{ duration: 0.44, ease: [0.22, 1, 0.36, 1] }}
        className="absolute inset-x-0 bottom-0 h-1/2 bg-[#0B0F19] pitch-grid-bg border-t border-[#00E676]/45"
      />

      {/* Skip Intro Button */}
      <motion.button
        type="button"
        onClick={handleSkip}
        animate={{ opacity: isSplitting ? 0 : 1 }}
        transition={{ duration: 0.16 }}
        className="absolute top-4 right-4 sm:top-6 sm:right-6 z-20 border border-[#00E676]/40 bg-[#111827]/95 px-3 py-1.5 font-mono-hud text-[11px] font-bold tracking-widest text-[#00E676] hover:bg-[#00E676] hover:text-[#0B0F19] transition-colors cursor-pointer hud-chamfer-sm"
      >
        [ SKIP INTRO ]
      </motion.button>

      {/* Center Arming Sequence HUD */}
      <motion.div
        animate={{ opacity: isSplitting ? 0 : 1, scale: isSplitting ? 1.03 : 1 }}
        transition={{ duration: 0.2 }}
        className="relative z-10 flex h-full w-full flex-col items-center justify-center px-5 sm:px-8"
      >
        <div className="w-full max-w-xl">
          <div className="mb-3 flex items-center justify-between font-mono-hud text-[10px] sm:text-xs tracking-[0.18em]">
            <span className="text-[#00E676]">ROBO-FOOTBALL // BOOT SEQUENCE</span>
            <span className="text-[#FFB300] font-bold">{pctInt}%</span>
          </div>

          {/* Glowing Center Track + Top-Down 4WD RC Car */}
          <div className="relative h-16 flex items-center">
            {/* Base Track Rail */}
            <div className="h-[2px] w-full bg-[#1E293B] relative overflow-hidden">
              <div
                className="h-full w-full bg-gradient-to-r from-[#00E676] via-[#00E676] to-[#FFB300]"
                style={{
                  transformOrigin: 'left',
                  transform: `scaleX(${progress / 100})`,
                }}
              />
            </div>

            {/* Driving Top-Down 4WD Vector Car (0% -> 100%) */}
            <div
              className="absolute inset-y-0 left-0 right-12 flex items-center pointer-events-none"
              aria-hidden="true"
            >
              <div
                className="w-12 h-9 absolute"
                style={{
                  left: `${progress}%`,
                }}
              >
                <svg viewBox="0 0 60 40" className="h-full w-full drop-shadow-[0_0_10px_rgba(0,230,118,0.55)]">
                  {/* 4 Wheels */}
                  <rect x="8" y="3" width="12" height="5" rx="1.5" fill="#111827" stroke="#00E676" strokeWidth="1.2" />
                  <rect x="28" y="3" width="12" height="5" rx="1.5" fill="#111827" stroke="#00E676" strokeWidth="1.2" />
                  <rect x="8" y="32" width="12" height="5" rx="1.5" fill="#111827" stroke="#00E676" strokeWidth="1.2" />
                  <rect x="28" y="32" width="12" height="5" rx="1.5" fill="#111827" stroke="#00E676" strokeWidth="1.2" />
                  {/* Chassis */}
                  <rect x="7" y="9" width="34" height="22" rx="3" fill="#0B0F19" stroke="#00E676" strokeWidth="1.5" />
                  <rect x="14" y="14" width="16" height="12" rx="1.5" fill="rgba(0,230,118,0.2)" stroke="#00E676" strokeWidth="1" />
                  {/* Front U-Shaped Scoop */}
                  <path d="M 41 10 L 53 10 M 41 30 L 53 30 M 41 10 L 41 30" fill="none" stroke="#FFB300" strokeWidth="2.2" strokeLinecap="round" />
                </svg>
              </div>
            </div>
          </div>

          {/* Cycling Monospace Telemetry Readout */}
          <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border border-[#00E676]/30 bg-[#111827]/90 px-4 py-2.5 hud-chamfer-sm font-mono-hud text-xs">
            <span className="inline-flex items-center gap-2 text-[#F8FAFC]">
              <span className="h-2 w-2 bg-[#00E676] animate-pulse-live" />
              {statusText}
            </span>
            <span className="text-[10px] text-[#94A3B8]">4WD ARENA LINK</span>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
