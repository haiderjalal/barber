import "server-only";

import { getShopTimeZone } from "@/config/shop";
import { findBarberNameById, listActiveBarbers } from "@/features/barber/barberRepository";
import { findBookingById, listBookingsForBarberDate } from "@/features/booking/bookingRepository";
import { getShopNow } from "@/lib/time";

import { buildQueueSnapshot, type QueueSnapshot } from "./queueRules";

/** Public, anonymous queue summary for one barber. Customer names are never exposed here. */
export interface BarberQueueStatus {
  barberId: string;
  displayName: string;
  nowServingToken: number | null;
  waitingCount: number;
}

export interface ShopQueueStatus {
  date: string;
  barbers: BarberQueueStatus[];
  serverTime: string;
}

export async function getQueueSnapshot(bookingId: string): Promise<QueueSnapshot | null> {
  const booking = await findBookingById(bookingId);
  if (!booking) {
    return null;
  }

  const [dayBookings, barberName] = await Promise.all([
    listBookingsForBarberDate(booking.barberId, booking.date),
    findBarberNameById(booking.barberId),
  ]);
  const now = new Date();
  return buildQueueSnapshot({
    booking,
    barberName: barberName ?? "Your barber",
    dayBookings,
    shopNow: getShopNow(getShopTimeZone(), now),
    serverTime: now.toISOString(),
  });
}

/** Today's queue for every active barber, shown on the home page. */
export async function getShopQueueStatus(): Promise<ShopQueueStatus> {
  const now = new Date();
  const shopNow = getShopNow(getShopTimeZone(), now);
  const barbers = await listActiveBarbers();

  const statuses = await Promise.all(
    barbers.map(async (barber): Promise<BarberQueueStatus> => {
      const dayBookings = await listBookingsForBarberDate(barber.id, shopNow.date);
      return {
        barberId: barber.id,
        displayName: barber.displayName,
        nowServingToken: dayBookings.find((booking) => booking.status === "serving")?.token ?? null,
        waitingCount: dayBookings.filter((booking) => booking.status === "waiting").length,
      };
    }),
  );

  return { date: shopNow.date, barbers: statuses, serverTime: now.toISOString() };
}
