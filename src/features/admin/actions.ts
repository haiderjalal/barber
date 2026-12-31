"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";

import {
  callBooking,
  callNextBooking,
  createWalkInBooking,
  setSlotOpen,
  updateBookingStatus,
} from "@/features/admin/adminService";
import { walkInBookingSchema } from "@/features/admin/schemas";
import { requireBarber } from "@/features/barber/barberAuth";
import { findActiveBarberById } from "@/features/barber/barberRepository";
import { bookingIdSchema, dateSchema, startTimeSchema } from "@/features/booking/schemas";
import type { Booking } from "@/features/booking/types";
import { createAuthClient } from "@/lib/supabase/authClient";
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

const GENERIC_LOGIN_ERROR = "Those details don't match our records.";

function refreshDashboard(): void {
  revalidatePath("/admin", "layout");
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

  const supabase = await createAuthClient();
  const { data, error } = await supabase.auth.signInWithPassword({
    email: parsed.data.email,
    password: parsed.data.password,
  });
  if (error || !data.user) {
    logger.info("Barber sign-in rejected");
    return { message: GENERIC_LOGIN_ERROR };
  }

  // A valid Supabase login without an active barber row (or a deactivated barber) must not get in.
  const barber = await findActiveBarberById(data.user.id);
  if (!barber) {
    await supabase.auth.signOut();
    logger.info("Sign-in blocked: no active barber profile");
    return { message: GENERIC_LOGIN_ERROR };
  }

  redirect("/admin");
}

export async function logoutAction(): Promise<void> {
  const supabase = await createAuthClient();
  await supabase.auth.signOut();
  redirect("/admin/login");
}

export async function callNextAction(date: unknown): Promise<Result<Booking>> {
  const barber = await requireBarber();
  const parsedDate = dateSchema.safeParse(date);
  if (!parsedDate.success) {
    return fail("Choose a valid date.");
  }

  try {
    const result = await callNextBooking(barber.id, parsedDate.data);
    refreshDashboard();
    return result;
  } catch (error) {
    logger.error("Failed to call next customer", error);
    return fail("Something went wrong. Please try again.");
  }
}

export async function callBookingAction(bookingId: unknown): Promise<Result<Booking>> {
  const barber = await requireBarber();
  const parsedId = bookingIdSchema.safeParse(bookingId);
  if (!parsedId.success) {
    return fail("Booking not found.");
  }

  try {
    const result = await callBooking(barber.id, parsedId.data);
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
  const barber = await requireBarber();
  const parsedId = bookingIdSchema.safeParse(bookingId);
  const parsedStatus = ownerStatusSchema.safeParse(nextStatus);
  if (!parsedId.success || !parsedStatus.success) {
    return fail("This booking can't be updated that way.");
  }

  try {
    const result = await updateBookingStatus(barber.id, parsedId.data, parsedStatus.data);
    refreshDashboard();
    return result;
  } catch (error) {
    logger.error("Failed to update booking status", error);
    return fail("Something went wrong. Please try again.");
  }
}

export async function setSlotOpenAction(date: unknown, startTime: unknown, isOpen: unknown): Promise<Result<null>> {
  const barber = await requireBarber();
  const parsedDate = dateSchema.safeParse(date);
  const parsedTime = startTimeSchema.safeParse(startTime);
  const parsedOpen = z.boolean().safeParse(isOpen);
  if (!parsedDate.success || !parsedTime.success || !parsedOpen.success) {
    return fail("Choose a valid slot.");
  }

  try {
    const result = await setSlotOpen(barber.id, parsedDate.data, parsedTime.data, parsedOpen.data);
    if (result.success) {
      refreshDashboard();
    }
    return result;
  } catch (error) {
    logger.error("Failed to change slot availability", error);
    return fail("Something went wrong. Please try again.");
  }
}

export async function createWalkInAction(input: unknown): Promise<Result<Booking>> {
  const barber = await requireBarber();
  const parsed = walkInBookingSchema.safeParse(input);
  if (!parsed.success) {
    return fail(parsed.error.issues[0]?.message ?? "Check the walk-in details and try again.");
  }

  try {
    const result = await createWalkInBooking(barber.id, parsed.data);
    if (result.success) {
      refreshDashboard();
    }
    return result;
  } catch (error) {
    logger.error("Failed to create walk-in booking", error);
    return fail("Something went wrong. Please try again.");
  }
}
