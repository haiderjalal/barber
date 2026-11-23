"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";

import { bookingIdSchema, dateSchema } from "@/features/booking/schemas";
import { callBooking, callNextBooking, updateBookingStatus } from "@/features/admin/adminService";
import type { Booking } from "@/features/booking/types";
import { authenticateOwner } from "@/lib/auth/ownerCredentials";
import { endOwnerSession, requireOwner, startOwnerSession } from "@/lib/auth/ownerSession";
import { logger } from "@/lib/logger";
import { fail, type Result } from "@/lib/result";

export interface LoginFormState {
  message?: string;
}

const loginSchema = z.object({
  email: z.email("Enter a valid email address."),
  password: z.string().min(1, "Enter your password."),
});

const ownerStatusSchema = z.enum(["completed", "no_show", "cancelled"]);

function refreshDashboard(): void {
  revalidatePath("/admin");
}

export async function loginAction(
  _previousState: LoginFormState,
  formData: FormData,
): Promise<LoginFormState> {
  const parsed = loginSchema.safeParse({
    email: formData.get("email"),
    password: formData.get("password"),
  });
  if (!parsed.success) {
    return { message: parsed.error.issues[0]?.message ?? "Check your details and try again." };
  }

  if (!authenticateOwner(parsed.data.email, parsed.data.password)) {
    logger.info("Owner sign-in rejected");
    return { message: "Those details don't match our records." };
  }

  await startOwnerSession();
  redirect("/admin");
}

export async function logoutAction(): Promise<void> {
  await endOwnerSession();
  redirect("/admin/login");
}

export async function callNextAction(date: unknown): Promise<Result<Booking>> {
  await requireOwner();
  const parsedDate = dateSchema.safeParse(date);
  if (!parsedDate.success) {
    return fail("Choose a valid date.");
  }

  try {
    const result = await callNextBooking(parsedDate.data);
    refreshDashboard();
    return result;
  } catch (error) {
    logger.error("Failed to call next customer", error);
    return fail("Something went wrong. Please try again.");
  }
}

export async function callBookingAction(bookingId: unknown): Promise<Result<Booking>> {
  await requireOwner();
  const parsedId = bookingIdSchema.safeParse(bookingId);
  if (!parsedId.success) {
    return fail("Booking not found.");
  }

  try {
    const result = await callBooking(parsedId.data);
    refreshDashboard();
    return result;
  } catch (error) {
    logger.error("Failed to call booking", error);
    return fail("Something went wrong. Please try again.");
  }
}

export async function updateBookingStatusAction(
  bookingId: unknown,
  nextStatus: unknown,
): Promise<Result<Booking>> {
  await requireOwner();
  const parsedId = bookingIdSchema.safeParse(bookingId);
  const parsedStatus = ownerStatusSchema.safeParse(nextStatus);
  if (!parsedId.success || !parsedStatus.success) {
    return fail("This booking can't be updated that way.");
  }

  try {
    const result = await updateBookingStatus(parsedId.data, parsedStatus.data);
    refreshDashboard();
    return result;
  } catch (error) {
    logger.error("Failed to update booking status", error);
    return fail("Something went wrong. Please try again.");
  }
}
