"use client";

import { AnimatePresence, motion, type Variants } from "motion/react";
import { useRouter } from "next/navigation";
import { useState } from "react";

import { saveLastBookingId } from "@/lib/pwa/lastBooking";

import type { ServiceDefinition } from "@/config/shop";
import { Button } from "@/components/ui/Button";
import type { BarberProfile } from "@/features/barber/types";
import { createBookingAction } from "@/features/booking/actions";
import type { CustomerDetailsValues } from "@/features/booking/schemas";
import { formatDisplayDate, formatTime12h } from "@/lib/time";

import { BarberStep } from "./BarberStep";
import { DateStep } from "./DateStep";
import { DetailsStep, type BookingSummary } from "./DetailsStep";
import { ServiceStep } from "./ServiceStep";
import { SlotStep } from "./SlotStep";
import { StepProgress, type StepDefinition } from "./StepProgress";

const STEPS: readonly StepDefinition[] = [
  { id: "service", label: "Service" },
  { id: "barber", label: "Barber" },
  { id: "date", label: "Day" },
  { id: "time", label: "Time" },
  { id: "details", label: "Details" },
];

const stepVariants: Variants = {
  enter: (direction: number) => ({ x: direction * 48, opacity: 0 }),
  center: { x: 0, opacity: 1 },
  exit: (direction: number) => ({ x: direction * -48, opacity: 0 }),
};

interface BookingSelection {
  service: ServiceDefinition | null;
  barber: BarberProfile | null;
  date: string | null;
  startTime: string | null;
}

interface BookingWizardProps {
  services: readonly ServiceDefinition[];
  barbers: readonly BarberProfile[];
  dates: readonly string[];
}

export function BookingWizard({ services, barbers, dates }: BookingWizardProps) {
  const router = useRouter();
  const [stepIndex, setStepIndex] = useState(0);
  const [direction, setDirection] = useState(1);
  const [selection, setSelection] = useState<BookingSelection>({
    service: null,
    barber: null,
    date: null,
    startTime: null,
  });

  function goToStep(nextIndex: number): void {
    setDirection(nextIndex > stepIndex ? 1 : -1);
    setStepIndex(nextIndex);
  }

  function chooseService(service: ServiceDefinition): void {
    setSelection((previous) => ({ ...previous, service }));
    goToStep(1);
  }

  function chooseBarber(barber: BarberProfile): void {
    setSelection((previous) => ({
      ...previous,
      barber,
      // Times belong to a barber, so a different barber clears the chosen day and time.
      date: previous.barber?.id === barber.id ? previous.date : null,
      startTime: previous.barber?.id === barber.id ? previous.startTime : null,
    }));
    goToStep(2);
  }

  function chooseDate(date: string): void {
    setSelection((previous) => ({
      ...previous,
      date,
      // A different day invalidates the previously chosen time.
      startTime: previous.date === date ? previous.startTime : null,
    }));
    goToStep(3);
  }

  function chooseTime(startTime: string): void {
    setSelection((previous) => ({ ...previous, startTime }));
    goToStep(4);
  }

  async function submitBooking(details: CustomerDetailsValues): Promise<string | null> {
    const { service, barber, date, startTime } = selection;
    if (!service || !barber || !date || !startTime) {
      return "Please choose a service, a barber, a day and a time first.";
    }

    const result = await createBookingAction({
      barberId: barber.id,
      serviceId: service.id,
      date,
      startTime,
      customerName: details.customerName,
      customerPhone: details.customerPhone,
      website: details.website,
    });
    if (!result.success) {
      return result.message;
    }

    saveLastBookingId(result.data.bookingId);
    router.push(`/queue/${result.data.bookingId}?booked=1`);
    return null;
  }

  const summary: BookingSummary | null =
    selection.service && selection.barber && selection.date && selection.startTime
      ? {
          serviceName: selection.service.name,
          barberName: selection.barber.displayName,
          dateLabel: formatDisplayDate(selection.date),
          timeLabel: formatTime12h(selection.startTime),
          durationMinutes: selection.service.durationMinutes,
        }
      : null;

  return (
    <div className="mx-auto w-full max-w-3xl">
      <StepProgress steps={STEPS} currentIndex={stepIndex} />

      <div className="surface-glass relative mt-8 min-h-[460px] overflow-hidden rounded-3xl p-6 shadow-2xl shadow-black/40 sm:p-10">
        <AnimatePresence mode="wait" custom={direction} initial={false}>
          <motion.div
            key={STEPS[stepIndex]?.id}
            custom={direction}
            variants={stepVariants}
            initial="enter"
            animate="center"
            exit="exit"
            transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
          >
            {stepIndex === 0 ? (
              <ServiceStep services={services} selectedId={selection.service?.id ?? null} onSelect={chooseService} />
            ) : null}

            {stepIndex === 1 ? (
              <BarberStep
                barbers={barbers}
                selectedBarberId={selection.barber?.id ?? null}
                onSelect={chooseBarber}
              />
            ) : null}

            {stepIndex === 2 ? (
              <DateStep dates={dates} selectedDate={selection.date} onSelect={chooseDate} />
            ) : null}

            {stepIndex === 3 && selection.barber && selection.date ? (
              <SlotStep
                key={`${selection.barber.id}-${selection.date}`}
                barberId={selection.barber.id}
                date={selection.date}
                selectedTime={selection.startTime}
                onSelect={chooseTime}
              />
            ) : null}

            {stepIndex === 4 && summary ? <DetailsStep summary={summary} onSubmit={submitBooking} /> : null}
          </motion.div>
        </AnimatePresence>
      </div>

      {stepIndex > 0 ? (
        <div className="mt-6 flex justify-start">
          <Button variant="ghost" size="sm" onClick={() => goToStep(stepIndex - 1)}>
            ← Back
          </Button>
        </div>
      ) : null}
    </div>
  );
}
