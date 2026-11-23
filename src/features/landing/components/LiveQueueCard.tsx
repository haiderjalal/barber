"use client";

import { motion } from "motion/react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";

import { buttonClasses } from "@/components/ui/Button";
import { PopNumber } from "@/components/shared/PopNumber";
import type { ShopQueueStatus } from "@/features/queue/queueService";
import { usePolling } from "@/hooks/usePolling";

const POLL_INTERVAL_MS = 8000;

interface LiveQueueCardProps {
  initialStatus: ShopQueueStatus;
}

/** Floating card showing the shop's live queue. Updates in place, without a page reload. */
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

          <div className="mt-7 grid grid-cols-2 gap-4">
            <div>
              <p className="text-xs uppercase tracking-wider text-muted">Now serving</p>
              <PopNumber
                value={data.nowServingToken === null ? "—" : `#${data.nowServingToken}`}
                className="mt-2 font-display text-5xl text-gold"
              />
            </div>
            <div>
              <p className="text-xs uppercase tracking-wider text-muted">Waiting</p>
              <PopNumber value={data.waitingCount} className="mt-2 font-display text-5xl text-cream" />
            </div>
          </div>

          <p className="mt-7 border-t border-line pt-5 text-sm leading-relaxed text-muted">
            Your number moves up as the line moves. You&apos;ll get an alert when you&apos;re next.
          </p>

          <Link href="/book" className={buttonClasses({ className: "mt-6 w-full" })}>
            Get my number
            <ArrowRight className="size-4" aria-hidden="true" />
          </Link>
        </div>
      </div>
    </motion.div>
  );
}
