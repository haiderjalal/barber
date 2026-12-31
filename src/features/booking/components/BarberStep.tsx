"use client";

import { motion } from "motion/react";
import { UserRound } from "lucide-react";

import { SelectionMark } from "@/components/shared/SelectionMark";
import type { BarberProfile } from "@/features/barber/types";
import { cn } from "@/lib/utils";

import { StepHeading } from "./StepProgress";

interface BarberStepProps {
  barbers: readonly BarberProfile[];
  selectedBarberId: string | null;
  onSelect: (barber: BarberProfile) => void;
}

/** Lets the customer choose which barber to book. Each barber has their own times and queue. */
export function BarberStep({ barbers, selectedBarberId, onSelect }: BarberStepProps) {
  return (
    <section aria-labelledby="barber-step-title">
      <StepHeading
        id="barber-step-title"
        title="Choose your barber"
        subtitle="Each barber has their own times and queue."
      />

      <div className="mt-8 grid gap-3 sm:grid-cols-2">
        {barbers.map((barber, index) => {
          const isSelected = selectedBarberId === barber.id;
          return (
            <motion.button
              key={barber.id}
              type="button"
              aria-pressed={isSelected}
              onClick={() => onSelect(barber)}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.04 * index, duration: 0.3 }}
              whileHover={{ y: -3 }}
              whileTap={{ scale: 0.97 }}
              className={cn(
                "relative flex items-center gap-4 rounded-2xl border px-5 py-5 text-left transition-colors duration-300",
                isSelected ? "border-gold bg-gold/10 text-cream" : "border-line bg-surface text-cream hover:border-gold/50",
              )}
            >
              <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-surface-raised text-gold">
                <UserRound className="size-5" aria-hidden="true" />
              </span>
              <SelectionMark selected={isSelected} />
              <span className="font-display text-xl">{barber.displayName}</span>
            </motion.button>
          );
        })}
      </div>
    </section>
  );
}
