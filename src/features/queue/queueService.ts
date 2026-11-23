import "server-only";

import { getShopTimeZone } from "@/config/shop";
import { findBookingById, listBookingsForDate } from "@/features/booking/bookingRepository";
import { getShopNow } from "@/lib/time";

import { buildQueueSnapshot, type QueueSnapshot } from "./queueRules";

/** Public, anonymous view of today's queue. Customer names are never exposed here. */
export interface ShopQueueStatus {
  date: string;
  nowServingToken: number | null;
  waitingCount: number;
  serverTime: string;
}

export async function getQueueSnapshot(bookingId: string): Promise<QueueSnapshot | null> {
  const booking = await findBookingById(bookingId);
  if (!booking) {
    return null;
  }

  const dayBookings = await listBookingsForDate(booking.date);
  const now = new Date();
  return buildQueueSnapshot({
    booking,
    dayBookings,
    shopNow: getShopNow(getShopTimeZone(), now),
    serverTime: now.toISOString(),
  });
}

export async function getShopQueueStatus(): Promise<ShopQueueStatus> {
  const now = new Date();
  const shopNow = getShopNow(getShopTimeZone(), now);
  const dayBookings = await listBookingsForDate(shopNow.date);
  const serving = dayBookings.find((booking) => booking.status === "serving");

  return {
    date: shopNow.date,
    nowServingToken: serving?.token ?? null,
    waitingCount: dayBookings.filter((booking) => booking.status === "waiting").length,
    serverTime: now.toISOString(),
  };
}
