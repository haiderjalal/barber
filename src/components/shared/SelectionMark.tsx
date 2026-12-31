"use client";

import { AnimatePresence, motion } from "motion/react";
import { Check } from "lucide-react";

interface SelectionMarkProps {
  selected: boolean;
}

/**
 * Check badge for a selected option. It hops into the corner with a spring and sends one gold ring outward,
 * so the choice is confirmed without a layout change. The parent must be `relative`.
 */
export function SelectionMark({ selected }: SelectionMarkProps) {
  return (
    <span aria-hidden="true" className="pointer-events-none absolute right-3 top-3 grid size-6 place-items-center">
      <AnimatePresence>
        {selected ? (
          <motion.span
            key="ring"
            className="absolute inset-0 rounded-full bg-gold/50"
            initial={{ scale: 1, opacity: 0.9 }}
            animate={{ scale: 2.4, opacity: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.7, ease: "easeOut" }}
          />
        ) : null}
      </AnimatePresence>
      <motion.span
        className="grid size-6 place-items-center rounded-full bg-gold text-ink"
        initial={false}
        animate={{ scale: selected ? 1 : 0, y: selected ? 0 : 8, opacity: selected ? 1 : 0 }}
        transition={{ type: "spring", stiffness: 520, damping: 22 }}
      >
        <Check className="size-3.5" strokeWidth={3} />
      </motion.span>
    </span>
  );
}
