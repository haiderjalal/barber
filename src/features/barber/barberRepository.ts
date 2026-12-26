import "server-only";

import { z } from "zod";

import { getAdminClient } from "@/lib/supabase/adminClient";

import type { BarberProfile } from "./types";

const barberRowSchema = z.object({
  id: z.string(),
  display_name: z.string(),
});

const BARBER_COLUMNS = "id, display_name";

function toBarberProfile(row: z.infer<typeof barberRowSchema>): BarberProfile {
  return { id: row.id, displayName: row.display_name };
}

/** Barbers customers can choose from. Inactive barbers are hidden. */
export async function listActiveBarbers(): Promise<BarberProfile[]> {
  const { data, error } = await getAdminClient()
    .from("barbers")
    .select(BARBER_COLUMNS)
    .eq("is_active", true)
    .order("display_name", { ascending: true });
  if (error) {
    throw new Error(`Failed to load barbers: ${error.message}`);
  }
  return z.array(barberRowSchema).parse(data).map(toBarberProfile);
}

export async function findActiveBarberById(barberId: string): Promise<BarberProfile | null> {
  const { data, error } = await getAdminClient()
    .from("barbers")
    .select(BARBER_COLUMNS)
    .eq("id", barberId)
    .eq("is_active", true)
    .maybeSingle();
  if (error) {
    throw new Error(`Failed to load barber: ${error.message}`);
  }
  return data ? toBarberProfile(barberRowSchema.parse(data)) : null;
}

/** Name lookup for display. Does not filter by is_active, so past bookings still show a name. */
export async function findBarberNameById(barberId: string): Promise<string | null> {
  const { data, error } = await getAdminClient()
    .from("barbers")
    .select("display_name")
    .eq("id", barberId)
    .maybeSingle();
  if (error) {
    throw new Error(`Failed to load barber name: ${error.message}`);
  }
  return data ? z.object({ display_name: z.string() }).parse(data).display_name : null;
}
