import { useEffect, useRef, useState } from 'react';
import { Award, Trophy } from 'lucide-react';
import { motion, useMotionTemplate, useMotionValue, useSpring, useTransform } from 'framer-motion';
import { GoalImpactHeader } from './GoalImpactHeader';

type CertificateTier = 'participation' | 'champion';

export function CertificatePreview() {
  const [recipientName, setRecipientName] = useState('');
  const [tier, setTier] = useState<CertificateTier>('participation');
  const [isHovered, setIsHovered] = useState(false);
  const [isTouchOnly, setIsTouchOnly] = useState(false);

  const cardRef = useRef<HTMLDivElement | null>(null);

  const rawX = useMotionValue(0);
  const rawY = useMotionValue(0);
  const sheenPos = useMotionValue(50);

  const springConfig = { stiffness: 240, damping: 24 };
  const smoothX = useSpring(rawX, springConfig);
  const smoothY = useSpring(rawY, springConfig);
  const smoothSheen = useSpring(sheenPos, { stiffness: 200, damping: 26 });

  const rotateY = useTransform(smoothX, [-0.5, 0.5], [-6, 6]);
  const rotateX = useTransform(smoothY, [-0.5, 0.5], [6, -6]);

  const sheenGradient = useMotionTemplate`linear-gradient(125deg, transparent ${smoothSheen}%, rgba(255, 255, 255, 0.16) calc(${smoothSheen}% + 10%), rgba(0, 230, 118, 0.14) calc(${smoothSheen}% + 16%), transparent calc(${smoothSheen}% + 28%))`;

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;
    const mq = window.matchMedia('(hover: none)');
    const sync = () => setIsTouchOnly(mq.matches);
    sync();
    mq.addEventListener('change', sync);
    return () => mq.removeEventListener('change', sync);
  }, []);

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (isTouchOnly || e.pointerType === 'touch') return;
    const el = cardRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return;

    const px = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
    const py = Math.max(0, Math.min(1, (e.clientY - rect.top) / rect.height));
    rawX.set(px - 0.5);
    rawY.set(py - 0.5);
    sheenPos.set(px * 75);
  };

  const handlePointerLeave = () => {
    setIsHovered(false);
    rawX.set(0);
    rawY.set(0);
    sheenPos.set(50);
  };

  const displayName = recipientName.trim() || 'PLAYER / SQUAD NAME';
  const isChampion = tier === 'champion';

  return (
    <section
      id="certificate-preview"
      aria-labelledby="certificate-heading"
      className="relative w-full border-t border-[#00E676]/20 bg-transparent py-20 sm:py-28"
    >
      <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
        <GoalImpactHeader
          eyebrow="[ OFFICIAL RECOGNITION // CERTIFICATE PREVIEW ]"
          title="CLAIM YOUR ARENA CREDENTIAL"
          headingId="certificate-heading"
        />

        {/* Minimalist Name Stamp Input & Tier Toggle */}
        <div className="mb-10 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex-1">
            <label htmlFor="cert-name-input" className="sr-only">
              Enter Your Name or Squad Name to Preview Certificate
            </label>
            <input
              id="cert-name-input"
              type="text"
              maxLength={32}
              value={recipientName}
              onChange={(e) => setRecipientName(e.target.value)}
              placeholder="Enter Your Name or Squad Name to Preview Certificate"
              className="w-full border border-[#00E676]/35 bg-[#111827] px-4 py-3 font-mono-hud text-xs sm:text-sm text-[#F8FAFC] placeholder:text-[#94A3B8]/70 focus:border-[#00E676] focus:outline-none hud-chamfer-sm"
            />
          </div>

          <div
            role="tablist"
            aria-label="Certificate tier"
            className="flex flex-wrap gap-2 shrink-0"
          >
            <button
              type="button"
              role="tab"
              aria-selected={!isChampion}
              onClick={() => setTier('participation')}
              className={`hud-chamfer-sm px-3.5 py-2.5 font-mono-hud text-[11px] font-bold tracking-wider border transition-colors cursor-pointer inline-flex items-center gap-1.5 ${
                !isChampion
                  ? 'border-[#00E676] bg-[#00E676] text-[#0B0F19]'
                  : 'border-[#00E676]/30 bg-[#111827] text-[#F8FAFC] hover:border-[#00E676]'
              }`}
            >
              <Award className="h-3.5 w-3.5" aria-hidden="true" />
              Participation Certificate
            </button>

            <button
              type="button"
              role="tab"
              aria-selected={isChampion}
              onClick={() => setTier('champion')}
              className={`hud-chamfer-sm px-3.5 py-2.5 font-mono-hud text-[11px] font-bold tracking-wider border transition-colors cursor-pointer inline-flex items-center gap-1.5 ${
                isChampion
                  ? 'border-[#FFB300] bg-[#FFB300] text-[#0B0F19]'
                  : 'border-[#FFB300]/35 bg-[#111827] text-[#F8FAFC] hover:border-[#FFB300]'
              }`}
            >
              <Trophy className="h-3.5 w-3.5" aria-hidden="true" />
              Tournament Champion
            </button>
          </div>
        </div>

        {/* Holographic Foil Certificate Card */}
        <div className="mx-auto max-w-3xl [perspective:1200px]">
          <motion.div
            ref={cardRef}
            onPointerEnter={(e) => {
              setIsHovered(true);
              handlePointerMove(e);
            }}
            onPointerMove={handlePointerMove}
            onPointerLeave={handlePointerLeave}
            style={{
              rotateX: isTouchOnly ? 0 : rotateX,
              rotateY: isTouchOnly ? 0 : rotateY,
              transformStyle: 'preserve-3d',
            }}
            className={`relative overflow-hidden border bg-[#070B16] p-6 sm:p-10 shadow-[0_28px_70px_rgba(0,0,0,0.7)] hud-chamfer ${
              isChampion ? 'border-[#FFB300]/60' : 'border-[#00E676]/45'
            }`}
          >
            {/* Dark Navy Checkered Racing Side Strips */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-y-0 left-0 w-4 sm:w-6 opacity-30"
              style={{
                backgroundImage:
                  'repeating-conic-gradient(#1E293B 0% 25%, #070B16 0% 50%)',
                backgroundSize: '12px 12px',
              }}
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-y-0 right-0 w-4 sm:w-6 opacity-30"
              style={{
                backgroundImage:
                  'repeating-conic-gradient(#1E293B 0% 25%, #070B16 0% 50%)',
                backgroundSize: '12px 12px',
              }}
            />

            {/* Red vs. Blue Dynamic Light Streaks */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -left-24 -top-24 h-72 w-72 rounded-full bg-[radial-gradient(circle,rgba(255,23,68,0.22)_0%,transparent_68%)]"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -right-24 -bottom-24 h-72 w-72 rounded-full bg-[radial-gradient(circle,rgba(59,130,246,0.26)_0%,transparent_68%)]"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-10 top-0 h-[1px] bg-gradient-to-r from-[#FF1744] via-[#F8FAFC]/60 to-[#3B82F6]"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-10 bottom-0 h-[1px] bg-gradient-to-r from-[#FF1744] via-[#F8FAFC]/60 to-[#3B82F6]"
            />

            {/* Pointer-Following Diagonal Light-Refraction Sheen */}
            {!isTouchOnly && (
              <motion.div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 z-20 transition-opacity duration-200"
                style={{
                  background: sheenGradient,
                  opacity: isHovered ? 1 : 0,
                }}
              />
            )}

            {/* Certificate Inner Content */}
            <div className="relative z-10 flex flex-col items-center text-center px-3 sm:px-6">
              {/* Top Tag */}
              <div className="inline-flex items-center gap-2 border border-white/15 bg-[#0B1120]/90 px-3.5 py-1 font-mono-hud text-[10px] sm:text-xs tracking-[0.22em] text-[#94A3B8]">
                <span className="h-1.5 w-1.5 rounded-full bg-[#FF1744]" />
                <span>TECHFEST • ROBO-FOOTBALL ARENA</span>
                <span className="h-1.5 w-1.5 rounded-full bg-[#3B82F6]" />
              </div>

              {/* Central Football Emblem */}
              <div className="my-5 flex items-center justify-center">
                <svg
                  viewBox="0 0 64 64"
                  className="h-14 w-14 sm:h-16 sm:w-16"
                  aria-hidden="true"
                >
                  <circle
                    cx="32"
                    cy="32"
                    r="28"
                    fill="#0B1120"
                    stroke={isChampion ? '#FFB300' : '#00E676'}
                    strokeWidth="1.6"
                  />
                  <circle
                    cx="32"
                    cy="32"
                    r="22"
                    fill="none"
                    stroke="rgba(248,250,252,0.2)"
                    strokeDasharray="4 3"
                    strokeWidth="1"
                  />
                  <polygon
                    points="32,18 43,26 39,39 25,39 21,26"
                    fill={isChampion ? 'rgba(255,179,0,0.22)' : 'rgba(0,230,118,0.2)'}
                    stroke={isChampion ? '#FFB300' : '#00E676'}
                    strokeWidth="1.5"
                  />
                  <line x1="32" y1="18" x2="32" y2="10" stroke="#F8FAFC" strokeOpacity="0.4" />
                  <line x1="43" y1="26" x2="52" y2="23" stroke="#F8FAFC" strokeOpacity="0.4" />
                  <line x1="21" y1="26" x2="12" y2="23" stroke="#F8FAFC" strokeOpacity="0.4" />
                  <line x1="39" y1="39" x2="45" y2="48" stroke="#F8FAFC" strokeOpacity="0.4" />
                  <line x1="25" y1="39" x2="19" y2="48" stroke="#F8FAFC" strokeOpacity="0.4" />
                </svg>
              </div>

              {/* Title */}
              <h3 className="font-display text-2xl sm:text-4xl font-bold italic uppercase tracking-wider text-[#F8FAFC]">
                RC CAR FOOTBALL
              </h3>
              <p
                className={`mt-1 font-mono-hud text-xs font-bold uppercase tracking-[0.22em] ${
                  isChampion ? 'text-[#FFB300]' : 'text-[#00E676]'
                }`}
              >
                {isChampion ? 'TOURNAMENT CHAMPION' : 'OFFICIAL PARTICIPATION CERTIFICATE'}
              </p>

              <p className="mt-5 font-mono-hud text-[11px] uppercase tracking-[0.18em] text-[#94A3B8]">
                PROUDLY PRESENTED TO
              </p>

              {/* Live Metallic Silver / Gold Name Stamp */}
              <div className="mt-2 min-h-[3.2rem] flex items-center justify-center px-2">
                <span
                  className={`font-display text-3xl sm:text-5xl font-bold italic uppercase tracking-wide bg-clip-text text-transparent break-all sm:break-normal ${
                    isChampion
                      ? 'bg-gradient-to-r from-[#FDE68A] via-[#FFB300] to-[#F59E0B]'
                      : 'bg-gradient-to-r from-[#E2E8F0] via-[#FFFFFF] to-[#94A3B8]'
                  }`}
                >
                  {displayName}
                </span>
              </div>

              <div className="mt-3 h-[1px] w-48 sm:w-72 bg-gradient-to-r from-transparent via-white/30 to-transparent" />

              <p className="mt-4 max-w-lg text-xs sm:text-sm leading-relaxed text-[#94A3B8]">
                {isChampion
                  ? 'For conquering the Single-Elimination Knockout Bracket in the 3-Day Remote-Controlled Robot Football Event.'
                  : 'For competing in the 3-Day Remote-Controlled Robot Football Event — Hands-On Robotics • Teamwork • Competition.'}
              </p>

              {/* Bottom Signature & Verification Row */}
              <div className="mt-7 w-full border-t border-white/10 pt-4 flex flex-wrap items-center justify-between gap-3 font-mono-hud text-[10px] tracking-[0.16em] text-[#94A3B8]">
                <span>4WD ESP32/8266 EDITION</span>
                <span className={isChampion ? 'text-[#FFB300]' : 'text-[#00E676]'}>
                  {isChampion ? '1ST / 2ND PLACE PODIUM' : 'AWARDED TO ALL PARTICIPANTS'}
                </span>
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
