"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { AnimatePresence, motion } from "motion/react";
import { CalendarDays, Clock, LoaderCircle, Scissors, UserRound } from "lucide-react";
import type { ReactNode } from "react";
import { useForm } from "react-hook-form";

import { ArrowRelay } from "@/components/shared/ArrowRelay";
import { RollText } from "@/components/shared/RollText";
import { Button } from "@/components/ui/Button";
import { TextField } from "@/components/ui/TextField";
import { customerDetailsSchema, type CustomerDetailsValues } from "@/features/booking/schemas";

import { StepHeading } from "./StepProgress";

export interface BookingSummary {
  serviceName: string;
  barberName: string;
  dateLabel: string;
  timeLabel: string;
  durationMinutes: number;
}

interface DetailsStepProps {
  summary: BookingSummary;
  /** Returns an error message to show on the form, or null when the booking was saved. */
  onSubmit: (values: CustomerDetailsValues) => Promise<string | null>;
}

export function DetailsStep({ summary, onSubmit }: DetailsStepProps) {
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<CustomerDetailsValues>({
    resolver: zodResolver(customerDetailsSchema),
    defaultValues: { customerName: "", customerPhone: "", website: "" },
    mode: "onTouched",
  });

  const submit = handleSubmit(async (values) => {
    const message = await onSubmit(values);
    if (message) {
      setError("root.server", { message });
    }
  });

  return (
    <section aria-labelledby="details-step-title">
      <StepHeading
        id="details-step-title"
        title="Almost done"
        subtitle="We'll use these details so the shop can reach you about your booking."
      />

      <dl className="mt-8 grid gap-3 rounded-2xl border border-gold/25 bg-gold/5 p-5 text-sm sm:grid-cols-2">
        <SummaryItem icon={<Scissors className="size-4" aria-hidden="true" />} label="Service" value={summary.serviceName} />
        <SummaryItem icon={<UserRound className="size-4" aria-hidden="true" />} label="Barber" value={summary.barberName} />
        <SummaryItem icon={<CalendarDays className="size-4" aria-hidden="true" />} label="Day" value={summary.dateLabel} />
        <SummaryItem
          icon={<Clock className="size-4" aria-hidden="true" />}
          label="Time"
          value={`${summary.timeLabel} · ${summary.durationMinutes} min`}
        />
      </dl>

      <form onSubmit={submit} noValidate className="relative mt-8 grid gap-5 sm:grid-cols-2">
        <TextField
          label="Full name"
          autoComplete="name"
          placeholder="Your name"
          error={errors.customerName?.message}
          {...register("customerName")}
        />
        <TextField
          label="Phone number"
          type="tel"
          inputMode="tel"
          autoComplete="tel"
          placeholder="+1 555 0100"
          hint="Used only by the shop to contact you about this booking."
          error={errors.customerPhone?.message}
          {...register("customerPhone")}
        />

        {/* Honeypot: positioned off-screen and hidden from assistive tech. Only bots fill it in. */}
        <div aria-hidden="true" className="absolute left-[-10000px] top-auto h-px w-px overflow-hidden">
          <label>
            Website
            <input type="text" tabIndex={-1} autoComplete="off" {...register("website")} />
          </label>
        </div>

        {errors.root?.server?.message ? (
          <p role="alert" className="animate-shake text-sm text-danger sm:col-span-2">
            {errors.root.server.message}
          </p>
        ) : null}

        <div className="flex justify-end sm:col-span-2">
          <Button type="submit" size="lg" disabled={isSubmitting} className="group w-full sm:w-auto">
            <AnimatePresence mode="popLayout" initial={false}>
              {isSubmitting ? (
                <motion.span
                  key="saving"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  className="inline-flex items-center gap-2"
                >
                  <LoaderCircle className="size-4 animate-spin" aria-hidden="true" />
                  Saving your booking…
                </motion.span>
              ) : (
                <motion.span
                  key="idle"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  className="inline-flex items-center gap-2"
                >
                  <RollText text="Confirm booking" />
                  <ArrowRelay />
                </motion.span>
              )}
            </AnimatePresence>
          </Button>
        </div>
      </form>
    </section>
  );
}

function SummaryItem({ icon, label, value }: { icon: ReactNode; label: string; value: string }) {
  return (
    <div className="flex items-start gap-3">
      <span className="mt-0.5 text-gold">{icon}</span>
      <div>
        <dt className="text-xs uppercase tracking-wider text-muted">{label}</dt>
        <dd className="mt-0.5 font-medium text-cream">{value}</dd>
      </div>
    </div>
  );
}
