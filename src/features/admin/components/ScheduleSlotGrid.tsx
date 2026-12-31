"use client";

import { useState } from "react";

import { Button } from "@/components/ui/Button";
import type { ServiceDefinition } from "@/config/shop";
import type { BookingSlot } from "@/features/booking/types";
import { cn } from "@/lib/utils";

import { setSlotOpenAction } from "@/features/admin/actions";

import { useAdminAction } from "../hooks/useAdminAction";

import { WalkInForm } from "./WalkInForm";

interface ScheduleSlotGridProps {
  date: string;
  slots: readonly BookingSlot[];
  closedStartTimes: readonly string[];
  startedStartTimes: readonly string[];
  services: readonly ServiceDefinition[];
}

/**
 * The barber's day. Each open slot can take a walk-in, and any slot can be blocked or freed.
 * Blocked slots are hidden from customers; walk-ins go straight into the queue.
 */
export function ScheduleSlotGrid({ date, slots, closedStartTimes, startedStartTimes, services }: ScheduleSlotGridProps) {
  const { run, isPending, errorMessage } = useAdminAction();
  const [walkInStartTime, setWalkInStartTime] = useState<string | null>(null);
  const closed = new Set(closedStartTimes);
  const started = new Set(startedStartTimes);
  const walkInSlot = slots.find((slot) => slot.startTime === walkInStartTime) ?? null;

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

      {walkInSlot ? (
        <WalkInForm
          key={walkInSlot.startTime}
          date={date}
          startTime={walkInSlot.startTime}
          slotLabel={walkInSlot.label}
          services={services}
          onDone={() => setWalkInStartTime(null)}
          onCancel={() => setWalkInStartTime(null)}
        />
      ) : null}

      <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {slots.map((slot) => {
          const isBlocked = closed.has(slot.startTime);
          const hasStarted = started.has(slot.startTime);
          const canWalkIn = !hasStarted && !isBlocked && slot.remaining > 0;
          const isEditing = walkInStartTime === slot.startTime;

          return (
            <li
              key={slot.startTime}
              className={cn(
                "flex flex-col gap-4 rounded-2xl border p-4",
                isBlocked ? "border-danger/30 bg-danger/5" : "border-line bg-surface",
                hasStarted && "opacity-60",
                isEditing && "border-gold/60",
              )}
            >
              <div className="flex items-start justify-between gap-4">
                <div>
                  <p className="font-display text-lg text-cream">{slot.label}</p>
                  <p className={cn("text-xs", isBlocked ? "text-danger" : "text-success")}>
                    {hasStarted ? "Passed" : isBlocked ? "Blocked" : describeRemaining(slot.remaining)}
                  </p>
                </div>
              </div>

              {hasStarted ? null : (
                <div className="flex flex-wrap gap-2">
                  {canWalkIn ? (
                    <Button
                      size="sm"
                      disabled={isPending}
                      aria-label={`Add a walk-in at ${slot.label} on ${date}`}
                      aria-expanded={isEditing}
                      onClick={() => setWalkInStartTime(isEditing ? null : slot.startTime)}
                    >
                      {isEditing ? "Hide walk-in" : "Walk-in"}
                    </Button>
                  ) : null}
                  <Button
                    size="sm"
                    variant={isBlocked ? "secondary" : "ghost"}
                    disabled={isPending}
                    aria-label={`${isBlocked ? "Free" : "Block"} the ${slot.label} slot on ${date}`}
                    onClick={() => run(() => setSlotOpenAction(date, slot.startTime, isBlocked))}
                  >
                    {isBlocked ? "Free slot" : "Block slot"}
                  </Button>
                </div>
              )}
            </li>
          );
        })}
      </ul>
    </section>
  );
}

function describeRemaining(remaining: number): string {
  if (remaining === 0) {
    return "Full";
  }
  return remaining === 1 ? "1 spot left" : `${remaining} spots left`;
}
