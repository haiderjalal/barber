"use client";

import { ChevronRight } from "lucide-react";

import { PopNumber } from "@/components/shared/PopNumber";
import { Button } from "@/components/ui/Button";
import { callNextAction, updateBookingStatusAction } from "@/features/admin/actions";
import type { Booking } from "@/features/booking/types";
import { formatTime12h } from "@/lib/time";

import { useAdminAction } from "../hooks/useAdminAction";

interface NowServingPanelProps {
  date: string;
  nowServing: Booking | null;
  nextWaiting: Booking | null;
  waitingCount: number;
}

/** Owner's control centre: who is being served now, and the button that calls the next person. */
export function NowServingPanel({ date, nowServing, nextWaiting, waitingCount }: NowServingPanelProps) {
  const { run, isPending, errorMessage } = useAdminAction();

  return (
    <section
      aria-labelledby="now-serving-title"
      className="surface-glass relative overflow-hidden rounded-3xl p-6 shadow-2xl shadow-black/30 sm:p-8"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-24 -top-24 size-72 rounded-full bg-gold/10 blur-3xl"
      />

      <div className="relative grid gap-8 md:grid-cols-[auto_1fr] md:items-center">
        <div className="min-w-44 text-center md:text-left">
          <p id="now-serving-title" className="whitespace-nowrap text-xs font-semibold uppercase tracking-[0.25em] text-muted">
            Now serving
          </p>
          <PopNumber
            value={nowServing ? `#${nowServing.token}` : "—"}
            className="mt-2 font-display text-7xl text-gold sm:text-8xl"
          />
        </div>

        <div className="min-w-0">
          {nowServing ? (
            <>
              <p className="font-display text-2xl text-cream">{nowServing.customerName}</p>
              <p className="mt-1 text-sm text-muted">
                {nowServing.serviceName} · {formatTime12h(nowServing.startTime)}
              </p>
              <div className="mt-5 flex flex-wrap gap-3">
                <Button
                  variant="secondary"
                  size="sm"
                  disabled={isPending}
                  onClick={() => run(() => updateBookingStatusAction(nowServing.id, "completed"))}
                >
                  Mark done
                </Button>
                <Button
                  variant="danger"
                  size="sm"
                  disabled={isPending}
                  onClick={() => run(() => updateBookingStatusAction(nowServing.id, "no_show"))}
                >
                  No-show
                </Button>
              </div>
            </>
          ) : (
            <p className="text-muted">No one is being served right now.</p>
          )}

          <div className="mt-6 flex flex-col gap-4 border-t border-line pt-5 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-sm text-muted">
              {waitingCount} waiting
              {nextWaiting ? (
                <>
                  {" · "}Next up <span className="text-cream">#{nextWaiting.token} {nextWaiting.customerName}</span>
                </>
              ) : null}
            </p>
            <Button
              size="lg"
              disabled={isPending || !nextWaiting}
              onClick={() => run(() => callNextAction(date))}
            >
              {isPending ? "Working…" : nextWaiting ? "Call next" : "Nobody waiting"}
              {nextWaiting && !isPending ? <ChevronRight className="size-4" aria-hidden="true" /> : null}
            </Button>
          </div>

          {errorMessage ? (
            <p role="alert" className="mt-4 text-sm text-danger">
              {errorMessage}
            </p>
          ) : null}
        </div>
      </div>
    </section>
  );
}
