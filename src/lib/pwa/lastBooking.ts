/*
 * Remembers the customer's most recent booking on this device, so the "My ticket" tab can
 * open it later. Stored in localStorage, so it never leaves the device.
 */
const LAST_BOOKING_KEY = "barber:lastBookingId";

export function saveLastBookingId(bookingId: string): void {
  try {
    window.localStorage.setItem(LAST_BOOKING_KEY, bookingId);
  } catch {
    // Storage can be blocked (private mode). The ticket is still reachable from the confirmation link.
  }
}

export function readLastBookingId(): string | null {
  try {
    return window.localStorage.getItem(LAST_BOOKING_KEY);
  } catch {
    return null;
  }
}
