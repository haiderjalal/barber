import "server-only";

import { redirect } from "next/navigation";

import { createAuthClient } from "@/lib/supabase/authClient";

import { findActiveBarberById } from "./barberRepository";
import type { BarberProfile } from "./types";

/** The signed-in, active barber, or null when nobody (or an inactive account) is signed in. */
export async function getSignedInBarber(): Promise<BarberProfile | null> {
  const supabase = await createAuthClient();
  const { data, error } = await supabase.auth.getUser();
  if (error || !data.user) {
    return null;
  }
  return findActiveBarberById(data.user.id);
}

/** Guards barber pages and actions. Redirects to sign-in when there is no active barber session. */
export async function requireBarber(): Promise<BarberProfile> {
  const barber = await getSignedInBarber();
  if (!barber) {
    redirect("/admin/login");
  }
  return barber;
}
