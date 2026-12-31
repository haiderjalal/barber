import { motion } from "motion/react";
import { Clock } from "lucide-react";

import type { ServiceDefinition } from "@/config/shop";
import { SelectionMark } from "@/components/shared/SelectionMark";
import { cn } from "@/lib/utils";

import { StepHeading } from "./StepProgress";

interface ServiceStepProps {
  services: readonly ServiceDefinition[];
  selectedId: string | null;
  onSelect: (service: ServiceDefinition) => void;
}

export function ServiceStep({ services, selectedId, onSelect }: ServiceStepProps) {
  return (
    <section aria-labelledby="service-step-title">
      <StepHeading
        id="service-step-title"
        title="What do you need today?"
        subtitle="Your service length helps us estimate how long you'll wait."
      />

      <div className="mt-8 grid gap-4 sm:grid-cols-3">
        {services.map((service, index) => {
          const isSelected = selectedId === service.id;
          return (
            <motion.button
              key={service.id}
              type="button"
              aria-pressed={isSelected}
              onClick={() => onSelect(service)}
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.08 * index, duration: 0.45 }}
              whileHover={{ y: -4 }}
              whileTap={{ scale: 0.98 }}
              className={cn(
                "relative rounded-2xl border p-5 text-left transition-colors duration-300",
                isSelected ? "border-gold bg-gold/10" : "border-line bg-surface hover:border-gold/50",
              )}
            >
              <SelectionMark selected={isSelected} />
              <span className="block font-display text-xl text-cream">{service.name}</span>
              <span className="mt-2 block text-sm leading-relaxed text-muted">{service.description}</span>
              <span className="mt-5 inline-flex items-center gap-1.5 text-sm font-medium text-gold">
                <Clock className="size-4" aria-hidden="true" />
                {service.durationMinutes} min
              </span>
            </motion.button>
          );
        })}
      </div>
    </section>
  );
}
