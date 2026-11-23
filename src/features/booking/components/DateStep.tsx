import { motion } from "motion/react";

import { cn } from "@/lib/utils";
import { formatDisplayDate } from "@/lib/time";

import { StepHeading } from "./StepProgress";

interface DateStepProps {
  dates: readonly string[];
  selectedDate: string | null;
  onSelect: (date: string) => void;
}

export function DateStep({ dates, selectedDate, onSelect }: DateStepProps) {
  return (
    <section aria-labelledby="date-step-title">
      <StepHeading
        id="date-step-title"
        title="Which day works for you?"
        subtitle={`Bookings are open for the next ${dates.length} days.`}
      />

      <div className="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-4">
        {dates.map((date, index) => {
          const isSelected = selectedDate === date;
          return (
            <motion.button
              key={date}
              type="button"
              aria-pressed={isSelected}
              onClick={() => onSelect(date)}
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.05 * index, duration: 0.35 }}
              whileHover={{ y: -3 }}
              whileTap={{ scale: 0.97 }}
              className={cn(
                "relative rounded-2xl border px-4 py-5 text-left transition-colors duration-300",
                isSelected ? "border-gold bg-gold/10 text-cream" : "border-line bg-surface text-cream hover:border-gold/50",
              )}
            >
              <span className={cn("block text-[11px] font-semibold uppercase tracking-wider", index === 0 ? "text-gold" : "text-muted")}>
                {index === 0 ? "Today" : "Open"}
              </span>
              <span className="mt-1 block font-display text-lg">{formatDisplayDate(date)}</span>
            </motion.button>
          );
        })}
      </div>
    </section>
  );
}
