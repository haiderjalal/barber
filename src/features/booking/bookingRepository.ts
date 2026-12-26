import "server-only";

import { z } from "zod";

import { getAdminClient } from "@/lib/supabase/adminClient";

import { BOOKING_STATUSES, type Booking, type CreateBookingInput } from "./types";

/*
 * Supabase access for bookings and barber slot closures. Services decide what to do,
 * this module only reads and writes rows. Queue numbers and slot limits are enforced by
 * the prepare_booking() trigger in supabase/migrations/0001_barber_accounts.sql.
 */

const BOOKING_COLUMNS =
  "id, barber_id, booking_date, start_time, token, service_id, service_name, duration_minutes, customer_name, customer_phone, status, created_at, updated_at";

const bookingRowSchema = z.object({
  id: z.string(),
  barber_id: z.string(),
  booking_date: z.string(),
  start_time: z.string(),
  token: z.number().int(),
  service_id: z.string(),
  service_name: z.string(),
  duration_minutes: z.number().int(),
  customer_name: z.string(),
  customer_phone: z.string(),
  status: z.enum(BOOKING_STATUSES),
  created_at: z.string(),
  updated_at: z.string(),
});

type BookingRow = z.infer<typeof bookingRowSchema>;

/** Raised when the database rejects an insert because of a slot rule. `code` is the rule's message. */
export class BookingRejectedError extends Error {
  constructor(readonly code: string) {
    super(code);
    this.name = "BookingRejectedError";
  }
}

const SLOT_RULE_CODES = new Set(["barber_unavailable", "slot_closed", "slot_full"]);

function toBooking(row: BookingRow): Booking {
  return {
    id: row.id,
    barberId: row.barber_id,
    token: row.token,
    date: row.booking_date,
    // Postgres returns time as HH:mm:ss. The app uses HH:mm everywhere.
    startTime: row.start_time.slice(0, 5),
    serviceId: row.service_id,
    serviceName: row.service_name,
    durationMinutes: row.duration_minutes,
    customerName: row.customer_name,
    customerPhone: row.customer_phone,
    status: row.status,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

function throwOnError(error: { message: string } | null, action: string): void {
  if (error) {
    throw new Error(`Failed to ${action}: ${error.message}`);
  }
}

export async function findBookingById(bookingId: string): Promise<Booking | null> {
  const { data, error } = await getAdminClient()
    .from("bookings")
    .select(BOOKING_COLUMNS)
    .eq("id", bookingId)
    .maybeSingle();
  throwOnError(error, "load booking");
  return data ? toBooking(bookingRowSchema.parse(data)) : null;
}

/** All bookings for one barber on one date, in queue order. */
export async function listBookingsForBarberDate(barberId: string, date: string): Promise<Booking[]> {
  const { data, error } = await getAdminClient()
    .from("bookings")
    .select(BOOKING_COLUMNS)
    .eq("barber_id", barberId)
    .eq("booking_date", date)
    .order("token", { ascending: true });
  throwOnError(error, "load bookings");
  return z.array(bookingRowSchema).parse(data).map(toBooking);
}

export async function listBookingsForBarberDates(barberId: string, dates: readonly string[]): Promise<Booking[]> {
  const { data, error } = await getAdminClient()
    .from("bookings")
    .select(BOOKING_COLUMNS)
    .eq("barber_id", barberId)
    .in("booking_date", [...dates]);
  throwOnError(error, "load bookings");
  return z.array(bookingRowSchema).parse(data).map(toBooking);
}

/** Inserts a booking. The database assigns the queue number and rejects full or closed slots. */
export async function insertBooking(input: CreateBookingInput & { serviceName: string; durationMinutes: number }): Promise<Booking> {
  const { data, error } = await getAdminClient()
    .from("bookings")
    .insert({
      barber_id: input.barberId,
      booking_date: input.date,
      start_time: input.startTime,
      service_id: input.serviceId,
      service_name: input.serviceName,
      duration_minutes: input.durationMinutes,
      customer_name: input.customerName,
      customer_phone: input.customerPhone,
    })
    .select(BOOKING_COLUMNS)
    .single();

  if (error) {
    if (SLOT_RULE_CODES.has(error.message)) {
      throw new BookingRejectedError(error.message);
    }
    throw new Error(`Failed to insert booking: ${error.message}`);
  }
  return toBooking(bookingRowSchema.parse(data));
}

/** Writes the status and timestamp of bookings that changed. Other columns are never updated here. */
export async function saveBookingStatuses(bookings: readonly Booking[]): Promise<void> {
  const client = getAdminClient();
  const results = await Promise.all(
    bookings.map((booking) =>
      client
        .from("bookings")
        .update({ status: booking.status, updated_at: booking.updatedAt })
        .eq("id", booking.id),
    ),
  );
  for (const result of results) {
    throwOnError(result.error, "save booking status");
  }
}

/** Start times ("HH:mm") the barber has closed on one date. */
export async function listClosedStartTimes(barberId: string, date: string): Promise<string[]> {
  const { data, error } = await getAdminClient()
    .from("barber_slot_closures")
    .select("start_time")
    .eq("barber_id", barberId)
    .eq("closure_date", date);
  throwOnError(error, "load closed slots");
  return z
    .array(z.object({ start_time: z.string() }))
    .parse(data)
    .map((row) => row.start_time.slice(0, 5));
}

export async function addSlotClosure(barberId: string, date: string, startTime: string): Promise<void> {
  const { error } = await getAdminClient()
    .from("barber_slot_closures")
    .insert({ barber_id: barberId, closure_date: date, start_time: startTime });
  // 23505 = unique violation: the slot is already closed, which is the state we want.
  if (error && error.code !== "23505") {
    throw new Error(`Failed to close slot: ${error.message}`);
  }
}

export async function removeSlotClosure(barberId: string, date: string, startTime: string): Promise<void> {
  const { error } = await getAdminClient()
    .from("barber_slot_closures")
    .delete()
    .eq("barber_id", barberId)
    .eq("closure_date", date)
    .eq("start_time", startTime);
  throwOnError(error, "reopen slot");
}
