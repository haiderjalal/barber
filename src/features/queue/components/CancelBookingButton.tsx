"use client";

import { useState, useTransition } from "react";

import { Button } from "@/components/ui/Button";
import { cancelBookingAction } from "@/features/booking/actions";

interface CancelBookingButtonProps {
  bookingId: string;
}

/** Two-step cancel so a customer cannot give up their place by accident. */
export function CancelBookingButton({ bookingId }: CancelBookingButtonProps) {
  const [isConfirming, setIsConfirming] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  function confirmCancel(): void {
    setErrorMessage(null);
    startTransition(async () => {
      const result = await cancelBookingAction(bookingId);
      if (!result.success) {
        setErrorMessage(result.message);
        return;
      }
      setIsConfirming(false);
    });
  }

  if (!isConfirming) {
    return (
      <div className="flex justify-center">
        <Button variant="ghost" size="sm" onClick={() => setIsConfirming(true)}>
          Cancel my booking
        </Button>
      </div>
    );
  }

  return (
    <div className="flex flex-col items-center gap-3 rounded-2xl border border-danger/30 bg-danger/5 p-5 text-center sm:flex-row sm:justify-center">
      <p className="text-sm text-cream">Give up your place in the queue?</p>
      <div className="flex gap-2">
        <Button variant="danger" size="sm" onClick={confirmCancel} disabled={isPending}>
          {isPending ? "Cancelling…" : "Yes, cancel"}
        </Button>
        <Button variant="secondary" size="sm" onClick={() => setIsConfirming(false)} disabled={isPending}>
          Keep my place
        </Button>
      </div>
      {errorMessage ? (
        <p role="alert" className="w-full text-sm text-danger">
          {errorMessage}
        </p>
      ) : null}
    </div>
  );
}
