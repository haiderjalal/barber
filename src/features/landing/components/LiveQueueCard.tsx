"use client";

import { motion } from "motion/react";
import Link from "next/link";
import { ArrowRelay } from "@/components/shared/ArrowRelay";
import { RollText } from "@/components/shared/RollText";
import { buttonClasses } from "@/components/ui/Button";
import { PopNumber } from "@/components/shared/PopNumber";
import type { ShopQueueStatus } from "@/features/queue/queueService";
import { usePolling } from "@/hooks/usePolling";

const POLL_INTERVAL_MS = 8000;

interface LiveQueueCardProps {
  initialStatus: ShopQueueStatus;
}

/** Floating card showing each barber's live queue. Updates in place, without a page reload. */
export function LiveQueueCard({ initialStatus }: LiveQueueCardProps) {
  const { data, isStale } = usePolling<ShopQueueStatus>("/api/status", initialStatus, POLL_INTERVAL_MS);

  return (
    <motion.div
      initial={{ opacity: 0, y: 24, rotate: -2 }}
      animate={{ opacity: 1, y: 0, rotate: 0 }}
      transition={{ duration: 0.8, delay: 0.3, ease: [0.22, 1, 0.36, 1] }}
      className="w-full max-w-sm"
    >
      <div className="animate-float">
        <div className="surface-glass rounded-3xl p-7 shadow-2xl shadow-black/50">
          <div className="flex items-center justify-between">
            <p className="text-xs font-semibold uppercase tracking-[0.25em] text-muted">Live queue</p>
            <p className="flex items-center gap-2 text-xs text-muted">
              <span className="relative flex size-2">
                <span
                  className={isStale ? "relative inline-flex size-2 rounded-full bg-danger" : "absolute inline-flex size-full animate-ping rounded-full bg-success opacity-75"}
                />
                {isStale ? null : <span className="relative inline-flex size-2 rounded-full bg-success" />}
              </span>
              {isStale ? "Reconnecting" : "Live"}
            </p>
          </div>

          <ul className="mt-6 space-y-4">
            {data.barbers.map((barber) => (
              <li key={barber.barberId} className="grid grid-cols-[1fr_auto_auto] items-center gap-4">
                <p className="truncate font-display text-lg text-cream">{barber.displayName}</p>
                <div className="text-right">
                  <p className="text-[11px] uppercase tracking-wider text-muted">Serving</p>
                  <PopNumber
                    value={barber.nowServingToken === null ? "—" : `#${barber.nowServingToken}`}
                    className="font-display text-2xl text-gold"
                  />
                </div>
                <div className="text-right">
                  <p className="text-[11px] uppercase tracking-wider text-muted">Waiting</p>
                  <PopNumber value={barber.waitingCount} className="font-display text-2xl text-cream" />
                </div>
              </li>
            ))}
          </ul>

          {data.barbers.length === 0 ? (
            <p className="mt-6 text-sm text-muted">Our barbers are not taking bookings right now.</p>
          ) : null}

          <p className="mt-7 border-t border-line pt-5 text-sm leading-relaxed text-muted">
            Your number moves up as the line moves. You&apos;ll get an alert when you&apos;re next.
          </p>

          <Link href="/book" className={buttonClasses({ className: "mt-6 w-full" })}>
            <RollText text="Get my number" />
            <ArrowRelay />
          </Link>
        </div>
      </div>
    </motion.div>
  );
}
