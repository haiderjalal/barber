"use server";

import { revalidatePath } from "next/cache";

import { logger } from "@/lib/logger";
import { fail, ok, type Result } from "@/lib/result";

import { cancelBookingByCustomer, createBooking } from "./bookingService";
import { bookingIdSchema, createBookingSchema } from "./schemas";

export async function createBookingAction(input: unknown): Promise<Result<{ bookingId: string }>> {
  const parsed = createBookingSchema.safeParse(input);
  if (!parsed.success) {
    return fail(parsed.error.issues[0]?.message ?? "Please check your details and try again.");
  }

  // Bots fill the hidden honeypot field. Reject quietly with a generic message.
  if (parsed.data.website) {
    return fail("We couldn't save your booking. Please try again.");
  }

  const { customerName, customerPhone, barberId, serviceId, date, startTime } = parsed.data;

  try {
    const result = await createBooking({ customerName, customerPhone, barberId, serviceId, date, startTime });
    if (!result.success) {
      return fail(result.message);
    }
    revalidatePath("/admin", "layout");
    return ok({ bookingId: result.data.id });
  } catch (error) {
    logger.error("Failed to create booking", error);
    return fail("We couldn't save your booking. Please try again.");
  }
}

export async function cancelBookingAction(bookingId: unknown): Promise<Result<null>> {
  const parsedId = bookingIdSchema.safeParse(bookingId);
  if (!parsedId.success) {
    return fail("Booking not found.");
  }

  try {
    const result = await cancelBookingByCustomer(parsedId.data);
    if (!result.success) {
      return fail(result.message);
    }
    revalidatePath("/admin", "layout");
    return ok(null);
  } catch (error) {
    logger.error("Failed to cancel booking", error);
    return fail("We couldn't cancel your booking. Please try again.");
  }
}
