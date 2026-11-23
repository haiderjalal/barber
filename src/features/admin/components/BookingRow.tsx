"use client";

import { motion } from "motion/react";
import { Clock, Phone } from "lucide-react";

import { Button } from "@/components/ui/Button";
import { callBookingAction, updateBookingStatusAction } from "@/features/admin/actions";
import type { Booking } from "@/features/booking/types";
import { formatTime12h } from "@/lib/time";
import { cn } from "@/lib/utils";

import { useAdminAction } from "../hooks/useAdminAction";

import { StatusBadge } from "./StatusBadge";

interface BookingRowProps {
  booking: Booking;
}

export function BookingRow({ booking }: BookingRowProps) {
  const { run, isPending, errorMessage } = useAdminAction();
  const isWaiting = booking.status === "waiting";
  const isServing = booking.status === "serving";
  const isOpen = isWaiting || isServing;
  const dialNumber = booking.customerPhone.replace(/[^\d+]/g, "");

  return (
    <motion.li
      layout
      transition={{ type: "spring", stiffness: 420, damping: 36 }}
      className={cn(
        "grid gap-4 rounded-2xl border p-4 sm:grid-cols-[1fr_auto] sm:items-center sm:p-5",
        isServing ? "border-success/40 bg-success/5" : "border-line bg-surface",
        !isOpen && "opacity-65",
      )}
    >
      <div className="flex min-w-0 items-center gap-4">
        <span className="grid size-12 shrink-0 place-items-center rounded-xl bg-surface-raised font-display text-lg tabular-nums text-gold">
          #{booking.token}
        </span>
        <div className="min-w-0">
          <p className="truncate font-semibold text-cream">{booking.customerName}</p>
          <a
            href={`tel:${dialNumber}`}
            className="inline-flex items-center gap-1.5 text-sm text-muted underline-offset-4 transition-colors hover:text-cream hover:underline"
          >
            <Phone className="size-3.5" aria-hidden="true" />
            {booking.customerPhone}
          </a>
          <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-2 text-sm text-muted">
            <span className="inline-flex items-center gap-1.5">
              <Clock className="size-3.5" aria-hidden="true" />
              {formatTime12h(booking.startTime)}
            </span>
            <span>
              {booking.serviceName} · {booking.durationMinutes} min
            </span>
            <StatusBadge status={booking.status} />
          </div>
        </div>
      </div>

      {isOpen ? (
        <div className="flex flex-wrap gap-2 sm:justify-end">
          {isWaiting ? (
            <Button size="sm" disabled={isPending} onClick={() => run(() => callBookingAction(booking.id))}>
              Call
            </Button>
          ) : null}
          {isServing ? (
            <Button
              size="sm"
              variant="secondary"
              disabled={isPending}
              onClick={() => run(() => updateBookingStatusAction(booking.id, "completed"))}
            >
              Done
            </Button>
          ) : null}
          <Button
            size="sm"
            variant="danger"
            disabled={isPending}
            onClick={() => run(() => updateBookingStatusAction(booking.id, "no_show"))}
          >
            No-show
          </Button>
          {isWaiting ? (
            <Button
              size="sm"
              variant="ghost"
              disabled={isPending}
              onClick={() => run(() => updateBookingStatusAction(booking.id, "cancelled"))}
            >
              Cancel
            </Button>
          ) : null}
        </div>
      ) : null}

      {errorMessage ? (
        <p role="alert" className="text-sm text-danger sm:col-span-2">
          {errorMessage}
        </p>
      ) : null}
    </motion.li>
  );
}
