import "server-only";

import { createClient, type SupabaseClient } from "@supabase/supabase-js";

import { getEnvironment } from "@/lib/env";

let adminClient: SupabaseClient | undefined;

/**
 * Returns the only Supabase client used by PARAVOX server code.
 *
 * The secret key bypasses RLS, so repositories must still enforce ownership
 * in every query. This module must never be imported by browser code.
 */
export function getSupabaseAdmin(): SupabaseClient {
  if (adminClient) {
    return adminClient;
  }

  const environment = getEnvironment();
  adminClient = createClient(environment.SUPABASE_URL, environment.SUPABASE_SECRET_KEY, {
    auth: {
      autoRefreshToken: false,
      detectSessionInUrl: false,
      persistSession: false,
    },
  });

  return adminClient;
}
