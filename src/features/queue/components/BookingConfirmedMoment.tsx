"use client";

import { AnimatePresence, motion } from "motion/react";
import { useEffect, useState } from "react";

const VISIBLE_MS = 6000;
const PARTICLE_COUNT = 12;
const BURST_DISTANCE_PX = 56;

/**
 * One-time celebration right after a booking is made: a check draws in and gold particles burst out.
 * Shown once, then it fades away so the ticket page stays calm.
 */
export function BookingConfirmedMoment() {
  const [isVisible, setIsVisible] = useState(true);

  useEffect(() => {
    const timer = window.setTimeout(() => setIsVisible(false), VISIBLE_MS);
    return () => window.clearTimeout(timer);
  }, []);

  return (
    <AnimatePresence>
      {isVisible ? (
        <motion.section
          role="status"
          aria-live="polite"
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -10 }}
          transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
          className="flex items-center gap-5 rounded-3xl border border-success/40 bg-success/10 p-5"
        >
          <div className="relative grid size-14 shrink-0 place-items-center">
            {Array.from({ length: PARTICLE_COUNT }, (_, index) => (
              <Particle key={index} angleDeg={(360 / PARTICLE_COUNT) * index} />
            ))}
            <motion.span
              initial={{ scale: 0.5, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ type: "spring", stiffness: 420, damping: 18 }}
              className="grid size-14 place-items-center rounded-full bg-success text-ink"
            >
              <svg
                viewBox="0 0 24 24"
                className="size-7"
                aria-hidden="true"
                fill="none"
                stroke="currentColor"
                strokeWidth={3}
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <motion.path
                  d="M5 12.5 10 17.5 19 7"
                  initial={{ pathLength: 0 }}
                  animate={{ pathLength: 1 }}
                  transition={{ duration: 0.5, delay: 0.25, ease: "easeOut" }}
                />
              </svg>
            </motion.span>
          </div>
          <div className="min-w-0">
            <p className="font-display text-xl text-cream">You&apos;re booked</p>
            <p className="text-sm text-muted">Your ticket is below. Keep this page open for live updates.</p>
          </div>
        </motion.section>
      ) : null}
    </AnimatePresence>
  );
}

function Particle({ angleDeg }: { angleDeg: number }) {
  const radians = (angleDeg * Math.PI) / 180;
  return (
    <motion.span
      aria-hidden="true"
      className="absolute left-1/2 top-1/2 size-1.5 rounded-full bg-gold"
      style={{ marginLeft: -3, marginTop: -3 }}
      initial={{ x: 0, y: 0, opacity: 1, scale: 1 }}
      animate={{
        x: Math.cos(radians) * BURST_DISTANCE_PX,
        y: Math.sin(radians) * BURST_DISTANCE_PX,
        opacity: 0,
        scale: 0.4,
      }}
      transition={{ duration: 0.9, delay: 0.15, ease: "easeOut" }}
    />
  );
}
