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
      viewport={{ once: true, amount: 0.45 }}
      className="relative mb-10 flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between"
    >
      <div className="relative min-w-0">
        {/* Subtle Expanding Elliptical Shockwave Ring */}
        <motion.div
          aria-hidden="true"
          variants={{
            hidden: { scale: 0.75, opacity: 0 },
            visible: {
              scale: [0.75, 1.65],
              opacity: [0.45, 0],
              transition: {
                delay: 0.14,
                duration: 0.55,
                ease: [0.16, 1, 0.3, 1],
              },
            },
          }}
          className="pointer-events-none absolute -inset-x-4 inset-y-0 rounded-[100%] border border-[#00E676]/60"
        />

        <motion.p
          variants={{
            hidden: { opacity: 0, y: -4 },
            visible: {
              opacity: 1,
              y: 0,
              transition: { duration: 0.24, ease: [0.16, 1, 0.3, 1] },
            },
          }}
          className="font-mono-hud text-xs font-semibold uppercase tracking-[0.22em] text-[#00E676]"
        >
          {eyebrow}
        </motion.p>

        {/* Crisp Damped Deceleration Title Reveal */}
        <motion.h2
          id={headingId}
          variants={{
            hidden: { scale: 1.04, opacity: 0, y: -8 },
            visible: {
              scale: 1,
              opacity: 1,
              y: 0,
              transition: {
                duration: 0.32,
                ease: [0.16, 1, 0.3, 1],
              },
            },
          }}
          style={{ transformOrigin: 'left center' }}
          className="mt-1.5 font-display text-3xl sm:text-4xl lg:text-5xl font-bold italic uppercase tracking-tight text-[#F8FAFC]"
        >
          {title}
        </motion.h2>

        {/* Glowing Laser Underline Wipe (GPU-composited scaleX) */}
        <motion.div
          aria-hidden="true"
          variants={{
            hidden: { scaleX: 0, opacity: 0 },
            visible: {
              scaleX: 1,
              opacity: 1,
              transition: {
                delay: 0.14,
                duration: 0.5,
                ease: [0.16, 1, 0.3, 1],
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
            hidden: { opacity: 0, y: 8 },
            visible: {
              opacity: 1,
              y: 0,
              transition: { delay: 0.12, duration: 0.28, ease: [0.16, 1, 0.3, 1] },
            },
          }}
        >
          {rightSlot}
        </motion.div>
      )}
    </motion.div>
  );
}
