import type { Booking } from "@/features/booking/types";

import { BookingRow } from "./BookingRow";

interface BookingListProps {
  bookings: readonly Booking[];
}

export function BookingList({ bookings }: BookingListProps) {
  if (bookings.length === 0) {
    return (
      <div className="rounded-2xl border border-dashed border-line p-10 text-center">
        <p className="font-display text-xl text-cream">No bookings here yet</p>
        <p className="mt-2 text-sm text-muted">New bookings for this day will appear automatically.</p>
      </div>
    );
  }

  return (
    <ol className="space-y-3" aria-label="Bookings">
      {bookings.map((booking) => (
        <BookingRow key={booking.id} booking={booking} />
      ))}
    </ol>
  );
}
