"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";

import { Button } from "@/components/ui/Button";
import { TextField } from "@/components/ui/TextField";
import type { ServiceDefinition } from "@/config/shop";
import { createWalkInAction } from "@/features/admin/actions";
import { walkInBookingSchema, type WalkInBookingPayload } from "@/features/admin/schemas";

interface WalkInFormProps {
  date: string;
  startTime: string;
  slotLabel: string;
  services: readonly ServiceDefinition[];
  onDone: () => void;
  onCancel: () => void;
}

/** Books a customer who came in without an appointment, into a chosen slot. */
export function WalkInForm({ date, startTime, slotLabel, services, onDone, onCancel }: WalkInFormProps) {
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<WalkInBookingPayload>({
    resolver: zodResolver(walkInBookingSchema),
    defaultValues: { serviceId: services[0]?.id ?? "", customerName: "", customerPhone: "" },
    mode: "onTouched",
  });

  const submit = handleSubmit(async (values) => {
    const result = await createWalkInAction({ ...values, date, startTime });
    if (!result.success) {
      setError("root.server", { message: result.message });
      return;
    }
    onDone();
  });

  const serviceError = errors.serviceId?.message;

  return (
    <form onSubmit={submit} noValidate className="space-y-5 rounded-2xl border border-gold/40 bg-gold/5 p-5 sm:p-6">
      <div>
        <p className="font-display text-xl text-cream">Walk-in at {slotLabel}</p>
        <p className="mt-1 text-sm text-muted">Books this customer into the slot now. They take one of the open spots.</p>
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        <div className="space-y-2 sm:col-span-2">
          <label htmlFor="walk-in-service" className="block text-sm font-medium text-cream">
            Service
          </label>
          <select
            id="walk-in-service"
            aria-invalid={Boolean(serviceError)}
            className="h-12 w-full rounded-xl border border-line bg-surface-raised px-4 text-cream outline-none focus:border-gold focus:ring-4 focus:ring-gold/15"
            {...register("serviceId")}
          >
            {services.map((service) => (
              <option key={service.id} value={service.id}>
                {service.name} · {service.durationMinutes} min
              </option>
            ))}
          </select>
          {serviceError ? <p className="text-sm text-danger">{serviceError}</p> : null}
        </div>

        <TextField
          label="Customer name"
          autoComplete="off"
          placeholder="Walk-in name"
          error={errors.customerName?.message}
          {...register("customerName")}
        />
        <TextField
          label="Phone number"
          type="tel"
          inputMode="tel"
          autoComplete="off"
          placeholder="+1 555 0100"
          error={errors.customerPhone?.message}
          {...register("customerPhone")}
        />
      </div>

      {errors.root?.server?.message ? (
        <p role="alert" className="animate-shake text-sm text-danger">
          {errors.root.server.message}
        </p>
      ) : null}

      <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
        <Button variant="ghost" size="sm" onClick={onCancel} disabled={isSubmitting}>
          Cancel
        </Button>
        <Button type="submit" size="sm" disabled={isSubmitting}>
          {isSubmitting ? "Booking…" : "Book walk-in"}
        </Button>
      </div>
    </form>
  );
}
