import { useEffect, useRef, useState } from 'react';
import { motion, useMotionTemplate, useMotionValue, useSpring, useTransform } from 'framer-motion';

interface HudTiltCardProps {
  children: React.ReactNode;
  className?: string;
  accentColor?: string;
  glareRgb?: string;
  as?: 'article' | 'div';
}

export function HudTiltCard({
  children,
  className = '',
  accentColor = '#00E676',
  glareRgb = '0, 230, 118',
  as = 'article',
}: HudTiltCardProps) {
  const cardRef = useRef<HTMLDivElement | null>(null);
  const [isEngaged, setIsEngaged] = useState(false);
  const [canTilt, setCanTilt] = useState(false);

  // Normalized pointer coordinates (-0.5 to +0.5)
  const rawNormX = useMotionValue(0);
  const rawNormY = useMotionValue(0);
  const rawGlareX = useMotionValue(50);
  const rawGlareY = useMotionValue(50);

  const springConfig = { stiffness: 280, damping: 24 };
  const smoothX = useSpring(rawNormX, springConfig);
  const smoothY = useSpring(rawNormY, springConfig);

  const rotateY = useTransform(smoothX, [-0.5, 0.5], [-8, 8]);
  const rotateX = useTransform(smoothY, [-0.5, 0.5], [8, -8]);

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;
    const mq = window.matchMedia('(hover: hover) and (pointer: fine)');
    const sync = () => setCanTilt(mq.matches);
    sync();
    mq.addEventListener('change', sync);
    return () => mq.removeEventListener('change', sync);
  }, []);

  const glareGradient = useMotionTemplate`radial-gradient(circle at ${rawGlareX}% ${rawGlareY}%, rgba(${glareRgb}, 0.14), transparent 65%)`;

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!canTilt || e.pointerType === 'touch') return;
    const el = cardRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return;

    const px = (e.clientX - rect.left) / rect.width;
    const py = (e.clientY - rect.top) / rect.height;
    const clampedX = Math.max(0, Math.min(1, px));
    const clampedY = Math.max(0, Math.min(1, py));

    rawNormX.set(clampedX - 0.5);
    rawNormY.set(clampedY - 0.5);
    rawGlareX.set(clampedX * 100);
    rawGlareY.set(clampedY * 100);
  };

  const handlePointerEnter = (e: React.PointerEvent<HTMLDivElement>) => {
    setIsEngaged(true);
    handlePointerMove(e);
  };

  const handlePointerLeave = () => {
    setIsEngaged(false);
    rawNormX.set(0);
    rawNormY.set(0);
    rawGlareX.set(50);
    rawGlareY.set(50);
  };

  const MotionTag = as === 'div' ? motion.div : motion.article;

  return (
    <div className={`h-full ${canTilt ? '[perspective:1100px]' : ''}`}>
      <MotionTag
        ref={cardRef}
        onPointerEnter={handlePointerEnter}
        onPointerMove={handlePointerMove}
        onPointerLeave={handlePointerLeave}
        onFocus={() => setIsEngaged(true)}
        onBlur={() => setIsEngaged(false)}
        style={
          canTilt
            ? {
                rotateX,
                rotateY,
                transformStyle: 'preserve-3d',
              }
            : undefined
        }
        className={`relative h-full ${className}`}
      >
        {/* Specular Holographic Sheen (desktop fine-pointer only) */}
        {canTilt && (
          <motion.div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 z-10 transition-opacity duration-200"
            style={{
              background: glareGradient,
              opacity: isEngaged ? 1 : 0,
            }}
          />
        )}

        {/* Subtle Border/Surface Light Sweep on Hover */}
        {canTilt && (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 z-10 overflow-hidden"
          >
            <motion.div
              initial={false}
              animate={
                isEngaged
                  ? { x: ['-120%', '220%'], opacity: [0, 0.35, 0] }
                  : { x: '-120%', opacity: 0 }
              }
              transition={{ duration: 0.75, ease: [0.22, 1, 0.36, 1] }}
              className="h-full w-1/2 -skew-x-12 bg-gradient-to-r from-transparent via-white/25 to-transparent"
            />
          </div>
        )}

        {/* Animated 4-Corner Target Reticles (+ / L-brackets) tightening on hover */}
        <motion.span
          aria-hidden="true"
          animate={{
            x: isEngaged ? 2 : -2,
            y: isEngaged ? 2 : -2,
            opacity: isEngaged ? 0.95 : 0.35,
          }}
          transition={{ duration: 0.25, ease: 'easeOut' }}
          style={{ borderColor: accentColor }}
          className="pointer-events-none absolute top-1.5 left-1.5 z-20 h-2.5 w-2.5 border-t-2 border-l-2"
        />
        <motion.span
          aria-hidden="true"
          animate={{
            x: isEngaged ? -2 : 2,
            y: isEngaged ? 2 : -2,
            opacity: isEngaged ? 0.95 : 0.35,
          }}
          transition={{ duration: 0.25, ease: 'easeOut' }}
          style={{ borderColor: accentColor }}
          className="pointer-events-none absolute top-1.5 right-1.5 z-20 h-2.5 w-2.5 border-t-2 border-r-2"
        />
        <motion.span
          aria-hidden="true"
          animate={{
            x: isEngaged ? 2 : -2,
            y: isEngaged ? -2 : 2,
            opacity: isEngaged ? 0.95 : 0.35,
          }}
          transition={{ duration: 0.25, ease: 'easeOut' }}
          style={{ borderColor: accentColor }}
          className="pointer-events-none absolute bottom-1.5 left-1.5 z-20 h-2.5 w-2.5 border-b-2 border-l-2"
        />
        <motion.span
          aria-hidden="true"
          animate={{
            x: isEngaged ? -2 : 2,
            y: isEngaged ? -2 : 2,
            opacity: isEngaged ? 0.95 : 0.35,
          }}
          transition={{ duration: 0.25, ease: 'easeOut' }}
          style={{ borderColor: accentColor }}
          className="pointer-events-none absolute bottom-1.5 right-1.5 z-20 h-2.5 w-2.5 border-b-2 border-r-2"
        />

        {/* Exact Chamfered SVG Laser-Trace Border */}
        <svg
          aria-hidden="true"
          viewBox="0 0 100 100"
          preserveAspectRatio="none"
          className="pointer-events-none absolute inset-0 z-20 h-full w-full"
        >
          <motion.polygon
            points="14,0 100,0 100,86 86,100 0,100 0,14"
            fill="none"
            stroke={accentColor}
            strokeWidth="2.2"
            vectorEffect="non-scaling-stroke"
            pathLength={1}
            strokeDasharray="1"
            initial={false}
            animate={{ strokeDashoffset: isEngaged ? 0 : 1, opacity: isEngaged ? 1 : 0 }}
            transition={{
              strokeDashoffset: { duration: 0.45, ease: [0.22, 1, 0.36, 1] },
              opacity: { duration: 0.2 },
            }}
          />
        </svg>

        {children}
      </MotionTag>
    </div>
  );
}
