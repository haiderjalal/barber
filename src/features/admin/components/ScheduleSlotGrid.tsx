"use client";

import { Button } from "@/components/ui/Button";
import type { BookingSlot } from "@/features/booking/types";
import { cn } from "@/lib/utils";

import { setSlotOpenAction } from "@/features/admin/actions";

import { useAdminAction } from "../hooks/useAdminAction";

interface ScheduleSlotGridProps {
  date: string;
  slots: readonly BookingSlot[];
  closedStartTimes: readonly string[];
  startedStartTimes: readonly string[];
}

/** Open or close each appointment slot for the barber's day. Customers only see open slots as bookable. */
export function ScheduleSlotGrid({ date, slots, closedStartTimes, startedStartTimes }: ScheduleSlotGridProps) {
  const { run, isPending, errorMessage } = useAdminAction();
  const closed = new Set(closedStartTimes);
  const started = new Set(startedStartTimes);

  return (
    <section aria-labelledby="schedule-title" className="space-y-5">
      <h2 id="schedule-title" className="font-display text-2xl text-cream">
        Time slots
      </h2>

      {errorMessage ? (
        <p role="alert" className="rounded-xl border border-danger/30 bg-danger/10 px-4 py-3 text-sm text-danger">
          {errorMessage}
        </p>
      ) : null}

      <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {slots.map((slot) => {
          const isClosed = closed.has(slot.startTime);
          const hasStarted = started.has(slot.startTime);
          return (
            <li
              key={slot.startTime}
              className={cn(
                "flex items-center justify-between gap-4 rounded-2xl border p-4",
                isClosed ? "border-danger/30 bg-danger/5" : "border-line bg-surface",
                hasStarted && "opacity-60",
              )}
            >
              <div>
                <p className="font-display text-lg text-cream">{slot.label}</p>
                <p className={cn("text-xs", isClosed ? "text-danger" : "text-success")}>
                  {hasStarted ? "Passed" : isClosed ? "Closed" : "Open"}
                </p>
              </div>
              {hasStarted ? null : (
                <Button
                  size="sm"
                  variant={isClosed ? "secondary" : "ghost"}
                  disabled={isPending}
                  aria-label={`${isClosed ? "Open" : "Close"} the ${slot.label} slot on ${date}`}
                  onClick={() => run(() => setSlotOpenAction(date, slot.startTime, isClosed))}
                >
                  {isClosed ? "Open" : "Close"}
                </Button>
              )}
            </li>
          );
        })}
      </ul>
    </section>
  );
}
