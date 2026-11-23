import { motion } from "motion/react";
import { Check } from "lucide-react";

import { cn } from "@/lib/utils";

export interface StepDefinition {
  id: string;
  label: string;
}

interface StepProgressProps {
  steps: readonly StepDefinition[];
  currentIndex: number;
}

export function StepProgress({ steps, currentIndex }: StepProgressProps) {
  return (
    <ol aria-label="Booking progress" className="flex items-center gap-2 sm:gap-4">
      {steps.map((step, index) => {
        const isDone = index < currentIndex;
        const isCurrent = index === currentIndex;
        const hasNext = index < steps.length - 1;

        return (
          <li
            key={step.id}
            aria-current={isCurrent ? "step" : undefined}
            className="flex flex-1 items-center gap-2 last:flex-none sm:gap-3"
          >
            <span
              className={cn(
                "grid size-8 shrink-0 place-items-center rounded-full border text-sm font-semibold transition-colors duration-500",
                isDone && "border-gold bg-gold text-ink",
                isCurrent && "border-gold text-gold shadow-[0_0_20px_-4px_rgba(214,162,74,0.8)]",
                !isDone && !isCurrent && "border-line text-muted",
              )}
            >
              {isDone ? <Check className="size-4" aria-hidden="true" /> : index + 1}
            </span>
            <span className={cn("hidden text-sm sm:block", isCurrent ? "text-cream" : "text-muted")}>
              {step.label}
            </span>
            {hasNext ? (
              <span className="relative h-px flex-1 overflow-hidden bg-line">
                <motion.span
                  className="absolute inset-y-0 left-0 bg-gold"
                  initial={false}
                  animate={{ width: isDone ? "100%" : "0%" }}
                  transition={{ duration: 0.6, ease: "easeOut" }}
                />
              </span>
            ) : null}
          </li>
        );
      })}
    </ol>
  );
}

interface StepHeadingProps {
  id: string;
  title: string;
  subtitle?: string;
}

export function StepHeading({ id, title, subtitle }: StepHeadingProps) {
  return (
    <div>
      <h2 id={id} className="font-display text-3xl text-cream sm:text-4xl">
        {title}
      </h2>
      {subtitle ? <p className="mt-2 text-muted">{subtitle}</p> : null}
    </div>
  );
}
