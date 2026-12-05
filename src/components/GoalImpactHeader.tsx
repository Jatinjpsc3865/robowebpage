import { motion } from 'framer-motion';

interface GoalImpactHeaderProps {
  eyebrow: string;
  title: string;
  headingId: string;
  rightSlot?: React.ReactNode;
}

export function GoalImpactHeader({
  eyebrow,
  title,
  headingId,
  rightSlot,
}: GoalImpactHeaderProps) {
  return (
    <motion.div
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true, amount: 0.6 }}
      variants={{
        hidden: {},
        visible: {
          x: [0, -4, 4, -2, 2, 0],
          y: [0, 2, -2, 1, 0],
          transition: {
            delay: 0.26,
            duration: 0.16,
            ease: 'easeOut',
          },
        },
      }}
      className="relative mb-10 flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between"
    >
      <div className="relative">
        {/* Phase 3: Expanding Elliptical Shockwave Ring */}
        <motion.div
          aria-hidden="true"
          variants={{
            hidden: { scale: 0.4, opacity: 0 },
            visible: {
              scale: [0.4, 2.2],
              opacity: [0.75, 0],
              transition: {
                delay: 0.26,
                duration: 0.59,
                ease: [0.22, 1, 0.36, 1],
              },
            },
          }}
          className="pointer-events-none absolute -inset-x-6 inset-y-0 rounded-[100%] border-2 border-[#00E676]"
        />

        <motion.p
          variants={{
            hidden: { opacity: 0, y: -6 },
            visible: {
              opacity: 1,
              y: 0,
              transition: { duration: 0.24, ease: 'easeOut' },
            },
          }}
          className="font-mono-hud text-xs font-semibold uppercase tracking-[0.22em] text-[#00E676]"
        >
          {eyebrow}
        </motion.p>

        {/* Phase 1: High-Velocity Slam */}
        <motion.h2
          id={headingId}
          variants={{
            hidden: { scale: 1.45, opacity: 0, y: -12 },
            visible: {
              scale: 1,
              opacity: 1,
              y: 0,
              transition: {
                duration: 0.28,
                ease: [0.16, 1, 0.3, 1],
              },
            },
          }}
          style={{ transformOrigin: 'left center' }}
          className="mt-1.5 font-display text-3xl sm:text-4xl lg:text-5xl font-bold italic uppercase tracking-tight text-[#F8FAFC]"
        >
          {title}
        </motion.h2>

        {/* Phase 3: Glowing Laser Underline Wipe (GPU-composited scaleX) */}
        <motion.div
          aria-hidden="true"
          variants={{
            hidden: { scaleX: 0, opacity: 0 },
            visible: {
              scaleX: 1,
              opacity: 1,
              transition: {
                delay: 0.26,
                duration: 0.59,
                ease: [0.22, 1, 0.36, 1],
              },
            },
          }}
          style={{ transformOrigin: 'left' }}
          className="mt-3 h-[2px] w-44 sm:w-64 bg-gradient-to-r from-[#00E676] via-[#FFB300] to-transparent shadow-[0_0_12px_rgba(0,230,118,0.65)]"
        />
      </div>

      {rightSlot && (
        <motion.div
          variants={{
            hidden: { opacity: 0, y: 10 },
            visible: {
              opacity: 1,
              y: 0,
              transition: { delay: 0.22, duration: 0.3, ease: 'easeOut' },
            },
          }}
        >
          {rightSlot}
        </motion.div>
      )}
    </motion.div>
  );
}
