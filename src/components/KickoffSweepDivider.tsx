import { useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';

interface KickoffSweepDividerProps {
  label?: string;
}

export function KickoffSweepDivider({ label }: KickoffSweepDividerProps) {
  const dividerRef = useRef<HTMLDivElement | null>(null);
  const [hasSwept, setHasSwept] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);

  useEffect(() => {
    if (
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
    ) {
      setReducedMotion(true);
      return;
    }

    const el = dividerRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') return;

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setHasSwept(true);
            observer.disconnect();
            break;
          }
        }
      },
      { threshold: 0.45 }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <div
      ref={dividerRef}
      aria-hidden="true"
      className="relative w-full overflow-hidden bg-transparent py-3"
    >
      <div className="relative mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 flex items-center">
        {/* 1px Glowing Horizontal Telemetry Track */}
        <div className="relative h-[1px] w-full bg-gradient-to-r from-transparent via-[#00E676]/45 to-transparent">
          {/* Tick Marks */}
          <div className="absolute inset-x-0 -top-[3px] flex justify-between px-4 sm:px-10">
            {[0, 1, 2, 3, 4, 5, 6].map((tick) => (
              <span
                key={tick}
                className="h-[7px] w-[1px] bg-[#00E676]/45"
              />
            ))}
          </div>

          {label && (
            <span className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 bg-[#0B0F19] px-3 font-mono-hud text-[9px] tracking-[0.22em] text-[#94A3B8]/80">
              {label}
            </span>
          )}

          {/* Zipping Neon RC Car + Fading Tire-Tread Trail */}
          {!reducedMotion && hasSwept && (
            <>
              <motion.div
                initial={{ scaleX: 0, opacity: 0.85 }}
                animate={{ scaleX: 1, opacity: 0 }}
                transition={{ duration: 0.95, ease: [0.22, 1, 0.36, 1] }}
                style={{ transformOrigin: 'left' }}
                className="absolute left-0 -top-[2px] h-[5px] w-full bg-gradient-to-r from-transparent via-[#00E676]/45 to-[#FFB300]/75"
              />
              <motion.div
                initial={{ x: '-5%', opacity: 0 }}
                animate={{ x: '105%', opacity: [0, 1, 1, 0] }}
                transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
                className="absolute -top-[10px] left-0 w-full pointer-events-none"
              >
                <svg viewBox="0 0 42 24" className="h-5 w-9 drop-shadow-[0_0_8px_rgba(0,230,118,0.8)]">
                  <rect x="4" y="2" width="8" height="3.5" rx="1" fill="#00E676" />
                  <rect x="18" y="2" width="8" height="3.5" rx="1" fill="#00E676" />
                  <rect x="4" y="18.5" width="8" height="3.5" rx="1" fill="#00E676" />
                  <rect x="18" y="18.5" width="8" height="3.5" rx="1" fill="#00E676" />
                  <rect x="4" y="5.5" width="22" height="13" rx="2" fill="#0B0F19" stroke="#00E676" strokeWidth="1.5" />
                  <path d="M 26 6 L 34 6 M 26 18 L 34 18 M 26 6 L 26 18" fill="none" stroke="#FFB300" strokeWidth="2" strokeLinecap="round" />
                </svg>
              </motion.div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
