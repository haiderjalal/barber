import "server-only";

import { createClient, type SupabaseClient } from "@supabase/supabase-js";

import { getSupabaseAdminEnv } from "./env";

let cachedClient: SupabaseClient | null = null;

/**
 * Service-role client for trusted server code. It bypasses Row Level Security, so every
 * caller must check authorization itself (services filter by the signed-in barber's id).
 */
export function getAdminClient(): SupabaseClient {
  if (!cachedClient) {
    const { url, serviceRoleKey } = getSupabaseAdminEnv();
    cachedClient = createClient(url, serviceRoleKey, {
      auth: { persistSession: false, autoRefreshToken: false },
    });
  }
  return cachedClient;
}
