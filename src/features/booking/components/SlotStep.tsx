"use client";

import { motion } from "motion/react";
import { useEffect, useState } from "react";

import { SelectionMark } from "@/components/shared/SelectionMark";
import { Button } from "@/components/ui/Button";
import type { ApiResponse } from "@/lib/result";
import { formatDisplayDate } from "@/lib/time";
import { cn } from "@/lib/utils";

import type { BookingSlot, DayAvailability } from "../types";

import { StepHeading } from "./StepProgress";

type SlotLoadState =
  | { status: "loading" }
  | { status: "ready"; slots: BookingSlot[] }
  | { status: "error" };

interface SlotStepProps {
  barberId: string;
  date: string;
  selectedTime: string | null;
  onSelect: (startTime: string) => void;
}

function describeSlot(slot: BookingSlot): string {
  if (!slot.isAvailable) {
    return "Unavailable";
  }
  return slot.remaining === 1 ? "1 spot left" : `${slot.remaining} spots left`;
}

/** Loads one barber's slot availability for one date. Remount with a new key to load a different barber or date. */
export function SlotStep({ barberId, date, selectedTime, onSelect }: SlotStepProps) {
  const [loadState, setLoadState] = useState<SlotLoadState>({ status: "loading" });
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    const controller = new AbortController();

    fetch(`/api/availability?barberId=${encodeURIComponent(barberId)}&date=${encodeURIComponent(date)}`, {
      cache: "no-store",
      signal: controller.signal,
    })
      .then(async (response) => {
        const body = (await response.json()) as ApiResponse<DayAvailability>;
        if (!response.ok || !body.success) {
          throw new Error("Availability request failed");
        }
        setLoadState({ status: "ready", slots: body.data.slots });
      })
      .catch(() => {
        if (!controller.signal.aborted) {
          setLoadState({ status: "error" });
        }
      });

    return () => controller.abort();
  }, [barberId, date, attempt]);

  function retry(): void {
    setLoadState({ status: "loading" });
    setAttempt((current) => current + 1);
  }

  return (
    <section aria-labelledby="time-step-title">
      <StepHeading
        id="time-step-title"
        title="Pick your time"
        subtitle={`Appointments on ${formatDisplayDate(date)}. Each slot holds a limited number of customers.`}
      />

      <div className="mt-8" aria-live="polite">
        {loadState.status === "loading" ? (
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4" aria-label="Loading time slots">
            {Array.from({ length: 12 }, (_, index) => (
              <div key={index} className="skeleton-shimmer h-20 rounded-2xl border border-line bg-surface" />
            ))}
          </div>
        ) : null}

        {loadState.status === "error" ? (
          <div className="flex flex-col items-start gap-4 rounded-2xl border border-danger/30 bg-danger/5 p-6">
            <p className="text-cream">We couldn&apos;t load the time slots. Check your connection and try again.</p>
            <Button variant="secondary" size="sm" onClick={retry}>
              Try again
            </Button>
          </div>
        ) : null}

        {loadState.status === "ready" ? (
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            {loadState.slots.map((slot, index) => {
              const isSelected = selectedTime === slot.startTime;
              return (
                <motion.button
                  key={slot.startTime}
                  type="button"
                  disabled={!slot.isAvailable}
                  aria-pressed={isSelected}
                  onClick={() => onSelect(slot.startTime)}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.02 * index, duration: 0.3 }}
                  whileHover={slot.isAvailable ? { y: -3 } : undefined}
                  whileTap={slot.isAvailable ? { scale: 0.97 } : undefined}
                  className={cn(
                    "relative rounded-2xl border px-4 py-4 text-left transition-colors duration-300",
                    isSelected && "border-gold bg-gold/10",
                    !isSelected && slot.isAvailable && "border-line bg-surface hover:border-gold/50",
                    !slot.isAvailable && "cursor-not-allowed border-line/50 bg-surface/40 opacity-50",
                  )}
                >
                  <SelectionMark selected={isSelected} />
                  <span className="block font-display text-lg text-cream">{slot.label}</span>
                  <span className={cn("mt-1 block text-xs", slot.isAvailable ? "text-gold" : "text-muted")}>
                    {describeSlot(slot)}
                  </span>
                </motion.button>
              );
            })}
          </div>
        ) : null}
      </div>
    </section>
  );
}
