"use client";

import { AnimatePresence, motion } from "motion/react";

import { cn } from "@/lib/utils";

interface PopNumberProps {
  value: number | string;
  className?: string;
}

/** Shows a value that rolls up and fades in whenever it changes, such as a queue number. */
export function PopNumber({ value, className }: PopNumberProps) {
  return (
    <span className={cn("relative inline-flex overflow-hidden tabular-nums", className)}>
      <AnimatePresence mode="popLayout" initial={false}>
        <motion.span
          key={String(value)}
          className="inline-block"
          initial={{ y: "60%", opacity: 0, filter: "blur(8px)" }}
          animate={{ y: "0%", opacity: 1, filter: "blur(0px)" }}
          exit={{ y: "-60%", opacity: 0, filter: "blur(8px)" }}
          transition={{ type: "spring", stiffness: 320, damping: 26 }}
        >
          {value}
        </motion.span>
      </AnimatePresence>
    </span>
  );
}
