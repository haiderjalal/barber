import { motion, AnimatePresence } from "motion/react";

import type { BookingStatus } from "@/features/booking/types";
import { cn } from "@/lib/utils";

import type { QueueAheadEntry } from "../queueRules";

interface QueueTrackProps {
  token: number;
  queueAhead: readonly QueueAheadEntry[];
}

function describeStatus(status: BookingStatus): string {
  return status === "serving" ? "Being served" : "Waiting";
}

/** Horizontal view of the nearest queue numbers ahead of the customer, ending with their own. */
export function QueueTrack({ token, queueAhead }: QueueTrackProps) {
  return (
    <section aria-labelledby="queue-track-title" className="rounded-3xl border border-line bg-surface p-6">
      <h2 id="queue-track-title" className="text-sm font-semibold uppercase tracking-[0.2em] text-muted">
        Queue ahead of you
      </h2>

      <ol className="mt-5 flex flex-wrap items-center gap-3">
        <AnimatePresence initial={false}>
          {queueAhead.map((entry) => (
            <motion.li
              key={entry.token}
              layout
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.8 }}
              transition={{ type: "spring", stiffness: 380, damping: 30 }}
              className={cn(
                "flex items-center gap-2 rounded-full border px-4 py-2 text-sm",
                entry.status === "serving"
                  ? "border-success/50 bg-success/10 text-cream"
                  : "border-line bg-surface-raised text-muted",
              )}
            >
              <span className="font-semibold tabular-nums text-cream">#{entry.token}</span>
              <span className="text-xs">{describeStatus(entry.status)}</span>
            </motion.li>
          ))}
        </AnimatePresence>

        <motion.li
          layout
          className="flex items-center gap-2 rounded-full bg-gold px-4 py-2 text-sm font-semibold text-ink shadow-[0_10px_30px_-12px_rgba(214,162,74,0.9)]"
        >
          <span className="tabular-nums">#{token}</span>
          <span className="text-xs uppercase tracking-wider">You</span>
        </motion.li>
      </ol>

      {queueAhead.length === 0 ? <p className="mt-4 text-sm text-muted">Nobody is ahead of you right now.</p> : null}
    </section>
  );
}
