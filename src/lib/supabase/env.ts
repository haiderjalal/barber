/** Supabase connection settings, read from the environment. Throws early when a required value is missing. */
export interface SupabaseEnv {
  url: string;
  anonKey: string;
}

export interface SupabaseAdminEnv extends SupabaseEnv {
  serviceRoleKey: string;
}

function readRequired(name: string): string {
  const value = process.env[name]?.trim();
  if (!value) {
    throw new Error(`${name} must be set. See .env.example.`);
  }
  return value;
}

export function getSupabaseEnv(): SupabaseEnv {
  return {
    url: readRequired("NEXT_PUBLIC_SUPABASE_URL"),
    anonKey: readRequired("NEXT_PUBLIC_SUPABASE_ANON_KEY"),
  };
}

/** Server-only. The service role key bypasses Row Level Security and must never reach the browser. */
export function getSupabaseAdminEnv(): SupabaseAdminEnv {
  return {
    ...getSupabaseEnv(),
    serviceRoleKey: readRequired("SUPABASE_SERVICE_ROLE_KEY"),
  };
}
